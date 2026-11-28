import type { Prisma } from "@prisma/client";
import { PRICE_RANGES } from "./constants";

export type SP = Record<string, string | string[] | undefined>;

export const list = (v: string | string[] | undefined) => (typeof v === "string" && v ? v.split(",") : []);

// Bộ lọc thông số chuyên sâu theo ngành hàng
export const SPEC_FILTERS: Record<string, { key: string; label: string; options: { value: string; label: string }[] }[]> = {
  phone: [
    { key: "ram", label: "Dung lượng RAM", options: [{ value: "6", label: "6 GB" }, { value: "8", label: "8 GB" }, { value: "12", label: "12 GB" }] },
    { key: "rom", label: "Bộ nhớ trong", options: [{ value: "128", label: "128 GB" }, { value: "256", label: "256 GB" }, { value: "512", label: "512 GB" }] },
    { key: "hz", label: "Tần số quét", options: [{ value: "60", label: "60 Hz" }, { value: "90", label: "90 Hz" }, { value: "120", label: "120 Hz" }, { value: "144", label: "144 Hz" }] },
    { key: "pin", label: "Dung lượng pin", options: [{ value: "duoi4000", label: "Dưới 4000 mAh" }, { value: "4000-5000", label: "4000 - 5000 mAh" }, { value: "tren5000", label: "Trên 5000 mAh" }] },
    { key: "5g", label: "Kết nối", options: [{ value: "1", label: "Hỗ trợ 5G" }] },
  ],
  laptop: [
    { key: "cpu", label: "Chip CPU", options: [{ value: "core-i5", label: "Intel Core i5" }, { value: "core-i7", label: "Intel Core i7" }, { value: "ryzen", label: "AMD Ryzen" }, { value: "apple", label: "Apple M series" }] },
    { key: "gpu", label: "Card đồ họa", options: [{ value: "roi", label: "Card rời" }, { value: "onboard", label: "Card tích hợp" }] },
    { key: "man", label: "Kích thước màn hình", options: [{ value: "duoi14", label: "Dưới 14 inch" }, { value: "14-15", label: "14 - 15 inch" }, { value: "tren15", label: "Trên 15 inch" }] },
    { key: "ram", label: "RAM", options: [{ value: "16", label: "16 GB" }, { value: "32", label: "32 GB" }] },
  ],
  accessory: [
    { key: "sac", label: "Công suất sạc", options: [{ value: "duoi30", label: "Dưới 30W" }, { value: "30-65", label: "30 - 65W" }, { value: "tren65", label: "Trên 65W" }] },
    { key: "cong", label: "Chuẩn kết nối", options: [{ value: "type-c", label: "USB Type-C" }, { value: "lightning", label: "Lightning" }, { value: "bluetooth", label: "Bluetooth" }] },
  ],
};
SPEC_FILTERS.tablet = SPEC_FILTERS.phone.filter((f) => f.key !== "5g");
SPEC_FILTERS.used = SPEC_FILTERS.phone;
SPEC_FILTERS.pc = SPEC_FILTERS.laptop.filter((f) => f.key !== "man");

const or = (conds: Prisma.ProductWhereInput[]) => (conds.length ? { OR: conds } : {});

export function buildWhere(sp: SP, base: Prisma.ProductWhereInput): Prisma.ProductWhereInput {
  const AND: Prisma.ProductWhereInput[] = [base];
  const brands = list(sp.hang);
  if (brands.length) AND.push({ brand: { slug: { in: brands } } });

  const ranges = list(sp.gia).map((k) => PRICE_RANGES.find((r) => r.key === k)).filter(Boolean) as typeof PRICE_RANGES;
  if (ranges.length) AND.push(or(ranges.map((r) => ({ price: { gte: r.min, lt: r.max } }))));
  const from = Number(sp.giatu), to = Number(sp.giaden);
  if (from || to) AND.push({ price: { gte: from || 0, lte: to || 1e12 } });

  for (const n of list(sp.nhucau)) AND.push({ needs: { contains: n } });

  const ram = list(sp.ram).map(Number);
  if (ram.length) AND.push({ ram: { in: ram } });
  const rom = list(sp.rom).map(Number);
  if (rom.length) AND.push({ variants: { some: { version: { in: rom.map((r) => `${r}GB`) } } } });
  const hz = list(sp.hz).map(Number);
  if (hz.length) AND.push({ refreshRate: { in: hz } });
  const pin = list(sp.pin);
  if (pin.length) AND.push(or(pin.map((p) => p === "duoi4000" ? { battery: { lt: 4000 } } : p === "tren5000" ? { battery: { gt: 5000 } } : { battery: { gte: 4000, lte: 5000 } })));
  if (sp["5g"] === "1") AND.push({ has5G: true });

  const cpu = list(sp.cpu);
  if (cpu.length) AND.push({ cpu: { in: cpu } });
  const gpu = list(sp.gpu);
  if (gpu.length) AND.push({ gpu: { in: gpu } });
  const man = list(sp.man);
  if (man.length) AND.push(or(man.map((m) => m === "duoi14" ? { screenSize: { lt: 14 } } : m === "tren15" ? { screenSize: { gt: 15 } } : { screenSize: { gte: 14, lte: 15 } })));

  const sac = list(sp.sac);
  if (sac.length) AND.push(or(sac.map((s) => s === "duoi30" ? { chargePower: { lt: 30 } } : s === "tren65" ? { chargePower: { gt: 65 } } : { chargePower: { gte: 30, lte: 65 } })));
  const cong = list(sp.cong);
  if (cong.length) AND.push({ port: { in: cong } });

  return { AND };
}

export function buildOrder(sort: string | undefined): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "banchay": return [{ soldCount: "desc" }];
    case "gia-tang": return [{ price: "asc" }];
    case "gia-giam": return [{ price: "desc" }];
    default: return [{ featured: "desc" }, { soldCount: "desc" }];
  }
}
