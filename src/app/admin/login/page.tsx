import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, makeToken, verifyPassword } from "@/lib/auth";

export const metadata: Metadata = { title: "Đăng nhập quản trị", robots: { index: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;

  async function login(fd: FormData) {
    "use server";
    const username = String(fd.get("username") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const user = await prisma.staffUser.findUnique({ where: { username } });
    if (!user || !verifyPassword(password, user.passwordHash)) redirect("/admin/login?err=1");
    (await cookies()).set(ADMIN_COOKIE, makeToken({ id: user.id, username: user.username, name: user.name, role: user.role }), {
      httpOnly: true, sameSite: "lax", path: "/", maxAge: 12 * 3600, secure: process.env.NODE_ENV === "production",
    });
    redirect("/admin");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 to-brand-700 p-4">
      <form action={login} className="card w-full max-w-sm p-6 space-y-4">
        <p className="text-2xl font-black text-center text-brand-800"><span className="bg-accent-500 rounded-lg px-1.5">S</span>Tech <span className="text-base font-semibold text-gray-500">Admin</span></p>
        {err && <p className="text-sm text-sale bg-rose-50 rounded-lg p-2 text-center">Sai tên đăng nhập hoặc mật khẩu</p>}
        <input name="username" required placeholder="Tên đăng nhập" className="input" autoComplete="username" />
        <input name="password" type="password" required placeholder="Mật khẩu" className="input" autoComplete="current-password" />
        <button className="btn btn-primary w-full">Đăng nhập</button>
        <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
          <p className="font-semibold mb-1">Tài khoản demo (xem thêm README):</p>
          <p>admin · kho · chinhanh · bientap</p>
        </div>
      </form>
    </div>
  );
}
