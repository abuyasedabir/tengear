import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/store";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact", description: "Get in touch with TenGear in Kushtia, Bangladesh." };

export default async function ContactPage() {
  const { store } = await getSettings();
  const whatsapp = store.whatsapp.replace(/\D/g, "");
  const rows = [
    store.phone && { label: "Call us", value: store.phone, href: `tel:${store.phone.replace(/\s/g, "")}` },
    whatsapp && { label: "WhatsApp", value: store.whatsapp, href: `https://wa.me/${whatsapp}` },
    store.email && { label: "Email", value: store.email, href: `mailto:${store.email}` },
    store.facebook && { label: "Facebook", value: "Message us on Facebook", href: store.facebook },
    store.instagram && { label: "Instagram", value: "Message us on Instagram", href: store.instagram },
    { label: "Visit", value: store.address },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <div className="wrap min-h-[60vh] py-10 md:py-16">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">Say hello</h1>
      <p className="mt-4 max-w-md text-muted">Questions about a design, a group order or a delivery? We're happy to help.</p>
      <dl className="mt-10 max-w-3xl divide-y divide-ink/15 border-y border-ink/15">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr]">
            <dt className="spec pt-1.5 text-muted">{r.label}</dt>
            <dd className="text-xl font-semibold">
              {r.href ? <a href={r.href} className="underline-offset-4 hover:text-signal-2 hover:underline">{r.value}</a> : r.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm">Already ordered? <Link href="/track" className="font-semibold underline underline-offset-4">Track your order</Link>.</p>
    </div>
  );
}
