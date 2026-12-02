"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartThumb } from "@/components/CartThumb";
import { IconArrow, IconBag, IconCash, IconSwap, IconTrash, IconTruck } from "@/components/icons";
import { useT } from "@/components/LangProvider";
import { formatTaka } from "@/lib/bd";
import { useCart, type CartItem } from "@/lib/cart";
import { useQuote } from "@/lib/use-quote";

export function CartView({ freeAbove }: { freeAbove: number }) {
  const t = useT();
  const { items, ready, count, setQty, remove, restore } = useCart();
  const [removed, setRemoved] = useState<{ item: CartItem; index: number } | null>(null);
  const { quote, failed } = useQuote(items);

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 8000);
    return () => clearTimeout(timer);
  }, [removed]);

  const undoBar = removed && (
    <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-pale px-4 py-2.5 text-[15px]">
      <span className="min-w-0 truncate">{t("{name} removed", { name: removed.item.name })}</span>
      <button onClick={() => { restore(removed.item, removed.index); setRemoved(null); }} className="min-h-10 shrink-0 px-2 font-bold text-leaf underline underline-offset-4">{t("Undo")}</button>
    </div>
  );

  if (!ready) return <div className="wrap min-h-[60vh] py-10" />;

  if (items.length === 0) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        {undoBar}
        <span className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-pale text-leaf"><IconBag className="h-11 w-11" /></span>
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Your cart is empty")}</h1>
        <p className="mt-4 text-muted">{t("Nothing here yet. Find a shirt you like, or make your own.")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/shop" className="btn btn-ink">{t("Shop shirts")}</Link>
          <Link href="/studio" className="btn btn-line">{t("Design your own")}</Link>
        </div>
      </div>
    );
  }

  const subtotal = quote?.subtotal ?? 0;
  const left = Math.max(0, freeAbove - subtotal);
  const hasProblems = (quote?.problems.length ?? 0) > 0;

  return (
    <div className="wrap py-8 md:py-12">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Your cart")} <span className="align-middle text-lg font-semibold tracking-normal text-muted">({count === 1 ? t("1 item") : t("{n} items", { n: count })})</span></h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
        <div>
        {undoBar}
        <ul className="space-y-3">
          {items.map((item, index) => {
            const line = quote?.lines.find((l) => l.key === item.key);
            const problem = quote?.problems.find((p) => p.key === item.key);
            const unit = line?.unitPrice ?? item.unitPrice;
            return (
              <li key={item.key} className="flex gap-4 rounded-2xl bg-white p-3 shadow-[var(--shadow-soft)] ring-1 ring-ink/5 md:p-4">
                <div className="h-32 w-28 shrink-0 overflow-hidden rounded-xl bg-bone-2 p-1.5 sm:h-40 sm:w-32"><CartThumb item={item} /></div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-[17px] font-bold leading-snug">
                        {item.slug ? <Link href={`/product/${item.slug}`} className="link-u hover:text-leaf">{item.name}</Link> : item.name}
                      </h2>
                      <p className="mt-1 text-sm text-muted">{t(item.colorLabel)} · {t("Size")} {item.size}</p>
                      {item.kind === "custom" && (
                        <Link href={`/studio?edit=${encodeURIComponent(item.key)}`} className="mt-1 inline-block text-sm font-semibold underline underline-offset-4">{t("Edit design")}</Link>
                      )}
                    </div>
                    <p className="shrink-0 text-right text-[17px] font-bold">{formatTaka(unit * item.qty)}{item.qty > 1 && <span className="block text-[13px] font-normal text-muted">{formatTaka(unit)} × {item.qty}</span>}</p>
                  </div>
                  {problem && <p role="alert" className="mt-2 text-sm font-semibold text-signal-2">{problem.message}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex h-11 items-center rounded-lg border border-ink/25">
                      <button aria-label={t("Decrease quantity")} disabled={item.qty <= 1} onClick={() => setQty(item.key, item.qty - 1)} className="h-full w-11 disabled:opacity-30">−</button>
                      <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                      <button aria-label={t("Increase quantity")} onClick={() => setQty(item.key, item.qty + 1)} className="h-full w-11">+</button>
                    </div>
                    <button onClick={() => { remove(item.key); setRemoved({ item, index }); }} className="flex h-11 min-w-11 items-center justify-center gap-1.5 px-1 text-sm text-muted hover:text-signal-2">
                      <IconTrash className="h-5 w-5 sm:h-4 sm:w-4" /> <span className="sr-only sm:not-sr-only">{t("Remove")}</span>
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        </div>

        <aside className="self-start rounded-3xl bg-bone-2 p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold">{t("Order summary")}</h2>
          {freeAbove > 0 && quote && (
            <div className="mt-4 rounded-xl bg-white p-3">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-leaf"><IconTruck className="h-5 w-5 shrink-0" />{left > 0 ? t("Add {amount} more for free delivery", { amount: formatTaka(left) }) : t("You get free delivery")}</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-pale"><div className="h-full rounded-full bg-leaf transition-[width] duration-500" style={{ width: `${Math.min(100, (subtotal / freeAbove) * 100)}%` }} /></div>
            </div>
          )}
          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between"><dt>{t("Subtotal")}</dt><dd className="font-semibold">{quote ? formatTaka(quote.subtotal) : "…"}</dd></div>
            <div className="flex justify-between text-muted"><dt>{t("Delivery")}</dt><dd>{t("Calculated at checkout")}</dd></div>
          </dl>
          {failed && <p role="alert" className="mt-3 text-sm text-signal-2">{t("We couldn't refresh prices. Please check your connection.")}</p>}
          {hasProblems ? (
            <p className="mt-5 text-sm font-semibold text-signal-2">{t("Please remove the unavailable items to continue.")}</p>
          ) : (
            <Link href="/checkout" className="btn btn-sky mt-5 w-full max-lg:!hidden">{t("Checkout")} <IconArrow /></Link>
          )}
          <Link href="/shop" className="mt-3 block text-center text-sm underline underline-offset-4">{t("Keep shopping")}</Link>
          <ul className="mt-5 space-y-2.5 border-t border-ink/10 pt-5 text-[14px] text-muted">
            <li className="flex items-center gap-2.5"><IconCash className="h-5 w-5 shrink-0 text-leaf" />{t("Pay when your shirt arrives.")}</li>
            <li className="flex items-center gap-2.5"><IconSwap className="h-5 w-5 shrink-0 text-leaf" />{t("Damaged, misprinted or wrong size? We replace it.")}</li>
          </ul>
        </aside>
      </div>

      {!hasProblems && (
        <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 -mx-4 mt-6 flex items-center gap-4 border-t border-ink/10 bg-white px-4 pb-7 pt-3 shadow-[0_-6px_18px_rgb(16_40_20/0.12)] md:-mx-8 md:px-8 lg:hidden">
          <p className="shrink-0 text-[13px] text-muted">{t("Subtotal")}<b className="block text-lg leading-tight text-ink">{quote ? formatTaka(quote.subtotal) : "…"}</b></p>
          <Link href="/checkout" className="btn btn-sky flex-1">{t("Checkout")} <IconArrow /></Link>
        </div>
      )}
    </div>
  );
}
