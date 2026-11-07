"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { contrastColor } from "@/lib/design";
import { Tee, graphicUrl } from "../Tee";
import { IconArrow } from "../icons";
import type { ColorSwatch } from "@/lib/store";
import type { StoreSettings } from "@/lib/settings-defaults";

function splitHeadline(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function Hero({ hero, swatches, graphicId }: { hero: StoreSettings["hero"]; swatches: ColorSwatch[]; graphicId: number }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const [top, bottom] = splitHeadline(hero.headline);
  const color = swatches[active]?.hex ?? "#17191A";

  useEffect(() => {
    if (touched || swatches.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % swatches.length), 3200);
    return () => clearInterval(timer);
  }, [touched, swatches.length]);

  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    stage.current.style.setProperty("--px", String(x));
    stage.current.style.setProperty("--py", String(y));
  }

  return (
    <section onPointerMove={onMove} className="relative -mt-16 overflow-hidden bg-ink text-bone lg:-mt-24">
      <div ref={stage} className="wrap relative flex min-h-[max(calc(100svh-40px),680px)] flex-col pb-6 pt-20 lg:pt-28" style={{ "--px": 0, "--py": 0 } as React.CSSProperties}>
        <div className="relative flex-1">
          <h1 className="pointer-events-none absolute inset-0" aria-label={hero.headline}>
            <span aria-hidden="true" className="display rise absolute inset-x-0 top-0 z-0 block whitespace-nowrap text-center text-[min(19vw,34vh)]">
              {top}
            </span>
            <span aria-hidden="true" style={{ animationDelay: "0.15s" }} className="display rise absolute inset-x-0 bottom-0 z-20 block whitespace-nowrap text-center text-[min(19vw,34vh)] text-bone">
              {bottom}
            </span>
          </h1>

          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="sun-in absolute aspect-square h-[min(70%,72vw)] rounded-full bg-flag-red"
              style={{ transform: "translate(calc(var(--px) * -28px), calc(var(--py) * -28px))", transition: "transform .5s var(--ease-out-soft)" }}
            />
            <div
              className="relative z-10 h-[108%] max-h-[92vw] w-auto"
              style={{ transform: "translate(calc(var(--px) * 22px), calc(var(--py) * 14px))", transition: "transform .5s var(--ease-out-soft)", aspectRatio: "600 / 660" }}
            >
              <div className="tee-float h-full w-full">
                <Tee style="classic" color={color} detail className="h-full w-full" title="TenGear T-shirt">
                  <image href={graphicUrl(graphicId, contrastColor(color))} x={196} y={160} width={208} height={260} preserveAspectRatio="xMidYMid meet" />
                </Tee>
              </div>
            </div>
          </div>

          <p className="spec absolute left-0 top-[46%] z-20 hidden max-w-[11rem] leading-relaxed text-bone/70 xl:block">
            Style TG-001<br />Printed to order<br />{hero.eyebrow}
          </p>
          <p className="spec absolute right-0 top-[46%] z-20 hidden text-right leading-relaxed text-bone/70 xl:block">
            S to 3XL<br />Live preview<br />Delivered nationwide
          </p>
        </div>

        <div className="relative z-30 mt-5 grid items-end gap-5 md:grid-cols-[1fr_auto_1fr]">
          <p className="max-w-lg text-base leading-relaxed text-bone/85 lg:text-lg">{hero.subhead}</p>
          <div className="flex items-center justify-start gap-2 md:justify-center" role="group" aria-label="Preview shirt colour">
            {swatches.map((c, i) => (
              <button
                key={c.key}
                onClick={() => {
                  setActive(i);
                  setTouched(true);
                }}
                aria-label={c.label}
                aria-pressed={i === active}
                className="flex h-9 w-9 items-center justify-center"
              >
                <span
                  className={`block rounded-full border border-bone/50 transition-all duration-300 ${i === active ? "h-7 w-7 ring-2 ring-bone ring-offset-2 ring-offset-ink" : "h-5 w-5 hover:h-6 hover:w-6"}`}
                  style={{ background: c.hex }}
                />
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row md:justify-end">
            <Link href="/studio" className="btn btn-signal whitespace-nowrap">{hero.ctaPrimary} <IconArrow /></Link>
            <Link href="/shop" className="btn btn-line-light whitespace-nowrap">{hero.ctaSecondary}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
