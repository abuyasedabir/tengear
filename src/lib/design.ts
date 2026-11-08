export type Side = "front" | "back";

export type TextLayer = {
  id: string;
  type: "text";
  side: Side;
  text: string;
  font: string;
  color: string;
  size: number;
  spacing: number;
  italic: boolean;
  x: number;
  y: number;
  rotation: number;
  /** Bend the text along an arc: positive arches up, negative dips down. -100 to 100. */
  curve?: number;
  /** Outline width in shirt units (0 for none). */
  outline?: number;
  outlineColor?: string;
  /** A hard drop shadow, offset down and right. */
  shadow?: boolean;
  shadowColor?: string;
  effect?: PrintEffect;
};

/** "worn" and "grunge" knock speckles and scratches out of the ink, like a well-loved vintage print. */
export type PrintEffect = "clean" | "worn" | "grunge";

export type ImageLayer = {
  id: string;
  type: "image";
  side: Side;
  source: "upload" | "graphic";
  src: string;
  name: string;
  graphicId?: number;
  color?: string;
  /** Height divided by width. */
  aspect: number;
  w: number;
  x: number;
  y: number;
  rotation: number;
  flip?: boolean;
  effect?: PrintEffect;
};

export type Layer = TextLayer | ImageLayer;

/** Printable area on the shirt, in shirt-image units (the image is 600 x 660). */
export const PRINT_AREA: Record<Side, { x: number; y: number; w: number; h: number }> = {
  front: { x: 180, y: 150, w: 240, h: 330 },
  back: { x: 180, y: 120, w: 240, h: 360 },
};

/** The printable area is about 12 inches wide, which sets the resolution needed for a sharp print. */
export const PRINT_WIDTH_INCHES = 12;

export const FONTS: { key: string; family: string; label: string; weight: number; bangla?: boolean }[] = [
  { key: "anton", family: "Anton", label: "Anton", weight: 400 },
  { key: "bebas", family: "Bebas Neue", label: "Bebas Neue", weight: 400 },
  { key: "oswald", family: "Oswald", label: "Oswald", weight: 700 },
  { key: "inter", family: "Inter", label: "Inter Bold", weight: 800 },
  { key: "playfair", family: "Playfair Display", label: "Playfair", weight: 700 },
  { key: "mono", family: "Space Mono", label: "Space Mono", weight: 700 },
  { key: "rubik", family: "Rubik Mono One", label: "Rubik Mono", weight: 400 },
  { key: "marker", family: "Permanent Marker", label: "Marker", weight: 400 },
  { key: "pacifico", family: "Pacifico", label: "Pacifico", weight: 400 },
  { key: "bungee", family: "Bungee", label: "Bungee", weight: 400 },
  { key: "bangers", family: "Bangers", label: "Bangers", weight: 400 },
  { key: "blackops", family: "Black Ops One", label: "Black Ops", weight: 400 },
  { key: "russo", family: "Russo One", label: "Russo One", weight: 400 },
  { key: "alfa", family: "Alfa Slab One", label: "Alfa Slab", weight: 400 },
  { key: "abril", family: "Abril Fatface", label: "Abril Fatface", weight: 400 },
  { key: "righteous", family: "Righteous", label: "Righteous", weight: 400 },
  { key: "monoton", family: "Monoton", label: "Monoton", weight: 400 },
  { key: "lobster", family: "Lobster", label: "Lobster", weight: 400 },
  { key: "vibes", family: "Great Vibes", label: "Great Vibes", weight: 400 },
  { key: "hind", family: "Hind Siliguri", label: "হিন্দ সিলিগুড়ি", weight: 700, bangla: true },
  { key: "galada", family: "Galada", label: "গালাদা", weight: 400, bangla: true },
  { key: "baloo", family: "Baloo Da 2", label: "বালু দা", weight: 800, bangla: true },
  { key: "atma", family: "Atma", label: "আত্মা", weight: 700, bangla: true },
  { key: "mina", family: "Mina", label: "মিনা", weight: 700, bangla: true },
  { key: "tiro", family: "Tiro Bangla", label: "তিরো বাংলা", weight: 400, bangla: true },
];

export const fontByKey = (key: string) => FONTS.find((f) => f.key === key) ?? FONTS[0];

export const LINE_HEIGHT = 1.12;
export const NEWLINE = String.fromCharCode(10);

/** Baseline of each text line, relative to the layer's centre. */
export function lineBaselines(lineCount: number, size: number): number[] {
  const total = lineCount * size * LINE_HEIGHT;
  return Array.from({ length: lineCount }, (_, i) => -total / 2 + size * LINE_HEIGHT * i + size * 0.86);
}

/** Black or white, whichever shows up better on the given shirt colour. */
export function contrastColor(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.55 ? "#111111" : "#F7F5EF";
}

export type Glyph = { ch: string; x: number; y: number; rot: number };

/** Splits text into characters without breaking Bangla conjuncts apart. */
export function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg("bn", { granularity: "grapheme" }).segment(text), (s) => s.segment) : Array.from(text);
}

/**
 * Places each character of a curved text layer, relative to the layer's centre. Both the live preview and the
 * print renderer use this, so curved text prints exactly as it looks on screen.
 */
export function curvedGlyphs(layer: TextLayer, width: (ch: string) => number): Glyph[] {
  const curve = Math.max(-100, Math.min(100, layer.curve ?? 0));
  const lines = layer.text.split(NEWLINE);
  const baselines = lineBaselines(lines.length, layer.size);
  const rows = lines.map((line) => {
    const chars = graphemes(line || " ");
    const widths = chars.map((c) => width(c) + layer.spacing);
    return { chars, widths, total: widths.reduce((a, b) => a + b, 0) - layer.spacing };
  });
  const widest = Math.max(1, ...rows.map((r) => r.total));
  // The widest line spans this much of a circle: up to about 320 degrees at full curve.
  const span = (Math.abs(curve) / 100) * Math.PI * 1.78;
  const R = widest / Math.max(span, 0.0001);
  const up = curve > 0;
  const out: Glyph[] = [];
  rows.forEach((row, i) => {
    const b = baselines[i];
    const r = up ? R - b : R + b;
    let s = -row.total / 2;
    row.chars.forEach((ch, j) => {
      const mid = s + (row.widths[j] - layer.spacing) / 2;
      const a = mid / Math.max(r, 1);
      out.push(
        up
          ? { ch, x: r * Math.sin(a), y: R - r * Math.cos(a), rot: (a * 180) / Math.PI }
          : { ch, x: r * Math.sin(a), y: -R + r * Math.cos(a), rot: (-a * 180) / Math.PI },
      );
      s += row.widths[j];
    });
  });
  // Keep the arc's middle on the layer's centre point.
  const ys = out.map((g) => g.y);
  const shift = (Math.min(...ys) + Math.max(...ys)) / 2 - (baselines[0] + baselines[baselines.length - 1]) / 2;
  return out.map((g) => ({ ...g, y: g.y - shift }));
}
