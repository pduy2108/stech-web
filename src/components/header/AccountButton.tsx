"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "../Icon";

type Props = { user: { name: string; tier: string; points: number } | null };

export default function AccountButton({ user }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) {
    return (
      <Link href="/tai-khoan" className="flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 p-2 md:px-3" aria-label="Đăng nhập">
        <Icon name="user" className="w-6 h-6" />
        <span className="hidden md:block text-sm font-semibold leading-tight">Đăng<br />nhập</span>
      </Link>
    );
  }

  async function logout() {
    await fetch("/api/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
    setOpen(false);
    router.refresh();
  }

  const short = user.name.trim().split(/\s+/).pop() ?? user.name;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 p-2 md:px-3" aria-expanded={open} aria-label="Tài khoản">
        <span className="w-7 h-7 rounded-full bg-accent-500 text-brand-900 font-black text-sm flex items-center justify-center">{user.name[0]?.toUpperCase()}</span>
        <span className="hidden md:block text-left leading-tight">
          <span className="block text-[11px] text-white/70">{user.tier}</span>
          <span className="block text-sm font-semibold max-w-[90px] truncate">{short}</span>
        </span>
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 card shadow-xl text-gray-900 p-2 text-sm">
          <p className="px-3 py-2 border-b mb-1"><b>{user.name}</b><br /><span className="text-xs text-gray-500">{user.tier} · {user.points.toLocaleString("vi-VN")} điểm</span></p>
          <Link href="/tai-khoan" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-brand-50"><Icon name="user" className="w-4 h-4" />Tài khoản của tôi</Link>
          <Link href="/tra-cuu-don-hang" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-brand-50"><Icon name="receipt" className="w-4 h-4" />Đơn hàng của tôi</Link>
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-50 text-sale"><Icon name="logout" className="w-4 h-4" />Đăng xuất</button>
        </div>
      )}
    </div>
  );
}
