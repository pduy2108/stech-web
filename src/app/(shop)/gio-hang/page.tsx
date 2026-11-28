import type { Metadata } from "next";
import { Suspense } from "react";
import Checkout from "./Checkout";
import { getProvince } from "@/lib/queries";
import { getCustomerPhone } from "@/lib/auth";

export const metadata: Metadata = { title: "Giỏ hàng & Thanh toán", robots: { index: false } };

export default async function CartPage() {
  const [province, phone] = await Promise.all([getProvince(), getCustomerPhone()]);
  return (
    <div className="container-page py-4 space-y-4">
      <h1 className="text-2xl font-extrabold">Giỏ hàng & Đặt hàng</h1>
      <Suspense><Checkout defaultProvince={province} session={phone ?? ""} /></Suspense>
    </div>
  );
}
