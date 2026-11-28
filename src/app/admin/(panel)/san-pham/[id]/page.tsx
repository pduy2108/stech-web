import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { parseJSON } from "@/lib/format";
import { addVariant, updateProductPromotions, updateVariant } from "../../../actions";

export default async function ProductEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff("products");
  const { id } = await params;
  const p = await prisma.product.findUnique({
    where: { id: Number(id) },
    include: { variants: { include: { inventories: true, _count: { select: { imeis: { where: { orderItemId: null } } } } } }, brand: true, category: true },
  });
  if (!p) notFound();
  const promos = parseJSON<string[]>(p.promotions, []);

  return (
    <div className="space-y-4 max-w-5xl">
      <Link href="/admin/san-pham" className="text-sm text-brand-600">‹ Danh sách sản phẩm</Link>
      <h1 className="text-2xl font-extrabold">{p.name}</h1>
      <p className="text-sm text-gray-500">{p.brand.name} · {p.category.name} · <Link href={`/san-pham/${p.slug}`} className="text-brand-600" target="_blank">Xem trên website ↗</Link></p>

      <section className="card p-4 overflow-x-auto">
        <h2 className="font-bold mb-3">Biến thể (SKU) theo dung lượng / màu sắc</h2>
        <table className="w-full text-sm min-w-[720px]">
          <thead className="text-left text-gray-600 bg-gray-50"><tr><th className="p-2">SKU</th><th className="p-2">Phiên bản</th><th className="p-2">Màu</th><th className="p-2">Tồn</th><th className="p-2">IMEI trong kho</th><th className="p-2">Giá bán / Giá gốc</th></tr></thead>
          <tbody>
            {p.variants.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="p-2 font-mono text-xs">{v.sku}</td>
                <td className="p-2">{v.version}</td>
                <td className="p-2"><span className="inline-block w-3 h-3 rounded-full mr-1 align-middle border" style={{ background: v.colorHex }} />{v.color}</td>
                <td className="p-2 tabular-nums">{v.inventories.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="p-2 tabular-nums">{v._count.imeis}</td>
                <td className="p-2">
                  <form action={updateVariant} className="flex gap-1">
                    <input type="hidden" name="id" value={v.id} />
                    <input name="price" defaultValue={v.price} className="input py-1 text-xs w-28" inputMode="numeric" aria-label="Giá bán" />
                    <input name="originalPrice" defaultValue={v.originalPrice} className="input py-1 text-xs w-28" inputMode="numeric" aria-label="Giá gốc" />
                    <button className="btn btn-outline py-1 text-xs">Lưu</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form action={addVariant} className="grid sm:grid-cols-6 gap-2 mt-4 text-sm">
          <input type="hidden" name="productId" value={p.id} />
          <input name="version" required placeholder="Phiên bản" className="input" />
          <input name="color" required placeholder="Màu" className="input" />
          <input name="colorHex" type="color" defaultValue="#6b7280" className="input h-10 p-1" aria-label="Mã màu" />
          <input name="price" required placeholder="Giá bán" className="input" inputMode="numeric" />
          <input name="originalPrice" placeholder="Giá gốc" className="input" inputMode="numeric" />
          <button className="btn btn-primary">+ Thêm SKU</button>
        </form>
      </section>

      <section className="card p-4">
        <h2 className="font-bold mb-1">Khuyến mãi kèm theo</h2>
        <p className="text-xs text-gray-500 mb-3">Mỗi dòng là một ưu đãi: quà tặng kèm, mua kèm giảm giá, giảm thêm khi thanh toán qua thẻ / ví...</p>
        <form action={updateProductPromotions} className="space-y-2">
          <input type="hidden" name="id" value={p.id} />
          <textarea name="promotions" rows={5} defaultValue={promos.join("\n")} className="input text-sm" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={p.featured} className="accent-brand-600" />Hiển thị nổi bật trên trang chủ</label>
          <button className="btn btn-primary">Lưu</button>
        </form>
      </section>
    </div>
  );
}
