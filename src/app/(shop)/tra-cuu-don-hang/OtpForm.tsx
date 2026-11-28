"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OtpForm({
  title = "Tra cứu đơn hàng",
  description = "Nhập số điện thoại mua hàng, chúng tôi sẽ gửi mã OTP để xác thực. Không cần mật khẩu.",
}: { title?: string; description?: string }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [msg, setMsg] = useState("");
  const [demo, setDemo] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function call(body: object) {
    setLoading(true);
    const res = await fetch("/api/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    setLoading(false);
    return { ok: res.ok, data };
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const { ok, data } = await call({ action: "send", phone });
    if (!ok) { setMsg(data.error); return; }
    setDemo(data.demoCode ?? "");
    setStep("otp");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const { ok, data } = await call({ action: "verify", phone, code });
    if (!ok) { setMsg(data.error); return; }
    router.refresh();
  }

  return (
    <div className="card p-6 max-w-md mx-auto">
      <h1 className="text-xl font-extrabold text-center">{title}</h1>
      <p className="text-sm text-gray-600 text-center mt-1">{description}</p>
      {step === "phone" ? (
        <form onSubmit={send} className="mt-5 space-y-3">
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại (VD: 0901234567)" inputMode="tel" pattern="0\d{9}" className="input text-center text-lg" />
          <button disabled={loading} className="btn btn-primary w-full">{loading ? "Đang gửi..." : "Gửi mã OTP"}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-5 space-y-3">
          <p className="text-sm text-center">Mã OTP đã gửi qua SMS / Zalo tới <b>{phone}</b></p>
          {demo && <p className="text-xs text-center bg-amber-50 text-amber-800 rounded-lg p-2">Bản demo (chưa nối SMS thật) - mã OTP của bạn: <b className="text-base tracking-widest">{demo}</b></p>}
          <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Nhập mã 6 số" inputMode="numeric" maxLength={6} className="input text-center text-2xl tracking-[0.5em]" autoFocus />
          <button disabled={loading} className="btn btn-primary w-full">Xác nhận</button>
          <button type="button" onClick={() => setStep("phone")} className="text-sm text-brand-600 w-full">Đổi số điện thoại</button>
        </form>
      )}
      {msg && <p className="text-sm text-sale text-center mt-3">{msg}</p>}
      <p className="text-xs text-gray-400 text-center mt-4">Gợi ý demo: số 0901234567 có sẵn 4 đơn hàng mẫu.</p>
    </div>
  );
}
