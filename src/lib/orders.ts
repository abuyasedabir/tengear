import { randomBytes } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema as s } from "@/db";
import { DISTRICTS, normalizePhone } from "./bd";
import { priceCustom, priceProduct, shippingFor, sumLines, type PriceLine } from "./pricing";
import { getOptions, getSettings } from "./store";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const coord = z.number().min(-200).max(900);
const localAsset = z.string().regex(/^\/api\/(uploads|graphics)\/[\w-]+(\?color=[0-9a-fA-F]{6})?$/);

const effect = z.enum(["clean", "worn", "grunge"]);

const layerBase = {
  id: z.string().max(40),
  side: z.enum(["front", "back"]),
  x: coord,
  y: coord,
  rotation: z.number().min(-360).max(360),
};

const layer = z.discriminatedUnion("type", [
  z.object({
    ...layerBase,
    type: z.literal("text"),
    text: z.string().min(1).max(160),
    font: z.string().max(30),
    color: hex,
    size: z.number().min(4).max(400),
    spacing: z.number().min(-5).max(40),
    italic: z.boolean(),
    curve: z.number().min(-100).max(100).optional(),
    outline: z.number().min(0).max(30).optional(),
    outlineColor: hex.optional(),
    shadow: z.boolean().optional(),
    shadowColor: hex.optional(),
    effect: effect.optional(),
  }),
  z.object({
    ...layerBase,
    type: z.literal("image"),
    source: z.enum(["upload", "graphic"]),
    src: localAsset,
    name: z.string().max(120),
    graphicId: z.number().int().optional(),
    color: hex.optional(),
    aspect: z.number().min(0.02).max(50),
    w: z.number().min(4).max(800),
    flip: z.boolean().optional(),
    effect: effect.optional(),
  }),
]);

const preview = z.string().regex(/^\/api\/uploads\/[\w-]+$/).optional();

export const cartItemSchema = z.object({
  key: z.string().max(80),
  kind: z.enum(["product", "custom"]),
  qty: z.number().int().min(1).max(200),
  productId: z.number().int().optional(),
  style: z.string().max(40),
  color: z.string().max(40),
  size: z.string().max(10),
  fit: z.string().max(40).optional(),
  fabric: z.string().max(40).optional(),
  layers: z.array(layer).max(24).optional(),
  previewFront: preview,
  previewBack: preview,
});
export type ServerCartItem = z.infer<typeof cartItemSchema>;

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  phone: z.string().trim().max(20),
  email: z.union([z.literal(""), z.string().trim().email("Please check your email address.").max(120)]),
  district: z.string().refine((d) => DISTRICTS.includes(d), "Please choose your district."),
  area: z.string().trim().max(80),
  address: z.string().trim().min(5, "Please enter your full delivery address.").max(300),
  notes: z.string().trim().max(500),
  paymentMethod: z.enum(["cod", "bkash", "nagad"]),
  paymentSender: z.string().trim().max(20),
  paymentTrx: z.string().trim().max(30),
});

export class OrderError extends Error {}

type PricedItem = {
  item: ServerCartItem;
  name: string;
  unitPrice: number;
  breakdown: PriceLine[];
  styleLabel: string;
  colorLabel: string;
  colorHex: string;
  fitLabel: string;
  fabricLabel: string;
};

/** Works out every price from the database. Prices sent by the browser are never used. */
export async function priceItems(items: ServerCartItem[]) {
  const settings = await getSettings();
  const options = await getOptions();

  const ids = items.flatMap((i) => (i.kind === "product" && i.productId ? [i.productId] : []));
  const products = ids.length
    ? await db.select().from(s.products).where(and(inArray(s.products.id, ids), eq(s.products.active, true)))
    : [];

  const priced: PricedItem[] = [];
  const problems: { key: string; message: string }[] = [];

  for (const item of items) {
    const color = options.colors.find((c) => c.key === item.color);
    const size = options.sizes.find((o) => o.key === item.size);
    if (!color || !size) {
      problems.push({ key: item.key, message: "This colour or size is no longer available." });
      continue;
    }

    if (item.kind === "product") {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        problems.push({ key: item.key, message: "This product is no longer available." });
        continue;
      }
      if (!product.colors.includes(item.color) || !product.sizes.includes(item.size)) {
        problems.push({ key: item.key, message: "This colour or size is no longer available for this product." });
        continue;
      }
      const breakdown = priceProduct({ base: product.price, size });
      priced.push({
        item,
        name: product.name,
        unitPrice: sumLines(breakdown),
        breakdown,
        styleLabel: options.styles.find((o) => o.key === product.style)?.label ?? product.style,
        colorLabel: color.label,
        colorHex: color.value,
        fitLabel: "",
        fabricLabel: options.fabrics.find((o) => o.key === product.fabric)?.label ?? "",
      });
    } else {
      const style = options.styles.find((o) => o.key === item.style);
      const fabric = options.fabrics.find((o) => o.key === item.fabric);
      const fit = options.fits.find((o) => o.key === item.fit);
      if (!style || !fabric || !fit) {
        problems.push({ key: item.key, message: "One of the options on this shirt is no longer available." });
        continue;
      }
      const breakdown = priceCustom({ fees: settings.pricing, style, fabric, fit, size, layers: item.layers ?? [] });
      priced.push({
        item,
        name: `Custom ${style.label}`,
        unitPrice: sumLines(breakdown),
        breakdown,
        styleLabel: style.label,
        colorLabel: color.label,
        colorHex: color.value,
        fitLabel: fit.label,
        fabricLabel: fabric.label,
      });
    }
  }
  const subtotal = priced.reduce((sum, p) => sum + p.unitPrice * p.item.qty, 0);
  return { priced, problems, subtotal, settings };
}

export function paymentChoices(settings: Awaited<ReturnType<typeof getSettings>>) {
  const { cod, bkash, nagad } = settings.payments;
  return {
    cod: cod.enabled,
    bkash: bkash.enabled && Boolean(normalizePhone(bkash.number)),
    nagad: nagad.enabled && Boolean(normalizePhone(nagad.number)),
  };
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function orderNumber() {
  const bytes = randomBytes(6);
  const code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `TG-${code}`;
}

export async function createOrder(raw: unknown) {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) throw new OrderError(parsed.error.issues[0]?.message ?? "Please check your details.");
  const input = parsed.data;

  const phone = normalizePhone(input.phone);
  if (!phone) throw new OrderError("Please enter a valid Bangladeshi mobile number, like 017XXXXXXXX.");

  const { priced, problems, subtotal, settings } = await priceItems(input.items);
  if (problems.length > 0) throw new OrderError(problems[0].message);

  const allowed = paymentChoices(settings);
  if (!allowed[input.paymentMethod]) throw new OrderError("That payment method isn't available right now.");

  let paymentSender = "";
  let paymentTrx = "";
  if (input.paymentMethod !== "cod") {
    const sender = normalizePhone(input.paymentSender);
    if (!sender) throw new OrderError("Please enter the mobile number you sent the money from.");
    if (!/^[A-Za-z0-9]{6,30}$/.test(input.paymentTrx)) throw new OrderError("Please enter the transaction ID from your payment message.");
    paymentSender = sender;
    paymentTrx = input.paymentTrx.toUpperCase();
  }

  const shipping = shippingFor(input.district, subtotal, settings.shipping);
  const number = orderNumber();
  const token = randomBytes(18).toString("base64url");

  await db.transaction(async (tx) => {
    const [customer] = await tx
      .insert(s.customers)
      .values({ phone, name: input.name, email: input.email, district: input.district, address: input.address })
      .onConflictDoUpdate({
        target: s.customers.phone,
        set: { name: input.name, email: input.email, district: input.district, address: input.address },
      })
      .returning({ id: s.customers.id });

    const [order] = await tx
      .insert(s.orders)
      .values({
        number,
        token,
        customerId: customer.id,
        name: input.name,
        phone,
        email: input.email,
        district: input.district,
        area: input.area,
        address: input.address,
        notes: input.notes,
        subtotal,
        shipping,
        total: subtotal + shipping,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === "cod" ? "unpaid" : "awaiting_verification",
        paymentSender,
        paymentTrx,
      })
      .returning({ id: s.orders.id });

    await tx.insert(s.orderItems).values(
      priced.map((p) => ({
        orderId: order.id,
        productId: p.item.kind === "product" ? p.item.productId : null,
        kind: p.item.kind,
        name: p.name,
        qty: p.item.qty,
        unitPrice: p.unitPrice,
        style: p.styleLabel,
        colorLabel: p.colorLabel,
        colorHex: p.colorHex,
        size: p.item.size,
        fit: p.fitLabel,
        fabric: p.fabricLabel,
        previewFront: p.item.previewFront ?? "",
        previewBack: p.item.previewBack ?? "",
        design: p.item.kind === "custom" ? { style: p.item.style, layers: p.item.layers ?? [] } : null,
        breakdown: p.breakdown,
      })),
    );

    await tx.insert(s.orderEvents).values({ orderId: order.id, status: "pending" });
  });

  return { number, token };
}

export const STATUS_LABELS: Record<s.OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  printing: "Printing",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_LABELS: Record<s.PaymentStatus, string> = {
  unpaid: "To be paid",
  awaiting_verification: "Checking your payment",
  paid: "Paid",
  refunded: "Refunded",
};

export const METHOD_LABELS: Record<s.PaymentMethod, string> = {
  cod: "Cash on Delivery",
  bkash: "bKash",
  nagad: "Nagad",
};
