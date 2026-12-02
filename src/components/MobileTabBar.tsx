"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useCart } from "@/lib/cart";
import { formatTaka, waDigits } from "@/lib/bd";
import { CartThumb } from "./CartThumb";
import { LangSwitch, useT } from "./LangProvider";
import { LogoMark } from "./Logo";
import { IconArrow, IconBag, IconClose, IconShirt, IconStar, IconWhatsApp } from "./icons";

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
  const t = useT();
  const { count, ready } = useCart();
  const [sheet, setSheet] = useState<"browse" | "cart" | null>(null);
  const digits = waDigits(whatsapp);
  const homeActive = pathname === "/" && !sheet;

  const close = useCallback(() => setSheet(null), []);
  useEffect(() => setSheet(null), [pathname]);

  const tab = "relative flex min-w-0 flex-1 flex-col items-center justify-end pb-2 pt-1";
  const pill = (on: boolean) =>
    `flex flex-col items-center gap-1 whitespace-nowrap rounded-2xl px-2 pb-1.5 pt-2 text-[12.5px] font-semibold leading-none transition-colors ${on ? "bg-leaf text-white shadow-[0_3px_8px_rgba(0,0,0,0.25)]" : "text-ink"}`;
  const browseOn = sheet === "browse" || (!sheet && pathname.startsWith("/shop"));
  const cartOn = sheet === "cart" || (!sheet && pathname.startsWith("/cart"));
  const ordersOn = !sheet && pathname.startsWith("/track");

  return (
    <>
      <Sheet open={sheet === "browse"} onClose={close} title={t("Category")}>
        <BrowseSheet categories={categories} collections={collections} />
      </Sheet>
      <Sheet open={sheet === "cart"} onClose={close} title={t("Cart")}>
        <CartSheet />
      </Sheet>

      <nav
        aria-label="Quick links"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/50 bg-[linear-gradient(180deg,rgb(176_214_165/0.94),rgb(156_200_143/0.97))] pb-[env(safe-area-inset-bottom)] text-ink shadow-[0_-6px_20px_rgba(16,40,20,0.15)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex h-[76px] max-w-xl items-stretch px-1">
          <button type="button" onClick={() => setSheet((s) => (s === "browse" ? null : "browse"))} aria-expanded={sheet === "browse"} className={tab}>
            <span className={pill(browseOn)}>
              <IconCategories className="h-6 w-6" />
              {t("Categories")}
            </span>
          </button>

          <button type="button" onClick={() => setSheet((s) => (s === "cart" ? null : "cart"))} aria-expanded={sheet === "cart"} aria-label={t("Cart, {n} items", { n: count })} className={tab}>
            <span className={pill(cartOn)}>
              <span className="relative">
                <IconBag className="h-6 w-6" />
                {ready && count > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#e3262c] px-1 text-[11px] font-bold text-white">{count}</span>
                )}
              </span>
              {t("Cart")}
            </span>
          </button>

          {/* Home: the black T mark, lifted out of the bar inside a green ring */}
          <Link href="/" aria-label={t("Home")} aria-current={pathname === "/" ? "page" : undefined} onClick={() => setSheet(null)} className={`${tab} gap-0.5 font-semibold leading-none text-ink`}>
            <span className="relative -mt-11 flex h-[74px] w-[74px] items-center justify-center rounded-full bg-white transition-transform active:scale-95">
              <svg viewBox="0 0 74 74" className={`absolute inset-0 h-full w-full -rotate-90 transition-transform duration-700 ${homeActive ? "rotate-[270deg]" : ""}`} aria-hidden="true">
                <circle cx="37" cy="37" r="34" fill="none" stroke="var(--color-leaf)" strokeWidth="5" strokeDasharray="160 214" />
              </svg>
              <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#333,#0a0a0a)] shadow-[0_4px_12px_rgb(0_0_0/0.35)]">
                <LogoMark className="h-7 w-7 text-white" />
              </span>
            </span>
            <span className={`pb-2 text-[15px] ${homeActive ? "font-bold" : ""}`}>{t("Home")}</span>
          </Link>

          {digits ? (
            <a href={`https://wa.me/${digits}?text=${encodeURIComponent("Hi TenGear, I have a question about an order.")}`} target="_blank" rel="noopener" className={tab}>
              <span className={pill(false)}><IconWhatsApp className="h-6 w-6" />{t("Whatsapp")}</span>
            </a>
          ) : (
            <Link href="/contact" className={tab}>
              <span className={pill(!sheet && pathname.startsWith("/contact"))}><IconWhatsApp className="h-6 w-6" />{t("Whatsapp")}</span>
            </Link>
          )}

          {/* No customer logins: orders are looked up by order number and phone */}
          <Link href="/track" className={tab}>
            <span className={pill(ordersOn)}><IconUser className="h-6 w-6" />{t("Orders")}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}

/** A panel that slides up from the tab bar, like a phone app. */
function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useT();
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
      <div onClick={onClose} className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`absolute inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] flex max-h-[76svh] flex-col rounded-t-[44px] bg-white text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-[calc(100%+80px)]"}`}
      >
        <div className="flex shrink-0 items-center justify-between px-5 pb-1 pt-4">
          <span className="w-9" />
          <span className="h-2 w-28 rounded-full bg-signal" />
          <button type="button" onClick={onClose} aria-label={t("Close")} tabIndex={open ? 0 : -1} className="-mr-2 flex h-9 w-9 items-center justify-center rounded-full hover:bg-ink/5"><IconClose className="h-5 w-5" /></button>
        </div>
        <h2 className="shrink-0 px-5 text-center text-[2.6rem] font-bold leading-none text-bottle">{title}</h2>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-4">{open && children}</div>
      </div>
    </div>
  );
}

function BrowseSheet({ categories, collections }: { categories: Group[]; collections: Group[] }) {
  const t = useT();
  const quick = [
    { href: "/shop?flag=bestseller", label: t("Best sellers"), icon: IconStar },
    { href: "/studio", label: t("Design your own"), icon: IconShirt },
    { href: "/bulk", label: t("Bulk orders"), icon: IconSpark },
  ];
  const row = "flex items-center gap-4 rounded-full bg-pale px-5 py-3 text-[15px] font-medium transition-colors active:bg-signal";
  return (
    <>
      <ul className="space-y-3 px-1">
        <li><Link href="/shop?flag=new" className={row}><Dot /> {t("New arrivals t-shirt")}</Link></li>
        <li><Link href="/shop" className={row}><Dot /> {t("All shirts")}</Link></li>
        {categories.map((c) => (
          <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className={row}><Dot /> {c.name}</Link></li>
        ))}
      </ul>

      {collections.length > 0 && (
        <>
          <p className="mt-6 px-1 text-sm font-semibold text-muted">{t("Collections")}</p>
          <div className="mt-2 flex flex-wrap gap-2 px-1">
            {collections.map((c) => (
              <Link key={c.slug} href={`/shop?collection=${c.slug}`} className="rounded-full border border-signal px-4 py-2 text-[14px] font-medium active:bg-signal">{c.name}</Link>
            ))}
          </div>
        </>
      )}

      <div className="mt-7 grid grid-cols-3 gap-3 px-1">
        {quick.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex flex-col items-center gap-1.5 rounded-2xl bg-pale px-2 py-3 text-center text-[13px] font-semibold leading-tight active:bg-signal">
            <Icon className="h-7 w-7" />
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between rounded-2xl bg-pale px-4 py-3">
        <span className="text-[14px] font-semibold">{t("Language")}</span>
        <LangSwitch tone="light" />
      </div>
    </>
  );
}

function Dot() {
  return <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ink text-[7px] font-extrabold">NEW</span>;
}

function CartSheet() {
  const t = useT();
  const { items, ready, setQty, remove } = useCart();
  if (!ready) return null;
  if (items.length === 0) {
    return (
      <div className="py-6 text-center">
        <p className="text-lg text-muted">{t("Your cart is empty.")}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href="/shop" className="btn btn-signal">{t("Shop shirts")}</Link>
          <Link href="/studio" className="btn btn-sky">{t("Design one")}</Link>
        </div>
      </div>
    );
  }
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  return (
    <>
      <ul className="divide-y divide-ink/10">
        {items.map((item) => (
          <li key={item.key} className="flex gap-4 py-4">
            <div className="relative h-24 w-24 shrink-0 rounded-xl border border-ink/70 bg-white p-1">
              <CartThumb item={item} />
              <button type="button" onClick={() => remove(item.key)} aria-label={t("Remove {name}", { name: item.name })} className="absolute -right-3 -top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#e3262c] bg-white text-[#e3262c]"><IconClose className="h-3.5 w-3.5" /></button>
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="line-clamp-2 text-[14px] font-medium leading-snug">{item.name}</p>
              <p className="mt-1 text-[13px]">{t(item.colorLabel)} · {t("Size")}: <b>{item.size}</b></p>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex h-8 items-center overflow-hidden rounded-md bg-signal text-[15px] font-semibold">
                  <button type="button" aria-label={t("Decrease quantity")} onClick={() => setQty(item.key, item.qty - 1)} className="h-full w-8">−</button>
                  <span className="flex h-full w-9 items-center justify-center bg-[#7fb571] text-white">{item.qty}</span>
                  <button type="button" aria-label={t("Increase quantity")} onClick={() => setQty(item.key, item.qty + 1)} className="h-full w-8">+</button>
                </div>
                <span className="font-bold">{formatTaka(item.unitPrice * item.qty)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-ink pt-3">
        <span className="font-semibold">{t("Subtotal")}</span>
        <span className="text-xl font-bold">{formatTaka(subtotal)}</span>
      </div>
      <p className="mt-1 text-sm text-muted">{t("Delivery charge is added at checkout. Pay cash when it arrives.")}</p>
      <Link href="/shop" className="mt-4 inline-flex items-center gap-2 rounded-md bg-signal px-3 py-1.5 text-[14px] font-semibold text-leaf">＋ {t("Add another item")}</Link>
      <div className="mt-6 flex flex-col items-center gap-3">
        <Link href="/checkout" className="btn btn-sky min-w-56 text-xl">{t("Checkout")} <IconArrow className="h-5 w-5" /></Link>
        <Link href="/cart" className="text-sm font-semibold underline underline-offset-4">{t("View full cart")}</Link>
      </div>
    </>
  );
}
