import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { answerQuestion, createArticle } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Articles() {
  await requireStaff("articles");
  const [articles, questions] = await Promise.all([
    prisma.article.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.question.findMany({ where: { answer: null }, include: { product: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Bài viết & Hỏi đáp</h1>
      {questions.length > 0 && (
        <section className="card p-4 space-y-3">
          <h2 className="font-bold">Câu hỏi chờ trả lời ({questions.length})</h2>
          {questions.map((q) => (
            <form key={q.id} action={answerQuestion} className="border rounded-xl p-3 space-y-2 text-sm">
              <p><b>{q.name}</b> hỏi về <Link href={`/san-pham/${q.product.slug}`} className="text-brand-600">{q.product.name}</Link>: {q.content}</p>
              <input type="hidden" name="id" value={q.id} />
              <div className="flex gap-2"><input name="answer" required placeholder="Nhập câu trả lời..." className="input" /><button className="btn btn-primary shrink-0">Trả lời</button></div>
            </form>
          ))}
        </section>
      )}
      <details className="card p-4">
        <summary className="font-bold cursor-pointer">+ Viết bài mới</summary>
        <form action={createArticle} className="space-y-2 mt-3 text-sm">
          <input name="title" required placeholder="Tiêu đề" className="input" />
          <div className="grid sm:grid-cols-[1fr_200px] gap-2">
            <input name="excerpt" placeholder="Mô tả ngắn (meta description)" className="input" />
            <input name="tag" placeholder="Chuyên mục" className="input" />
          </div>
          <textarea name="content" required rows={8} placeholder={"Nội dung. Cách đoạn bằng dòng trống.\n## Dòng bắt đầu bằng ## là tiêu đề mục"} className="input" />
          <button className="btn btn-primary">Đăng bài</button>
        </form>
      </details>
      <div className="card divide-y">
        {articles.map((a) => (
          <div key={a.id} className="p-3 flex justify-between gap-3 text-sm">
            <span><Link href={`/tin-tuc/${a.slug}`} className="font-semibold hover:text-brand-600" target="_blank">{a.title}</Link><br /><span className="text-xs text-gray-500">{a.tag} · {a.createdAt.toLocaleDateString("vi-VN")}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}
