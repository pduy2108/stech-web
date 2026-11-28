import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { cardSelect, getFlashPriceMap, getProvince } from "@/lib/queries";
import { parseJSON, slugify, vnd } from "@/lib/format";
import { SITE } from "@/lib/constants";
import ProductMain, { type VariantData } from "@/components/product/ProductMain";
import ArticleToc from "@/components/product/ArticleToc";
import Reviews from "@/components/product/Reviews";
import QA from "@/components/product/QA";
import ProductCard from "@/components/ProductCard";

type Props = { params: Promise<{ slug: string }> };

const getProduct = (slug: string) =>
  prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      variants: { include: { inventories: { include: { store: true } } }, orderBy: { id: "asc" } },
      reviews: { orderBy: { createdAt: "desc" } },
      questions: { orderBy: { createdAt: "desc" } },
    },
  });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return {};
  return {
    title: `${p.name} giá rẻ, trả góp 0%`,
    description: `Mua ${p.name} chính hãng giá chỉ từ ${vnd(p.price)} tại STech. Trả góp 0%, giao nhanh 2h, bảo hành 1 đổi 1 12 tháng.`,
    alternates: { canonical: `/san-pham/${slug}` },
    openGraph: { title: p.name, type: "website" },
  };
}

// Thêm id vào thẻ h2/h3 để tạo mục lục tự động
function withToc(html: string) {
  const headings: { id: string; text: string; level: number }[] = [];
  const out = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_, lvl: string, text: string) => {
    const id = slugify(text);
    headings.push({ id, text, level: Number(lvl) });
    return `<h${lvl} id="${id}">${text}</h${lvl}>`;
  });
  return { html: out, headings };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [province, flashMap, related] = await Promise.all([
    getProvince(),
    getFlashPriceMap(product.variants.map((v) => v.id)),
    prisma.product.findMany({ where: { categoryId: product.categoryId, id: { not: product.id } }, select: cardSelect, take: 5, orderBy: { soldCount: "desc" } }),
  ]);

  const variants: VariantData[] = product.variants.map((v) => {
    const f = flashMap.get(v.id);
    return {
      id: v.id, version: v.version, color: v.color, colorHex: v.colorHex, price: v.price, originalPrice: v.originalPrice,
      stock: v.inventories.map((i) => ({ storeId: i.storeId, storeName: i.store.name, district: i.store.district, address: i.store.address, province: i.store.province, qty: i.quantity })),
      flash: f ? { price: f.price, remain: f.remain, endAt: f.endAt.toISOString() } : undefined,
    };
  });

  const { html, headings } = withToc(product.description);
  const minPrice = Math.min(...variants.map((v) => v.flash?.price ?? v.price));
  const inStock = variants.some((v) => v.stock.some((s) => s.qty > 0));

  // Dữ liệu cấu trúc Schema.org: hiển thị giá & sao trên Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand.name },
    sku: product.variants[0]?.sku,
    description: `${product.name} chính hãng tại STech`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "VND",
      lowPrice: minPrice,
      highPrice: Math.max(...variants.map((v) => v.price)),
      offerCount: variants.length,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE.url}/san-pham/${product.slug}`,
    },
    aggregateRating: product.reviewCount ? { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } : undefined,
  };

  return (
    <div className="container-page py-4 space-y-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-gray-500">
        <Link href="/">Trang chủ</Link> › <Link href={`/danh-muc/${product.category.slug}`}>{product.category.name}</Link> › <Link href={`/danh-muc/${product.category.slug}?hang=${product.brand.slug}`}>{product.brand.name}</Link>
      </nav>
      <h1 className="text-xl md:text-2xl font-extrabold">{product.name}</h1>

      <ProductMain
        product={{
          name: product.name, slug: product.slug, kind: product.kind, brand: product.brand.name, rating: product.rating,
          reviewCount: product.reviewCount, soldCount: product.soldCount, warranty: product.warranty, boxContents: product.boxContents,
          videoId: product.videoId, installment0: product.installment0, isUsed: product.isUsed,
        }}
        variants={variants}
        summary={parseJSON(product.summarySpecs, [])}
        fullSpecs={parseJSON(product.specs, [])}
        promotions={parseJSON(product.promotions, [])}
        province={province}
      />

      <div className="grid lg:grid-cols-[1fr_440px] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          <ArticleToc html={html} headings={headings} />
          <Reviews
            productId={product.id}
            productName={product.name}
            rating={product.rating}
            reviews={product.reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
          />
          <QA productId={product.id} questions={product.questions.map((q) => ({ ...q, createdAt: q.createdAt.toISOString() }))} />
        </div>
        <div className="card p-4">
          <h2 className="font-bold mb-3">Sản phẩm tương tự</h2>
          <div className="grid grid-cols-2 gap-2">
            {related.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
