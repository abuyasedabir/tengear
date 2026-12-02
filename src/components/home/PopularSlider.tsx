"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProductArt } from "@/db/schema";
import { formatTaka } from "@/lib/bd";
import { useT } from "../LangProvider";
import { ProductTee } from "../Tee";

type Slide = { slug: string; name: string; price: number; image?: string; style: string; hex: string; art: ProductArt };

/** "All time popular": a centred card slider with dots, as in the demo. */
export function PopularSlider({ slides }: { slides: Slide[] }) {
  const tr = useT();
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAt((i) => (i + 1) % n), 3800);
    return () => clearInterval(t);
  }, [paused, n]);

  if (!n) return null;
  return (
    <section className="py-10 lg:py-16" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <h2 className="text-center"><span className="title-rule section-title">{tr("All time popular")}</span></h2>
      <div className="relative mt-8 h-[340px] overflow-hidden sm:h-[420px] lg:h-[520px]">
        {slides.map((s, i) => {
          let o = i - at;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          return (
            <Link
              key={s.slug}
              href={`/product/${s.slug}`}
              tabIndex={o === 0 ? 0 : -1}
              aria-hidden={o !== 0}
              className="group absolute top-0 h-full w-[60%] overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#9b98b5,#56536f)] shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-all duration-700 ease-[var(--ease-out-soft)] sm:w-[44%] lg:w-[30%]"
              style={{ left: "50%", transform: `translateX(calc(-50% + ${o * 110}%)) scale(${o === 0 ? 1 : 0.86})`, opacity: Math.abs(o) > 1 ? 0 : 1, zIndex: o === 0 ? 2 : 1 }}
            >
              {s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image} alt={s.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <ProductTee style={s.style} color={s.hex} art={s.art} className="h-full w-full p-4" title={s.name} />
              )}
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-14 text-white md:p-5 md:pt-16">
                <span className="min-w-0 truncate text-[17px] font-bold md:text-xl">{s.name}</span>
                <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[15px] font-bold text-ink md:text-base">{formatTaka(s.price)}</span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-5 flex justify-center gap-3">
        {slides.map((s, i) => (
          <button key={s.slug} onClick={() => setAt(i)} aria-label={tr("Show {name}", { name: s.name })} className={`h-3 rounded-full transition-all duration-300 ${i === at ? "w-8 bg-leaf" : "w-3 bg-[#c5c5c5] hover:bg-[#999]"}`} />
        ))}
      </div>
    </section>
  );
}
