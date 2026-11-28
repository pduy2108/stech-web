"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "../Icon";
import DeviceArt from "../DeviceArt";
import { vnd } from "@/lib/format";

type Suggest = { slug: string; name: string; price: number; originalPrice: number; kind: string; colorHex: string };

const HOT_KEYWORDS = ["iPhone 17", "Galaxy S25", "MacBook Air", "Laptop gaming", "AirPods", "Sạc dự phòng"];

export default function SearchBox() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggest[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);

  // Gợi ý theo thời gian thực (debounce 200ms)
  useEffect(() => {
    if (!q.trim()) { setItems([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        setItems(await res.json());
      } catch { /* bị hủy */ }
      setLoading(false);
    }, 200);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setOpen(false);
    router.push(`/tim-kiem?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <div ref={boxRef} className="relative flex-1">
      <form onSubmit={submit} className="flex items-center bg-white rounded-xl overflow-hidden">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Bạn cần tìm gì? (VD: iPhone 17, laptop gaming...)"
          className="flex-1 px-4 py-2.5 text-sm text-gray-900 outline-none min-w-0"
          aria-label="Tìm kiếm sản phẩm"
        />
        <button className="px-3 text-gray-500 hover:text-brand-600" aria-label="Tìm kiếm">
          <Icon name="search" />
        </button>
      </form>
      {open && (
        <div className="absolute z-50 mt-2 w-full card shadow-xl border border-gray-100 overflow-hidden text-gray-900">
          {!q.trim() ? (
            <div className="p-4">
              <p className="text-xs font-semibold text-gray-500 mb-2">TÌM KIẾM PHỔ BIẾN</p>
              <div className="flex flex-wrap gap-2">
                {HOT_KEYWORDS.map((k) => (
                  <button key={k} className="chip hover:border-brand-500" onClick={() => setQ(k)}>{k}</button>
                ))}
              </div>
            </div>
          ) : items.length ? (
            <ul className="max-h-[420px] overflow-auto">
              {items.map((it) => (
                <li key={it.slug}>
                  <Link href={`/san-pham/${it.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2 hover:bg-brand-50">
                    <DeviceArt kind={it.kind} color={it.colorHex} className="w-12 h-12 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{it.name}</p>
                      <p className="text-sm">
                        <span className="text-sale font-bold">{vnd(it.price)}</span>
                        {it.originalPrice > it.price && <span className="ml-2 text-xs text-gray-400 line-through">{vnd(it.originalPrice)}</span>}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
              <li>
                <button onClick={submit} className="w-full text-center text-sm text-brand-600 font-medium py-2 border-t hover:bg-gray-50">
                  Xem tất cả kết quả cho “{q}”
                </button>
              </li>
            </ul>
          ) : (
            <p className="p-4 text-sm text-gray-500">{loading ? "Đang tìm..." : "Không tìm thấy sản phẩm phù hợp"}</p>
          )}
        </div>
      )}
    </div>
  );
}
