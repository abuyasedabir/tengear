"use client";

import { useEffect, useState } from "react";
import { toServerItem, type CartItem } from "./cart";
import type { PriceLine } from "./pricing";

export type Quote = {
  lines: { key: string; name: string; unitPrice: number; breakdown: PriceLine[] }[];
  problems: { key: string; message: string }[];
  subtotal: number;
  shipping: number | null;
  total: number;
  payments: { cod: boolean; bkash: boolean; nagad: boolean };
};

/** Fetches current prices from the server whenever the cart or district changes. */
export function useQuote(items: CartItem[], district?: string) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [failed, setFailed] = useState(false);
  const payload = JSON.stringify({ items: items.map(toServerItem), district: district || undefined });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("quote failed");
        setQuote(await res.json());
        setFailed(false);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, [payload]);

  return { quote, failed };
}
