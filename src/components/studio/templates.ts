import type { ImageLayer, Layer, Side, TextLayer } from "@/lib/design";

type GraphicRef = { id: number; name: string; aspect: number; imageUrl: string | null; recolorable: boolean };

type Ctx = {
  ink: string;
  /** A library design by name, if the store still has it. */
  g: (name: string) => GraphicRef | undefined;
  graphicSrc: (g: GraphicRef, color: string) => string;
};

type Part = Omit<TextLayer, "id"> | Omit<ImageLayer, "id">;

export type Template = { key: string; name: string; tag: string; build: (ctx: Ctx) => Part[] };

const t = (side: Side, text: string, font: string, size: number, x: number, y: number, more: Partial<TextLayer> = {}): Omit<TextLayer, "id"> => ({
  type: "text", side, text, font, size, x, y, color: "", spacing: 0, italic: false, rotation: 0, ...more,
});

/** A library design, recoloured to the ink colour unless it is full colour. */
function art(ctx: Ctx, name: string, side: Side, w: number, x: number, y: number, more: Partial<ImageLayer> = {}): Omit<ImageLayer, "id">[] {
  const g = ctx.g(name);
  if (!g) return [];
  const color = g.recolorable ? (more.color ?? ctx.ink) : undefined;
  return [{
    type: "image", side, source: "graphic", graphicId: g.id, name: g.name, aspect: g.aspect, w, x, y, rotation: 0,
    color, src: g.imageUrl ?? ctx.graphicSrc(g, color ?? ctx.ink), ...more, ...(color ? { color } : {}),
  }];
}

/** Ready-made designs. Every word can be changed after picking one. */
export const TEMPLATES: Template[] = [
  {
    key: "jersey", name: "Sports jersey", tag: "Name and number on the back",
    build: (c) => [
      t("back", "RAHIM", "oswald", 40, 300, 188, { spacing: 4, curve: 22 }),
      t("back", "10", "anton", 150, 300, 318),
      t("front", "TEAM KUSHTIA", "oswald", 18, 365, 196, { spacing: 1 }),
      ...art(c, "Football", "front", 46, 236, 196),
    ],
  },
  {
    key: "trip", name: "Family trip", tag: "Beach holiday, front print",
    build: (c) => [
      ...art(c, "Sunset Palms", "front", 170, 300, 270),
      t("front", "COX'S BAZAR", "bungee", 28, 300, 166, { curve: 30 }),
      t("front", "FAMILY TRIP 2026", "oswald", 22, 300, 382, { spacing: 3 }),
    ],
  },
  {
    key: "eid", name: "Eid special", tag: "Crescent and Bangla greeting",
    build: (c) => [
      ...art(c, "Crescent & Star", "front", 120, 300, 240),
      t("front", "ঈদ মোবারক", "galada", 46, 300, 350),
      t("front", "EID 2026", "oswald", 18, 300, 392, { spacing: 6 }),
    ],
  },
  {
    key: "birthday", name: "Birthday squad", tag: "Crown, name and age",
    build: (c) => [
      ...art(c, "Crown", "front", 90, 300, 205),
      t("front", "BIRTHDAY", "bangers", 50, 300, 286, { spacing: 2, shadow: true, shadowColor: "#d49a2a" }),
      t("front", "SQUAD", "anton", 64, 300, 348),
      t("back", "NAFISA'S 21ST", "oswald", 26, 300, 190, { spacing: 2 }),
    ],
  },
  {
    key: "batch", name: "Batch reunion", tag: "Laurel badge for your class",
    build: (c) => [
      ...art(c, "Laurel Wreath", "front", 200, 300, 280),
      t("front", "BATCH", "oswald", 26, 300, 248, { spacing: 6 }),
      t("front", "2016", "anton", 70, 300, 312),
      t("front", "KUSHTIA ZILLA SCHOOL", "oswald", 14, 300, 412, { spacing: 2 }),
    ],
  },
  {
    key: "victory", name: "Victory day", tag: "1971 tribute in red and green",
    build: (c) => [
      ...art(c, "Shaheed Minar", "front", 180, 300, 280),
      t("front", "আমি বাংলাদেশ", "baloo", 34, 300, 420),
    ],
  },
  {
    key: "tiger", name: "Royal Bengal", tag: "Full-colour tiger art",
    build: (c) => [
      ...art(c, "Royal Bengal Tiger", "front", 190, 300, 270),
      t("front", "ROYAL BENGAL", "blackops", 28, 300, 160, { curve: 28 }),
      t("front", "SUNDARBANS · BANGLADESH", "oswald", 14, 300, 392, { spacing: 3 }),
    ],
  },
  {
    key: "couple", name: "Couple tee", tag: "Matching heartbeat",
    build: (c) => [
      ...art(c, "Heartbeat", "front", 150, 300, 260),
      t("front", "MY FOREVER", "vibes", 44, 300, 360),
    ],
  },
  {
    key: "club", name: "Club badge", tag: "Round badge with curved text",
    build: (c) => [
      ...art(c, "Circle Badge Frame", "front", 200, 300, 290),
      t("front", "KUSHTIA RIDERS", "oswald", 22, 300, 245, { curve: 46, spacing: 3 }),
      t("front", "EST", "oswald", 14, 300, 262, { spacing: 4 }),
      t("front", "2026", "anton", 40, 300, 302),
      t("front", "· RIDE TOGETHER ·", "oswald", 14, 300, 351, { curve: -34, spacing: 2 }),
    ],
  },
  {
    key: "retro", name: "Retro sunset", tag: "Worn vintage print",
    build: (c) => [
      ...art(c, "Retro Sunset", "front", 190, 300, 250, { effect: "worn" }),
      t("front", "SUMMER", "lobster", 64, 300, 336, { effect: "worn", outline: 3, outlineColor: "#C92F1E" }),
      t("front", "GOOD TIMES ONLY", "oswald", 16, 300, 378, { spacing: 5, effect: "worn" }),
    ],
  },
  {
    key: "gamer", name: "Gamer", tag: "Pixel style",
    build: (c) => [
      ...art(c, "Game Controller", "front", 150, 300, 230),
      t("front", "LEVEL UP", "russo", 44, 300, 330),
      t("back", "PLAYER 1", "russo", 30, 300, 180, { spacing: 4 }),
    ],
  },
  {
    key: "company", name: "Office team", tag: "Logo on the chest, name on the back",
    build: (c) => [
      ...art(c, "TenGear Stamp", "front", 66, 365, 200),
      t("back", "TEAM", "oswald", 24, 300, 170, { spacing: 10 }),
      t("back", "TENGEAR", "anton", 70, 300, 236),
      t("back", "KUSHTIA · 2026", "oswald", 16, 300, 276, { spacing: 4 }),
    ],
  },
];

/** Turns a template into layers for the current shirt. */
export function buildTemplate(tpl: Template, ctx: Ctx, newId: () => string): Layer[] {
  return tpl.build(ctx).map((p) => {
    if (p.type === "text") {
      const outline = p.outline ? { outlineColor: p.outlineColor ?? (ctx.ink === "#111111" ? "#F7F5EF" : "#111111") } : {};
      return { ...p, ...outline, color: p.color || ctx.ink, id: newId() } as TextLayer;
    }
    return { ...p, id: newId() } as ImageLayer;
  });
}
