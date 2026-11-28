"use client";

import { installmentPlan } from "@/lib/installment";
import { FINANCE_COMPANIES } from "@/lib/constants";
import { vnd } from "@/lib/format";

export type InstallmentValue = { company: string; prepayPercent: number; months: number };

export default function InstallmentCalc({ price, type, value, onChange }: { price: number; type: "company" | "card"; value: InstallmentValue; onChange: (v: InstallmentValue) => void }) {
  const plan = installmentPlan(price, value.prepayPercent, value.months, type);
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-3">
      {type === "company" ? (
        <>
          <div>
            <p className="text-sm font-semibold mb-1.5">Công ty tài chính</p>
            <div className="flex flex-wrap gap-2">
              {FINANCE_COMPANIES.map((c) => (
                <button type="button" key={c} onClick={() => onChange({ ...value, company: c })} className={`chip ${value.company === c ? "chip-active" : ""}`}>{c}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-1.5">Trả trước: <span className="text-brand-700">{value.prepayPercent}%</span></p>
            <input type="range" min={20} max={70} step={10} value={value.prepayPercent} onChange={(e) => onChange({ ...value, prepayPercent: Number(e.target.value) })} className="w-full accent-brand-600" aria-label="Phần trăm trả trước" />
            <div className="flex justify-between text-xs text-gray-500">{[20, 30, 40, 50, 60, 70].map((p) => <span key={p}>{p}%</span>)}</div>
          </div>
        </>
      ) : (
        <p className="text-sm">Trả góp 0% qua thẻ tín dụng <b>Visa, Mastercard, JCB</b> của 25+ ngân hàng. Không cần trả trước, không cần giấy tờ.</p>
      )}
      <div>
        <p className="text-sm font-semibold mb-1.5">Kỳ hạn</p>
        <div className="flex gap-2">
          {[6, 9, 12].map((m) => (
            <button type="button" key={m} onClick={() => onChange({ ...value, months: m })} className={`chip ${value.months === m ? "chip-active" : ""}`}>{m} tháng</button>
          ))}
        </div>
      </div>
      <table className="w-full text-sm bg-white rounded-lg overflow-hidden">
        <tbody>
          <tr className="border-b"><td className="p-2 text-gray-600">Giá sản phẩm</td><td className="p-2 text-right font-semibold">{vnd(price)}</td></tr>
          <tr className="border-b"><td className="p-2 text-gray-600">Trả trước</td><td className="p-2 text-right font-semibold">{vnd(plan.prepay)}</td></tr>
          <tr className="border-b"><td className="p-2 text-gray-600">Lãi suất</td><td className="p-2 text-right font-semibold text-green-600">0%</td></tr>
          <tr className="border-b"><td className="p-2 text-gray-600">Góp mỗi tháng {type === "company" && <span className="text-xs">(gồm phí thu hộ 11.000đ)</span>}</td><td className="p-2 text-right font-extrabold text-sale text-base">{vnd(plan.monthly)}</td></tr>
          <tr><td className="p-2 text-gray-600">Tổng tiền phải trả</td><td className="p-2 text-right font-semibold">{vnd(plan.total)} <span className="text-xs text-gray-500">(chênh {vnd(plan.extra)})</span></td></tr>
        </tbody>
      </table>
    </div>
  );
}
