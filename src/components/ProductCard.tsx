"use client";

import Link from "next/link";
import { useT } from "./LangProvider";
import { formatTaka } from "@/lib/bd";
import { IconArrow } from "./icons";
import type { ProductView } from "@/lib/store";
import { ProductTee } from "./Tee";
import { WishButton } from "./WishButton";

export function ProductCard({ product: p, priority }: { product: ProductView; priority?: boolean }) {
  const t = useT();
  const hasPhoto = p.images.length > 0;
  const onSale = p.compareAt != null && p.compareAt > p.price;
  return (
    <article className="card group relative">
      <div className="card-media">
        <Link href={`/product/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          {hasPhoto ? (
            <>
              <div className="view view-front photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.images[0]} alt={p.name} loading={priority ? "eager" : "lazy"} />
              </div>
              {p.images[1] && (
                <div className="view view-back photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[1]} alt="" loading="lazy" />
                </div>
              )}
            </>
          ) : (
            <>
              <div className="view view-front"><ProductTee style={p.style} color={p.hex} art={p.art} title={p.name} /></div>
              <div className="view view-back"><ProductTee style={p.style} side="back" color={p.hex} art={p.art} title={t("{name}, back", { name: p.name })} /></div>
            </>
          )}
        </Link>
        <span className="card-cta" aria-hidden="true">{t("View details")} <IconArrow className="h-3.5 w-3.5" /></span>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.isNew && <span className="rounded-full bg-leaf px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">{t("New")}</span>}
          {onSale && <span className="rounded-full bg-[#e3262c] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">{t("Save {amount}", { amount: formatTaka(p.compareAt! - p.price) })}</span>}
        </div>
        <WishButton id={p.id} name={p.name} className="absolute right-2.5 top-2.5 rounded-full bg-white/90 shadow-sm backdrop-blur" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate text-[16px] font-semibold leading-snug md:text-[18px]">
            <Link href={`/product/${p.slug}`} className="link-u hover:text-leaf">{p.name}</Link>
          </h3>
          <div className="card-dots mt-2 flex items-center gap-1.5" aria-label={t("{n} colours", { n: p.swatches.length })}>
            {p.swatches.slice(0, 5).map((c) => (
              <span key={c.key} title={t(c.label)} className="h-3.5 w-3.5 rounded-full border border-ink/25" style={{ background: c.hex }} />
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right text-[16px] font-bold md:text-[18px]">
          <span className={onSale ? "text-[#c62828]" : "text-leaf"}>{formatTaka(p.price)}</span>
          {onSale && <s className="block text-[13px] font-normal text-muted">{formatTaka(p.compareAt!)}</s>}
        </div>
      </div>
    </article>
  );
}
