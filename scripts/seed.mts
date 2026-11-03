/**
 * Fills an empty database with the starter catalog and creates the admin account.
 * Safe to re-run: the catalog is only added when there are no products, unless --reset is passed.
 * --reset ERASES all catalog, content and order data.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import * as s from "../src/db/schema.ts";
import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_OPTIONS,
  SEED_PRODUCTS,
  SEED_SOCIAL_PHOTOS,
  SEED_TESTIMONIALS,
} from "../src/data/seed-data.ts";

const client = createClient({
  url: process.env.DATABASE_URL ?? "file:./data/tengear.db",
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
});
const db = drizzle(client, { schema: s });

const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

if (process.argv.includes("--reset")) {
  for (const t of [s.orderEvents, s.orderItems, s.orders, s.customers, s.socialPosts, s.products, s.graphics, s.options, s.categories, s.collections, s.banners, s.testimonials, s.settings, s.uploads]) {
    await db.delete(t);
  }
  // Graphic ids keep counting up: browsers cache graphics by id, so an id must never come back as something else.
  await client.execute("DELETE FROM sqlite_sequence WHERE name NOT IN ('admins', 'graphics')");
  console.log("Existing data erased.");
}

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (email && password) {
  const existing = await db.select().from(s.admins).where(eq(s.admins.email, email));
  if (existing.length === 0) {
    await db.insert(s.admins).values({ email, passwordHash: await bcrypt.hash(password, 11) });
    console.log(`Admin account created: ${email}`);
  }
} else {
  console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set, so no admin account was created.");
}

const existingProducts = await db.select({ id: s.products.id }).from(s.products).limit(1);
if (existingProducts.length > 0) {
  console.log("Catalog already present, leaving it untouched.");
  process.exit(0);
}

for (const [type, rows] of Object.entries(SEED_OPTIONS)) {
  await db.insert(s.options).values(rows.map((r, i) => ({ ...r, type: type as s.OptionType, sort: i })));
}

const graphicsData: { name: string; category: string; aspect: number; svg: string }[] = JSON.parse(
  readFileSync(new URL("../src/data/graphics.json", import.meta.url), "utf8"),
);
const graphicRows = await db
  .insert(s.graphics)
  .values(graphicsData.map((g, i) => ({ ...g, sort: i })))
  .returning({ id: s.graphics.id, name: s.graphics.name });
const graphicId = new Map(graphicRows.map((g) => [g.name, g.id]));

const cats = await db.insert(s.categories).values(SEED_CATEGORIES.map((c, i) => ({ ...c, sort: i }))).returning();
const cols = await db.insert(s.collections).values(SEED_COLLECTIONS.map((c, i) => ({ ...c, sort: i }))).returning();

const toArt = (a?: { graphic: string; w: number; x: number; y: number }) => {
  if (!a) return undefined;
  const id = graphicId.get(a.graphic);
  if (!id) throw new Error(`Unknown graphic: ${a.graphic}`);
  return { graphicId: id, color: "auto", w: a.w, x: a.x, y: a.y };
};

/** Product photos go in the same store as admin uploads, so they can be managed the same way. */
async function storePhoto(file: string) {
  const data = readFileSync(new URL(`./seed-photos/${file}`, import.meta.url));
  const id = `seed-${file.replace(/\.\w+$/, "")}`;
  await db.insert(s.uploads).values({ id, kind: "design", mime: "image/webp", size: data.length, data }).onConflictDoNothing();
  return `/api/uploads/${id}`;
}

const productImages = new Map<string, string[]>();
for (const p of SEED_PRODUCTS) productImages.set(p.name, await Promise.all((p.photos ?? []).map(storePhoto)));

const productRows = await db
  .insert(s.products)
  .values(
    SEED_PRODUCTS.map((p, i) => ({
      slug: slugify(p.name),
      code: `TG-${String(i + 1).padStart(3, "0")}`,
      name: p.name,
      description: p.description,
      categoryId: cats.find((c) => c.slug === p.category)?.id,
      collectionId: cols.find((c) => c.slug === p.collection)?.id,
      style: p.style,
      fabric: p.style === "oversized" ? "heavy" : "combed",
      price: p.price,
      compareAt: "compareAt" in p ? p.compareAt : null,
      colors: p.colors,
      images: productImages.get(p.name) ?? [],
      sizes: p.sizes,
      art: { front: toArt(p.front), back: toArt(p.back) },
      featured: p.flags.includes("f"),
      bestseller: p.flags.includes("b"),
      isNew: p.flags.includes("n"),
      createdAt: Date.now() - i * 86_400_000,
    })),
  )
  .returning({ id: s.products.id, name: s.products.name });

await db.insert(s.banners).values(SEED_BANNERS.map((b, i) => ({ ...b, sort: i })));
await db.insert(s.testimonials).values(SEED_TESTIMONIALS.map((t, i) => ({ ...t, isSample: true, sort: i })));
await db.insert(s.socialPosts).values(
  await Promise.all(SEED_SOCIAL_PHOTOS.map(async (post, i) => ({ imageUrl: await storePhoto(post.file), caption: post.caption, sort: i }))),
);

console.log(`Seeded ${productRows.length} products and ${graphicRows.length} graphics.`);
process.exit(0);
