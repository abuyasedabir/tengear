/**
 * The second wave of starter designs: frames, Bangladesh, Islamic, sport, retro, streetwear, nature, animals,
 * family, gaming and full-colour art. Single-colour designs use currentColor so the studio can recolour them;
 * full-colour designs keep their own palette.
 */
export function extraGraphics(h) {
  const { text, disc, ring, bar, rays, waves, petals, mark } = h;
  const n = (v) => Math.round(v * 100) / 100;
  let maskId = 0;

  const F = (d, extra = "") => `<path fill="currentColor" ${extra} d="${d}"/>`;
  const S = (d, w, extra = "") => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra} d="${d}"/>`;
  const H = (d) => `<path fill="#000" d="${d}"/>`;
  const HS = (d, w) => `<path fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const HC = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`;
  /** Cuts the holes out of the shape, so the shirt shows through. */
  const knock = (shape, holes) => {
    const id = `k${maskId++}`;
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="800"><rect x="-100" y="-100" width="600" height="800" fill="#fff"/>${holes}</mask><g mask="url(#${id})">${shape}</g>`;
  };
  const mirror = (inner) => `<g transform="translate(400 0) scale(-1 1)">${inner}</g>`;
  const sym = (inner) => inner + mirror(inner);

  function starPath(cx, cy, R, r = R * 0.42, points = 5, rot = -90) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const rad = ((rot + (180 / points) * i) * Math.PI) / 180;
      const rr = i % 2 ? r : R;
      pts.push(`${n(cx + rr * Math.cos(rad))} ${n(cy + rr * Math.sin(rad))}`);
    }
    return `M${pts.join("L")}Z`;
  }
  const star = (cx, cy, R, r) => F(starPath(cx, cy, R, r));
  const poly = (cx, cy, r, sides, rot = -90) =>
    `M${Array.from({ length: sides }, (_, i) => {
      const a = ((rot + (360 / sides) * i) * Math.PI) / 180;
      return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
    }).join("L")}Z`;
  /** Petals fanned upward from a point, for flowers seen from the side. */
  const fan = (cx, cy, count, len, wide, spread, attrs) =>
    Array.from({ length: count }, (_, i) => {
      const a = -spread / 2 + (spread * i) / (count - 1);
      return `<path ${attrs} transform="rotate(${n(a)} ${cx} ${cy})" d="M${cx} ${cy}C${cx - wide} ${cy - len * 0.45} ${cx - wide * 0.5} ${cy - len * 0.85} ${cx} ${cy - len}C${cx + wide * 0.5} ${cy - len * 0.85} ${cx + wide} ${cy - len * 0.45} ${cx} ${cy}Z"/>`;
    }).join("");

  const leafD = (len, wide) => `M0 0C${n(len * 0.3)} ${-wide} ${n(len * 0.72)} ${-wide} ${len} 0C${n(len * 0.72)} ${wide} ${n(len * 0.3)} ${wide} 0 0Z`;
  const leaf = (x, y, len, wide, deg, fill = "currentColor") => `<path fill="${fill}" transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)})" d="${leafD(len, wide)}"/>`;

  /** A palm frond: a long drooping leaf. flip mirrors it for the left side. */
  const frond = (x, y, len, deg, flip = false, fill = "currentColor") =>
    `<path fill="${fill}" transform="translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""} rotate(${deg})" d="M0 0Q${n(len * 0.5)} ${n(-len * 0.3)} ${len} ${n(len * 0.14)}Q${n(len * 0.62)} ${n(-len * 0.02)} ${n(len * 0.3)} ${n(len * 0.06)}Q${n(len * 0.14)} ${n(len * 0.06)} 0 ${n(len * 0.07)}Z"/>`;
  const palm = (x, y, height, size, fill = "currentColor") => {
    const top = y - height;
    const trunk = `<path fill="${fill}" d="M${x - 12} ${y}C${x - 6} ${y - height * 0.5} ${x + 4} ${top + height * 0.25} ${x + 16} ${top}L${x + 26} ${top + 4}C${x + 16} ${top + height * 0.3} ${x + 10} ${y - height * 0.5} ${x + 10} ${y}Z"/>`;
    const fronds =
      frond(x + 20, top, size, -20, false, fill) + frond(x + 20, top, size * 0.9, 18, false, fill) + frond(x + 20, top, size * 0.75, 55, false, fill) +
      frond(x + 22, top, size, -20, true, fill) +
      frond(x + 22, top, size * 0.9, 18, true, fill) + frond(x + 22, top, size * 0.7, 58, true, fill) + frond(x + 21, top, size * 0.55, -75, false, fill);
    return trunk + fronds;
  };

  const svgDoc = (hgt, body, defs = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${hgt * 2}" viewBox="0 0 400 ${hgt}" color="currentColor">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;

  /* ---------- Pixel lettering for the gaming designs ---------- */
  const PIX = {
    G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  };
  const pixelWord = (word, x0, y0, px) => {
    let out = "";
    [...word].forEach((ch, k) => {
      const rows = PIX[ch];
      rows.forEach((row, r) => [...row].forEach((bit, c) => {
        if (bit === "1") out += `<rect x="${x0 + (k * 6 + c) * px}" y="${y0 + r * px}" width="${px}" height="${px}" fill="currentColor"/>`;
      }));
    });
    return out;
  };
  const pixelCentered = (word, y0, px) => pixelWord(word, 200 - ((word.length * 6 - 1) * px) / 2, y0, px);
  const HEART_BITS = ["0110110", "1111111", "1111111", "1111111", "0111110", "0011100", "0001000"];
  const pixelHeart = (x0, y0, px, fill = "currentColor") => {
    let out = "";
    HEART_BITS.forEach((row, r) => [...row].forEach((b, c) => {
      if (b === "1") out += `<rect x="${x0 + c * px}" y="${y0 + r * px}" width="${px}" height="${px}" fill="${fill}"/>`;
    }));
    return out;
  };

  /* ---------- Shared drawings ---------- */
  const laurel = (cx, cy, r, fill = "currentColor") => {
    let side = "";
    const stem = [];
    for (let deg = 100; deg <= 245; deg += 3) {
      const a = (deg * Math.PI) / 180;
      stem.push(`${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`);
    }
    side += `<path fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round" d="M${stem.join("L")}"/>`;
    for (let deg = 108; deg <= 240; deg += 12) {
      const a = (deg * Math.PI) / 180;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      const tangent = (Math.atan2(Math.cos(a), -Math.sin(a)) * 180) / Math.PI;
      const size = deg > 220 ? 26 : 34;
      side += leaf(x, y, size, size * 0.32, tangent - 38, fill) + leaf(x, y, size, size * 0.32, tangent + 38, fill);
    }
    const endA = (246 * Math.PI) / 180;
    side += leaf(cx + r * Math.cos(endA), cy + r * Math.sin(endA), 30, 10, (Math.atan2(Math.cos(endA), -Math.sin(endA)) * 180) / Math.PI, fill);
    return side + `<g transform="translate(${2 * cx} 0) scale(-1 1)">${side}</g>`;
  };

  const tigerParts = {
    ears: "M78 128C60 70 100 40 150 82C120 90 98 105 78 128ZM322 128C340 70 300 40 250 82C280 90 302 105 322 128Z",
    earsInner: "M92 110C88 82 108 66 132 84C116 90 102 98 92 110ZM308 110C312 82 292 66 268 84C284 90 298 98 308 110Z",
    head: "M200 72C130 72 88 112 78 168L50 190L72 206L52 236L86 246C100 300 146 346 200 354C254 346 300 300 314 246L348 236L328 206L350 190L322 168C312 112 270 72 200 72Z",
    stripes: [
      "M200 80L188 112L200 146L212 112Z",
      "M150 92Q168 112 164 140Q150 122 138 102Z", "M250 92Q232 112 236 140Q250 122 262 102Z",
      "M112 118Q132 128 140 150Q122 142 104 132Z", "M288 118Q268 128 260 150Q278 142 296 132Z",
      "M74 188Q112 192 136 210Q108 206 80 204Z", "M326 188Q288 192 264 210Q292 206 320 204Z",
      "M84 226Q116 228 140 242Q112 240 88 240Z", "M316 226Q284 228 260 242Q288 240 312 240Z",
      "M108 268Q128 266 146 276Q126 278 112 280Z", "M292 268Q272 266 254 276Q274 278 288 280Z",
      "M176 150Q186 160 184 176Q174 166 168 156Z", "M224 150Q214 160 216 176Q226 166 232 156Z",
    ],
    eyes: "M126 182Q150 162 174 182Q150 196 126 182ZM274 182Q250 162 226 182Q250 196 274 182Z",
    muzzle: "M200 214C172 214 146 236 146 266C146 298 172 316 200 318C228 316 254 298 254 266C254 236 228 214 200 214Z",
    nose: "M178 232H222Q222 246 200 260Q178 246 178 232Z",
    mouth: "M200 258V276M200 276Q186 296 168 284M200 276Q214 296 232 284",
  };

  const tigerMono = () =>
    knock(F(tigerParts.ears), H(tigerParts.earsInner)) +
    knock(F(tigerParts.head), tigerParts.stripes.map(H).join("") + H(tigerParts.eyes) + H(tigerParts.muzzle)) +
    disc(150, 181, 7) + disc(250, 181, 7) + F(tigerParts.nose) + S(tigerParts.mouth, 6) +
    [[170, 284], [160, 272], [230, 284], [240, 272], [178, 296], [222, 296]].map(([x, y]) => disc(x, y, 3.2)).join("");

  const tigerColour = () =>
    `<path fill="url(#tg)" d="${tigerParts.ears}"/><path fill="#fff3e0" d="${tigerParts.earsInner}"/>` +
    `<path fill="url(#tg)" stroke="#2b1a10" stroke-width="3" d="${tigerParts.head}"/>` +
    `<path fill="#fff7ec" d="${tigerParts.muzzle}"/>` +
    `<path fill="#fff7ec" d="M120 196Q150 212 178 200Q170 226 140 226Q122 220 120 196ZM280 196Q250 212 222 200Q230 226 260 226Q278 220 280 196Z"/>` +
    tigerParts.stripes.map((d) => `<path fill="#1d120b" d="${d}"/>`).join("") +
    `<path fill="#f6c443" stroke="#1d120b" stroke-width="3" d="${tigerParts.eyes}"/>` +
    `<ellipse cx="150" cy="181" rx="4.5" ry="9" fill="#1d120b"/><ellipse cx="250" cy="181" rx="4.5" ry="9" fill="#1d120b"/>` +
    `<circle cx="152" cy="176" r="2" fill="#fff"/><circle cx="252" cy="176" r="2" fill="#fff"/>` +
    `<path fill="#c2586a" stroke="#1d120b" stroke-width="3" d="${tigerParts.nose}"/>` +
    `<path fill="none" stroke="#1d120b" stroke-width="5" stroke-linecap="round" d="${tigerParts.mouth}"/>` +
    [[170, 284], [160, 272], [230, 284], [240, 272], [178, 296], [222, 296]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#7a5a44"/>`).join("") +
    `<path fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2" stroke-linecap="round" d="M150 282C110 276 80 280 58 292M150 292C114 292 90 302 70 318M250 282C290 276 320 280 342 292M250 292C286 292 310 302 330 318"/>`;
  const tigerDefs = `<radialGradient id="tg" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#f08a1c"/><stop offset="1" stop-color="#b8560d"/></radialGradient>`;

  const shield = "M40 36H360V196C360 318 282 390 200 428C118 390 40 318 40 196Z";

  /* ---------- The designs: [name, category, height, body, defs?] ---------- */
  const G = [
    /* Frames: made to hold your own words */
    ["Laurel Wreath", "Frames", 400, laurel(200, 190, 155)],
    ["Circle Badge Frame", "Frames", 400, ring(200, 200, 190, 8) + ring(200, 200, 174, 3) + ring(200, 200, 116, 3) + star(55, 200, 11) + star(345, 200, 11)],
    ["Shield Frame", "Frames", 440, S(shield, 14) + `<path fill="none" stroke="currentColor" stroke-width="3" transform="translate(200 232) scale(.86) translate(-200 -232)" d="${shield}"/>`],
    ["Ribbon Banner", "Frames", 170,
      F("M62 58L8 64L32 98L8 134L62 128Z") + F("M338 58L392 64L368 98L392 134L338 128Z") +
      S("M50 46Q200 14 350 46V122Q200 90 50 122Z", 8)],
    ["Vintage Label", "Frames", 260,
      `<rect x="8" y="8" width="384" height="244" rx="26" fill="none" stroke="currentColor" stroke-width="8"/>` +
      `<rect x="26" y="26" width="348" height="208" rx="14" fill="none" stroke="currentColor" stroke-width="2.5"/>` +
      star(200, 26, 13) + star(200, 234, 13) + bar(90, 24, 80, 3) + bar(230, 24, 80, 3) + bar(90, 232, 80, 3) + bar(230, 232, 80, 3)],
    ["Hexagon Frame", "Frames", 400, S(poly(200, 200, 188, 6, -90), 12) + S(poly(200, 200, 162, 6, -90), 3)],
    ["Five Stars", "Frames", 70, [0, 1, 2, 3, 4].map((i) => star(40 + i * 80, 36, 32)).join("")],

    /* Bangladesh */
    ["Shaheed Minar", "Bangladesh", 400,
      knock(disc(200, 150, 112),
        HS("M164 300V112L174 62H226L236 112V300", 26) + HS("M98 300V160H138V300", 24) + HS("M262 300V160H302V300", 24) + HS("M42 300V200H76V300", 22) + HS("M324 300V200H358V300", 22)) +
      S("M164 300V112L174 62H226L236 112V300", 11) + S("M186 104V300M200 104V300M214 104V300", 4) +
      S("M98 300V160H138V300", 10) + S("M118 168V300", 4) + S("M262 300V160H302V300", 10) + S("M282 168V300", 4) +
      S("M42 300V200H76V300", 9) + S("M324 300V200H358V300", 9) +
      bar(16, 302, 368, 12) + bar(46, 320, 308, 10) + bar(78, 336, 244, 8) + text("hind", "অমর একুশে", { y: 392, width: 210 })],
    ["Nouka", "Bangladesh", 330,
      knock(F("M206 42L330 72L312 188L206 194Z"), HS("M206 92L322 112M206 140L316 152M262 56L256 192", 4)) +
      bar(198, 30, 8, 178) +
      knock(F("M128 210Q200 140 272 210Z"), HS("M150 196Q200 150 250 196M168 206Q200 172 232 206", 3.5)) +
      F("M18 172C60 206 122 226 200 226C278 226 340 206 382 172C376 210 330 254 200 256C70 254 24 210 18 172Z") +
      waves(10, 280, 380, { rows: 3, gap: 18, amp: 7, stroke: 5, period: 54 })],
    ["Ilish", "Bangladesh", 300,
      knock(F("M28 110C78 38 250 28 320 94L382 48L366 110L382 172L320 126C250 192 78 182 28 110Z"),
        HC(76, 100, 10) + HS("M112 68Q96 110 112 152", 4) + HS("M300 104L340 88M300 116L340 132", 3) +
        Array.from({ length: 4 }, (_, r) => Array.from({ length: 7 }, (_, c) => HS(`M${140 + c * 22 + (r % 2) * 11} ${76 + r * 18}q8 9 0 18`, 2.4)).join("")).join("")) +
      disc(76, 100, 4.5) + text("galada", "ইলিশ", { y: 282, width: 150 })],
    ["Bangla Alphabet", "Bangladesh", 330,
      text("galada", "বর্ণমালা", { y: 50, width: 150 }) +
      `<rect x="14" y="76" width="372" height="242" rx="10" fill="none" stroke="currentColor" stroke-width="5"/>` +
      S("M107 76V318M200 76V318M293 76V318M14 197H386", 2.5) +
      ["অ", "আ", "ই", "ঈ"].map((c, i) => text("hind", c, { x: 60 + i * 93, y: 170, size: 82 })).join("") +
      ["ক", "খ", "গ", "ঘ"].map((c, i) => text("hind", c, { x: 60 + i * 93, y: 292, size: 82 })).join("")],
    ["Victory 1971", "Bangladesh", 340, star(200, 82, 72, 30) + text("anton", "1971", { y: 258, width: 340 }) + text("hind", "বিজয় দিবস", { y: 326, width: 230 })],
    ["Pohela Boishakh", "Bangladesh", 420,
      disc(200, 118, 58) + rays(200, 118, 74, 112, 24, 6) + text("galada", "শুভ নববর্ষ", { y: 300, width: 370 }) +
      bar(40, 352, 90, 4) + bar(270, 352, 90, 4) + text("hind", "১৪৩৩", { y: 372, width: 110 })],
    ["Cox's Bazar", "Bangladesh", 410,
      disc(262, 112, 58) + palm(104, 268, 168, 120) +
      waves(0, 270, 400, { rows: 3, gap: 17, amp: 6, stroke: 5, period: 60 }) +
      text("anton", "COX'S BAZAR", { y: 368, width: 380 }) + text("mono", "LONGEST SEA BEACH", { y: 404, width: 300 })],
    ["Tea Garden", "Bangladesh", 340,
      disc(300, 70, 34) +
      knock(F("M0 228C70 128 150 98 230 138C300 98 360 118 400 153V228Z"),
        Array.from({ length: 7 }, (_, i) => HS(`M-10 ${158 + i * 12}C80 ${128 + i * 14} 200 ${118 + i * 16} 410 ${163 + i * 10}`, 3.5)).join("")) +
      text("anton", "SYLHET", { y: 312, width: 260 }) + text("mono", "TWO LEAVES AND A BUD", { y: 338, width: 300 })],
    ["Ektara", "Bangladesh", 470,
      S("M160 300L196 62M240 300L204 62", 11) + bar(176, 46, 48, 9) + disc(200, 40, 9) +
      knock(F("M140 300H260C275 330 272 380 236 400C220 408 180 408 164 400C128 380 125 330 140 300Z"), HS("M200 300V396", 5) + HC(200, 350, 16)) +
      S("M200 62V300", 2.5) + `<ellipse cx="200" cy="404" rx="40" ry="8" fill="currentColor"/>` +
      text("galada", "লালন", { y: 462, width: 150 })],
    ["Aam", "Bangladesh", 400,
      knock(F("M200 70C292 66 342 152 332 240C322 330 252 380 182 372C102 362 60 292 80 212C95 150 128 74 200 70Z"), HS("M120 170C108 210 112 260 136 300", 9)) +
      S("M204 72C206 56 212 42 222 32", 7) +
      knock(F("M214 46C246 14 300 14 332 32C302 60 254 66 214 46Z"), HS("M222 44C258 36 294 32 324 32", 3))],
    ["Rickshaw Club Badge", "Bangladesh", 400,
      ring(200, 200, 192, 6) + h.arcText("anton", "RICKSHAW CLUB", { cx: 200, cy: 200, r: 152, size: 40, spacing: 4 }) +
      h.arcText("mono", "DHAKA · KUSHTIA", { cx: 200, cy: 200, r: 152, size: 24, spacing: 3, bottom: true }) +
      ring(200, 200, 118, 3) + ring(200, 200, 88, 7) + ring(200, 200, 72, 2) + rays(200, 200, 12, 72, 16, 2.5) + disc(200, 200, 12) + star(30, 214, 9) + star(370, 214, 9)],

    /* Islamic */
    ["Eid Mubarak", "Islamic", 390,
      knock(disc(200, 140, 112), HC(244, 112, 98)) + star(268, 140, 30, 13) +
      text("abril", "Eid Mubarak", { y: 322, width: 360 }) + text("hind", "ঈদ মোবারক", { y: 378, width: 190 })],
    ["Ramadan Lantern", "Islamic", 470,
      ring(200, 28, 15, 5) + bar(197, 42, 6, 30) +
      F("M148 112Q200 52 252 112Z") + bar(138, 112, 124, 16) +
      knock(F("M140 128H260L282 204L260 340H140L118 204Z"),
        H("M176 312V196Q176 160 200 148Q224 160 224 196V312Z") + H("M136 300V210Q136 192 150 184Q160 192 160 210V300Z") + H("M264 300V210Q264 192 250 184Q240 192 240 210V300Z")) +
      F("M200 200C214 222 218 248 200 270C182 248 186 222 200 200Z") +
      bar(128, 340, 144, 16) + F("M148 356H252L200 402Z") + text("anton", "RAMADAN KAREEM", { y: 460, width: 360 })],
    ["Mosque Skyline", "Islamic", 280,
      knock(F("M118 230V166Q118 84 200 58Q282 84 282 166V230Z"), H("M178 230V188Q178 166 200 156Q222 166 222 188V230Z")) +
      S("M200 58V30", 4) + knock(disc(200, 22, 10), HC(205, 19, 8)) +
      sym(F("M44 230V88H70V230Z") + F("M40 88L57 40L74 88Z") + bar(38, 130, 38, 8) + bar(38, 180, 38, 8) + F("M80 230V196Q80 176 99 168Q118 176 118 196V230Z")) +
      bar(0, 230, 400, 18) + bar(0, 254, 400, 6)],
    ["Crescent & Star", "Islamic", 400, knock(disc(185, 200, 170), HC(250, 168, 148)) + star(300, 200, 58, 24)],

    /* Sport */
    ["Cricket Bats", "Sport", 410,
      [-32, 32].map((deg) =>
        `<g transform="rotate(${deg} 200 200)">` +
        knock(F("M193 14H207V108H193Z"), HS("M190 34H210M190 52H210M190 70H210M190 88H210", 3)) +
        F("M188 108H212L228 124V348Q228 364 212 364H188Q172 364 172 348V124Z") + `</g>`).join("") +
      knock(disc(200, 348, 38), HS("M174 322Q196 348 174 374M226 322Q204 348 226 374", 4))],
    ["Football", "Sport", 400,
      `<clipPath id="ball"><circle cx="200" cy="200" r="182"/></clipPath>` + ring(200, 200, 186, 12) +
      F(poly(200, 200, 58, 5, -90)) +
      `<g clip-path="url(#ball)">` + [0, 1, 2, 3, 4].map((i) => {
        const a = ((-90 + 72 * i) * Math.PI) / 180;
        const b = ((-54 + 72 * i) * Math.PI) / 180;
        return S(`M${n(200 + 58 * Math.cos(a))} ${n(200 + 58 * Math.sin(a))}L${n(200 + 132 * Math.cos(a))} ${n(200 + 132 * Math.sin(a))}`, 6) +
          F(poly(n(200 + 188 * Math.cos(b)), n(200 + 188 * Math.sin(b)), 62, 5, -54 + 72 * i + 180));
      }).join("") + `</g>`],
    ["Champions", "Sport", 430,
      knock(F("M110 52H290V118C290 198 250 238 200 248C150 238 110 198 110 118Z"), H(starPath(200, 140, 44, 19))) +
      S("M112 74C52 74 52 168 132 184M288 74C348 74 348 168 268 184", 12) +
      bar(186, 248, 28, 52) + bar(140, 300, 120, 22) + bar(118, 324, 164, 28) + text("anton", "CHAMPIONS", { y: 418, width: 360 })],
    ["No Pain No Gain", "Sport", 330,
      bar(96, 82, 208, 14) + `<rect x="66" y="40" width="30" height="98" rx="6" fill="currentColor"/><rect x="304" y="40" width="30" height="98" rx="6" fill="currentColor"/>` +
      `<rect x="40" y="56" width="24" height="66" rx="5" fill="currentColor"/><rect x="336" y="56" width="24" height="66" rx="5" fill="currentColor"/>` +
      text("anton", "NO PAIN", { y: 232, size: 82 }) + text("anton", "NO GAIN", { y: 322, size: 82 })],
    ["Shuttlecock", "Sport", 430,
      knock(F("M120 40H280L236 250H164Z"), HS("M154 52L180 246M186 52L192 246M214 52L208 246M246 52L220 246M128 96H272M138 150H262", 4)) +
      F("M156 252H244V272Q244 330 200 330Q156 330 156 272Z") + bar(150, 248, 100, 10) +
      text("anton", "WINTER SMASH", { y: 410, width: 360 })],

    /* Retro */
    ["Retro Sunset", "Retro", 290,
      `<clipPath id="half"><rect x="0" y="0" width="400" height="262"/></clipPath>` +
      `<g clip-path="url(#half)">${knock(disc(200, 262, 190), H("M0 150H400V155H0Z") + H("M0 178H400V186H0Z") + H("M0 203H400V214H0Z") + H("M0 226H400V240H0Z") + H("M0 248H400V262H0Z"))}</g>` +
      bar(0, 270, 400, 8)],
    ["Stay Wild", "Retro", 430,
      `<clipPath id="circ"><circle cx="200" cy="172" r="140"/></clipPath>` + ring(200, 172, 152, 10) +
      `<g clip-path="url(#circ)">` + disc(272, 100, 26) +
      knock(F("M40 312L150 120L210 210L250 160L370 312Z"), H("M150 120L126 162L140 154L152 170L166 150L174 160Z") + H("M250 160L232 184L246 178L256 192L266 182Z")) +
      Array.from({ length: 9 }, (_, i) => F(`M${60 + i * 36} 312L${74 + i * 36} ${262 - (i % 3) * 14}L${88 + i * 36} 312Z`)).join("") + `</g>` +
      text("anton", "STAY WILD", { y: 380, width: 330 }) + text("mono", "EXPLORE MORE", { y: 420, width: 220 })],
    ["Est. 2026", "Retro", 230, text("anton", "EST.", { y: 62, width: 86 }) + bar(30, 38, 112, 4) + bar(258, 38, 112, 4) + text("anton", "2026", { y: 216, width: 340 })],
    ["Good Vibes", "Retro", 280, text("lobster", "Good Vibes", { y: 150, width: 380 }) + bar(70, 212, 70, 4) + bar(260, 212, 70, 4) + text("mono", "ONLY", { y: 226, width: 96 })],
    ["Speed Wings", "Retro", 220,
      sym(Array.from({ length: 5 }, (_, i) => {
        const y = 52 + i * 26;
        const len = 170 - i * 28;
        return F(`M168 ${y}H${180 - len + 14}Q${180 - len - 6} ${y + 2} ${180 - len + 10} ${y + 20}H168Z`);
      }).join("")) + ring(200, 112, 36, 8) + disc(200, 112, 18)],

    /* Streetwear */
    ["Main Character", "Streetwear", 300,
      star(40, 96, 22) + star(360, 96, 22) + text("anton", "MAIN", { y: 128, width: 230 }) + text("anton", "CHARACTER", { y: 222, width: 380 }) +
      bar(30, 252, 100, 4) + bar(270, 252, 100, 4) + text("mono", "ENERGY", { y: 264, width: 120 })],
    ["Barcode", "Streetwear", 250,
      (() => {
        let x = 30, out = "", seed = 7;
        while (x < 366) {
          seed = (seed * 9301 + 49297) % 233280;
          const w = 2 + Math.floor((seed / 233280) * 4) * 2;
          if (seed % 3 !== 0) out += bar(x, 20, w, 170);
          x += w + 3;
        }
        return out;
      })() + text("mono", "2026 0723 TENGEAR", { y: 236, width: 340 })],
    ["Loading", "Streetwear", 230,
      text("anton", "LOADING...", { y: 78, width: 300 }) + `<rect x="40" y="108" width="320" height="60" rx="10" fill="none" stroke="currentColor" stroke-width="8"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${56 + i * 40}" y="124" width="30" height="28" rx="3" fill="currentColor"/>`).join("") + text("mono", "PLEASE WAIT", { y: 216, width: 200 })],
    ["Sleep Not Found", "Streetwear", 270, text("anton", "404", { y: 160, width: 290 }) + bar(40, 188, 320, 6) + text("mono", "SLEEP NOT FOUND", { y: 240, width: 340 })],
    ["Paper Plane", "Streetwear", 300,
      knock(F("M20 150L380 30L280 270L196 196Z"), HS("M380 30L196 196L200 262", 6)) + F("M196 196L200 262L236 222Z") +
      S("M20 220C60 240 90 290 140 270", 4, `stroke-dasharray="10 12"`)],
    ["Dream Big", "Streetwear", 300, text("marker", "Dream", { y: 120, width: 300 }) + text("anton", "BIG", { y: 292, size: 150 })],

    /* Nature */
    ["Mountains", "Nature", 260,
      knock(F("M0 250L110 70L170 150L230 50L320 170L360 120L400 180V250Z"),
        H("M110 70L86 110L104 102L116 118L130 98Z") + H("M230 50L202 96L222 88L236 104L252 84Z") + H("M360 120L346 140L360 136L372 146Z")) + disc(340, 44, 22)],
    ["Palm Island", "Nature", 420, palm(170, 360, 250, 150) + F("M40 372Q200 320 360 372Z") + waves(0, 390, 400, { rows: 2, gap: 16, amp: 6, stroke: 5, period: 60 })],
    ["Moon Phases", "Nature", 96,
      ring(40, 48, 32, 4) + knock(disc(120, 48, 32), HC(140, 40, 30)) + F("M200 16A32 32 0 0 1 200 80Z") + ring(200, 48, 32, 4) +
      knock(disc(280, 48, 32), HC(250, 48, 18)) + disc(360, 48, 32)],
    ["Pine Forest", "Nature", 300,
      [[60, 1], [130, 1.3], [210, 1.1], [290, 1.45], [350, 0.9]].map(([x, k]) => {
        const hgt = 200 * k;
        const b = 268;
        return F(`M${x} ${b - hgt}L${x + 34 * k} ${b - hgt * 0.55}H${x + 16 * k}L${x + 46 * k} ${b - hgt * 0.15}H${x + 6 * k}V${b}H${x - 6 * k}V${b - hgt * 0.15}H${x - 46 * k}L${x - 16 * k} ${b - hgt * 0.55}H${x - 34 * k}Z`);
      }).join("") + bar(0, 268, 400, 8) + disc(330, 50, 20)],
    ["Leaf Branch", "Nature", 400,
      S("M200 390C190 300 210 180 200 20", 6) +
      [60, 110, 160, 210, 260, 310].map((y, i) => leaf(200, y + 10, 110 - i * 8, 30 - i * 2, i % 2 ? -150 : -30)).join("") + leaf(200, 26, 60, 18, -90)],

    /* Animals */
    ["Tiger Face", "Animals", 400, tigerMono()],
    ["Cat", "Animals", 400,
      knock(F("M140 92L150 30L184 70Q200 66 216 70L250 30L260 92C282 110 288 150 270 178C292 210 314 270 300 330C292 370 260 388 200 388C140 388 108 370 100 330C86 270 108 210 130 178C112 150 118 110 140 92Z"),
        H("M160 128Q172 114 184 128Q172 140 160 128Z") + H("M216 128Q228 114 240 128Q228 140 216 128Z") + H("M192 150H208L200 160Z") + HS("M176 306C188 330 212 330 224 306", 4)) +
      S("M296 352C356 352 370 280 330 250", 16)],
    ["Paw Print", "Animals", 380,
      F("M200 190C250 190 300 240 300 290C300 340 260 360 230 350C214 344 186 344 170 350C140 360 100 340 100 290C100 240 150 190 200 190Z") +
      `<ellipse cx="80" cy="170" rx="38" ry="50" transform="rotate(-25 80 170)" fill="currentColor"/><ellipse cx="320" cy="170" rx="38" ry="50" transform="rotate(25 320 170)" fill="currentColor"/>` +
      `<ellipse cx="150" cy="80" rx="40" ry="56" transform="rotate(-8 150 80)" fill="currentColor"/><ellipse cx="250" cy="80" rx="40" ry="56" transform="rotate(8 250 80)" fill="currentColor"/>`],
    ["Butterfly", "Animals", 340,
      knock(sym(F("M194 150C160 60 80 20 30 40C0 60 30 150 90 176C120 186 160 180 194 170Z") + F("M194 182C150 186 90 210 80 260C74 300 120 320 150 300C176 282 190 240 196 200Z")),
        sym(HC(90, 90, 20) + HC(60, 130, 10) + HC(130, 250, 14) + HS("M190 160C150 120 110 100 60 80", 3))) +
      `<rect x="192" y="120" width="16" height="170" rx="8" fill="currentColor"/>` + S("M196 124C190 90 176 70 160 60M204 124C210 90 224 70 240 60", 4)],
    ["Owl", "Animals", 410,
      knock(F("M110 90L140 130Q200 110 260 130L290 90L300 170C320 240 300 330 200 370C100 330 80 240 100 170Z"),
        HC(155, 180, 36) + HC(245, 180, 36) + sym(HS("M130 270Q150 290 140 320M150 250Q172 274 164 304", 4))) +
      disc(155, 182, 16) + disc(245, 182, 16) + F("M186 212H214L200 240Z") + S("M170 368V392M200 372V396M230 368V392", 7)],

    /* Love and family */
    ["Heartbeat", "Love", 320,
      S("M200 300C80 210 20 150 20 96C20 50 56 18 100 18C140 18 170 40 200 76C230 40 260 18 300 18C344 18 380 50 380 96C380 150 320 210 200 300Z", 14) +
      S("M0 160H120L146 110L176 210L210 90L236 170L256 160H400", 10)],
    ["Best Friends", "Love", 270,
      F(starPath(40, 78, 18)) + F(starPath(360, 78, 18)) + text("anton", "BEST", { y: 112, width: 240 }) + text("anton", "FRIENDS", { y: 206, width: 380 }) + text("mono", "FOREVER", { y: 256, width: 160 })],
    ["Best Abbu Ever", "Family", 330, text("anton", "BEST", { y: 70, width: 150 }) + text("galada", "আব্বু", { y: 222, width: 230 }) + text("anton", "EVER", { y: 322, width: 140 })],
    ["Best Ammu Ever", "Family", 330, text("anton", "BEST", { y: 70, width: 150 }) + text("galada", "আম্মু", { y: 222, width: 230 }) + text("anton", "EVER", { y: 322, width: 140 })],
    ["Squad", "Family", 230, star(30, 120, 20) + star(370, 120, 20) + text("anton", "SQUAD", { y: 160, width: 290 }) + text("mono", "ONE TEAM · ONE DREAM", { y: 214, width: 340 })],

    /* Gaming */
    ["Game Controller", "Gaming", 270,
      knock(F("M110 50H290C350 50 380 110 392 180C400 230 380 262 350 262C320 262 300 230 280 200H120C100 230 80 262 50 262C20 262 0 230 8 180C20 110 50 50 110 50Z"),
        H("M96 100H120V124H144V148H120V172H96V148H72V124H96Z") + HC(290, 112, 13) + HC(320, 138, 13) + HC(260, 138, 13) + HC(290, 164, 13) +
        `<rect x="170" y="128" width="26" height="10" rx="5" fill="#000"/><rect x="204" y="128" width="26" height="10" rx="5" fill="#000"/>`)],
    ["Pixel Heart", "Gaming", 300, pixelHeart(81, 0, 34) + pixelCentered("PLAY", 258, 6)],
    ["Game Over", "Gaming", 270, pixelCentered("GAME", 0, 16) + pixelCentered("OVER", 148, 16)],
    ["Eat Sleep Game Repeat", "Gaming", 340,
      text("anton", "EAT", { y: 76, size: 76 }) + text("anton", "SLEEP", { y: 160, size: 76 }) + text("anton", "GAME", { y: 244, size: 76 }) + text("mono", "REPEAT", { y: 300, width: 200 }) + S("M100 322H300", 4)],

    /* TenGear */
    ["TenGear Stamp", "TenGear", 400,
      ring(200, 200, 190, 10) + ring(200, 200, 168, 3) + h.arcText("brandBold", "DESIGNED BY YOU", { cx: 200, cy: 200, r: 130, size: 30, spacing: 5 }) +
      h.arcText("brandBold", "KUSHTIA · BD", { cx: 200, cy: 200, r: 130, size: 26, spacing: 5, bottom: true }) + mark(152, 146, 108) + star(40, 212, 9) + star(360, 212, 9)],
  ];

  /* ---------- Full colour artwork ---------- */
  const C = [
    ["Sunset Palms", 400,
      `<clipPath id="c"><circle cx="200" cy="200" r="190"/></clipPath>` +
      `<g clip-path="url(#c)"><rect width="400" height="400" fill="url(#sky)"/>` +
      knock(`<circle cx="200" cy="236" r="96" fill="url(#sun)"/>`, H("M0 222H400V228H0Z") + H("M0 240H400V248H0Z") + H("M0 260H400V270H0Z")) +
      `<rect y="268" width="400" height="140" fill="url(#sea)"/>` +
      [282, 300, 322, 348].map((y, i) => `<rect x="${150 + i * 6}" y="${y}" width="${100 - i * 12}" height="4" rx="2" fill="#ffd27a" opacity="${0.8 - i * 0.15}"/>`).join("") +
      palm(70, 300, 210, 120, "#2a1240") + palm(300, 320, 170, 100, "#2a1240") + `</g>` +
      `<circle cx="200" cy="200" r="190" fill="none" stroke="#2a1240" stroke-width="8"/>`,
      `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2a86"/><stop offset=".45" stop-color="#e2557a"/><stop offset=".7" stop-color="#ff9e57"/></linearGradient>
       <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient>
       <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f8f"/><stop offset="1" stop-color="#1b1d4f"/></linearGradient>`],
    ["Flag Heart", 360,
      `<path fill="url(#g)" d="M200 340C80 250 14 180 14 108C14 52 58 16 108 16C148 16 178 38 200 72C222 38 252 16 292 16C342 16 386 52 386 108C386 180 320 250 200 340Z"/>` +
      `<circle cx="184" cy="160" r="78" fill="url(#r)"/>` +
      `<path fill="#fff" opacity=".22" d="M60 70C80 40 120 34 150 50C120 56 90 76 76 110C66 100 58 86 60 70Z"/>`,
      `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b8a5f"/><stop offset="1" stop-color="#005237"/></linearGradient>
       <radialGradient id="r" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ff5468"/><stop offset="1" stop-color="#d81f36"/></radialGradient>`],
    ["Rickshaw Flower", 400,
      [45, 135, 225, 315].map((a) => `<path fill="#1f9d55" stroke="#123" stroke-width="3" transform="rotate(${a} 200 200)" d="M200 200C230 140 300 120 360 130C340 190 280 230 200 200Z"/>`).join("") +
      petals(200, 200, 12, 150, 46, 15).replaceAll('fill="currentColor"', 'fill="#e8336d" stroke="#2a0f1a" stroke-width="3"') +
      petals(200, 200, 8, 110, 40, 0).replaceAll('fill="currentColor"', 'fill="#ffc531" stroke="#2a0f1a" stroke-width="3"') +
      petals(200, 200, 6, 72, 30, 30).replaceAll('fill="currentColor"', 'fill="#27b6e8" stroke="#2a0f1a" stroke-width="3"') +
      `<circle cx="200" cy="200" r="30" fill="#d7263d" stroke="#2a0f1a" stroke-width="3"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return `<circle cx="${n(200 + 44 * Math.cos(a))}" cy="${n(200 + 44 * Math.sin(a))}" r="4" fill="#fff"/>`; }).join("") +
      `<circle cx="200" cy="200" r="10" fill="#ffe27a"/>`],
    ["Night Mountains", 400,
      `<clipPath id="c"><circle cx="200" cy="200" r="190"/></clipPath><g clip-path="url(#c)"><rect width="400" height="400" fill="url(#ns)"/>` +
      [[60, 70], [120, 40], [330, 60], [280, 110], [90, 140], [180, 90], [350, 150], [40, 200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".9"/>`).join("") +
      `<circle cx="270" cy="120" r="40" fill="#fdf1c7"/><circle cx="256" cy="110" r="8" fill="#e9d9a2"/><circle cx="282" cy="134" r="5" fill="#e9d9a2"/>` +
      `<path fill="#5b6bbf" d="M0 300L80 190L140 250L220 150L310 260L360 210L400 250V400H0Z"/>` +
      `<path fill="#fff" opacity=".85" d="M220 150L200 176L214 172L224 184L238 168Z"/>` +
      `<path fill="#3a468f" d="M0 330L100 250L170 300L250 230L330 300L400 270V400H0Z"/>` +
      Array.from({ length: 10 }, (_, i) => `<path fill="#1c2257" d="M${i * 44} 400V${360 - (i % 3) * 14}L${i * 44 + 16} ${300 - (i % 4) * 12}L${i * 44 + 32} ${360 - (i % 3) * 14}V400Z"/>`).join("") +
      `<rect y="372" width="400" height="40" fill="#1c2257"/></g><circle cx="200" cy="200" r="190" fill="none" stroke="#1c2257" stroke-width="8"/>`,
      `<linearGradient id="ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1640"/><stop offset=".7" stop-color="#4b2f7a"/><stop offset="1" stop-color="#b0558a"/></linearGradient>`],
    ["Royal Bengal Tiger", 400, tigerColour(), tigerDefs],
    ["Retro Wave", 360,
      knock(`<circle cx="200" cy="170" r="130" fill="url(#rw)"/>`, H("M0 176H400V182H0Z") + H("M0 198H400V206H0Z") + H("M0 222H400V232H0Z") + H("M0 248H400V260H0Z") + H("M0 274H400V300H0Z")) +
      `<g stroke="#ff3cac" stroke-width="3" fill="none">` +
      [282, 296, 314, 336, 360].map((y) => `<path d="M0 ${y}H400"/>`).join("") +
      [-260, -160, -80, 0, 80, 160, 260].map((dx) => `<path d="M${200 + dx * 0.25} 276L${200 + dx * 1.6} 360"/>`).join("") + `</g>`,
      `<linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe259"/><stop offset=".55" stop-color="#ff7a59"/><stop offset="1" stop-color="#ff3cac"/></linearGradient>`],
    ["Cha Cup", 400,
      `<path fill="none" stroke="#c9c2b6" stroke-width="9" stroke-linecap="round" d="M160 120C140 90 180 70 160 40M200 110C180 80 220 60 200 26M240 120C220 90 260 70 240 40"/>` +
      `<ellipse cx="200" cy="330" rx="170" ry="38" fill="#e7e1d6"/><ellipse cx="200" cy="322" rx="170" ry="34" fill="#fffaf1" stroke="#b9ad9a" stroke-width="3"/>` +
      `<path fill="none" stroke="url(#cup)" stroke-width="20" d="M300 190C350 190 360 260 296 268"/>` +
      `<path fill="url(#cup)" stroke="#8a5a3c" stroke-width="3" d="M90 160H310C310 250 270 316 200 316C130 316 90 250 90 160Z"/>` +
      `<ellipse cx="200" cy="160" rx="110" ry="22" fill="#7b3f1d" stroke="#8a5a3c" stroke-width="3"/><ellipse cx="180" cy="156" rx="40" ry="6" fill="#a8622f" opacity=".7"/>` +
      text("galada", "চা", { x: 200, y: 268, size: 80 }).replace('fill="currentColor"', 'fill="#8a5a3c"') +
      `<path fill="#fff" opacity=".35" d="M108 180C110 230 128 270 160 296C130 280 108 240 104 182Z"/>`,
      `<linearGradient id="cup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7d9a8"/><stop offset=".5" stop-color="#fff1d6"/><stop offset="1" stop-color="#e2b77c"/></linearGradient>`],
    ["Shapla Bloom", 400,
      `<ellipse cx="110" cy="330" rx="100" ry="34" fill="#2e8b57"/><path fill="#fff" opacity=".2" d="M110 330L40 316"/><ellipse cx="300" cy="346" rx="90" ry="28" fill="#3aa36a"/>` +
      `<path d="M110 330L60 318" stroke="#1e6b40" stroke-width="3"/><path d="M300 346L350 336" stroke="#257a4b" stroke-width="3"/>` +
      fan(200, 290, 9, 200, 46, 150, 'fill="url(#pk)" stroke="#a3245b" stroke-width="2.5"') +
      fan(200, 290, 7, 150, 38, 100, 'fill="#ffd1e3" stroke="#c03a74" stroke-width="2.5"') +
      `<circle cx="200" cy="274" r="24" fill="#ffc531" stroke="#c98a00" stroke-width="3"/>`,
      `<linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7fb0"/><stop offset="1" stop-color="#e2407f"/></linearGradient>`],
    ["Ringed Planet", 360,
      [[40, 50], [350, 40], [70, 300], [330, 310], [370, 180], [24, 180]].map(([x, y]) => `<path fill="#ffe27a" d="${starPath(x, y, 9, 3.5, 4, -90)}"/>`).join("") +
      `<ellipse cx="200" cy="190" rx="180" ry="44" fill="none" stroke="#f6a04d" stroke-width="12" transform="rotate(-14 200 190)"/>` +
      `<circle cx="200" cy="180" r="110" fill="url(#pl)"/><path fill="#fff" opacity=".12" d="M110 150C140 120 200 104 260 116C200 120 150 140 112 176Z"/>` +
      `<path d="M96 160Q200 130 304 160M92 196Q200 170 308 196" stroke="#2a2a6b" stroke-opacity=".35" stroke-width="10" fill="none"/>` +
      `<clipPath id="front"><rect x="0" y="190" width="400" height="200"/></clipPath>` +
      `<ellipse cx="200" cy="190" rx="180" ry="44" fill="none" stroke="#ffbf6b" stroke-width="12" transform="rotate(-14 200 190)" clip-path="url(#front)"/>`,
      `<radialGradient id="pl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9d8cff"/><stop offset=".6" stop-color="#5a46d6"/><stop offset="1" stop-color="#2a1f7a"/></radialGradient>`],
    ["Juicy Mango", 400,
      `<path fill="url(#mg)" stroke="#7a4b00" stroke-width="3" d="M200 70C292 66 342 152 332 240C322 330 252 380 182 372C102 362 60 292 80 212C95 150 128 74 200 70Z"/>` +
      `<path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round" d="M120 170C108 210 112 260 136 300"/>` +
      `<path fill="none" stroke="#5b3a12" stroke-width="7" stroke-linecap="round" d="M204 72C206 56 212 42 222 32"/>` +
      `<path fill="#3c9a3c" stroke="#215c21" stroke-width="3" d="M214 46C246 14 300 14 332 32C302 60 254 66 214 46Z"/><path fill="none" stroke="#215c21" stroke-width="2.5" d="M222 44C258 36 294 32 324 32"/>`,
      `<radialGradient id="mg" cx=".7" cy=".75" r=".9"><stop offset="0" stop-color="#ff6b3d"/><stop offset=".45" stop-color="#ffb627"/><stop offset=".85" stop-color="#b8d235"/></radialGradient>`],
  ];

  return [
    ...G.map(([name, category, hgt, body]) => ({ name, category, hgt, svg: svgDoc(hgt, body) })),
    ...C.map(([name, hgt, body, defs]) => ({ name, category: "Full colour", hgt, svg: svgDoc(hgt, body, defs) })),
  ];
}
