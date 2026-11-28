import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { ROLE_ACCESS, ROLES } from "@/lib/constants";
import { createStaff } from "../../actions";

export const dynamic = "force-dynamic";

const SECTION_LABEL: Record<string, string> = {
  dashboard: "Tổng quan", orders: "Đơn hàng", products: "Sản phẩm", inventory: "Kho", flashsale: "Flash Sale",
  coupons: "Khuyến mãi", customers: "Khách hàng", articles: "Bài viết", staff: "Nhân viên",
};

export default async function Staff() {
  await requireStaff("staff");
  const users = await prisma.staffUser.findMany({ orderBy: { id: "asc" } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">Nhân viên & Phân quyền</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead className="bg-gray-50 text-left text-gray-600"><tr><th className="p-3">Tài khoản</th><th className="p-3">Vai trò</th><th className="p-3">Quyền truy cập</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="p-3"><b>{u.name}</b><br /><span className="text-xs text-gray-500">{u.username}</span></td>
                <td className="p-3">{ROLES[u.role]}</td>
                <td className="p-3"><div className="flex flex-wrap gap-1">{ROLE_ACCESS[u.role].map((s) => <span key={s} className="text-xs bg-gray-100 rounded px-1.5 py-0.5">{SECTION_LABEL[s]}</span>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={createStaff} className="card p-4 grid sm:grid-cols-5 gap-2 text-sm">
        <input name="username" required placeholder="Tên đăng nhập" className="input" autoComplete="off" />
        <input name="name" placeholder="Họ tên" className="input" />
        <input name="password" type="password" required minLength={6} placeholder="Mật khẩu (≥ 6 ký tự)" className="input" autoComplete="new-password" />
        <select name="role" className="input">{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn btn-primary">Tạo / cập nhật</button>
      </form>
    </div>
  );
}
