import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import type { StoreSettings } from "@/lib/settings-defaults";
import { Logo, Wordmark } from "./Logo";
import { IconArrow, IconWhatsApp } from "./icons";

const IconPin = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true"><path d="M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg>
);
const IconPhone = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" className={className} aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
);
const IconMail = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
);

export async function Footer({ settings, isAdmin = false }: { settings: StoreSettings; isAdmin?: boolean }) {
  const t = await getT();
  const { store } = settings;
  const socials = [
    ["Instagram", store.instagram],
    ["Facebook", store.facebook],
    ["TikTok", store.tiktok],
    ["YouTube", store.youtube],
  ].filter(([, href]) => href);

  const whatsappDigits = store.whatsapp.replace(/\D/g, "");
  const { cod, bkash, nagad } = settings.payments;
  const payLabels = [cod.enabled && t("Cash on Delivery"), bkash.enabled && bkash.number && "bKash", nagad.enabled && nagad.number && "Nagad"].filter(Boolean) as string[];

  const contacts = [
    store.address && { icon: IconPin, label: store.address },
    store.phone && { icon: IconPhone, label: store.phone, href: `tel:${store.phone.replace(/\s/g, "")}` },
    whatsappDigits && { icon: IconWhatsApp, label: `WhatsApp ${store.whatsapp}`, href: `https://wa.me/${whatsappDigits}` },
    store.email && { icon: IconMail, label: store.email, href: `mailto:${store.email}` },
  ].filter(Boolean) as { icon: (p: { className?: string }) => React.ReactNode; label: string; href?: string }[];

  return (
    <footer className="relative overflow-clip bg-[linear-gradient(180deg,#2f5f33_0%,#1f4123_100%)] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-signal/15 blur-3xl" />
      <div className="wrap relative pt-14 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo light size="md" />
            <p className="mt-6 max-w-sm text-[22px] font-bold leading-snug md:text-[26px]">{store.tagline}</p>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-white/70">{t("Gear up your style with TenGear. Custom T-shirts, printed in Kushtia and delivered across Bangladesh.")}</p>
            <Link href="/studio" className="btn btn-sky mt-7 !rounded-full !px-7">{t("Design your own")} <IconArrow className="arrow h-5 w-5" /></Link>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
            <FooterCard
              title={t("Shop")}
              links={[
                ["/shop", t("All products")],
                ["/shop?flag=new", t("New arrivals")],
                ["/shop?flag=bestseller", t("Best sellers")],
                ["/studio", t("Design studio")],
                ["/bulk", t("Bulk & team orders")],
                ["/wishlist", t("Wishlist")],
              ]}
            />
            <FooterCard
              title={t("Help")}
              links={[
                ["/track", t("Track order")],
                ["/size-guide", t("Size guide")],
                ["/policies#shipping", t("Delivery")],
                ["/policies#returns", t("Returns")],
                ["/contact", t("Contact us")],
              ]}
            />
          </div>

          {/* Contact */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm lg:col-span-3">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-signal">{t("Get in touch")}</h2>
            <ul className="mt-4 space-y-3.5 text-[15px]">
              {contacts.map(({ icon: Icon, label, href }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-signal"><Icon className="h-4 w-4" /></span>
                  {href ? <a href={href} rel="noopener" className="break-words pt-1 text-white/85 transition-colors hover:text-white">{label}</a> : <span className="pt-1 text-white/85">{label}</span>}
                </li>
              ))}
            </ul>
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socials.map(([label, href]) => (
                  <a key={label} href={href} rel="noopener" target="_blank" className="rounded-full border border-white/20 px-3.5 py-1.5 text-[13px] font-semibold transition-colors hover:border-signal hover:bg-signal hover:text-ink">{label}</a>
                ))}
              </div>
            )}
          </div>
        </div>

        {payLabels.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[13px] text-white/60">{t("We accept")}</span>
            {payLabels.map((p) => <span key={p} className="rounded-full bg-white px-3 py-1 text-[12px] font-bold text-leaf">{p}</span>)}
          </div>
        )}

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-white/15 py-6 text-[13px] text-white/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} TenGear · {t("Kushtia, Bangladesh")}</p>
          <p className="flex gap-5">
            <Link href="/policies#privacy" className="transition-colors hover:text-white">{t("Privacy")}</Link>
            <Link href="/policies#terms" className="transition-colors hover:text-white">{t("Terms")}</Link>
            <Link href={isAdmin ? "/admin" : "/admin/login"} className="transition-colors hover:text-white">{isAdmin ? t("Admin panel") : t("Admin login")}</Link>
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="wrap relative pb-6 text-white/[0.06]"><Wordmark className="h-auto w-full" /></div>
    </footer>
  );
}

function FooterCard({ title, links }: { title: string; links: string[][] }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm sm:p-5">
      <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-signal">{title}</h2>
      <ul className="mt-3 divide-y divide-white/10">
        {links.map(([href, label]) => (
          <li key={label}>
            <Link href={href} className="group flex items-center justify-between gap-2 py-2.5 text-[14.5px] text-white/85 transition-colors hover:text-white sm:text-[15px]">
              {label}
              <IconArrow className="h-3.5 w-3.5 shrink-0 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
