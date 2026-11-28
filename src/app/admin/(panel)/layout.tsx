import Link from "next/link";
import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { ROLE_ACCESS, ROLES } from "@/lib/constants";
import Icon from "@/components/Icon";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Quản trị", robots: { index: false } };

const NAV = [
  { key: "dashboard", href: "/admin", label: "Tổng quan", icon: "chart" },
  { key: "orders", href: "/admin/don-hang", label: "Đơn hàng", icon: "receipt" },
  { key: "products", href: "/admin/san-pham", label: "Sản phẩm & SKU", icon: "box" },
  { key: "inventory", href: "/admin/kho", label: "Tồn kho chi nhánh", icon: "store" },
  { key: "flashsale", href: "/admin/flash-sale", label: "Flash Sale", icon: "bolt" },
  { key: "coupons", href: "/admin/khuyen-mai", label: "Khuyến mãi", icon: "tag" },
  { key: "customers", href: "/admin/khach-hang", label: "Khách hàng", icon: "users" },
  { key: "articles", href: "/admin/bai-viet", label: "Bài viết", icon: "doc" },
  { key: "staff", href: "/admin/nhan-vien", label: "Nhân viên", icon: "user" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const allowed = ROLE_ACCESS[staff.role] ?? [];
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="bg-brand-900 text-white md:min-h-screen md:sticky md:top-0 md:h-screen flex md:flex-col">
        <Link href="/admin" className="hidden md:block p-4 text-xl font-black"><span className="bg-accent-500 text-brand-900 rounded-lg px-1.5">S</span>Tech Admin</Link>
        <nav className="flex md:flex-col overflow-x-auto md:overflow-visible flex-1 p-2 gap-1 text-sm">
          {NAV.filter((n) => allowed.includes(n.key)).map((n) => (
            <Link key={n.key} href={n.href} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 whitespace-nowrap">
              <Icon name={n.icon} className="w-4 h-4" />{n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block p-4 border-t border-white/10 text-sm">
          <p className="font-semibold">{staff.name}</p>
          <p className="text-white/60 text-xs">{ROLES[staff.role]}</p>
          <div className="flex gap-3 mt-2">
            <Link href="/" className="text-xs text-white/70 hover:text-white">Xem website</Link>
            <form action={logout}><button className="text-xs text-white/70 hover:text-white flex items-center gap-1"><Icon name="logout" className="w-3.5 h-3.5" />Đăng xuất</button></form>
          </div>
        </div>
      </aside>
      <main className="p-4 md:p-6 min-w-0">{children}</main>
    </div>
  );
}
