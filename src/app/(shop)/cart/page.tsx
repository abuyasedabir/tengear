import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Your cart" };

export default async function CartPage() {
  const { shipping } = await getSettings();
  return <CartView freeAbove={shipping.freeAbove} />;
}
