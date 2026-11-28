import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Tra cứu bảo hành theo IMEI" };

export default async function WarrantyLookup({ searchParams }: { searchParams: Promise<{ imei?: string }> }) {
  const { imei = "" } = await searchParams;
  const code = imei.replace(/\D/g, "");
  const found = code ? await prisma.imei.findUnique({ where: { code }, include: { variant: { include: { product: true } }, orderItem: { include: { order: true } } } }) : null;
  const expires = found?.soldAt ? new Date(found.soldAt.getTime() + 365 * 86400000) : null;

  return (
    <div className="container-page py-6 max-w-xl space-y-4">
      <div className="card p-6">
        <h1 className="text-xl font-extrabold">Tra cứu bảo hành</h1>
        <p className="text-sm text-gray-600 mt-1">Nhập số IMEI / Serial (bấm *#06# trên điện thoại để xem IMEI).</p>
        <form className="flex gap-2 mt-4">
          <input name="imei" defaultValue={imei} required placeholder="VD: 350000000000000" className="input" inputMode="numeric" />
          <button className="btn btn-primary shrink-0">Tra cứu</button>
        </form>
      </div>
      {code && (
        <div className="card p-6 text-sm">
          {!found ? (
            <p className="text-sale">Không tìm thấy IMEI <b>{code}</b> trong hệ thống STech.</p>
          ) : (
            <dl className="grid grid-cols-[140px_1fr] gap-y-2">
              <dt className="text-gray-500">Sản phẩm</dt><dd className="font-semibold">{found.variant.product.name} ({found.variant.version} - {found.variant.color})</dd>
              <dt className="text-gray-500">IMEI</dt><dd>{found.code}</dd>
              {found.soldAt ? (
                <>
                  <dt className="text-gray-500">Ngày mua</dt><dd>{formatDate(found.soldAt)}</dd>
                  <dt className="text-gray-500">Đơn hàng</dt><dd>#{found.orderItem?.order.code}</dd>
                  <dt className="text-gray-500">Hạn bảo hành</dt>
                  <dd className={expires! > new Date() ? "text-green-600 font-semibold" : "text-sale font-semibold"}>{expires!.toLocaleDateString("vi-VN")} {expires! > new Date() ? "(Còn bảo hành)" : "(Hết bảo hành)"}</dd>
                </>
              ) : (
                <><dt className="text-gray-500">Trạng thái</dt><dd>Máy chưa bán (đang trong kho)</dd></>
              )}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
