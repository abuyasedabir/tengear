"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { contrastColor } from "@/lib/design";
import { Tee, graphicUrl } from "../Tee";

type Swatch = { key: string; label: string; hex: string };
type Design = { id: number; name: string; category: string };

/** The home page's quick designer: colour, cut, side and a design, then on to the studio to finish. */
export function QuickDesigner({ swatches, designs }: { swatches: Swatch[]; designs: Design[] }) {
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
    <section className="pb-6 pt-8 lg:pt-14">
      <h1 className="sr-only">Design your own T-shirt with TenGear</h1>
      <div className="mx-auto grid max-w-4xl grid-cols-[48px_1fr_128px] items-center gap-1 px-3 sm:grid-cols-[64px_1fr_170px] lg:grid-cols-[90px_1fr_220px] lg:gap-8">
        <div className="flex flex-col items-center gap-3 lg:gap-4" role="group" aria-label="Shirt colour">
          {swatches.map((c) => (
            <button
              key={c.key}
              aria-label={c.label}
              aria-pressed={color?.key === c.key}
              onClick={() => setColor(c)}
              className={`rounded-md border-2 border-[#222] transition-all ${color?.key === c.key ? "h-11 w-11 shadow-[3px_4px_8px_rgba(0,0,0,0.45)] lg:h-14 lg:w-14" : "h-8 w-8 lg:h-10 lg:w-10"}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>

        <div className="mx-auto w-full max-w-[440px]">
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
          <div className="mx-auto -mt-1 h-4 w-3/4 rounded-[50%] bg-black/40 blur-md" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center gap-3">
          <button onClick={() => setStyle("oversized")} aria-pressed={style === "oversized"} className={pill(style === "oversized")}>Drop Shoulder</button>
          <button onClick={() => setStyle("classic")} aria-pressed={style === "classic"} className={pill(style === "classic")}>Half Sleeve</button>
          <span className="h-5 lg:h-10" />
          <button onClick={() => setSide("front")} aria-pressed={side === "front"} className={pill(side === "front")}>Front view</button>
          <button onClick={() => setSide("back")} aria-pressed={side === "back"} className={pill(side === "back")}>Back view</button>
        </div>
      </div>

      <p className="mx-auto mt-8 w-2/3 max-w-md border-b border-ink/30 pb-1 text-center text-[15px] font-medium lg:text-lg">Choose Your Design</p>
      <div className="no-scrollbar mx-auto mt-4 flex max-w-4xl gap-2 overflow-x-auto px-3 pb-2 lg:justify-center">
        {cats.map((c) => (
          <button key={c} onClick={() => { setCat(c); setIdx(0); }} aria-pressed={cat === c} className={`shrink-0 rounded-lg px-5 py-2.5 text-[14px] font-semibold transition-colors ${cat === c ? "bg-[#6aa25f] text-white shadow-[0_3px_6px_rgba(0,0,0,0.25)]" : "bg-signal"}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="relative mt-3 flex h-48 items-center justify-center gap-4 overflow-hidden bg-[linear-gradient(90deg,#d8d8d8,#111_28%,#111_72%,#d8d8d8)] lg:h-64">
        <button onClick={() => step(-1)} aria-label="Previous design" className="absolute left-3 z-10 text-4xl text-white lg:left-[12%]">←</button>
        {[-1, 0, 1].map((o) => {
          const d = inCat[(idx + o + n * 2) % n];
          return d ? (
            <button key={`${o}-${d.id}`} onClick={() => o && step(o)} aria-label={o ? `Show ${d.name}` : d.name} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={graphicUrl(d.id, "#ffffff")} alt="" className={`object-contain transition-all ${o === 0 ? "h-32 w-32 lg:h-48 lg:w-48" : "h-20 w-20 opacity-50 lg:h-28 lg:w-28"}`} />
            </button>
          ) : null;
        })}
        <button onClick={() => step(1)} aria-label="Next design" className="absolute right-3 z-10 text-4xl text-white lg:right-[12%]">→</button>
      </div>

      <div className="pt-8 text-center">
        <Link href={href} className="btn btn-sky !rounded-xl !px-12 !py-2 text-[26px] !font-bold">Confirm</Link>
        <p className="mt-3 text-sm text-muted">Next, add your name or text, choose a size and order.</p>
      </div>
    </section>
  );
}
