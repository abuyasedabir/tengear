"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { IconBag, IconGrid, IconHeart, IconHome, IconShirt, IconWhatsApp } from "./icons";

/** App-style tab bar for phones: the main places are always one thumb-tap away. */
export function MobileTabBar({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const { count, wishlist, ready } = useCart();
  const digits = whatsapp.replace(/\D/g, "");

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const tab = "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 pt-1.5 text-[12px] font-semibold leading-none transition-colors";
  const tone = (on: boolean) => (on ? "text-ink" : "text-ink/45 active:text-ink");
  const marker = (on: boolean) => on && <span className="absolute left-1/2 top-0 h-[3px] w-8 -translate-x-1/2 rounded-b-full bg-signal" />;

  const items = [
    { href: "/", label: "Home", icon: IconHome },
    { href: "/shop", label: "Shop", icon: IconGrid },
  ];

  return (
    <nav
      aria-label="Quick links"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink/10 bg-bone/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgba(11,20,17,0.08)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-xl items-stretch">
        {items.map(({ href, label, icon: Icon }) => {
          const on = isActive(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`${tab} ${tone(on)}`}>
              {marker(on)}
              <Icon className="h-6 w-6" />
              {label}
            </Link>
          );
        })}

        {/* The studio is what makes TenGear different, so it gets the big button */}
        <Link href="/studio" aria-current={isActive("/studio") ? "page" : undefined} className={`${tab} text-ink`}>
          <span className={`-mt-7 flex h-14 w-14 items-center justify-center rounded-full border-4 border-bone bg-signal text-ink shadow-lg transition-transform active:scale-95 ${isActive("/studio") ? "ring-2 ring-ink" : ""}`}>
            <IconShirt className="h-7 w-7" />
          </span>
          Design
        </Link>

        <Link href="/cart" aria-current={isActive("/cart") ? "page" : undefined} aria-label={`Cart, ${count} items`} className={`${tab} ${tone(isActive("/cart"))}`}>
          {marker(isActive("/cart"))}
          <span className="relative">
            <IconBag className="h-6 w-6" />
            {ready && count > 0 && <Count n={count} />}
          </span>
          Cart
        </Link>

        {digits ? (
          <a
            href={`https://wa.me/${digits}?text=${encodeURIComponent("Hi TenGear, I have a question about an order.")}`}
            target="_blank"
            rel="noopener"
            className={`${tab} text-ink/45 active:text-ink`}
          >
            <IconWhatsApp className="h-6 w-6 text-[#1faa53]" />
            Chat
          </a>
        ) : (
          <Link href="/wishlist" aria-current={isActive("/wishlist") ? "page" : undefined} aria-label={`Wishlist, ${wishlist.length} items`} className={`${tab} ${tone(isActive("/wishlist"))}`}>
            {marker(isActive("/wishlist"))}
            <span className="relative">
              <IconHeart className="h-6 w-6" />
              {ready && wishlist.length > 0 && <Count n={wishlist.length} />}
            </span>
            Wishlist
          </Link>
        )}
      </div>
    </nav>
  );
}

function Count({ n }: { n: number }) {
  return (
    <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[11px] font-bold text-ink">
      {n}
    </span>
  );
}
