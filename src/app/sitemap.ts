import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

// Sitemap tự động sinh từ CSDL: /sitemap.xml
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, articles] = await Promise.all([
    prisma.category.findMany({ select: { slug: true } }),
    prisma.product.findMany({ select: { slug: true, createdAt: true } }),
    prisma.article.findMany({ select: { slug: true, createdAt: true } }),
  ]);
  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    ...categories.map((c) => ({ url: `${SITE.url}/danh-muc/${c.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...products.map((p) => ({ url: `${SITE.url}/san-pham/${p.slug}`, lastModified: p.createdAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE.url}/tin-tuc`, changeFrequency: "daily", priority: 0.6 },
    ...articles.map((a) => ({ url: `${SITE.url}/tin-tuc/${a.slug}`, lastModified: a.createdAt, priority: 0.5 })),
  ];
}
