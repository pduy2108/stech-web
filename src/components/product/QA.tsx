"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Q = { id: number; name: string; content: string; answer: string | null; createdAt: string };

export default function QA({ productId, questions }: { productId: number; questions: Q[] }) {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, name, content }) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error); return; }
    setContent("");
    setMsg("Câu hỏi đã được gửi, nhân viên STech sẽ trả lời trong ít phút.");
    router.refresh();
  }

  return (
    <section className="card p-4 md:p-6">
      <h2 className="text-lg font-bold mb-4">Hỏi & Đáp</h2>
      <form onSubmit={submit} className="space-y-2 mb-5">
        <textarea required minLength={5} rows={3} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Mời bạn đặt câu hỏi, STech sẽ trả lời ngay..." className="input" />
        <div className="flex gap-2">
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Họ tên" className="input max-w-xs" />
          <button className="btn btn-primary shrink-0">Gửi câu hỏi</button>
        </div>
        {msg && <p className="text-sm text-brand-700">{msg}</p>}
      </form>
      <ul className="space-y-4">
        {questions.map((q) => (
          <li key={q.id}>
            <p className="text-sm"><b>{q.name}</b> <span className="text-xs text-gray-400">{new Date(q.createdAt).toLocaleDateString("vi-VN")}</span></p>
            <p className="text-sm mt-0.5">{q.content}</p>
            {q.answer && (
              <div className="mt-2 ml-5 bg-gray-50 rounded-xl p-3 text-sm">
                <p className="font-bold text-brand-700">STech <span className="text-[10px] bg-brand-600 text-white rounded px-1 py-0.5 ml-1">QTV</span></p>
                <p className="mt-0.5">{q.answer}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
