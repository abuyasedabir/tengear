import type { PrintEffect } from "./design";

/**
 * Vintage print effects. Speckles and scratches are generated from a fixed seed in shirt units, so the live
 * preview, the cart image and the 300 DPI print file all lose exactly the same bits of ink.
 */
type Speck = { kind: "dot"; x: number; y: number; r: number } | { kind: "line"; d: [number, number][]; w: number };

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BOX = { x: 160, y: 100, w: 280, h: 400 };

const RECIPES: Record<Exclude<PrintEffect, "clean">, { seed: number; dots: number; rMin: number; rMax: number; scratches: number; blotches: number; blotchR: number }> = {
  worn: { seed: 1971, dots: 1500, rMin: 0.22, rMax: 1.05, scratches: 34, blotches: 26, blotchR: 1.9 },
  grunge: { seed: 2026, dots: 3600, rMin: 0.3, rMax: 1.6, scratches: 80, blotches: 70, blotchR: 3.2 },
};

const cache = new Map<string, Speck[]>();

function specks(effect: Exclude<PrintEffect, "clean">): Speck[] {
  const hit = cache.get(effect);
  if (hit) return hit;
  const r = RECIPES[effect];
  const rand = rng(r.seed);
  const out: Speck[] = [];
  for (let i = 0; i < r.dots; i++) {
    out.push({ kind: "dot", x: BOX.x + rand() * BOX.w, y: BOX.y + rand() * BOX.h, r: r.rMin + rand() ** 2 * (r.rMax - r.rMin) });
  }
  for (let i = 0; i < r.blotches; i++) {
    const cx = BOX.x + rand() * BOX.w;
    const cy = BOX.y + rand() * BOX.h;
    const n = 5 + Math.floor(rand() * 9);
    for (let j = 0; j < n; j++) {
      out.push({ kind: "dot", x: cx + (rand() - 0.5) * r.blotchR * 3, y: cy + (rand() - 0.5) * r.blotchR * 3, r: 0.4 + rand() * r.blotchR });
    }
  }
  for (let i = 0; i < r.scratches; i++) {
    let x = BOX.x + rand() * BOX.w;
    let y = BOX.y + rand() * BOX.h;
    let a = rand() * Math.PI * 2;
    const d: [number, number][] = [[x, y]];
    const steps = 3 + Math.floor(rand() * 6);
    for (let j = 0; j < steps; j++) {
      a += (rand() - 0.5) * 0.7;
      const len = 2 + rand() * 6;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len;
      d.push([x, y]);
    }
    out.push({ kind: "line", d, w: 0.3 + rand() * 0.6 });
  }
  cache.set(effect, out);
  return out;
}

/** Draws the speckles in black onto a context already set up in shirt units. */
export function drawSpecks(ctx: CanvasRenderingContext2D, effect: Exclude<PrintEffect, "clean">) {
  ctx.save();
  ctx.fillStyle = "#000";
  ctx.strokeStyle = "#000";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of specks(effect)) {
    ctx.beginPath();
    if (s.kind === "dot") {
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = s.w;
      s.d.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.restore();
}

const urls = new Map<string, string>();

/** A mask image for the live preview: white keeps ink, black speckles remove it. */
export function effectMaskUrl(effect: Exclude<PrintEffect, "clean">): string {
  const hit = urls.get(effect);
  if (hit) return hit;
  const scale = 4;
  const canvas = document.createElement("canvas");
  canvas.width = BOX.w * scale;
  canvas.height = BOX.h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(scale, scale);
  ctx.translate(-BOX.x, -BOX.y);
  drawSpecks(ctx, effect);
  const url = canvas.toDataURL("image/png");
  urls.set(effect, url);
  return url;
}

export const EFFECT_BOX = BOX;

export const EFFECTS: { key: PrintEffect; label: string; hint: string }[] = [
  { key: "clean", label: "Clean", hint: "Crisp, solid ink" },
  { key: "worn", label: "Vintage", hint: "Lightly worn, soft speckles" },
  { key: "grunge", label: "Grunge", hint: "Heavily distressed" },
];
