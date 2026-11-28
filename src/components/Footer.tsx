import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-10 bg-white border-t">
      <div className="container-page grid grid-cols-2 md:grid-cols-4 gap-6 py-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <p className="text-2xl font-black text-brand-800"><span className="bg-accent-500 rounded-lg px-1.5">S</span>Tech</p>
          <p className="mt-2 text-gray-600">Hệ thống bán lẻ điện thoại, laptop, phụ kiện chính hãng. Đồ án môn Điện toán đám mây.</p>
          <p className="mt-2">Tổng đài: <b className="text-brand-700">1800 6601</b> (8:00 - 22:00)</p>
        </div>
        <div>
          <p className="font-bold mb-2">Hỗ trợ khách hàng</p>
          <ul className="space-y-1.5 text-gray-600">
            <li><Link href="/tra-cuu-don-hang">Tra cứu đơn hàng</Link></li>
            <li><Link href="/tra-cuu-bao-hanh">Tra cứu bảo hành (IMEI)</Link></li>
            <li><Link href="/cua-hang">Hệ thống cửa hàng</Link></li>
            <li><Link href="/tin-tuc">Tin tức công nghệ</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold mb-2">Chính sách</p>
          <ul className="space-y-1.5 text-gray-600">
            <li>Bảo hành 1 đổi 1 trong 12 tháng</li>
            <li>Trả góp 0% lãi suất</li>
            <li>Giao hàng miễn phí từ 500.000đ</li>
            <li>Thu cũ đổi mới trợ giá</li>
          </ul>
        </div>
        <div>
          <p className="font-bold mb-2">Thanh toán</p>
          <div className="flex flex-wrap gap-2">
            {["COD", "VietQR", "VNPay", "MoMo", "ZaloPay", "Visa", "Master", "JCB"].map((m) => (
              <span key={m} className="border rounded-md px-2 py-1 text-xs font-semibold text-gray-700">{m}</span>
            ))}
          </div>
          <p className="font-bold mt-4 mb-2">Vận chuyển</p>
          <div className="flex flex-wrap gap-2">
            {["GHN", "GHTK", "Viettel Post", "AhaMove"].map((m) => (
              <span key={m} className="border rounded-md px-2 py-1 text-xs font-semibold text-gray-700">{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t py-3 text-center text-xs text-gray-500">© 2026 STech. Website demo phục vụ học tập.</div>
    </footer>
  );
}
