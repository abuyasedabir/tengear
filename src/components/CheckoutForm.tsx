"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatTaka } from "@/lib/bd";
import { toServerItem, useCart } from "@/lib/cart";
import { useQuote } from "@/lib/use-quote";
import { CartThumb } from "./CartThumb";

type Method = "cod" | "bkash" | "nagad";
const LABELS: Record<Method, string> = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };

export function CheckoutForm({ districts, payments, eta }: {
  districts: string[];
  payments: { bkash: { number: string; accountType: string }; nagad: { number: string; accountType: string } };
  eta: string;
}) {
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", email: "", district: "", area: "", address: "", notes: "", paymentSender: "", paymentTrx: "" });
  const [method, setMethod] = useState<Method | null>(null);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const placed = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const { quote } = useQuote(items, form.district);

  const available = (["cod", "bkash", "nagad"] as Method[]).filter((m) => quote?.payments[m]);
  useEffect(() => {
    if (quote && (!method || !available.includes(method))) setMethod(available[0] ?? null);
  }, [quote]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (!ready) return <div className="wrap min-h-[60vh]" />;

  if (items.length === 0 && !placed.current) {
    return (
      <div className="wrap flex min-h-[50vh] flex-col items-start justify-center py-16">
        <h1 className="display text-[clamp(3.5rem,9vw,7rem)]">Nothing to check out</h1>
        <Link href="/shop" className="btn btn-ink mt-6">Shop shirts</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!method) return setError("Please choose a payment method.");
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethod: method, items: items.map(toServerItem) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "We couldn't place your order. Please try again.");
      placed.current = true;
      clear();
      router.push(`/order/${data.number}?t=${data.token}&new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't place your order. Please try again.");
      setPlacing(false);
      requestAnimationFrame(() => errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
    }
  }

  const mobile = method === "bkash" || method === "nagad" ? payments[method] : null;

  return (
    <form onSubmit={submit} className="wrap py-8 md:py-12">
      <h1 className="display text-[clamp(3.5rem,9vw,8rem)]">Checkout</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-10">
          <section>
            <h2 className="spec mb-4 border-b border-ink/15 pb-2 text-muted">01 · Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" id="name"><input id="name" required autoComplete="name" className="field" value={form.name} onChange={set("name")} /></Field>
              <Field label="Mobile number" id="phone"><input id="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="017XXXXXXXX" className="field" value={form.phone} onChange={set("phone")} /></Field>
              <Field label="Email (optional)" id="email" wide><input id="email" type="email" autoComplete="email" className="field" value={form.email} onChange={set("email")} /></Field>
            </div>
          </section>

          <section>
            <h2 className="spec mb-4 border-b border-ink/15 pb-2 text-muted">02 · Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="District" id="district">
                <select id="district" required className="field" value={form.district} onChange={set("district")}>
                  <option value="">Choose a district</option>
                  {districts.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Thana or area (optional)" id="area"><input id="area" className="field" value={form.area} onChange={set("area")} /></Field>
              <Field label="Full address" id="address" wide><textarea id="address" required rows={2} autoComplete="street-address" placeholder="House, road, village or landmark" className="field" value={form.address} onChange={set("address")} /></Field>
              <Field label="Order note (optional)" id="notes" wide><input id="notes" className="field" value={form.notes} onChange={set("notes")} /></Field>
            </div>
            <p className="mt-3 text-sm text-muted">{eta}</p>
          </section>

          <section>
            <h2 className="spec mb-4 border-b border-ink/15 pb-2 text-muted">03 · Payment</h2>
            <div className="space-y-2" role="radiogroup" aria-label="Payment method">
              {available.map((m) => (
                <label key={m} className={`flex min-h-14 cursor-pointer items-center gap-3 border-[1.5px] px-4 py-3 transition-colors ${method === m ? "border-ink bg-white" : "border-bone-3 hover:border-ink/50"}`}>
                  <input type="radio" name="payment" className="h-4 w-4 accent-signal" checked={method === m} onChange={() => setMethod(m)} />
                  <span className="font-semibold">{LABELS[m]}</span>
                  <span className="ml-auto text-right text-sm text-muted">{m === "cod" ? "Pay when it arrives" : "Pay now by Send Money"}</span>
                </label>
              ))}
            </div>

            {mobile && (
              <div className="mt-4 bg-bone-2 p-4">
                <ol className="list-inside list-decimal space-y-1 text-sm">
                  <li>Open {LABELS[method!]} and choose <b>Send Money</b>.</li>
                  <li>Send <b>{quote && form.district ? formatTaka(quote.total) : "your order total"}</b> to <b className="whitespace-nowrap">{mobile.number}</b> ({mobile.accountType}).</li>
                  <li>Enter the details from your payment message below.</li>
                </ol>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Number you paid from" id="sender"><input id="sender" required type="tel" className="field" placeholder="017XXXXXXXX" value={form.paymentSender} onChange={set("paymentSender")} /></Field>
                  <Field label="Transaction ID" id="trx"><input id="trx" required className="field uppercase" value={form.paymentTrx} onChange={set("paymentTrx")} /></Field>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="self-start bg-bone-2 p-6 lg:sticky lg:top-28">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((item) => {
              const line = quote?.lines.find((l) => l.key === item.key);
              return (
                <li key={item.key} className="flex gap-3 text-sm">
                  <div className="h-16 w-14 shrink-0 bg-bone p-0.5"><CartThumb item={item} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{item.name}</p>
                    <p className="text-muted">{item.colorLabel} · {item.size} · Qty {item.qty}</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatTaka((line?.unitPrice ?? item.unitPrice) * item.qty)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-ink/15 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{quote ? formatTaka(quote.subtotal) : "…"}</dd></div>
            <div className="flex justify-between"><dt>Delivery{form.district && ` to ${form.district}`}</dt><dd className="font-semibold">{quote?.shipping != null ? (quote.shipping === 0 ? "Free" : formatTaka(quote.shipping)) : "Choose a district"}</dd></div>
            <div className="flex justify-between border-t border-ink/15 pt-3 text-xl font-bold"><dt>Total</dt><dd>{quote ? formatTaka(quote.total) : "…"}</dd></div>
          </dl>
          {error && <p ref={errorRef} role="alert" className="mt-4 bg-signal/10 p-3 text-sm font-semibold text-signal-2">{error}</p>}
          <button disabled={placing || !quote} className="btn btn-signal mt-5 w-full">{placing ? "Placing your order…" : method === "cod" || !method ? "Place order" : "Confirm payment and place order"}</button>
          <p className="mt-3 text-center text-xs text-muted">By ordering you agree to our <Link href="/policies#terms" className="underline">terms</Link>.</p>
        </aside>
      </div>
    </form>
  );
}

function Field({ label, id, wide, children }: { label: string; id: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
    </div>
  );
}
