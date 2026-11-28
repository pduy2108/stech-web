import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { evaluateCoupon } from "@/lib/pricing";
import { getCustomerPhone } from "@/lib/auth";
import { getFlashPriceMap } from "@/lib/queries";
import { tierOf } from "@/lib/constants";

// Trả về: giá hiện tại của các biến thể trong giỏ, cửa hàng còn đủ hàng, kết quả mã giảm giá, điểm tích lũy
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const items: { variantId: number; qty: number }[] = Array.isArray(b.items) ? b.items : [];
  const ids = items.map((i) => Number(i.variantId));

  const [variants, stores, flash] = await Promise.all([
    prisma.variant.findMany({ where: { id: { in: ids } }, include: { inventories: true } }),
    prisma.store.findMany({ where: { isWarehouse: false, province: String(b.province ?? "") } }),
    getFlashPriceMap(ids),
  ]);

  const prices = Object.fromEntries(variants.map((v) => [v.id, flash.get(v.id)?.price ?? v.price]));
  const subtotal = items.reduce((s, i) => s + (prices[i.variantId] ?? 0) * i.qty, 0);

  const pickupStores = stores.map((s) => ({
    id: s.id, name: s.name, address: s.address, district: s.district,
    available: items.every((i) => (variants.find((v) => v.id === Number(i.variantId))?.inventories.find((x) => x.storeId === s.id)?.quantity ?? 0) >= i.qty),
  }));

  const coupon = b.couponCode ? await evaluateCoupon(String(b.couponCode), subtotal) : null;

  const phone = await getCustomerPhone();
  const customer = phone ? await prisma.customer.findUnique({ where: { phone } }) : null;

  return NextResponse.json({
    prices, subtotal, pickupStores,
    coupon: coupon ? { discount: coupon.discount, info: coupon.coupon, error: "error" in coupon ? coupon.error : undefined } : null,
    member: phone
      ? {
          phone, name: customer?.name ?? "", points: customer?.points ?? 0, tier: tierOf(customer?.totalSpent ?? 0),
          email: customer?.email ?? "", province: customer?.province ?? "", district: customer?.district ?? "", address: customer?.address ?? "",
        }
      : null,
  });
}
