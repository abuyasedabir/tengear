import { NextResponse } from "next/server";
import { z } from "zod";
import { cartItemSchema, paymentChoices, priceItems } from "@/lib/orders";
import { shippingFor } from "@/lib/pricing";

const body = z.object({ items: z.array(cartItemSchema).max(50), district: z.string().max(40).optional() });

/** The authoritative price of the cart, shown on the cart and checkout pages. */
export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Your cart could not be read." }, { status: 400 });

  const { priced, problems, subtotal, settings } = await priceItems(parsed.data.items);
  const shipping = parsed.data.district ? shippingFor(parsed.data.district, subtotal, settings.shipping) : null;
  return NextResponse.json({
    lines: priced.map((p) => ({ key: p.item.key, name: p.name, unitPrice: p.unitPrice, breakdown: p.breakdown })),
    problems,
    subtotal,
    shipping,
    total: subtotal + (shipping ?? 0),
    payments: paymentChoices(settings),
  });
}
