import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { cardSelect, getFlashPriceMap } from "@/lib/queries";
import InstallmentPage from "./InstallmentPage";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = { title: "Mua trả góp 0%", description: "Mua trả góp 0% lãi suất qua Home Credit, FE Credit, HD Saison hoặc thẻ tín dụng tại STech." };

export default async function TraGop({ searchParams }: { searchParams: Promise<{ variant?: string; loai?: string }> }) {
  const sp = await searchParams;
  const variant = sp.variant ? await prisma.variant.findUnique({ where: { id: Number(sp.variant) }, include: { product: true } }) : null;

  if (!variant) {
    const products = await prisma.product.findMany({ where: { installment0: true }, select: cardSelect, orderBy: { soldCount: "desc" }, take: 10 });
    return (
      <div className="container-page py-4 space-y-4">
        <div className="card p-6 bg-gradient-to-r from-brand-700 to-brand-500 text-white">
          <h1 className="text-2xl font-extrabold">Trả góp 0% - Nhận máy ngay</h1>
          <p className="mt-1">Duyệt hồ sơ 15 phút · Trả trước từ 20% · Kỳ hạn 6 - 12 tháng · Qua Home Credit, FE Credit, HD Saison hoặc thẻ tín dụng</p>
        </div>
        <p className="font-semibold">Chọn sản phẩm để tính trả góp:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>
    );
  }

  const flash = await getFlashPriceMap([variant.id]);
  const price = flash.get(variant.id)?.price ?? variant.price;

  return (
    <div className="container-page py-4 space-y-4">
      <nav className="text-sm text-gray-500"><Link href="/">Trang chủ</Link> › <Link href={`/san-pham/${variant.product.slug}`}>{variant.product.name}</Link> › Trả góp</nav>
      <h1 className="text-2xl font-extrabold">Mua trả góp {variant.product.name}</h1>
      <InstallmentPage
        type={sp.loai === "the" ? "card" : "company"}
        variant={{ id: variant.id, slug: variant.product.slug, name: variant.product.name, version: variant.version, color: variant.color, colorHex: variant.colorHex, kind: variant.product.kind, price, originalPrice: variant.originalPrice }}
      />
    </div>
  );
}
