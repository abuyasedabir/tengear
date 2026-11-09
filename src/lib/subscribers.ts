import { sql } from "drizzle-orm";
import { db } from "@/db";
import { normalizePhone } from "./bd";

let tableReady: Promise<unknown> | undefined;

/** Creates the subscriber list on first use, so no database migration is needed. Safe to run any number of times. */
export function ensureSubscribersTable() {
  tableReady ??= db
    .run(sql`CREATE TABLE IF NOT EXISTS subscribers (
      id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      contact text NOT NULL UNIQUE,
      kind text NOT NULL,
      lang text DEFAULT 'en' NOT NULL,
      created_at integer NOT NULL
    )`)
    .catch((error) => {
      tableReady = undefined;
      throw error;
    });
  return tableReady;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Accepts an email address or a Bangladeshi mobile number. */
export function parseContact(raw: string): { contact: string; kind: "email" | "phone" } | null {
  const value = raw.trim();
  if (!value || value.length > 120) return null;
  if (value.includes("@")) return EMAIL.test(value) ? { contact: value.toLowerCase(), kind: "email" } : null;
  const phone = normalizePhone(value);
  return phone ? { contact: phone, kind: "phone" } : null;
}

export async function addSubscriber(raw: string, lang: string) {
  const parsed = parseContact(raw);
  if (!parsed) return { ok: false as const, error: "Please enter a valid email or Bangladeshi mobile number." };
  await ensureSubscribersTable();
  await db.run(
    sql`INSERT INTO subscribers (contact, kind, lang, created_at) VALUES (${parsed.contact}, ${parsed.kind}, ${lang === "bn" ? "bn" : "en"}, ${Date.now()}) ON CONFLICT(contact) DO NOTHING`,
  );
  return { ok: true as const };
}

export type Subscriber = { id: number; contact: string; kind: string; lang: string; created_at: number };

export async function listSubscribers() {
  await ensureSubscribersTable();
  return db.all<Subscriber>(sql`SELECT id, contact, kind, lang, created_at FROM subscribers ORDER BY id DESC LIMIT 2000`);
}
