"use client";

import { useState } from "react";
import { formatTaka } from "@/lib/bd";
import { bulkEstimate, type BulkTier } from "@/lib/bulk-pricing";
import type { PrintFees } from "@/lib/pricing";
import { prepareAndUpload } from "@/lib/render";
import { IconCheck, IconUpload } from "./icons";
import { useT } from "./LangProvider";

type Props = {
  districts: string[];
  styles: { key: string; label: string; priceDelta: number }[];
  colors: { key: string; label: string; hex: string }[];
  fees: PrintFees;
  tiers: BulkTier[];
  minQty: number;
  whatsapp: string;
};

type Print = "front" | "back" | "both";

export function BulkForm({ districts, styles, colors, fees, tiers, minQty, whatsapp }: Props) {
  const t = useT();
  const [form, setForm] = useState({ name: "", phone: "", email: "", organisation: "", district: "", neededBy: "", sizes: "", notes: "" });
  const [qty, setQty] = useState(Math.max(minQty, 30));
  const [style, setStyle] = useState(styles[0]?.key ?? "");
  const [picked, setPicked] = useState<string[]>([]);
  const [print, setPrint] = useState<Print>("front");
  const [designUrl, setDesignUrl] = useState("");
  const [designName, setDesignName] = useState("");
  const [designHelp, setDesignHelp] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ number: string; estimate: number } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const styleDelta = styles.find((s) => s.key === style)?.priceDelta ?? 0;
  const est = bulkEstimate({ qty: Math.max(qty, 1), fees, styleDelta, sides: print === "both" ? 2 : 1, tiers });
  const nextTier = [...tiers].sort((a, b) => a.min - b.min).find((tier) => tier.min > qty);

  async function upload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { url } = await prepareAndUpload(file);
      setDesignUrl(url);
      setDesignName(file.name);
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t("Upload failed. Please try again."));
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (qty < minQty) return setError(t("Bulk orders start at {n} shirts.", { n: minQty }));
    setBusy(true);
    try {
      const res = await fetch("/api/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: qty, style, colors: picked, print, designUrl, designHelp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setDone({ number: data.number, estimate: data.estimate });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error && err.message ? t(err.message) : t("Something went wrong. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const msg = `Hi TenGear, I sent a bulk order request ${done.number} for ${qty} shirts.`;
    return (
      <div className="card p-6 md:p-8" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf text-white"><IconCheck className="h-7 w-7" /></span>
        <h2 className="display mt-4 text-3xl">{t("Request received!")}</h2>
        <p className="mt-2 text-muted">{t("Your reference is {n}. We'll call or WhatsApp you on {phone}, usually within a day.", { n: done.number, phone: form.phone })}</p>
        <dl className="mt-5 grid gap-3 rounded-xl bg-bone-2 p-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">{t("Reference")}</dt><dd className="text-lg font-bold">{done.number}</dd></div>
          <div><dt className="text-muted">{t("Quantity")}</dt><dd className="text-lg font-bold">{qty}</dd></div>
          <div><dt className="text-muted">{t("Guide price")}</dt><dd className="text-lg font-bold">{formatTaka(done.estimate)}</dd></div>
        </dl>
        {whatsapp && <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener" className="btn btn-leaf mt-5">{t("Send it on WhatsApp too")}</a>}
      </div>
    );
  }

  const chip = (on: boolean) => `rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${on ? "border-leaf bg-leaf text-white" : "border-bone-3 bg-white hover:border-leaf"}`;
  const req = <span className="text-[#e3262c]">*</span>;

  return (
    <form onSubmit={submit} className="card space-y-7 p-5 md:p-8">
      <div>
        <h2 className="display text-2xl md:text-3xl">{t("Get a free quote")}</h2>
        <p className="mt-1 text-sm text-muted">{t("Takes about two minutes. No payment now.")}</p>
      </div>

      {/* Quantity and live guide price */}
      <fieldset>
        <legend className="field-label">{t("How many shirts?")} {req}</legend>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-12 items-center overflow-hidden rounded-xl border border-bone-3 bg-white">
            <button type="button" aria-label={t("Fewer")} onClick={() => setQty((q) => Math.max(1, q - 5))} className="h-full w-12 text-xl font-bold hover:bg-pale">−</button>
            <input aria-label={t("Quantity")} inputMode="numeric" value={qty} onChange={(e) => setQty(Math.min(100000, Number(e.target.value.replace(/\D/g, "")) || 0))} className="h-full w-20 bg-transparent text-center text-lg font-bold outline-none" />
            <button type="button" aria-label={t("More")} onClick={() => setQty((q) => q + 5)} className="h-full w-12 text-xl font-bold hover:bg-pale">+</button>
          </div>
          {[25, 50, 100, 200].map((n) => <button key={n} type="button" onClick={() => setQty(n)} className={chip(qty === n)}>{n}</button>)}
        </div>
        <div className="mt-4 grid gap-3 rounded-2xl bg-[linear-gradient(135deg,#eef5ec,#d6edd1)] p-4 sm:grid-cols-3" aria-live="polite">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("Per shirt")}</p>
            <p className="text-2xl font-extrabold text-leaf">{formatTaka(est.unitAfter)}{est.off > 0 && <span className="ml-2 text-sm font-semibold text-muted line-through">{formatTaka(est.unit)}</span>}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("Discount")}</p>
            <p className="text-2xl font-extrabold">{est.off > 0 ? t("{n}% off", { n: est.off }) : "—"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("Guide total")}</p>
            <p className="text-2xl font-extrabold">{formatTaka(est.total)}</p>
          </div>
          <p className="text-xs text-muted sm:col-span-3">
            {qty < minQty ? t("Bulk prices start at {n} shirts.", { n: minQty }) : nextTier ? t("Add {n} more shirts to get {off}% off.", { n: nextTier.min - qty, off: nextTier.off }) : t("You're getting our best bulk price.")}{" "}
            {t("Final price is confirmed after we see your design.")}
          </p>
        </div>
      </fieldset>

      {/* Shirt */}
      <fieldset>
        <legend className="field-label">{t("Shirt style")}</legend>
        <div className="flex flex-wrap gap-2">
          {styles.map((s) => <button key={s.key} type="button" onClick={() => setStyle(s.key)} aria-pressed={style === s.key} className={chip(style === s.key)}>{t(s.label)}</button>)}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">{t("Colours (pick any)")}</legend>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const on = picked.includes(c.key);
            return (
              <button key={c.key} type="button" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((k) => k !== c.key) : [...p, c.key]))} className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-sm font-semibold transition-colors ${on ? "border-leaf bg-pale" : "border-bone-3 bg-white hover:border-leaf"}`}>
                <span className="h-6 w-6 rounded-full border border-black/15" style={{ background: c.hex }} />{t(c.label)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="field-label">{t("Where should we print?")}</legend>
        <div className="inline-flex rounded-full bg-bone-2 p-1">
          {(["front", "back", "both"] as Print[]).map((p) => (
            <button key={p} type="button" onClick={() => setPrint(p)} aria-pressed={print === p} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${print === p ? "bg-leaf text-white shadow" : ""}`}>
              {p === "front" ? t("Front") : p === "back" ? t("Back") : t("Front + back")}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="sizes" className="field-label">{t("Sizes (if you know them)")}</label>
        <input id="sizes" value={form.sizes} onChange={set("sizes")} maxLength={400} placeholder={t("e.g. S 5, M 12, L 10, XL 3")} className="field !h-12" />
      </div>

      {/* Design */}
      <fieldset>
        <legend className="field-label">{t("Your logo or design")}</legend>
        <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed p-4 transition-colors ${designUrl ? "border-leaf bg-pale" : "border-bone-3 hover:border-leaf"}`}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-leaf shadow-sm">{designUrl ? <IconCheck className="h-5 w-5" /> : <IconUpload className="h-5 w-5" />}</span>
          <span className="min-w-0 text-sm">
            <b className="block truncate">{uploading ? t("Uploading…") : designUrl ? designName : t("Upload an image (optional)")}</b>
            <span className="text-muted">{t("PNG, JPG or WebP. You can also send it on WhatsApp later.")}</span>
          </span>
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={designHelp} onChange={(e) => setDesignHelp(e.target.checked)} className="h-4 w-4 accent-[#2f6534]" />
          {t("I don't have a design yet. Please help me make one.")}
        </label>
      </fieldset>

      {/* Contact */}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="field-label sm:col-span-2">{t("Your details")}</legend>
        <div>
          <label htmlFor="b-name" className="field-label">{t("Your name")} {req}</label>
          <input id="b-name" required value={form.name} onChange={set("name")} maxLength={80} className="field !h-12" />
        </div>
        <div>
          <label htmlFor="b-phone" className="field-label">{t("Mobile number")} {req}</label>
          <input id="b-phone" required type="tel" value={form.phone} onChange={set("phone")} placeholder="017XXXXXXXX" className="field !h-12" />
        </div>
        <div>
          <label htmlFor="b-org" className="field-label">{t("Team, company or batch")}</label>
          <input id="b-org" value={form.organisation} onChange={set("organisation")} maxLength={120} className="field !h-12" />
        </div>
        <div>
          <label htmlFor="b-district" className="field-label">{t("District")} {req}</label>
          <select id="b-district" required value={form.district} onChange={set("district")} className="field !h-12">
            <option value="">{t("Choose your district")}</option>
            {districts.map((d) => <option key={d} value={d}>{t(d)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="b-date" className="field-label">{t("Needed by")}</label>
          <input id="b-date" type="date" value={form.neededBy} onChange={set("neededBy")} className="field !h-12" />
        </div>
        <div>
          <label htmlFor="b-email" className="field-label">{t("Email (optional)")}</label>
          <input id="b-email" type="email" value={form.email} onChange={set("email")} maxLength={120} className="field !h-12" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="b-notes" className="field-label">{t("Anything else?")}</label>
          <textarea id="b-notes" rows={3} value={form.notes} onChange={set("notes")} maxLength={2000} placeholder={t("Names and numbers for jerseys, the event date, budget…")} className="field" />
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-lg bg-[#c0392b]/10 p-3 text-sm font-semibold text-[#9b2c1f]">{error}</p>}
      <button disabled={busy || uploading} className="btn btn-sky glow w-full !py-3.5 text-lg">{busy ? t("Sending…") : t("Request my quote")}</button>
      <p className="text-center text-xs text-muted">{t("We only use your details to reply about this order.")}</p>
    </form>
  );
}
