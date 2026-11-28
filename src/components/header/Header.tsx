import Link from "next/link";
import Icon from "../Icon";
import SearchBox from "./SearchBox";
import ProvinceSelect from "./ProvinceSelect";
import CartButton from "./CartButton";
import AccountButton from "./AccountButton";
import { getCategories, getProvince } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { getCustomerPhone } from "@/lib/auth";
import { PRICE_RANGES, tierOf } from "@/lib/constants";

const KIND_ICON: Record<string, string> = { phone: "phone", laptop: "laptop", tablet: "tablet", watch: "watch", accessory: "accessory", pc: "pc", used: "used" };

export default async function Header() {
  const [categories, province, brandRows, phone] = await Promise.all([
    getCategories(),
    getProvince(),
    prisma.product.findMany({ select: { categoryId: true, brand: { select: { name: true, slug: true } } }, distinct: ["categoryId", "brandId"] }),
    getCustomerPhone(),
  ]);
  const customer = phone ? await prisma.customer.findUnique({ where: { phone } }) : null;
  const user = phone ? { name: customer?.name ?? phone, tier: tierOf(customer?.totalSpent ?? 0), points: customer?.points ?? 0 } : null;

  return (
    <header className="sticky top-0 z-40 bg-brand-800 text-white shadow">
      <div className="bg-brand-900 text-xs text-white/80 hidden md:block">
        <div className="container-page flex justify-between py-1.5">
          <span>Hàng chính hãng 100% · Giao nhanh 2h · Trả góp 0%</span>
          <span>Hotline: <b className="text-accent-400">1800 6601</b> (miễn phí)</span>
        </div>
      </div>
      <div className="container-page flex flex-wrap md:flex-nowrap items-center gap-2 md:gap-3 py-3">
        <Link href="/" className="shrink-0 flex items-center gap-1 text-2xl font-black tracking-tight" aria-label="STech - Trang chủ">
          <span className="bg-accent-500 text-brand-900 rounded-lg px-1.5">S</span>
          <span className="hidden sm:inline">Tech</span>
        </Link>
        <ProvinceSelect current={province} />
        <div className="order-last w-full md:order-none md:w-auto md:flex-1 flex"><SearchBox /></div>
        <Link href="/tra-cuu-don-hang" className="ml-auto md:ml-0 hidden lg:flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2">
          <Icon name="receipt" className="w-6 h-6" />
          <span className="text-sm font-semibold leading-tight">Tra cứu<br />đơn hàng</span>
        </Link>
        <div className="ml-auto md:ml-0"><AccountButton user={user} /></div>
        <CartButton />
      </div>
      {/* Thanh danh mục đa cấp */}
      <nav className="bg-brand-700/60 border-t border-white/10">
        <ul className="container-page flex gap-1 overflow-x-auto md:overflow-visible scrollbar-none text-sm">
          {categories.map((c) => {
            const brands = brandRows.filter((b) => b.categoryId === c.id).map((b) => b.brand);
            return (
              <li key={c.id} className="group relative shrink-0">
                <Link href={`/danh-muc/${c.slug}`} className="flex items-center gap-1.5 px-3 py-2.5 hover:bg-white/10 rounded-lg font-medium">
                  <Icon name={KIND_ICON[c.kind] ?? "box"} className="w-4 h-4" />
                  {c.name}
                </Link>
                <div className="hidden md:group-hover:block absolute left-0 top-full z-50 pt-1">
                  <div className="card shadow-xl text-gray-900 p-4 w-[420px] grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-bold text-gray-500 mb-2">THƯƠNG HIỆU</p>
                      {brands.map((b) => (
                        <Link key={b.slug} href={`/danh-muc/${c.slug}?hang=${b.slug}`} className="block py-1 hover:text-brand-600">{c.name} {b.name}</Link>
                      ))}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-500 mb-2">MỨC GIÁ</p>
                      {PRICE_RANGES.map((r) => (
                        <Link key={r.key} href={`/danh-muc/${c.slug}?gia=${r.key}`} className="block py-1 hover:text-brand-600">{r.label}</Link>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
          <li className="shrink-0"><Link href="/tin-tuc" className="flex px-3 py-2.5 hover:bg-white/10 rounded-lg font-medium">Tin công nghệ</Link></li>
        </ul>
      </nav>
    </header>
  );
}
