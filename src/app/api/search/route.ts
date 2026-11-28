import { NextResponse } from "next/server";
import { getSearchIndex, matchQuery } from "@/lib/search";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const rows = matchQuery(await getSearchIndex(), q).slice(0, 6);
  return NextResponse.json(rows.map((r) => ({ slug: r.slug, name: r.name, price: r.price, originalPrice: r.originalPrice, kind: r.kind, colorHex: r.colorHex })));
}
