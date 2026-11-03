import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { normalizePhone } from "@/lib/bd";
import { allow, clientIp } from "@/lib/rate-limit";

/** Order lookup needs both the order number and the phone on the order, so numbers alone reveal nothing. */
export async function POST(request: Request) {
  if (!allow(`track:${clientIp(request.headers)}`, 30, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const number = String(body?.number ?? "").trim().toUpperCase();
  const phone = normalizePhone(String(body?.phone ?? ""));
  if (!number || !phone) return NextResponse.json({ error: "Please enter your order number and mobile number." }, { status: 400 });

  const [order] = await db.select().from(s.orders).where(and(eq(s.orders.number, number), eq(s.orders.phone, phone)));
  if (!order) return NextResponse.json({ error: "We couldn't find an order with those details." }, { status: 404 });
  return NextResponse.json({ href: `/order/${order.number}?t=${order.token}` });
}
