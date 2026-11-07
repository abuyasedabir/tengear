"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { LogoMark } from "./Logo";
import { IconBag, IconWhatsApp } from "./icons";

const IconCategories = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden="true"><path d="M4 7h10M4 12h16M4 17h7" /></svg>
);
const IconUser = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" /></svg>
);

/** App-style tab bar for phones, with the TenGear mark as the home button in the middle. */
export function MobileTabBar({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const digits = whatsapp.replace(/\D/g, "");
  const homeActive = pathname === "/";

  const tab = "relative flex min-w-0 flex-1 flex-col items-center justify-end gap-1 pb-2.5 text-[12.5px] font-bold leading-none transition-colors";
  const tone = (href: string) => (pathname.startsWith(href) ? "text-signal" : "text-bone/75 active:text-bone");

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-bone/10 bg-ink pb-[env(safe-area-inset-bottom)] text-bone shadow-[0_-8px_28px_rgba(11,20,17,0.25)] lg:hidden"
    >
      <div className="mx-auto flex h-[68px] max-w-xl items-stretch px-1">
        <Link href="/shop" className={`${tab} ${tone("/shop")}`}>
          <IconCategories className="h-7 w-7" />
          Categories
        </Link>

        <Link href="/cart" aria-label={`Cart, ${count} items`} className={`${tab} ${tone("/cart")}`}>
          <span className="relative">
            <IconBag className="h-7 w-7" />
            {ready && count > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[11px] font-bold text-ink">{count}</span>
            )}
          </span>
          Cart
        </Link>

        {/* Home: the T mark, lifted out of the bar inside an orange ring */}
        <Link href="/" aria-label="Home" aria-current={homeActive ? "page" : undefined} className={`${tab} text-bone`}>
          <span className="relative -mt-9 mb-0.5 flex h-[66px] w-[66px] items-center justify-center rounded-full bg-ink transition-transform active:scale-95">
            <svg viewBox="0 0 66 66" className={`absolute inset-0 h-full w-full -rotate-[70deg] transition-transform duration-700 ${homeActive ? "rotate-[110deg]" : ""}`} aria-hidden="true">
              <circle cx="33" cy="33" r="30" fill="none" stroke="var(--color-bone)" strokeOpacity="0.15" strokeWidth="4" />
              <circle cx="33" cy="33" r="30" fill="none" stroke="var(--color-signal)" strokeWidth="4" strokeLinecap="round" strokeDasharray="141 189" />
            </svg>
            <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-bone">
              <LogoMark className="h-6 w-6 text-ink" />
            </span>
          </span>
          <span className={`text-[14px] ${homeActive ? "text-signal" : ""}`}>Home</span>
        </Link>

        {digits ? (
          <a href={`https://wa.me/${digits}?text=${encodeURIComponent("Hi TenGear, I have a question about an order.")}`} target="_blank" rel="noopener" className={`${tab} text-bone/75 active:text-bone`}>
            <IconWhatsApp className="h-7 w-7" />
            WhatsApp
          </a>
        ) : (
          <Link href="/contact" className={`${tab} ${tone("/contact")}`}>
            <IconWhatsApp className="h-7 w-7" />
            WhatsApp
          </Link>
        )}

        {/* No customer logins: orders are looked up by order number and phone */}
        <Link href="/track" className={`${tab} ${tone("/track")}`}>
          <IconUser className="h-7 w-7" />
          My Orders
        </Link>
      </div>
    </nav>
  );
}
