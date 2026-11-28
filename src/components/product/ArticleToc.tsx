"use client";

import { useState } from "react";

type Heading = { id: string; text: string; level: number };

export default function ArticleToc({ html, headings }: { html: string; headings: Heading[] }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="card p-4 md:p-6">
      {headings.length > 0 && (
        <div className="bg-brand-50 rounded-xl p-4 mb-4">
          <p className="font-bold mb-2">Mục lục</p>
          <ol className="space-y-1 text-sm">
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? "ml-4" : ""}>
                <a href={`#${h.id}`} onClick={() => setExpanded(true)} className="text-brand-700 hover:underline">{h.text}</a>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className={`relative overflow-hidden ${expanded ? "" : "max-h-[420px]"}`}>
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />
        {!expanded && <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-white to-transparent" />}
      </div>
      <div className="text-center mt-3">
        <button onClick={() => setExpanded(!expanded)} className="btn btn-outline text-sm">{expanded ? "Thu gọn ▲" : "Xem thêm ▼"}</button>
      </div>
    </div>
  );
}
