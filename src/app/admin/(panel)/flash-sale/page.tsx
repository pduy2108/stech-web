import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { formatDate, vnd } from "@/lib/format";
import { addFlashItem, createFlashSale, removeFlashItem, toggleFlashSale } from "../../actions";

export const dynamic = "force-dynamic";

export default async function FlashSales() {
  await requireStaff("flashsale");
  const [sales, variants] = await Promise.all([
    prisma.flashSale.findMany({ orderBy: { startAt: "desc" }, include: { items: { include: { variant: { include: { product: true } } } } } }),
    prisma.variant.findMany({ include: { product: true }, orderBy: { productId: "asc" } }),
  ]);
  const now = new Date();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Flash Sale theo khung giờ</h1>
      <form action={createFlashSale} className="card p-4 grid sm:grid-cols-4 gap-2 text-sm items-end">
        <label className="sm:col-span-1">Tên chương trình<input name="name" required placeholder="VD: Flash Sale 12h" className="input mt-1" /></label>
        <label>Bắt đầu<input name="startAt" type="datetime-local" required className="input mt-1" /></label>
        <label>Kết thúc<input name="endAt" type="datetime-local" required className="input mt-1" /></label>
        <button className="btn btn-primary">+ Tạo khung giờ</button>
      </form>

      {sales.map((s) => {
        const live = s.active && s.startAt <= now && s.endAt >= now;
        return (
          <section key={s.id} className="card p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-bold text-lg">{s.name}</h2>
              <span className={`text-xs rounded-full px-2 py-0.5 ${live ? "bg-green-100 text-green-800" : s.endAt < now ? "bg-gray-200 text-gray-600" : "bg-blue-100 text-blue-800"}`}>
                {!s.active ? "Đã tắt" : live ? "Đang diễn ra" : s.endAt < now ? "Đã kết thúc" : "Sắp diễn ra"}
              </span>
              <span className="text-sm text-gray-500">{formatDate(s.startAt)} → {formatDate(s.endAt)}</span>
              <form action={toggleFlashSale} className="ml-auto"><input type="hidden" name="id" value={s.id} /><button className="btn btn-outline py-1 text-xs">{s.active ? "Tắt" : "Bật"}</button></form>
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-gray-600"><tr><th className="py-1">Sản phẩm</th><th className="py-1 text-right">Giá gốc</th><th className="py-1 text-right">Giá sale</th><th className="py-1 text-right">Đã bán / Suất</th><th></th></tr></thead>
              <tbody>
                {s.items.map((it) => (
                  <tr key={it.id} className="border-t">
                    <td className="py-1.5">{it.variant.product.name} <span className="text-gray-500">({it.variant.version} - {it.variant.color})</span></td>
                    <td className="py-1.5 text-right tabular-nums text-gray-500">{vnd(it.variant.price)}</td>
                    <td className="py-1.5 text-right tabular-nums text-sale font-semibold">{vnd(it.salePrice)}</td>
                    <td className="py-1.5 text-right tabular-nums">{it.sold}/{it.quota}</td>
                    <td className="py-1.5 text-right"><form action={removeFlashItem}><input type="hidden" name="id" value={it.id} /><button className="text-xs text-sale">Xóa</button></form></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <form action={addFlashItem} className="grid sm:grid-cols-5 gap-2 text-sm">
              <input type="hidden" name="flashSaleId" value={s.id} />
              <select name="variantId" className="input sm:col-span-2">{variants.map((v) => <option key={v.id} value={v.id}>{v.product.name} - {v.version} - {v.color} ({vnd(v.price)})</option>)}</select>
              <input name="salePrice" required placeholder="Giá sale" className="input" inputMode="numeric" />
              <input name="quota" required placeholder="Số suất" className="input" inputMode="numeric" />
              <button className="btn btn-outline">+ Thêm sản phẩm</button>
            </form>
          </section>
        );
      })}
    </div>
  );
}
