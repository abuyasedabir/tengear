"use server";

import { NEXT_STATUS } from "@/lib/order-steps";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { endSession, requireAdmin, startSession } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate-limit";
import { mergeSettings, type StoreSettings } from "@/lib/settings-defaults";
import { CATALOG_TAG, readSettings } from "@/lib/store";
import { ensureBulkTable } from "@/lib/bulk";

export type FormResult = { ok: boolean; message: string } | null;

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const int = (f: FormData, k: string, fallback = 0) => {
  const n = Number(f.get(k));
  return Number.isFinite(n) ? Math.round(n) : fallback;
};
const money = (f: FormData, k: string) => Math.max(0, int(f, k));
const bool = (f: FormData, k: string) => f.get(k) === "on";
const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const fail = (message: string): FormResult => ({ ok: false, message });
const saved: FormResult = { ok: true, message: "Saved" };

function refresh() {
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

function jsonList(f: FormData, k: string): string[] {
  try {
    const parsed = JSON.parse(String(f.get(k) ?? "[]"));
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/* ---------- Sign in ---------- */

export async function login(_: FormResult, f: FormData): Promise<FormResult> {
  const ip = clientIp(await headers());
  if (!allow(`login:${ip}`, 8, 15 * 60_000)) return fail("Too many attempts. Please wait 15 minutes and try again.");
  const email = str(f, "email", 200).toLowerCase();
  const [admin] = await db.select().from(s.admins).where(eq(s.admins.email, email));
  // Always compare, so a wrong email takes as long as a wrong password.
  const match = await bcrypt.compare(String(f.get("password") ?? ""), admin?.passwordHash ?? "$2b$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!admin || !match) return fail("That email or password isn't right.");
  await startSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(_: FormResult, f: FormData): Promise<FormResult> {
  const adminId = await requireAdmin();
  const [admin] = await db.select().from(s.admins).where(eq(s.admins.id, adminId));
  if (!admin || !(await bcrypt.compare(String(f.get("current") ?? ""), admin.passwordHash))) return fail("Your current password isn't right.");
  const next = String(f.get("next") ?? "");
  if (next.length < 10) return fail("Please choose a new password of at least 10 characters.");
  await db.update(s.admins).set({ passwordHash: await bcrypt.hash(next, 11) }).where(eq(s.admins.id, adminId));
  return { ok: true, message: "Password changed" };
}

/* ---------- Orders ---------- */

export async function updateOrder(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const [order] = await db.select().from(s.orders).where(eq(s.orders.id, id));
  if (!order) return fail("Order not found.");
  const status = str(f, "status") as s.OrderStatus;
  const paymentStatus = str(f, "paymentStatus") as s.PaymentStatus;
  if (!s.ORDER_STATUSES.includes(status) || !s.PAYMENT_STATUSES.includes(paymentStatus)) return fail("Please choose a valid status.");
  const note = str(f, "note", 300);

  await db.update(s.orders).set({ status, paymentStatus, adminNote: str(f, "adminNote", 2000), updatedAt: Date.now() }).where(eq(s.orders.id, id));
  if (status !== order.status || note) await db.insert(s.orderEvents).values({ orderId: id, status, note });
  revalidatePath("/admin", "layout");
  return saved;
}

/** Moves an order one step forward. Does nothing if someone already moved it. */
export async function advanceOrder(f: FormData): Promise<void> {
  await requireAdmin();
  const id = int(f, "id");
  const from = str(f, "from") as s.OrderStatus;
  const next = NEXT_STATUS[from];
  if (!next) return;
  const moved = await db.update(s.orders).set({ status: next, updatedAt: Date.now() }).where(and(eq(s.orders.id, id), eq(s.orders.status, from))).returning({ id: s.orders.id });
  if (moved.length) await db.insert(s.orderEvents).values({ orderId: id, status: next, note: "" });
  revalidatePath("/admin", "layout");
}

/* ---------- Bulk requests ---------- */

export async function updateBulk(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  await ensureBulkTable();
  const status = str(f, "status") as s.BulkStatus;
  if (!s.BULK_STATUSES.includes(status)) return fail("Please choose a valid status.");
  await db.update(s.bulkRequests).set({ status, adminNote: str(f, "adminNote", 2000) }).where(eq(s.bulkRequests.id, int(f, "id")));
  revalidatePath("/admin", "layout");
  return saved;
}

/* ---------- Products ---------- */

export async function saveProduct(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const name = str(f, "name", 120);
  const price = money(f, "price");
  const colors = f.getAll("colors").map(String);
  const sizes = f.getAll("sizes").map(String);
  if (!name) return fail("Please give the product a name.");
  if (price <= 0) return fail("Please enter a price above zero.");
  if (colors.length === 0 || sizes.length === 0) return fail("Please tick at least one colour and one size.");

  const placement = (side: "Front" | "Back") => {
    const graphicId = int(f, `graphic${side}`);
    if (!graphicId) return undefined;
    return { graphicId, color: "auto", w: Math.max(30, int(f, `w${side}`, 190)), x: int(f, `x${side}`, 300), y: int(f, `y${side}`, 300) };
  };

  const compareAt = money(f, "compareAt");
  const values = {
    name,
    code: str(f, "code", 30),
    description: str(f, "description", 2000),
    categoryId: int(f, "categoryId") || null,
    collectionId: int(f, "collectionId") || null,
    style: str(f, "style", 40) || "classic",
    fabric: str(f, "fabric", 40),
    price,
    compareAt: compareAt > price ? compareAt : null,
    colors,
    sizes,
    images: jsonList(f, "images").filter((u) => u.startsWith("/api/uploads/")),
    art: { front: placement("Front"), back: placement("Back") },
    featured: bool(f, "featured"),
    bestseller: bool(f, "bestseller"),
    isNew: bool(f, "isNew"),
    active: bool(f, "active"),
  };

  let savedId = id;
  if (id) {
    await db.update(s.products).set(values).where(eq(s.products.id, id));
  } else {
    let slug = slugify(name) || "product";
    const clash = await db.select({ id: s.products.id }).from(s.products).where(eq(s.products.slug, slug));
    if (clash.length) slug = `${slug}-${Date.now().toString(36)}`;
    const code = values.code || `TG-${Date.now().toString(36).slice(-5).toUpperCase()}`;
    const [row] = await db.insert(s.products).values({ ...values, code, slug }).returning({ id: s.products.id });
    savedId = row.id;
  }
  refresh();
  if (!id) redirect(`/admin/products/${savedId}?created=1`);
  return saved;
}

export async function deleteProduct(f: FormData) {
  await requireAdmin();
  await db.delete(s.products).where(eq(s.products.id, int(f, "id")));
  refresh();
  redirect("/admin/products");
}

/* ---------- Categories and collections ---------- */

export async function saveCategory(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const name = str(f, "name", 80);
  if (!name) return fail("Please enter a name.");
  const values = { name, description: str(f, "description", 300), sort: int(f, "sort"), active: bool(f, "active") };
  if (id) await db.update(s.categories).set(values).where(eq(s.categories.id, id));
  else await db.insert(s.categories).values({ ...values, active: true, slug: slugify(name) || `category-${Date.now()}` }).onConflictDoNothing();
  refresh();
  return saved;
}

export async function deleteCategory(f: FormData) {
  await requireAdmin();
  await db.delete(s.categories).where(eq(s.categories.id, int(f, "id")));
  refresh();
}

export async function saveCollection(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const name = str(f, "name", 80);
  if (!name) return fail("Please enter a name.");
  const values = { name, tagline: str(f, "tagline", 200), sort: int(f, "sort"), active: bool(f, "active") };
  if (id) await db.update(s.collections).set(values).where(eq(s.collections.id, id));
  else await db.insert(s.collections).values({ ...values, active: true, slug: slugify(name) || `collection-${Date.now()}` }).onConflictDoNothing();
  refresh();
  return saved;
}

export async function deleteCollection(f: FormData) {
  await requireAdmin();
  await db.delete(s.collections).where(eq(s.collections.id, int(f, "id")));
  refresh();
}

/* ---------- Colours, sizes, fits, fabrics, styles ---------- */

const OPTION_TYPES: s.OptionType[] = ["style", "color", "size", "fit", "fabric"];

export async function saveOption(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const type = str(f, "type") as s.OptionType;
  if (!OPTION_TYPES.includes(type)) return fail("Unknown option type.");
  const label = str(f, "label", 80);
  if (!label) return fail("Please enter a name.");
  const value = str(f, "value", 200);
  if (type === "color" && !/^#[0-9a-fA-F]{6}$/.test(value)) return fail("Please pick a colour.");
  const values = { label, value, priceDelta: int(f, "priceDelta"), sort: int(f, "sort"), active: bool(f, "active") };

  if (id) {
    await db.update(s.options).set(values).where(eq(s.options.id, id));
  } else {
    const key = type === "size" ? label.toUpperCase().replace(/\s+/g, "") : slugify(label);
    if (!key) return fail("Please enter a name with letters or numbers.");
    const [row] = await db.insert(s.options).values({ ...values, active: true, type, key }).onConflictDoNothing().returning({ id: s.options.id });
    if (!row) return fail("There is already an option with this name.");
  }
  refresh();
  return saved;
}

export async function deleteOption(f: FormData) {
  await requireAdmin();
  await db.delete(s.options).where(eq(s.options.id, int(f, "id")));
  refresh();
}

/* ---------- Design library ---------- */

export async function addGraphic(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const name = str(f, "name", 80);
  const imageUrl = jsonList(f, "images").find((u) => u.startsWith("/api/uploads/"));
  if (!name) return fail("Please give the graphic a name.");
  if (!imageUrl) return fail("Please upload an image.");
  const aspect = Number(f.get("aspect")) || 1;
  await db.insert(s.graphics).values({ name, category: str(f, "category", 40) || "General", imageUrl, aspect });
  refresh();
  return { ok: true, message: "Added to the library" };
}

export async function toggleGraphic(f: FormData) {
  await requireAdmin();
  await db.update(s.graphics).set({ active: f.get("active") === "1" }).where(eq(s.graphics.id, int(f, "id")));
  refresh();
}

/* ---------- Website content ---------- */

export async function saveBanner(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const title = str(f, "title", 160);
  if (!title) return fail("Please enter a headline.");
  const ctaHref = str(f, "ctaHref", 200) || "/shop";
  if (!/^(\/|https:\/\/)/.test(ctaHref)) return fail("The button link must start with / or https://");
  const theme = str(f, "theme") as typeof s.banners.$inferInsert.theme;
  const values = {
    eyebrow: str(f, "eyebrow", 80),
    title,
    subtitle: str(f, "subtitle", 300),
    ctaLabel: str(f, "ctaLabel", 40),
    ctaHref,
    imageUrl: jsonList(f, "images")[0] ?? "",
    theme,
    sort: int(f, "sort"),
    active: id ? bool(f, "active") : true,
  };
  if (id) await db.update(s.banners).set(values).where(eq(s.banners.id, id));
  else await db.insert(s.banners).values(values);
  refresh();
  return saved;
}

export async function deleteBanner(f: FormData) {
  await requireAdmin();
  await db.delete(s.banners).where(eq(s.banners.id, int(f, "id")));
  refresh();
}

export async function saveTestimonial(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const name = str(f, "name", 80);
  const quote = str(f, "quote", 500);
  if (!name || !quote) return fail("Please enter the customer's name and their words.");
  const values = {
    name,
    quote,
    location: str(f, "location", 80),
    rating: Math.min(5, Math.max(1, int(f, "rating", 5))),
    sort: int(f, "sort"),
    active: id ? bool(f, "active") : true,
    isSample: false,
  };
  if (id) await db.update(s.testimonials).set(values).where(eq(s.testimonials.id, id));
  else await db.insert(s.testimonials).values(values);
  refresh();
  return saved;
}

export async function deleteTestimonial(f: FormData) {
  await requireAdmin();
  await db.delete(s.testimonials).where(eq(s.testimonials.id, int(f, "id")));
  refresh();
}

export async function saveSocialPost(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const id = int(f, "id");
  const href = str(f, "href", 300);
  if (href && !href.startsWith("https://")) return fail("The post link must start with https://");
  const imageUrl = jsonList(f, "images")[0] ?? "";
  const productId = int(f, "productId") || null;
  if (!imageUrl && !productId) return fail("Please upload a photo or choose a product.");
  const values = { caption: str(f, "caption", 200), href, imageUrl, productId, sort: int(f, "sort"), active: id ? bool(f, "active") : true };
  if (id) await db.update(s.socialPosts).set(values).where(eq(s.socialPosts.id, id));
  else await db.insert(s.socialPosts).values(values);
  refresh();
  return saved;
}

export async function deleteSocialPost(f: FormData) {
  await requireAdmin();
  await db.delete(s.socialPosts).where(eq(s.socialPosts.id, int(f, "id")));
  refresh();
}

/* ---------- Store settings ---------- */

const safeUrl = (v: string) => (v === "" || v.startsWith("https://") ? v : `https://${v.replace(/^http:\/\//, "")}`);

export async function saveSettings(_: FormResult, f: FormData): Promise<FormResult> {
  await requireAdmin();
  const current = await readSettings();
  const section = str(f, "section");
  let next: StoreSettings = current;

  if (section === "store") {
    next = {
      ...current,
      store: {
        tagline: str(f, "tagline", 200),
        phone: str(f, "phone", 40),
        whatsapp: str(f, "whatsapp", 40),
        email: str(f, "email", 120),
        address: str(f, "address", 200),
        facebook: safeUrl(str(f, "facebook", 200)),
        instagram: safeUrl(str(f, "instagram", 200)),
        tiktok: safeUrl(str(f, "tiktok", 200)),
        youtube: safeUrl(str(f, "youtube", 200)),
      },
    };
  } else if (section === "homepage") {
    next = {
      ...current,
      announcement: { active: bool(f, "announcementActive"), text: str(f, "announcementText", 160) },
      hero: {
        eyebrow: str(f, "eyebrow", 80),
        headline: str(f, "headline", 60) || current.hero.headline,
        subhead: str(f, "subhead", 300),
        ctaPrimary: str(f, "ctaPrimary", 40) || current.hero.ctaPrimary,
        ctaSecondary: str(f, "ctaSecondary", 40) || current.hero.ctaSecondary,
      },
    };
  } else if (section === "pages") {
    next = {
      ...current,
      about: { heading: str(f, "aboutHeading", 160), body: str(f, "aboutBody", 6000) },
      policies: {
        shipping: str(f, "shipping", 6000),
        returns: str(f, "returns", 6000),
        privacy: str(f, "privacy", 6000),
        terms: str(f, "terms", 6000),
      },
    };
  } else if (section === "pricing") {
    next = {
      ...current,
      pricing: { customBase: money(f, "customBase"), sidePrint: money(f, "sidePrint"), extraLayer: money(f, "extraLayer"), uploadFee: money(f, "uploadFee") },
      shipping: { kushtia: money(f, "kushtia"), dhaka: money(f, "dhaka"), outside: money(f, "outside"), freeAbove: money(f, "freeAbove"), eta: str(f, "eta", 200) },
    };
  } else if (section === "payments") {
    const bkashNumber = str(f, "bkashNumber", 20);
    const nagadNumber = str(f, "nagadNumber", 20);
    if (bool(f, "bkashEnabled") && !/^01[3-9]\d{8}$/.test(bkashNumber)) return fail("Please enter your bKash number like 017XXXXXXXX, or switch bKash off.");
    if (bool(f, "nagadEnabled") && !/^01[3-9]\d{8}$/.test(nagadNumber)) return fail("Please enter your Nagad number like 017XXXXXXXX, or switch Nagad off.");
    if (!bool(f, "codEnabled") && !bool(f, "bkashEnabled") && !bool(f, "nagadEnabled")) return fail("Please leave at least one payment method on.");
    next = {
      ...current,
      payments: {
        cod: { enabled: bool(f, "codEnabled") },
        bkash: { enabled: bool(f, "bkashEnabled"), number: bkashNumber, accountType: str(f, "bkashType", 20) || "Personal" },
        nagad: { enabled: bool(f, "nagadEnabled"), number: nagadNumber, accountType: str(f, "nagadType", 20) || "Personal" },
      },
    };
  } else if (section === "bulk") {
    const tiers = [1, 2, 3]
      .map((i) => ({ min: money(f, `tierMin${i}`), off: Math.min(90, money(f, `tierOff${i}`)) }))
      .filter((t) => t.min > 0 && t.off > 0)
      .sort((a, b) => a.min - b.min);
    next = { ...current, bulk: { minQty: Math.max(2, money(f, "minQty")), tiers } };
  } else {
    return fail("Unknown settings section.");
  }

  const value = mergeSettings(next);
  await db.insert(s.settings).values({ key: "store", value }).onConflictDoUpdate({ target: s.settings.key, set: { value } });
  refresh();
  return saved;
}
