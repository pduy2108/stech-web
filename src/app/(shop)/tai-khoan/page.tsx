import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCustomerPhone } from "@/lib/auth";
import { formatDate, vnd } from "@/lib/format";
import { LOYALTY_TIERS, ORDER_STATUS, tierOf } from "@/lib/constants";
import OtpForm from "../tra-cuu-don-hang/OtpForm";
import LogoutButton from "../tra-cuu-don-hang/LogoutButton";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = { title: "Tài khoản của tôi", robots: { index: false } };

export default async function AccountPage() {
  const phone = await getCustomerPhone();
  if (!phone) {
    return (
      <div className="container-page py-8">
        <OtpForm title="Đăng nhập / Đăng ký" description="Nhập số điện thoại để nhận mã OTP. Số mới sẽ tự động tạo tài khoản thành viên, không cần mật khẩu." />
      </div>
    );
  }

  const customer = await prisma.customer.findUnique({
    where: { phone },
    include: { orders: { orderBy: { createdAt: "desc" }, take: 5 }, _count: { select: { orders: true } } },
  });
  const spent = customer?.totalSpent ?? 0;
  const tier = tierOf(spent);
  const nextTier = LOYALTY_TIERS.find((t) => t.min > spent);
  const curTierMin = [...LOYALTY_TIERS].reverse().find((t) => spent >= t.min)!.min;
  const progress = nextTier ? Math.round(((spent - curTierMin) / (nextTier.min - curTierMin)) * 100) : 100;

  return (
    <div className="container-page py-6 max-w-4xl space-y-4">
      <div className="card p-5 bg-gradient-to-r from-brand-800 to-brand-600 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-14 h-14 rounded-full bg-accent-500 text-brand-900 text-2xl font-black flex items-center justify-center">{(customer?.name ?? "K")[0].toUpperCase()}</span>
            <div>
              <p className="text-xl font-bold">{customer?.name ?? "Khách hàng mới"}</p>
              <p className="text-sm text-white/80">{phone}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5 text-center">
          <div className="bg-white/10 rounded-xl p-3"><p className="text-xs text-white/70">Hạng thành viên</p><p className="font-extrabold text-accent-400 text-lg">{tier}</p></div>
          <div className="bg-white/10 rounded-xl p-3"><p className="text-xs text-white/70">Điểm tích lũy</p><p className="font-extrabold text-lg tabular-nums">{(customer?.points ?? 0).toLocaleString("vi-VN")}</p></div>
          <div className="bg-white/10 rounded-xl p-3"><p className="text-xs text-white/70">Đơn hàng</p><p className="font-extrabold text-lg tabular-nums">{customer?._count.orders ?? 0}</p></div>
        </div>
        {nextTier && (
          <div className="mt-4">
            <div className="h-2 rounded-full bg-white/20 overflow-hidden"><div className="h-full bg-accent-500" style={{ width: `${progress}%` }} /></div>
            <p className="text-xs text-white/80 mt-1">Mua thêm {vnd(nextTier.min - spent)} để lên hạng {nextTier.name}</p>
          </div>
        )}
      </div>

      <ProfileForm profile={{ name: customer?.name ?? "", email: customer?.email ?? null, province: customer?.province ?? null, district: customer?.district ?? null, address: customer?.address ?? null }} />

      <section className="card p-5">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-lg">Đơn hàng gần đây</h2>
          <Link href="/tra-cuu-don-hang" className="text-sm text-brand-600">Xem tất cả ›</Link>
        </div>
        {customer?.orders.length ? (
          <ul className="divide-y text-sm">
            {customer.orders.map((o) => (
              <li key={o.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                <span><Link href={`/dat-hang-thanh-cong/${o.code}`} className="font-semibold text-brand-700">#{o.code}</Link> <span className="text-gray-500">· {formatDate(o.createdAt)}</span></span>
                <span className="flex items-center gap-3">
                  <span className="tabular-nums font-semibold">{vnd(o.total)}</span>
                  <span className={`text-xs rounded-full px-2 py-0.5 ${ORDER_STATUS[o.status].color}`}>{ORDER_STATUS[o.status].label}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">Bạn chưa có đơn hàng nào. <Link href="/" className="text-brand-600">Mua sắm ngay</Link></p>
        )}
      </section>

      <section className="card p-5 text-sm">
        <h2 className="font-bold text-lg mb-2">Quyền lợi thành viên</h2>
        <ul className="grid sm:grid-cols-2 gap-2">
          {LOYALTY_TIERS.map((t) => (
            <li key={t.name} className={`rounded-xl border p-3 ${t.name === tier ? "border-brand-600 bg-brand-50" : ""}`}>
              <b>{t.name}</b> <span className="text-gray-500">- chi tiêu từ {vnd(t.min)}</span>
            </li>
          ))}
        </ul>
        <p className="text-gray-600 mt-3">Tích 1 điểm cho mỗi 10.000đ. Dùng điểm khi thanh toán: 1 điểm = 1.000đ (tối đa 20% giá trị đơn).</p>
      </section>
    </div>
  );
}
