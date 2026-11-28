import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { setInventory, transferStock } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Inventory({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireStaff("inventory");
  const { q = "" } = await searchParams;
  const [stores, variants] = await Promise.all([
    prisma.store.findMany({ orderBy: [{ isWarehouse: "desc" }, { id: "asc" }] }),
    prisma.variant.findMany({
      where: q ? { OR: [{ product: { name: { contains: q } } }, { sku: { contains: q.toUpperCase() } }] } : {},
      include: { product: true, inventories: true },
      orderBy: [{ productId: "asc" }, { id: "asc" }],
      take: 60,
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Tồn kho đa chi nhánh</h1>
      <p className="text-sm text-gray-600">Số lượng đồng bộ giữa kho tổng và các cửa hàng. Sửa số rồi nhấn Enter để lưu; dùng “Chuyển kho” để điều chuyển hàng.</p>
      <form className="flex gap-2 max-w-md">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên sản phẩm / SKU" className="input" />
        <button className="btn btn-outline">Tìm</button>
      </form>

      <details className="card p-4">
        <summary className="font-bold cursor-pointer">Chuyển kho</summary>
        <form action={transferStock} className="grid sm:grid-cols-5 gap-2 mt-3 text-sm">
          <select name="variantId" className="input sm:col-span-2">{variants.map((v) => <option key={v.id} value={v.id}>{v.product.name} - {v.version} - {v.color}</option>)}</select>
          <select name="from" className="input" aria-label="Từ kho">{stores.map((s) => <option key={s.id} value={s.id}>Từ: {s.name}</option>)}</select>
          <select name="to" className="input" aria-label="Đến kho">{stores.map((s) => <option key={s.id} value={s.id}>Đến: {s.name}</option>)}</select>
          <div className="flex gap-2"><input name="qty" placeholder="SL" className="input" inputMode="numeric" /><button className="btn btn-primary">Chuyển</button></div>
        </form>
      </details>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-2 text-left">Sản phẩm / SKU</th>
              {stores.map((s) => <th key={s.id} className="p-2 text-center font-medium">{s.name.replace("STech ", "")}</th>)}
              <th className="p-2 text-center">Tổng</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((v) => (
              <tr key={v.id} className="border-t">
                <td className="p-2"><b>{v.product.name}</b><br /><span className="text-xs text-gray-500">{v.version} · {v.color} · <span className="font-mono">{v.sku}</span></span></td>
                {stores.map((s) => {
                  const qty = v.inventories.find((i) => i.storeId === s.id)?.quantity ?? 0;
                  return (
                    <td key={s.id} className="p-1 text-center">
                      <form action={setInventory}>
                        <input type="hidden" name="variantId" value={v.id} />
                        <input type="hidden" name="storeId" value={s.id} />
                        <input name="quantity" defaultValue={qty} className={`w-14 text-center rounded-md border py-1 tabular-nums ${qty === 0 ? "bg-rose-50 text-sale border-rose-200" : qty <= 2 ? "bg-amber-50" : ""}`} inputMode="numeric" aria-label={`Tồn ${s.name}`} />
                      </form>
                    </td>
                  );
                })}
                <td className="p-2 text-center font-bold tabular-nums">{v.inventories.reduce((a, i) => a + i.quantity, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
