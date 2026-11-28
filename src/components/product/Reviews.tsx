"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "../Icon";

type Review = { id: number; name: string; rating: number; content: string; hasPhoto: boolean; createdAt: string };

function Stars({ n, className = "w-4 h-4" }: { n: number; className?: string }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => <Icon key={i} name="star" filled={i <= n} className={`${className} ${i <= n ? "text-accent-500" : "text-gray-300"}`} />)}
    </span>
  );
}

export default function Reviews({ productId, productName, reviews, rating }: { productId: number; productName: string; reviews: Review[]; rating: number }) {
  const [filter, setFilter] = useState<number | "photo" | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", rating: 5, content: "", photo: null as File | null });
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const counts = [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.filter((r) => r.rating === s).length }));
  const list = reviews.filter((r) => (filter === null ? true : filter === "photo" ? r.hasPhoto : r.rating === filter));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, name: form.name, rating: form.rating, content: form.content, hasPhoto: !!form.photo }),
    });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error); return; }
    setOpen(false);
    setForm({ name: "", rating: 5, content: "", photo: null });
    setMsg("Cảm ơn bạn đã đánh giá!");
    router.refresh();
  }

  return (
    <section id="danh-gia" className="card p-4 md:p-6 scroll-mt-36">
      <h2 className="text-lg font-bold mb-4">Đánh giá {productName}</h2>
      <div className="grid md:grid-cols-[200px_1fr_auto] gap-4 items-center border-b pb-4">
        <div className="text-center">
          <p className="text-4xl font-extrabold">{rating.toFixed(1)}<span className="text-lg text-gray-400">/5</span></p>
          <Stars n={Math.round(rating)} className="w-5 h-5" />
          <p className="text-sm text-gray-500">{reviews.length} đánh giá</p>
        </div>
        <div className="space-y-1">
          {counts.map(({ s, n }) => (
            <div key={s} className="flex items-center gap-2 text-sm">
              <span className="w-8">{s} ★</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-accent-500" style={{ width: `${reviews.length ? (n / reviews.length) * 100 : 0}%` }} /></div>
              <span className="w-6 text-gray-500">{n}</span>
            </div>
          ))}
        </div>
        <button onClick={() => setOpen(!open)} className="btn btn-primary">Viết đánh giá</button>
      </div>

      {open && (
        <form onSubmit={submit} className="mt-4 p-4 bg-gray-50 rounded-xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Chấm điểm:</span>
            {[1, 2, 3, 4, 5].map((i) => (
              <button type="button" key={i} onClick={() => setForm({ ...form, rating: i })} aria-label={`${i} sao`}>
                <Icon name="star" filled={i <= form.rating} className={`w-7 h-7 ${i <= form.rating ? "text-accent-500" : "text-gray-300"}`} />
              </button>
            ))}
          </div>
          <input required minLength={2} placeholder="Họ tên" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" />
          <textarea required minLength={10} rows={3} placeholder="Chia sẻ cảm nhận của bạn về sản phẩm (tối thiểu 10 ký tự)" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="input" />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <Icon name="camera" className="w-5 h-5 text-brand-600" />
            <span>{form.photo ? form.photo.name : "Gửi kèm ảnh chụp thực tế"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setForm({ ...form, photo: e.target.files?.[0] ?? null })} />
          </label>
          <button className="btn btn-primary">Gửi đánh giá</button>
        </form>
      )}
      {msg && <p className="mt-3 text-sm text-brand-700">{msg}</p>}

      <div className="flex flex-wrap gap-2 my-4">
        <button onClick={() => setFilter(null)} className={`chip ${filter === null ? "chip-active" : ""}`}>Tất cả</button>
        <button onClick={() => setFilter("photo")} className={`chip ${filter === "photo" ? "chip-active" : ""}`}>Có hình ảnh</button>
        {[5, 4, 3, 2, 1].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`chip ${filter === s ? "chip-active" : ""}`}>{s} sao</button>
        ))}
      </div>
      <ul className="divide-y">
        {list.map((r) => (
          <li key={r.id} className="py-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-sm">{r.name[0]}</span>
              <b className="text-sm">{r.name}</b>
              <span className="text-xs text-green-600 flex items-center gap-0.5"><Icon name="check" className="w-3.5 h-3.5" />Đã mua tại STech</span>
            </div>
            <div className="ml-10 mt-1">
              <Stars n={r.rating} />
              <p className="text-sm mt-1">{r.content}</p>
              {r.hasPhoto && <div className="mt-2 w-20 h-20 rounded-lg bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-500"><Icon name="camera" /></div>}
              <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString("vi-VN")}</p>
            </div>
          </li>
        ))}
        {!list.length && <li className="py-6 text-center text-gray-500 text-sm">Chưa có đánh giá phù hợp</li>}
      </ul>
    </section>
  );
}
