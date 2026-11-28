import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { vnd } from "@/lib/format";
import { createCoupon, toggleCoupon } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Coupons() {
  await requireStaff("coupons");
  const coupons = await prisma.coupon.findMany({ orderBy: { id: "desc" } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Khuyến mãi</h1>
      <p className="text-sm text-gray-600">
        Mã giảm giá (voucher) áp dụng tại giỏ hàng. Quà tặng kèm, mua kèm giảm giá, giảm thêm qua thẻ ngân hàng được cấu hình theo từng sản phẩm tại{" "}
        <Link href="/admin/san-pham" className="text-brand-600 underline">Sản phẩm</Link>. Flash Sale theo khung giờ tại <Link href="/admin/flash-sale" className="text-brand-600 underline">Flash Sale</Link>.
      </p>
      <form action={createCoupon} className="card p-4 grid sm:grid-cols-4 gap-2 text-sm">
        <input name="code" required placeholder="Mã (VD: TET2027)" className="input" />
        <select name="type" className="input"><option value="percent">Giảm theo %</option><option value="fixed">Giảm số tiền</option></select>
        <input name="value" required placeholder="Giá trị (% hoặc VNĐ)" className="input" inputMode="numeric" />
        <input name="minOrder" placeholder="Đơn tối thiểu" className="input" inputMode="numeric" />
        <input name="maxDiscount" placeholder="Giảm tối đa (với %)" className="input" inputMode="numeric" />
        <input name="description" placeholder="Mô tả hiển thị cho khách" className="input sm:col-span-2" />
        <button className="btn btn-primary">Lưu mã</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 text-left text-gray-600"><tr><th className="p-3">Mã</th><th className="p-3">Mô tả</th><th className="p-3">Giá trị</th><th className="p-3">Đơn tối thiểu</th><th className="p-3">Trạng thái</th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3 font-mono font-bold">{c.code}</td>
                <td className="p-3">{c.description}</td>
                <td className="p-3">{c.type === "percent" ? `${c.value}%${c.maxDiscount ? ` (tối đa ${vnd(c.maxDiscount)})` : ""}` : vnd(c.value)}</td>
                <td className="p-3">{vnd(c.minOrder)}</td>
                <td className="p-3">
                  <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} />
                    <button className={`text-xs rounded-full px-2 py-0.5 ${c.active ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>{c.active ? "Đang bật" : "Đã tắt"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
