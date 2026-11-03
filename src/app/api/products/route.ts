import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/store";

export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 100);
  return NextResponse.json(await getProductsByIds(ids));
}
