import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createOrder, OrderError } from "@/lib/orders";
import { allow, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!allow(`order:${clientIp(request.headers)}`, 20, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many orders from this connection. Please try again in a few minutes." }, { status: 429 });
  }
  try {
    const order = await createOrder(await request.json().catch(() => null));
    revalidatePath("/admin", "layout");
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof OrderError) return NextResponse.json({ error: error.message }, { status: 422 });
    console.error("Order failed", error);
    return NextResponse.json({ error: "We couldn't place your order. Please try again." }, { status: 500 });
  }
}
