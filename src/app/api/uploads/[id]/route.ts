import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db.select().from(s.uploads).where(eq(s.uploads.id, id));
  if (!row) return new Response("Not found", { status: 404 });
  const bytes = new Uint8Array(row.data);
  return new Response(bytes, {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
