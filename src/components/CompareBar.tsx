"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";
import DeviceArt from "./DeviceArt";
import Icon from "./Icon";

export default function CompareBar() {
  const { compare, toggleCompare, clearCompare } = useStore();
  const path = usePathname();
  if (!compare.length || path.startsWith("/so-sanh") || path.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="container-page flex items-center gap-3 py-3">
        <div className="flex gap-2 flex-1 overflow-x-auto">
          {[0, 1, 2].map((i) => {
            const it = compare[i];
            return it ? (
              <div key={it.slug} className="relative flex items-center gap-2 border rounded-xl px-2 py-1 min-w-[160px] max-w-[220px]">
                <DeviceArt kind={it.kind} color={it.colorHex} className="w-10 h-10 shrink-0" />
                <span className="text-xs font-medium line-clamp-2">{it.name}</span>
                <button onClick={() => toggleCompare(it)} className="absolute -top-2 -right-2 bg-gray-200 rounded-full p-0.5" aria-label="Bỏ so sánh">
                  <Icon name="x" className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div key={i} className="hidden sm:flex items-center justify-center border border-dashed rounded-xl min-w-[160px] text-xs text-gray-400">
                Thêm sản phẩm
              </div>
            );
          })}
        </div>
        <button onClick={clearCompare} className="text-sm text-gray-500 hover:text-gray-800 shrink-0">Xóa</button>
        <Link
          href={`/so-sanh?sp=${compare.map((c) => c.slug).join(",")}`}
          className={`btn btn-primary shrink-0 ${compare.length < 2 ? "pointer-events-none opacity-50" : ""}`}
        >
          So sánh ({compare.length})
        </Link>
      </div>
    </div>
  );
}
