"use client";

import { NEWLINE, PRINT_AREA, curvedGlyphs, fontByKey, lineBaselines, type Layer, type Side, type TextLayer } from "./design";
import { drawSpecks } from "./effects";
import { teePartSvg, TEE_H, TEE_W } from "./tee";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export async function ensureFonts(layers: Layer[]) {
  const texts = layers.flatMap((l) => (l.type === "text" ? [l] : []));
  await Promise.all(
    texts.map((l) => {
      const f = fontByKey(l.font);
      return document.fonts.load(`${f.weight} 40px "${f.family}"`, l.text).catch(() => undefined);
    }),
  );
}

const fontString = (font: string, size: number, italic: boolean) => {
  const f = fontByKey(font);
  return `${italic ? "italic " : ""}${f.weight} ${size}px "${f.family}"`;
};

let measureCtx: CanvasRenderingContext2D | null = null;

function measurer(l: TextLayer) {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  const ctx = measureCtx!;
  ctx.font = fontString(l.font, l.size, l.italic);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
  return (t: string) => ctx.measureText(t).width;
}

/** Character positions for curved text, measured with the real font. */
export function glyphsFor(l: TextLayer) {
  return curvedGlyphs(l, measurer(l));
}

/** Shadow offset for a text layer, in shirt units. */
export const shadowOffset = (l: TextLayer) => Math.max(1.5, l.size * 0.07);

/** Width and height of a text layer in shirt units, used for the selection box. */
export function measureText(l: TextLayer) {
  if (typeof document === "undefined") return { w: l.size * l.text.length * 0.6, h: l.size * 1.12 };
  const width = measurer(l);
  const pad = (l.outline ?? 0) * 2 + (l.shadow ? shadowOffset(l) : 0);
  if (l.curve) {
    const glyphs = glyphsFor(l);
    const maxX = Math.max(...glyphs.map((g) => Math.abs(g.x)));
    const top = Math.min(...glyphs.map((g) => g.y)) - l.size * 0.85;
    const bottom = Math.max(...glyphs.map((g) => g.y)) + l.size * 0.25;
    return { w: maxX * 2 + l.size * 0.9 + pad, h: Math.max(Math.abs(top), Math.abs(bottom)) * 2 + pad };
  }
  const lines = l.text.split(NEWLINE);
  const w = Math.max(...lines.map((t) => width(t) + Math.max(0, t.length - 1) * l.spacing));
  return { w: Math.max(w, l.size * 0.5) + pad, h: lines.length * l.size * 1.12 + pad };
}

/** Draws a text layer at the origin: shadow, then outline, then fill. */
function drawText(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  ctx.font = fontString(layer.font, layer.size, layer.italic);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  const curved = Boolean(layer.curve);
  const glyphs = curved ? glyphsFor(layer) : [];
  const lines = layer.text.split(NEWLINE);
  const baselines = lineBaselines(lines.length, layer.size);
  if ("letterSpacing" in ctx) spaced.letterSpacing = curved ? "0px" : `${layer.spacing}px`;

  const pass = (dx: number, dy: number, mode: "fill" | "stroke", color: string, width = 0) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    const put = (t: string, x: number, y: number) => (mode === "fill" ? ctx.fillText(t, x, y) : ctx.strokeText(t, x, y));
    if (curved) {
      for (const g of glyphs) {
        ctx.save();
        ctx.translate(g.x + dx, g.y + dy);
        ctx.rotate((g.rot * Math.PI) / 180);
        put(g.ch, 0, 0);
        ctx.restore();
      }
    } else {
      lines.forEach((line, i) => put(line, dx, baselines[i] + dy));
    }
  };

  const outline = layer.outline ?? 0;
  if (layer.shadow) {
    const o = shadowOffset(layer);
    const sc = layer.shadowColor ?? "#000000";
    if (outline > 0) pass(o, o, "stroke", sc, outline * 2);
    pass(o, o, "fill", sc);
  }
  if (outline > 0) pass(0, 0, "stroke", layer.outlineColor ?? "#000000", outline * 2);
  pass(0, 0, "fill", layer.color);
}

async function drawOne(ctx: CanvasRenderingContext2D, layer: Layer) {
  ctx.save();
  ctx.translate(layer.x, layer.y);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  if (layer.type === "text") {
    drawText(ctx, layer);
  } else {
    const img = await loadImage(layer.src);
    const h = layer.w * layer.aspect;
    if (layer.flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -layer.w / 2, -h / 2, layer.w, h);
  }
  ctx.restore();
}

async function drawLayers(ctx: CanvasRenderingContext2D, layers: Layer[]) {
  for (const layer of layers) {
    const effect = layer.effect ?? "clean";
    if (effect === "clean") {
      await drawOne(ctx, layer);
      continue;
    }
    // Draw the layer on its own sheet, knock the speckles out of it, then lay it down.
    const base = ctx.getTransform();
    const sheet = document.createElement("canvas");
    sheet.width = ctx.canvas.width;
    sheet.height = ctx.canvas.height;
    const sctx = sheet.getContext("2d")!;
    sctx.setTransform(base);
    await drawOne(sctx, layer);
    sctx.globalCompositeOperation = "destination-out";
    sctx.setTransform(base);
    drawSpecks(sctx, effect);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sheet, 0, 0);
    ctx.restore();
  }
}

/** The shirt with its design on it, for previews in the cart, the order and the download button. */
export async function renderPreview(opts: { style: string; side: Side; color: string; layers: Layer[]; scale?: number }) {
  const { style, side, color, layers, scale = 1.4 } = opts;
  await ensureFonts(layers);
  const canvas = document.createElement("canvas");
  canvas.width = TEE_W * scale;
  canvas.height = TEE_H * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  const part = { style, side, color, uid: "x", shadow: false };
  const [base, shade] = await Promise.all([
    loadImage(svgUrl(teePartSvg("base", part, scale))),
    loadImage(svgUrl(teePartSvg("shade", part, scale))),
  ]);
  ctx.drawImage(base, 0, 0, TEE_W, TEE_H);

  const area = PRINT_AREA[side];
  ctx.save();
  ctx.beginPath();
  ctx.rect(area.x, area.y, area.w, area.h);
  ctx.clip();
  await drawLayers(ctx, layers.filter((l) => l.side === side));
  ctx.restore();

  ctx.drawImage(shade, 0, 0, TEE_W, TEE_H);
  return canvas;
}

/** The design alone on a transparent background at about 300 DPI: the file the printer uses. */
export async function renderPrintFile(side: Side, layers: Layer[]) {
  await ensureFonts(layers);
  const area = PRINT_AREA[side];
  const scale = 3600 / area.w;
  const canvas = document.createElement("canvas");
  canvas.width = 3600;
  canvas.height = Math.round(area.h * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.translate(-area.x, -area.y);
  await drawLayers(ctx, layers.filter((l) => l.side === side));
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image."))), type, quality);
  });
}

export async function uploadBlob(blob: Blob, kind: "design" | "preview", name = "image") {
  const form = new FormData();
  form.append("file", blob, name);
  form.append("kind", kind);
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Upload failed. Please try again.");
  return data.url as string;
}

const MAX_SIDE = 3600;
const MAX_UPLOAD_BYTES = 3.9 * 1024 * 1024;

/**
 * Reads a chosen image, shrinks it if it is too large to upload, and uploads it.
 * Transparency is kept. Returns the size so the studio can warn about low resolution.
 */
export async function prepareAndUpload(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Please choose a PNG, JPG or WebP image.");
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const { naturalWidth: w, naturalHeight: h } = img;
    let blob: Blob = file;
    if (Math.max(w, h) > MAX_SIDE || file.size > MAX_UPLOAD_BYTES) {
      const ratio = Math.min(1, MAX_SIDE / Math.max(w, h));
      for (const attempt of [ratio, ratio * 0.7, ratio * 0.5]) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(w * attempt);
        canvas.height = Math.round(h * attempt);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        blob = await canvasToBlob(canvas, "image/webp", 0.92);
        if (blob.size <= MAX_UPLOAD_BYTES) break;
      }
    }
    if (blob.size > MAX_UPLOAD_BYTES) throw new Error("That image is too large. Please try a smaller one.");
    const url = await uploadBlob(blob, "design", file.name);
    return { url, width: w, height: h };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
