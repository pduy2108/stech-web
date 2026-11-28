"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { NEEDS, PRICE_RANGES, SORTS } from "@/lib/constants";
import { SPEC_FILTERS } from "@/lib/filters";
import { vnd } from "@/lib/format";
import Icon from "../Icon";

type Brand = { slug: string; name: string; color: string };

export function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const values = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  const push = (next: URLSearchParams) => router.push(`${pathname}?${next.toString()}`, { scroll: false });

  const toggle = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const cur = values(key);
    const updated = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    if (updated.length) next.set(key, updated.join(",")); else next.delete(key);
    push(next);
  };
  const set = (entries: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(entries)) { if (v) next.set(k, v); else next.delete(k); }
    push(next);
  };
  return { values, toggle, set, params, clear: () => router.push(pathname, { scroll: false }) };
}

export function SortBar({ total }: { total: number }) {
  const { params, set } = useFilterNav();
  const sort = params.get("sapxep") ?? "noibat";
  return (
    <div className="card p-3 flex flex-wrap items-center gap-2">
      <span className="text-sm text-gray-600 mr-1">Sắp xếp theo:</span>
      {Object.entries(SORTS).map(([k, label]) => (
        <button key={k} onClick={() => set({ sapxep: k === "noibat" ? null : k })} className={`chip ${sort === k ? "chip-active" : ""}`}>{label}</button>
      ))}
      <span className="ml-auto text-sm text-gray-500">{total} sản phẩm</span>
    </div>
  );
}

export function QuickFilters({ brands }: { brands: Brand[] }) {
  const { values, toggle, params, clear } = useFilterNav();
  const active = Array.from(params.keys()).filter((k) => k !== "sapxep").length > 0;
  return (
    <div className="space-y-3">
      {/* Lọc theo hãng (hiển thị logo) */}
      <div className="flex flex-wrap gap-2">
        {brands.map((b) => (
          <button
            key={b.slug}
            onClick={() => toggle("hang", b.slug)}
            className={`h-10 min-w-24 px-3 rounded-xl border bg-white font-extrabold tracking-tight text-sm ${values("hang").includes(b.slug) ? "border-brand-600 ring-2 ring-brand-200" : "border-gray-200 hover:border-gray-400"}`}
            style={{ color: b.color }}
          >
            {b.name.toUpperCase()}
          </button>
        ))}
      </div>
      {/* Lọc theo nhu cầu */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-semibold text-gray-700">Nhu cầu:</span>
        {Object.entries(NEEDS).map(([k, label]) => (
          <button key={k} onClick={() => toggle("nhucau", k)} className={`chip ${values("nhucau").includes(k) ? "chip-active" : ""}`}>{label}</button>
        ))}
        {active && <button onClick={clear} className="chip text-sale border-sale/40"><Icon name="x" className="w-3.5 h-3.5" />Bỏ chọn tất cả</button>}
      </div>
    </div>
  );
}

export default function FilterPanel({ kind, maxPrice }: { kind: string; maxPrice: number }) {
  const { values, toggle, set, params } = useFilterNav();
  const ceiling = Math.ceil(maxPrice / 1_000_000) * 1_000_000 || 60_000_000;
  const [range, setRange] = useState<[number, number]>([Number(params.get("giatu")) || 0, Number(params.get("giaden")) || ceiling]);
  const specs = SPEC_FILTERS[kind] ?? [];

  return (
    <aside className="card p-4 space-y-5 lg:sticky lg:top-[150px] lg:max-h-[calc(100vh-170px)] lg:overflow-auto">
      <div>
        <p className="font-bold mb-2">Khoảng giá</p>
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((r) => (
            <button key={r.key} onClick={() => toggle("gia", r.key)} className={`chip ${values("gia").includes(r.key) ? "chip-active" : ""}`}>{r.label}</button>
          ))}
        </div>
        {/* Thanh kéo tùy chỉnh */}
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-xs text-gray-600"><span>{vnd(range[0])}</span><span>{vnd(range[1])}</span></div>
          <input type="range" min={0} max={ceiling} step={500_000} value={range[0]} onChange={(e) => setRange([Math.min(Number(e.target.value), range[1]), range[1]])} className="w-full accent-brand-600" aria-label="Giá từ" />
          <input type="range" min={0} max={ceiling} step={500_000} value={range[1]} onChange={(e) => setRange([range[0], Math.max(Number(e.target.value), range[0])])} className="w-full accent-brand-600" aria-label="Giá đến" />
          <button onClick={() => set({ giatu: range[0] ? String(range[0]) : null, giaden: range[1] < ceiling ? String(range[1]) : null })} className="btn btn-outline w-full text-sm py-1.5">Áp dụng khoảng giá</button>
        </div>
      </div>
      {specs.map((f) => (
        <div key={f.key}>
          <p className="font-bold mb-2">{f.label}</p>
          <div className="flex flex-wrap gap-2">
            {f.options.map((o) => (
              <button key={o.value} onClick={() => toggle(f.key, o.value)} className={`chip ${values(f.key).includes(o.value) ? "chip-active" : ""}`}>{o.label}</button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
