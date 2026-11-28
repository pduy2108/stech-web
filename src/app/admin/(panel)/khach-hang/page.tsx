import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { LOYALTY_TIERS, tierOf } from "@/lib/constants";
import { vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Customers() {
  await requireStaff("customers");
  const customers = await prisma.customer.findMany({ orderBy: { totalSpent: "desc" }, include: { _count: { select: { orders: true } } }, take: 200 });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Khách hàng thân thiết</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {LOYALTY_TIERS.map((t) => <span key={t.name} className="chip"><b>{t.name}</b> từ {vnd(t.min)}</span>)}
        <span className="chip">Tích 1 điểm / 10.000đ · 1 điểm = 1.000đ</span>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead className="bg-gray-50 text-left text-gray-600"><tr><th className="p-3">Khách hàng</th><th className="p-3">Hạng</th><th className="p-3 text-right">Số đơn</th><th className="p-3 text-right">Tổng chi tiêu</th><th className="p-3 text-right">Điểm</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3"><b>{c.name}</b><br /><span className="text-xs text-gray-500">{c.phone}</span></td>
                <td className="p-3"><span className="text-xs rounded-full bg-brand-50 text-brand-700 px-2 py-0.5 font-semibold">{tierOf(c.totalSpent)}</span></td>
                <td className="p-3 text-right tabular-nums">{c._count.orders}</td>
                <td className="p-3 text-right tabular-nums">{vnd(c.totalSpent)}</td>
                <td className="p-3 text-right tabular-nums">{c.points.toLocaleString("vi-VN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
