"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useCart } from "@/lib/cart";
import { formatTaka } from "@/lib/bd";
import { CartThumb } from "./CartThumb";
import { LogoMark } from "./Logo";
import { IconArrow, IconBag, IconClose, IconShirt, IconStar, IconTrash, IconWhatsApp } from "./icons";

type Group = { slug: string; name: string };

const IconCategories = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden="true"><path d="M4 7h10M4 12h16M4 17h7" /></svg>
);
const IconSpark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" className={className} aria-hidden="true"><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7ZM19 15c.3 1.7 1 2.4 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.1 2.2-.8 2.5-2.5Z" /></svg>
);
const IconUser = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" /></svg>
);

/** App-style tab bar for phones, with the TenGear mark as the home button and slide-up sheets for browsing and the cart. */
export function MobileTabBar({ whatsapp, categories, collections }: { whatsapp: string; categories: Group[]; collections: Group[] }) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [sheet, setSheet] = useState<"browse" | "cart" | null>(null);
  const digits = whatsapp.replace(/\D/g, "");
  const homeActive = pathname === "/" && !sheet;

  const close = useCallback(() => setSheet(null), []);
  useEffect(() => setSheet(null), [pathname]);

  const tab = "relative flex min-w-0 flex-1 flex-col items-center justify-end pb-2 pt-1";
  const pill = (on: boolean) =>
    `flex flex-col items-center gap-1 whitespace-nowrap rounded-2xl px-2 pb-1.5 pt-1.5 text-[12px] font-bold leading-none transition-colors ${on ? "bg-signal text-ink" : "text-bone/75 active:text-bone"}`;
  const browseOn = sheet === "browse" || (!sheet && pathname.startsWith("/shop"));
  const cartOn = sheet === "cart" || (!sheet && pathname.startsWith("/cart"));
  const ordersOn = !sheet && pathname.startsWith("/track");

  return (
    <>
      <Sheet open={sheet === "browse"} onClose={close} title="Categories">
        <BrowseSheet categories={categories} collections={collections} />
      </Sheet>
      <Sheet open={sheet === "cart"} onClose={close} title="Your cart">
        <CartSheet />
      </Sheet>

      <nav
        aria-label="Quick links"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-bone/10 bg-ink pb-[env(safe-area-inset-bottom)] text-bone shadow-[0_-8px_28px_rgba(11,20,17,0.25)] lg:hidden"
      >
        <div className="mx-auto flex h-[68px] max-w-xl items-stretch px-1">
          <button type="button" onClick={() => setSheet((s) => (s === "browse" ? null : "browse"))} aria-expanded={sheet === "browse"} className={tab}>
            <span className={pill(browseOn)}>
              <IconCategories className="h-6 w-6" />
              Categories
            </span>
          </button>

          <button type="button" onClick={() => setSheet((s) => (s === "cart" ? null : "cart"))} aria-expanded={sheet === "cart"} aria-label={`Cart, ${count} items`} className={tab}>
            <span className={pill(cartOn)}>
              <span className="relative">
                <IconBag className="h-6 w-6" />
                {ready && count > 0 && (
                  <span className={`absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-bold ${cartOn ? "bg-ink text-bone" : "bg-signal text-ink"}`}>{count}</span>
                )}
              </span>
              Cart
            </span>
          </button>

          {/* Home: the T mark, lifted out of the bar inside an orange ring */}
          <Link href="/" aria-label="Home" aria-current={pathname === "/" ? "page" : undefined} onClick={() => setSheet(null)} className={`${tab} gap-1 text-[12.5px] font-bold leading-none text-bone`}>
            <span className="relative -mt-9 flex h-[66px] w-[66px] items-center justify-center rounded-full bg-ink transition-transform active:scale-95">
              <svg viewBox="0 0 66 66" className={`absolute inset-0 h-full w-full -rotate-[70deg] transition-transform duration-700 ${homeActive ? "rotate-[110deg]" : ""}`} aria-hidden="true">
                <circle cx="33" cy="33" r="30" fill="none" stroke="var(--color-bone)" strokeOpacity="0.15" strokeWidth="4" />
                <circle cx="33" cy="33" r="30" fill="none" stroke="var(--color-signal)" strokeWidth="4" strokeLinecap="round" strokeDasharray="141 189" />
              </svg>
              <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-bone">
                <LogoMark className="h-6 w-6 text-ink" />
              </span>
            </span>
            <span className={`pb-1.5 text-[14px] ${homeActive ? "text-signal" : ""}`}>Home</span>
          </Link>

          {digits ? (
            <a href={`https://wa.me/${digits}?text=${encodeURIComponent("Hi TenGear, I have a question about an order.")}`} target="_blank" rel="noopener" className={tab}>
              <span className={pill(false)}><IconWhatsApp className="h-6 w-6" />WhatsApp</span>
            </a>
          ) : (
            <Link href="/contact" className={tab}>
              <span className={pill(!sheet && pathname.startsWith("/contact"))}><IconWhatsApp className="h-6 w-6" />WhatsApp</span>
            </Link>
          )}

          {/* No customer logins: orders are looked up by order number and phone */}
          <Link href="/track" className={tab}>
            <span className={pill(ordersOn)}><IconUser className="h-6 w-6" />Orders</span>
          </Link>
        </div>
      </nav>
    </>
  );
}

/** A panel that slides up from the tab bar, like a phone app. */
function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-[55] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-ink/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] flex max-h-[78svh] flex-col rounded-t-[28px] bg-bone text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-[calc(100%+80px)]"}`}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-3">
          <span className="w-9" />
          <span className="h-1.5 w-14 rounded-full bg-ink/15" />
          <button type="button" onClick={onClose} aria-label="Close" tabIndex={open ? 0 : -1} className="-mr-2 flex h-9 w-9 items-center justify-center rounded-full hover:bg-ink/5"><IconClose className="h-5 w-5" /></button>
        </div>
        <h2 className="display shrink-0 px-5 text-[2.75rem] leading-none">{title}</h2>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-4">{open && children}</div>
      </div>
    </div>
  );
}

function BrowseSheet({ categories, collections }: { categories: Group[]; collections: Group[] }) {
  const quick = [
    { href: "/shop?flag=new", label: "New arrivals", icon: IconSpark },
    { href: "/shop?flag=bestseller", label: "Best sellers", icon: IconStar },
    { href: "/studio", label: "Design your own", icon: IconShirt },
  ];
  const row = "flex items-center justify-between rounded-2xl bg-bone-2 px-4 py-3.5 text-[17px] font-semibold transition-colors active:bg-ink/10";
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {quick.map(({ href, label, icon: Icon }, i) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center text-sm font-bold leading-tight ${i === 2 ? "bg-signal text-ink" : "bg-ink text-bone"}`}>
            <Icon className="h-7 w-7" />
            {label}
          </Link>
        ))}
      </div>

      <p className="spec mt-6 text-muted">Shop by type</p>
      <ul className="mt-2 space-y-2">
        <li><Link href="/shop" className={row}>All shirts <IconArrow className="h-5 w-5" /></Link></li>
        {categories.map((c) => (
          <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className={row}>{c.name} <IconArrow className="h-5 w-5" /></Link></li>
        ))}
      </ul>

      {collections.length > 0 && (
        <>
          <p className="spec mt-6 text-muted">Collections</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {collections.map((c) => (
              <Link key={c.slug} href={`/shop?collection=${c.slug}`} className="rounded-full border border-ink/20 px-4 py-2 text-[15px] font-semibold active:bg-ink active:text-bone">{c.name}</Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function CartSheet() {
  const { items, ready, setQty, remove } = useCart();
  if (!ready) return null;
  if (items.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-lg text-muted">Your cart is empty.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href="/shop" className="btn btn-ink">Shop shirts</Link>
          <Link href="/studio" className="btn btn-signal">Design one</Link>
        </div>
      </div>
    );
  }
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  return (
    <>
      <ul className="divide-y divide-ink/10">
        {items.map((item) => (
          <li key={item.key} className="flex gap-3 py-3">
            <div className="h-24 w-20 shrink-0 rounded-xl bg-bone-2 p-1"><CartThumb item={item} /></div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 font-semibold leading-snug">{item.name}</p>
                <button type="button" onClick={() => remove(item.key)} aria-label={`Remove ${item.name}`} className="-m-1.5 shrink-0 p-1.5 text-muted active:text-signal-2"><IconTrash className="h-5 w-5" /></button>
              </div>
              <p className="mt-0.5 text-sm text-muted">{item.colorLabel} · Size {item.size}</p>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex h-9 items-center rounded-full bg-bone-2">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty(item.key, item.qty - 1)} className="h-full w-9 text-lg">−</button>
                  <span className="w-6 text-center font-semibold">{item.qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty(item.key, item.qty + 1)} className="h-full w-9 text-lg">+</button>
                </div>
                <span className="font-bold">{formatTaka(item.unitPrice * item.qty)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-ink pt-3">
        <span className="font-semibold">Subtotal</span>
        <span className="text-xl font-bold">{formatTaka(subtotal)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">Delivery charge is added at checkout. Pay cash when it arrives.</p>
      <div className="mt-4 grid grid-cols-[1fr_1.4fr] gap-2">
        <Link href="/cart" className="btn btn-line">View cart</Link>
        <Link href="/checkout" className="btn btn-signal">Checkout <IconArrow className="h-5 w-5" /></Link>
      </div>
    </>
  );
}
