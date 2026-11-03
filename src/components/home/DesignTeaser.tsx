"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { contrastColor } from "@/lib/design";
import type { ColorSwatch } from "@/lib/store";
import { Tee } from "../Tee";
import { IconArrow } from "../icons";

const STEPS = ["Pick a shirt", "Add your words, photo or logo", "See it live, then order"];

/** A working taste of the studio: what you type here appears on the shirt and carries into the real studio. */
export function DesignTeaser({ swatches }: { swatches: ColorSwatch[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [color, setColor] = useState(swatches[0]);
  const shown = text.trim() || "YOUR NAME";
  const size = Math.min(56, Math.max(22, 300 / Math.max(shown.length, 1)));

  function go(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({ color: color.key });
    if (text.trim()) params.set("text", text.trim());
    router.push(`/studio?${params}`);
  }

  return (
    <section className="bg-flag-green text-bone">
      <div className="wrap grid items-center gap-8 py-16 md:grid-cols-2 md:gap-14 md:py-24">
        <div className="reveal order-2 md:order-1">
          <p className="spec text-bone/70">The Design Studio</p>
          <h2 className="display mt-4 text-[clamp(3.5rem,8.5vw,8rem)]">Design your<br />own T-shirt</h2>
          <p className="mt-5 max-w-md text-bone/80">No design skills needed. Try it now: type something below and watch it land on the shirt.</p>

          <form onSubmit={go} className="mt-7 max-w-md">
            <label htmlFor="teaser-text" className="field-label text-bone/80">Your text</label>
            <input
              id="teaser-text"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 24))}
              placeholder="YOUR NAME"
              className="field !border-bone/30 !bg-transparent font-bold text-bone placeholder:text-bone/40 focus:!border-bone"
            />
            <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Shirt colour">
              {swatches.map((c) => (
                <button key={c.key} type="button" onClick={() => setColor(c)} aria-label={c.label} aria-pressed={c.key === color.key} className="flex h-9 w-9 items-center justify-center">
                  <span className={`block h-6 w-6 rounded-full border border-bone/50 ${c.key === color.key ? "ring-2 ring-bone ring-offset-2 ring-offset-flag-green" : ""}`} style={{ background: c.hex }} />
                </button>
              ))}
            </div>
            <button className="btn btn-signal mt-5 w-full sm:w-auto">Continue in the studio <IconArrow /></button>
          </form>

          <ol className="mt-9 grid gap-3 border-t border-bone/20 pt-5 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s} className="text-sm text-bone/80"><span className="spec mb-1 block text-bone/50">0{i + 1}</span>{s}</li>
            ))}
          </ol>
        </div>

        <div className="reveal relative order-1 flex justify-center md:order-2">
          <div className="absolute top-1/2 aspect-square w-[72%] -translate-y-1/2 rounded-full bg-flag-red" />
          <Tee style="classic" color={color.hex} detail className="relative w-full max-w-[560px]" title="Live T-shirt preview">
            <text x={300} y={290} textAnchor="middle" fontSize={size} fill={contrastColor(color.hex)} style={{ fontFamily: "var(--font-archivo)", fontStretch: "62%", fontWeight: 900 }}>
              {shown.toUpperCase()}
            </text>
          </Tee>
        </div>
      </div>
    </section>
  );
}
