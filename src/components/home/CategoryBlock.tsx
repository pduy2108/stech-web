"use client";

import Link from "next/link";
import { useState } from "react";
import ProductCard from "../ProductCard";
import type { CardProduct } from "@/lib/queries";

export default function CategoryBlock({ title, slug, products }: { title: string; slug: string; products: CardProduct[] }) {
  const brands = Array.from(new Map(products.map((p) => [p.brand.slug, p.brand])).values());
  const [brand, setBrand] = useState<string | null>(null);
  const list = (brand ? products.filter((p) => p.brand.slug === brand) : products).slice(0, 10);

  return (
    <section className="card p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-extrabold uppercase">{title}</h2>
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          <button className={`chip ${!brand ? "chip-active" : ""}`} onClick={() => setBrand(null)}>Tất cả</button>
          {brands.map((b) => (
            <button key={b.slug} className={`chip ${brand === b.slug ? "chip-active" : ""}`} onClick={() => setBrand(b.slug)}>{b.name}</button>
          ))}
          <Link href={`/danh-muc/${slug}`} className="chip text-brand-600">Xem tất cả ›</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {list.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
