import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { vnd } from "@/lib/format";
import { createProduct } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Products({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  await requireStaff("products");
  const { cat } = await searchParams;
  const [categories, brands, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: cat ? { category: { slug: cat } } : {},
      include: { brand: true, category: true, variants: { include: { inventories: true } } },
      orderBy: { id: "asc" },
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Sản phẩm & biến thể (SKU)</h1>
      <details className="card p-4">
        <summary className="font-bold cursor-pointer">+ Thêm sản phẩm mới</summary>
        <form action={createProduct} className="grid sm:grid-cols-3 gap-3 mt-3 text-sm">
          <input name="name" required placeholder="Tên sản phẩm" className="input sm:col-span-3" />
          <select name="categoryId" className="input">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select name="brandId" className="input">{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          <input name="price" required placeholder="Giá bán (VNĐ)" className="input" inputMode="numeric" />
          <input name="version" placeholder="Phiên bản (VD: 128GB)" className="input" />
          <input name="color" placeholder="Màu (VD: Đen)" className="input" />
          <button className="btn btn-primary">Tạo sản phẩm</button>
        </form>
      </details>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/san-pham" className={`chip ${!cat ? "chip-active" : ""}`}>Tất cả</Link>
        {categories.map((c) => <Link key={c.id} href={`/admin/san-pham?cat=${c.slug}`} className={`chip ${cat === c.slug ? "chip-active" : ""}`}>{c.name}</Link>)}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr><th className="p-3">Sản phẩm</th><th className="p-3">Danh mục</th><th className="p-3 text-right">SKU</th><th className="p-3 text-right">Giá từ</th><th className="p-3 text-right">Tồn kho</th><th className="p-3 text-right">Đã bán</th></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + v.inventories.reduce((a, i) => a + i.quantity, 0), 0);
              return (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="p-3"><Link href={`/admin/san-pham/${p.id}`} className="font-semibold text-brand-700">{p.name}</Link><br /><span className="text-xs text-gray-500">{p.brand.name}{p.featured && " · Nổi bật"}</span></td>
                  <td className="p-3">{p.category.name}</td>
                  <td className="p-3 text-right tabular-nums">{p.variants.length}</td>
                  <td className="p-3 text-right tabular-nums">{vnd(p.price)}</td>
                  <td className={`p-3 text-right tabular-nums font-semibold ${stock ? "" : "text-sale"}`}>{stock}</td>
                  <td className="p-3 text-right tabular-nums">{p.soldCount.toLocaleString("vi-VN")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
