"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DeviceArt from "./DeviceArt";

const SLIDES = [
  { title: "iPhone 17 Pro Max", sub: "Trả góp 0% · Thu cũ trợ giá đến 3 triệu", href: "/san-pham/iphone-17-pro-max", bg: "from-orange-500 to-rose-600", kind: "phone", color: "#f97316" },
  { title: "Galaxy S25 Ultra", sub: "Giảm đến 5.5 triệu · Tặng Galaxy Buds", href: "/san-pham/samsung-galaxy-s25-ultra", bg: "from-slate-700 to-slate-900", kind: "phone", color: "#b8b1a6" },
  { title: "Laptop Gaming", sub: "RTX 40 series giảm đến 15% · Tặng balo", href: "/danh-muc/laptop?nhucau=gaming", bg: "from-indigo-600 to-purple-700", kind: "laptop", color: "#6366f1" },
  { title: "MacBook Air M4", sub: "Ưu đãi HSSV giảm thêm 1 triệu", href: "/san-pham/macbook-air-13-m4", bg: "from-sky-500 to-brand-700", kind: "laptop", color: "#cbd5e1" },
];

export default function BannerSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="relative card overflow-hidden h-full min-h-[220px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SLIDES.map((s, idx) => (
        <Link
          key={s.title}
          href={s.href}
          className={`absolute inset-0 flex items-center justify-between gap-4 px-6 md:px-10 bg-gradient-to-br ${s.bg} text-white transition-opacity duration-700 ${idx === i ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          aria-hidden={idx !== i}
          tabIndex={idx === i ? 0 : -1}
        >
          <div>
            <p className="text-xs md:text-sm font-semibold uppercase tracking-wider text-white/80">Ưu đãi hot</p>
            <h2 className="text-2xl md:text-4xl font-extrabold mt-1">{s.title}</h2>
            <p className="mt-2 text-sm md:text-base text-white/90">{s.sub}</p>
            <span className="inline-block mt-4 btn btn-accent text-sm">Mua ngay</span>
          </div>
          <DeviceArt kind={s.kind} color={s.color} className="w-32 md:w-56 shrink-0 drop-shadow-2xl" />
        </Link>
      ))}
      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
        {SLIDES.map((s, idx) => (
          <button key={s.title} onClick={() => setI(idx)} aria-label={`Banner ${idx + 1}`} className={`h-2 rounded-full transition-all ${idx === i ? "w-6 bg-white" : "w-2 bg-white/50"}`} />
        ))}
      </div>
    </div>
  );
}
