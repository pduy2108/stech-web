import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { formatDate, parseJSON, vnd } from "@/lib/format";
import { assignImei, updateOrderStatus } from "../../../actions";

// Luồng trạng thái hợp lệ
const NEXT: Record<string, string[]> = {
  pending: ["preparing", "cancelled"],
  preparing: ["shipping", "completed", "cancelled"],
  shipping: ["completed", "returned"],
  completed: ["returned"],
  returned: [],
  cancelled: [],
};

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff("orders");
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id: Number(id) },
    include: { items: { include: { imeis: true } }, history: { orderBy: { createdAt: "asc" } }, store: true },
  });
  if (!order) notFound();

  const freeImeis = await prisma.imei.findMany({ where: { variantId: { in: order.items.map((i) => i.variantId) }, orderItemId: null }, take: 50 });
  const vat = parseJSON<{ company: string; taxCode: string; address: string; email: string } | null>(order.vatInvoice, null);
  const inst = parseJSON<{ company: string; prepay: number; monthly: number; months: number } | null>(order.installment, null);

  return (
    <div className="space-y-4 max-w-5xl">
      <Link href="/admin/don-hang" className="text-sm text-brand-600">‹ Danh sách đơn hàng</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold">Đơn #{order.code}</h1>
        <span className={`text-xs rounded-full px-3 py-1 ${ORDER_STATUS[order.status].color}`}>{ORDER_STATUS[order.status].label}</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="font-bold mb-2">Sản phẩm & gắn IMEI / Serial</h2>
            <table className="w-full text-sm">
              <tbody>
                {order.items.map((it) => {
                  const options = freeImeis.filter((m) => m.variantId === it.variantId);
                  return (
                    <tr key={it.id} className="border-b last:border-0 align-top">
                      <td className="py-3"><b>{it.productName}</b><br /><span className="text-gray-500">{it.variantLabel} × {it.quantity}</span></td>
                      <td className="py-3 text-right tabular-nums">{vnd(it.price * it.quantity)}</td>
                      <td className="py-3 pl-4 w-56">
                        {it.imeis.map((m) => <p key={m.id} className="text-xs font-mono bg-green-50 text-green-800 rounded px-2 py-0.5 mb-1">IMEI {m.code}</p>)}
                        {it.imeis.length < it.quantity && (options.length ? (
                          <form action={assignImei} className="flex gap-1">
                            <input type="hidden" name="orderItemId" value={it.id} />
                            <select name="imeiId" className="input py-1 text-xs">{options.map((m) => <option key={m.id} value={m.id}>{m.code}</option>)}</select>
                            <button className="btn btn-outline py-1 text-xs">Gắn</button>
                          </form>
                        ) : <p className="text-xs text-gray-400">Không quản lý IMEI / hết IMEI trong kho</p>)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className="card p-4 text-sm">
            <h2 className="font-bold mb-2">Thông tin giao nhận & thanh toán</h2>
            <dl className="grid grid-cols-[150px_1fr] gap-y-1.5">
              <dt className="text-gray-500">Khách hàng</dt><dd>{order.customerName} · {order.phone} {order.email && `· ${order.email}`}</dd>
              <dt className="text-gray-500">Nhận hàng</dt><dd>{order.deliveryMethod === "pickup" ? `Tại ${order.store?.name} (giữ đến ${order.holdUntil ? formatDate(order.holdUntil) : "-"})` : `${order.address}, ${order.district}, ${order.province}`}</dd>
              <dt className="text-gray-500">Thanh toán</dt><dd>{PAYMENT_METHODS[order.paymentMethod]} · {order.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}</dd>
              {inst && <><dt className="text-gray-500">Trả góp</dt><dd>{inst.company}: trả trước {vnd(inst.prepay)}, {vnd(inst.monthly)} × {inst.months} tháng</dd></>}
              {order.extraServices && <><dt className="text-gray-500">Yêu cầu thêm</dt><dd>{order.extraServices.split(",").map((s) => (s === "multi_device" ? "Mang nhiều máy để chọn" : "Hỗ trợ chuyển dữ liệu")).join(", ")}</dd></>}
              {vat && <><dt className="text-gray-500">Hóa đơn VAT</dt><dd>{vat.company} · MST {vat.taxCode} · {vat.address} · {vat.email}</dd></>}
              {order.note && <><dt className="text-gray-500">Ghi chú</dt><dd>{order.note}</dd></>}
              <dt className="text-gray-500">Tạm tính</dt><dd>{vnd(order.subtotal)}</dd>
              {order.discount > 0 && <><dt className="text-gray-500">Giảm giá</dt><dd>-{vnd(order.discount)} ({order.couponCode})</dd></>}
              {order.pointsUsed > 0 && <><dt className="text-gray-500">Điểm</dt><dd>-{vnd(order.pointsUsed * 1000)}</dd></>}
              <dt className="text-gray-500">Phí giao hàng</dt><dd>{vnd(order.shippingFee)}</dd>
              <dt className="font-bold">Tổng</dt><dd className="font-extrabold text-sale">{vnd(order.total)}</dd>
            </dl>
          </section>
        </div>

        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="font-bold mb-2">Cập nhật trạng thái</h2>
            {NEXT[order.status].length ? (
              <form action={updateOrderStatus} className="space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <select name="status" className="input text-sm">{NEXT[order.status].map((s) => <option key={s} value={s}>{ORDER_STATUS[s].label}</option>)}</select>
                <input name="note" placeholder="Ghi chú (không bắt buộc)" className="input text-sm" />
                <button className="btn btn-primary w-full">Cập nhật & gửi SMS cho khách</button>
              </form>
            ) : <p className="text-sm text-gray-500">Đơn hàng đã kết thúc.</p>}
          </section>
          <section className="card p-4">
            <h2 className="font-bold mb-2">Lịch sử</h2>
            <ol className="text-sm space-y-3 border-l-2 border-brand-100 pl-3">
              {order.history.map((h) => (
                <li key={h.id}>
                  <p className="font-semibold">{ORDER_STATUS[h.status]?.label}</p>
                  <p className="text-gray-600">{h.note}</p>
                  <p className="text-xs text-gray-400">{formatDate(h.createdAt)} {h.by && `· ${h.by}`}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
