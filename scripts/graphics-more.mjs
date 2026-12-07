/**
 * The fourth wave of starter designs, so nobody runs short of building blocks in the studio: basic shapes,
 * lines and arrows, textures, badges, sky and weather, music, food, travel, sport, occasions, quotes, and faces.
 * Everything is single colour (currentColor), so the studio can recolour it. Cut-outs use masks, so the shirt
 * shows through them.
 */
export function moreGraphics(h) {
  const { text, arcText, disc, ring, bar } = h;
  const n = (v) => Math.round(v * 100) / 100;
  let maskId = 0;

  const doc = (hgt, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${hgt * 2}" viewBox="0 0 400 ${hgt}" color="currentColor">${body}</svg>`;
  const F = (d, extra = "") => `<path fill="currentColor" ${extra} d="${d}"/>`;
  const S = (d, w, extra = "") => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra} d="${d}"/>`;
  const H = (d) => `<path fill="#000" d="${d}"/>`;
  const HS = (d, w) => `<path fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const HC = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`;
  const HR = (x, y, w, hh, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}" fill="#000"/>`;
  const holeText = (svg) => svg.replace('fill="currentColor"', 'fill="#000"');
  const rect = (x, y, w, hh, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}" fill="currentColor"/>`;
  const ell = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="currentColor"/>`;
  /** Cuts the holes out of the shape, so the shirt shows through. */
  const knock = (shape, holes) => {
    const id = `m${maskId++}`;
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="600" height="800"><rect x="-100" y="-100" width="600" height="800" fill="#fff"/>${holes}</mask><g mask="url(#${id})">${shape}</g>`;
  };
  const outlineText = (svg, px) => {
    const scale = Number(svg.match(/scale\(([\d.]+)/)[1]);
    return svg.replace('fill="currentColor"', `fill="none" stroke="currentColor" stroke-width="${n(px / scale)}" stroke-linejoin="round"`);
  };

  const pts = (cx, cy, r, count, rot = -90) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((rot + (360 / count) * i) * Math.PI) / 180;
      return [n(cx + r * Math.cos(a)), n(cy + r * Math.sin(a))];
    });
  const poly = (cx, cy, r, sides, rot = -90) => `M${pts(cx, cy, r, sides, rot).map((p) => p.join(" ")).join("L")}Z`;
  const starD = (cx, cy, R, r = R * 0.42, points = 5, rot = -90) => {
    const out = [];
    for (let i = 0; i < points * 2; i++) {
      const a = ((rot + (180 / points) * i) * Math.PI) / 180;
      const rr = i % 2 ? r : R;
      out.push(`${n(cx + rr * Math.cos(a))} ${n(cy + rr * Math.sin(a))}`);
    }
    return `M${out.join("L")}Z`;
  };
  const star = (cx, cy, R, r) => F(starD(cx, cy, R, r));
  const sparkleD = (cx, cy, r) => `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
  const sparkle = (cx, cy, r) => F(sparkleD(cx, cy, r));
  const heartD = (cx, cy, s) =>
    `M${cx} ${n(cy + 172 * s)}C${n(cx - 130 * s)} ${n(cy + 72 * s)} ${n(cx - 190 * s)} ${n(cy + 2 * s)} ${n(cx - 190 * s)} ${n(cy - 73 * s)}C${n(cx - 190 * s)} ${n(cy - 133 * s)} ${n(cx - 142 * s)} ${n(cy - 173 * s)} ${n(cx - 90 * s)} ${n(cy - 173 * s)}C${n(cx - 52 * s)} ${n(cy - 173 * s)} ${n(cx - 20 * s)} ${n(cy - 153 * s)} ${cx} ${n(cy - 118 * s)}C${n(cx + 20 * s)} ${n(cy - 153 * s)} ${n(cx + 52 * s)} ${n(cy - 173 * s)} ${n(cx + 90 * s)} ${n(cy - 173 * s)}C${n(cx + 142 * s)} ${n(cy - 173 * s)} ${n(cx + 190 * s)} ${n(cy - 133 * s)} ${n(cx + 190 * s)} ${n(cy - 73 * s)}C${n(cx + 190 * s)} ${n(cy + 2 * s)} ${n(cx + 130 * s)} ${n(cy + 72 * s)} ${cx} ${n(cy + 172 * s)}Z`;
  const cloud = (cx, cy, s) => disc(n(cx - 70 * s), n(cy + 10 * s), n(52 * s)) + disc(n(cx - 10 * s), n(cy - 30 * s), n(72 * s)) + disc(n(cx + 70 * s), n(cy + 5 * s), n(58 * s)) + rect(n(cx - 120 * s), n(cy + 10 * s), n(250 * s), n(52 * s), n(26 * s));
  /** An arc drawn clockwise from a0 to a1 (degrees) with an arrow head at the end. */
  const arcArrow = (cx, cy, r, a0, a1, w) => {
    const rad = (d) => (d * Math.PI) / 180;
    const p = (a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    const [ex, ey] = p(a1);
    const dir = [-Math.sin(rad(a1)), Math.cos(rad(a1))];
    const perp = [Math.cos(rad(a1)), Math.sin(rad(a1))];
    const head = w * 1.6;
    const tip = [ex + dir[0] * head, ey + dir[1] * head];
    const b1 = [ex + perp[0] * head, ey + perp[1] * head];
    const b2 = [ex - perp[0] * head, ey - perp[1] * head];
    const large = a1 - a0 > 180 ? 1 : 0;
    return S(`M${n(x0)} ${n(y0)}A${r} ${r} 0 ${large} 1 ${n(x1)} ${n(y1)}`, w) + F(`M${n(tip[0])} ${n(tip[1])}L${n(b1[0])} ${n(b1[1])}L${n(b2[0])} ${n(b2[1])}Z`);
  };
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  /** A smooth closed shape through points, using midpoints as anchors. */
  const smooth = (points) => {
    const mid = (a, b) => [n((a[0] + b[0]) / 2), n((a[1] + b[1]) / 2)];
    let d = `M${mid(points.at(-1), points[0]).join(" ")}`;
    points.forEach((p, i) => {
      const m = mid(p, points[(i + 1) % points.length]);
      d += `Q${n(p[0])} ${n(p[1])} ${m.join(" ")}`;
    });
    return d + "Z";
  };

  const list = [];
  const add = (category, name, hgt, body) => list.push({ name, category, hgt, svg: doc(hgt, body) });

  /* ---------- Shapes ---------- */
  const SH = "Shapes";
  add(SH, "Circle", 400, disc(200, 200, 190));
  add(SH, "Circle Outline", 400, ring(200, 200, 178, 24));
  add(SH, "Square", 400, rect(20, 20, 360, 360));
  add(SH, "Square Outline", 400, `<rect x="32" y="32" width="336" height="336" fill="none" stroke="currentColor" stroke-width="24"/>`);
  add(SH, "Rounded Square", 400, rect(20, 20, 360, 360, 70));
  add(SH, "Triangle", 360, F("M200 10L390 350H10Z"));
  add(SH, "Triangle Outline", 360, S("M200 30L370 336H30Z", 22));
  add(SH, "Diamond", 400, F("M200 0L380 200L200 400L20 200Z"));
  add(SH, "Pentagon", 400, F(poly(200, 210, 195, 5)));
  add(SH, "Hexagon", 400, F(poly(200, 200, 198, 6, 0)));
  add(SH, "Octagon", 400, F(poly(200, 200, 198, 8, -112.5)));
  add(SH, "Star Outline", 400, S(starD(200, 212, 190, 80), 18));
  add(SH, "Starburst", 400, F(starD(200, 200, 195, 150, 16)));
  add(SH, "Seal", 400, F(starD(200, 200, 195, 175, 30)));
  add(SH, "Heart Outline", 360, S(heartD(200, 180, 0.92), 22));
  add(SH, "Crescent", 400, knock(disc(200, 200, 180), HC(270, 165, 155)));
  add(SH, "Plus", 400, rect(145, 20, 110, 360, 18) + rect(20, 145, 360, 110, 18));
  add(SH, "Semicircle", 200, F("M10 200A190 190 0 0 1 390 200Z"));
  add(SH, "Arch", 400, F("M40 400V200A160 160 0 0 1 360 200V400Z"));
  add(SH, "Oval", 260, ell(200, 130, 190, 120));
  add(SH, "Blob", 400, F("M200 30C290 20 380 90 370 190C362 280 300 380 200 370C100 362 20 300 30 200C38 110 110 40 200 30Z"));
  add(SH, "Wavy Blob", 400, F("M120 40C180 0 250 40 300 30C370 18 400 110 370 170C345 220 390 280 340 340C290 400 200 360 150 370C80 384 20 330 30 260C38 200 0 160 30 110C55 66 80 66 120 40Z"));
  add(SH, "Cloud", 260, cloud(200, 140, 1.4));
  add(SH, "Speech Bubble", 340, rect(20, 20, 360, 240, 60) + F("M90 250L60 330L170 252Z"));
  add(SH, "Thought Bubble", 400, cloud(210, 130, 1.3) + disc(90, 300, 26) + disc(52, 360, 15));
  add(SH, "Drop", 400, F("M200 10C200 10 340 170 340 260A140 140 0 0 1 60 260C60 170 200 10 200 10Z"));
  add(SH, "Leaf Shape", 400, knock(F("M200 10C360 120 340 330 200 390C60 330 40 120 200 10Z"), HS("M200 70V350M200 170L140 120M200 240L130 190M200 170L260 120M200 240L270 190", 8)));
  add(SH, "Simple Flower", 400, knock(h.petals(200, 200, 6, 190, 78), HC(200, 200, 44)) + disc(200, 200, 28));
  add(SH, "Spiral", 400, S(`M200 200${Array.from({ length: 120 }, (_, i) => { const t = (i + 1) * 0.157; const r = 6 + t * 9.2; return `L${n(200 + r * Math.cos(t))} ${n(200 + r * Math.sin(t))}`; }).join("")}`, 16));
  add(SH, "Infinity", 240, S(`M${Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * Math.PI * 2; const d = 1 + Math.sin(t) ** 2; return `${n(200 + (175 * Math.cos(t)) / d)} ${n(120 + (175 * Math.sin(t) * Math.cos(t)) / d)}`; }).join("L")}Z`, 26));
  add(SH, "Dotted Ring", 400, pts(200, 200, 170, 24).map(([x, y]) => disc(x, y, 14)).join(""));

  /* ---------- Lines & Arrows ---------- */
  const LA = "Lines & Arrows";
  add(LA, "Arrow", 200, F("M20 75H250V25L385 100L250 175V125H20Z"));
  add(LA, "Double Arrow", 200, F("M15 100L125 25V75H275V25L385 100L275 175V125H125V175Z"));
  add(LA, "Curved Arrow", 300, S("M40 260C50 140 150 70 290 82", 24) + F("M372 92L280 36L292 140Z"));
  add(LA, "Circle Arrows", 400, arcArrow(200, 200, 140, 200, 335, 24) + arcArrow(200, 200, 140, 20, 155, 24));
  add(LA, "Hand-drawn Underline", 90, S("M20 50C90 32 160 60 230 42S340 26 380 46", 14) + S("M60 72C140 60 230 76 330 62", 8));
  add(LA, "Swoosh", 220, F("M10 110C120 230 300 200 390 20C330 130 180 170 10 110Z"));
  add(LA, "Zigzag", 120, S(`M20 90${Array.from({ length: 9 }, (_, i) => `L${60 + i * 40} ${i % 2 ? 90 : 30}`).join("")}`, 16));
  add(LA, "Wavy Line", 120, S(`M20 60${"q22.5 -44 45 0t45 0".repeat(4)}`, 16));
  add(LA, "Dotted Line", 60, Array.from({ length: 10 }, (_, i) => disc(29 + i * 38, 30, 11)).join(""));
  add(LA, "Diamond Divider", 80, bar(20, 37, 132, 6) + bar(248, 37, 132, 6) + F("M200 10L230 40L200 70L170 40Z") + F("M160 40L148 52L136 40L148 28Z") + F("M264 40L252 52L240 40L252 28Z"));
  add(LA, "Star Divider", 80, bar(20, 37, 140, 6) + bar(240, 37, 140, 6) + star(200, 42, 34) + disc(172, 40, 5) + disc(228, 40, 5));
  add(LA, "Corner Brackets", 300, S("M20 90V20H90", 16) + S("M310 20H380V90", 16) + S("M380 210V280H310", 16) + S("M90 280H20V210", 16));
  add(LA, "Scribble Circle", 300, S("M70 150C60 70 320 40 352 128C384 216 130 276 64 196C34 156 110 82 236 88", 11));
  add(LA, "Arrow Down Hand-drawn", 400, S("M200 30C180 120 230 200 200 330", 16) + S("M140 280L200 350L262 276", 16));

  /* ---------- Texture ---------- */
  const TX = "Texture";
  add(TX, "Halftone Circle", 400, (() => {
    let out = "";
    for (let y = 11; y < 400; y += 22) for (let x = 11; x < 400; x += 22) {
      const d = Math.hypot(x - 200, y - 200);
      if (d < 192) out += disc(x, y, n(Math.max(1.2, 10.5 * (1 - d / 200))));
    }
    return out;
  })());
  add(TX, "Halftone Fade", 300, (() => {
    let out = "";
    for (let y = 11; y < 300; y += 20) for (let x = (y / 20) % 2 ? 21 : 11; x < 400; x += 20) out += disc(x, y, n(Math.max(0.8, 9.5 * (1 - y / 310))));
    return out;
  })());
  add(TX, "Paint Splatter", 400, (() => {
    seed = 23;
    const blob = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const r = 95 + rand() * 55 + (i % 3 === 0 ? 40 : 0);
      return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
    });
    let drops = "";
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const r = 170 + rand() * 25;
      drops += disc(n(200 + r * Math.cos(a)), n(200 + r * Math.sin(a)), n(3 + rand() * 9));
    }
    return F(smooth(blob)) + drops;
  })());
  add(TX, "Brush Stroke", 160, (() => {
    seed = 41;
    const top = [], bottom = [];
    for (let x = 30; x <= 370; x += 12) {
      top.push(`${x} ${n(18 + rand() * 14 + (x < 60 || x > 340 ? 22 : 0))}`);
      bottom.push(`${x} ${n(142 - rand() * 14 - (x < 60 || x > 340 ? 22 : 0))}`);
    }
    const shape = F(`M10 80L${top.join("L")}L392 74L${bottom.reverse().join("L")}Z`);
    let holes = "";
    for (let i = 0; i < 5; i++) { const y = 45 + rand() * 70; const x = 40 + rand() * 200; holes += HR(n(x), n(y), n(50 + rand() * 110), 2.5, 1.25); }
    return knock(shape, holes);
  })());
  add(TX, "Speed Lines", 240, [[60, 20], [10, 60], [110, 100], [40, 140], [140, 180], [80, 220]].map(([x, y]) => rect(x, y - 9, 380 - x, 18, 9)).join(""));
  add(TX, "Sunburst", 400, `<clipPath id="sbc"><circle cx="200" cy="200" r="195"/></clipPath><g clip-path="url(#sbc)">${Array.from({ length: 18 }, (_, i) => { const a1 = (i * 20 * Math.PI) / 180, a2 = ((i * 20 + 10) * Math.PI) / 180; return F(`M200 200L${n(200 + 300 * Math.cos(a1))} ${n(200 + 300 * Math.sin(a1))}L${n(200 + 300 * Math.cos(a2))} ${n(200 + 300 * Math.sin(a2))}Z`); }).join("")}</g>`);
  add(TX, "Striped Circle", 400, `<clipPath id="stc"><circle cx="200" cy="200" r="190"/></clipPath><g clip-path="url(#stc)" transform="rotate(-35 200 200)">${Array.from({ length: 12 }, (_, i) => rect(-100, -100 + i * 52, 600, 26)).join("")}</g>` + ring(200, 200, 190, 6));
  add(TX, "Dot Grid", 400, Array.from({ length: 64 }, (_, i) => disc(25 + (i % 8) * 50, 25 + Math.floor(i / 8) * 50, 9)).join(""));

  /* ---------- Badges ---------- */
  const BD = "Badges";
  add(BD, "Ticket", 220, knock(rect(20, 20, 360, 180, 16), HC(20, 110, 26) + HC(380, 110, 26) + Array.from({ length: 8 }, (_, i) => HR(286, 30 + i * 21, 6, 12, 3)).join("") + holeText(text("anton", "ADMIT", { x: 150, y: 104, width: 170 })) + holeText(text("anton", "ONE", { x: 150, y: 170, width: 110 }))));
  add(BD, "Price Tag", 400, knock(F("M60 160L200 20H370V190L230 330Z", 'transform="rotate(8 200 200)"'), HC(318, 80, 22)));
  add(BD, "Rosette", 420, knock(F(starD(200, 165, 160, 142, 24)), `<circle cx="200" cy="165" r="112" fill="none" stroke="#000" stroke-width="6"/>`) + F("M140 280L100 410L150 380L175 420L200 300Z") + F("M260 280L300 410L250 380L225 420L200 300Z") + star(200, 172, 62));
  add(BD, "Original Seal", 400, knock(F(starD(200, 200, 195, 178, 32)), `<circle cx="200" cy="200" r="150" fill="none" stroke="#000" stroke-width="5"/>` + holeText(arcText("anton", "100% ORIGINAL", { cx: 200, cy: 200, r: 118, size: 38, spacing: 4 })) + holeText(arcText("mono", "TENGEAR APPROVED", { cx: 200, cy: 200, r: 118, size: 22, spacing: 3, bottom: true })) + H(starD(200, 205, 50))));
  add(BD, "Premium Quality", 400, knock(F(starD(200, 200, 195, 182, 36)), `<circle cx="200" cy="200" r="156" fill="none" stroke="#000" stroke-width="5"/>` + holeText(text("abril", "PREMIUM", { y: 210, width: 230 })) + holeText(text("mono", "QUALITY", { y: 262, width: 140 })) + H(starD(200, 120, 22)) + H(starD(150, 132, 13)) + H(starD(250, 132, 13))));
  add(BD, "Winner Medal", 420, F("M120 10H190L230 160H160Z") + F("M280 10H210L170 160H240Z") + knock(disc(200, 270, 140), `<circle cx="200" cy="270" r="112" fill="none" stroke="#000" stroke-width="8"/>` + holeText(text("anton", "1", { y: 335, size: 170 }))));

  /* ---------- Sky & Weather ---------- */
  const SK = "Sky & Weather";
  add(SK, "Sun", 400, disc(200, 200, 92) + Array.from({ length: 12 }, (_, i) => F(`M200 18L218 70H182Z`, `transform="rotate(${i * 30} 200 200)"`)).join(""));
  add(SK, "Rain Cloud", 400, cloud(200, 140, 1.3) + [[110, 270], [170, 300], [230, 270], [290, 300], [140, 350], [260, 350]].map(([x, y]) => S(`M${x} ${y}l-12 30`, 12)).join(""));
  add(SK, "Snowflake", 400, Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60} 200 200)">${S("M200 200V20M200 80L160 45M200 80L240 45M200 140L170 115M200 140L230 115", 14)}</g>`).join(""));
  add(SK, "Rainbow Outline", 230, [180, 136, 92].map((r) => S(`M${200 - r} 210A${r} ${r} 0 0 1 ${200 + r} 210`, 26)).join(""));
  add(SK, "Storm Cloud", 400, cloud(200, 120, 1.3) + F("M215 210L150 310H200L175 395L260 280H210L240 210Z"));
  add(SK, "Shooting Star", 300, star(300, 110, 90) + rect(20, 70, 170, 14, 7) + rect(60, 112, 140, 14, 7) + rect(30, 154, 150, 14, 7));
  add(SK, "Stars", 400, star(150, 150, 110) + star(305, 95, 52) + star(300, 290, 72) + star(110, 320, 40) + sparkle(250, 200, 20));
  add(SK, "Umbrella", 400, F("M20 200C20 100 100 30 200 30S380 100 380 200C350 180 320 180 290 200C260 180 230 180 200 200C170 180 140 180 110 200C80 180 50 180 20 200Z") + S("M200 200V340C200 380 140 380 140 345", 18) + rect(193, 10, 14, 30, 7));
  add(SK, "Wind", 300, S("M30 90H250C300 90 310 30 270 25C240 22 230 50 245 62", 18) + S("M30 160H320C370 160 380 220 340 228C310 234 296 206 308 192", 18) + S("M60 230H200", 18));
  add(SK, "Sparkles", 360, sparkle(150, 190, 140) + sparkle(310, 80, 60) + sparkle(320, 280, 40));

  /* ---------- Music ---------- */
  const MU = "Music";
  add(MU, "Music Note", 400, ell(140, 320, 70, 52, -20) + rect(190, 40, 22, 290) + F("M190 40C240 60 300 80 310 150C320 200 290 230 270 250C290 210 290 160 212 130Z"));
  add(MU, "Double Notes", 400, ell(110, 320, 56, 42, -20) + ell(290, 280, 56, 42, -20) + rect(148, 80, 20, 236) + rect(328, 40, 20, 236) + F("M148 80L348 40V100L148 140Z"));
  add(MU, "Headphones", 400, S("M70 250V200C70 110 130 50 200 50S330 110 330 200V250", 26) + rect(40, 220, 80, 150, 30) + rect(280, 220, 80, 150, 30));
  add(MU, "Vinyl Record", 400, knock(disc(200, 200, 192), [165, 145, 125].map((r) => `<circle cx="200" cy="200" r="${r}" fill="none" stroke="#000" stroke-width="3"/>`).join("") + `<circle cx="200" cy="200" r="66" fill="none" stroke="#000" stroke-width="6"/>` + HC(200, 200, 10)));
  add(MU, "Cassette Tape", 260, knock(rect(10, 10, 380, 240, 22), HR(60, 50, 280, 110, 14) + HC(130, 105, 34) + HC(270, 105, 34) + H("M90 250L120 190H280L310 250Z")) + disc(130, 105, 13) + disc(270, 105, 13));
  add(MU, "Microphone", 400, knock(rect(140, 20, 120, 190, 60), HR(150, 70, 100, 6, 3) + HR(150, 100, 100, 6, 3) + HR(150, 130, 100, 6, 3)) + S("M100 160C100 240 140 270 200 270S300 240 300 160", 18) + rect(190, 268, 20, 90) + rect(120, 350, 160, 26, 13));
  add(MU, "Equalizer", 300, [120, 200, 260, 160, 230, 280, 150, 210, 100].map((hh, i) => rect(14 + i * 42, 300 - hh, 30, hh, 8)).join(""));
  add(MU, "Guitar", 400, `<g transform="rotate(35 200 200)">${knock(disc(200, 300, 92) + disc(200, 205, 70) + rect(188, 20, 24, 180, 6) + rect(176, 0, 48, 40, 10), HC(200, 240, 26) + HR(160, 320, 80, 10, 5))}</g>`);

  /* ---------- Food & Drink ---------- */
  const FD = "Food & Drink";
  add(FD, "Coffee Cup", 400, F("M60 170H300V270C300 340 250 380 180 380S60 340 60 270Z") + S("M300 200C370 200 370 290 300 290", 22) + [120, 180, 240].map((x) => S(`M${x} 140C${x - 20} 115 ${x + 20} 90 ${x} 60`, 12)).join(""));
  add(FD, "Pizza Slice", 400, knock(F("M30 60Q200 0 370 60L200 390Z") + F("M20 50Q200 -14 380 50L372 80Q200 20 28 80Z"), HC(160, 140, 26) + HC(250, 130, 22) + HC(205, 230, 24) + HC(180, 310, 14)));
  add(FD, "Burger", 360, F("M40 150C40 60 120 20 200 20S360 60 360 150Z") + F(`M30 170${"q21 25 42 0".repeat(8)}V195H30Z`) + rect(40, 210, 320, 50, 25) + F("M40 275H360V300C360 330 340 345 310 345H90C60 345 40 330 40 300Z"));
  add(FD, "Ice Cream", 400, knock(F("M120 210L200 390L280 210Z"), HS("M140 240L240 340M180 230L260 300M150 290L220 230M190 340L260 250", 6)) + disc(160, 170, 62) + disc(240, 170, 62) + disc(200, 110, 66));
  add(FD, "Watermelon", 240, knock(F("M10 30H390A190 190 0 0 1 10 30Z"), HS("M44 30A156 156 0 0 0 356 30", 8) + [[120, 80], [200, 100], [280, 80], [160, 140], [240, 140], [200, 180]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="13" fill="#000"/>`).join("")));
  add(FD, "Donut", 400, knock(disc(200, 200, 185), HC(200, 200, 62) + Array.from({ length: 14 }, (_, i) => { const a = i * (360 / 14); const r = i % 2 ? 105 : 145; const x = n(200 + r * Math.cos((a * Math.PI) / 180)), y = n(200 + r * Math.sin((a * Math.PI) / 180)); return `<rect x="${x - 14}" y="${y - 5}" width="28" height="10" rx="5" fill="#000" transform="rotate(${a + 40} ${x} ${y})"/>`; }).join("")));
  add(FD, "Samosa", 400, knock(F("M200 30C220 30 380 320 370 350C362 372 38 372 30 350C20 320 180 30 200 30Z"), HS("M120 300L140 280M170 300L190 280M220 300L240 280M270 300L290 280", 7)));
  add(FD, "Biryani Lover", 420, F("M60 170H340C340 270 290 310 200 310S60 270 60 170Z") + rect(40, 150, 320, 26, 13) + F("M110 150C110 110 150 90 200 90S290 110 290 150Z") + disc(200, 80, 16) + [130, 270].map((x) => S(`M${x} 70C${x - 15} 50 ${x + 15} 35 ${x} 15`, 10)).join("") + text("anton", "BIRYANI LOVER", { y: 395, width: 360 }));

  /* ---------- Travel ---------- */
  const TR = "Travel";
  add(TR, "Bicycle", 260, ring(90, 180, 66, 14) + ring(310, 180, 66, 14) + S("M90 180L150 70H270L310 180M150 70L200 180H90M200 180L270 70M130 50H175M255 50H290L270 70", 14));
  add(TR, "Car", 220, knock(F("M20 150V120C20 100 40 90 60 88L110 40C120 30 140 26 160 26H250C275 26 290 36 305 50L345 90C370 94 385 106 385 130V150C385 160 378 166 368 166H32C25 166 20 160 20 150Z"), H("M130 50H200V90H100Z") + H("M215 50H260C270 50 280 56 290 66L310 90H215Z")) + disc(105, 168, 38) + disc(300, 168, 38));
  add(TR, "Bus", 320, knock(rect(30, 20, 340, 250, 34), HR(60, 50, 280, 100, 14) + HR(195, 50, 10, 100) + HC(85, 215, 18) + HC(315, 215, 18) + HR(150, 200, 100, 14, 7)) + rect(60, 262, 60, 46, 12) + rect(280, 262, 60, 46, 12));
  add(TR, "Airplane", 400, F("M200 10C215 10 222 30 222 60V150L380 240V275L222 228V320L272 355V380L200 362L128 380V355L178 320V228L20 275V240L178 150V60C178 30 185 10 200 10Z"));
  add(TR, "Anchor", 400, ring(200, 55, 32, 18) + rect(190, 80, 20, 290, 8) + rect(120, 120, 160, 20, 10) + S("M60 250C60 320 120 370 200 370S340 320 340 250", 22) + F("M30 270L60 220L90 270Z") + F("M310 270L340 220L370 270Z"));
  add(TR, "Compass", 400, ring(200, 210, 170, 14) + F("M200 60L232 210L200 360L168 210Z") + F("M50 210L200 182L350 210L200 238Z", 'opacity=".55"') + knock(disc(200, 210, 22), HC(200, 210, 9)));
  add(TR, "Map Pin", 400, knock(F("M200 10C290 10 350 76 350 160C350 260 240 330 200 390C160 330 50 260 50 160C50 76 110 10 200 10Z"), HC(200, 160, 62)));
  add(TR, "Globe", 400, `<clipPath id="gl"><circle cx="200" cy="200" r="180"/></clipPath>` + ring(200, 200, 180, 16) + `<g clip-path="url(#gl)" fill="none" stroke="currentColor" stroke-width="10">` + `<ellipse cx="200" cy="200" rx="70" ry="180"/><ellipse cx="200" cy="200" rx="140" ry="180"/><path d="M200 20V380M20 200H380M40 110H360M40 290H360"/></g>`);
  add(TR, "Camera", 300, knock(rect(20, 70, 360, 210, 30) + F("M130 70L155 30H245L270 70Z"), HC(200, 175, 84) + HR(300, 95, 50, 22, 8)) + ring(200, 175, 58, 14) + disc(200, 175, 30));
  add(TR, "Tent", 320, knock(F("M200 20L380 300H20Z"), H("M200 150L270 300H130Z")) + rect(0, 296, 400, 12, 6) + S("M200 20L170 0M200 20L230 0", 10));

  /* ---------- Sport ---------- */
  const SP = "Sport";
  add(SP, "Cricket Ball", 400, knock(disc(200, 200, 186), HS("M150 22C232 120 232 280 150 378", 8) + HS("M186 16C268 120 268 280 186 384", 8) + Array.from({ length: 11 }, (_, i) => { const t = (i + 1) / 12; const y = 30 + t * 340; const x = 168 + 72 * Math.sin(Math.PI * t); return HS(`M${n(x - 12)} ${n(y - 6)}l24 12`, 5); }).join("")));
  add(SP, "Basketball", 400, knock(disc(200, 200, 186), HS("M200 14V386M14 200H386", 10) + HS("M70 60C130 130 130 270 70 340", 10) + HS("M330 60C270 130 270 270 330 340", 10)));
  add(SP, "Volleyball", 400, knock(disc(200, 200, 186), [0, 120, 240].map((a) => `<g transform="rotate(${a} 200 200)">${HS("M200 200C150 150 140 80 170 16", 10)}${HS("M244 166C214 120 214 64 250 22", 10)}</g>`).join("")));
  add(SP, "Trophy", 400, F("M110 30H290V130C290 200 250 240 200 240S110 200 110 130Z") + S("M110 60H60C60 140 90 170 120 175", 18) + S("M290 60H340C340 140 310 170 280 175", 18) + rect(185, 238, 30, 70) + F("M130 310H270L285 370H115Z"));
  add(SP, "Medal", 420, F("M120 10H190L230 160H160Z") + F("M280 10H210L170 160H240Z") + knock(disc(200, 270, 140), H(starD(200, 280, 90, 38))));
  add(SP, "Dumbbell", 200, rect(110, 88, 180, 24, 10) + rect(60, 40, 40, 120, 12) + rect(20, 60, 36, 80, 12) + rect(300, 40, 40, 120, 12) + rect(344, 60, 36, 80, 12));

  /* ---------- Occasions ---------- */
  const OC = "Occasions";
  add(OC, "Birthday Cake", 400, knock(rect(50, 220, 300, 160, 20), HS(`M50 270${"q25 30 50 0".repeat(6)}`, 9)) + rect(90, 150, 220, 74, 16) + [140, 200, 260].map((x) => rect(x - 8, 90, 16, 60, 6) + F(`M${x} 40C${x + 18} 62 ${x + 12} 82 ${x} 84C${x - 12} 82 ${x - 18} 62 ${x} 40Z`)).join(""));
  add(OC, "Balloons", 420, [[130, 140, 80], [270, 120, 86], [205, 210, 74]].map(([x, y, r]) => ell(x, y, r, r * 1.18) + F(`M${x - 12} ${y + r * 1.18 + 12}H${x + 12}L${x} ${y + r * 1.18 - 4}Z`) + S(`M${x} ${y + r * 1.18 + 12}C${x - 20} ${y + r * 1.18 + 60} ${x + 20} ${y + r * 1.18 + 100} 200 410`, 4)).join(""));
  add(OC, "Gift Box", 400, knock(rect(40, 170, 320, 210, 14) + rect(20, 120, 360, 64, 14), HR(184, 120, 32, 260) + HR(20, 182, 360, 10)) + S("M200 120C160 40 90 60 120 110C140 140 190 125 200 120C210 125 260 140 280 110C310 60 240 40 200 120", 16));
  add(OC, "Graduation Cap", 320, F("M200 20L390 100L200 180L10 100Z") + F("M90 140V230C90 260 140 280 200 280S310 260 310 230V140L200 186Z") + S("M350 116V230", 8) + rect(338, 226, 24, 50, 6));
  add(OC, "Wedding Rings", 300, ring(140, 180, 92, 22) + ring(260, 180, 92, 22) + F("M260 40L290 70L260 100L230 70Z"));
  add(OC, "Victory Day", 320, star(200, 80, 72) + text("hind", "বিজয় দিবস", { y: 228, width: 330 }) + bar(70, 252, 260, 6) + text("hind", "১৬ ডিসেম্বর", { y: 308, width: 240 }));
  add(OC, "Amar Ekushe", 300, text("galada", "অমর একুশে", { y: 140, width: 360 }) + bar(80, 170, 240, 6) + text("hind", "২১ ফেব্রুয়ারি", { y: 250, width: 260 }));
  add(OC, "Happy New Year 2027", 360, sparkle(50, 60, 34) + sparkle(352, 70, 26) + text("abril", "Happy New Year", { y: 120, width: 360 }) + text("anton", "2027", { y: 316, width: 300 }));
  add(OC, "Confetti", 400, (() => {
    seed = 77;
    let out = "";
    for (let i = 0; i < 48; i++) {
      const x = n(20 + rand() * 360), y = n(20 + rand() * 360), r = n(rand() * 360), k = i % 4;
      out += k === 0 ? disc(x, y, n(8 + rand() * 8)) : k === 1 ? `<rect x="${x - 18}" y="${y - 6}" width="36" height="12" rx="3" fill="currentColor" transform="rotate(${r} ${x} ${y})"/>` : k === 2 ? F(starD(x, y, 17), `transform="rotate(${r} ${x} ${y})"`) : S(`M${x - 18} ${y}q9 -14 18 0t18 0`, 7, `transform="rotate(${r} ${x} ${y})"`);
    }
    return out;
  })());

  /* ---------- Quotes ---------- */
  const QU = "Quotes";
  add(QU, "Stay Humble", 240, text("lobster", "Stay Humble", { y: 140, width: 360 }) + S("M60 190C150 170 260 175 350 196", 9));
  add(QU, "Born to Shine", 300, text("abril", "BORN TO", { y: 110, width: 230 }) + text("shrikhand", "Shine", { y: 250, width: 300 }) + sparkle(46, 160, 26) + sparkle(360, 110, 20));
  add(QU, "Less Talk More Action", 340, text("anton", "LESS TALK", { y: 100, width: 380 }) + outlineText(text("anton", "MORE", { y: 202, width: 160 }), 3) + text("anton", "ACTION", { y: 330, width: 290 }));
  add(QU, "Good Things Take Time", 260, text("mono", "GOOD THINGS", { y: 60, width: 300 }) + text("abril", "Take Time", { y: 180, width: 360 }) + bar(110, 222, 180, 5));
  add(QU, "Hustle Hard", 260, text("marker", "Hustle", { y: 150, width: 370 }) + text("anton", "HARD", { y: 240, width: 160 }));
  add(QU, "Be Kind", 300, text("shrikhand", "Be Kind", { y: 160, width: 360 }) + F(heartD(200, 250, 0.22)));
  add(QU, "Self Made", 240, text("abril", "Self Made", { y: 130, width: 360 }) + bar(60, 170, 280, 5) + text("mono", "NO SHORTCUTS", { y: 222, width: 220 }));
  add(QU, "Shopno Dekho", 260, text("galada", "স্বপ্ন দেখো", { y: 150, width: 360 }) + text("mono", "DREAM ON", { y: 236, width: 160 }));
  add(QU, "Ami Pari", 260, text("hind", "আমি পারি", { y: 160, width: 340 }) + text("mono", "YES I CAN", { y: 236, width: 170 }));
  add(QU, "Ma", 360, S(heartD(200, 180, 0.9), 16) + text("galada", "মা", { y: 230, width: 150 }));
  add(QU, "Bondhu", 280, text("galada", "বন্ধু", { y: 135, width: 190 }) + text("mono", "FRIENDS FOREVER", { y: 262, width: 300 }));
  add(QU, "Chill Mood", 240, text("hind", "চিল মুড", { y: 150, width: 300 }) + sparkle(40, 70, 22) + sparkle(360, 180, 18));
  add(QU, "Shubho Jonmodin", 280, text("galada", "শুভ জন্মদিন", { y: 150, width: 360 }) + text("mono", "HAPPY BIRTHDAY", { y: 250, width: 280 }));
  add(QU, "Deshi", 400, knock(F(starD(200, 200, 195, 178, 32)), `<circle cx="200" cy="200" r="150" fill="none" stroke="#000" stroke-width="5"/>` + holeText(text("hind", "দেশি", { y: 235, width: 220 })) + holeText(text("mono", "MADE IN BANGLADESH", { y: 300, width: 220 }))));

  /* ---------- Faces & Hands ---------- */
  const FH = "Faces & Hands";
  const face = ring(200, 200, 178, 18);
  add(FH, "Cool Face", 400, face + F("M70 150H330V175C330 215 300 235 265 235C230 235 210 210 205 185H195C190 210 170 235 135 235C100 235 70 215 70 175Z") + S("M130 290C170 320 230 320 270 290", 16));
  add(FH, "Wink Face", 400, face + ell(140, 160, 20, 30) + S("M235 165C250 150 280 150 295 165", 14) + S("M110 250C150 320 250 320 290 250", 16));
  add(FH, "Heart Eyes", 400, face + F(heartD(140, 160, 0.22)) + F(heartD(260, 160, 0.22)) + F("M110 245H290C290 300 250 330 200 330S110 300 110 245Z"));
  add(FH, "Laughing Face", 400, face + S("M110 165L140 140L170 165", 14) + S("M230 165L260 140L290 165", 14) + knock(F("M100 220H300C300 290 260 335 200 335S100 290 100 220Z"), H("M140 290C160 312 240 312 260 290C240 278 160 278 140 290Z")));
  add(FH, "Ghost", 400, knock(F("M80 380V170C80 90 135 30 200 30S320 90 320 170V380L280 350L240 380L200 350L160 380L120 350Z"), `<ellipse cx="160" cy="170" rx="18" ry="28" fill="#000"/><ellipse cx="240" cy="170" rx="18" ry="28" fill="#000"/>` + `<ellipse cx="200" cy="245" rx="22" ry="16" fill="#000"/>`));
  add(FH, "Alien", 400, knock(F("M200 20C300 20 360 90 360 170C360 270 260 380 200 380S40 270 40 170C40 90 100 20 200 20Z"), `<ellipse cx="135" cy="200" rx="58" ry="34" transform="rotate(30 135 200)" fill="#000"/><ellipse cx="265" cy="200" rx="58" ry="34" transform="rotate(-30 265 200)" fill="#000"/>` + HR(180, 300, 40, 8, 4)));
  add(FH, "Cute Skull", 400, knock(F("M200 20C300 20 360 90 360 180C360 240 330 270 300 285V340C300 365 280 380 255 380H145C120 380 100 365 100 340V285C70 270 40 240 40 180C40 90 100 20 200 20Z"), HC(135, 190, 46) + HC(265, 190, 46) + H("M200 245L222 285H178Z") + HR(150, 320, 14, 60, 4) + HR(193, 320, 14, 60, 4) + HR(236, 320, 14, 60, 4)));
  add(FH, "Thumbs Up", 400, F("M40 180H105V385H40Z") + F("M120 385H300C330 385 346 360 340 334C360 324 362 294 346 282C363 268 360 238 340 228C352 212 345 182 318 180H245C255 140 257 100 243 70C230 40 192 40 190 72C188 112 172 150 140 185H120Z"));

  return list;
}
