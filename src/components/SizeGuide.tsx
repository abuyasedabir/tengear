"use client";

import { useRef } from "react";
import { IconClose, IconRuler } from "./icons";
import { useT } from "./LangProvider";
import { waDigits } from "@/lib/bd";

export type SizeRow = { key: string; label: string; value: string; priceDelta: number };

export function HowToMeasure() {
  const t = useT();
  return (
    <div className="grid items-center gap-5 sm:grid-cols-[150px_1fr]">
      <svg viewBox="0 0 160 170" className="mx-auto w-36 text-ink" aria-label={t("Where to measure a T-shirt")}>
        <path d="M52 12 22 28 8 62l26 12 8-14v98h76V60l8 14 26-12-14-34-30-16c-4 12-14 18-28 18S56 24 52 12Z" fill="var(--color-bone-2)" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M42 70h76" stroke="var(--color-signal-2)" strokeWidth="3" strokeDasharray="5 4" />
        <path d="M38 70l6-5v10zM122 70l-6-5v10z" fill="var(--color-signal-2)" />
        <path d="M134 22v134" stroke="var(--color-signal-2)" strokeWidth="3" strokeDasharray="5 4" />
        <path d="M134 18l-5 7h10zM134 160l-5-7h10z" fill="var(--color-signal-2)" />
        <text x="80" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">CHEST</text>
        <text x="148" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor" transform="rotate(90 148 92)">LENGTH</text>
      </svg>
      <ol className="space-y-2 text-sm leading-relaxed">
        <li><b>{t("Chest")}:</b> {t("lay a T-shirt that fits you well flat and measure across, from armpit to armpit. Double it for the chest size.")}</li>
        <li><b>{t("Length")}:</b> {t("measure from the highest point of the shoulder straight down to the hem.")}</li>
        <li><b>{t("Between two sizes?")}</b> {t("Choose the larger one for a relaxed look.")}</li>
      </ol>
    </div>
  );
}

/** Opens the size table in place, so shoppers don't lose their choices by leaving the page. */
export function SizeGuideButton({ sizes, whatsapp }: { sizes: SizeRow[]; whatsapp?: string }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const digits = whatsapp && waDigits(whatsapp);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4">
        <IconRuler className="h-4 w-4" /> {t("Size guide")}
      </button>
      <dialog
        ref={dialog}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="m-auto w-[min(640px,calc(100vw-24px))] max-h-[90vh] bg-bone p-0 text-ink backdrop:bg-ink/60"
      >
        <div className="p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 className="display text-3xl md:text-4xl">{t("Size guide")}</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={t("Close size guide")} className="-m-2 p-2"><IconClose className="h-6 w-6" /></button>
          </div>
          <table className="mt-5 w-full text-left">
            <thead>
              <tr className="spec border-b border-ink text-muted"><th className="py-2.5 pr-3 font-normal">{t("Size")}</th><th className="py-2.5 pr-3 font-normal">{t("Measurements")}</th><th className="py-2.5 text-right font-normal">{t("Extra")}</th></tr>
            </thead>
            <tbody>
              {sizes.map((s) => (
                <tr key={s.key} className="border-b border-ink/15">
                  <th className="py-2.5 pr-3 text-lg font-bold">{s.label}</th>
                  <td className="py-2.5 pr-3">{t(s.value)}</td>
                  <td className="py-2.5 text-right">{s.priceDelta > 0 ? `+৳${s.priceDelta}` : t("None")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6"><HowToMeasure /></div>
          {digits && (
            <p className="mt-6 bg-bone-2 p-3 text-sm">
              {t("Still not sure?")} <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener" className="font-semibold underline">{t("Ask us on WhatsApp")}</a> {t("and we'll help you choose.")}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
