import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getFlashPriceMap } from "@/lib/queries";
import { evaluateCoupon, installmentPlan, pointsEarned, POINT_VALUE } from "@/lib/pricing";
import { DISTRICTS, PAYMENT_METHODS, PROVINCES, shippingQuote, tierOf } from "@/lib/constants";
import { getCustomerPhone } from "@/lib/auth";
import { sendNotification } from "@/lib/integrations";

type Body = {
  items: { variantId: number; qty: number }[];
  name: string; phone: string; email?: string;
  deliveryMethod: "delivery" | "pickup";
  province: string; district: string; address?: string; storeId?: number;
  paymentMethod: string;
  couponCode?: string; usePoints?: boolean;
  vat?: { company: string; taxCode: string; address: string; email: string } | null;
  extraServices?: string[];
  installment?: { company: string; prepayPercent: number; months: number } | null;
  note?: string;
};

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

function genCode() {
  return "ST" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
}

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Body | null;
  if (!b || !Array.isArray(b.items) || !b.items.length) return bad("Giỏ hàng trống");
  const name = String(b.name ?? "").trim();
  const phone = String(b.phone ?? "").replace(/\s/g, "");
  if (name.length < 2) return bad("Vui lòng nhập họ tên");
  if (!/^0\d{9}$/.test(phone)) return bad("Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)");
  if (!(PROVINCES as readonly string[]).includes(b.province) || !DISTRICTS[b.province]?.includes(b.district)) return bad("Vui lòng chọn Tỉnh/Thành và Quận/Huyện");
  if (!PAYMENT_METHODS[b.paymentMethod]) return bad("Phương thức thanh toán không hợp lệ");
  if (b.deliveryMethod === "delivery" && String(b.address ?? "").trim().length < 5) return bad("Vui lòng nhập địa chỉ nhận hàng");
  if (b.vat && (!b.vat.company || !/^\d{10}(-\d{3})?$/.test(b.vat.taxCode))) return bad("Thông tin xuất hóa đơn VAT chưa hợp lệ (MST 10 hoặc 13 số)");

  const items = b.items.map((i) => ({ variantId: Number(i.variantId), qty: Math.max(1, Math.min(5, Number(i.qty) || 1)) }));
  const variants = await prisma.variant.findMany({ where: { id: { in: items.map((i) => i.variantId) } }, include: { product: true, inventories: { include: { store: true } } } });
  if (variants.length !== items.length) return bad("Có sản phẩm không còn tồn tại, vui lòng tải lại giỏ hàng");

  // Xác định kho xuất hàng: cửa hàng khách chọn (nhận tại cửa hàng) hoặc kho tổng (giao tận nơi)
  let storeId: number;
  if (b.deliveryMethod === "pickup") {
    const store = await prisma.store.findUnique({ where: { id: Number(b.storeId) } });
    if (!store || store.isWarehouse) return bad("Vui lòng chọn cửa hàng nhận máy");
    storeId = store.id;
  } else {
    const wh = await prisma.store.findFirst({ where: { isWarehouse: true } });
    storeId = wh!.id;
  }

  // Giá luôn tính lại ở server (không tin giá từ trình duyệt), áp dụng Flash Sale nếu còn suất
  const flash = await getFlashPriceMap(items.map((i) => i.variantId));
  const lines = items.map((i) => {
    const v = variants.find((x) => x.id === i.variantId)!;
    const f = flash.get(v.id);
    const useFlash = f && f.remain >= i.qty;
    return { v, qty: i.qty, price: useFlash ? f!.price : v.price, flashItemId: useFlash ? f!.itemId : null };
  });
  for (const l of lines) {
    const inv = l.v.inventories.find((x) => x.storeId === storeId);
    if (!inv || inv.quantity < l.qty) return bad(`${l.v.product.name} (${l.v.version} - ${l.v.color}) không đủ hàng tại ${b.deliveryMethod === "pickup" ? "cửa hàng đã chọn" : "kho"}`);
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const coupon = await evaluateCoupon(b.couponCode, subtotal);
  if (b.couponCode && "error" in coupon && coupon.error) return bad(coupon.error);

  // Điểm tích lũy: chỉ dùng được khi khách đã xác thực OTP đúng số điện thoại
  let pointsUsed = 0;
  const verifiedPhone = await getCustomerPhone();
  const existing = await prisma.customer.findUnique({ where: { phone } });
  if (b.usePoints && existing && verifiedPhone === phone) {
    const maxByOrder = Math.floor(((subtotal - coupon.discount) * 0.2) / POINT_VALUE);
    pointsUsed = Math.min(existing.points, maxByOrder);
  }

  const ship = b.deliveryMethod === "delivery" ? shippingQuote(b.province, subtotal) : { fee: 0, hours: 0, carrier: "" };
  const total = Math.max(0, subtotal - coupon.discount - pointsUsed * POINT_VALUE + ship.fee);

  let installment: string | null = null;
  if (b.paymentMethod === "installment" || b.paymentMethod === "card_installment") {
    const months = [6, 9, 12].includes(Number(b.installment?.months)) ? Number(b.installment!.months) : 6;
    const prepayPercent = Math.max(20, Math.min(70, Number(b.installment?.prepayPercent) || 30));
    const type = b.paymentMethod === "card_installment" ? "card" : "company";
    const plan = installmentPlan(total, prepayPercent, months, type);
    installment = JSON.stringify({ company: type === "card" ? "Thẻ tín dụng" : b.installment?.company ?? "Home Credit", prepayPercent: type === "card" ? 0 : prepayPercent, months, ...plan });
  }

  const now = Date.now();
  const order = await prisma.$transaction(async (tx) => {
    // Trừ tồn kho có điều kiện (tránh bán âm khi nhiều người mua cùng lúc trong Flash Sale)
    for (const l of lines) {
      const r = await tx.inventory.updateMany({ where: { variantId: l.v.id, storeId, quantity: { gte: l.qty } }, data: { quantity: { decrement: l.qty } } });
      if (r.count === 0) throw new Error(`${l.v.product.name} vừa hết hàng`);
      if (l.flashItemId) await tx.flashSaleItem.update({ where: { id: l.flashItemId }, data: { sold: { increment: l.qty } } });
      await tx.product.update({ where: { id: l.v.productId }, data: { soldCount: { increment: l.qty } } });
    }
    // Lưu địa chỉ giao hàng gần nhất làm địa chỉ mặc định của tài khoản.
    // Chỉ ghi đè hồ sơ khi người đặt đã đăng nhập đúng số điện thoại đó (tránh người khác sửa hồ sơ của bạn).
    const profile = b.deliveryMethod === "delivery"
      ? { province: b.province, district: b.district, address: String(b.address).trim() }
      : {};
    const canEditProfile = verifiedPhone === phone;
    const customer = await tx.customer.upsert({
      where: { phone },
      create: { phone, name, email: b.email || null, ...profile, points: pointsEarned(total), totalSpent: total },
      update: {
        ...(canEditProfile ? { name, ...(b.email ? { email: b.email } : {}), ...profile } : {}),
        points: { increment: pointsEarned(total) - pointsUsed }, totalSpent: { increment: total },
      },
    });
    return tx.order.create({
      data: {
        code: genCode(), customerId: customer.id, customerName: name, phone, email: b.email || null,
        deliveryMethod: b.deliveryMethod, province: b.province, district: b.district,
        address: b.deliveryMethod === "delivery" ? String(b.address).trim() : null,
        storeId: b.deliveryMethod === "pickup" ? storeId : null,
        paymentMethod: b.paymentMethod, subtotal, discount: coupon.discount, pointsUsed, shippingFee: ship.fee, total,
        couponCode: coupon.coupon?.code ?? null,
        vatInvoice: b.vat ? JSON.stringify(b.vat) : null,
        extraServices: (b.extraServices ?? []).filter((s) => ["multi_device", "data_transfer"].includes(s)).join(","),
        installment, note: b.note?.slice(0, 500) || null,
        holdUntil: b.deliveryMethod === "pickup" ? new Date(now + 24 * 3600_000) : null,
        expectedAt: b.deliveryMethod === "delivery" ? new Date(now + ship.hours * 3600_000) : null,
        items: { create: lines.map((l) => ({ variantId: l.v.id, productName: l.v.product.name, variantLabel: `${l.v.version} - ${l.v.color}`, price: l.price, quantity: l.qty })) },
        history: { create: [{ status: "pending", note: "Khách đặt hàng trên website" }] },
      },
    });
  }).catch((e: Error) => e);

  if (order instanceof Error) return bad(order.message, 409);

  await sendNotification(phone, `STech: Don hang ${order.code} da duoc tiep nhan. Tong tien ${total.toLocaleString("vi-VN")}d. Tra cuu tai stech.vn`);
  return NextResponse.json({ code: order.code, total, tier: tierOf(total) });
}
