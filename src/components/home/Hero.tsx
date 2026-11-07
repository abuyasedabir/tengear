"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatTaka } from "@/lib/bd";
import { contrastColor } from "@/lib/design";
import { Tee, graphicUrl } from "../Tee";
import { IconArrow } from "../icons";
import type { ColorSwatch } from "@/lib/store";
import type { StoreSettings } from "@/lib/settings-defaults";

export type HeroLook = { graphicId: number; hex: string; name: string };
export type HeroSpotlight = { name: string; price: number; slug: string; image: string };

const STATS = [
  ["64", "districts delivered"],
  ["COD", "pay when it arrives"],
  ["S–3XL", "sizes for everyone"],
];

export function Hero({ hero, swatches, looks, spotlight }: {
  hero: StoreSettings["hero"];
  swatches: ColorSwatch[];
  looks: HeroLook[];
  spotlight?: HeroSpotlight;
}) {
  const [look, setLook] = useState(0);
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  const words = hero.headline.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const current = looks[look] ?? looks[0];
  const color = pickedColor ?? current?.hex ?? "#17191A";

  // Cycle through designs so the shirt itself shows what's possible. Stops once the visitor takes over.
  useEffect(() => {
    if (paused || looks.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setLook((i) => (i + 1) % looks.length), 3400);
    return () => clearInterval(timer);
  }, [paused, looks.length]);

  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
    stage.current.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
  }

  return (
    <section className="relative -mt-16 overflow-hidden bg-ink text-bone lg:-mt-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_72%_50%,rgba(244,42,65,0.22),transparent_70%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/30 to-transparent" />

      <div className="wrap relative grid min-h-[max(calc(100svh-40px),700px)] items-center gap-x-10 gap-y-6 pb-14 pt-24 lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[auto_auto] lg:content-center lg:pb-16 lg:pt-32">
        {/* Words: headline first, so phones see the shirt right after it */}
        <div className="relative z-10 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="rise inline-flex items-center gap-2.5 rounded-full border border-bone/20 bg-bone/5 px-4 py-2 text-sm font-semibold">
            <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal" /></span>
            {hero.eyebrow}
          </p>
          <h1 className="display rise mt-6 text-[clamp(4.25rem,9.5vw,10.5rem)] leading-[0.84]" style={{ animationDelay: "0.08s" }}>
            {words.join(" ")}{" "}
            <span className="relative inline-block text-signal">
              {last}
              <svg aria-hidden="true" viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-[0.06em] left-0 h-[0.12em] w-full text-signal/70"><path d="M2 14C60 4 120 4 180 9s90 6 116-2" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></svg>
            </span>
          </h1>
        </div>

        {/* The shirt, changing design on its own */}
        <div
          ref={stage}
          onPointerMove={onMove}
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => !pickedColor && setPaused(false)}
          className="relative mx-auto aspect-square w-full max-w-[440px] sm:max-w-[560px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[680px]"
          style={{ "--px": 0, "--py": 0 } as React.CSSProperties}
        >
          <div className="sun-in absolute inset-[9%] rounded-full bg-flag-red" style={{ transform: "translate(calc(var(--px) * -26px), calc(var(--py) * -26px))", transition: "transform .5s var(--ease-out-soft)" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/badge-light.svg" alt="" className="absolute right-[2%] top-[2%] w-[22%] animate-[spin_28s_linear_infinite] opacity-90" />
          <div className="absolute inset-[2%]" style={{ transform: "translate(calc(var(--px) * 18px), calc(var(--py) * 12px))", transition: "transform .5s var(--ease-out-soft)" }}>
            <div className="tee-float h-full w-full">
              <Tee style="classic" color={color} detail className="h-full w-full drop-shadow-2xl" title={current ? `TenGear T-shirt with the ${current.name} design` : "TenGear T-shirt"}>
                {current && (
                  <image key={`${current.graphicId}-${color}`} href={graphicUrl(current.graphicId, contrastColor(color))} x={192} y={150} width={216} height={270} preserveAspectRatio="xMidYMid meet" className="hero-print" />
                )}
              </Tee>
            </div>
          </div>

          {/* Try a colour */}
          <div className="absolute bottom-[3%] left-0 rounded-xl bg-bone p-2.5 text-ink shadow-2xl sm:bottom-[4%] sm:rounded-2xl sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted sm:text-xs">Live preview · try a colour</p>
            <div className="mt-2 flex gap-1.5" role="group" aria-label="Preview shirt colour">
              {swatches.map((c) => (
                <button
                  key={c.key}
                  onClick={() => { setPickedColor(c.hex); setPaused(true); }}
                  aria-label={c.label}
                  aria-pressed={color === c.hex}
                  className={`h-7 w-7 rounded-full border border-ink/20 transition-transform hover:scale-110 sm:h-9 sm:w-9 ${color === c.hex ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Design indicator */}
          {looks.length > 1 && (
            <div className="absolute bottom-[4%] right-0 hidden items-center gap-2 rounded-full bg-ink-2/90 px-3 py-2 backdrop-blur sm:flex">
              {looks.map((l, i) => (
                <button key={l.graphicId} onClick={() => { setLook(i); setPaused(true); }} aria-label={`Show the ${l.name} design`} className={`h-2.5 rounded-full transition-all ${i === look ? "w-7 bg-signal" : "w-2.5 bg-bone/40 hover:bg-bone/70"}`} />
              ))}
            </div>
          )}

          {/* A real product, photographed */}
          {spotlight && (
            <Link href={`/product/${spotlight.slug}`} className="group absolute left-0 top-[4%] flex max-w-[190px] items-center gap-2.5 rounded-xl border border-bone/15 bg-ink-2/90 p-2 pr-3 backdrop-blur transition-colors hover:border-signal sm:top-[6%] sm:max-w-[240px] sm:gap-3 sm:rounded-2xl sm:p-2.5 sm:pr-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={spotlight.image} alt="" className="h-12 w-10 shrink-0 rounded-md object-cover sm:h-16 sm:w-14 sm:rounded-lg" />
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-signal">New drop</span>
                <span className="block truncate text-sm font-semibold">{spotlight.name}</span>
                <span className="flex items-center gap-1 text-sm text-bone/70">{formatTaka(spotlight.price)} <IconArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
              </span>
            </Link>
          )}
        </div>
        <div className="relative z-10 lg:col-start-1 lg:row-start-2 lg:self-start">
          <p className="rise mt-1 max-w-xl text-lg leading-relaxed text-bone/80 lg:text-xl" style={{ animationDelay: "0.16s" }}>{hero.subhead}</p>

          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.24s" }}>
            <Link href="/studio" className="btn btn-signal !min-h-14 whitespace-nowrap !px-8 text-lg">{hero.ctaPrimary} <IconArrow className="arrow h-5 w-5" /></Link>
            <Link href="/shop" className="btn btn-line-light !min-h-14 whitespace-nowrap !px-8 text-lg">{hero.ctaSecondary}</Link>
          </div>

          <dl className="rise mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-bone/15 pt-6" style={{ animationDelay: "0.32s" }}>
            {STATS.map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="display text-[clamp(2rem,3vw,2.75rem)] text-bone">{value}</dd>
                <dd className="mt-1 text-sm text-bone/60">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

      </div>
    </section>
  );
}
