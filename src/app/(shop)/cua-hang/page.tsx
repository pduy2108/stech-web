import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Icon from "@/components/Icon";

export const metadata: Metadata = { title: "Hệ thống cửa hàng STech" };

export default async function Stores() {
  const stores = await prisma.store.findMany({ where: { isWarehouse: false }, orderBy: [{ province: "asc" }, { name: "asc" }] });
  const byProvince = stores.reduce<Record<string, typeof stores>>((acc, s) => ((acc[s.province] ??= []).push(s), acc), {});
  return (
    <div className="container-page py-4 space-y-4">
      <h1 className="text-2xl font-extrabold">Hệ thống {stores.length} cửa hàng STech</h1>
      {Object.entries(byProvince).map(([p, list]) => (
        <section key={p} className="card p-5">
          <h2 className="font-bold text-lg mb-3">{p}</h2>
          <ul className="grid md:grid-cols-2 gap-3">
            {list.map((s) => (
              <li key={s.id} className="border rounded-xl p-3 text-sm flex gap-3">
                <Icon name="store" className="w-6 h-6 text-brand-600 shrink-0" />
                <span><b>{s.name}</b><br />{s.address}, {s.district}<br /><span className="text-gray-500">ĐT: {s.phone} · 8:00 - 22:00</span></span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
