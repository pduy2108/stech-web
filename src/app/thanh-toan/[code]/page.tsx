import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { vnd } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";

export const metadata: Metadata = { title: "Cổng thanh toán (mô phỏng)", robots: { index: false } };

// Trang mô phỏng cổng thanh toán VNPay / MoMo / ZaloPay / Thẻ quốc tế.
// Khi tích hợp thật: chuyển hướng tới URL do cổng thanh toán trả về và xử lý IPN/callback có kiểm tra chữ ký.
export default async function MockGateway({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) notFound();

  async function pay(formData: FormData) {
    "use server";
    const ok = formData.get("result") === "success";
    if (ok) {
      await prisma.order.update({
        where: { code },
        data: { paymentStatus: "paid", history: { create: { status: "pending", note: `Thanh toán thành công qua ${PAYMENT_METHODS[order!.paymentMethod]}` } } },
      });
    }
    redirect(`/dat-hang-thanh-cong/${code}`);
  }

  const colors: Record<string, string> = { vnpay: "bg-[#005baa]", momo: "bg-[#a50064]", zalopay: "bg-[#0068ff]", card: "bg-gray-900" };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className={`${colors[order.paymentMethod] ?? "bg-brand-700"} text-white p-5`}>
          <p className="text-xs uppercase tracking-wider opacity-80">Cổng thanh toán - môi trường thử nghiệm</p>
          <p className="text-xl font-bold mt-1">{PAYMENT_METHODS[order.paymentMethod]}</p>
        </div>
        <div className="p-5 space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Đơn vị chấp nhận</span><b>CÔNG TY STECH</b></div>
          <div className="flex justify-between"><span className="text-gray-500">Mã đơn hàng</span><b>{order.code}</b></div>
          <div className="flex justify-between text-base"><span className="text-gray-500">Số tiền</span><b className="text-sale">{vnd(order.total)}</b></div>
          {order.paymentStatus === "paid" ? (
            <p className="text-green-700 font-semibold text-center py-3">Đơn hàng đã được thanh toán.</p>
          ) : (
            <form action={pay} className="grid grid-cols-2 gap-2 pt-3">
              <button name="result" value="fail" className="btn btn-outline">Hủy giao dịch</button>
              <button name="result" value="success" className="btn btn-primary">Xác nhận thanh toán</button>
            </form>
          )}
          <p className="text-xs text-gray-400 text-center">Trang mô phỏng phục vụ demo, không phát sinh giao dịch thật.</p>
        </div>
      </div>
    </div>
  );
}
