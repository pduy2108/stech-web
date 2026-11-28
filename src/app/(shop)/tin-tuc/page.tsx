import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import DeviceArt from "@/components/DeviceArt";

export const metadata: Metadata = { title: "Tin công nghệ, đánh giá sản phẩm", description: "Tin tức công nghệ mới nhất, đánh giá chi tiết điện thoại, laptop, mẹo hay từ STech." };

const GRADS = ["from-sky-400 to-brand-700", "from-rose-400 to-purple-700", "from-amber-400 to-orange-600", "from-emerald-400 to-teal-700"];

export default async function News() {
  const articles = await prisma.article.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="container-page py-4 space-y-4">
      <h1 className="text-2xl font-extrabold">Tin công nghệ</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map((a, i) => (
          <Link key={a.id} href={`/tin-tuc/${a.slug}`} className="card overflow-hidden group">
            <div className={`aspect-video flex items-center justify-center bg-gradient-to-br ${GRADS[i % 4]}`}>
              <DeviceArt kind={["phone", "laptop", "phone", "accessory"][i % 4]} color="#e5e7eb" className="h-3/4" />
            </div>
            <div className="p-4">
              <span className="text-xs font-semibold text-brand-600">{a.tag}</span>
              <h2 className="font-bold leading-snug group-hover:text-brand-600">{a.title}</h2>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{a.excerpt}</p>
              <p className="text-xs text-gray-400 mt-2">{a.createdAt.toLocaleDateString("vi-VN")}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
