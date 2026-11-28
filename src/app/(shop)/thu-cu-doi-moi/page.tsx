import type { Metadata } from "next";
import TradeIn from "./TradeIn";

export const metadata: Metadata = { title: "Thu cũ đổi mới - Trợ giá đến 3 triệu", description: "Định giá máy cũ online, thu cũ đổi mới điện thoại, laptop tại STech, trợ giá lên đến 3 triệu." };

export default function Page() {
  return (
    <div className="container-page py-4 space-y-4 max-w-3xl">
      <div className="card p-6 bg-gradient-to-r from-amber-500 to-orange-600 text-white">
        <h1 className="text-2xl font-extrabold">Thu cũ đổi mới</h1>
        <p className="mt-1">Định giá máy cũ chỉ trong 30 giây · Trợ giá thêm đến 3.000.000đ khi lên đời máy mới</p>
      </div>
      <TradeIn />
    </div>
  );
}
