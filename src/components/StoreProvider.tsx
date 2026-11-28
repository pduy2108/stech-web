"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type CartItem = {
  variantId: number;
  slug: string;
  name: string;
  version: string;
  color: string;
  colorHex: string;
  kind: string;
  price: number;
  originalPrice: number;
  qty: number;
};

export type CompareItem = { slug: string; name: string; kind: string; colorHex: string; categorySlug: string };

type Ctx = {
  cart: CartItem[];
  count: number;
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clearCart: () => void;
  compare: CompareItem[];
  toggleCompare: (item: CompareItem) => string | null;
  clearCompare: () => void;
  ready: boolean;
};

const StoreCtx = createContext<Ctx | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* bỏ qua khi trình duyệt chặn storage */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [compare, setCompare] = useState<CompareItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(load("stech_cart", []));
    setCompare(load("stech_compare", []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) save("stech_cart", cart); }, [cart, ready]);
  useEffect(() => { if (ready) save("stech_compare", compare); }, [compare, ready]);

  const addToCart = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setCart((c) => {
      const found = c.find((x) => x.variantId === item.variantId);
      if (found) return c.map((x) => (x.variantId === item.variantId ? { ...x, qty: Math.min(5, x.qty + qty) } : x));
      return [...c, { ...item, qty }];
    });
  }, []);

  const setQty = useCallback((variantId: number, qty: number) => {
    setCart((c) => c.map((x) => (x.variantId === variantId ? { ...x, qty: Math.max(1, Math.min(5, qty)) } : x)));
  }, []);

  const remove = useCallback((variantId: number) => setCart((c) => c.filter((x) => x.variantId !== variantId)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = (item: CompareItem) => {
    if (compare.some((x) => x.slug === item.slug)) {
      setCompare(compare.filter((x) => x.slug !== item.slug));
      return null;
    }
    if (compare.length && compare[0].categorySlug !== item.categorySlug) return "Chỉ so sánh được sản phẩm cùng danh mục";
    if (compare.length >= 3) return "Chỉ so sánh tối đa 3 sản phẩm";
    setCompare([...compare, item]);
    return null;
  };

  return (
    <StoreCtx.Provider
      value={{
        cart, count: cart.reduce((s, x) => s + x.qty, 0), addToCart, setQty, remove, clearCart,
        compare, toggleCompare, clearCompare: () => setCompare([]), ready,
      }}
    >
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore phải dùng trong StoreProvider");
  return ctx;
}
