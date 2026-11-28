import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { parseJSON, vnd } from "@/lib/format";
import DeviceArt from "@/components/DeviceArt";

export const metadata: Metadata = { title: "So sánh sản phẩm" };

type Spec = { group: string; items: { label: string; value: string }[] };

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ sp?: string }> }) {
  const { sp = "" } = await searchParams;
  const slugs = sp.split(",").filter(Boolean).slice(0, 3);
  const found = await prisma.product.findMany({ where: { slug: { in: slugs } }, include: { variants: { take: 1 }, brand: true } });
  const products = slugs.map((s) => found.find((p) => p.slug === s)).filter((p): p is (typeof found)[number] => !!p);

  if (products.length < 2) {
    return (
      <div className="container-page py-10">
        <div className="card p-10 text-center">
          <p className="text-gray-600">Hãy chọn ít nhất 2 sản phẩm cùng danh mục để so sánh.</p>
          <Link href="/danh-muc/dien-thoai" className="btn btn-primary mt-4">Chọn sản phẩm</Link>
        </div>
      </div>
    );
  }

  const specs = products.map((p) => parseJSON<Spec[]>(p.specs, []));
  // Gom tất cả dòng thông số theo nhóm
  const rows: { group: string; label: string; values: string[] }[] = [];
  specs[0].forEach((g, gi) => g.items.forEach((it, ii) => {
    rows.push({ group: g.group, label: it.label, values: specs.map((s) => s[gi]?.items[ii]?.value ?? "-") });
  }));

  return (
    <div className="container-page py-4 space-y-4">
      <h1 className="text-xl font-extrabold">So sánh {products.map((p) => p.name).join(" vs ")}</h1>
      <p className="text-sm text-gray-600">Những thông số <span className="bg-amber-100 px-1 rounded font-semibold">được tô đậm</span> là điểm khác biệt giữa các sản phẩm.</p>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr>
              <th className="p-3 w-48"></th>
              {products.map((p) => (
                <th key={p.id} className="p-3 align-top">
                  <Link href={`/san-pham/${p.slug}`} className="flex flex-col items-center gap-2 hover:text-brand-600">
                    <DeviceArt kind={p.kind} color={p.variants[0]?.colorHex} className="w-28 h-28" />
                    <span className="font-bold">{p.name}</span>
                    <span className="text-sale font-bold">{vnd(p.price)}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const diff = new Set(r.values).size > 1;
              const newGroup = i === 0 || rows[i - 1].group !== r.group;
              return [
                newGroup && (
                  <tr key={`g-${r.group}`}><td colSpan={products.length + 1} className="bg-gray-100 px-3 py-2 font-bold">{r.group}</td></tr>
                ),
                <tr key={`${r.group}-${r.label}`} className="border-b">
                  <td className="p-3 text-gray-600">{r.label}</td>
                  {r.values.map((v, j) => (
                    <td key={j} className={`p-3 text-center ${diff ? "bg-amber-50 font-semibold" : ""}`}>{v}</td>
                  ))}
                </tr>,
              ];
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
