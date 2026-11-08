import type { Side } from "./design";

/**
 * The T-shirt drawing. It produces SVG markup strings so one drawing serves the server-rendered shop, the live
 * studio and the PNG export. "base" sits under the print; "shade" (folds and light) sits over it, so printed
 * designs look like they are on the fabric.
 */
export const TEE_W = 600;
export const TEE_H = 660;
export const TEE_STYLES = ["classic", "vneck", "oversized", "longsleeve", "polo"] as const;
export type TeeStyle = (typeof TEE_STYLES)[number];

type Geo = { body: (neck: string) => string; sleeve: string; cuff: string; hemY: number; hemL: number; hemR: number };

const NECK_L = "214 64";
const FRONT_NECK = "Q300 150 214 64";
const VNECK = "L300 176L214 64";
const BACK_NECK = "Q300 88 214 64";

const REGULAR: Geo = {
  body: (neck) =>
    `M${NECK_L}C190 72 165 84 148 100C156 150 160 205 156 262C152 380 150 510 146 622Q300 640 454 622C450 510 448 380 444 262C440 205 444 150 452 100C435 84 410 72 386 64${neck}Z`,
  sleeve: "M148 100C118 122 78 190 46 272C66 292 96 306 124 312C134 290 148 275 156 262C160 205 156 150 148 100Z",
  cuff: "M52 262C72 282 102 296 129 302",
  hemY: 614,
  hemL: 147,
  hemR: 453,
};

const OVERSIZED: Geo = {
  body: (neck) =>
    `M${NECK_L}C186 74 150 88 122 112C132 175 138 240 134 306C130 410 128 510 126 606Q300 624 474 606C472 510 470 410 466 306C462 240 468 175 478 112C450 88 414 74 386 64${neck}Z`,
  sleeve: "M122 112C92 140 48 230 18 342C42 362 78 376 110 382C118 356 126 330 134 306C138 240 132 175 122 112Z",
  cuff: "M23 331C47 351 83 365 114 371",
  hemY: 598,
  hemL: 127,
  hemR: 473,
};

const LONG: Geo = {
  ...REGULAR,
  sleeve: "M148 100C112 150 76 380 54 612C72 622 94 626 112 624C126 490 146 360 156 262C160 205 156 150 148 100Z",
  cuff: "M56 586C74 596 96 600 115 598",
};

const geo = (style: TeeStyle) => (style === "oversized" ? OVERSIZED : style === "longsleeve" ? LONG : REGULAR);

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** amount > 0 lightens, amount < 0 darkens. */
function tone(hex: string, amount: number) {
  const [r, g, b] = hexToRgb(hex);
  const target = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * k);
  return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
}

const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const mirror = (inner: string) => `<g transform="translate(600 0) scale(-1 1)">${inner}</g>`;

export type TeeOptions = { style: string; side: Side; color: string; uid?: string; detail?: boolean; shadow?: boolean };

const asStyle = (style: string): TeeStyle => ((TEE_STYLES as readonly string[]).includes(style) ? (style as TeeStyle) : "classic");

function neckPath(style: TeeStyle, side: Side) {
  if (side === "back") return BACK_NECK;
  return style === "vneck" ? VNECK : style === "polo" ? "Q300 120 214 64" : FRONT_NECK;
}

function silhouette(style: TeeStyle, side: Side) {
  const g = geo(style);
  return { body: g.body(neckPath(style, side)), sleeve: g.sleeve };
}

export function teeDefs({ style: s, side, color, uid = "t", detail = false }: TeeOptions) {
  const style = asStyle(s);
  const { body, sleeve } = silhouette(style, side);
  const light = luminance(color) > 0.55;
  return `
  <clipPath id="tclip${uid}"><path d="${body}"/><path d="${sleeve}"/><path d="${sleeve}" transform="translate(600 0) scale(-1 1)"/></clipPath>
  <filter id="tblur${uid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11"/></filter>
  <filter id="tsoft${uid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="tdrop${uid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="tside${uid}" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity="${light ? 0.26 : 0.5}"/><stop offset=".3" stop-color="#000" stop-opacity="0"/>
    <stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${light ? 0.26 : 0.5}"/>
  </linearGradient>
  <linearGradient id="tvert${uid}" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="${light ? 0.14 : 0.1}"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="${light ? 0.16 : 0.22}"/>
  </linearGradient>
  ${
    detail
      ? `<filter id="tgrain${uid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${light ? 0 : 1}  0 0 0 0 ${light ? 0 : 1}  0 0 0 0 ${light ? 0 : 1}  0 0 0 ${light ? 0.07 : 0.06} 0"/></filter>
      <pattern id="tknit${uid}" width="2.4" height="3" patternUnits="userSpaceOnUse"><path d="M.6 0V3" stroke="${light ? "#000" : "#fff"}" stroke-opacity="${light ? 0.035 : 0.03}" stroke-width=".7"/></pattern>`
      : ""
  }`;
}

export function teeBase({ style: s, side, color, uid = "t", shadow = true }: TeeOptions) {
  const style = asStyle(s);
  const { body, sleeve } = silhouette(style, side);
  const inner = tone(color, -0.32);
  const rib = tone(color, luminance(color) > 0.55 ? -0.06 : 0.07);
  const sleeveFill = tone(color, luminance(color) > 0.55 ? -0.035 : -0.08);

  const drop = shadow
    ? `<g opacity=".38" transform="translate(0 16)" filter="url(#tdrop${uid})"><path d="${body}" fill="#000"/><path d="${sleeve}" fill="#000"/>${mirror(`<path d="${sleeve}" fill="#000"/>`)}</g>`
    : "";

  let neck = "";
  if (side === "back") {
    neck = `<path d="M221 70Q300 88 379 70" fill="none" stroke="${rib}" stroke-width="14" stroke-linecap="round"/>
      <path d="M204 73Q300 104 396 73" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  } else if (style === "polo") {
    neck = `<path d="M214 64Q300 92 386 64Q300 122 214 64Z" fill="${inner}"/>
      <rect x="284" y="92" width="32" height="118" rx="2" fill="${rib}"/>
      <path d="M284 92V210M316 92V210" stroke="#000" stroke-opacity=".22" stroke-width="1.2"/>
      <circle cx="300" cy="124" r="4" fill="#000" fill-opacity=".4"/><circle cx="300" cy="158" r="4" fill="#000" fill-opacity=".4"/><circle cx="300" cy="192" r="4" fill="#000" fill-opacity=".4"/>
      <path d="M214 64L198 80C222 112 262 134 300 118C284 108 240 84 214 64Z" fill="${rib}" stroke="#000" stroke-opacity=".28"/>
      <path d="M386 64L402 80C378 112 338 134 300 118C316 108 360 84 386 64Z" fill="${rib}" stroke="#000" stroke-opacity=".28"/>`;
  } else {
    const line = style === "vneck" ? "M221 73L300 176L379 73" : "M221 71Q300 150 379 71";
    const fill = style === "vneck" ? "M214 64Q300 88 386 64L300 176Z" : "M214 64Q300 88 386 64Q300 150 214 64Z";
    neck = `<path d="${fill}" fill="${inner}"/>
      <path d="M219 67Q300 88 381 67" fill="none" stroke="${rib}" stroke-width="8" stroke-linecap="round"/>
      <rect x="284" y="79" width="32" height="15" rx="1.5" fill="#F2F0E9"/><rect x="290" y="84" width="20" height="2" fill="#0B1411"/><rect x="294" y="88" width="12" height="1.5" fill="#FF6A1A"/>
      <path d="${line}" fill="none" stroke="${rib}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${line}" fill="none" stroke="#000" stroke-opacity="${luminance(color) > 0.55 ? 0.12 : 0.3}" stroke-width="12" stroke-dasharray="1 2.2" stroke-linejoin="round"/>
      <path d="${line}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1" transform="translate(0 7)" stroke-linejoin="round"/>
      <path d="${style === "vneck" ? "M205 73L300 196L395 73" : "M205 73Q300 172 395 73"}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  }

  return `${drop}
    <path d="${sleeve}" fill="${sleeveFill}"/>${mirror(`<path d="${sleeve}" fill="${sleeveFill}"/>`)}
    <path d="${body}" fill="${color}"/>
    ${neck}`;
}

export function teeShade({ style: s, side, color, uid = "t", detail = false }: TeeOptions) {
  const style = asStyle(s);
  const g = geo(style);
  const { sleeve } = silhouette(style, side);
  const light = luminance(color) > 0.55;
  const dark = light ? 0.13 : 0.24;
  const hi = light ? 0.36 : 0.05;
  const wide = style === "oversized" ? 1.14 : 1;
  const fx = (x: number) => Math.round(300 + (x - 300) * wide);
  const seam = `stroke="#000" stroke-opacity="${light ? 0.14 : 0.5}" fill="none"`;
  const stitch = `stroke="${light ? "#000" : "#fff"}" stroke-opacity="${light ? 0.2 : 0.14}" stroke-width="1.1" stroke-dasharray="4 3" fill="none"`;

  const folds = [
    `M${fx(172)} 330C${fx(200)} 400 ${fx(204)} 500 ${fx(178)} 610`,
    `M${fx(428)} 310C${fx(400)} 390 ${fx(392)} 490 ${fx(422)} 600`,
    `M${fx(160)} 268C${fx(198)} 296 ${fx(232)} 310 ${fx(272)} 312`,
    `M${fx(440)} 268C${fx(402)} 296 ${fx(368)} 310 ${fx(328)} 312`,
  ];
  const lights = [
    `M${fx(226)} 400C${fx(236)} 460 ${fx(238)} 530 ${fx(226)} 600`,
    `M${fx(378)} 390C${fx(366)} 450 ${fx(362)} 530 ${fx(374)} 595`,
    `M${fx(150)} 140C${fx(180)} 150 ${fx(200)} 170 ${fx(212)} 200`,
  ];

  const armSeam = style === "oversized" ? "M122 112C132 175 138 240 134 306" : "M148 100C156 150 160 205 156 262";

  return `<g clip-path="url(#tclip${uid})">
    <rect width="600" height="660" fill="url(#tside${uid})"/>
    <rect width="600" height="660" fill="url(#tvert${uid})"/>
    <g filter="url(#tblur${uid})" fill="none" stroke-linecap="round">
      ${folds.map((d) => `<path d="${d}" stroke="#000" stroke-opacity="${dark}" stroke-width="22"/>`).join("")}
      ${lights.map((d) => `<path d="${d}" stroke="#fff" stroke-opacity="${hi}" stroke-width="26"/>`).join("")}
    </g>
    <path d="${sleeve}" fill="#000" fill-opacity="${light ? 0.04 : 0.1}"/>${mirror(`<path d="${sleeve}" fill="#000" fill-opacity="${light ? 0.04 : 0.1}"/>`)}
    <path d="${armSeam}" ${seam} stroke-width="1.6"/>${mirror(`<path d="${armSeam}" ${seam} stroke-width="1.6"/>`)}
    <path d="M${g.hemL} ${g.hemY}Q300 ${g.hemY + 18} ${g.hemR} ${g.hemY}" ${stitch}/>
    <path d="M${g.hemL} ${g.hemY - 7}Q300 ${g.hemY + 11} ${g.hemR} ${g.hemY - 7}" ${stitch}/>
    <path d="${g.cuff}" ${stitch}/>${mirror(`<path d="${g.cuff}" ${stitch}/>`)}
    <path d="${g.cuff}" transform="translate(0 -7)" ${stitch}/>${mirror(`<path d="${g.cuff}" transform="translate(0 -7)" ${stitch}/>`)}
    <path d="M214 64C190 72 168 84 ${style === "oversized" ? "122 112" : "148 100"}" ${seam} stroke-width="1.2"/>${mirror(`<path d="M214 64C190 72 168 84 ${style === "oversized" ? "122 112" : "148 100"}" ${seam} stroke-width="1.2"/>`)}
    ${detail ? `<g filter="url(#tblur${uid})" fill="none" stroke-linecap="round">
      <path d="M${fx(150)} 285C${fx(175)} 330 ${fx(182)} 360 ${fx(176)} 400" stroke="#000" stroke-opacity="${dark * 0.7}" stroke-width="14"/>
      <path d="M${fx(450)} 285C${fx(425)} 330 ${fx(418)} 360 ${fx(424)} 400" stroke="#000" stroke-opacity="${dark * 0.7}" stroke-width="14"/>
      <path d="M${fx(240)} 560C${fx(280)} 580 ${fx(330)} 580 ${fx(370)} 560" stroke="#000" stroke-opacity="${dark * 0.5}" stroke-width="12"/>
      <path d="M${fx(300)} 200C${fx(304)} 260 ${fx(300)} 330 ${fx(296)} 390" stroke="#fff" stroke-opacity="${hi * 0.5}" stroke-width="40"/>
    </g>` : ""}
    ${detail ? `<rect width="600" height="660" fill="url(#tknit${uid})"/><rect width="600" height="660" filter="url(#tgrain${uid})"/>` : ""}
  </g>`;
}

/** A complete standalone SVG string for one part of the shirt, used for the PNG export. */
export function teePartSvg(part: "base" | "shade", opts: TeeOptions, scale = 2) {
  const body = part === "base" ? teeBase(opts) : teeShade(opts);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TEE_W * scale}" height="${TEE_H * scale}" viewBox="0 0 ${TEE_W} ${TEE_H}"><defs>${teeDefs(opts)}</defs>${body}</svg>`;
}
