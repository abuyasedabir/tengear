import { NextResponse } from "next/server";
import { bulkSchema, createBulkRequest } from "@/lib/bulk";
import { allow, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!allow(`bulk:${clientIp(request.headers)}`, 6, 60 * 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a while or message us on WhatsApp." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  }
  const result = await createBulkRequest(parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
