"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/LangProvider";
import { normalizePhone } from "@/lib/bd";

export default function TrackPage() {
  const t = useT();
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!normalizePhone(phone)) {
      setError(t("Enter an 11-digit mobile number, like 017XXXXXXXX."));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, phone }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(data.href);
    } catch (err) {
      setError(err instanceof Error && err.message ? t(err.message) : t("Something went wrong. Please try again."));
      setBusy(false);
    }
  }

  return (
    <div className="wrap grid min-h-[70vh] items-center gap-10 py-12 md:grid-cols-2">
      <div>
        <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Track your order")}</h1>
        <p className="mt-4 max-w-md text-muted">{t("Enter the order number from your confirmation page and the mobile number you ordered with.")}</p>
        <ol className="mt-8 hidden space-y-0 md:block">
          {["Order placed", "Confirmed", "Printing", "On its way", "Delivered"].map((step, i, all) => (
            <li key={step} className="relative flex gap-4 pb-5 last:pb-0">
              {i < all.length - 1 && <span aria-hidden="true" className="absolute left-[15px] top-8 h-[calc(100%-32px)] w-0.5 bg-pale" />}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pale text-sm font-bold text-leaf">{i + 1}</span>
              <span className="pt-1 font-semibold">{t(step)}</span>
            </li>
          ))}
        </ol>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-3xl bg-bone-2 p-6 shadow-[var(--shadow-soft)] md:p-8">
        <div>
          <label htmlFor="number" className="field-label">{t("Order number")}</label>
          <input id="number" required autoComplete="off" autoCapitalize="characters" className="field uppercase" placeholder="TG-XXXXXX" value={number} onChange={(e) => setNumber(e.target.value)} />
        </div>
        <div>
          <label htmlFor="phone" className="field-label">{t("Mobile number")}</label>
          <input id="phone" required type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-signal-2">{error}</p>}
        <button disabled={busy} className="btn btn-leaf w-full">{busy ? t("Looking it up…") : t("Track order")}</button>
      </form>
    </div>
  );
}
