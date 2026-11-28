import { PrismaClient } from "@prisma/client";
import { scryptSync, randomBytes } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Bộ sinh số ngẫu nhiên có seed để dữ liệu ổn định giữa các lần chạy
let seedN = 42;
function rand() {
  seedN = (seedN * 16807) % 2147483647;
  return (seedN - 1) / 2147483646;
}
function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

type Color = { name: string; hex: string };
type P = {
  name: string;
  brand: string;
  cat: string;
  versions: { label: string; price: number; original: number }[];
  colors: Color[];
  needs?: string[];
  ram?: number;
  storage?: number;
  refreshRate?: number;
  battery?: number;
  has5G?: boolean;
  cpu?: string;
  gpu?: string;
  screenSize?: number;
  chargePower?: number;
  port?: string;
  screen?: string;
  chip?: string;
  camera?: string;
  os?: string;
  weight?: string;
  featured?: boolean;
  isUsed?: boolean;
  soldCount?: number;
  videoId?: string;
};

const C = {
  black: { name: "Đen", hex: "#1f2937" },
  white: { name: "Trắng", hex: "#f3f4f6" },
  blue: { name: "Xanh dương", hex: "#3b82f6" },
  titan: { name: "Titan tự nhiên", hex: "#b8b1a6" },
  desert: { name: "Titan sa mạc", hex: "#c9a27e" },
  gray: { name: "Xám", hex: "#6b7280" },
  silver: { name: "Bạc", hex: "#cbd5e1" },
  green: { name: "Xanh lá", hex: "#22c55e" },
  purple: { name: "Tím", hex: "#a855f7" },
  pink: { name: "Hồng", hex: "#f472b6" },
  gold: { name: "Vàng", hex: "#eab308" },
  orange: { name: "Cam", hex: "#f97316" },
};

const tr = (n: number) => n * 1_000_000;

const products: P[] = [
  // ===== ĐIỆN THOẠI =====
  {
    name: "iPhone 17 Pro Max", brand: "apple", cat: "dien-thoai", featured: true, soldCount: 1820,
    versions: [
      { label: "256GB", price: tr(36.99), original: tr(37.99) },
      { label: "512GB", price: tr(43.49), original: tr(44.99) },
      { label: "1TB", price: tr(49.99), original: tr(51.99) },
    ],
    colors: [C.orange, C.blue, C.white], needs: ["gaming", "camera", "battery"],
    ram: 12, storage: 256, refreshRate: 120, battery: 4832, has5G: true, chargePower: 40, port: "type-c",
    screen: "6.9 inch, Super Retina XDR OLED, 120Hz", chip: "Apple A19 Pro", camera: "48MP + 48MP + 48MP", os: "iOS 26", weight: "231 g",
    videoId: "dQw4w9WgXcQ",
  },
  {
    name: "iPhone 17", brand: "apple", cat: "dien-thoai", featured: true, soldCount: 2410,
    versions: [
      { label: "256GB", price: tr(24.99), original: tr(24.99) },
      { label: "512GB", price: tr(31.49), original: tr(31.99) },
    ],
    colors: [C.black, C.white, C.purple, C.green], needs: ["camera", "thin"],
    ram: 8, storage: 256, refreshRate: 120, battery: 3692, has5G: true, chargePower: 40, port: "type-c",
    screen: "6.3 inch, OLED, 120Hz ProMotion", chip: "Apple A19", camera: "48MP + 48MP", os: "iOS 26", weight: "177 g",
  },
  {
    name: "iPhone 16", brand: "apple", cat: "dien-thoai", soldCount: 3105,
    versions: [
      { label: "128GB", price: tr(19.29), original: tr(22.99) },
      { label: "256GB", price: tr(22.49), original: tr(25.99) },
    ],
    colors: [C.black, C.white, C.pink, C.blue], needs: ["camera"],
    ram: 8, storage: 128, refreshRate: 60, battery: 3561, has5G: true, chargePower: 20, port: "type-c",
    screen: "6.1 inch, OLED, 60Hz", chip: "Apple A18", camera: "48MP + 12MP", os: "iOS 18", weight: "170 g",
  },
  {
    name: "Samsung Galaxy S25 Ultra", brand: "samsung", cat: "dien-thoai", featured: true, soldCount: 1290,
    versions: [
      { label: "256GB", price: tr(28.49), original: tr(33.99) },
      { label: "512GB", price: tr(32.99), original: tr(37.49) },
    ],
    colors: [C.titan, C.black, C.silver], needs: ["gaming", "camera", "battery"],
    ram: 12, storage: 256, refreshRate: 120, battery: 5000, has5G: true, chargePower: 45, port: "type-c",
    screen: "6.9 inch, Dynamic AMOLED 2X, 120Hz", chip: "Snapdragon 8 Elite for Galaxy", camera: "200MP + 50MP + 50MP + 10MP", os: "Android 15, One UI 7", weight: "218 g",
  },
  {
    name: "Samsung Galaxy Z Fold7", brand: "samsung", cat: "dien-thoai", soldCount: 410,
    versions: [
      { label: "256GB", price: tr(43.99), original: tr(46.99) },
      { label: "512GB", price: tr(47.99), original: tr(50.99) },
    ],
    colors: [C.blue, C.black, C.silver], needs: ["thin", "office"],
    ram: 12, storage: 256, refreshRate: 120, battery: 4400, has5G: true, chargePower: 25, port: "type-c",
    screen: "8.0 inch chính + 6.5 inch phụ, Dynamic AMOLED 2X", chip: "Snapdragon 8 Elite for Galaxy", camera: "200MP + 12MP + 10MP", os: "Android 16, One UI 8", weight: "215 g",
  },
  {
    name: "Samsung Galaxy A56 5G", brand: "samsung", cat: "dien-thoai", soldCount: 2950,
    versions: [
      { label: "128GB", price: tr(9.49), original: tr(10.49) },
      { label: "256GB", price: tr(10.99), original: tr(11.99) },
    ],
    colors: [C.black, C.pink, C.gray], needs: ["battery"],
    ram: 8, storage: 128, refreshRate: 120, battery: 5000, has5G: true, chargePower: 45, port: "type-c",
    screen: "6.7 inch, Super AMOLED, 120Hz", chip: "Exynos 1580", camera: "50MP + 12MP + 5MP", os: "Android 15", weight: "198 g",
  },
  {
    name: "Xiaomi 15T Pro", brand: "xiaomi", cat: "dien-thoai", featured: true, soldCount: 860,
    versions: [
      { label: "256GB", price: tr(17.99), original: tr(19.49) },
      { label: "512GB", price: tr(19.99), original: tr(21.49) },
    ],
    colors: [C.black, C.desert, C.gray], needs: ["gaming", "camera", "battery"],
    ram: 12, storage: 256, refreshRate: 144, battery: 5500, has5G: true, chargePower: 90, port: "type-c",
    screen: "6.83 inch, AMOLED, 144Hz", chip: "MediaTek Dimensity 9400+", camera: "50MP Leica + 50MP + 12MP", os: "Android 16, HyperOS 3", weight: "210 g",
  },
  {
    name: "Xiaomi Redmi Note 14", brand: "xiaomi", cat: "dien-thoai", soldCount: 5120,
    versions: [
      { label: "128GB", price: tr(4.59), original: tr(4.99) },
      { label: "256GB", price: tr(5.29), original: tr(5.79) },
    ],
    colors: [C.black, C.blue, C.green], needs: ["battery"],
    ram: 6, storage: 128, refreshRate: 120, battery: 5500, has5G: false, chargePower: 33, port: "type-c",
    screen: "6.67 inch, AMOLED, 120Hz", chip: "MediaTek Helio G99-Ultra", camera: "108MP + 2MP + 2MP", os: "Android 14, HyperOS", weight: "196 g",
  },
  {
    name: "OPPO Reno14 F 5G", brand: "oppo", cat: "dien-thoai", soldCount: 1430,
    versions: [{ label: "256GB", price: tr(9.99), original: tr(10.49) }],
    colors: [C.green, C.pink, C.blue], needs: ["camera", "thin"],
    ram: 8, storage: 256, refreshRate: 120, battery: 6000, has5G: true, chargePower: 45, port: "type-c",
    screen: "6.57 inch, AMOLED, 120Hz", chip: "Snapdragon 6 Gen 1", camera: "50MP + 8MP + 2MP", os: "Android 15, ColorOS 15", weight: "180 g",
  },
  // ===== MÁY CŨ =====
  {
    name: "iPhone 15 Pro cũ đẹp 99%", brand: "apple", cat: "may-cu", isUsed: true, soldCount: 740,
    versions: [
      { label: "128GB", price: tr(16.49), original: tr(23.99) },
      { label: "256GB", price: tr(18.29), original: tr(26.99) },
    ],
    colors: [C.titan, C.black, C.white], needs: ["camera"],
    ram: 8, storage: 128, refreshRate: 120, battery: 3274, has5G: true, chargePower: 27, port: "type-c",
    screen: "6.1 inch, OLED, 120Hz", chip: "Apple A17 Pro", camera: "48MP + 12MP + 12MP", os: "iOS 18", weight: "187 g",
  },
  {
    name: "Samsung Galaxy S24 cũ đẹp", brand: "samsung", cat: "may-cu", isUsed: true, soldCount: 380,
    versions: [{ label: "256GB", price: tr(11.29), original: tr(19.99) }],
    colors: [C.black, C.purple], needs: ["camera", "thin"],
    ram: 8, storage: 256, refreshRate: 120, battery: 4000, has5G: true, chargePower: 25, port: "type-c",
    screen: "6.2 inch, Dynamic AMOLED 2X", chip: "Exynos 2400", camera: "50MP + 12MP + 10MP", os: "Android 15", weight: "167 g",
  },
  // ===== LAPTOP =====
  {
    name: "MacBook Air 13 M4", brand: "apple", cat: "laptop", featured: true, soldCount: 920,
    versions: [
      { label: "16GB/256GB", price: tr(24.99), original: tr(26.99) },
      { label: "16GB/512GB", price: tr(29.99), original: tr(31.99) },
      { label: "24GB/512GB", price: tr(34.99), original: tr(36.99) },
    ],
    colors: [C.silver, C.blue, C.black], needs: ["thin", "office", "battery"],
    ram: 16, storage: 256, cpu: "apple", gpu: "onboard", screenSize: 13.6, chargePower: 30, port: "type-c",
    screen: "13.6 inch Liquid Retina, 2560x1664", chip: "Apple M4 (10 nhân CPU, 8 nhân GPU)", os: "macOS", weight: "1.24 kg",
  },
  {
    name: "MacBook Pro 14 M5", brand: "apple", cat: "laptop", soldCount: 310,
    versions: [
      { label: "16GB/512GB", price: tr(42.99), original: tr(44.99) },
      { label: "24GB/1TB", price: tr(52.99), original: tr(54.99) },
    ],
    colors: [C.black, C.silver],
    needs: ["office", "battery"],
    ram: 16, storage: 512, cpu: "apple", gpu: "onboard", screenSize: 14.2, chargePower: 70, port: "type-c",
    screen: "14.2 inch Liquid Retina XDR, 120Hz", chip: "Apple M5", os: "macOS", weight: "1.55 kg",
  },
  {
    name: "Asus ROG Strix G16 G614", brand: "asus", cat: "laptop", featured: true, soldCount: 420,
    versions: [{ label: "16GB/512GB RTX 4060", price: tr(34.49), original: tr(39.99) }],
    colors: [C.gray], needs: ["gaming"],
    ram: 16, storage: 512, cpu: "core-i7", gpu: "roi", screenSize: 16, chargePower: 240, port: "type-c",
    screen: "16 inch FHD+ 165Hz", chip: "Intel Core i7-13650HX, RTX 4060 8GB", os: "Windows 11", weight: "2.5 kg",
  },
  {
    name: "Asus Vivobook 15 OLED", brand: "asus", cat: "laptop", soldCount: 1310,
    versions: [{ label: "16GB/512GB", price: tr(15.99), original: tr(18.49) }],
    colors: [C.silver, C.black], needs: ["office", "thin"],
    ram: 16, storage: 512, cpu: "core-i5", gpu: "onboard", screenSize: 15.6, chargePower: 65, port: "type-c",
    screen: "15.6 inch OLED FHD", chip: "Intel Core i5-13420H", os: "Windows 11", weight: "1.7 kg",
  },
  {
    name: "Dell Inspiron 14 5440", brand: "dell", cat: "laptop", soldCount: 670,
    versions: [{ label: "16GB/512GB", price: tr(17.49), original: tr(19.99) }],
    colors: [C.silver], needs: ["office"],
    ram: 16, storage: 512, cpu: "core-i5", gpu: "onboard", screenSize: 14, chargePower: 65, port: "type-c",
    screen: "14 inch FHD+ IPS", chip: "Intel Core 5 120U", os: "Windows 11", weight: "1.54 kg",
  },
  {
    name: "Lenovo Legion 5 15IRX9", brand: "lenovo", cat: "laptop", soldCount: 290,
    versions: [{ label: "32GB/1TB RTX 4070", price: tr(42.99), original: tr(47.99) }],
    colors: [C.gray], needs: ["gaming"],
    ram: 32, storage: 1024, cpu: "core-i7", gpu: "roi", screenSize: 15.6, chargePower: 300, port: "type-c",
    screen: "15.6 inch 2.5K 165Hz", chip: "Intel Core i7-14650HX, RTX 4070 8GB", os: "Windows 11", weight: "2.4 kg",
  },
  {
    name: "HP Victus 15", brand: "hp", cat: "laptop", soldCount: 840,
    versions: [{ label: "16GB/512GB RTX 3050", price: tr(18.99), original: tr(22.49) }],
    colors: [C.black], needs: ["gaming"],
    ram: 16, storage: 512, cpu: "ryzen", gpu: "roi", screenSize: 15.6, chargePower: 200, port: "type-c",
    screen: "15.6 inch FHD 144Hz", chip: "AMD Ryzen 5 7535HS, RTX 3050 6GB", os: "Windows 11", weight: "2.29 kg",
  },
  // ===== TABLET =====
  {
    name: "iPad Air M3 11 inch WiFi", brand: "apple", cat: "tablet", featured: true, soldCount: 690,
    versions: [
      { label: "128GB", price: tr(16.49), original: tr(16.99) },
      { label: "256GB", price: tr(19.49), original: tr(19.99) },
    ],
    colors: [C.blue, C.purple, C.gray], needs: ["office", "thin"],
    ram: 8, storage: 128, refreshRate: 60, battery: 7606, has5G: false, chargePower: 20, port: "type-c",
    screen: "11 inch Liquid Retina", chip: "Apple M3", camera: "12MP", os: "iPadOS 18", weight: "460 g",
  },
  {
    name: "Samsung Galaxy Tab S10 FE", brand: "samsung", cat: "tablet", soldCount: 520,
    versions: [{ label: "128GB", price: tr(10.99), original: tr(12.99) }],
    colors: [C.gray, C.blue], needs: ["office", "battery"],
    ram: 8, storage: 128, refreshRate: 90, battery: 8000, has5G: false, chargePower: 45, port: "type-c",
    screen: "10.9 inch LCD 90Hz", chip: "Exynos 1580", camera: "13MP", os: "Android 15", weight: "497 g",
  },
  // ===== SMARTWATCH =====
  {
    name: "Apple Watch Series 11 GPS 42mm", brand: "apple", cat: "dong-ho", featured: true, soldCount: 760,
    versions: [{ label: "42mm", price: tr(10.99), original: tr(11.49) }],
    colors: [C.black, C.pink, C.silver], needs: ["battery"],
    battery: 327, port: "khac",
    screen: "1.65 inch LTPO3 OLED", chip: "Apple S11", os: "watchOS 26", weight: "30 g",
  },
  {
    name: "Samsung Galaxy Watch8 44mm", brand: "samsung", cat: "dong-ho", soldCount: 430,
    versions: [{ label: "44mm", price: tr(7.49), original: tr(8.49) }],
    colors: [C.silver, C.gray], needs: ["battery"],
    battery: 435, port: "khac",
    screen: "1.47 inch Super AMOLED", chip: "Exynos W1000", os: "Wear OS 6", weight: "34 g",
  },
  {
    name: "Xiaomi Redmi Watch 5", brand: "xiaomi", cat: "dong-ho", soldCount: 1650,
    versions: [{ label: "Tiêu chuẩn", price: tr(2.19), original: tr(2.49) }],
    colors: [C.black, C.silver], needs: ["battery"],
    battery: 550, port: "khac",
    screen: "2.07 inch AMOLED", chip: "-", os: "HyperOS", weight: "33 g",
  },
  // ===== PHỤ KIỆN =====
  {
    name: "Sạc nhanh Apple 20W USB-C", brand: "apple", cat: "phu-kien", soldCount: 8120,
    versions: [{ label: "20W", price: 490_000, original: 550_000 }],
    colors: [C.white], chargePower: 20, port: "type-c",
  },
  {
    name: "Sạc dự phòng Anker 737 24000mAh 140W", brand: "anker", cat: "phu-kien", soldCount: 1220,
    versions: [{ label: "24000mAh", price: 2_290_000, original: 2_790_000 }],
    colors: [C.gray], chargePower: 140, port: "type-c",
  },
  {
    name: "Cáp Baseus USB-C to Lightning 1m", brand: "baseus", cat: "phu-kien", soldCount: 6430,
    versions: [{ label: "1m", price: 150_000, original: 220_000 }],
    colors: [C.black, C.white], chargePower: 20, port: "lightning",
  },
  {
    name: "Tai nghe Bluetooth AirPods Pro 3", brand: "apple", cat: "phu-kien", featured: true, soldCount: 2310,
    versions: [{ label: "USB-C", price: 6_190_000, original: 6_790_000 }],
    colors: [C.white], port: "bluetooth",
  },
  {
    name: "Tai nghe Samsung Galaxy Buds3 Pro", brand: "samsung", cat: "phu-kien", soldCount: 980,
    versions: [{ label: "Tiêu chuẩn", price: 3_990_000, original: 4_990_000 }],
    colors: [C.silver, C.white], port: "bluetooth",
  },
  {
    name: "Củ sạc GaN Anker 65W 3 cổng", brand: "anker", cat: "phu-kien", soldCount: 2050,
    versions: [{ label: "65W", price: 890_000, original: 1_190_000 }],
    colors: [C.white, C.black], chargePower: 65, port: "type-c",
  },
  // ===== PC =====
  {
    name: "PC STech Gaming i5 RTX 4060", brand: "asus", cat: "pc", soldCount: 150,
    versions: [{ label: "16GB/512GB", price: tr(21.99), original: tr(24.99) }],
    colors: [C.black], needs: ["gaming"],
    ram: 16, storage: 512, cpu: "core-i5", gpu: "roi", screenSize: 0, port: "type-c",
    chip: "Intel Core i5-14400F, RTX 4060 8GB", os: "Windows 11", weight: "8 kg",
  },
  {
    name: "Mac mini M4", brand: "apple", cat: "pc", soldCount: 340,
    versions: [
      { label: "16GB/256GB", price: tr(14.99), original: tr(15.99) },
      { label: "16GB/512GB", price: tr(19.99), original: tr(20.99) },
    ],
    colors: [C.silver], needs: ["office"],
    ram: 16, storage: 256, cpu: "apple", gpu: "onboard", screenSize: 0, port: "type-c",
    chip: "Apple M4", os: "macOS", weight: "0.67 kg",
  },
];

const brands = [
  { name: "Apple", slug: "apple", color: "#111827" },
  { name: "Samsung", slug: "samsung", color: "#1428a0" },
  { name: "Xiaomi", slug: "xiaomi", color: "#ff6900" },
  { name: "OPPO", slug: "oppo", color: "#1e7d32" },
  { name: "Asus", slug: "asus", color: "#0b3d91" },
  { name: "Dell", slug: "dell", color: "#007db8" },
  { name: "Lenovo", slug: "lenovo", color: "#e2231a" },
  { name: "HP", slug: "hp", color: "#0096d6" },
  { name: "Anker", slug: "anker", color: "#00a7e1" },
  { name: "Baseus", slug: "baseus", color: "#333333" },
];

const categories = [
  { name: "Điện thoại", slug: "dien-thoai", kind: "phone", sort: 1 },
  { name: "Laptop", slug: "laptop", kind: "laptop", sort: 2 },
  { name: "Tablet", slug: "tablet", kind: "tablet", sort: 3 },
  { name: "Smartwatch", slug: "dong-ho", kind: "watch", sort: 4 },
  { name: "Phụ kiện", slug: "phu-kien", kind: "accessory", sort: 5 },
  { name: "PC - Máy bộ", slug: "pc", kind: "pc", sort: 6 },
  { name: "Máy cũ giá rẻ", slug: "may-cu", kind: "used", sort: 7 },
];

const stores = [
  { name: "Kho tổng STech", province: "TP. Hồ Chí Minh", district: "Thủ Đức", address: "Lô E2, KCN Cát Lái, TP. Thủ Đức", phone: "1800 6601", isWarehouse: true },
  { name: "STech Nguyễn Trãi", province: "TP. Hồ Chí Minh", district: "Quận 1", address: "123 Nguyễn Trãi, Q.1", phone: "028 3820 1111", isWarehouse: false },
  { name: "STech Quang Trung", province: "TP. Hồ Chí Minh", district: "Gò Vấp", address: "456 Quang Trung, Gò Vấp", phone: "028 3820 2222", isWarehouse: false },
  { name: "STech Cầu Giấy", province: "Hà Nội", district: "Cầu Giấy", address: "88 Xuân Thủy, Cầu Giấy", phone: "024 3755 3333", isWarehouse: false },
  { name: "STech Thái Hà", province: "Hà Nội", district: "Đống Đa", address: "21 Thái Hà, Đống Đa", phone: "024 3755 4444", isWarehouse: false },
  { name: "STech Hải Châu", province: "Đà Nẵng", district: "Hải Châu", address: "102 Nguyễn Văn Linh, Hải Châu", phone: "0236 381 5555", isWarehouse: false },
];

function buildSpecs(p: P, kind: string) {
  const general = [
    p.screen && { label: "Màn hình", value: p.screen },
    p.chip && { label: kind === "laptop" || kind === "pc" ? "CPU / GPU" : "Chip xử lý", value: p.chip },
    p.ram && { label: "RAM", value: `${p.ram} GB` },
    p.storage && { label: kind === "laptop" || kind === "pc" ? "Ổ cứng SSD" : "Bộ nhớ trong", value: p.storage >= 1024 ? `${p.storage / 1024} TB` : `${p.storage} GB` },
    p.camera && { label: "Camera sau", value: p.camera },
    p.battery && { label: "Pin", value: kind === "laptop" ? `${p.battery} Wh` : `${p.battery} mAh` },
    p.chargePower && { label: "Sạc nhanh", value: `${p.chargePower} W` },
    p.os && { label: "Hệ điều hành", value: p.os },
  ].filter(Boolean) as { label: string; value: string }[];

  const detail = [
    { group: "Màn hình", items: [
      { label: "Thông số", value: p.screen ?? "-" },
      { label: "Tần số quét", value: p.refreshRate ? `${p.refreshRate} Hz` : "-" },
    ] },
    { group: "Cấu hình", items: [
      { label: "Chip", value: p.chip ?? "-" },
      { label: "RAM", value: p.ram ? `${p.ram} GB` : "-" },
      { label: "Bộ nhớ", value: p.storage ? `${p.storage} GB` : "-" },
      { label: "Card đồ họa", value: p.gpu === "roi" ? "Card rời" : p.gpu === "onboard" ? "Tích hợp" : "-" },
    ] },
    { group: "Camera", items: [{ label: "Camera sau", value: p.camera ?? "-" }] },
    { group: "Pin & Sạc", items: [
      { label: "Dung lượng pin", value: p.battery ? `${p.battery}` : "-" },
      { label: "Công suất sạc", value: p.chargePower ? `${p.chargePower} W` : "-" },
      { label: "Cổng kết nối", value: p.port === "type-c" ? "USB Type-C" : p.port === "lightning" ? "Lightning" : p.port === "bluetooth" ? "Bluetooth 5.3" : "-" },
    ] },
    { group: "Kết nối & Khác", items: [
      { label: "5G", value: p.has5G ? "Có" : "Không" },
      { label: "Hệ điều hành", value: p.os ?? "-" },
      { label: "Trọng lượng", value: p.weight ?? "-" },
    ] },
  ];
  return { summary: general.slice(0, 6), detail };
}

function buildDescription(p: P) {
  return `
<h2>Đánh giá tổng quan ${p.name}</h2>
<p>${p.name} là một trong những sản phẩm nổi bật nhất phân khúc hiện nay, mang đến sự cân bằng giữa thiết kế, hiệu năng và trải nghiệm sử dụng. Bài viết dưới đây sẽ giúp bạn hiểu rõ những điểm mạnh và hạn chế trước khi quyết định mua.</p>
<h2>Thiết kế và hoàn thiện</h2>
<p>Sản phẩm được hoàn thiện tỉ mỉ với chất liệu cao cấp, các cạnh bo tròn mềm mại và trọng lượng ${p.weight ?? "hợp lý"}, mang lại cảm giác cầm nắm chắc chắn. Các phiên bản màu ${p.colors.map((c) => c.name.toLowerCase()).join(", ")} đều trẻ trung, dễ phối đồ.</p>
<h2>Màn hình</h2>
<p>${p.screen ? `Trang bị màn hình ${p.screen}, ` : ""}hiển thị sắc nét, màu sắc trung thực, độ sáng cao giúp sử dụng thoải mái ngoài trời.</p>
<h2>Hiệu năng</h2>
<p>${p.chip ? `Sức mạnh đến từ ${p.chip}` : "Hiệu năng ổn định"}${p.ram ? ` cùng ${p.ram}GB RAM` : ""}, đáp ứng mượt mà các tác vụ từ cơ bản đến nặng như chơi game, chỉnh sửa ảnh và video.</p>
<h3>Trải nghiệm chơi game</h3>
<p>Trong thử nghiệm thực tế với các tựa game phổ biến, máy duy trì mức khung hình ổn định, nhiệt độ được kiểm soát tốt nhờ hệ thống tản nhiệt cải tiến.</p>
<h2>Pin và sạc</h2>
<p>${p.battery ? `Viên pin ${p.battery}${p.cat === "laptop" ? "Wh" : "mAh"}` : "Thời lượng pin"} cho thời gian sử dụng cả ngày dài${p.chargePower ? `, hỗ trợ sạc nhanh ${p.chargePower}W` : ""}.</p>
<h2>Có nên mua ${p.name} tại STech?</h2>
<p>Mua tại STech bạn được hưởng chính sách 1 đổi 1 trong 12 tháng nếu có lỗi phần cứng từ nhà sản xuất, trả góp 0% lãi suất và giao hàng nhanh 2 giờ tại nội thành.</p>`;
}

const promotionsPool = [
  "Giảm thêm 500.000đ khi thanh toán qua VNPay-QR cho đơn từ 10 triệu",
  "Giảm 5% tối đa 1.000.000đ khi thanh toán bằng thẻ tín dụng Techcombank",
  "Tặng PMH 300.000đ mua phụ kiện kèm theo",
  "Thu cũ đổi mới: trợ giá đến 2.000.000đ",
  "Giảm 200.000đ khi thanh toán qua MoMo",
  "Tặng gói bảo hành mở rộng 6 tháng",
];

const reviewNames = ["Minh Anh", "Quốc Bảo", "Thu Hà", "Hoàng Nam", "Ngọc Trâm", "Đức Thịnh", "Lan Phương", "Tuấn Kiệt", "Mai Chi", "Gia Huy"];
const reviewTexts: Record<number, string[]> = {
  5: ["Máy đẹp, chạy mượt, nhân viên tư vấn nhiệt tình.", "Giao hàng nhanh trong 2 giờ, đóng gói cẩn thận. Rất hài lòng!", "Pin trâu, camera chụp đẹp, đáng tiền."],
  4: ["Sản phẩm tốt, chỉ có điều hơi nóng khi chơi game lâu.", "Máy ổn, giá hợp lý, sẽ ủng hộ shop tiếp."],
  3: ["Máy dùng ổn nhưng giao hàng hơi chậm 1 ngày.", "Tạm được so với giá tiền."],
  2: ["Hộp bị móp nhẹ, nhưng máy vẫn dùng bình thường."],
  1: ["Phải đổi máy 1 lần do lỗi màn hình, may mà được đổi mới ngay."],
};

async function main() {
  console.log("Xóa dữ liệu cũ...");
  await prisma.orderHistory.deleteMany();
  await prisma.imei.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.flashSaleItem.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.review.deleteMany();
  await prisma.question.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();
  await prisma.store.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.article.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.staffUser.deleteMany();

  console.log("Tạo hãng, danh mục, cửa hàng...");
  const brandMap: Record<string, number> = {};
  for (const b of brands) brandMap[b.slug] = (await prisma.brand.create({ data: b })).id;
  const catMap: Record<string, { id: number; kind: string }> = {};
  for (const c of categories) {
    const r = await prisma.category.create({ data: c });
    catMap[c.slug] = { id: r.id, kind: c.kind };
  }
  const storeIds: number[] = [];
  for (const s of stores) storeIds.push((await prisma.store.create({ data: s })).id);

  console.log("Tạo sản phẩm, biến thể, tồn kho, IMEI...");
  const allVariantIds: { id: number; price: number; productId: number }[] = [];
  let imeiCounter = 350000000000000;
  for (const p of products) {
    const cat = catMap[p.cat];
    const kind = cat.kind === "used" ? "phone" : cat.kind;
    const { summary, detail } = buildSpecs(p, kind);
    const minPrice = Math.min(...p.versions.map((v) => v.price));
    const minOriginal = Math.min(...p.versions.map((v) => v.original));
    const promos = [promotionsPool[randInt(0, 1)], promotionsPool[randInt(2, 3)], promotionsPool[randInt(4, 5)]];
    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: slugify(p.name),
        brandId: brandMap[p.brand],
        categoryId: cat.id,
        kind,
        price: minPrice,
        originalPrice: minOriginal,
        description: buildDescription(p),
        specs: JSON.stringify(detail),
        summarySpecs: JSON.stringify(summary),
        promotions: JSON.stringify(promos),
        boxContents: kind === "accessory" ? "Sản phẩm, Sách hướng dẫn" : kind === "laptop" ? "Máy, Sạc, Sách hướng dẫn" : "Máy, Cáp sạc, Que lấy SIM, Sách hướng dẫn",
        warranty: p.isUsed ? "Bảo hành 6 tháng tại STech, 1 đổi 1 trong 30 ngày" : "Bảo hành chính hãng 12 tháng, 1 đổi 1 trong 12 tháng nếu lỗi phần cứng",
        videoId: p.videoId ?? null,
        needs: (p.needs ?? []).join(","),
        ram: p.ram, storage: p.storage, refreshRate: p.refreshRate, battery: p.battery,
        has5G: p.has5G ?? false, cpu: p.cpu, gpu: p.gpu, screenSize: p.screenSize,
        chargePower: p.chargePower, port: p.port,
        soldCount: p.soldCount ?? randInt(50, 500),
        featured: p.featured ?? false,
        isUsed: p.isUsed ?? false,
        installment0: minPrice >= 3_000_000,
      },
    });

    for (const v of p.versions) {
      for (const [ci, c] of p.colors.entries()) {
        const sku = `${slugify(p.name).toUpperCase().slice(0, 18)}-${slugify(v.label).toUpperCase()}-${ci}`;
        const variant = await prisma.variant.create({
          data: { productId: product.id, sku, version: v.label, color: c.name, colorHex: c.hex, price: v.price, originalPrice: v.original },
        });
        allVariantIds.push({ id: variant.id, price: v.price, productId: product.id });
        // Tồn kho: một số màu hết hàng ở vài cửa hàng để minh họa "còn/hết hàng"
        const outOfStockColor = p.colors.length > 2 && ci === p.colors.length - 1 && v === p.versions[p.versions.length - 1];
        for (const [si, storeId] of storeIds.entries()) {
          const quantity = outOfStockColor ? 0 : si === 0 ? randInt(20, 80) : rand() < 0.25 ? 0 : randInt(1, 12);
          await prisma.inventory.create({ data: { variantId: variant.id, storeId, quantity } });
        }
        // IMEI cho điện thoại / tablet / laptop
        if (["phone", "tablet", "laptop"].includes(kind)) {
          for (let i = 0; i < 3; i++) {
            await prisma.imei.create({ data: { code: String(imeiCounter++), variantId: variant.id } });
          }
        }
      }
    }

    // Đánh giá
    const nReviews = randInt(3, 8);
    let sum = 0;
    for (let i = 0; i < nReviews; i++) {
      const r = rand();
      const rating = r < 0.55 ? 5 : r < 0.8 ? 4 : r < 0.9 ? 3 : r < 0.96 ? 2 : 1;
      sum += rating;
      const texts = reviewTexts[rating];
      await prisma.review.create({
        data: {
          productId: product.id, rating,
          name: reviewNames[randInt(0, reviewNames.length - 1)],
          content: texts[randInt(0, texts.length - 1)],
          hasPhoto: rand() < 0.3,
          createdAt: new Date(Date.now() - randInt(1, 90) * 86400000),
        },
      });
    }
    await prisma.product.update({ where: { id: product.id }, data: { rating: Math.round((sum / nReviews) * 10) / 10, reviewCount: nReviews } });

    // Hỏi đáp
    await prisma.question.create({
      data: {
        productId: product.id, name: reviewNames[randInt(0, 9)],
        content: `${p.name} có hỗ trợ trả góp 0% không shop?`,
        answer: "Chào anh/chị, sản phẩm hỗ trợ trả góp 0% qua Home Credit, FE Credit và thẻ tín dụng. Anh/chị có thể chọn MUA TRẢ GÓP 0% ngay trên trang nhé.",
      },
    });
  }

  console.log("Tạo Flash Sale...");
  const now = new Date();
  const start = new Date(now); start.setHours(now.getHours() - 1, 0, 0, 0);
  // Kéo dài 3 ngày để demo luôn có Flash Sale đang chạy (chạy lại `npm run db:seed` để làm mới)
  const end = new Date(now.getTime() + 3 * 86400000); end.setHours(23, 59, 59, 0);
  const fs = await prisma.flashSale.create({ data: { name: "Flash Sale giá sốc hôm nay", startAt: start, endAt: end } });
  const seen = new Set<number>();
  const picks = allVariantIds.filter((v) => { if (seen.has(v.productId)) return false; seen.add(v.productId); return true; });
  for (const v of picks.filter((_, i) => i % 3 === 0).slice(0, 8)) {
    const quota = randInt(10, 40);
    await prisma.flashSaleItem.create({
      data: { flashSaleId: fs.id, variantId: v.id, salePrice: Math.round((v.price * 0.85) / 10000) * 10000, quota, sold: randInt(2, quota - 1) },
    });
  }
  const tomorrow = new Date(end.getTime() + 1000);
  await prisma.flashSale.create({ data: { name: "Flash Sale 0h ngày mai", startAt: tomorrow, endAt: new Date(tomorrow.getTime() + 2 * 3600000) } });

  console.log("Tạo mã giảm giá, bài viết, tài khoản...");
  await prisma.coupon.createMany({
    data: [
      { code: "STECH10", description: "Giảm 10% tối đa 500.000đ cho đơn từ 2 triệu", type: "percent", value: 10, minOrder: 2_000_000, maxDiscount: 500_000 },
      { code: "GIAM200K", description: "Giảm 200.000đ cho đơn từ 5 triệu", type: "fixed", value: 200_000, minOrder: 5_000_000 },
      { code: "SINHVIEN", description: "Ưu đãi HSSV giảm 5% tối đa 1 triệu", type: "percent", value: 5, minOrder: 0, maxDiscount: 1_000_000 },
    ],
  });

  const articles = [
    { title: "Đánh giá iPhone 17 Pro Max sau 1 tháng sử dụng: Có đáng nâng cấp?", tag: "Đánh giá" },
    { title: "Top 5 laptop gaming đáng mua nhất dưới 35 triệu cuối năm 2026", tag: "Tư vấn" },
    { title: "So sánh Galaxy S25 Ultra và iPhone 17 Pro Max: Camera ai hơn?", tag: "So sánh" },
    { title: "Hướng dẫn chuyển dữ liệu từ Android sang iPhone nhanh nhất", tag: "Thủ thuật" },
    { title: "Sạc nhanh GaN là gì? Có nên mua củ sạc GaN không?", tag: "Kiến thức" },
    { title: "Mua trả góp 0% tại STech: Thủ tục, điều kiện và lưu ý", tag: "Hướng dẫn" },
  ];
  for (const [i, a] of articles.entries()) {
    await prisma.article.create({
      data: {
        title: a.title, slug: slugify(a.title), tag: a.tag,
        excerpt: "Tổng hợp chi tiết, khách quan từ đội ngũ biên tập STech giúp bạn đưa ra lựa chọn phù hợp nhất với nhu cầu và ngân sách.",
        content: `<p>${a.title}. Đây là bài viết mẫu phục vụ SEO và kéo lượt truy cập tự nhiên từ Google.</p><h2>Tổng quan</h2><p>Nội dung chi tiết sẽ được đội ngũ biên tập cập nhật trong trang quản trị.</p><h2>Kết luận</h2><p>Liên hệ hotline 1800 6601 để được tư vấn miễn phí.</p>`,
        createdAt: new Date(Date.now() - i * 2 * 86400000),
      },
    });
  }

  await prisma.staffUser.createMany({
    data: [
      { username: "admin", name: "Quản trị viên", role: "admin", passwordHash: hashPassword("admin123") },
      { username: "kho", name: "Quản lý kho", role: "warehouse", passwordHash: hashPassword("kho123") },
      { username: "chinhanh", name: "Nhân viên chi nhánh", role: "branch", passwordHash: hashPassword("chinhanh123") },
      { username: "bientap", name: "Người đăng bài", role: "editor", passwordHash: hashPassword("bientap123") },
    ],
  });

  // Một vài đơn hàng mẫu
  const customer = await prisma.customer.create({ data: { phone: "0901234567", name: "Nguyễn Văn A", points: 1200, totalSpent: 25_000_000 } });
  const v1 = allVariantIds[0];
  const v1Full = await prisma.variant.findUniqueOrThrow({ where: { id: v1.id }, include: { product: true } });
  const statuses = ["pending", "preparing", "shipping", "completed"];
  for (const [i, status] of statuses.entries()) {
    await prisma.order.create({
      data: {
        code: `ST${String(100001 + i)}`,
        customerId: customer.id, customerName: customer.name, phone: customer.phone,
        deliveryMethod: "delivery", province: "TP. Hồ Chí Minh", district: "Quận 1", address: "12 Lê Lợi",
        paymentMethod: i % 2 ? "bank" : "cod", paymentStatus: status === "completed" ? "paid" : "unpaid", status,
        subtotal: v1Full.price, total: v1Full.price,
        createdAt: new Date(Date.now() - (4 - i) * 86400000),
        items: { create: [{ variantId: v1Full.id, productName: v1Full.product.name, variantLabel: `${v1Full.version} - ${v1Full.color}`, price: v1Full.price, quantity: 1 }] },
        history: { create: [{ status: "pending", note: "Đơn hàng được tạo" }, ...(status !== "pending" ? [{ status, note: "Cập nhật trạng thái" }] : [])] },
      },
    });
  }

  console.log("Hoàn tất seed dữ liệu!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
