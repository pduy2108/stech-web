export const SITE = {
  name: "STech",
  slogan: "Công nghệ chính hãng - Giá tốt mỗi ngày",
  hotline: "1800 6601",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const PROVINCES = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng"] as const;

export const DISTRICTS: Record<string, string[]> = {
  "TP. Hồ Chí Minh": ["Quận 1", "Quận 3", "Quận 7", "Gò Vấp", "Bình Thạnh", "Thủ Đức"],
  "Hà Nội": ["Cầu Giấy", "Đống Đa", "Hoàn Kiếm", "Hai Bà Trưng", "Thanh Xuân"],
  "Đà Nẵng": ["Hải Châu", "Thanh Khê", "Sơn Trà", "Ngũ Hành Sơn"],
};

export const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: "Chờ xác nhận", color: "bg-amber-100 text-amber-800" },
  preparing: { label: "Đang chuẩn bị hàng", color: "bg-blue-100 text-blue-800" },
  shipping: { label: "Đang giao", color: "bg-indigo-100 text-indigo-800" },
  completed: { label: "Hoàn thành", color: "bg-green-100 text-green-800" },
  returned: { label: "Đổi trả", color: "bg-purple-100 text-purple-800" },
  cancelled: { label: "Đã hủy", color: "bg-gray-200 text-gray-700" },
};

export const ORDER_FLOW = ["pending", "preparing", "shipping", "completed"];

export const PAYMENT_METHODS: Record<string, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank: "Chuyển khoản ngân hàng (VietQR)",
  vnpay: "VNPay",
  momo: "Ví MoMo",
  zalopay: "ZaloPay",
  card: "Thẻ quốc tế Visa / Master / JCB",
  installment: "Trả góp 0% qua công ty tài chính",
  card_installment: "Trả góp qua thẻ tín dụng",
};

export const NEEDS: Record<string, string> = {
  gaming: "Chơi game",
  camera: "Chụp ảnh đẹp",
  battery: "Pin trâu",
  thin: "Mỏng nhẹ",
  office: "Văn phòng",
};

export const PRICE_RANGES = [
  { key: "duoi-5", label: "Dưới 5 triệu", min: 0, max: 5_000_000 },
  { key: "5-10", label: "5 - 10 triệu", min: 5_000_000, max: 10_000_000 },
  { key: "10-20", label: "10 - 20 triệu", min: 10_000_000, max: 20_000_000 },
  { key: "tren-20", label: "Trên 20 triệu", min: 20_000_000, max: 1_000_000_000 },
];

export const SORTS: Record<string, string> = {
  noibat: "Nổi bật",
  banchay: "Bán chạy",
  giamgia: "Giảm giá nhiều",
  "gia-tang": "Giá thấp đến cao",
  "gia-giam": "Giá cao đến thấp",
};

export const ROLES: Record<string, string> = {
  admin: "Quản trị viên",
  warehouse: "Quản lý kho",
  branch: "Nhân viên chi nhánh",
  editor: "Người đăng bài",
};

// Quyền truy cập theo vai trò
export const ROLE_ACCESS: Record<string, string[]> = {
  admin: ["dashboard", "orders", "products", "inventory", "flashsale", "coupons", "customers", "articles", "staff"],
  warehouse: ["dashboard", "products", "inventory", "orders"],
  branch: ["dashboard", "orders", "inventory"],
  editor: ["dashboard", "articles"],
};

export const LOYALTY_TIERS = [
  { name: "S-New", min: 0 },
  { name: "S-Mem", min: 5_000_000 },
  { name: "S-Vip", min: 30_000_000 },
  { name: "S-Diamond", min: 100_000_000 },
];

export function tierOf(totalSpent: number) {
  return [...LOYALTY_TIERS].reverse().find((t) => totalSpent >= t.min)!.name;
}

// Phí vận chuyển giả lập (thay bằng API GHN/GHTK khi tích hợp thật)
export function shippingQuote(province: string, subtotal: number) {
  const fee = subtotal >= 500_000 ? 0 : province === "TP. Hồ Chí Minh" || province === "Hà Nội" ? 20_000 : 35_000;
  const hours = province === "TP. Hồ Chí Minh" || province === "Hà Nội" ? 2 : 24;
  return { fee, hours, carrier: hours <= 2 ? "AhaMove (giao nhanh 2h)" : "Giao Hàng Nhanh (GHN)" };
}

export const FINANCE_COMPANIES = ["Home Credit", "FE Credit", "HD Saison"];
