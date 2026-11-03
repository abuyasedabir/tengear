import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** Serves a library graphic in the requested colour. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db.select().from(s.graphics).where(eq(s.graphics.id, Number(id) || 0));
  if (!row?.svg) return new Response("Not found", { status: 404 });

  const raw = new URL(request.url).searchParams.get("color") ?? "111111";
  const color = /^[0-9a-fA-F]{6}$/.test(raw) ? `#${raw}` : "#111111";
  return new Response(row.svg.replaceAll("currentColor", color), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
