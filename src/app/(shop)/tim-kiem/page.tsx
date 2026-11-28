import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { cardSelect } from "@/lib/queries";
import { getSearchIndex, matchQuery } from "@/lib/search";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = { title: "Tìm kiếm", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const slugs = matchQuery(await getSearchIndex(), q).map((r) => r.slug);
  const products = slugs.length ? await prisma.product.findMany({ where: { slug: { in: slugs } }, select: cardSelect, orderBy: { soldCount: "desc" } }) : [];

  return (
    <div className="container-page py-4 space-y-4">
      <h1 className="text-xl font-bold">Tìm thấy {products.length} kết quả cho “{q}”</h1>
      {products.length ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div className="card p-10 text-center text-gray-500">Không tìm thấy sản phẩm. Hãy thử từ khóa khác như “iPhone”, “laptop”, “sạc”.</div>
      )}
    </div>
  );
}
