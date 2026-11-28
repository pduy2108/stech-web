"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "../Icon";
import { PROVINCES } from "@/lib/constants";

export default function ProvinceSelect({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  function choose(p: string) {
    document.cookie = `province=${encodeURIComponent(p)}; path=/; max-age=31536000; samesite=lax`;
    setOpen(false);
    router.refresh(); // tải lại dữ liệu server: tồn kho, cửa hàng theo tỉnh
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2 text-left">
        <Icon name="pin" className="w-5 h-5 shrink-0" />
        <span className="leading-tight hidden md:block">
          <span className="block text-[11px] text-white/70">Xem giá, tồn kho tại</span>
          <span className="block text-sm font-semibold max-w-[120px] truncate">{current}</span>
        </span>
      </button>
      {open && (
        <div className="absolute z-50 mt-2 w-60 card shadow-xl text-gray-900 p-2">
          <p className="px-2 py-1 text-xs font-semibold text-gray-500">CHỌN TỈNH / THÀNH PHỐ</p>
          {PROVINCES.map((p) => (
            <button key={p} onClick={() => choose(p)} className={`w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-brand-50 ${p === current ? "text-brand-700 font-semibold" : ""}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
