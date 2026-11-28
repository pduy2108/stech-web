import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const productId = Number(body?.productId);
  const rating = Number(body?.rating);
  const name = String(body?.name ?? "").trim().slice(0, 60);
  const content = String(body?.content ?? "").trim().slice(0, 2000);
  if (!productId || rating < 1 || rating > 5 || name.length < 2 || content.length < 10) {
    return NextResponse.json({ error: "Vui lòng nhập đủ họ tên, số sao và nội dung (tối thiểu 10 ký tự)" }, { status: 400 });
  }
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Sản phẩm không tồn tại" }, { status: 404 });

  await prisma.review.create({ data: { productId, rating, name, content, hasPhoto: !!body?.hasPhoto } });
  const agg = await prisma.review.aggregate({ where: { productId }, _avg: { rating: true }, _count: true });
  await prisma.product.update({ where: { id: productId }, data: { rating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count } });
  return NextResponse.json({ ok: true });
}
