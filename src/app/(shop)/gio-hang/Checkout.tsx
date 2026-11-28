"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import DeviceArt from "@/components/DeviceArt";
import Icon from "@/components/Icon";
import InstallmentCalc, { type InstallmentValue } from "@/components/InstallmentCalc";
import { vnd } from "@/lib/format";
import { DISTRICTS, PROVINCES, shippingQuote } from "@/lib/constants";
import { installmentPlan } from "@/lib/installment";

type Info = {
  prices: Record<number, number>;
  subtotal: number;
  pickupStores: { id: number; name: string; address: string; district: string; available: boolean }[];
  coupon: { discount: number; info: { code: string; description: string } | null; error?: string } | null;
  member: { phone: string; name: string; points: number; tier: string; email: string; province: string; district: string; address: string } | null;
};

const PAYMENTS = [
  { key: "cod", label: "Thanh toán tiền mặt khi nhận hàng (COD)", icon: "truck" },
  { key: "bank", label: "Chuyển khoản ngân hàng - quét mã VietQR", icon: "card" },
  { key: "vnpay", label: "VNPay (ATM / QR ngân hàng)", icon: "card" },
  { key: "momo", label: "Ví MoMo", icon: "card" },
  { key: "zalopay", label: "ZaloPay", icon: "card" },
  { key: "card", label: "Thẻ quốc tế Visa / Mastercard / JCB", icon: "card" },
  { key: "installment", label: "Trả góp 0% qua công ty tài chính", icon: "percent" },
  { key: "card_installment", label: "Trả góp 0% qua thẻ tín dụng", icon: "percent" },
];

export default function Checkout({ defaultProvince, session }: { defaultProvince: string; session: string }) {
  const { cart, setQty, remove, clearCart, ready } = useStore();
  const router = useRouter();
  const sp = useSearchParams();

  const [f, setF] = useState({
    name: "", phone: "", email: "",
    deliveryMethod: "delivery" as "delivery" | "pickup",
    province: defaultProvince, district: DISTRICTS[defaultProvince]?.[0] ?? "", address: "", storeId: 0,
    paymentMethod: sp.get("tt") ?? "cod",
    note: "",
  });
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [usePoints, setUsePoints] = useState(false);
  const [vatOn, setVatOn] = useState(false);
  const [vat, setVat] = useState({ company: "", taxCode: "", address: "", email: "" });
  const [extras, setExtras] = useState<string[]>([]);
  const [inst, setInst] = useState<InstallmentValue>({ company: "Home Credit", prepayPercent: Number(sp.get("tratruoc")) || 30, months: Number(sp.get("kyhan")) || 6 });
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const itemsKey = JSON.stringify(cart.map((c) => [c.variantId, c.qty]));

  // Lấy giá mới nhất, cửa hàng còn hàng, mã giảm giá, điểm thành viên từ server
  useEffect(() => {
    if (!ready || !cart.length) return;
    const ctrl = new AbortController();
    fetch("/api/checkout-info", {
      method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart.map((c) => ({ variantId: c.variantId, qty: c.qty })), province: f.province, couponCode }),
    }).then((r) => r.json()).then((d: Info) => {
      setInfo(d);
      if (!d.member) setUsePoints(false);
    }).catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, f.province, couponCode, ready, session]);

  // Điền sẵn thông tin từ tài khoản đã đăng nhập (chỉ một lần, không ghi đè thứ khách đã gõ)
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    const m = info?.member;
    if (!m || prefilled) return;
    setPrefilled(true);
    setF((x) => ({
      ...x,
      name: x.name || m.name,
      phone: x.phone || m.phone,
      email: x.email || m.email,
      address: x.address || m.address,
      ...(m.province && DISTRICTS[m.province]?.includes(m.district) && !x.address ? { province: m.province, district: m.district } : {}),
    }));
  }, [info, prefilled]);

  const priceOf = (variantId: number, fallback: number) => info?.prices[variantId] ?? fallback;
  const subtotal = cart.reduce((s, c) => s + priceOf(c.variantId, c.price) * c.qty, 0);
  const discount = info?.coupon?.discount ?? 0;
  const maxPoints = info?.member ? Math.min(info.member.points, Math.floor(((subtotal - discount) * 0.2) / 1000)) : 0;
  const pointsDiscount = usePoints ? maxPoints * 1000 : 0;
  const ship = useMemo(() => (f.deliveryMethod === "delivery" ? shippingQuote(f.province, subtotal) : null), [f.deliveryMethod, f.province, subtotal]);
  const total = Math.max(0, subtotal - discount - pointsDiscount + (ship?.fee ?? 0));
  const isInstallment = f.paymentMethod === "installment" || f.paymentMethod === "card_installment";

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (f.deliveryMethod === "pickup" && !f.storeId) { setError("Vui lòng chọn cửa hàng nhận máy"); return; }
    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f,
        items: cart.map((c) => ({ variantId: c.variantId, qty: c.qty })),
        couponCode: couponCode || undefined, usePoints,
        vat: vatOn ? vat : null, extraServices: extras,
        installment: isInstallment ? inst : null,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) { setError(data.error ?? "Đặt hàng thất bại"); return; }
    clearCart();
    router.push(`/dat-hang-thanh-cong/${data.code}`);
  }

  if (!ready) return <div className="card p-10 text-center text-gray-500">Đang tải giỏ hàng...</div>;
  if (!cart.length) {
    return (
      <div className="card p-10 text-center">
        <Icon name="cart" className="w-16 h-16 mx-auto text-gray-300" />
        <p className="mt-3 text-gray-600">Giỏ hàng của bạn đang trống</p>
        <Link href="/" className="btn btn-primary mt-4">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <form onSubmit={placeOrder} className="grid lg:grid-cols-[1fr_400px] gap-4 items-start">
      <div className="space-y-4">
        {/* Sản phẩm */}
        <section className="card p-4">
          <h2 className="font-bold mb-3">Sản phẩm trong giỏ ({cart.length})</h2>
          <ul className="divide-y">
            {cart.map((c) => {
              const price = priceOf(c.variantId, c.price);
              return (
                <li key={c.variantId} className="flex gap-3 py-3">
                  <Link href={`/san-pham/${c.slug}`}><DeviceArt kind={c.kind} color={c.colorHex} className="w-20 h-20 bg-gray-50 rounded-lg" /></Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/san-pham/${c.slug}`} className="font-semibold hover:text-brand-600">{c.name}</Link>
                    <p className="text-sm text-gray-500">{c.version} · {c.color}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border rounded-lg">
                        <button type="button" onClick={() => setQty(c.variantId, c.qty - 1)} className="px-2 py-1" aria-label="Giảm"><Icon name="minus" className="w-4 h-4" /></button>
                        <span className="w-8 text-center text-sm">{c.qty}</span>
                        <button type="button" onClick={() => setQty(c.variantId, c.qty + 1)} className="px-2 py-1" aria-label="Tăng"><Icon name="plus" className="w-4 h-4" /></button>
                      </div>
                      <div className="text-right">
                        <p className="text-sale font-bold">{vnd(price * c.qty)}</p>
                        {c.originalPrice > price && <p className="text-xs text-gray-400 line-through">{vnd(c.originalPrice * c.qty)}</p>}
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => remove(c.variantId)} className="self-start text-gray-400 hover:text-sale" aria-label="Xóa"><Icon name="trash" className="w-5 h-5" /></button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Thông tin khách hàng */}
        <section className="card p-4 space-y-3">
          <h2 className="font-bold">Thông tin khách hàng</h2>
          {info?.member ? (
            <p className="text-sm bg-green-50 text-green-800 rounded-lg p-2">Xin chào {info.member.name || info.member.phone} · Hạng <b>{info.member.tier}</b> · {info.member.points.toLocaleString("vi-VN")} điểm. Thông tin đã được điền sẵn từ tài khoản.</p>
          ) : (
            <p className="text-sm bg-gray-50 rounded-lg p-2">Đã có tài khoản? <Link href="/tai-khoan" className="text-brand-600 font-semibold">Đăng nhập</Link> để điền nhanh thông tin và dùng điểm tích lũy.</p>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <input required value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Họ và tên *" className="input" autoComplete="name" />
            <input required value={f.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="Số điện thoại *" className="input" inputMode="tel" pattern="0\d{9}" title="10 số, bắt đầu bằng 0" autoComplete="tel" />
          </div>
          <input type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} placeholder="Email (không bắt buộc)" className="input" autoComplete="email" />
        </section>

        {/* Hình thức nhận hàng */}
        <section className="card p-4 space-y-3">
          <h2 className="font-bold">Hình thức nhận hàng</h2>
          <div className="grid grid-cols-2 gap-2">
            {([["delivery", "Giao hàng tận nơi", "truck"], ["pickup", "Nhận tại cửa hàng", "store"]] as const).map(([k, label, icon]) => (
              <button type="button" key={k} onClick={() => set({ deliveryMethod: k })} className={`rounded-xl border-2 p-3 flex items-center gap-2 font-semibold text-sm ${f.deliveryMethod === k ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200"}`}>
                <Icon name={icon} />{label}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <select value={f.province} onChange={(e) => set({ province: e.target.value, district: DISTRICTS[e.target.value][0], storeId: 0 })} className="input" aria-label="Tỉnh/Thành phố">
              {PROVINCES.map((p) => <option key={p}>{p}</option>)}
            </select>
            <select value={f.district} onChange={(e) => set({ district: e.target.value })} className="input" aria-label="Quận/Huyện">
              {DISTRICTS[f.province].map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          {f.deliveryMethod === "delivery" ? (
            <>
              <input required value={f.address} onChange={(e) => set({ address: e.target.value })} placeholder="Số nhà, tên đường, phường/xã *" className="input" autoComplete="street-address" />
              {ship && (
                <p className="text-sm bg-blue-50 rounded-lg p-2.5 flex gap-2">
                  <Icon name="truck" className="w-5 h-5 text-brand-600 shrink-0" />
                  <span>Phí vận chuyển: <b>{ship.fee ? vnd(ship.fee) : "Miễn phí"}</b> · Dự kiến nhận hàng: <b>{ship.hours <= 2 ? "trong 2 giờ" : "trong 24 giờ"}</b> · Đơn vị: {ship.carrier}</span>
                </p>
              )}
            </>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Chọn cửa hàng có sẵn hàng. STech sẽ <b>giữ máy trong 24 giờ</b> kể từ khi đặt.</p>
              {(info?.pickupStores ?? []).map((s) => (
                <label key={s.id} className={`flex items-start gap-2 rounded-xl border p-3 text-sm cursor-pointer ${f.storeId === s.id ? "border-brand-600 bg-brand-50" : ""} ${!s.available ? "opacity-50 cursor-not-allowed" : ""}`}>
                  <input type="radio" name="store" disabled={!s.available} checked={f.storeId === s.id} onChange={() => set({ storeId: s.id })} className="mt-1 accent-brand-600" />
                  <span className="flex-1"><b>{s.name}</b> <span className="text-gray-500">({s.district})</span><br />{s.address}</span>
                  <span className={`text-xs font-semibold ${s.available ? "text-green-600" : "text-sale"}`}>{s.available ? "Có hàng" : "Hết hàng"}</span>
                </label>
              ))}
              {info && !info.pickupStores.length && <p className="text-sm text-gray-500">Chưa có cửa hàng tại {f.province}.</p>}
            </div>
          )}
          <textarea value={f.note} onChange={(e) => set({ note: e.target.value })} placeholder="Ghi chú cho đơn hàng (không bắt buộc)" rows={2} className="input" />
        </section>

        {/* Tùy chọn thêm */}
        <section className="card p-4 space-y-3">
          <h2 className="font-bold">Tùy chọn thêm</h2>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={extras.includes("multi_device")} onChange={(e) => setExtras(e.target.checked ? [...extras, "multi_device"] : extras.filter((x) => x !== "multi_device"))} className="accent-brand-600 w-4 h-4" />Nhân viên mang theo nhiều máy để chọn</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={extras.includes("data_transfer")} onChange={(e) => setExtras(e.target.checked ? [...extras, "data_transfer"] : extras.filter((x) => x !== "data_transfer"))} className="accent-brand-600 w-4 h-4" />Hỗ trợ chuyển dữ liệu từ máy cũ (miễn phí)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={vatOn} onChange={(e) => setVatOn(e.target.checked)} className="accent-brand-600 w-4 h-4" />Xuất hóa đơn đỏ công ty (VAT)</label>
          {vatOn && (
            <div className="grid sm:grid-cols-2 gap-3 pl-6">
              <input required value={vat.company} onChange={(e) => setVat({ ...vat, company: e.target.value })} placeholder="Tên công ty *" className="input sm:col-span-2" />
              <input required value={vat.taxCode} onChange={(e) => setVat({ ...vat, taxCode: e.target.value })} placeholder="Mã số thuế *" pattern="\d{10}(-\d{3})?" title="10 hoặc 13 số" className="input" />
              <input required type="email" value={vat.email} onChange={(e) => setVat({ ...vat, email: e.target.value })} placeholder="Email nhận hóa đơn *" className="input" />
              <input required value={vat.address} onChange={(e) => setVat({ ...vat, address: e.target.value })} placeholder="Địa chỉ công ty *" className="input sm:col-span-2" />
            </div>
          )}
        </section>

        {/* Phương thức thanh toán */}
        <section className="card p-4 space-y-2">
          <h2 className="font-bold mb-1">Phương thức thanh toán</h2>
          {PAYMENTS.map((p) => (
            <label key={p.key} className={`flex items-center gap-3 rounded-xl border p-3 text-sm cursor-pointer ${f.paymentMethod === p.key ? "border-brand-600 bg-brand-50" : ""}`}>
              <input type="radio" name="payment" checked={f.paymentMethod === p.key} onChange={() => set({ paymentMethod: p.key })} className="accent-brand-600" />
              <Icon name={p.icon} className="w-5 h-5 text-brand-600" />{p.label}
            </label>
          ))}
          {isInstallment && <InstallmentCalc price={total} type={f.paymentMethod === "card_installment" ? "card" : "company"} value={inst} onChange={setInst} />}
        </section>
      </div>

      {/* Tóm tắt đơn hàng */}
      <aside className="card p-4 space-y-3 lg:sticky lg:top-[150px]">
        <h2 className="font-bold">Mã giảm giá & Điểm thưởng</h2>
        <div className="flex gap-2">
          <input value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Nhập mã (VD: STECH10)" className="input" />
          <button type="button" onClick={() => setCouponCode(couponInput)} className="btn btn-outline shrink-0">Áp dụng</button>
        </div>
        {info?.coupon?.error && <p className="text-xs text-sale">{info.coupon.error}</p>}
        {info?.coupon?.info && <p className="text-xs text-green-700 flex items-center gap-1"><Icon name="check" className="w-4 h-4" />{info.coupon.info.code}: {info.coupon.info.description}</p>}
        {info?.member ? (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} disabled={!maxPoints} className="accent-brand-600 w-4 h-4" />Dùng {maxPoints.toLocaleString("vi-VN")} điểm (giảm {vnd(maxPoints * 1000)})</label>
        ) : (
          <p className="text-xs text-gray-500"><Link href="/tai-khoan" className="text-brand-600 underline">Đăng nhập</Link> để dùng điểm tích lũy thành viên.</p>
        )}
        <hr />
        <dl className="text-sm space-y-2">
          <div className="flex justify-between"><dt className="text-gray-600">Tạm tính</dt><dd>{vnd(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between"><dt className="text-gray-600">Mã giảm giá</dt><dd className="text-green-600">-{vnd(discount)}</dd></div>}
          {pointsDiscount > 0 && <div className="flex justify-between"><dt className="text-gray-600">Điểm thưởng</dt><dd className="text-green-600">-{vnd(pointsDiscount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-gray-600">Phí vận chuyển</dt><dd>{ship ? (ship.fee ? vnd(ship.fee) : "Miễn phí") : "0₫"}</dd></div>
          <div className="flex justify-between text-base font-bold pt-2 border-t"><dt>Tổng cộng</dt><dd className="text-sale text-xl">{vnd(total)}</dd></div>
          {isInstallment && (
            <p className="text-xs text-gray-600 text-right">Trả trước {vnd(installmentPlan(total, inst.prepayPercent, inst.months, f.paymentMethod === "card_installment" ? "card" : "company").prepay)}, góp {vnd(installmentPlan(total, inst.prepayPercent, inst.months, f.paymentMethod === "card_installment" ? "card" : "company").monthly)}/tháng</p>
          )}
        </dl>
        {error && <p className="text-sm text-sale bg-rose-50 rounded-lg p-2">{error}</p>}
        <button disabled={submitting} className="btn w-full bg-sale text-white hover:bg-rose-700 py-3 text-lg font-extrabold">{submitting ? "Đang xử lý..." : "ĐẶT HÀNG"}</button>
        <p className="text-xs text-gray-500 text-center">Bằng việc đặt hàng, bạn đồng ý với điều khoản sử dụng của STech.</p>
      </aside>
    </form>
  );
}
