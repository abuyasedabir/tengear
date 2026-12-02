import type { Metadata } from "next";
import { BulkForm } from "@/components/BulkForm";
import { DISTRICTS, waDigits } from "@/lib/bd";
import { getT } from "@/lib/i18n-server";
import { getOptions, getSettings } from "@/lib/store";

export const metadata: Metadata = {
  title: "Bulk & Team Orders",
  description: "Custom T-shirts for teams, offices, batches and events. Price breaks from 20 shirts, Cash on Delivery across Bangladesh.",
};

const USES = [
  ["🏏", "Sports teams", "Jerseys with names and numbers"],
  ["🎓", "Batch reunions", "Class of 2016, together again"],
  ["🏢", "Offices", "Company logo on every shirt"],
  ["🎉", "Events", "Weddings, trips, birthdays, Eid"],
] as const;

const STEPS = [
  ["Tell us what you need", "Quantity, colours, sizes and your logo or idea."],
  ["Get your quote", "We reply on WhatsApp or phone, usually the same day."],
  ["Approve a sample", "See a digital mockup before anything is printed."],
  ["We print and deliver", "Packed by name or size and sent anywhere in Bangladesh."],
] as const;

export default async function BulkPage() {
  const [t, settings, options] = await Promise.all([getT(), getSettings(), getOptions()]);
  const tiers = [...settings.bulk.tiers].sort((a, b) => a.min - b.min);
  const whatsapp = waDigits(settings.store.whatsapp);

  return (
    <div className="bg-[linear-gradient(180deg,var(--color-bone-2),var(--color-bone)_520px)]">
      <section className="wrap grid gap-8 pb-8 pt-10 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-pale px-3 py-1 text-sm font-semibold text-leaf">{t("Bulk & team orders")}</p>
          <h1 className="display mt-4 text-[clamp(2.25rem,6vw,4rem)]">{t("Matching shirts for your whole crew.")}</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            {t("Teams, offices, batch reunions and events. Order {min} or more shirts and the price drops, with a free mockup before we print.", { min: settings.bulk.minQty })}
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {USES.map(([icon, title, text]) => (
            <li key={title} className="card p-4">
              <span className="text-2xl" aria-hidden="true">{icon}</span>
              <p className="mt-1 font-bold">{t(title)}</p>
              <p className="text-sm text-muted">{t(text)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-6" aria-labelledby="tiers">
        <h2 id="tiers" className="sr-only">{t("Price breaks")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiers.map((tier, i) => (
            <div key={tier.min} className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-[var(--shadow-soft)] ${i === tiers.length - 1 ? "bg-[linear-gradient(135deg,#2f6534,#1f4123)]" : "bg-[linear-gradient(135deg,#3f7843,#2f6534)]"}`}>
              <p className="text-sm font-semibold opacity-85">{tiers[i + 1] ? t("{a}–{b} shirts", { a: tier.min, b: tiers[i + 1].min - 1 }) : t("{a}+ shirts", { a: tier.min })}</p>
              <p className="mt-1 text-4xl font-extrabold">{t("{n}% off", { n: tier.off })}</p>
              <p className="mt-1 text-sm opacity-85">{t("on every shirt")}</p>
              {i === tiers.length - 1 && <span className="absolute right-3 top-3 rounded-full bg-sky px-2.5 py-0.5 text-xs font-bold text-ink">{t("Best value")}</span>}
            </div>
          ))}
        </div>
      </section>

      <section className="wrap grid gap-8 py-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <BulkForm
          districts={DISTRICTS}
          styles={options.styles.map((o) => ({ key: o.key, label: o.label, priceDelta: o.priceDelta }))}
          colors={options.colors.map((o) => ({ key: o.key, label: o.label, hex: o.value }))}
          fees={settings.pricing}
          tiers={tiers}
          minQty={settings.bulk.minQty}
          whatsapp={whatsapp}
        />
        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="card p-5">
            <h2 className="text-lg font-bold">{t("How it works")}</h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf text-sm font-bold text-white">{i + 1}</span>
                  <span><b className="block">{t(title)}</b><span className="text-sm text-muted">{t(text)}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-5 text-sm">
            <p className="font-bold">{t("Good to know")}</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted">
              <li>{t("You can mix sizes in one order.")}</li>
              <li>{t("Names and numbers on each shirt are welcome.")}</li>
              <li>{t("Large orders usually take 7–10 working days.")}</li>
              <li>{t("An advance payment may be needed for very large orders.")}</li>
            </ul>
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi TenGear, I'd like a quote for a bulk order.")}`} target="_blank" rel="noopener" className="btn btn-leaf mt-4 w-full">{t("Chat on WhatsApp instead")}</a>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
