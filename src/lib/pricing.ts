import { prisma } from "./prisma";

export async function evaluateCoupon(code: string | undefined | null, subtotal: number) {
  if (!code) return { discount: 0, coupon: null as null | { code: string; description: string } };
  const c = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!c || !c.active) return { discount: 0, coupon: null, error: "Mã giảm giá không tồn tại hoặc đã hết hạn" };
  if (subtotal < c.minOrder) return { discount: 0, coupon: null, error: `Đơn hàng tối thiểu ${c.minOrder.toLocaleString("vi-VN")}₫ để dùng mã này` };
  let discount = c.type === "percent" ? Math.floor((subtotal * c.value) / 100) : c.value;
  if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  return { discount: Math.min(discount, subtotal), coupon: { code: c.code, description: c.description } };
}

// 1 điểm = 1.000đ, tối đa 20% giá trị đơn. Tích 1 điểm cho mỗi 10.000đ
export const POINT_VALUE = 1000;
export const pointsEarned = (total: number) => Math.floor(total / 10_000);

export { installmentPlan } from "./installment";
