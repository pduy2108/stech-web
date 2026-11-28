"use client";

import { useState } from "react";
import Link from "next/link";
import { vnd } from "@/lib/format";

const MODELS = [
  { name: "iPhone 16 Pro Max", base: 21_000_000 },
  { name: "iPhone 15 Pro", base: 14_500_000 },
  { name: "iPhone 14", base: 8_500_000 },
  { name: "Galaxy S24 Ultra", base: 13_000_000 },
  { name: "Galaxy S23", base: 7_000_000 },
  { name: "Xiaomi 14", base: 7_500_000 },
];
const CONDITIONS = [
  { key: "99", label: "Như mới (99%)", factor: 1 },
  { key: "95", label: "Trầy xước nhẹ", factor: 0.9 },
  { key: "90", label: "Trầy xước nhiều / cấn móp", factor: 0.75 },
  { key: "broken", label: "Lỗi màn hình / phần cứng", factor: 0.45 },
];

export default function TradeIn() {
  const [model, setModel] = useState(0);
  const [cond, setCond] = useState("99");
  const value = Math.round((MODELS[model].base * CONDITIONS.find((c) => c.key === cond)!.factor) / 50_000) * 50_000;
  return (
    <div className="card p-5 space-y-4">
      <label className="block">
        <span className="text-sm font-semibold">Máy cũ của bạn</span>
        <select value={model} onChange={(e) => setModel(Number(e.target.value))} className="input mt-1">
          {MODELS.map((m, i) => <option key={m.name} value={i}>{m.name}</option>)}
        </select>
      </label>
      <div>
        <p className="text-sm font-semibold mb-2">Tình trạng máy</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {CONDITIONS.map((c) => (
            <button key={c.key} onClick={() => setCond(c.key)} className={`rounded-xl border-2 p-3 text-sm text-left ${cond === c.key ? "border-brand-600 bg-brand-50" : "border-gray-200"}`}>{c.label}</button>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-green-50 p-4 text-center">
        <p className="text-sm text-gray-600">Giá thu dự kiến</p>
        <p className="text-3xl font-extrabold text-green-700">{vnd(value)}</p>
        <p className="text-sm mt-1">+ Trợ giá lên đời đến <b className="text-sale">{vnd(3_000_000)}</b></p>
      </div>
      <Link href="/danh-muc/dien-thoai" className="btn btn-primary w-full">Chọn máy mới để lên đời</Link>
      <p className="text-xs text-gray-500">Giá chính xác được xác định sau khi nhân viên kiểm tra máy tại cửa hàng.</p>
    </div>
  );
}
