import type { Metadata } from "next";
import { getSettings } from "@/lib/store";

export const revalidate = 300;
export const metadata: Metadata = { title: "Delivery, Returns & Policies" };

export default async function PoliciesPage() {
  const { policies } = await getSettings();
  const sections = [
    ["shipping", "Delivery", policies.shipping],
    ["returns", "Returns", policies.returns],
    ["privacy", "Privacy", policies.privacy],
    ["terms", "Terms", policies.terms],
  ];
  return (
    <div className="wrap py-10 md:py-16">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">The fine print</h1>
      <div className="mt-10 max-w-3xl divide-y divide-ink/15 border-y border-ink/15">
        {sections.map(([id, title, body]) => (
          <section key={id} id={id} className="scroll-mt-24 py-8">
            <h2 className="display text-3xl md:text-4xl">{title}</h2>
            <div className="prose-tg mt-4 leading-relaxed text-ink/80">{body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
