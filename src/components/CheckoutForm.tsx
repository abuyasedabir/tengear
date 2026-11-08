"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatTaka } from "@/lib/bd";
import { toServerItem, useCart } from "@/lib/cart";
import { useQuote } from "@/lib/use-quote";
import { CartThumb } from "./CartThumb";
import { IconCash, IconTruck } from "./icons";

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
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">Nothing to check out</h1>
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
      <div className="grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-14">
        {/* Order summary: first on phones, beside the form on big screens */}
        <aside className="self-start lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:rounded-2xl lg:border lg:border-ink/15 lg:p-6">
          <h1 className="text-[24px] font-semibold">Order Summary:</h1>
          <ul className="mt-2 divide-y divide-ink/25 border-b border-ink/25">
            {items.map((item) => {
              const line = quote?.lines.find((l) => l.key === item.key);
              return (
                <li key={item.key} className="flex items-center gap-4 py-4 text-[14px]">
                  <div className="h-24 w-24 shrink-0 rounded-xl border border-ink/70 bg-white p-1"><CartThumb item={item} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium leading-snug">{item.name}</p>
                    <p className="mt-2 font-medium">{item.colorLabel}<br />Size: {item.size}<br />Quantity: {item.qty}</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatTaka((line?.unitPrice ?? item.unitPrice) * item.qty)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="space-y-3 px-1 pt-5 text-[15px]">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{quote ? formatTaka(quote.subtotal) : "…"}</dd></div>
            <div className="flex justify-between border-b border-ink/30 pb-3"><dt>Shipping Cost{form.district && ` (${form.district})`}</dt><dd className="font-semibold">{quote?.shipping != null ? (quote.shipping === 0 ? "Free" : formatTaka(quote.shipping)) : "Choose a district"}</dd></div>
            <div className="flex justify-between text-[20px] font-bold"><dt>Total</dt><dd>{quote ? formatTaka(quote.total) : "…"}</dd></div>
          </dl>
        </aside>

        <div className="lg:col-start-1 lg:row-start-1">
          <section>
            <h2 className="flex items-center gap-3 text-[24px] font-semibold"><IconPerson /> Contact Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:px-0 px-2">
              <Field label="Full Name" id="name" required><input id="name" required autoComplete="name" placeholder="Your name" className="field !h-12 text-[17px]" value={form.name} onChange={set("name")} /></Field>
              <Field label="Mobile number" id="phone" required><input id="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className="field !h-12 text-[17px]" value={form.phone} onChange={set("phone")} /></Field>
              <Field label="Email" id="email" wide><input id="email" type="email" autoComplete="email" placeholder="you@gmail.com (optional)" className="field !h-12 text-[17px]" value={form.email} onChange={set("email")} /></Field>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="flex items-center gap-3 text-[24px] font-semibold"><IconPin /> Shipping Address</h2>
            <div className="mt-4 grid gap-4 px-2 sm:grid-cols-2 sm:px-0">
              <Field label="Detailed Address" id="address" required wide><input id="address" required autoComplete="street-address" placeholder="House, Road, Area" className="field !h-12 text-[17px]" value={form.address} onChange={set("address")} /></Field>
              <Field label="City / District" id="district" required>
                <select id="district" required className="field !h-12 text-[17px]" value={form.district} onChange={set("district")}>
                  <option value="">Select City</option>
                  {districts.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Thana / Area" id="area"><input id="area" placeholder="Optional" className="field !h-12 text-[17px]" value={form.area} onChange={set("area")} /></Field>
              <Field label="Note for Delivery" id="notes" wide><input id="notes" placeholder="Special Instruction (optional)" className="field !h-12 text-[17px]" value={form.notes} onChange={set("notes")} /></Field>
            </div>
          </section>

          <p className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-lg bg-signal px-5 py-1.5 text-center text-[13px]">
            <IconTruck className="h-4 w-4 shrink-0" /> {eta}
          </p>

          <section className="mt-8 px-2 sm:px-0">
            <h2 className="sr-only">Payment</h2>
            <div className="space-y-4" role="radiogroup" aria-label="Payment method">
              {available.map((m) => (
                <label key={m} className={`flex h-16 cursor-pointer items-center gap-5 rounded-lg border px-5 transition-colors ${method === m ? "border-leaf bg-pale/40" : "border-ink/40 hover:border-ink"}`}>
                  <input type="radio" name="payment" className="sr-only" checked={method === m} onChange={() => setMethod(m)} />
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${method === m ? "border-leaf" : "border-ink/40"}`}>{method === m && <span className="h-3 w-3 rounded-full bg-leaf" />}</span>
                  <span className="flex-1 text-[19px] font-semibold">{m === "cod" ? "Cash On Delivery" : `Pay with ${LABELS[m]}`}</span>
                  {m === "cod" ? <IconCash className="h-8 w-8 shrink-0" /> : <span className={`text-lg font-semibold ${m === "bkash" ? "text-[#d12053]" : "text-[#ec1c24]"}`}>{LABELS[m]}</span>}
                </label>
              ))}
            </div>

            {mobile && (
              <div className="mt-4 rounded-xl bg-pale p-4">
                <ol className="list-inside list-decimal space-y-1 text-sm">
                  <li>Open {LABELS[method!]} and choose <b>Send Money</b>.</li>
                  <li>Send <b>{quote && form.district ? formatTaka(quote.total) : "your order total"}</b> to <b className="whitespace-nowrap">{mobile.number}</b> ({mobile.accountType}).</li>
                  <li>Enter the details from your payment message below.</li>
                </ol>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Number you paid from" id="sender" required><input id="sender" required type="tel" className="field" placeholder="017XXXXXXXX" value={form.paymentSender} onChange={set("paymentSender")} /></Field>
                  <Field label="Transaction ID" id="trx" required><input id="trx" required className="field uppercase" value={form.paymentTrx} onChange={set("paymentTrx")} /></Field>
                </div>
              </div>
            )}
          </section>

          <label className="mt-8 flex items-start gap-3 px-1 text-[13px]">
            <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-leaf)]" />
            <span>I agree to the <Link href="/policies#terms" className="text-[#1e8fc9] underline">Terms &amp; Conditions</Link>, <Link href="/policies#returns" className="text-[#1e8fc9] underline">Refund Policy</Link> and <Link href="/policies#privacy" className="text-[#1e8fc9] underline">Privacy Policy</Link></span>
          </label>

          {error && <p ref={errorRef} role="alert" className="mt-5 rounded-lg bg-[#fdecea] p-3 text-sm font-semibold text-[#c62828]">{error}</p>}
          <div className="py-8 text-center">
            <button disabled={placing || !quote} className="btn btn-sky min-w-64 !rounded-lg !py-3 text-[22px]">{placing ? "Placing your order…" : method === "cod" || !method ? "Confirm Order" : "Confirm Payment & Order"}</button>
            {quote && <p className="mt-2 text-sm text-muted">Total {formatTaka(quote.total)}{method === "cod" ? ", paid in cash on delivery" : ""}</p>}
          </div>
        </div>
      </div>
    </form>
  );
}

function IconPerson() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true"><circle cx="12" cy="7.5" r="4.5" /><path d="M3 22c0-5 4-8 9-8s9 3 9 8z" /></svg>;
}
function IconPin() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>;
}

function Field({ label, id, wide, required, children }: { label: string; id: string; wide?: boolean; required?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1 block text-[14px]">{label}{required && <span className="text-[#e3262c]">*</span>}</label>
      {children}
    </div>
  );
}
