"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { contrastColor } from "@/lib/design";
import { useT } from "../LangProvider";
import { Tee, graphicUrl } from "../Tee";
import { IconCheck } from "../icons";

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

  const hex = color?.hex ?? "#111111";
  const tilt = useRef<HTMLDivElement>(null);
  /** A gentle 3D tilt that follows the mouse. Touch screens and reduced-motion users get a still shirt. */
  const onTilt = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = tilt.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
  };
  const endTilt = () => {
    if (tilt.current) tilt.current.style.transform = "";
  };
  const step = (d: number) => setIdx((i) => (i + d + n) % n);
  const href = `/studio?style=${style}&color=${color?.key ?? ""}&side=${side}${design ? `&graphic=${design.id}` : ""}`;

  return (
    <section className="relative overflow-hidden pb-6 pt-8 lg:pt-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(50%_55%_at_50%_38%,var(--color-pale),transparent_75%)] lg:h-[680px]" />
      <h1 className="sr-only">{t("Design your own T-shirt with TenGear")}</h1>
      <div className="relative mx-auto grid max-w-4xl grid-cols-[48px_1fr_128px] items-center gap-1 px-3 sm:grid-cols-[64px_1fr_170px] lg:grid-cols-[90px_1fr_220px] lg:gap-8">
        <div className="relative z-20 flex flex-col items-center gap-2">
          <div className="flex flex-col items-center gap-2.5 rounded-full bg-white/75 p-1.5 shadow-[0_10px_30px_rgb(16_40_20/0.14)] ring-1 ring-black/5 backdrop-blur lg:gap-3.5 lg:p-2.5" role="group" aria-label={t("Shirt colour")}>
            {swatches.map((c) => {
              const on = color?.key === c.key;
              return (
                <button
                  key={c.key}
                  aria-label={t(c.label)}
                  aria-pressed={on}
                  onClick={() => setColor(c)}
                  className={`group/sw relative flex h-8 w-8 items-center justify-center rounded-full border border-black/15 shadow-[inset_0_-3px_6px_rgb(0_0_0/0.18),inset_0_2px_3px_rgb(255_255_255/0.35)] transition-all duration-300 ease-[var(--ease-out-soft)] hover:scale-110 lg:h-11 lg:w-11 ${on ? "scale-110 ring-2 ring-leaf ring-offset-2 ring-offset-white" : ""}`}
                  style={{ background: c.hex, color: contrastColor(c.hex) }}
                >
                  {on && <IconCheck className="h-4 w-4 lg:h-5 lg:w-5" />}
                  <span className="pointer-events-none absolute left-full top-1/2 z-20 ml-4 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-[13px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover/sw:translate-x-0 group-hover/sw:opacity-100 lg:block">{t(c.label)}</span>
                </button>
              );
            })}
          </div>
          <p className="hidden text-center text-[13px] font-semibold text-ink-soft lg:block">{color && t(color.label)}</p>
        </div>

        <Link href={href} onPointerMove={onTilt} onPointerLeave={endTilt} aria-label={t("Open this shirt in the design studio")} className="group relative mx-auto block w-full max-w-[440px] cursor-pointer">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[46%] h-[78%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-[background] duration-700" style={{ background: `radial-gradient(circle, ${hex}55, transparent 68%)` }} />
          <span className="relative z-10 mx-auto mb-1 flex w-max items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-leaf shadow-[0_4px_14px_rgb(16_40_20/0.1)] ring-1 ring-leaf/10 backdrop-blur [html[lang=bn]_&]:text-[13px] [html[lang=bn]_&]:tracking-normal lg:text-[12px]">
            <span className="relative flex h-2 w-2" aria-hidden="true"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf/60 motion-reduce:hidden" /><span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" /></span>
            {t("Live preview")}
          </span>
          <div ref={tilt} className="relative transition-transform duration-300 ease-out [transform-style:preserve-3d]">
          <div key={`${style}-${side}`} className="tee-flip transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]">
          <div className="tee-float">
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
          </div>
          </div>
          <div className="relative mx-auto -mt-1 h-4 w-3/4" aria-hidden="true">
            <div className="absolute inset-0 rounded-[50%] bg-black/40 blur-md transition-transform duration-500 group-hover:scale-x-[0.85]" />
          </div>
          <span className="pointer-events-none absolute bottom-[14%] left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-bold text-leaf shadow-[0_8px_24px_rgb(0_0_0/0.18)] ring-1 ring-leaf/15 transition-all duration-300 lg:bottom-[16%] lg:translate-y-2 lg:px-5 lg:py-2.5 lg:text-[15px] lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
            {t("Tap to design this shirt")}
          </span>
        </Link>

        <div className="flex flex-col items-stretch gap-5 lg:gap-8">
          <Segmented
            label={t("Style")}
            value={style}
            onChange={setStyle}
            options={[
              { key: "oversized", label: t("Drop Shoulder"), icon: <path d="M3 8.5 8 4h8l5 4.5-3 3-1.5-1.3V20h-9v-9.8L6 11.5z" /> },
              { key: "classic", label: t("Half Sleeve"), icon: <path d="M4 7.5 9 4h6l5 3.5-2.2 3.3-1.8-1V20H8V9.8l-1.8 1z" /> },
            ]}
          />
          <Segmented
            label={t("Side")}
            value={side}
            onChange={setSide}
            options={[
              { key: "front", label: t("Front"), aria: t("Front view"), icon: <><path d="M4 7.5 9 4h6l5 3.5-2.2 3.3-1.8-1V20H8V9.8l-1.8 1z" /><path d="M9 4c.6 2 1.6 3 3 3s2.4-1 3-3" /></> },
              { key: "back", label: t("Back"), aria: t("Back view"), icon: <><path d="M4 7.5 9 4h6l5 3.5-2.2 3.3-1.8-1V20H8V9.8l-1.8 1z" /><path d="M9.5 4.6c.8.6 1.6.9 2.5.9s1.7-.3 2.5-.9" /></> },
            ]}
          />
        </div>
      </div>

      <p className="relative mt-8 text-center"><span className="title-rule text-[18px] font-bold lg:text-2xl">{t("Choose Your Design")}</span></p>
      <div className="no-scrollbar fade-x relative mx-auto mt-4 flex max-w-4xl gap-2 overflow-x-auto px-4 pb-2 lg:justify-center">
        {cats.map((c) => (
          <button key={c} onClick={() => { setCat(c); setIdx(0); }} aria-pressed={cat === c} className={`chip shrink-0 rounded-xl px-5 py-2.5 text-[15px] font-semibold ${cat === c ? "bg-leaf text-white shadow-[0_4px_12px_rgb(47_101_52/0.35)]" : "bg-signal hover:bg-signal-hover"}`}>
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
        <p className="mt-3 text-[15px] text-muted">{t("Next, add your name or text, choose a size and order.")}</p>
      </div>
    </section>
  );
}

type Choice<K extends string> = { key: K; label: string; aria?: string; icon: ReactNode };

/** Two choices in one track, with a green thumb that slides to the chosen one. */
function Segmented<K extends string>({ label, value, onChange, options }: { label: string; value: K; onChange: (k: K) => void; options: Choice<K>[] }) {
  const at = Math.max(0, options.findIndex((o) => o.key === value));
  return (
    <div>
      <p className="mb-1.5 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-leaf [html[lang=bn]_&]:text-[13px] [html[lang=bn]_&]:tracking-normal lg:text-[12px]">{label}</p>
      <div role="group" aria-label={label} className="relative grid grid-rows-2 rounded-2xl bg-white/80 p-1 shadow-[0_10px_30px_rgb(16_40_20/0.14)] ring-1 ring-black/5 backdrop-blur">
        <span aria-hidden="true" className="absolute inset-x-1 top-1 h-[calc(50%-4px)] rounded-xl bg-leaf shadow-[0_6px_14px_rgb(47_101_52/0.35)] transition-transform duration-300 ease-[var(--ease-out-soft)]" style={{ transform: `translateY(${at * 100}%)` }} />
        {options.map((o) => {
          const on = o.key === value;
          return (
            <button
              key={o.key}
              onClick={() => onChange(o.key)}
              aria-pressed={on}
              aria-label={o.aria}
              className={`group/seg relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-[13px] font-semibold transition-colors duration-200 lg:gap-2 lg:px-3 lg:py-3 lg:text-[15.5px] ${on ? "text-white" : "text-ink-soft hover:bg-pale/70 hover:text-leaf"}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className={`hidden h-[18px] w-[18px] shrink-0 transition-transform duration-300 sm:block ${on ? "" : "group-hover/seg:-rotate-6 group-hover/seg:scale-110"}`}>{o.icon}</svg>
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
