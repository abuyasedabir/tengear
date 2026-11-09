import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import type { StoreSettings } from "@/lib/settings-defaults";
import { FooterSignup } from "./FooterSignup";
import { Logo, Wordmark } from "./Logo";
import { IconWhatsApp } from "./icons";

type P = { className?: string };
const line = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconPin = ({ className }: P) => <svg {...line} className={className}><path d="M12 21s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg>;
const IconPhone = ({ className }: P) => <svg {...line} className={className}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>;
const IconMail = ({ className }: P) => <svg {...line} className={className}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
const IconGift = ({ className }: P) => <svg {...line} className={className}><rect x="3.5" y="8" width="17" height="4" rx="1" /><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8.2 4a2 2 0 0 0 0 4H12Zm0 0s1.5-4 3.8-4a2 2 0 0 1 0 4H12Z" /></svg>;
const IconFacebook = ({ className }: P) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.6 1.6-1.6h1.6V4.3A21 21 0 0 0 14.4 4c-2.3 0-3.9 1.4-3.9 4v2.5H8v3h2.5V21h3Z" /></svg>;
const IconInstagram = ({ className }: P) => <svg {...line} className={className}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" /></svg>;
const IconTikTok = ({ className }: P) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M16.2 3c.3 2.2 1.6 3.6 3.8 3.8v3a7.3 7.3 0 0 1-3.8-1.1v6a5.7 5.7 0 1 1-5.7-5.7l.6.1v3.1a2.6 2.6 0 1 0 1.9 2.5V3h3.2Z" /></svg>;
const IconYouTube = ({ className }: P) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path fillRule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" /></svg>;
const IconHeart = ({ className }: P) => <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 9 2.4C21 15 12 20.5 12 20.5Z" /></svg>;

const heading = "text-[12.5px] font-bold uppercase tracking-[0.16em] text-signal [html[lang=bn]_&]:text-[14px] [html[lang=bn]_&]:tracking-normal";

export async function Footer({ settings }: { settings: StoreSettings }) {
  const t = await getT();
  const { store } = settings;
  const whatsappDigits = store.whatsapp.replace(/\D/g, "");
  const waHref = whatsappDigits && `https://wa.me/${whatsappDigits.startsWith("88") ? whatsappDigits : `88${whatsappDigits}`}`;

  const socials = [
    { label: "Facebook", href: store.facebook, icon: IconFacebook },
    { label: "Instagram", href: store.instagram, icon: IconInstagram },
    { label: "TikTok", href: store.tiktok, icon: IconTikTok },
    { label: "YouTube", href: store.youtube, icon: IconYouTube },
    { label: "WhatsApp", href: waHref, icon: IconWhatsApp },
  ].filter((s) => s.href);

  const { cod, bkash, nagad } = settings.payments;
  const payLabels = [cod.enabled && t("Cash on Delivery"), bkash.enabled && bkash.number && "bKash", nagad.enabled && nagad.number && "Nagad"].filter(Boolean) as string[];

  const columns: [string, [string, string][]][] = [
    [t("Shop"), [["/shop", t("All products")], ["/shop?flag=new", t("New arrivals")], ["/shop?flag=bestseller", t("Best sellers")], ["/studio", t("Design studio")], ["/wishlist", t("Wishlist")]]],
    [t("Help"), [["/track", t("Track order")], ["/size-guide", t("Size guide")], ["/policies#shipping", t("Delivery")], ["/policies#returns", t("Returns")], ["/contact", t("Contact us")]]],
    [t("Company"), [["/about", t("Our story")], ["/bulk", t("Bulk & team orders")], ["/policies#privacy", t("Privacy policy")], ["/policies#terms", t("Terms & conditions")]]],
  ];

  const [madeBefore, madeAfter] = t("Printed with {heart} in Kushtia and delivered to all 64 districts").split("{heart}");

  return (
    <footer className="relative overflow-clip bg-[#1c3b21] text-white">
      {/* Sign-up band */}
      <section className="relative overflow-clip bg-[linear-gradient(115deg,#2f6534_0%,#264f2b_55%,#1f4424_100%)]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-signal/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 right-10 h-72 w-72 rounded-full bg-sky/10 blur-3xl" />
        <div className="wrap relative grid items-center gap-7 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-14">
          <div className="flex items-start gap-4 md:gap-5">
            <span className="hidden h-14 w-14 shrink-0 rotate-[-6deg] items-center justify-center rounded-2xl bg-signal text-ink shadow-[0_8px_20px_rgb(0_0_0/0.2)] sm:flex">
              <IconGift className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className={heading}>{t("Join the TenGear list")}</p>
              <h2 className="mt-2 text-[24px] font-bold leading-tight md:text-[30px]">{t("Get new drops and offers before anyone else")}</h2>
              <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-white/70">{t("Leave your email or mobile number and we'll let you know when something new lands.")}</p>
            </div>
          </div>
          <FooterSignup />
        </div>
      </section>

      {/* Main */}
      <div className="wrap relative pt-14 md:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand + follow */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Logo light size="md" />
            <p className="mt-6 max-w-sm text-[21px] font-bold leading-snug md:text-[24px]">{store.tagline}</p>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-white/65">{t("Gear up your style with TenGear. Custom T-shirts, printed in Kushtia and delivered across Bangladesh.")}</p>
            {socials.length > 0 && (
              <div className="mt-7">
                <p className={heading}>{t("Follow us")}</p>
                <ul className="mt-3.5 flex flex-wrap gap-2.5">
                  {socials.map(({ label, href, icon: Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener"
                        aria-label={label}
                        title={label}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-white/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:bg-signal hover:text-ink hover:shadow-[0_8px_18px_rgb(0_0_0/0.25)]"
                      >
                        <Icon className="h-5 w-5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Links */}
          <nav aria-label={t("Footer")} className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7 xl:col-span-5">
            {columns.map(([title, links]) => (
              <div key={title}>
                <h2 className={heading}>{title}</h2>
                <ul className="mt-4 space-y-1">
                  {links.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} className="group -mx-1 inline-flex items-center gap-0 rounded px-1 py-1.5 text-[15px] text-white/75 transition-colors hover:text-white">
                        <span aria-hidden="true" className="h-[2px] w-0 rounded-full bg-signal transition-all duration-200 group-hover:mr-2 group-hover:w-3" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* Help card: stacked on phones and wide screens, one row on laptops */}
          <div className="lg:col-span-12 xl:col-span-3">
            <div className="grid gap-5 rounded-2xl border border-white/10 bg-white/[0.06] p-5 md:p-6 lg:grid-cols-3 lg:items-center lg:gap-8 xl:grid-cols-1 xl:gap-5">
              <div>
                <p className={heading}>{t("Need a hand?")}</p>
                {store.phone && (
                  <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="group mt-4 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal text-ink transition-transform group-hover:scale-105"><IconPhone className="h-5 w-5" /></span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] text-white/55">{t("Call us")}</span>
                      <span className="block text-[19px] font-bold tracking-wide transition-colors group-hover:text-signal">{store.phone}</span>
                    </span>
                  </a>
                )}
              </div>
              <div>
                <p className="text-[14px] leading-relaxed text-white/60">{t("Track your order or get help with a return.")}</p>
                {waHref && (
                  <a href={waHref} target="_blank" rel="noopener" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#25d366] text-[15px] font-bold text-[#0b3d1f] transition-[filter,transform] hover:brightness-105 active:scale-[0.98]">
                    <IconWhatsApp className="h-5 w-5" />{t("Chat on WhatsApp")}
                  </a>
                )}
              </div>
              <ul className="space-y-2.5 border-t border-white/10 pt-4 text-[14px] text-white/70 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 xl:border-l-0 xl:border-t xl:pl-0 xl:pt-4">
                {store.email && (
                  <li><a href={`mailto:${store.email}`} className="flex items-center gap-2.5 break-all transition-colors hover:text-white"><IconMail className="h-4 w-4 shrink-0 text-signal" />{store.email}</a></li>
                )}
                {store.address && (
                  <li className="flex items-center gap-2.5"><IconPin className="h-4 w-4 shrink-0 text-signal" />{store.address}</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {payLabels.length > 0 && (
          <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
            <span className="mr-1 text-[13px] text-white/55">{t("We accept")}</span>
            {payLabels.map((p) => <span key={p} className="rounded-lg bg-white px-3 py-1 text-[12.5px] font-bold text-leaf">{p}</span>)}
          </div>
        )}
      </div>

      <div aria-hidden="true" className="wrap relative pb-4 pt-8 text-white/[0.05]"><Wordmark className="h-auto w-full" /></div>

      {/* Bottom strip */}
      <div className="bg-bone-2 text-ink">
        <div className="wrap flex flex-col items-center gap-2 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-center text-[13.5px] lg:flex-row lg:justify-between lg:text-left">
          <p className="order-2 text-muted lg:order-1">© {new Date().getFullYear()} TenGear · {t("Kushtia, Bangladesh")}</p>
          <p className="order-1 font-medium lg:order-2">
            {madeBefore}
            <IconHeart className="mx-1 inline-block h-[18px] w-[18px] -translate-y-px text-[#e3262c] motion-safe:animate-[heartbeat_1.6s_ease-in-out_infinite]" />
            {madeAfter}
          </p>
          <p className="order-3 flex gap-5 text-muted">
            <Link href="/policies#privacy" className="transition-colors hover:text-leaf">{t("Privacy")}</Link>
            <Link href="/policies#terms" className="transition-colors hover:text-leaf">{t("Terms")}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
