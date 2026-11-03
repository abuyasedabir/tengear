import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db, schema as s } from "@/db";
import { allow, clientIp } from "@/lib/rate-limit";

const MAX_BYTES = 4 * 1024 * 1024;

/** Identifies the real file type from its first bytes rather than trusting the browser. SVG is rejected on purpose. */
function sniffImage(b: Buffer): string | null {
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  if (!allow(`upload:${clientIp(request.headers)}`, 60, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many uploads. Please wait a few minutes and try again." }, { status: 429 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Please choose an image under 4 MB." }, { status: 413 });

  const data = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(data);
  if (!mime) return NextResponse.json({ error: "Please upload a PNG, JPG or WebP image." }, { status: 415 });

  const kind = form?.get("kind") === "preview" ? "preview" : "design";
  const id = randomUUID();
  await db.insert(s.uploads).values({ id, kind, mime, size: data.length, data });
  return NextResponse.json({ id, url: `/api/uploads/${id}` });
}
