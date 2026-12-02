/**
 * The third wave of starter designs, after the styles that were trending for T-shirts in 2026:
 * 70s retro, repeated-word typography, Y2K pixel art, cosmic, food art, outdoor (gorpcore), 3D lettering,
 * vintage varsity, eco and cause tees, and small minimal chest prints. All original artwork with a local twist.
 * Single-colour designs use currentColor so the studio can recolour them; full-colour designs keep their palette.
 */
export function trendGraphics(h) {
  const { text, arcText, disc, ring, bar, waves, petals } = h;
  const n = (v) => Math.round(v * 100) / 100;

  const doc = (hgt, body, defs = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${hgt * 2}" viewBox="0 0 400 ${hgt}" color="currentColor">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;

  /** Text drawn as an outline `px` units thick instead of filled. */
  const outline = (svg, px) => {
    const scale = Number(svg.match(/scale\(([\d.]+)/)[1]);
    return svg.replace('fill="currentColor"', `fill="none" stroke="currentColor" stroke-width="${n(px / scale)}" stroke-linejoin="round"`);
  };
  /** Full-colour text with a dark edge, so it reads on light and dark shirts alike. */
  const inked = (svg, fill, edge, px) => {
    const scale = Number(svg.match(/scale\(([\d.]+)/)[1]);
    return svg.replace('fill="currentColor"', `fill="${fill}" stroke="${edge}" stroke-width="${n(px / scale)}" stroke-linejoin="round" paint-order="stroke"`);
  };
  /** A four-point Y2K sparkle. */
  const sparkle = (cx, cy, r) => `<path fill="currentColor" d="M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z"/>`;
  const pixels = (rows, x0, y0, cell) =>
    rows.flatMap((row, r) => [...row].map((c, i) => (c === "X" ? `<rect x="${x0 + i * cell}" y="${y0 + r * cell}" width="${cell + 0.4}" height="${cell + 0.4}" fill="currentColor"/>` : ""))).join("");
  const daisy = (cx, cy, s) =>
    petals(cx, cy, 10, 30 * s, 9 * s).replaceAll('fill="currentColor"', 'fill="#fff7e6" stroke="#3b2414" stroke-width="2"') +
    `<circle cx="${cx}" cy="${cy}" r="${9 * s}" fill="#f2b541" stroke="#3b2414" stroke-width="2"/>`;
  const star5 = (cx, cy, R) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = ((-90 + 36 * i) * Math.PI) / 180;
      const r = i % 2 ? R * 0.42 : R;
      pts.push(`${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`);
    }
    return `<path fill="currentColor" d="M${pts.join("L")}Z"/>`;
  };

  const list = [];
  const add = (name, hgt, body, defs) => list.push({ name, category: "Trending", hgt, svg: doc(hgt, body, defs) });

  /* 70s retro: a rainbow arch with groovy lettering. */
  add("Stay Groovy", 380,
    ["#c4512b", "#e8892f", "#f2b541", "#2f8f83"].map((c, i) => `<path fill="none" stroke="${c}" stroke-width="27" d="M${40 + i * 27} 250A${160 - i * 27} ${160 - i * 27} 0 0 1 ${360 - i * 27} 250"/>`).join("") +
      daisy(60, 268, 1) + daisy(340, 268, 1) +
      inked(text("shrikhand", "Stay Groovy", { y: 345, width: 370 }), "#fff7e6", "#3b2414", 12));

  /* Repeated-word typography: one line solid, the rest as outlines. */
  add("One More Cup", 400,
    [0, 1, 2, 3, 4].map((i) => {
      const t = text("anton", "ONE MORE CUP", { y: 62 + i * 66, width: 380 });
      return i === 2 ? t : outline(t, 2.6);
    }).join("") + bar(60, 362, 280, 4) + text("mono", "CHA. ALWAYS CHA.", { y: 394, width: 230 }));

  /* Y2K pixel art. */
  add("Pixel Dreams", 350,
    pixels([".XX...XX.", "XXXX.XXXX", "XXXXXXXXX", "XXXXXXXXX", ".XXXXXXX.", "..XXXXX..", "...XXX...", "....X...."], 137, 8, 14) +
      sparkle(70, 50, 26) + sparkle(330, 90, 20) + sparkle(100, 128, 12) +
      text("pixel", "DREAMS", { y: 210, width: 360 }) +
      text("pixel", "LOADING...", { y: 258, width: 200 }) +
      `<rect x="62" y="282" width="276" height="50" fill="none" stroke="currentColor" stroke-width="6"/>` +
      [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${76 + i * 36}" y="296" width="26" height="22" fill="currentColor"/>`).join(""));

  /* Cosmic: a crescent moon inside a round badge. */
  add("Night Owl Society", 400,
    `<mask id="moon" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><rect width="400" height="400" fill="#fff"/><circle cx="236" cy="176" r="74" fill="#000"/></mask>` +
      `<circle cx="200" cy="200" r="88" fill="currentColor" mask="url(#moon)"/>` +
      star5(262, 236, 14) + star5(292, 196, 8) + star5(120, 134, 7) + star5(282, 140, 6) + sparkle(140, 262, 10) +
      ring(200, 200, 132, 4) + ring(200, 200, 192, 6) +
      arcText("anton", "NIGHT OWL SOCIETY", { cx: 200, cy: 200, r: 146, size: 36, spacing: 4 }) +
      arcText("mono", "AWAKE SINCE 2 AM", { cx: 200, cy: 200, r: 146, size: 24, spacing: 3, bottom: true }) +
      star5(42, 210, 8) + star5(358, 210, 8));

  /* Food art: Bangladesh's favourite street snack. */
  const ball = (cx, cy, r) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#fk)" stroke="#6e4210" stroke-width="3.5"/>` +
    `<path fill="none" stroke="#fff4d6" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" d="M${cx - r * 0.55} ${cy - r * 0.2}Q${cx - r * 0.45} ${cy - r * 0.6} ${cx - r * 0.05} ${cy - r * 0.68}"/>`;
  add("Fuchka Fan Club", 400,
    ball(132, 150, 52) + ball(268, 150, 52) + ball(200, 122, 58) +
      `<ellipse cx="200" cy="96" rx="22" ry="13" fill="#6b3e1f" stroke="#3b2414" stroke-width="3"/>` +
      `<path fill="#2a9d8f" stroke="#1d3b37" stroke-width="4" d="M52 170H348C344 250 282 290 200 290C118 290 56 250 52 170Z"/>` +
      `<path fill="none" stroke="#f2b541" stroke-width="7" d="M70 200H330"/>` +
      `<path fill="none" stroke="#f2b541" stroke-width="7" stroke-dasharray="4 14" stroke-linecap="round" d="M92 228H308"/>` +
      `<rect x="44" y="160" width="312" height="18" rx="9" fill="#38b2a3" stroke="#1d3b37" stroke-width="4"/>` +
      inked(text("anton", "FUCHKA", { y: 350, width: 300 }), "#ffd166", "#2b1a0e", 9) +
      `<rect x="112" y="364" width="176" height="34" rx="17" fill="#2a9d8f" stroke="#1d3b37" stroke-width="4"/>` +
      text("mono", "FAN CLUB", { y: 389, width: 128 }).replace('fill="currentColor"', 'fill="#fff7e6"'), `<radialGradient id="fk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".6" stop-color="#e9a944"/><stop offset="1" stop-color="#b8741f"/></radialGradient>`);

  /* Outdoor gear look: a trail badge with contour lines. */
  add("Sajek Trail Co.", 420,
    `<rect x="16" y="16" width="368" height="388" rx="26" fill="none" stroke="currentColor" stroke-width="8"/>` +
      `<mask id="snow" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="420"><rect width="400" height="420" fill="#fff"/><path fill="#000" d="M150 88L128 122L142 116L152 128L164 114L174 120Z"/><path fill="#000" d="M262 120L246 146L256 142L264 152L272 140L280 146Z"/></mask>` +
      `<path fill="currentColor" mask="url(#snow)" d="M40 216L150 88L206 156L262 120L360 216Z"/>` +
      disc(306, 82, 22) +
      [0, 1, 2].map((i) => `<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M44 ${236 + i * 18}C110 ${222 + i * 18} 150 ${252 + i * 18} 210 ${238 + i * 18}S320 ${224 + i * 18} 356 ${236 + i * 18}"/>`).join("") +
      text("anton", "SAJEK VALLEY", { y: 350, width: 320 }) +
      text("mono", "TRAIL CO. 23.38N 92.29E", { y: 386, width: 300 }));

  /* 3D lettering. */
  add("No Drama", 360,
    text("bungeeShade", "NO", { y: 140, width: 190 }) + text("bungeeShade", "DRAMA", { y: 282, width: 380 }) +
      sparkle(60, 70, 22) + sparkle(340, 60, 16) + text("mono", "JUST GOOD VIBES", { y: 338, width: 250 }));

  /* Vintage varsity. */
  add("Kushtia Athletic", 420,
    arcText("abril", "KUSHTIA", { cx: 200, cy: 380, r: 270, size: 74, spacing: 6 }) +
      outline(text("anton", "26", { x: 208, y: 318, width: 150 }), 4) + text("anton", "26", { y: 310, width: 150 }) +
      star5(80, 250, 16) + star5(320, 250, 16) +
      bar(40, 346, 320, 4) + text("mono", "ATHLETIC DEPT. EST. 1869", { y: 392, width: 330 }));

  /* Eco and cause: protect the mangrove forest and its tiger. */
  add("Save the Sundarbans", 400,
    ring(200, 200, 190, 8) +
      arcText("anton", "SAVE THE SUNDARBANS", { cx: 200, cy: 200, r: 152, size: 34, spacing: 3 }) +
      arcText("mono", "HOME OF THE TIGER", { cx: 200, cy: 200, r: 152, size: 22, spacing: 3, bottom: true }) +
      `<clipPath id="sb"><circle cx="200" cy="200" r="126"/></clipPath><g clip-path="url(#sb)">` +
      disc(268, 150, 30) +
      `<path fill="currentColor" d="M100 160C88 126 116 98 148 108C156 80 196 74 214 98C240 84 272 104 264 132C290 142 288 178 262 184H112C92 182 88 168 100 160Z"/>` +
      `<path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" d="M186 180V240M186 214C170 222 156 240 150 262M186 214C204 224 218 242 222 262M186 236C176 244 168 256 166 268M186 236C196 246 204 256 206 268"/>` +
      waves(60, 270, 280, { rows: 4, gap: 18, amp: 6, stroke: 5, period: 46 }) + `</g>`);

  /* Minimal chest print in Bangla: "stay calm". */
  add("Shanto Thakun", 220,
    text("galada", "শান্ত থাকুন", { y: 118, width: 340 }) +
      `<path fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" d="M110 150C160 136 240 136 290 150"/>` +
      `<path fill="currentColor" d="M290 150C300 132 322 128 336 134C326 150 306 156 290 150Z"/>` +
      text("mono", "STAY CALM", { y: 200, width: 150 }));

  return list;
}
