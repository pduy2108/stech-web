import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { PROVINCES } from "./constants";
import type { Prisma } from "@prisma/client";

export async function getProvince() {
  const c = await cookies();
  const p = c.get("province")?.value;
  return p && (PROVINCES as readonly string[]).includes(decodeURIComponent(p)) ? decodeURIComponent(p) : PROVINCES[0];
}

export const getCategories = () => prisma.category.findMany({ orderBy: { sort: "asc" } });

export const cardSelect = {
  id: true, name: true, slug: true, kind: true, price: true, originalPrice: true,
  rating: true, reviewCount: true, soldCount: true, installment0: true, isUsed: true,
  ram: true, storage: true, screenSize: true, refreshRate: true, chargePower: true,
  brand: { select: { name: true, slug: true } },
  variants: { select: { colorHex: true }, take: 4 },
} satisfies Prisma.ProductSelect;

export type CardProduct = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

export async function getActiveFlashSale() {
  const now = new Date();
  return prisma.flashSale.findFirst({
    where: { active: true, startAt: { lte: now }, endAt: { gte: now } },
    include: {
      items: {
        include: { variant: { include: { product: { select: cardSelect } } } },
      },
    },
  });
}

export async function getUpcomingFlashSale() {
  return prisma.flashSale.findFirst({ where: { active: true, startAt: { gt: new Date() } }, orderBy: { startAt: "asc" } });
}

// Giá Flash Sale đang áp dụng cho các biến thể (variantId -> giá)
export async function getFlashPriceMap(variantIds: number[]) {
  const now = new Date();
  const items = await prisma.flashSaleItem.findMany({
    where: { variantId: { in: variantIds }, flashSale: { active: true, startAt: { lte: now }, endAt: { gte: now } } },
    include: { flashSale: true },
  });
  const map = new Map<number, { price: number; remain: number; endAt: Date; itemId: number }>();
  for (const it of items) if (it.sold < it.quota) map.set(it.variantId, { price: it.salePrice, remain: it.quota - it.sold, endAt: it.flashSale.endAt, itemId: it.id });
  return map;
}
