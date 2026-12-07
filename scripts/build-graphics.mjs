/**
 * Builds the starter design library into src/data/graphics.json.
 * Text is shaped with HarfBuzz (needed for correct Bangla conjuncts) and converted to vector outlines, so
 * graphics print sharply without any font installed. Only needed when changing the starter graphics:
 *   node scripts/build-graphics.mjs <folder containing node_modules/harfbuzzjs>
 */
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { extraGraphics } from "./graphics-extra.mjs";
import { trendGraphics } from "./graphics-trend.mjs";
import { moreGraphics } from "./graphics-more.mjs";

const toolDir = process.argv[2];
const hb = await import(pathToFileURL(path.join(toolDir, "node_modules/harfbuzzjs/dist/index.mjs")).href);

const FONT_URLS = {
  anton: "https://fonts.gstatic.com/s/anton/v27/1Ptgg87LROyAm0K0.ttf",
  galada: "https://fonts.gstatic.com/s/galada/v21/H4cmBXyGmcjXlUX-8g.ttf",
  hind: "https://fonts.gstatic.com/s/hindsiliguri/v14/ijwOs5juQtsyLLR5jN4cxBEoRCf_4uE.ttf",
  mono: "https://fonts.gstatic.com/s/spacemono/v17/i7dMIFZifjKcF5UAWdDRaPpZYFI.ttf",
  marker: "https://fonts.gstatic.com/s/permanentmarker/v16/Fh4uPib9Iyv2ucM6pGQMWimMp004Hao.ttf",
};

async function googleTtf(family) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}`, { headers: { "User-Agent": "Mozilla/4.0" } })).text();
  return css.match(/https:[^)]*\.ttf/)[0];
}
FONT_URLS.brandBold = await googleTtf("Montserrat:wght@700");
FONT_URLS.brandLight = await googleTtf("Montserrat:wght@300");
FONT_URLS.lobster = await googleTtf("Lobster");
FONT_URLS.abril = await googleTtf("Abril+Fatface");
FONT_URLS.shrikhand = await googleTtf("Shrikhand");
FONT_URLS.pixel = await googleTtf("Press+Start+2P");
FONT_URLS.bungeeShade = await googleTtf("Bungee+Shade");

const fonts = {};
for (const [key, url] of Object.entries(FONT_URLS)) {
  const buf = await (await fetch(url)).arrayBuffer();
  const face = new hb.Face(new hb.Blob(buf));
  fonts[key] = { font: new hb.Font(face), upem: face.upem };
}

const n = (v) => Math.round(v * 100) / 100;

function shape(fontKey, str) {
  const { font } = fonts[fontKey];
  const buffer = new hb.Buffer();
  buffer.addText(str);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const positions = buffer.getGlyphPositions();
  return buffer.getGlyphInfos().map((info, i) => ({
    g: info.codepoint,
    ax: positions[i].xAdvance,
    dx: positions[i].xOffset,
    dy: positions[i].yOffset,
  }));
}

/** Vector text centred on x. Pass `width` to fit a width, or `size` for a fixed size; y is the baseline. */
function text(fontKey, str, { x = 200, y, width, size, spacing = 0 }) {
  const { font, upem } = fonts[fontKey];
  const glyphs = shape(fontKey, str);
  const advance = glyphs.reduce((sum, g) => sum + g.ax, 0) + spacing * (glyphs.length - 1) * upem;
  const scale = width ? width / advance : size / upem;
  let cursor = 0;
  let d = "";
  const out = [];
  for (const g of glyphs) {
    const path = font.glyphToPath(g.g);
    if (path) {
      const gx = n((cursor + (g.dx ?? 0)) );
      const gy = n(g.dy ?? 0);
      out.push(`<path transform="translate(${gx} ${gy})" d="${path}"/>`);
    }
    cursor += g.ax + spacing * upem;
  }
  d = out.join("");
  const left = x - (advance * scale) / 2;
  return `<g fill="currentColor" transform="translate(${n(left)} ${n(y)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})">${d}</g>`;
}

function gear(cx, cy, outer, { teeth = 10, inner = outer * 0.8, hole = outer * 0.56 } = {}) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    const w = step * 0.26;
    for (const [r, off] of [[inner, -w * 1.25], [outer, -w * 0.8], [outer, w * 0.8], [inner, w * 1.25]]) {
      pts.push(`${n(cx + r * Math.cos(a + off))} ${n(cy + r * Math.sin(a + off))}`);
    }
  }
  const ring = `M${pts.join("L")}Z`;
  const circle = `M${cx - hole} ${cy}a${hole} ${hole} 0 1 0 ${hole * 2} 0a${hole} ${hole} 0 1 0 ${-hole * 2} 0Z`;
  return `<path fill="currentColor" fill-rule="evenodd" d="${ring}${circle}"/>`;
}

const disc = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
const ring = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const bar = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`;

function waves(x, y, w, { rows = 4, gap = 16, amp = 7, stroke = 5, period = 50 } = {}) {
  let out = "";
  for (let r = 0; r < rows; r++) {
    const yy = y + r * gap;
    const shift = r % 2 ? period / 2 : 0;
    let d = `M${x} ${yy}`;
    for (let px = x; px < x + w; px += period) {
      d += `q${period / 4} ${-amp} ${period / 2} 0t${period / 2} 0`;
    }
    out += `<path d="${d}" transform="translate(${-shift} 0)" fill="none" stroke="currentColor" stroke-width="${stroke}"/>`;
  }
  return `<clipPath id="w${y}"><rect x="${x}" y="${y - 20}" width="${w}" height="${rows * gap + 40}"/></clipPath><g clip-path="url(#w${y})">${out}</g>`;
}

function rays(cx, cy, r1, r2, count, w, from = 0, to = 360) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = ((from + ((to - from) * i) / (count - (to - from === 360 ? 0 : 1))) * Math.PI) / 180;
    out += `<line x1="${n(cx + r1 * Math.cos(a))}" y1="${n(cy + r1 * Math.sin(a))}" x2="${n(cx + r2 * Math.cos(a))}" y2="${n(cy + r2 * Math.sin(a))}" stroke="currentColor" stroke-width="${w}"/>`;
  }
  return out;
}

const svg = (h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${h * 2}" viewBox="0 0 400 ${h}" color="currentColor">${body}</svg>`;

const petals = (cx, cy, count, len, wide, offset = 0) => {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = offset + (360 / count) * i;
    out += `<path transform="rotate(${n(a)} ${cx} ${cy})" fill="currentColor" d="M${cx} ${cy}C${cx - wide} ${cy - len * 0.45} ${cx - wide * 0.5} ${cy - len * 0.85} ${cx} ${cy - len}C${cx + wide * 0.5} ${cy - len * 0.85} ${cx + wide} ${cy - len * 0.45} ${cx} ${cy}Z"/>`;
  }
  return out;
};

function spokedWheel(cx, cy, r) {
  return ring(cx, cy, r, 9) + ring(cx, cy, r - 16, 2.5) + rays(cx, cy, 10, r - 16, 20, 2.5) + disc(cx, cy, 12);
}


/** The official TenGear logo, traced from the supplied artwork. Occupies 290 x 331 units. */
const MARK_PATH = "M0 0h42v82h165v249h-41V124H0zM83 0h207v124h-41V41H83zM83 165h42v166H83z";
function mark(x, y, h) {
  const k = h / 331;
  return `<path fill="currentColor" transform="translate(${n(x)} ${n(y)}) scale(${k.toFixed(4)})" d="${MARK_PATH}"/>`;
}

/** The wordmark as on the shirt hems: TEN bold, GEAR light. Returns markup in font units, baseline at y=0. */
function wordmarkRuns() {
  let cursor = 0;
  let out = "";
  for (const [key, str] of [["brandBold", "TEN"], ["brandLight", "GEAR"]]) {
    const { font } = fonts[key];
    for (const g of shape(key, str)) {
      const path = font.glyphToPath(g.g);
      if (path) out += `<path transform="translate(${cursor + (g.dx ?? 0)} 0)" d="${path}"/>`;
      cursor += g.ax + 30;
    }
  }
  return { body: out, width: cursor - 30 };
}

function wordmarkAt(x, baseline, width) {
  const { body, width: w } = wordmarkRuns();
  const k = width / w;
  return `<g fill="currentColor" transform="translate(${n(x)} ${n(baseline)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})">${body}</g>`;
}

/** Text around a circle, for the round badge. */
function arcText(fontKey, str, { cx, cy, r, size, spacing = 0, bottom = false }) {
  const { font, upem } = fonts[fontKey];
  const k = size / upem;
  const glyphs = shape(fontKey, str);
  const total = glyphs.reduce((sum, g) => sum + g.ax * k + spacing, -spacing);
  let cursor = -total / 2;
  let out = "";
  for (const g of glyphs) {
    const adv = g.ax * k;
    const mid = cursor + adv / 2;
    const deg = ((bottom ? -mid : mid) / r) * (180 / Math.PI);
    const radial = bottom ? r + size * 0.7 : -r;
    out += `<path fill="currentColor" transform="translate(${cx} ${cy}) rotate(${n(deg)}) translate(${n(-adv / 2)} ${n(radial)}) scale(${k.toFixed(4)} ${(-k).toFixed(4)})" d="${font.glyphToPath(g.g)}"/>`;
    cursor += adv + spacing;
  }
  return out;
}

const STAR = "M0-10l2.900 6.800 7.100.700-5.400 4.800 1.600 7.200L0 8.700l-6.200 3.800 1.600-7.200L-10-.5l7.100-.7z";
const badge = () =>
  arcText("brandBold", "TENGEAR", { cx: 200, cy: 200, r: 150, size: 46, spacing: 7 }) +
  arcText("brandBold", "LIFESTYLE", { cx: 200, cy: 200, r: 150, size: 40, spacing: 6, bottom: true }) +
  `<path fill="currentColor" transform="translate(32 215) scale(1.300)" d="${STAR}"/><path fill="currentColor" transform="translate(368 215) scale(1.300)" d="${STAR}"/>` +
  mark(133, 124, 152);

const GRAPHICS = [
  ["TenGear Mark", "TenGear", 400, mark(25, 0, 400)],
  ["TenGear Badge", "TenGear", 400, badge()],
  ["TenGear Wordmark", "TenGear", 60, wordmarkAt(10, 53, 380)],
  ["Gear Up", "TenGear", 360, mark(113, 0, 199) + text("anton", "GEAR UP", { y: 312, width: 380 }) + text("mono", "YOUR STYLE", { y: 352, width: 240 })],
  ["Kushtia Coordinates", "Places", 200, text("anton", "KUSHTIA", { y: 115, width: 380 }) + bar(10, 132, 380, 5) + text("mono", "23.90° N   89.12° E", { y: 172, width: 380 })],
  ["Dhaka Coordinates", "Places", 220, text("anton", "DHAKA", { y: 130, width: 380 }) + bar(10, 148, 380, 5) + text("mono", "23.81° N   90.41° E", { y: 190, width: 380 })],
  ["Kushtia in Bangla", "Bangla", 430, disc(200, 105, 95) + text("galada", "কুষ্টিয়া", { y: 300, width: 370 }) + waves(20, 350, 360, { rows: 4, gap: 18 })],
  ["Bangladesh", "Bangla", 340, disc(200, 115, 110) + text("hind", "বাংলাদেশ", { y: 320, width: 390 })],
  ["Cha Break", "Bangla", 460,
    text("galada", "চা", { y: 210, size: 240 }) +
    `<path fill="currentColor" d="M90 250h200v18c0 62-38 102-100 102S90 330 90 268z"/><path d="M290 270h20a30 30 0 0 1 0 60h-28" fill="none" stroke="currentColor" stroke-width="12"/>` +
    bar(60, 382, 280, 9) + text("mono", "BREAK TIME", { y: 442, width: 320 })],
  ["Monsoon", "Bangla", 430,
    Array.from({ length: 34 }, (_, i) => { const x = 18 + ((i * 47) % 364); const y = 8 + ((i * 29) % 150); return `<line x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 42}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`; }).join("") +
    text("galada", "বর্ষা", { y: 350, width: 300 }) + text("mono", "MONSOON SEASON", { y: 416, width: 340 })],
  ["Royal Bengal", "Bangla", 430,
    Array.from({ length: 9 }, (_, i) => `<path fill="currentColor" d="M${6 + i * 44} 0h30l-11 ${80 + (i % 3) * 26}q-4 10-8 0z"/>`).join("") +
    text("hind", "বাঘ", { y: 330, size: 190 }) + text("anton", "ROYAL BENGAL", { y: 415, width: 380 })],
  ["Shapla", "Nature", 430, petals(200, 170, 8, 165, 44) + `<circle cx="200" cy="170" r="30" fill="none"/>` + text("anton", "SHAPLA", { y: 415, width: 300, spacing: 0.04 })],
  ["Rickshaw Club", "Places", 460, spokedWheel(200, 170, 165) + text("anton", "RICKSHAW", { y: 410, width: 370 }) + text("mono", "CLUB. ALL ROADS.", { y: 452, width: 370 })],
  ["Gorai River", "Places", 330, waves(0, 30, 400, { rows: 7, gap: 22, amp: 10, stroke: 6, period: 66 }) + text("anton", "GORAI RIVER", { y: 280, width: 380 }) + text("mono", "KUSHTIA, BANGLADESH", { y: 322, width: 380 })],
  ["Howzat", "Sport", 430,
    bar(120, 20, 26, 250) + bar(187, 20, 26, 250) + bar(254, 20, 26, 250) + bar(116, 8, 86, 8) + bar(198, 8, 86, 8) +
    text("anton", "HOWZAT!", { y: 405, width: 380 })],
  ["Sun Over River", "Nature", 400, disc(200, 150, 120) + rays(200, 150, 138, 185, 19, 7, 180, 360) + waves(0, 300, 400, { rows: 5, gap: 22, amp: 9, stroke: 7, period: 80 })],
  ["Offline Mode", "Humour", 310,
    [0, 1, 2, 3].map((i) => (i < 1 ? bar(110 + i * 48, 170 - i * 45 - 30, 34, 30 + i * 45) : `<rect x="${112 + i * 48}" y="${172 - i * 45 - 30}" width="30" height="${28 + i * 45}" fill="none" stroke="currentColor" stroke-width="5"/>`)).join("") +
    text("anton", "OFFLINE MODE", { y: 262, width: 380 }) + text("mono", "DO NOT DISTURB", { y: 302, width: 300 })],
  ["Kushtia Time", "Humour", 240, text("marker", "No rush.", { y: 110, width: 370 }) + text("mono", "RUNNING ON KUSHTIA TIME", { y: 180, width: 380 }) + bar(70, 208, 260, 5)],
  ["Smile", "Icons", 400, ring(200, 200, 180, 22) + `<ellipse cx="140" cy="155" rx="20" ry="34" fill="currentColor"/><ellipse cx="260" cy="155" rx="20" ry="34" fill="currentColor"/><path d="M95 240c30 80 180 80 210 0" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round"/>`],
  ["Bolt", "Icons", 400, `<path fill="currentColor" d="M240 0L60 225h110l-30 175 200-250H220z"/>`],
  ["Heart", "Icons", 360, `<path fill="currentColor" d="M200 350C70 250 10 180 10 105 10 45 58 5 110 5c38 0 70 20 90 55 20-35 52-55 90-55 52 0 100 40 100 100 0 75-60 145-190 245z"/>`],
  ["Crown", "Icons", 290, `<path fill="currentColor" d="M20 250L0 60l110 80L200 0l90 140 110-80-20 190z"/>` + bar(20, 265, 360, 25)],
  ["Star", "Icons", 400, `<path fill="currentColor" d="M200 0l58 137 142 15-107 97 31 147-124-76-124 76 31-147L0 152l142-15z"/>`],
  ["Peace Rings", "Icons", 400, ring(200, 200, 186, 14) + ring(200, 200, 136, 14) + ring(200, 200, 86, 14) + disc(200, 200, 36)],
];

const extra = [
  ...extraGraphics({ text, disc, ring, bar, rays, waves, petals, mark, arcText }),
  ...trendGraphics({ text, arcText, disc, ring, bar, waves, petals }),
  ...moreGraphics({ text, arcText, disc, ring, bar, petals }),
];
const out = [
  ...GRAPHICS.map(([name, category, h, body]) => ({ name, category, aspect: Math.round((h / 400) * 1000) / 1000, svg: svg(h, body) })),
  ...extra.map((g) => ({ name: g.name, category: g.category, aspect: Math.round((g.hgt / 400) * 1000) / 1000, svg: g.svg })),
];
if (process.env.SHEET) {
  fs.writeFileSync(process.env.SHEET, `<!doctype html><body style="margin:0;background:#ddd;font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;padding:8px">${out.map((g) => `<figure style="margin:0;background:#fff;padding:6px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px"><img style="width:100%;aspect-ratio:1;object-fit:contain;background:#f4f4f4" src="data:image/svg+xml;utf8,${encodeURIComponent(g.svg.replaceAll("currentColor", "#111"))}"><img style="width:100%;aspect-ratio:1;object-fit:contain;background:#1d3d1f" src="data:image/svg+xml;utf8,${encodeURIComponent(g.svg.replaceAll("currentColor", "#f7f5ef"))}"></div><figcaption>${g.name}</figcaption></figure>`).join("")}</body>`);
}

const target = path.join(import.meta.dirname, "..", "src", "data", "graphics.json");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(out));
const wm = wordmarkRuns();
fs.writeFileSync(path.join(import.meta.dirname, "..", "src", "data", "wordmark.json"), JSON.stringify({ viewBox: `0 -715 ${wm.width} 730`, body: wm.body }));
const brandDir = path.join(import.meta.dirname, "..", "public", "brand");
fs.mkdirSync(brandDir, { recursive: true });
fs.writeFileSync(path.join(brandDir, "badge-light.svg"), svg(400, badge()).replaceAll("currentColor", "#F2F0E9"));
fs.writeFileSync(path.join(brandDir, "logo.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" fill="#0F0F0F"/><path fill="#fff" transform="translate(175 155)" d="${MARK_PATH}"/></svg>`);
console.log(`Wrote ${out.length} graphics, ${(fs.statSync(target).size / 1024).toFixed(0)} KB`);
