import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate, parseJSON, vnd } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { vietQrUrl } from "@/lib/integrations";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

const ONLINE = ["vnpay", "momo", "zalopay", "card"];

export default async function OrderSuccess({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await prisma.order.findUnique({ where: { code }, include: { items: true, store: true } });
  if (!order) notFound();
  const inst = parseJSON<{ company: string; prepay: number; monthly: number; months: number } | null>(order.installment, null);
  const maskedPhone = order.phone.slice(0, 3) + "****" + order.phone.slice(-3);

  return (
    <div className="container-page py-6 max-w-3xl space-y-4">
      <div className="card p-6 text-center">
        <span className="mx-auto w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><Icon name="check" className="w-9 h-9" /></span>
        <h1 className="text-2xl font-extrabold mt-3">Đặt hàng thành công!</h1>
        <p className="text-gray-600 mt-1">Mã đơn hàng <b className="text-brand-700">{order.code}</b>. Tin nhắn xác nhận đã gửi tới {maskedPhone}.</p>
        <span className={`inline-block mt-2 text-xs font-semibold rounded-full px-3 py-1 ${ORDER_STATUS[order.status].color}`}>{ORDER_STATUS[order.status].label}</span>
      </div>

      {order.paymentMethod === "bank" && order.paymentStatus !== "paid" && (
        <div className="card p-6 grid md:grid-cols-[220px_1fr] gap-6 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={vietQrUrl(order.total, order.code)} alt={`Mã VietQR thanh toán đơn ${order.code}`} className="w-full rounded-xl border" />
          <div className="space-y-2 text-sm">
            <h2 className="text-lg font-bold">Quét mã VietQR để thanh toán</h2>
            <p>Mở ứng dụng ngân hàng bất kỳ, quét mã. Số tiền và nội dung đã được điền sẵn:</p>
            <p>Số tiền: <b className="text-sale text-lg">{vnd(order.total)}</b></p>
            <p>Nội dung: <b>{order.code}</b></p>
            <p className="text-gray-500">Hệ thống tự động xác nhận khi nhận được tiền (webhook ngân hàng).</p>
          </div>
        </div>
      )}
      {ONLINE.includes(order.paymentMethod) && order.paymentStatus !== "paid" && (
        <div className="card p-6 text-center space-y-3">
          <p>Bạn đã chọn thanh toán qua <b>{PAYMENT_METHODS[order.paymentMethod]}</b>.</p>
          <Link href={`/thanh-toan/${order.code}`} className="btn btn-primary">Tiếp tục thanh toán {vnd(order.total)}</Link>
        </div>
      )}
      {order.paymentStatus === "paid" && <div className="card p-4 text-center text-green-700 font-semibold">Đơn hàng đã được thanh toán.</div>}

      <div className="card p-6 space-y-4 text-sm">
        <h2 className="text-lg font-bold">Thông tin đơn hàng</h2>
        <ul className="divide-y">
          {order.items.map((i) => (
            <li key={i.id} className="py-2 flex justify-between gap-3">
              <span><b>{i.productName}</b><br /><span className="text-gray-500">{i.variantLabel} × {i.quantity}</span></span>
              <span className="font-semibold">{vnd(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[160px_1fr] gap-y-1.5">
          <dt className="text-gray-500">Người nhận</dt><dd>{order.customerName} - {maskedPhone}</dd>
          <dt className="text-gray-500">Nhận hàng</dt>
          <dd>{order.deliveryMethod === "pickup"
            ? <>Tại {order.store?.name}, {order.store?.address}. <b>Giữ máy đến {order.holdUntil && formatDate(order.holdUntil)}</b></>
            : <>Giao đến {order.address}, {order.district}, {order.province}. Dự kiến: {order.expectedAt && formatDate(order.expectedAt)}</>}</dd>
          <dt className="text-gray-500">Thanh toán</dt><dd>{PAYMENT_METHODS[order.paymentMethod]}</dd>
          {inst && <><dt className="text-gray-500">Trả góp</dt><dd>{inst.company}: trả trước {vnd(inst.prepay)}, góp {vnd(inst.monthly)}/tháng × {inst.months} tháng</dd></>}
          {order.discount > 0 && <><dt className="text-gray-500">Giảm giá ({order.couponCode})</dt><dd>-{vnd(order.discount)}</dd></>}
          {order.pointsUsed > 0 && <><dt className="text-gray-500">Điểm đã dùng</dt><dd>{order.pointsUsed} điểm</dd></>}
          <dt className="text-gray-500">Phí vận chuyển</dt><dd>{order.shippingFee ? vnd(order.shippingFee) : "Miễn phí"}</dd>
          <dt className="text-gray-500 font-bold">Tổng tiền</dt><dd className="text-sale font-extrabold text-lg">{vnd(order.total)}</dd>
        </dl>
      </div>
      <div className="flex gap-3 justify-center">
        <Link href="/" className="btn btn-outline">Tiếp tục mua sắm</Link>
        <Link href="/tra-cuu-don-hang" className="btn btn-primary">Tra cứu đơn hàng</Link>
      </div>
    </div>
  );
}
