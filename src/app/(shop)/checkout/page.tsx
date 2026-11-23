import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { DISTRICTS } from "@/lib/bd";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { payments, shipping } = await getSettings();
  return (
    <CheckoutForm
      districts={DISTRICTS}
      payments={{
        bkash: { number: payments.bkash.number, accountType: payments.bkash.accountType },
        nagad: { number: payments.nagad.number, accountType: payments.nagad.accountType },
      }}
      eta={shipping.eta}
      rates={{ kushtia: shipping.kushtia, dhaka: shipping.dhaka, outside: shipping.outside, freeAbove: shipping.freeAbove }}
    />
  );
}
