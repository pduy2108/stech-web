import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { formatDate, vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireStaff("orders");
  const { status, q } = await searchParams;
  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ code: { contains: q.toUpperCase() } }, { phone: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { items: true } }, store: true },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Quản lý đơn hàng</h1>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/don-hang" className={`chip ${!status ? "chip-active" : ""}`}>Tất cả</Link>
        {Object.entries(ORDER_STATUS).map(([k, s]) => (
          <Link key={k} href={`/admin/don-hang?status=${k}`} className={`chip ${status === k ? "chip-active" : ""}`}>{s.label}</Link>
        ))}
        <form className="ml-auto flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Mã đơn / SĐT" className="input py-1.5 text-sm w-44" />
          <button className="btn btn-outline py-1.5 text-sm">Tìm</button>
        </form>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr><th className="p-3">Mã đơn</th><th className="p-3">Khách hàng</th><th className="p-3">Nhận hàng</th><th className="p-3">Thanh toán</th><th className="p-3 text-right">Tổng tiền</th><th className="p-3">Trạng thái</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t hover:bg-gray-50">
                <td className="p-3"><Link href={`/admin/don-hang/${o.id}`} className="font-semibold text-brand-700">#{o.code}</Link><br /><span className="text-xs text-gray-500">{formatDate(o.createdAt)} · {o._count.items} SP</span></td>
                <td className="p-3">{o.customerName}<br /><span className="text-xs text-gray-500">{o.phone}</span></td>
                <td className="p-3 text-xs">{o.deliveryMethod === "pickup" ? `Tại ${o.store?.name}` : `Giao: ${o.district}, ${o.province}`}</td>
                <td className="p-3 text-xs">{PAYMENT_METHODS[o.paymentMethod]}<br /><span className={o.paymentStatus === "paid" ? "text-green-600" : "text-gray-500"}>{o.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}</span></td>
                <td className="p-3 text-right font-semibold tabular-nums">{vnd(o.total)}</td>
                <td className="p-3"><span className={`text-xs rounded-full px-2 py-0.5 whitespace-nowrap ${ORDER_STATUS[o.status].color}`}>{ORDER_STATUS[o.status].label}</span></td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="p-8 text-center text-gray-500">Không có đơn hàng</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
