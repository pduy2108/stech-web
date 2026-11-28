"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import InstallmentCalc from "@/components/InstallmentCalc";
import DeviceArt from "@/components/DeviceArt";
import { useStore } from "@/components/StoreProvider";
import { vnd } from "@/lib/format";

type V = { id: number; slug: string; name: string; version: string; color: string; colorHex: string; kind: string; price: number; originalPrice: number };

export default function InstallmentPage({ variant, type }: { variant: V; type: "company" | "card" }) {
  const [tab, setTab] = useState(type);
  const [value, setValue] = useState({ company: "Home Credit", prepayPercent: 30, months: 6 });
  const { addToCart } = useStore();
  const router = useRouter();

  function buy() {
    addToCart({ variantId: variant.id, slug: variant.slug, name: variant.name, version: variant.version, color: variant.color, colorHex: variant.colorHex, kind: variant.kind, price: variant.price, originalPrice: variant.originalPrice });
    const tt = tab === "card" ? "card_installment" : "installment";
    router.push(`/gio-hang?tt=${tt}&tratruoc=${value.prepayPercent}&kyhan=${value.months}`);
  }

  return (
    <div className="grid md:grid-cols-[280px_1fr] gap-4 items-start">
      <div className="card p-4 text-center">
        <DeviceArt kind={variant.kind} color={variant.colorHex} className="w-40 h-40 mx-auto" />
        <p className="font-bold mt-2">{variant.name}</p>
        <p className="text-sm text-gray-500">{variant.version} · {variant.color}</p>
        <p className="text-sale font-extrabold text-xl mt-1">{vnd(variant.price)}</p>
      </div>
      <div className="card p-4 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setTab("company")} className={`rounded-xl border-2 p-3 font-semibold text-sm ${tab === "company" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200"}`}>Qua công ty tài chính</button>
          <button onClick={() => setTab("card")} className={`rounded-xl border-2 p-3 font-semibold text-sm ${tab === "card" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-gray-200"}`}>Qua thẻ tín dụng</button>
        </div>
        <InstallmentCalc price={variant.price} type={tab} value={value} onChange={setValue} />
        {tab === "company" && <p className="text-xs text-gray-500">Giấy tờ cần: CCCD gắn chip. Duyệt hồ sơ online trong 15 phút.</p>}
        <button onClick={buy} className="btn btn-primary w-full py-3 text-base">ĐẶT MUA TRẢ GÓP</button>
      </div>
    </div>
  );
}
