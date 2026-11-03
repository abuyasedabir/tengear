"use client";

import { PRINT_AREA, fontByKey, lineBaselines, type Layer, type Side } from "./design";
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

/** Width and height of a text layer in shirt units, used for the selection box. */
export function measureText(l: Extract<Layer, { type: "text" }>) {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  const ctx = measureCtx!;
  ctx.font = fontString(l.font, l.size, l.italic);
  const lines = l.text.split("\n");
  const w = Math.max(...lines.map((t) => ctx.measureText(t).width + Math.max(0, t.length - 1) * l.spacing));
  return { w: Math.max(w, l.size * 0.5), h: lines.length * l.size * 1.12 };
}

async function drawLayers(ctx: CanvasRenderingContext2D, layers: Layer[]) {
  for (const layer of layers) {
    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    if (layer.type === "text") {
      ctx.font = fontString(layer.font, layer.size, layer.italic);
      ctx.fillStyle = layer.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${layer.spacing}px`;
      const lines = layer.text.split("\n");
      const baselines = lineBaselines(lines.length, layer.size);
      lines.forEach((line, i) => ctx.fillText(line, 0, baselines[i]));
    } else {
      const img = await loadImage(layer.src);
      const h = layer.w * layer.aspect;
      ctx.drawImage(img, -layer.w / 2, -h / 2, layer.w, h);
    }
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
