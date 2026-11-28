"use client";

import { useEffect, useState } from "react";

export default function Countdown({ to, className = "" }: { to: string; className?: string }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(to).getTime();
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [to]);

  const v = left ?? 0;
  const h = Math.floor(v / 3600000);
  const m = Math.floor((v % 3600000) / 60000);
  const s = Math.floor((v % 60000) / 1000);
  const box = "bg-gray-900 text-white rounded-md w-8 h-8 inline-flex items-center justify-center font-bold tabular-nums";

  return (
    <span className={`inline-flex items-center gap-1 ${className}`} suppressHydrationWarning>
      <span className={box}>{String(h).padStart(2, "0")}</span>:
      <span className={box}>{String(m).padStart(2, "0")}</span>:
      <span className={box}>{String(s).padStart(2, "0")}</span>
    </span>
  );
}
