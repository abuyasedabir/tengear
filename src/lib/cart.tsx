"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Layer } from "./design";
import type { ProductArt } from "@/db/schema";

export type CartItem = {
  key: string;
  kind: "product" | "custom";
  qty: number;
  name: string;
  productId?: number;
  slug?: string;
  style: string;
  color: string;
  colorLabel: string;
  colorHex: string;
  size: string;
  fit?: string;
  fabric?: string;
  /** Display price only. The server recalculates at checkout. */
  unitPrice: number;
  art?: ProductArt;
  image?: string;
  layers?: Layer[];
  previewFront?: string;
  previewBack?: string;
};

type Ctx = {
  ready: boolean;
  items: CartItem[];
  count: number;
  add: (item: CartItem) => void;
  replace: (key: string, item: CartItem) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  restore: (item: CartItem, index: number) => void;
  clear: () => void;
  wishlist: number[];
  toggleWish: (id: number) => void;
  lastAdded: CartItem | null;
  dismissAdded: () => void;
};

const CartContext = createContext<Ctx | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [lastAdded, setLastAdded] = useState<CartItem | null>(null);

  useEffect(() => {
    setItems(read("tg_cart", []));
    setWishlist(read("tg_wishlist", []));
    setReady(true);
    const sync = (e: StorageEvent) => {
      if (e.key === "tg_cart") setItems(read("tg_cart", []));
      if (e.key === "tg_wishlist") setWishlist(read("tg_wishlist", []));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("tg_cart", JSON.stringify(items));
      localStorage.setItem("tg_wishlist", JSON.stringify(wishlist));
    } catch {
      // Storage may be blocked; the cart still works until the page is closed.
    }
  }, [items, wishlist, ready]);

  const add = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find((i) => i.key === item.key);
      return existing
        ? current.map((i) => (i.key === item.key ? { ...i, qty: Math.min(200, i.qty + item.qty) } : i))
        : [...current, item];
    });
    setLastAdded(item);
  }, []);

  const replace = useCallback((key: string, item: CartItem) => {
    setItems((current) => current.map((i) => (i.key === key ? item : i)));
    setLastAdded(item);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((current) => current.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(200, qty)) } : i)));
  }, []);

  const remove = useCallback((key: string) => setItems((current) => current.filter((i) => i.key !== key)), []);
  /** Puts a removed item back where it was. */
  const restore = useCallback((item: CartItem, index: number) => {
    setItems((current) => (current.some((i) => i.key === item.key) ? current : [...current.slice(0, index), item, ...current.slice(index)]));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  const toggleWish = useCallback((id: number) => {
    setWishlist((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }, []);
  const dismissAdded = useCallback(() => setLastAdded(null), []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      items,
      count: items.reduce((sum, i) => sum + i.qty, 0),
      add,
      replace,
      setQty,
      remove,
      restore,
      clear,
      wishlist,
      toggleWish,
      lastAdded,
      dismissAdded,
    }),
    [ready, items, add, replace, setQty, remove, restore, clear, wishlist, toggleWish, lastAdded, dismissAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

/** The fields the server needs to price an item. */
export function toServerItem(i: CartItem) {
  return {
    key: i.key,
    kind: i.kind,
    qty: i.qty,
    productId: i.productId,
    style: i.style,
    color: i.color,
    size: i.size,
    fit: i.fit,
    fabric: i.fabric,
    layers: i.layers,
    previewFront: i.previewFront,
    previewBack: i.previewBack,
  };
}
