import { NextResponse } from "next/server";
import { allow, clientIp } from "@/lib/rate-limit";
import { addSubscriber } from "@/lib/subscribers";

export async function POST(request: Request) {
  if (!allow(`subscribe:${clientIp(request.headers)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { contact?: unknown } | null;
  const lang = request.headers.get("cookie")?.match(/(?:^|;\s*)lang=(\w+)/)?.[1] ?? "en";
  const result = await addSubscriber(typeof body?.contact === "string" ? body.contact : "", lang);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
