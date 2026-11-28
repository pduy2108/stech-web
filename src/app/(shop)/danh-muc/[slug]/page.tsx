import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { cardSelect } from "@/lib/queries";
import { buildOrder, buildWhere, type SP } from "@/lib/filters";
import { discountPercent } from "@/lib/format";
import ProductCard from "@/components/ProductCard";
import FilterPanel, { QuickFilters, SortBar } from "@/components/category/FilterPanel";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c) return {};
  return {
    title: `${c.name} chính hãng, giá tốt, trả góp 0%`,
    description: `Mua ${c.name.toLowerCase()} chính hãng tại STech: giá tốt, trả góp 0%, giao nhanh 2 giờ, bảo hành 1 đổi 1.`,
    alternates: { canonical: `/danh-muc/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const base = { categoryId: category.id };
  const [products, brands, maxP] = await Promise.all([
    prisma.product.findMany({ where: buildWhere(sp, base), select: cardSelect, orderBy: buildOrder(sp.sapxep as string) }),
    prisma.brand.findMany({ where: { products: { some: base } }, orderBy: { name: "asc" } }),
    prisma.product.aggregate({ where: base, _max: { price: true } }),
  ]);
  if (sp.sapxep === "giamgia") products.sort((a, b) => discountPercent(b.price, b.originalPrice) - discountPercent(a.price, a.originalPrice));

  return (
    <div className="container-page py-4 space-y-4">
      <nav className="text-sm text-gray-500"><Link href="/">Trang chủ</Link> › <span className="text-gray-900">{category.name}</span></nav>
      <h1 className="text-2xl font-extrabold">{category.name}</h1>
      <Suspense>
        <QuickFilters brands={brands} />
      </Suspense>
      <div className="grid lg:grid-cols-[260px_1fr] gap-4 items-start">
        <Suspense><FilterPanel kind={category.kind} maxPrice={maxP._max.price ?? 0} /></Suspense>
        <div className="space-y-3">
          <Suspense><SortBar total={products.length} /></Suspense>
          {products.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map((p) => <ProductCard key={p.id} p={p} categorySlug={slug} showCompare />)}
            </div>
          ) : (
            <div className="card p-10 text-center text-gray-500">Không có sản phẩm phù hợp với bộ lọc. Hãy thử bỏ bớt điều kiện.</div>
          )}
        </div>
      </div>
    </div>
  );
}
