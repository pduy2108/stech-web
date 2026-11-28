import Link from "next/link";
import BannerSlider from "@/components/BannerSlider";
import Countdown from "@/components/Countdown";
import ProductCard from "@/components/ProductCard";
import CategoryBlock from "@/components/home/CategoryBlock";
import DeviceArt from "@/components/DeviceArt";
import Icon from "@/components/Icon";
import { prisma } from "@/lib/prisma";
import { cardSelect, getActiveFlashSale, getUpcomingFlashSale } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

const QUICK = [
  { label: "Săn sale", href: "/danh-muc/dien-thoai?sapxep=giamgia", icon: "bolt", color: "bg-rose-100 text-rose-600" },
  { label: "Máy cũ giá rẻ", href: "/danh-muc/may-cu", icon: "used", color: "bg-emerald-100 text-emerald-600" },
  { label: "Trả góp 0%", href: "/tra-gop", icon: "percent", color: "bg-blue-100 text-blue-600" },
  { label: "Thu cũ đổi mới", href: "/thu-cu-doi-moi", icon: "swap", color: "bg-amber-100 text-amber-600" },
  { label: "Tra cứu bảo hành", href: "/tra-cuu-bao-hanh", icon: "shield", color: "bg-violet-100 text-violet-600" },
  { label: "Hệ thống cửa hàng", href: "/cua-hang", icon: "store", color: "bg-sky-100 text-sky-600" },
];

const BRAND_STORES = [
  { title: "Apple Authorised Reseller", sub: "iPhone, iPad, Mac chính hãng VN/A", href: "/danh-muc/dien-thoai?hang=apple", bg: "from-gray-800 to-black", kind: "phone", color: "#e5e7eb" },
  { title: "Samsung Brand Shop", sub: "Galaxy chính hãng - quà tặng độc quyền", href: "/danh-muc/dien-thoai?hang=samsung", bg: "from-[#1428a0] to-[#0a1650]", kind: "phone", color: "#93c5fd" },
  { title: "Laptop Gaming Zone", sub: "ROG, Legion, Victus - RTX 40 series", href: "/danh-muc/laptop?nhucau=gaming", bg: "from-rose-700 to-gray-900", kind: "laptop", color: "#f43f5e" },
];

export default async function HomePage() {
  const [flash, upcoming, categories, news] = await Promise.all([
    getActiveFlashSale(),
    getUpcomingFlashSale(),
    prisma.category.findMany({
      where: { slug: { in: ["dien-thoai", "laptop", "phu-kien", "dong-ho"] } },
      orderBy: { sort: "asc" },
      include: { products: { select: cardSelect, orderBy: [{ featured: "desc" }, { soldCount: "desc" }] } },
    }),
    prisma.article.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
  ]);

  return (
    <div className="container-page py-4 space-y-5">
      {/* Banner: slider lớn + 2 banner nhỏ */}
      <section className="grid md:grid-cols-3 gap-3">
        <div className="md:col-span-2 h-[220px] md:h-[300px]"><BannerSlider /></div>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
          <Link href="/danh-muc/phu-kien" className="card overflow-hidden flex items-center justify-between p-4 bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
            <div><p className="text-xs uppercase font-semibold text-white/80">Phụ kiện</p><p className="font-extrabold text-lg leading-tight">Giảm đến 50%</p><p className="text-xs mt-1">Sạc, cáp, tai nghe</p></div>
            <DeviceArt kind="accessory" color="#a7f3d0" className="w-16 md:w-24 shrink-0" />
          </Link>
          <Link href="/danh-muc/dong-ho" className="card overflow-hidden flex items-center justify-between p-4 bg-gradient-to-br from-fuchsia-500 to-purple-700 text-white">
            <div><p className="text-xs uppercase font-semibold text-white/80">Smartwatch</p><p className="font-extrabold text-lg leading-tight">Mua 1 tặng 1</p><p className="text-xs mt-1">Dây đeo chính hãng</p></div>
            <DeviceArt kind="watch" color="#f0abfc" className="w-16 md:w-24 shrink-0" />
          </Link>
        </div>
      </section>

      {/* Thanh truy cập nhanh */}
      <section className="card p-3 grid grid-cols-3 md:grid-cols-6 gap-2">
        {QUICK.map((q) => (
          <Link key={q.label} href={q.href} className="flex flex-col items-center gap-1.5 rounded-xl py-2 hover:bg-gray-50 text-center">
            <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${q.color}`}><Icon name={q.icon} className="w-6 h-6" /></span>
            <span className="text-xs md:text-sm font-medium">{q.label}</span>
          </Link>
        ))}
      </section>

      {/* Flash Sale */}
      {flash && flash.items.length > 0 && (
        <section className="rounded-2xl p-4 md:p-5 bg-gradient-to-br from-rose-600 via-orange-500 to-amber-400">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-white">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black italic flex items-center gap-1"><Icon name="bolt" filled className="w-7 h-7 text-yellow-200" />FLASH SALE</h2>
              <span className="text-sm hidden sm:inline">Kết thúc sau</span>
              <Countdown to={flash.endAt.toISOString()} />
            </div>
            {upcoming && <span className="text-sm bg-white/20 rounded-full px-3 py-1">Khung tiếp theo: {formatDate(upcoming.startAt)}</span>}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {flash.items.map((it) => (
              <ProductCard key={it.id} p={it.variant.product} flash={{ price: it.salePrice, sold: it.sold, quota: it.quota }} />
            ))}
          </div>
        </section>
      )}

      {/* Danh mục nổi bật có lọc nhanh theo hãng */}
      {categories.map((c) => (
        <CategoryBlock key={c.id} title={c.name} slug={c.slug} products={c.products} />
      ))}

      {/* Chuyên trang thương hiệu */}
      <section>
        <h2 className="text-xl font-extrabold uppercase mb-3">Chuyên trang thương hiệu</h2>
        <div className="grid md:grid-cols-3 gap-3">
          {BRAND_STORES.map((b) => (
            <Link key={b.title} href={b.href} className={`card overflow-hidden flex items-center justify-between p-5 bg-gradient-to-br ${b.bg} text-white hover:opacity-95`}>
              <div><p className="font-extrabold text-lg">{b.title}</p><p className="text-sm text-white/80 mt-1">{b.sub}</p><span className="text-xs mt-3 inline-block underline">Khám phá ngay</span></div>
              <DeviceArt kind={b.kind} color={b.color} className="w-24 shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Tin tức công nghệ */}
      <section className="card p-4 md:p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-extrabold uppercase">Tin công nghệ & Đánh giá</h2>
          <Link href="/tin-tuc" className="text-sm text-brand-600 font-medium">Xem tất cả ›</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {news.map((a, i) => (
            <Link key={a.id} href={`/tin-tuc/${a.slug}`} className="group">
              <div className={`aspect-video rounded-xl flex items-center justify-center bg-gradient-to-br ${["from-sky-400 to-brand-700", "from-rose-400 to-purple-700", "from-amber-400 to-orange-600", "from-emerald-400 to-teal-700"][i % 4]}`}>
                <DeviceArt kind={["phone", "laptop", "phone", "accessory"][i % 4]} color="#e5e7eb" className="h-3/4" />
              </div>
              <span className="text-xs font-semibold text-brand-600 mt-2 inline-block">{a.tag}</span>
              <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-brand-600">{a.title}</h3>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
