import type { Metadata } from "next";
import { HowToMeasure } from "@/components/SizeGuide";
import { getT } from "@/lib/i18n-server";
import { getOptions } from "@/lib/store";

export const metadata: Metadata = { title: "Size Guide", description: "Find your TenGear T-shirt size." };

export default async function SizeGuidePage() {
  const [t, { sizes, fits, styles }] = await Promise.all([getT(), getOptions()]);
  return (
    <div className="wrap py-10 md:py-16">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Size guide")}</h1>
      <p className="mt-4 max-w-lg text-muted">{t("Measure a T-shirt you already love, lay it flat, and compare it to the table below.")}</p>

      <div className="mt-10 max-w-3xl bg-bone-2 p-5 md:p-7"><h2 className="mb-4 text-xl font-bold">{t("How to measure")}</h2><HowToMeasure /></div>

      <div className="mt-10 max-w-3xl overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="spec border-b border-ink text-muted"><th className="py-3 pr-4 font-normal">{t("Size")}</th><th className="py-3 pr-4 font-normal">{t("Measurements")}</th><th className="py-3 text-right font-normal">{t("Extra cost")}</th></tr>
          </thead>
          <tbody>
            {sizes.map((s) => (
              <tr key={s.key} className="border-b border-ink/15">
                <th className="py-3 pr-4 text-lg font-bold">{s.label}</th>
                <td className="py-3 pr-4">{t(s.value)}</td>
                <td className="py-3 text-right">{s.priceDelta > 0 ? `+৳${s.priceDelta}` : t("None")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 grid max-w-5xl gap-10 md:grid-cols-2">
        <section>
          <h2 className="display text-3xl md:text-4xl">{t("Fits")}</h2>
          <dl className="mt-4 space-y-3">{fits.map((f) => <div key={f.key}><dt className="font-bold">{t(f.label)}</dt><dd className="text-muted">{t(f.value)}</dd></div>)}</dl>
        </section>
        <section>
          <h2 className="display text-3xl md:text-4xl">{t("Styles")}</h2>
          <dl className="mt-4 space-y-3">{styles.map((f) => <div key={f.key}><dt className="font-bold">{t(f.label)}</dt><dd className="text-muted">{t(f.value)}</dd></div>)}</dl>
        </section>
      </div>
    </div>
  );
}
