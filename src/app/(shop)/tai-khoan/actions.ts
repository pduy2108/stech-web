"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCustomerPhone } from "@/lib/auth";
import { DISTRICTS } from "@/lib/constants";

export type ProfileState = { ok?: boolean; error?: string };

// Cập nhật thông tin cá nhân & địa chỉ giao hàng mặc định của khách đã xác thực OTP
export async function updateProfile(_prev: ProfileState, fd: FormData): Promise<ProfileState> {
  const phone = await getCustomerPhone();
  if (!phone) return { error: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại" };

  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const email = String(fd.get("email") ?? "").trim().slice(0, 120);
  const province = String(fd.get("province") ?? "");
  const district = String(fd.get("district") ?? "");
  const address = String(fd.get("address") ?? "").trim().slice(0, 200);

  if (name.length < 2) return { error: "Vui lòng nhập họ tên" };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email không hợp lệ" };
  if (province && !DISTRICTS[province]?.includes(district)) return { error: "Quận/Huyện không thuộc Tỉnh/Thành đã chọn" };

  const data = { name, email: email || null, province: province || null, district: province ? district : null, address: address || null };
  await prisma.customer.upsert({ where: { phone }, create: { phone, ...data }, update: data });
  revalidatePath("/tai-khoan");
  return { ok: true };
}
