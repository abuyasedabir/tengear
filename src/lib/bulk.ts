import { randomInt } from "node:crypto";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema as s } from "@/db";
import { DISTRICTS, normalizePhone } from "./bd";
import { bulkEstimate } from "./bulk-pricing";
import { getOptions, getSettings } from "./store";

let tableReady: Promise<unknown> | undefined;

/** Creates the bulk request table on stores set up before bulk orders existed. Safe to run any number of times. */
export function ensureBulkTable() {
  tableReady ??= db.run(sql`CREATE TABLE IF NOT EXISTS bulk_requests (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    number text NOT NULL UNIQUE,
    name text NOT NULL,
    phone text NOT NULL,
    email text DEFAULT '' NOT NULL,
    organisation text DEFAULT '' NOT NULL,
    district text DEFAULT '' NOT NULL,
    quantity integer NOT NULL,
    style text DEFAULT '' NOT NULL,
    colors text DEFAULT '[]' NOT NULL,
    print text DEFAULT 'front' NOT NULL,
    needed_by text DEFAULT '' NOT NULL,
    sizes text DEFAULT '' NOT NULL,
    design_url text DEFAULT '' NOT NULL,
    design_help integer DEFAULT false NOT NULL,
    notes text DEFAULT '' NOT NULL,
    estimate integer DEFAULT 0 NOT NULL,
    status text DEFAULT 'new' NOT NULL,
    admin_note text DEFAULT '' NOT NULL,
    created_at integer NOT NULL
  )`).catch((error) => {
    tableReady = undefined;
    throw error;
  });
  return tableReady;
}

export const bulkSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z.string().trim().max(20),
  email: z.union([z.literal(""), z.string().trim().email("Please check your email address.").max(120)]),
  organisation: z.string().trim().max(120),
  district: z.string().refine((d) => DISTRICTS.includes(d), "Please choose your district."),
  quantity: z.number().int().min(1).max(100000),
  style: z.string().max(40),
  colors: z.array(z.string().max(40)).max(12),
  print: z.enum(["front", "back", "both"]),
  neededBy: z.string().max(20),
  sizes: z.string().trim().max(400),
  designUrl: z.union([z.literal(""), z.string().regex(/^\/api\/uploads\/[\w-]+$/)]),
  designHelp: z.boolean(),
  notes: z.string().trim().max(2000),
});

export type BulkInput = z.infer<typeof bulkSchema>;

export async function createBulkRequest(input: BulkInput) {
  const phone = normalizePhone(input.phone);
  if (!phone) return { ok: false as const, error: "Please enter a valid Bangladeshi mobile number, like 017XXXXXXXX." };
  const [settings, options] = await Promise.all([getSettings(), getOptions()]);
  if (input.quantity < settings.bulk.minQty) return { ok: false as const, error: `Bulk orders start at ${settings.bulk.minQty} shirts.` };

  const style = options.styles.find((o) => o.key === input.style);
  const est = bulkEstimate({
    qty: input.quantity,
    fees: settings.pricing,
    styleDelta: style?.priceDelta ?? 0,
    sides: input.print === "both" ? 2 : 1,
    tiers: settings.bulk.tiers,
  });

  await ensureBulkTable();
  for (let attempt = 0; attempt < 5; attempt++) {
    const number = `B-${randomInt(10000, 99999)}`;
    try {
      await db.insert(s.bulkRequests).values({ ...input, phone, style: style?.label ?? input.style, estimate: est.total, number });
      return { ok: true as const, number, estimate: est.total };
    } catch (error) {
      if (!String(error).includes("UNIQUE")) throw error;
    }
  }
  throw new Error("Could not create a request number.");
}
