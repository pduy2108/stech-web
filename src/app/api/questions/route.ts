import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const productId = Number(body?.productId);
  const name = String(body?.name ?? "").trim().slice(0, 60);
  const content = String(body?.content ?? "").trim().slice(0, 1000);
  if (!productId || name.length < 2 || content.length < 5) {
    return NextResponse.json({ error: "Vui lòng nhập họ tên và nội dung câu hỏi" }, { status: 400 });
  }
  await prisma.question.create({ data: { productId, name, content } });
  return NextResponse.json({ ok: true });
}
