"use client";

import Link from "next/link";
import { useState } from "react";
import DeviceArt from "./DeviceArt";
import Icon from "./Icon";
import { vnd, discountPercent } from "@/lib/format";
import { useStore } from "./StoreProvider";
import type { CardProduct } from "@/lib/queries";

type Props = {
  p: CardProduct;
  categorySlug?: string;
  flash?: { price: number; sold: number; quota: number };
  showCompare?: boolean;
};

function tags(p: CardProduct) {
  const t: string[] = [];
  if (p.screenSize) t.push(`${p.screenSize}"`);
  if (p.ram) t.push(`${p.ram}GB RAM`);
  if (p.storage) t.push(p.storage >= 1024 ? `${p.storage / 1024}TB` : `${p.storage}GB`);
  if (p.refreshRate && p.refreshRate > 60) t.push(`${p.refreshRate}Hz`);
  if (!t.length && p.chargePower) t.push(`${p.chargePower}W`);
  return t.slice(0, 3);
}

export default function ProductCard({ p, categorySlug, flash, showCompare = false }: Props) {
  const { compare, toggleCompare } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const price = flash?.price ?? p.price;
  const off = discountPercent(price, p.originalPrice);
  const inCompare = compare.some((c) => c.slug === p.slug);

  return (
    <div className="card relative flex flex-col p-3 hover:shadow-lg transition-shadow group">
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {off > 0 && <span className="bg-sale text-white text-xs font-bold px-2 py-0.5 rounded-md">Giảm {off}%</span>}
        {p.installment0 && <span className="bg-brand-50 text-brand-700 text-[11px] font-semibold px-2 py-0.5 rounded-md">Trả góp 0%</span>}
      </div>
      <Link href={`/san-pham/${p.slug}`} className="flex-1 flex flex-col">
        <DeviceArt kind={p.kind} color={p.variants[0]?.colorHex} className="w-full aspect-square p-4 group-hover:scale-105 transition-transform" label={p.name} />
        <div className="flex gap-1 mb-1.5">
          {p.variants.map((v, i) => (
            <span key={i} className="w-3 h-3 rounded-full border border-gray-300" style={{ background: v.colorHex }} />
          ))}
        </div>
        <h3 className="text-sm font-semibold leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-brand-600">{p.name}</h3>
        <div className="flex flex-wrap gap-1 mt-1.5">
          {tags(p).map((t) => (
            <span key={t} className="text-[11px] bg-gray-100 text-gray-600 rounded px-1.5 py-0.5">{t}</span>
          ))}
        </div>
        <div className="mt-2">
          <p className="text-sale font-bold text-base">{vnd(price)}</p>
          {p.originalPrice > price && <p className="text-xs text-gray-400 line-through">{vnd(p.originalPrice)}</p>}
        </div>
        {flash ? (
          <div className="mt-2">
            <div className="relative h-4 rounded-full bg-orange-100 overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 to-sale" style={{ width: `${Math.min(100, (flash.sold / flash.quota) * 100)}%` }} />
              <span className="relative z-10 block text-center text-[10px] font-bold text-white leading-4 drop-shadow">
                {flash.quota - flash.sold <= 5 ? `Sắp hết - còn ${flash.quota - flash.sold} suất` : `Đã bán ${flash.sold}/${flash.quota} suất`}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
            <span className="flex items-center gap-0.5">
              <Icon name="star" filled className="w-3.5 h-3.5 text-accent-500" />
              {p.rating.toFixed(1)} ({p.reviewCount})
            </span>
            <span>Đã bán {p.soldCount >= 1000 ? `${(p.soldCount / 1000).toFixed(1)}k` : p.soldCount}</span>
          </div>
        )}
      </Link>
      {showCompare && categorySlug && (
        <button
          onClick={() => {
            const err = toggleCompare({ slug: p.slug, name: p.name, kind: p.kind, colorHex: p.variants[0]?.colorHex ?? "#999", categorySlug });
            setMsg(err);
            if (err) setTimeout(() => setMsg(null), 2500);
          }}
          className={`mt-2 text-xs flex items-center justify-center gap-1 rounded-lg py-1.5 border ${inCompare ? "border-brand-500 text-brand-700 bg-brand-50" : "text-gray-600 hover:border-brand-500"}`}
        >
          <Icon name={inCompare ? "check" : "plus"} className="w-3.5 h-3.5" />
          {inCompare ? "Đã chọn so sánh" : "So sánh"}
        </button>
      )}
      {msg && <p className="absolute bottom-12 inset-x-2 bg-gray-900 text-white text-xs rounded-lg p-2 text-center">{msg}</p>}
    </div>
  );
}
