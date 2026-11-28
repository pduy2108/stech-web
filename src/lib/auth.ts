import { cookies } from "next/headers";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { ROLE_ACCESS } from "./constants";

const SECRET = process.env.SESSION_SECRET ?? "stech-dev-secret";
export const ADMIN_COOKIE = "stech_admin";
export const CUSTOMER_COOKIE = "stech_customer";

function sign(payload: string) {
  return createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function makeToken(data: Record<string, unknown>, ttlHours = 12) {
  const payload = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + ttlHours * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readToken<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (data.exp < Date.now()) return null;
    return data as T;
  } catch {
    return null;
  }
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const test = scryptSync(pw, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(test), Buffer.from(hash));
}

export type StaffSession = { id: number; username: string; name: string; role: string };

export async function getStaff() {
  const c = await cookies();
  return readToken<StaffSession>(c.get(ADMIN_COOKIE)?.value);
}

export async function requireStaff(section?: string) {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  if (section && !ROLE_ACCESS[s.role]?.includes(section)) redirect("/admin?denied=1");
  return s;
}

export async function getCustomerPhone() {
  const c = await cookies();
  return readToken<{ phone: string }>(c.get(CUSTOMER_COOKIE)?.value)?.phone ?? null;
}
