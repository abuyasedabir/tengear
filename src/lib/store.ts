import { cache } from "react";
import { unstable_cache } from "next/cache";
import { BN } from "./i18n-bn";
import { and, asc, desc, eq, inArray, like, or, gte, lte, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { mergeSettings, type StoreSettings } from "./settings-defaults";
import library from "@/data/graphics.json";
import { ALL_SIZES, TREND_COLLECTION, TREND_PRODUCTS, type SeedProduct } from "@/data/seed-data";

export type Option = typeof s.options.$inferSelect;
export type Product = typeof s.products.$inferSelect;
export type Category = typeof s.categories.$inferSelect;
export type Collection = typeof s.collections.$inferSelect;
export type Graphic = typeof s.graphics.$inferSelect;

export type ColorSwatch = { key: string; label: string; hex: string };
export type ProductView = Product & { swatches: ColorSwatch[]; hex: string };

/**
 * Shop reads are kept between visits, so pages don't wait on the database every time.
 * Every admin save clears them at once (refresh() in admin/actions), and they expire after 5 minutes regardless.
 */
export const CATALOG_TAG = "catalog";
function shared<A extends unknown[], R>(key: string, read: (...args: A) => Promise<R>) {
  return cache(unstable_cache(read, [key], { tags: [CATALOG_TAG], revalidate: 300 }));
}

/** Always straight from the database: for admin saves that change settings. */
export async function readSettings(): Promise<StoreSettings> {
  const [row] = await db.select().from(s.settings).where(eq(s.settings.key, "store"));
  return mergeSettings(row?.value as Partial<StoreSettings> | undefined);
}

export const getSettings = shared("settings", readSettings);

export const getOptions = shared("options", async (includeInactive: boolean = false) => {
  const rows = await db
    .select()
    .from(s.options)
    .where(includeInactive ? undefined : eq(s.options.active, true))
    .orderBy(asc(s.options.sort), asc(s.options.id));
  const of = (type: s.OptionType) => rows.filter((r) => r.type === type);
  return { styles: of("style"), colors: of("color"), sizes: of("size"), fits: of("fit"), fabrics: of("fabric") };
});

export const getCategories = shared("categories", () =>
  db.select().from(s.categories).where(eq(s.categories.active, true)).orderBy(asc(s.categories.sort)),
);
export const getCollections = shared("collections", async () => {
  await ensureLibrary();
  return db.select().from(s.collections).where(eq(s.collections.active, true)).orderBy(asc(s.collections.sort));
});

export async function decorate(products: Product[]): Promise<ProductView[]> {
  const { colors } = await getOptions(true);
  const byKey = new Map(colors.map((c) => [c.key, c]));
  return products.map((p) => {
    const swatches = p.colors.flatMap((key) => {
      const c = byKey.get(key);
      return c ? [{ key, label: c.label, hex: c.value }] : [];
    });
    return { ...p, swatches, hex: swatches[0]?.hex ?? "#17191A" };
  });
}

export type ProductFilters = {
  category?: string;
  collection?: string;
  color?: string;
  size?: string;
  style?: string;
  q?: string;
  min?: number;
  max?: number;
  flag?: "featured" | "bestseller" | "new";
  sort?: string;
  limit?: number;
};

/** The query itself, plus the English words behind any Bangla the shopper typed. */
export function searchTerms(q: string): string[] {
  const clean = q.replace(/[%_]/g, "").trim();
  if (!clean) return [];
  const terms = [clean];
  if (/[ঀ-৿]/.test(clean)) {
    for (const [en, bn] of Object.entries(BN)) {
      if (en.length <= 40 && !en.includes("{") && bn.includes(clean)) terms.push(en);
      if (terms.length >= 8) break;
    }
  }
  return terms;
}

export const getProducts = shared("products", async (f: ProductFilters = {}): Promise<ProductView[]> => {
  await ensureLibrary();
  const where = [eq(s.products.active, true)];
  if (f.category) {
    const [c] = await db.select().from(s.categories).where(eq(s.categories.slug, f.category));
    if (c) where.push(eq(s.products.categoryId, c.id));
  }
  if (f.collection) {
    const [c] = await db.select().from(s.collections).where(eq(s.collections.slug, f.collection));
    if (c) where.push(eq(s.products.collectionId, c.id));
  }
  if (f.flag === "featured") where.push(eq(s.products.featured, true));
  if (f.flag === "bestseller") where.push(eq(s.products.bestseller, true));
  if (f.flag === "new") where.push(eq(s.products.isNew, true));
  if (f.style) where.push(eq(s.products.style, f.style));
  if (f.min != null) where.push(gte(s.products.price, f.min));
  if (f.max != null) where.push(lte(s.products.price, f.max));
  if (f.q) {
    const terms = searchTerms(f.q).map((t) => `%${t}%`);
    where.push(or(...terms.flatMap((term) => [like(s.products.name, term), like(s.products.description, term), like(s.products.code, term)]))!);
  }
  if (f.color) where.push(sql`exists (select 1 from json_each(${s.products.colors}) where value = ${f.color})`);
  if (f.size) where.push(sql`exists (select 1 from json_each(${s.products.sizes}) where value = ${f.size})`);

  const order =
    f.sort === "price-asc"
      ? asc(s.products.price)
      : f.sort === "price-desc"
        ? desc(s.products.price)
        : f.sort === "popular"
          ? desc(s.products.bestseller)
          : desc(s.products.createdAt);

  const rows = await db.select().from(s.products).where(and(...where)).orderBy(order, asc(s.products.id)).limit(f.limit ?? 200);
  return decorate(rows);
});

export const getProductBySlug = shared("product", async (slug: string) => {
  await ensureLibrary();
  const [row] = await db.select().from(s.products).where(and(eq(s.products.slug, slug), eq(s.products.active, true)));
  if (!row) return null;
  return (await decorate([row]))[0];
});

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const rows = await db.select().from(s.products).where(and(inArray(s.products.id, ids), eq(s.products.active, true)));
  return decorate(rows);
}

/** Bump when src/data/graphics.json gains new designs, so live stores pick them up on their next visit. */
const LIBRARY_VERSION = 4;
/** How many designs graphics.json held at each version. A store only gets the designs added after its version. */
const LIBRARY_SIZE: Record<number, number> = { 2: 92, 3: 102 };
let libraryReady: Promise<void> | undefined;

/**
 * Adds starter designs that are new since this store was set up. Runs once per version: designs the owner
 * deleted afterwards stay deleted, and existing designs are never touched.
 */
function ensureLibrary() {
  libraryReady ??= (async () => {
    const [row] = await db.select().from(s.settings).where(eq(s.settings.key, "graphicsLibrary"));
    const version = (row?.value as { version?: number } | undefined)?.version ?? 1;
    if (version >= LIBRARY_VERSION) return;
    const items = library as { name: string; category: string; aspect: number; svg: string }[];
    for (const [i, g] of items.entries()) {
      if (i < (LIBRARY_SIZE[version] ?? 0)) continue;
      await db.run(sql`INSERT INTO graphics (name, category, svg, aspect, sort, active)
        SELECT ${g.name}, ${g.category}, ${g.svg}, ${g.aspect}, ${i}, 1
        WHERE NOT EXISTS (SELECT 1 FROM graphics WHERE name = ${g.name})`);
    }
    if (version < 3) await addTrendProducts();
    await db
      .insert(s.settings)
      .values({ key: "graphicsLibrary", value: { version: LIBRARY_VERSION } })
      .onConflictDoUpdate({ target: s.settings.key, set: { value: { version: LIBRARY_VERSION } } });
  })().catch((error) => {
    libraryReady = undefined;
    console.error("Could not add the new starter designs", error);
  });
  return libraryReady;
}

/** Version 3: the "Trending Now" collection and its shirts. Shirts whose slug already exists are left alone. */
async function addTrendProducts() {
  await db.insert(s.collections).values({ ...TREND_COLLECTION, sort: -1 }).onConflictDoNothing({ target: s.collections.slug });
  const [collection] = await db.select().from(s.collections).where(eq(s.collections.slug, TREND_COLLECTION.slug));
  const categories = await db.select().from(s.categories);
  const names = TREND_PRODUCTS.flatMap((p) => [p.front?.graphic, p.back?.graphic].filter((v): v is string => !!v));
  const graphics = await db.select({ id: s.graphics.id, name: s.graphics.name }).from(s.graphics).where(inArray(s.graphics.name, names));
  const graphicId = new Map(graphics.map((g) => [g.name, g.id]));
  const place = (a: SeedProduct["front"]) => {
    const id = a && graphicId.get(a.graphic);
    return a && id ? { graphicId: id, color: "auto", w: a.w, x: a.x, y: a.y } : undefined;
  };
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(s.products);
  const now = Date.now();
  for (const [i, p] of TREND_PRODUCTS.entries()) {
    const art = { front: place(p.front), back: place(p.back) };
    if (!art.front && !art.back) continue;
    await db
      .insert(s.products)
      .values({
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        code: `TG-${String(Number(count) + i + 1).padStart(3, "0")}`,
        name: p.name,
        description: p.description,
        categoryId: categories.find((c) => c.slug === p.category)?.id,
        collectionId: collection?.id,
        style: p.style,
        fabric: p.style === "oversized" ? "heavy" : "combed",
        price: p.price,
        compareAt: p.compareAt ?? null,
        colors: p.colors,
        sizes: ALL_SIZES,
        images: [],
        art,
        featured: p.flags.includes("f"),
        bestseller: p.flags.includes("b"),
        isNew: p.flags.includes("n"),
        createdAt: now - i * 60_000,
      })
      .onConflictDoNothing({ target: s.products.slug });
  }
}

export const getGraphics = shared("graphics", async () => {
  await ensureLibrary();
  return db.select().from(s.graphics).where(eq(s.graphics.active, true)).orderBy(asc(s.graphics.sort), asc(s.graphics.id));
});

export const getBanners = shared("banners", () =>
  db.select().from(s.banners).where(eq(s.banners.active, true)).orderBy(asc(s.banners.sort)),
);

export const getTestimonials = shared("testimonials", async () => {
  const rows = await db.select().from(s.testimonials).where(eq(s.testimonials.active, true)).orderBy(asc(s.testimonials.sort));
  return process.env.SHOW_SAMPLE_CONTENT === "true" ? rows : rows.filter((t) => !t.isSample);
});

export const getSocialPosts = shared("social", async () => {
  const rows = await db.select().from(s.socialPosts).where(eq(s.socialPosts.active, true)).orderBy(asc(s.socialPosts.sort));
  const products = await getProductsByIds(rows.flatMap((r) => (r.productId ? [r.productId] : [])));
  return rows.map((r) => ({ ...r, product: products.find((p) => p.id === r.productId) }));
});
