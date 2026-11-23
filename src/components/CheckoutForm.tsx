"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatTaka, normalizePhone } from "@/lib/bd";
import { BN } from "@/lib/i18n-bn";
import { toServerItem, useCart } from "@/lib/cart";
import { useQuote } from "@/lib/use-quote";
import { CartThumb } from "./CartThumb";
import { IconCash, IconCheck, IconTruck } from "./icons";
import { useT } from "./LangProvider";

type Method = "cod" | "bkash" | "nagad";
const LABELS: Record<Method, string> = { cod: "Cash on Delivery", bkash: "bKash", nagad: "Nagad" };

export function CheckoutForm({ districts, payments, eta, rates }: {
  districts: string[];
  payments: { bkash: { number: string; accountType: string }; nagad: { number: string; accountType: string } };
  eta: string;
  rates?: { kushtia: number; dhaka: number; outside: number; freeAbove: number };
}) {
  const t = useT();
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", email: "", district: "", area: "", address: "", notes: "", paymentSender: "", paymentTrx: "" });
  const [method, setMethod] = useState<Method | null>(null);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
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
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Nothing to check out")}</h1>
        <Link href="/shop" className="btn btn-ink mt-6">{t("Shop shirts")}</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!method) return setError(t("Please choose a payment method."));
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethod: method, items: items.map(toServerItem) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("We couldn't place your order. Please try again."));
      placed.current = true;
      clear();
      router.push(`/order/${data.number}?t=${data.token}&new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("We couldn't place your order. Please try again."));
      setPlacing(false);
      requestAnimationFrame(() => errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }));
    }
  }

  const mobile = method === "bkash" || method === "nagad" ? payments[method] : null;
  const phoneOk = normalizePhone(form.phone) != null;
  const phoneBad = phoneTouched && form.phone.trim() !== "" && !phoneOk;

  return (
    <form onSubmit={submit} className="wrap py-6 md:py-10">
      <h1 className="sr-only">{t("Checkout")}</h1>
      <ol aria-label={t("Checkout steps")} className="mb-6 flex items-center gap-2 text-[13px] font-semibold sm:mb-8 sm:gap-3 sm:text-[15px]">
        <li className="flex items-center gap-2">
          <Link href="/cart" className="flex items-center gap-2 text-leaf hover:underline">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-leaf text-white"><IconCheck className="h-4 w-4" /></span>{t("Cart")}
          </Link>
        </li>
        <li aria-hidden="true" className="h-px w-5 bg-leaf sm:w-10" />
        <li aria-current="step" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-leaf text-white ring-4 ring-pale">2</span>{t("Details & payment")}
        </li>
        <li aria-hidden="true" className="h-px w-5 bg-ink/20 sm:w-10" />
        <li className="flex items-center gap-2 text-muted">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-bone-2">3</span>{t("Done")}
        </li>
      </ol>
      <div className="grid gap-8 lg:grid-cols-[1fr_440px] lg:gap-14">
        {/* Order summary: first on phones, beside the form on big screens */}
        <aside className="self-start lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:rounded-2xl lg:border lg:border-ink/15 lg:p-6">
          <button
            type="button"
            onClick={() => setShowSummary((v) => !v)}
            aria-expanded={showSummary}
            aria-controls="order-summary"
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-ink/15 bg-bone-2 px-4 py-3.5 text-left lg:hidden"
          >
            <span className="flex items-center gap-2 text-[15px] font-semibold text-leaf">
              {showSummary ? t("Hide order summary") : t("Show order summary")}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className={`h-4 w-4 transition-transform ${showSummary ? "rotate-180" : ""}`} aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </span>
            <span className="text-right">
              <span className="block text-[17px] font-bold">{quote ? formatTaka(quote.total) : "…"}</span>
              <span className="block text-xs text-muted">{t("{n} item(s)", { n: items.reduce((n, i) => n + i.qty, 0) })}</span>
            </span>
          </button>
          <div id="order-summary" className={`${showSummary ? "mt-3 block" : "hidden"} lg:mt-0 lg:block`}>
          <h2 className="text-[24px] font-semibold">{t("Order Summary")}:</h2>
          <ul className="mt-2 divide-y divide-ink/25 border-b border-ink/25">
            {items.map((item) => {
              const line = quote?.lines.find((l) => l.key === item.key);
              return (
                <li key={item.key} className="flex items-center gap-4 py-4 text-[14px]">
                  <div className="h-24 w-24 shrink-0 rounded-xl border border-ink/70 bg-white p-1"><CartThumb item={item} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-medium leading-snug">{item.name}</p>
                    <p className="mt-2 font-medium">{t(item.colorLabel)}<br />{t("Size")}: {item.size}<br />{t("Quantity")}: {item.qty}</p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatTaka((line?.unitPrice ?? item.unitPrice) * item.qty)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="space-y-3 px-1 pt-5 text-[15px]">
            <div className="flex justify-between"><dt>{t("Subtotal")}</dt><dd className="font-semibold">{quote ? formatTaka(quote.subtotal) : "…"}</dd></div>
            <div className="flex justify-between border-b border-ink/30 pb-3"><dt>{t("Shipping Cost")}{form.district && ` (${t(form.district)})`}</dt><dd className="font-semibold">{quote?.shipping != null ? (quote.shipping === 0 ? t("Free") : formatTaka(quote.shipping)) : t("Choose a district")}</dd></div>
            <div className="flex justify-between text-[20px] font-bold"><dt>{t("Total")}</dt><dd>{quote ? formatTaka(quote.total) : "…"}</dd></div>
          </dl>
          </div>
        </aside>

        <div className="lg:col-start-1 lg:row-start-1">
          <section>
            <h2 className="flex items-center gap-3 text-[24px] font-semibold"><IconPerson /> {t("Contact Information")}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:px-0 px-2">
              <Field label={t("Full Name")} id="name" required><input id="name" required autoComplete="name" placeholder={t("Your name")} className="field !h-12 text-[17px]" value={form.name} onChange={set("name")} /></Field>
              <Field label={t("Mobile number")} id="phone" required><input id="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={phoneBad} aria-describedby={phoneBad ? "phone-error" : undefined} onBlur={() => setPhoneTouched(true)} className={`field !h-12 text-[17px] ${phoneBad ? "!border-[#c62828]" : ""}`} value={form.phone} onChange={set("phone")} />
                {phoneBad && <p id="phone-error" className="mt-1 text-[13px] font-semibold text-[#c62828]">{t("Enter an 11-digit mobile number, like 017XXXXXXXX.")}</p>}
                {!phoneBad && phoneOk && <p className="mt-1 flex items-center gap-1 text-[13px] text-leaf"><IconCheck className="h-3.5 w-3.5" />{t("We'll call this number to confirm your order.")}</p>}</Field>
              <Field label={t("Email")} id="email" wide><input id="email" type="email" autoComplete="email" placeholder={t("you@gmail.com (optional)")} className="field !h-12 text-[17px]" value={form.email} onChange={set("email")} /></Field>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="flex items-center gap-3 text-[24px] font-semibold"><IconPin /> {t("Shipping Address")}</h2>
            <div className="mt-4 grid gap-4 px-2 sm:grid-cols-2 sm:px-0">
              <Field label={t("Detailed Address")} id="address" required wide><input id="address" required autoComplete="street-address" placeholder={t("House, Road, Area")} className="field !h-12 text-[17px]" value={form.address} onChange={set("address")} /></Field>
              <Field label={t("City / District")} id="district" required wide>
                <DistrictPicker districts={districts} value={form.district} onChange={(d) => setForm((f) => ({ ...f, district: d }))} />
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                  {["Kushtia", "Dhaka"].filter((d) => districts.includes(d)).map((d) => (
                    <button key={d} type="button" onClick={() => setForm((f) => ({ ...f, district: d }))} aria-pressed={form.district === d} className={`rounded-full border px-3 py-1 font-semibold transition-colors ${form.district === d ? "border-leaf bg-leaf text-white" : "border-ink/20 hover:border-leaf hover:text-leaf"}`}>
                      {t(d)}
                    </button>
                  ))}
                  {rates && (
                    <span className="text-muted">
                      {t("Delivery: Kushtia {a} · Dhaka {b} · other districts {c}", { a: formatTaka(rates.kushtia), b: formatTaka(rates.dhaka), c: formatTaka(rates.outside) })}
                    </span>
                  )}
                </div>
                {form.district && quote?.shipping != null && (
                  <p className="mt-2 flex items-center gap-2 rounded-lg bg-pale px-3 py-2 text-[14px] font-semibold text-leaf">
                    <IconTruck className="h-4 w-4 shrink-0" />
                    {quote.shipping === 0 ? t("Free delivery to {district}", { district: t(form.district) }) : t("Delivery to {district}: {amount}", { district: t(form.district), amount: formatTaka(quote.shipping) })}
                  </p>
                )}
              </Field>
              <Field label={t("Thana / Area")} id="area"><input id="area" placeholder={t("Optional")} className="field !h-12 text-[17px]" value={form.area} onChange={set("area")} /></Field>
              <Field label={t("Note for Delivery")} id="notes" wide><input id="notes" placeholder={t("Special Instruction (optional)")} className="field !h-12 text-[17px]" value={form.notes} onChange={set("notes")} /></Field>
            </div>
          </section>

          <p className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-lg bg-signal px-5 py-1.5 text-center text-[13px]">
            <IconTruck className="h-4 w-4 shrink-0" /> {t(eta)}
          </p>

          <section className="mt-8 px-2 sm:px-0">
            <h2 className="sr-only">{t("Payment")}</h2>
            <div className="space-y-4" role="radiogroup" aria-label={t("Payment method")}>
              {available.map((m) => (
                <label key={m} className={`flex h-16 cursor-pointer items-center gap-5 rounded-lg border px-5 transition-colors ${method === m ? "border-leaf bg-pale/40" : "border-ink/40 hover:border-ink"}`}>
                  <input type="radio" name="payment" className="sr-only" checked={method === m} onChange={() => setMethod(m)} />
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${method === m ? "border-leaf" : "border-ink/40"}`}>{method === m && <span className="h-3 w-3 rounded-full bg-leaf" />}</span>
                  <span className="flex-1 text-[19px] font-semibold">{m === "cod" ? t("Cash On Delivery") : t("Pay with {method}", { method: t(LABELS[m]) })}</span>
                  {m === "cod" ? (
                    <IconCash className="h-8 w-8 shrink-0 text-leaf" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m === "bkash" ? "/payments/bkash.svg" : "/payments/nagad.png"} alt={LABELS[m]} className="h-8 w-auto shrink-0" />
                  )}
                </label>
              ))}
            </div>

            {mobile && (
              <div className="mt-4 rounded-xl bg-pale p-4">
                <ol className="list-inside list-decimal space-y-1 text-sm">
                  <li>{t("Open {method} and choose", { method: t(LABELS[method!]) })} <b>{t("Send Money")}</b>.</li>
                  <li>{t("Send")} <b>{quote && form.district ? formatTaka(quote.total) : t("your order total")}</b> {t("to")} <b className="whitespace-nowrap">{mobile.number}</b> ({t(mobile.accountType)}).</li>
                  <li>{t("Enter the details from your payment message below.")}</li>
                </ol>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label={t("Number you paid from")} id="sender" required><input id="sender" required type="tel" className="field" placeholder="017XXXXXXXX" value={form.paymentSender} onChange={set("paymentSender")} /></Field>
                  <Field label={t("Transaction ID")} id="trx" required><input id="trx" required className="field uppercase" value={form.paymentTrx} onChange={set("paymentTrx")} /></Field>
                </div>
              </div>
            )}
          </section>

          <label className="mt-8 flex items-start gap-3 px-1 text-[13px]">
            <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-leaf)]" />
            <span>{t("I agree to the")} <Link href="/policies#terms" className="text-[#1e8fc9] underline">{t("Terms & Conditions")}</Link>, <Link href="/policies#returns" className="text-[#1e8fc9] underline">{t("Refund Policy")}</Link> {t("and")} <Link href="/policies#privacy" className="text-[#1e8fc9] underline">{t("Privacy Policy")}</Link>{t(" ")}</span>
          </label>

          {error && <p ref={errorRef} role="alert" className="mt-5 rounded-lg bg-[#fdecea] p-3 text-sm font-semibold text-[#c62828]">{error}</p>}
          <div className="py-8 text-center">
            <button disabled={placing || !quote} className="btn btn-sky min-w-64 !rounded-lg !py-3 text-[22px]">{placing ? t("Placing your order…") : method === "cod" || !method ? t("Confirm Order") : t("Confirm Payment & Order")}</button>
            {quote && <p className="mt-2 text-sm text-muted">{t("Total")} {formatTaka(quote.total)}{method === "cod" ? t(", paid in cash on delivery") : ""}</p>}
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

/** Searchable district box: type in English or Bangla, pick with the mouse, a finger or the arrow keys. */
function DistrictPicker({ districts, value, onChange }: { districts: string[]; value: string; onChange: (d: string) => void }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const q = query.trim().toLowerCase();
  const matches = q ? districts.filter((d) => d.toLowerCase().includes(q) || (BN[d] ?? "").includes(query.trim())) : districts;

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const pick = (d: string) => {
    onChange(d);
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        id="district"
        role="combobox"
        aria-expanded={open}
        aria-controls="district-list"
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `district-opt-${active}` : undefined}
        autoComplete="off"
        required
        placeholder={t("Type to search your district")}
        value={open ? query : value ? t(value) : ""}
        onFocus={() => { setOpen(true); setQuery(""); setActive(0); }}
        onBlur={() => setOpen(false)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, matches.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && open) { e.preventDefault(); if (matches[active]) pick(matches[active]); }
          else if (e.key === "Escape") setOpen(false);
        }}
        className="field !h-12 pr-10 text-[17px]"
      />
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="pointer-events-none absolute right-3.5 top-3.5 h-5 w-5 text-muted" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
      {open && (
        <ul ref={listRef} id="district-list" role="listbox" aria-label={t("Districts")} className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto overscroll-contain rounded-xl border border-ink/15 bg-white py-1 shadow-[0_12px_30px_rgb(0_0_0/0.15)]">
          {matches.length ? (
            matches.map((d, i) => (
              <li
                key={d}
                id={`district-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={d === value}
                onMouseDown={(e) => { e.preventDefault(); pick(d); }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-[15.5px] ${i === active ? "bg-pale" : ""}`}
              >
                <span>{t(d)}{t(d) !== d && <span className="ml-2 text-[13px] text-muted">{d}</span>}</span>
                {d === value && <IconCheck className="h-4 w-4 shrink-0 text-leaf" />}
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-[15px] text-muted">{t("No district found")}</li>
          )}
        </ul>
      )}
    </div>
  );
}
