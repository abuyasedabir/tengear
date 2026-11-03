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
};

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
  { key: "hind", family: "Hind Siliguri", label: "হিন্দ সিলিগুড়ি", weight: 700, bangla: true },
  { key: "galada", family: "Galada", label: "গালাদা", weight: 400, bangla: true },
];

export const fontByKey = (key: string) => FONTS.find((f) => f.key === key) ?? FONTS[0];

export const LINE_HEIGHT = 1.12;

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
