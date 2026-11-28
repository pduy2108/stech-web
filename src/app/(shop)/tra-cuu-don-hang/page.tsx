import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCustomerPhone } from "@/lib/auth";
import { formatDate, vnd } from "@/lib/format";
import { LOYALTY_TIERS, ORDER_FLOW, ORDER_STATUS, PAYMENT_METHODS, tierOf } from "@/lib/constants";
import OtpForm from "./OtpForm";
import LogoutButton from "./LogoutButton";

export const metadata: Metadata = { title: "Tra cứu đơn hàng", robots: { index: false } };

export default async function OrderLookup() {
  const phone = await getCustomerPhone();
  if (!phone) return <div className="container-page py-8"><OtpForm /></div>;

  const customer = await prisma.customer.findUnique({
    where: { phone },
    include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true, history: { orderBy: { createdAt: "asc" } } } } },
  });
  const tier = tierOf(customer?.totalSpent ?? 0);
  const nextTier = LOYALTY_TIERS.find((t) => t.min > (customer?.totalSpent ?? 0));

  return (
    <div className="container-page py-6 max-w-4xl space-y-4">
      <div className="card p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-brand-800 to-brand-600 text-white">
        <div>
          <p className="text-sm text-white/80">Xin chào</p>
          <p className="text-xl font-bold">{customer?.name ?? phone}</p>
          <p className="text-sm">Hạng thành viên: <b className="text-accent-400">{tier}</b> · {customer?.points.toLocaleString("vi-VN") ?? 0} điểm</p>
          {nextTier && <p className="text-xs text-white/70 mt-1">Mua thêm {vnd(nextTier.min - (customer?.totalSpent ?? 0))} để lên hạng {nextTier.name}</p>}
        </div>
        <LogoutButton />
      </div>
      <h1 className="text-xl font-bold">Đơn hàng của bạn ({customer?.orders.length ?? 0})</h1>
      {!customer?.orders.length && <div className="card p-8 text-center text-gray-500">Chưa có đơn hàng nào với số điện thoại này.</div>}
      {customer?.orders.map((o) => {
        const step = ORDER_FLOW.indexOf(o.status);
        return (
          <div key={o.id} className="card p-5 space-y-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <Link href={`/dat-hang-thanh-cong/${o.code}`} className="font-bold text-brand-700">#{o.code}</Link>
                <span className="text-sm text-gray-500 ml-2">{formatDate(o.createdAt)}</span>
              </div>
              <span className={`text-xs font-semibold rounded-full px-3 py-1 ${ORDER_STATUS[o.status].color}`}>{ORDER_STATUS[o.status].label}</span>
            </div>
            {step >= 0 && (
              <ol className="grid grid-cols-4 text-center text-xs">
                {ORDER_FLOW.map((s, i) => (
                  <li key={s} className="relative">
                    <span className={`mx-auto w-7 h-7 rounded-full flex items-center justify-center font-bold relative z-10 ${i <= step ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1}</span>
                    {i > 0 && <span className={`absolute top-3.5 right-1/2 w-full h-0.5 ${i <= step ? "bg-brand-600" : "bg-gray-200"}`} />}
                    <span className={`block mt-1 ${i <= step ? "font-semibold" : "text-gray-500"}`}>{ORDER_STATUS[s].label}</span>
                  </li>
                ))}
              </ol>
            )}
            <ul className="text-sm divide-y">
              {o.items.map((i) => (
                <li key={i.id} className="py-1.5 flex justify-between"><span>{i.productName} <span className="text-gray-500">({i.variantLabel}) × {i.quantity}</span></span><span>{vnd(i.price * i.quantity)}</span></li>
              ))}
            </ul>
            <div className="flex flex-wrap justify-between text-sm">
              <span className="text-gray-600">{PAYMENT_METHODS[o.paymentMethod]} · {o.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}</span>
              <span>Tổng: <b className="text-sale">{vnd(o.total)}</b></span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
