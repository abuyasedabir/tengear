import Link from "next/link";
import type { StoreSettings } from "@/lib/settings-defaults";
import { Logo, Wordmark } from "./Logo";
import { IconArrow } from "./icons";

export function Footer({ settings }: { settings: StoreSettings }) {
  const { store } = settings;
  const socials = [
    ["Instagram", store.instagram],
    ["Facebook", store.facebook],
    ["TikTok", store.tiktok],
    ["YouTube", store.youtube],
  ].filter(([, href]) => href);

  const whatsappDigits = store.whatsapp.replace(/\D/g, "");
  const { cod, bkash, nagad } = settings.payments;
  const payLabels = [cod.enabled && "Cash on Delivery", bkash.enabled && bkash.number && "bKash", nagad.enabled && nagad.number && "Nagad"].filter(Boolean);
  const linkStyle = "transition-colors hover:text-signal";

  return (
    <footer className="overflow-hidden bg-bottle text-white">
      <div className="wrap pt-16 md:pt-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Logo light size="lg" />
            <p className="display mt-8 max-w-xl text-[clamp(2.25rem,4vw,4rem)]">{store.tagline}</p>
            <p className="mt-5 text-xl text-bone/80">Gear Up Your Style With TenGear</p>
            <p className="font-bangla mt-2 text-xl font-medium">নিজের ডিজাইন, নিজের পরিচয়।</p>
            <Link href="/studio" className="btn btn-signal mt-8 !min-h-14 !px-7 text-lg">Design your own <IconArrow className="arrow h-5 w-5" /></Link>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
            <FooterCol
              title="Shop"
              links={[
                ["/shop", "All products"],
                ["/shop?flag=new", "New arrivals"],
                ["/shop?flag=bestseller", "Best sellers"],
                ["/studio", "Design your own"],
                ["/wishlist", "Wishlist"],
              ]}
            />
            <FooterCol
              title="Help"
              links={[
                ["/track", "Track your order"],
                ["/size-guide", "Size guide"],
                ["/policies#shipping", "Delivery"],
                ["/policies#returns", "Returns"],
                ["/contact", "Contact us"],
              ]}
            />
            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-pale">Find us</h2>
              <address className="mt-5 space-y-3 text-lg not-italic">
                <p>{store.address}</p>
                {store.phone && <p><a className={linkStyle} href={`tel:${store.phone.replace(/\s/g, "")}`}>{store.phone}</a></p>}
                {whatsappDigits && <p><a className={linkStyle} href={`https://wa.me/${whatsappDigits}`} rel="noopener">WhatsApp: {store.whatsapp}</a></p>}
                {store.email && <p className="break-words"><a className={linkStyle} href={`mailto:${store.email}`}>{store.email}</a></p>}
              </address>
              {socials.length > 0 && (
                <ul className="mt-6 space-y-3 text-lg font-semibold">
                  {socials.map(([label, href]) => (
                    <li key={label}><a href={href} rel="noopener" target="_blank" className={linkStyle}>{label}</a></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-3 border-t-2 border-bone/25 py-7 text-base text-bone/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} TenGear. Kushtia, Bangladesh.</p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/policies#privacy" className="hover:text-bone">Privacy</Link>
            <Link href="/policies#terms" className="hover:text-bone">Terms</Link>
            <span>{payLabels.join(" · ")}</span>
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="wrap pb-6 text-bone/[0.08]"><Wordmark className="h-auto w-full" /></div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-pale">{title}</h2>
      <ul className="mt-5 space-y-3 text-lg">
        {links.map(([href, label]) => (
          <li key={label}><Link href={href} className="transition-colors hover:text-signal">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
