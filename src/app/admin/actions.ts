"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomBytes, scryptSync } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, requireStaff } from "@/lib/auth";
import { ORDER_STATUS, ROLES } from "@/lib/constants";
import { slugify } from "@/lib/format";
import { createShipment, sendNotification, syncToPOS } from "@/lib/integrations";

const num = (v: FormDataEntryValue | null) => Number(String(v ?? "").replace(/[^\d]/g, "")) || 0;
const str = (v: FormDataEntryValue | null) => String(v ?? "").trim();

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ===== ĐƠN HÀNG =====
export async function updateOrderStatus(fd: FormData) {
  const staff = await requireStaff("orders");
  const id = num(fd.get("id"));
  const status = str(fd.get("status"));
  if (!ORDER_STATUS[status]) return;
  const order = await prisma.order.findUniqueOrThrow({ where: { id }, include: { items: true } });

  // Hủy / đổi trả: hoàn lại tồn kho
  if ((status === "cancelled" || status === "returned") && !["cancelled", "returned"].includes(order.status)) {
    const storeId = order.storeId ?? (await prisma.store.findFirst({ where: { isWarehouse: true } }))!.id;
    for (const it of order.items) {
      await prisma.inventory.update({ where: { variantId_storeId: { variantId: it.variantId, storeId } }, data: { quantity: { increment: it.quantity } } });
    }
  }
  let note = str(fd.get("note")) || `Chuyển trạng thái: ${ORDER_STATUS[status].label}`;
  if (status === "shipping" && order.deliveryMethod === "delivery") {
    const { tracking } = await createShipment(order.code, "GHN");
    note += ` · Mã vận đơn ${tracking}`;
  }
  await prisma.order.update({
    where: { id },
    data: {
      status,
      paymentStatus: status === "completed" ? "paid" : undefined,
      history: { create: { status, note, by: staff.name } },
    },
  });
  await sendNotification(order.phone, `STech: Don hang ${order.code} - ${ORDER_STATUS[status].label}`);
  await syncToPOS("order.updated", { code: order.code, status });
  revalidatePath(`/admin/don-hang/${id}`);
  revalidatePath("/admin/don-hang");
}

export async function assignImei(fd: FormData) {
  await requireStaff("orders");
  const orderItemId = num(fd.get("orderItemId"));
  const imeiId = num(fd.get("imeiId"));
  const item = await prisma.orderItem.findUniqueOrThrow({ where: { id: orderItemId }, include: { imeis: true } });
  if (item.imeis.length >= item.quantity) return;
  await prisma.imei.updateMany({ where: { id: imeiId, variantId: item.variantId, orderItemId: null }, data: { orderItemId, soldAt: new Date() } });
  revalidatePath(`/admin/don-hang/${item.orderId}`);
}

// ===== SẢN PHẨM / SKU =====
export async function updateVariant(fd: FormData) {
  await requireStaff("products");
  const id = num(fd.get("id"));
  const price = num(fd.get("price"));
  const originalPrice = num(fd.get("originalPrice"));
  if (!price) return;
  const v = await prisma.variant.update({ where: { id }, data: { price, originalPrice: Math.max(price, originalPrice) } });
  const agg = await prisma.variant.aggregate({ where: { productId: v.productId }, _min: { price: true, originalPrice: true } });
  await prisma.product.update({ where: { id: v.productId }, data: { price: agg._min.price!, originalPrice: agg._min.originalPrice! } });
  revalidatePath("/admin/san-pham");
}

export async function updateProductPromotions(fd: FormData) {
  await requireStaff("products");
  const id = num(fd.get("id"));
  const promos = str(fd.get("promotions")).split("\n").map((s) => s.trim()).filter(Boolean);
  await prisma.product.update({ where: { id }, data: { promotions: JSON.stringify(promos), featured: fd.get("featured") === "on" } });
  revalidatePath(`/admin/san-pham/${id}`);
}

export async function addVariant(fd: FormData) {
  await requireStaff("products");
  const productId = num(fd.get("productId"));
  const version = str(fd.get("version"));
  const color = str(fd.get("color"));
  const price = num(fd.get("price"));
  if (!version || !color || !price) return;
  const p = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  const stores = await prisma.store.findMany();
  await prisma.variant.create({
    data: {
      productId, version, color, colorHex: str(fd.get("colorHex")) || "#6b7280", price, originalPrice: Math.max(price, num(fd.get("originalPrice"))),
      sku: `${slugify(p.name).toUpperCase().slice(0, 18)}-${slugify(version).toUpperCase()}-${slugify(color).toUpperCase()}`,
      inventories: { create: stores.map((s) => ({ storeId: s.id, quantity: 0 })) },
    },
  });
  revalidatePath(`/admin/san-pham/${productId}`);
}

export async function createProduct(fd: FormData) {
  await requireStaff("products");
  const name = str(fd.get("name"));
  const price = num(fd.get("price"));
  const categoryId = num(fd.get("categoryId"));
  const brandId = num(fd.get("brandId"));
  if (!name || !price) return;
  const cat = await prisma.category.findUniqueOrThrow({ where: { id: categoryId } });
  const stores = await prisma.store.findMany();
  const slug = slugify(name);
  const p = await prisma.product.create({
    data: {
      name, slug, categoryId, brandId, kind: cat.kind === "used" ? "phone" : cat.kind, price, originalPrice: price,
      description: `<h2>Giới thiệu ${name}</h2><p>Nội dung đang được cập nhật.</p>`,
      specs: "[]", summarySpecs: "[]", promotions: "[]", boxContents: "Sản phẩm, Sách hướng dẫn", warranty: "Bảo hành chính hãng 12 tháng",
      variants: {
        create: {
          sku: `${slug.toUpperCase().slice(0, 18)}-STD`, version: str(fd.get("version")) || "Tiêu chuẩn", color: str(fd.get("color")) || "Đen", colorHex: "#1f2937", price, originalPrice: price,
          inventories: { create: stores.map((s) => ({ storeId: s.id, quantity: 0 })) },
        },
      },
    },
  });
  await syncToPOS("product.created", { sku: slug });
  redirect(`/admin/san-pham/${p.id}`);
}

// ===== KHO =====
export async function setInventory(fd: FormData) {
  await requireStaff("inventory");
  const variantId = num(fd.get("variantId"));
  const storeId = num(fd.get("storeId"));
  const quantity = Math.max(0, num(fd.get("quantity")));
  await prisma.inventory.upsert({ where: { variantId_storeId: { variantId, storeId } }, create: { variantId, storeId, quantity }, update: { quantity } });
  await syncToPOS("inventory.updated", { variantId, storeId, quantity });
  revalidatePath("/admin/kho");
}

export async function transferStock(fd: FormData) {
  await requireStaff("inventory");
  const variantId = num(fd.get("variantId"));
  const from = num(fd.get("from"));
  const to = num(fd.get("to"));
  const qty = num(fd.get("qty"));
  if (!qty || from === to) return;
  await prisma.$transaction(async (tx) => {
    const r = await tx.inventory.updateMany({ where: { variantId, storeId: from, quantity: { gte: qty } }, data: { quantity: { decrement: qty } } });
    if (!r.count) throw new Error("Kho xuất không đủ hàng");
    await tx.inventory.upsert({ where: { variantId_storeId: { variantId, storeId: to } }, create: { variantId, storeId: to, quantity: qty }, update: { quantity: { increment: qty } } });
  }).catch(() => null);
  revalidatePath("/admin/kho");
}

// ===== FLASH SALE =====
export async function createFlashSale(fd: FormData) {
  await requireStaff("flashsale");
  const name = str(fd.get("name"));
  const startAt = new Date(str(fd.get("startAt")));
  const endAt = new Date(str(fd.get("endAt")));
  if (!name || isNaN(+startAt) || isNaN(+endAt) || endAt <= startAt) return;
  await prisma.flashSale.create({ data: { name, startAt, endAt } });
  revalidatePath("/admin/flash-sale");
}

export async function addFlashItem(fd: FormData) {
  await requireStaff("flashsale");
  const flashSaleId = num(fd.get("flashSaleId"));
  const variantId = num(fd.get("variantId"));
  const salePrice = num(fd.get("salePrice"));
  const quota = num(fd.get("quota"));
  if (!variantId || !salePrice || !quota) return;
  await prisma.flashSaleItem.create({ data: { flashSaleId, variantId, salePrice, quota } });
  revalidatePath("/admin/flash-sale");
}

export async function toggleFlashSale(fd: FormData) {
  await requireStaff("flashsale");
  const id = num(fd.get("id"));
  const fs = await prisma.flashSale.findUniqueOrThrow({ where: { id } });
  await prisma.flashSale.update({ where: { id }, data: { active: !fs.active } });
  revalidatePath("/admin/flash-sale");
}

export async function removeFlashItem(fd: FormData) {
  await requireStaff("flashsale");
  await prisma.flashSaleItem.delete({ where: { id: num(fd.get("id")) } });
  revalidatePath("/admin/flash-sale");
}

// ===== KHUYẾN MÃI =====
export async function createCoupon(fd: FormData) {
  await requireStaff("coupons");
  const code = str(fd.get("code")).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const type = str(fd.get("type")) === "fixed" ? "fixed" : "percent";
  const value = num(fd.get("value"));
  if (!code || !value) return;
  await prisma.coupon.upsert({
    where: { code },
    create: { code, type, value, description: str(fd.get("description")) || code, minOrder: num(fd.get("minOrder")), maxDiscount: num(fd.get("maxDiscount")) },
    update: { type, value, description: str(fd.get("description")) || code, minOrder: num(fd.get("minOrder")), maxDiscount: num(fd.get("maxDiscount")), active: true },
  });
  revalidatePath("/admin/khuyen-mai");
}

export async function toggleCoupon(fd: FormData) {
  await requireStaff("coupons");
  const id = num(fd.get("id"));
  const c = await prisma.coupon.findUniqueOrThrow({ where: { id } });
  await prisma.coupon.update({ where: { id }, data: { active: !c.active } });
  revalidatePath("/admin/khuyen-mai");
}

// ===== BÀI VIẾT =====
export async function createArticle(fd: FormData) {
  await requireStaff("articles");
  const title = str(fd.get("title"));
  const content = str(fd.get("content"));
  if (!title || !content) return;
  const html = content.split(/\n{2,}/).map((p) => (p.startsWith("## ") ? `<h2>${p.slice(3)}</h2>` : `<p>${p.replace(/</g, "&lt;")}</p>`)).join("");
  await prisma.article.create({ data: { title, slug: `${slugify(title)}-${Date.now().toString(36)}`, excerpt: str(fd.get("excerpt")) || title, tag: str(fd.get("tag")) || "Tin tức", content: html } });
  revalidatePath("/admin/bai-viet");
  revalidatePath("/tin-tuc");
}

export async function answerQuestion(fd: FormData) {
  await requireStaff("articles");
  await prisma.question.update({ where: { id: num(fd.get("id")) }, data: { answer: str(fd.get("answer")) } });
  revalidatePath("/admin/bai-viet");
}

// ===== NHÂN VIÊN =====
export async function createStaff(fd: FormData) {
  await requireStaff("staff");
  const username = str(fd.get("username")).toLowerCase();
  const password = str(fd.get("password"));
  const role = str(fd.get("role"));
  if (!username || password.length < 6 || !ROLES[role]) return;
  const salt = randomBytes(16).toString("hex");
  await prisma.staffUser.upsert({
    where: { username },
    create: { username, name: str(fd.get("name")) || username, role, passwordHash: `${salt}:${scryptSync(password, salt, 64).toString("hex")}` },
    update: { name: str(fd.get("name")) || username, role, passwordHash: `${salt}:${scryptSync(password, salt, 64).toString("hex")}` },
  });
  revalidatePath("/admin/nhan-vien");
}
