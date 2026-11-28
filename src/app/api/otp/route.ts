import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_COOKIE, makeToken } from "@/lib/auth";
import { sendNotification } from "@/lib/integrations";

// POST {action:"send", phone} -> gửi OTP qua SMS/ZNS (mô phỏng)
// POST {action:"verify", phone, code} -> xác thực, đặt cookie phiên khách hàng
// POST {action:"logout"}
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const phone = String(b.phone ?? "").replace(/\s/g, "");

  if (b.action === "logout") {
    (await cookies()).delete(CUSTOMER_COOKIE);
    return NextResponse.json({ ok: true });
  }
  if (!/^0\d{9}$/.test(phone)) return NextResponse.json({ error: "Số điện thoại không hợp lệ" }, { status: 400 });

  if (b.action === "send") {
    // Giới hạn tần suất: tối đa 3 mã / 10 phút / số điện thoại
    const recent = await prisma.otpCode.count({ where: { phone, expiresAt: { gt: new Date(Date.now() - 5 * 60_000) } } });
    if (recent >= 3) return NextResponse.json({ error: "Bạn yêu cầu quá nhiều lần, vui lòng thử lại sau ít phút" }, { status: 429 });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await prisma.otpCode.create({ data: { phone, code, expiresAt: new Date(Date.now() + 5 * 60_000) } });
    await sendNotification(phone, `Ma OTP tra cuu don hang STech cua ban la ${code}. Hieu luc 5 phut.`);
    // Bản demo trả mã về để hiển thị (vì chưa nối SMS thật). Khi production: KHÔNG trả về mã.
    return NextResponse.json({ ok: true, demoCode: process.env.NODE_ENV === "production" && process.env.DEMO_OTP !== "1" ? undefined : code });
  }

  if (b.action === "verify") {
    const otp = await prisma.otpCode.findFirst({ where: { phone, code: String(b.code ?? ""), used: false, expiresAt: { gt: new Date() } }, orderBy: { id: "desc" } });
    if (!otp) return NextResponse.json({ error: "Mã OTP không đúng hoặc đã hết hạn" }, { status: 400 });
    await prisma.otpCode.update({ where: { id: otp.id }, data: { used: true } });
    (await cookies()).set(CUSTOMER_COOKIE, makeToken({ phone }, 24), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 86400, secure: process.env.NODE_ENV === "production" });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Yêu cầu không hợp lệ" }, { status: 400 });
}
