"use client";

import Link from "next/link";
import Icon from "../Icon";
import { useStore } from "../StoreProvider";

export default function CartButton() {
  const { count } = useStore();
  return (
    <Link href="/gio-hang" className="relative flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2">
      <Icon name="cart" className="w-6 h-6" />
      <span className="hidden md:block text-sm font-semibold">Giỏ hàng</span>
      {count > 0 && (
        <span className="absolute -top-1 left-6 min-w-5 h-5 px-1 rounded-full bg-accent-500 text-gray-900 text-xs font-bold flex items-center justify-center">
          {count}
        </span>
      )}
    </Link>
  );
}
