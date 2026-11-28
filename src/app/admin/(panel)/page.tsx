import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { ORDER_STATUS, ROLE_ACCESS, ROLES } from "@/lib/constants";
import { formatDate, vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

// Trang tổng quan hiển thị theo vai trò: mỗi vai trò chỉ được truy vấn & thấy dữ liệu thuộc quyền của mình
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const staff = await requireStaff("dashboard");
  const { denied } = await searchParams;
  const access = ROLE_ACCESS[staff.role] ?? [];
  const can = (s: string) => access.includes(s);
  const isAdmin = staff.role === "admin";
  const since = new Date(Date.now() - 30 * 86400000);

  // Chỉ chạy truy vấn khi vai trò có quyền, dữ liệu không được phép sẽ không bao giờ rời khỏi máy chủ
  const [revenue, orderCount, byStatus, recentOrders, lowStock, outOfStock, topProducts, customers, pendingQuestions, recentArticles, articleCount] = await Promise.all([
    isAdmin ? prisma.order.aggregate({ where: { createdAt: { gte: since }, status: { notIn: ["cancelled", "returned"] } }, _sum: { total: true } }) : null,
    isAdmin ? prisma.order.count({ where: { createdAt: { gte: since } } }) : null,
    can("orders") ? prisma.order.groupBy({ by: ["status"], _count: true }) : null,
    can("orders")
      ? prisma.order.findMany({ where: isAdmin ? {} : { status: { in: ["pending", "preparing"] } }, orderBy: { createdAt: isAdmin ? "desc" : "asc" }, take: 6 })
      : null,
    can("inventory")
      ? prisma.inventory.findMany({ where: { quantity: { lte: 2 }, store: { isWarehouse: false } }, include: { variant: { include: { product: true } }, store: true }, take: 8, orderBy: { quantity: "asc" } })
      : null,
    can("inventory") ? prisma.inventory.count({ where: { quantity: 0, store: { isWarehouse: false } } }) : null,
    can("products") ? prisma.product.findMany({ orderBy: { soldCount: "desc" }, take: 5, select: { name: true, soldCount: true, slug: true } }) : null,
    can("customers") ? prisma.customer.count() : null,
    can("articles") ? prisma.question.findMany({ where: { answer: null }, include: { product: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 5 }) : null,
    can("articles") ? prisma.article.findMany({ orderBy: { createdAt: "desc" }, take: 5 }) : null,
    can("articles") ? prisma.article.count() : null,
  ]);

  const statusCount = (s: string) => byStatus?.find((x) => x.status === s)?._count ?? 0;

  const stats: { label: string; value: string; href?: string }[] = [];
  if (isAdmin) {
    stats.push({ label: "Doanh thu 30 ngày", value: vnd(revenue?._sum.total ?? 0) });
    stats.push({ label: "Đơn hàng 30 ngày", value: (orderCount ?? 0).toLocaleString("vi-VN"), href: "/admin/don-hang" });
  }
  if (can("orders")) {
    stats.push({ label: "Chờ xác nhận", value: String(statusCount("pending")), href: "/admin/don-hang?status=pending" });
    if (!isAdmin) stats.push({ label: "Đang chuẩn bị hàng", value: String(statusCount("preparing")), href: "/admin/don-hang?status=preparing" });
  }
  if (can("customers")) stats.push({ label: "Khách hàng", value: (customers ?? 0).toLocaleString("vi-VN"), href: "/admin/khach-hang" });
  if (can("inventory") && !isAdmin) stats.push({ label: "Mẫu hết hàng tại chi nhánh", value: String(outOfStock ?? 0), href: "/admin/kho" });
  if (can("articles") && !isAdmin) {
    stats.push({ label: "Câu hỏi chờ trả lời", value: String(pendingQuestions?.length ?? 0), href: "/admin/bai-viet" });
    stats.push({ label: "Bài viết đã đăng", value: String(articleCount ?? 0), href: "/admin/bai-viet" });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Xin chào, {staff.name}</h1>
        <p className="text-sm text-gray-500">Vai trò: {ROLES[staff.role]}</p>
      </div>
      {denied && <p className="bg-rose-50 text-sale rounded-lg p-3 text-sm">Tài khoản của bạn không có quyền truy cập chức năng đó.</p>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => {
          const body = (
            <>
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="text-xl xl:text-2xl font-extrabold mt-1 tabular-nums break-all">{s.value}</p>
            </>
          );
          return s.href
            ? <Link key={s.label} href={s.href} className="card p-4 hover:shadow-md">{body}</Link>
            : <div key={s.label} className="card p-4">{body}</div>;
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {recentOrders && (
          <section className="card p-4">
            <h2 className="font-bold mb-3">{isAdmin ? "Đơn hàng mới nhất" : "Đơn cần xử lý (cũ nhất trước)"}</h2>
            {recentOrders.length ? (
              <table className="w-full text-sm">
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2"><Link href={`/admin/don-hang/${o.id}`} className="text-brand-700 font-semibold">#{o.code}</Link><br /><span className="text-xs text-gray-500">{formatDate(o.createdAt)}</span></td>
                      <td className="py-2">{o.customerName}</td>
                      <td className="py-2 text-right tabular-nums">{vnd(o.total)}</td>
                      <td className="py-2 text-right"><span className={`text-xs rounded-full px-2 py-0.5 ${ORDER_STATUS[o.status].color}`}>{ORDER_STATUS[o.status].label}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-sm text-gray-500">Không có đơn nào cần xử lý.</p>}
          </section>
        )}

        {lowStock && (
          <section className="card p-4">
            <h2 className="font-bold mb-3">Sắp hết hàng tại chi nhánh</h2>
            <ul className="text-sm divide-y">
              {lowStock.map((i) => (
                <li key={`${i.variantId}-${i.storeId}`} className="py-2 flex justify-between gap-2">
                  <span>{i.variant.product.name} <span className="text-gray-500">({i.variant.version} - {i.variant.color})</span><br /><span className="text-xs text-gray-500">{i.store.name}</span></span>
                  <span className={`font-bold ${i.quantity ? "text-amber-600" : "text-sale"}`}>{i.quantity}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {topProducts && (
          <section className="card p-4">
            <h2 className="font-bold mb-3">Sản phẩm bán chạy</h2>
            <ol className="text-sm space-y-2">
              {topProducts.map((p, i) => (
                <li key={p.slug} className="flex justify-between"><span>{i + 1}. {p.name}</span><span className="tabular-nums text-gray-600">{p.soldCount.toLocaleString("vi-VN")}</span></li>
              ))}
            </ol>
          </section>
        )}

        {byStatus && (
          <section className="card p-4">
            <h2 className="font-bold mb-3">Đơn theo trạng thái</h2>
            <ul className="text-sm space-y-2">
              {Object.entries(ORDER_STATUS).map(([k, s]) => (
                <li key={k} className="flex justify-between">
                  <Link href={`/admin/don-hang?status=${k}`} className={`rounded-full px-2 py-0.5 text-xs ${s.color}`}>{s.label}</Link>
                  <span className="tabular-nums">{statusCount(k)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {pendingQuestions && (
          <section className="card p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold">Câu hỏi chờ trả lời</h2>
              <Link href="/admin/bai-viet" className="text-sm text-brand-600">Trả lời ›</Link>
            </div>
            {pendingQuestions.length ? (
              <ul className="text-sm divide-y">
                {pendingQuestions.map((q) => (
                  <li key={q.id} className="py-2"><b>{q.name}</b> <span className="text-gray-500">về {q.product.name}</span><br />{q.content}</li>
                ))}
              </ul>
            ) : <p className="text-sm text-gray-500">Đã trả lời hết câu hỏi.</p>}
          </section>
        )}

        {recentArticles && (
          <section className="card p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold">Bài viết gần đây</h2>
              <Link href="/admin/bai-viet" className="text-sm text-brand-600">Viết bài ›</Link>
            </div>
            <ul className="text-sm divide-y">
              {recentArticles.map((a) => (
                <li key={a.id} className="py-2"><Link href={`/tin-tuc/${a.slug}`} target="_blank" className="hover:text-brand-600">{a.title}</Link><br /><span className="text-xs text-gray-500">{a.tag} · {a.createdAt.toLocaleDateString("vi-VN")}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
