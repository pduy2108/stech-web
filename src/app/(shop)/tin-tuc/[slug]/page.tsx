import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await prisma.article.findUnique({ where: { slug } });
  return a ? { title: a.title, description: a.excerpt, alternates: { canonical: `/tin-tuc/${slug}` }, openGraph: { type: "article", title: a.title } } : {};
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const a = await prisma.article.findUnique({ where: { slug } });
  if (!a) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "Article", headline: a.title, datePublished: a.createdAt.toISOString(), author: { "@type": "Organization", name: "STech" } };
  return (
    <div className="container-page py-4 max-w-3xl space-y-3">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-gray-500"><Link href="/">Trang chủ</Link> › <Link href="/tin-tuc">Tin công nghệ</Link></nav>
      <article className="card p-6">
        <span className="text-xs font-semibold text-brand-600">{a.tag}</span>
        <h1 className="text-2xl font-extrabold mt-1">{a.title}</h1>
        <p className="text-sm text-gray-400 mt-1">{a.createdAt.toLocaleDateString("vi-VN")} · Biên tập viên STech</p>
        <p className="font-medium mt-4">{a.excerpt}</p>
        <div className="prose-article mt-3" dangerouslySetInnerHTML={{ __html: a.content }} />
      </article>
    </div>
  );
}
