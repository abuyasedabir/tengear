"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { formatTaka } from "@/lib/bd";
import { IconCheck, IconClose } from "./icons";
import { useT } from "./LangProvider";

export function AddedToast() {
  const t = useT();
  const { lastAdded, dismissAdded } = useCart();

  useEffect(() => {
    if (!lastAdded) return;
    const timer = setTimeout(dismissAdded, 6000);
    return () => clearTimeout(timer);
  }, [lastAdded, dismissAdded]);

  if (!lastAdded) return null;

  return (
    <div role="status" className="rise fixed bottom-[calc(92px+env(safe-area-inset-bottom))] left-4 right-4 z-[70] lg:bottom-4 rounded-2xl border border-ink/10 bg-bone p-4 shadow-2xl sm:left-auto sm:w-96">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bottle text-white"><IconCheck className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-bold">{t("Added to your cart")}</p>
          <p className="truncate text-sm text-muted">
            {lastAdded.name} · {t(lastAdded.colorLabel)} · {lastAdded.size} · {formatTaka(lastAdded.unitPrice)}
          </p>
        </div>
        <button onClick={dismissAdded} aria-label={t("Dismiss")} className="-m-1 p-1"><IconClose className="h-5 w-5" /></button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={dismissAdded} className="btn btn-line !min-h-10 !py-2 text-sm">{t("Keep shopping")}</button>
        <Link href="/cart" onClick={dismissAdded} className="btn btn-ink !min-h-10 !py-2 text-sm">{t("View cart")}</Link>
      </div>
    </div>
  );
}
