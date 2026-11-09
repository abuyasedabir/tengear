import { sqliteTable, text, integer, real, blob, index, uniqueIndex } from "drizzle-orm/sqlite-core";

const now = () => Date.now();

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const collections = sqliteTable("collections", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

/** Art placed on a generated product image: a library graphic at a position on the shirt. */
export type ArtPlacement = { graphicId: number; color: string; w: number; x: number; y: number };
export type ProductArt = { front?: ArtPlacement; back?: ArtPlacement };

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    collectionId: integer("collection_id").references(() => collections.id, { onDelete: "set null" }),
    style: text("style").notNull().default("classic"),
    fabric: text("fabric").notNull().default(""),
    price: integer("price").notNull(),
    compareAt: integer("compare_at"),
    colors: text("colors", { mode: "json" }).$type<string[]>().notNull().default([]),
    sizes: text("sizes", { mode: "json" }).$type<string[]>().notNull().default([]),
    images: text("images", { mode: "json" }).$type<string[]>().notNull().default([]),
    art: text("art", { mode: "json" }).$type<ProductArt>().notNull().default({}),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    bestseller: integer("bestseller", { mode: "boolean" }).notNull().default(false),
    isNew: integer("is_new", { mode: "boolean" }).notNull().default(false),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (t) => [index("products_active_idx").on(t.active), index("products_category_idx").on(t.categoryId)],
);

/** Everything a shopper can choose: shirt styles, colours, sizes, fits and fabrics. */
export type OptionType = "style" | "color" | "size" | "fit" | "fabric";

export const options = sqliteTable(
  "options",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    type: text("type").$type<OptionType>().notNull(),
    key: text("key").notNull(),
    label: text("label").notNull(),
    /** Hex value for colours; short description for other types. */
    value: text("value").notNull().default(""),
    priceDelta: integer("price_delta").notNull().default(0),
    sort: integer("sort").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
  },
  (t) => [uniqueIndex("options_type_key").on(t.type, t.key)],
);

export const graphics = sqliteTable("graphics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull().default("General"),
  /** Single-colour SVG source using currentColor, which can be recoloured in the studio. */
  svg: text("svg"),
  /** Uploaded artwork. Used instead of svg, and cannot be recoloured. */
  imageUrl: text("image_url"),
  /** Height divided by width. */
  aspect: real("aspect").notNull().default(1),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const uploads = sqliteTable("uploads", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull().default("design"),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
  createdAt: integer("created_at").notNull().$defaultFn(now),
});

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  phone: text("phone").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull().default(""),
  district: text("district").notNull().default(""),
  address: text("address").notNull().default(""),
  createdAt: integer("created_at").notNull().$defaultFn(now),
});

export const ORDER_STATUSES = ["pending", "confirmed", "printing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ["unpaid", "awaiting_verification", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentMethod = "cod" | "bkash" | "nagad";

export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    number: text("number").notNull().unique(),
    token: text("token").notNull(),
    customerId: integer("customer_id").references(() => customers.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull().default(""),
    district: text("district").notNull(),
    area: text("area").notNull().default(""),
    address: text("address").notNull(),
    notes: text("notes").notNull().default(""),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    total: integer("total").notNull(),
    paymentMethod: text("payment_method").$type<PaymentMethod>().notNull(),
    paymentStatus: text("payment_status").$type<PaymentStatus>().notNull().default("unpaid"),
    paymentTrx: text("payment_trx").notNull().default(""),
    paymentSender: text("payment_sender").notNull().default(""),
    status: text("status").$type<OrderStatus>().notNull().default("pending"),
    adminNote: text("admin_note").notNull().default(""),
    createdAt: integer("created_at").notNull().$defaultFn(now),
    updatedAt: integer("updated_at").notNull().$defaultFn(now),
  },
  (t) => [index("orders_status_idx").on(t.status), index("orders_phone_idx").on(t.phone)],
);

export type StoredPriceLine = { label: string; amount: number };

export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    kind: text("kind").$type<"product" | "custom">().notNull(),
    name: text("name").notNull(),
    qty: integer("qty").notNull(),
    unitPrice: integer("unit_price").notNull(),
    style: text("style").notNull().default(""),
    colorLabel: text("color_label").notNull().default(""),
    colorHex: text("color_hex").notNull().default(""),
    size: text("size").notNull().default(""),
    fit: text("fit").notNull().default(""),
    fabric: text("fabric").notNull().default(""),
    previewFront: text("preview_front").notNull().default(""),
    previewBack: text("preview_back").notNull().default(""),
    design: text("design", { mode: "json" }).$type<unknown>(),
    breakdown: text("breakdown", { mode: "json" }).$type<StoredPriceLine[]>().notNull().default([]),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const orderEvents = sqliteTable(
  "order_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
    note: text("note").notNull().default(""),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (t) => [index("order_events_order_idx").on(t.orderId)],
);

export const banners = sqliteTable("banners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  eyebrow: text("eyebrow").notNull().default(""),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  ctaLabel: text("cta_label").notNull().default(""),
  ctaHref: text("cta_href").notNull().default("/shop"),
  imageUrl: text("image_url").notNull().default(""),
  theme: text("theme").$type<"signal" | "bottle" | "ink" | "bone">().notNull().default("signal"),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const testimonials = sqliteTable("testimonials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  location: text("location").notNull().default(""),
  rating: integer("rating").notNull().default(5),
  quote: text("quote").notNull(),
  /** Seeded examples. Hidden unless SHOW_SAMPLE_CONTENT=true; saving one in admin clears the flag. */
  isSample: integer("is_sample", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const socialPosts = sqliteTable("social_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  caption: text("caption").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  href: text("href").notNull().default(""),
  /** Product whose generated image is shown when there is no photo. */
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }).$type<unknown>().notNull(),
});

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default("Owner"),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull().$defaultFn(now),
});

export const BULK_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type BulkStatus = (typeof BULK_STATUSES)[number];

/** Quote requests for 20+ shirts: teams, offices, batches and events. */
export const bulkRequests = sqliteTable("bulk_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  number: text("number").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  organisation: text("organisation").notNull().default(""),
  district: text("district").notNull().default(""),
  quantity: integer("quantity").notNull(),
  style: text("style").notNull().default(""),
  colors: text("colors", { mode: "json" }).$type<string[]>().notNull().default([]),
  print: text("print").notNull().default("front"),
  neededBy: text("needed_by").notNull().default(""),
  sizes: text("sizes").notNull().default(""),
  designUrl: text("design_url").notNull().default(""),
  designHelp: integer("design_help", { mode: "boolean" }).notNull().default(false),
  notes: text("notes").notNull().default(""),
  estimate: integer("estimate").notNull().default(0),
  status: text("status").$type<BulkStatus>().notNull().default("new"),
  adminNote: text("admin_note").notNull().default(""),
  createdAt: integer("created_at").notNull().$defaultFn(now),
});
