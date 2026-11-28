import { prisma } from "./prisma";
import { normalizeSearch } from "./format";

type Row = { slug: string; name: string; price: number; originalPrice: number; kind: string; colorHex: string; soldCount: number; key: string };

// Chỉ mục tìm kiếm được cache trong bộ nhớ 60 giây để giảm tải DB khi có nhiều truy cập (Flash Sale)
let cache: { at: number; rows: Row[] } | null = null;

export async function getSearchIndex() {
  if (cache && Date.now() - cache.at < 60_000) return cache.rows;
  const products = await prisma.product.findMany({
    select: { slug: true, name: true, price: true, originalPrice: true, kind: true, soldCount: true, brand: { select: { name: true } }, category: { select: { name: true } }, variants: { select: { colorHex: true }, take: 1 } },
  });
  const rows = products.map((p) => ({
    slug: p.slug, name: p.name, price: p.price, originalPrice: p.originalPrice, kind: p.kind, soldCount: p.soldCount,
    colorHex: p.variants[0]?.colorHex ?? "#888",
    key: normalizeSearch(`${p.name} ${p.brand.name} ${p.category.name}`),
  }));
  cache = { at: Date.now(), rows };
  return rows;
}

export function matchQuery(rows: Row[], q: string) {
  const terms = normalizeSearch(q).split(" ").filter(Boolean);
  if (!terms.length) return [];
  return rows.filter((r) => terms.every((t) => r.key.includes(t))).sort((a, b) => b.soldCount - a.soldCount);
}
