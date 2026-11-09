"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { contrastColor } from "@/lib/design";
import { useT } from "../LangProvider";
import { Tee, graphicUrl } from "../Tee";

type Swatch = { key: string; label: string; hex: string };
type Design = { id: number; name: string; category: string };

/** The home page's quick designer: colour, cut, side and a design, then on to the studio to finish. */
export function QuickDesigner({ swatches, designs }: { swatches: Swatch[]; designs: Design[] }) {
  const t = useT();
  const cats = useMemo(() => Array.from(new Set(designs.map((d) => d.category))), [designs]);
  const [color, setColor] = useState(swatches[0]);
  const [style, setStyle] = useState<"oversized" | "classic">("oversized");
  const [side, setSide] = useState<"front" | "back">("front");
  const [cat, setCat] = useState(cats[0] ?? "");
  const [idx, setIdx] = useState(0);
  const inCat = designs.filter((d) => d.category === cat);
  const n = Math.max(1, inCat.length);
  const design = inCat[idx % n];
  const ink = contrastColor(color?.hex ?? "#111111");

  const pill = (on: boolean) =>
    `whitespace-nowrap rounded-full font-semibold transition-all ${on ? "bg-leaf px-4 py-2 text-[15px] text-white shadow-[0_4px_8px_rgba(0,0,0,0.3)] lg:px-6 lg:text-lg" : "bg-signal px-3.5 py-1.5 text-[13px] text-[#1d3d1f] lg:px-5 lg:text-base"}`;
  const step = (d: number) => setIdx((i) => (i + d + n) % n);
  const href = `/studio?style=${style}&color=${color?.key ?? ""}&side=${side}${design ? `&graphic=${design.id}` : ""}`;

  return (
    <section className="relative overflow-hidden pb-6 pt-8 lg:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(50%_55%_at_50%_38%,var(--color-pale),transparent_75%)] lg:h-[680px]" />
      <h1 className="sr-only">{t("Design your own T-shirt with TenGear")}</h1>
      <div className="relative mx-auto grid max-w-4xl grid-cols-[48px_1fr_128px] items-center gap-1 px-3 sm:grid-cols-[64px_1fr_170px] lg:grid-cols-[90px_1fr_220px] lg:gap-8">
        <div className="flex flex-col items-center gap-3 lg:gap-4" role="group" aria-label={t("Shirt colour")}>
          {swatches.map((c) => (
            <button
              key={c.key}
              aria-label={t(c.label)}
              aria-pressed={color?.key === c.key}
              onClick={() => setColor(c)}
              className={`rounded-lg border-2 transition-all duration-300 hover:scale-110 ${color?.key === c.key ? "h-11 w-11 border-[#222] shadow-[3px_4px_10px_rgba(0,0,0,0.4)] ring-2 ring-signal ring-offset-2 lg:h-14 lg:w-14" : "h-8 w-8 border-[#222]/70 lg:h-10 lg:w-10"}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>

        <Link href={href} aria-label={t("Open this shirt in the design studio")} className="group relative mx-auto block w-full max-w-[440px] cursor-pointer">
          <div className="tee-float transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
          <Tee style={style} side={side} color={color?.hex ?? "#111111"} detail className="w-full" title={`${color?.label} ${style === "oversized" ? "drop shoulder" : "half sleeve"} T-shirt${design ? ` with the ${design.name} design` : ""}`}>
            {design && (
              <image
                key={`${design.id}-${ink}-${side}`}
                href={graphicUrl(design.id, ink)}
                x={side === "front" ? 200 : 190}
                y={side === "front" ? 165 : 145}
                width={side === "front" ? 200 : 220}
                height={side === "front" ? 250 : 275}
                preserveAspectRatio="xMidYMid meet"
                className="hero-print"
              />
            )}
          </Tee>
          </div>
          <div className="mx-auto -mt-1 h-4 w-3/4 rounded-[50%] bg-black/40 blur-md" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-[14%] left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-bold text-leaf shadow-[0_8px_24px_rgb(0_0_0/0.18)] ring-1 ring-leaf/15 transition-all duration-300 lg:bottom-[16%] lg:translate-y-2 lg:px-5 lg:py-2.5 lg:text-[15px] lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
            {t("Tap to design this shirt")}
          </span>
        </Link>

        <div className="flex flex-col items-center gap-3">
          <button onClick={() => setStyle("oversized")} aria-pressed={style === "oversized"} className={pill(style === "oversized")}>{t("Drop Shoulder")}</button>
          <button onClick={() => setStyle("classic")} aria-pressed={style === "classic"} className={pill(style === "classic")}>{t("Half Sleeve")}</button>
          <span className="h-5 lg:h-10" />
          <button onClick={() => setSide("front")} aria-pressed={side === "front"} className={pill(side === "front")}>{t("Front view")}</button>
          <button onClick={() => setSide("back")} aria-pressed={side === "back"} className={pill(side === "back")}>{t("Back view")}</button>
        </div>
      </div>

      <p className="relative mt-8 text-center"><span className="title-rule text-[16px] font-semibold lg:text-xl">{t("Choose Your Design")}</span></p>
      <div className="no-scrollbar fade-x relative mx-auto mt-4 flex max-w-4xl gap-2 overflow-x-auto px-4 pb-2 lg:justify-center">
        {cats.map((c) => (
          <button key={c} onClick={() => { setCat(c); setIdx(0); }} aria-pressed={cat === c} className={`shrink-0 rounded-xl px-5 py-2.5 text-[14px] font-semibold transition-all duration-300 ${cat === c ? "bg-leaf text-white shadow-[0_4px_12px_rgb(47_101_52/0.35)]" : "bg-signal hover:bg-signal-hover"}`}>
            {t(c)}
          </button>
        ))}
      </div>

      <div className="relative mt-3 flex h-52 items-center justify-center gap-4 overflow-hidden bg-[linear-gradient(90deg,#e6e6e6,#101310_28%,#101310_72%,#e6e6e6)] shadow-[inset_0_10px_24px_rgb(0_0_0/0.35),inset_0_-10px_24px_rgb(0_0_0/0.35)] lg:h-72">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/25 blur-3xl lg:h-56 lg:w-56" />
        <button onClick={() => step(-1)} aria-label={t("Previous design")} className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white backdrop-blur transition-colors hover:bg-white/25 lg:left-[12%]">←</button>
        {[-1, 0, 1].map((o) => {
          const d = inCat[(idx + o + n * 2) % n];
          return d ? (
            <button key={`${o}-${d.id}`} onClick={() => o && step(o)} aria-label={o ? t("Show {name}", { name: d.name }) : d.name} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={graphicUrl(d.id, "#ffffff")} alt="" className={`relative object-contain transition-all duration-500 ${o === 0 ? "h-32 w-32 drop-shadow-[0_0_18px_rgb(91_200_245/0.45)] lg:h-48 lg:w-48" : "h-20 w-20 opacity-40 hover:opacity-70 lg:h-28 lg:w-28"}`} />
            </button>
          ) : null;
        })}
        <button onClick={() => step(1)} aria-label={t("Next design")} className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl text-white backdrop-blur transition-colors hover:bg-white/25 lg:right-[12%]">→</button>
      </div>

      <div className="pt-8 text-center">
        <Link href={href} className="btn btn-sky glow !rounded-2xl !px-14 !py-2.5 text-[26px] !font-bold">{t("Confirm")}</Link>
        <p className="mt-3 text-sm text-muted">{t("Next, add your name or text, choose a size and order.")}</p>
      </div>
    </section>
  );
}
