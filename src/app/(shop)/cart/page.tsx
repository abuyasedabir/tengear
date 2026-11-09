"use client";

import Link from "next/link";
import { CartThumb } from "@/components/CartThumb";
import { IconArrow, IconTrash } from "@/components/icons";
import { useT } from "@/components/LangProvider";
import { formatTaka } from "@/lib/bd";
import { useCart } from "@/lib/cart";
import { useQuote } from "@/lib/use-quote";

export default function CartPage() {
  const t = useT();
  const { items, ready, setQty, remove } = useCart();
  const { quote, failed } = useQuote(items);

  if (!ready) return <div className="wrap min-h-[60vh] py-10" />;

  if (items.length === 0) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-start justify-center py-16">
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Your cart is empty")}</h1>
        <p className="mt-4 text-muted">{t("Nothing here yet. Find a shirt you like, or make your own.")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/shop" className="btn btn-ink">{t("Shop shirts")}</Link>
          <Link href="/studio" className="btn btn-line">{t("Design your own")}</Link>
        </div>
      </div>
    );
  }

  const hasProblems = (quote?.problems.length ?? 0) > 0;

  return (
    <div className="wrap py-8 md:py-12">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Your cart")}</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-ink/15 border-y border-ink/15">
          {items.map((item) => {
            const line = quote?.lines.find((l) => l.key === item.key);
            const problem = quote?.problems.find((p) => p.key === item.key);
            const unit = line?.unitPrice ?? item.unitPrice;
            return (
              <li key={item.key} className="flex gap-4 py-4">
                <div className="h-32 w-28 shrink-0 bg-bone-2 p-1.5 sm:h-40 sm:w-32"><CartThumb item={item} /></div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-bold leading-snug">
                        {item.slug ? <Link href={`/product/${item.slug}`} className="hover:underline">{item.name}</Link> : item.name}
                      </h2>
                      <p className="mt-1 text-sm text-muted">{t(item.colorLabel)} · {t("Size")} {item.size}</p>
                      {item.kind === "custom" && (
                        <Link href={`/studio?edit=${encodeURIComponent(item.key)}`} className="mt-1 inline-block text-sm font-semibold underline underline-offset-4">{t("Edit design")}</Link>
                      )}
                    </div>
                    <p className="shrink-0 font-bold">{formatTaka(unit * item.qty)}</p>
                  </div>
                  {problem && <p role="alert" className="mt-2 text-sm font-semibold text-signal-2">{problem.message}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex h-10 items-center border border-ink/25">
                      <button aria-label={t("Decrease quantity")} onClick={() => setQty(item.key, item.qty - 1)} className="h-full w-9">−</button>
                      <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                      <button aria-label={t("Increase quantity")} onClick={() => setQty(item.key, item.qty + 1)} className="h-full w-9">+</button>
                    </div>
                    <button onClick={() => remove(item.key)} className="flex h-10 items-center gap-1.5 px-1 text-sm text-muted hover:text-signal-2">
                      <IconTrash className="h-4 w-4" /> {t("Remove")}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="self-start bg-bone-2 p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold">{t("Order summary")}</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>{t("Subtotal")}</dt><dd className="font-semibold">{quote ? formatTaka(quote.subtotal) : "…"}</dd></div>
            <div className="flex justify-between text-muted"><dt>{t("Delivery")}</dt><dd>{t("Calculated at checkout")}</dd></div>
          </dl>
          {failed && <p role="alert" className="mt-3 text-sm text-signal-2">{t("We couldn't refresh prices. Please check your connection.")}</p>}
          {hasProblems ? (
            <p className="mt-5 text-sm font-semibold text-signal-2">{t("Please remove the unavailable items to continue.")}</p>
          ) : (
            <Link href="/checkout" className="btn btn-signal mt-5 w-full">{t("Checkout")} <IconArrow /></Link>
          )}
          <Link href="/shop" className="mt-3 block text-center text-sm underline underline-offset-4">{t("Keep shopping")}</Link>
        </aside>
      </div>
    </div>
  );
}
