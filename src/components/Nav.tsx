"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/admin/actions";
import type { ProductArt } from "@/db/schema";
import { formatTaka } from "@/lib/bd";
import { useCart } from "@/lib/cart";
import { LangSwitch, useT } from "./LangProvider";
import { LogoMark, Wordmark } from "./Logo";
import { ProductTee } from "./Tee";
import { IconArrow, IconBag, IconClose, IconHeart, IconMenu, IconSearch } from "./icons";

export type NavData = {
  categories: { slug: string; name: string }[];
  collections: { slug: string; name: string }[];
  colors: { key: string; label: string; hex: string }[];
  styles: { key: string; label: string }[];
  newest: { slug: string; name: string; price: number; image?: string; style: string; hex: string; art: ProductArt }[];
};

type Mega = "shop" | "studio";

const LINKS: { href: string; label: string; mega?: Mega; wide?: "phone" }[] = [
  { href: "/shop", label: "Shop", mega: "shop" },
  { href: "/shop?flag=new", label: "New Arrivals" },
  { href: "/studio", label: "Design Studio", mega: "studio" },
  { href: "/bulk", label: "Bulk Orders" },
  { href: "/about", label: "Our Story", wide: "phone" },
  { href: "/track", label: "Track Order", wide: "phone" },
];

export const IconUser = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className={className} aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" /></svg>
);
const IconChevron = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
);

export function Nav({ isAdmin = false, data }: { isAdmin?: boolean; data: NavData }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const { count, wishlist, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mega, setMega] = useState<Mega | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const profileTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setMega(null);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!mega && !profileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(null);
        setProfileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mega, profileOpen]);

  // A short delay before closing, so moving the mouse from the link down into the panel doesn't close it.
  const openMega = (m: Mega | null) => {
    clearTimeout(closeTimer.current);
    setMega(m);
    if (m) setProfileOpen(false);
  };
  const closeMegaSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(null), 160);
  };
  const openProfile = () => {
    clearTimeout(profileTimer.current);
    setProfileOpen(true);
    setMega(null);
  };
  const closeProfileSoon = () => {
    clearTimeout(profileTimer.current);
    profileTimer.current = setTimeout(() => setProfileOpen(false), 200);
  };

  const iconBtn = "relative flex h-11 w-11 items-center justify-center transition-colors hover:text-signal";
  const labelled = "group relative flex h-14 w-11 flex-col items-center justify-center gap-1 transition-colors hover:text-signal xl:h-16 xl:w-16";
  const label = "hidden text-[12px] font-semibold leading-none xl:block";

  return (
    <header
      className={`sticky top-0 z-50 bg-[linear-gradient(180deg,#3f7843,#346638)] text-white transition-shadow duration-300 ${scrolled ? "shadow-[0_6px_12px_rgba(0,0,0,0.28)]" : "shadow-[0_4px_8px_rgba(0,0,0,0.18)]"}`}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-4 lg:h-24">
        <div className="flex items-center gap-1 lg:hidden">
          <button className={iconBtn} onClick={() => setMenuOpen((v) => !v)} aria-label={menuOpen ? t("Close menu") : t("Open menu")} aria-expanded={menuOpen}>
            {menuOpen ? <IconClose className="h-7 w-7" /> : <IconMenu className="h-7 w-7" />}
          </button>
        </div>

        <Link href="/" aria-label="TenGear home" className="flex shrink-0 items-center gap-3 max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">
          <LogoMark className="hidden h-11 w-auto xl:block" />
          <span className="flex flex-col items-center">
            <Wordmark className="h-[22px] w-auto lg:h-7" />
            <span className="mt-1.5 whitespace-nowrap pl-[0.4em] text-[9.5px] font-medium tracking-[0.4em] lg:text-[11px] [html[lang=bn]_&]:pl-0 [html[lang=bn]_&]:text-[11px] [html[lang=bn]_&]:tracking-normal lg:[html[lang=bn]_&]:text-[13px]">{t("Design Your Own Fashion")}</span>
          </span>
        </Link>

        <nav className="hidden h-full items-stretch gap-3 lg:flex xl:gap-6 2xl:gap-9" aria-label="Main" onMouseLeave={closeMegaSoon}>
          {LINKS.map((l) => {
            const open = l.mega != null && mega === l.mega;
            return (
              <div
                key={l.href}
                className={`relative flex items-center ${l.wide === "phone" ? "hidden" : ""}`}
                onMouseEnter={() => openMega(l.mega ?? null)}
              >
                <Link
                  href={l.href}
                  aria-haspopup={l.mega ? "true" : undefined}
                  aria-expanded={l.mega ? open : undefined}
                  onFocus={() => l.mega && openMega(l.mega)}
                  className="group relative flex items-center gap-1 whitespace-nowrap py-2 text-[15px] font-bold xl:text-[18px] 2xl:text-[21px]"
                >
                  {t(l.label)}
                  {l.mega && <IconChevron className={`h-4 w-4 opacity-70 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />}
                  <span className={`absolute inset-x-0 bottom-0.5 h-[3px] origin-left rounded-full bg-signal transition-transform duration-300 group-hover:scale-x-100 ${open ? "scale-x-100" : "scale-x-0"}`} />
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="flex items-center">
          <span className="mr-1 hidden lg:block xl:mr-2"><LangSwitch /></span>
          <button className={`${iconBtn} lg:hidden`} onClick={() => setSearchOpen((v) => !v)} aria-label={t("Search")}>
            <IconSearch className="h-7 w-7" />
          </button>
          <button className={`${labelled} hidden lg:flex`} onClick={() => setSearchOpen((v) => !v)} aria-expanded={searchOpen} aria-label={t("Search")}>
            <IconSearch className="h-6 w-6" />
            <span className={label}>{t("Search")}</span>
          </button>

          {/* Profile: the way in for the store owner, and order tracking for shoppers (no customer accounts) */}
          <div className="relative hidden lg:block" onMouseEnter={openProfile} onMouseLeave={closeProfileSoon}>
            <button className={labelled} onClick={() => setProfileOpen((v) => !v)} aria-haspopup="true" aria-expanded={profileOpen} aria-label={isAdmin ? t("Admin") : t("Profile")}>
              <IconUser className="h-6 w-6" />
              <span className={label}>{isAdmin ? t("Admin") : t("Profile")}</span>
              {isAdmin && <span className="absolute right-1 top-2 h-2.5 w-2.5 rounded-full bg-signal ring-2 ring-[#3a6f3e] xl:right-3 xl:top-2.5" aria-hidden="true" />}
            </button>
            <ProfilePanel open={profileOpen} isAdmin={isAdmin} wishlistCount={ready ? wishlist.length : 0} />
          </div>

          <Link href="/wishlist" className={`${iconBtn} hidden sm:flex lg:hidden`} aria-label={t("Wishlist, {n} items", { n: wishlist.length })}>
            <IconHeart className="h-6 w-6" />
            {ready && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <Link href="/wishlist" className={`${labelled} hidden lg:flex`} aria-label={t("Wishlist, {n} items", { n: wishlist.length })}>
            <IconHeart className="h-6 w-6" />
            <span className={label}>{t("Wishlist")}</span>
            {ready && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <Link href="/cart" className={`${labelled} hidden lg:flex`} aria-label={t("Cart, {n} items", { n: count })}>
            <IconBag className="h-6 w-6" />
            <span className={label}>{t("Bag")}</span>
            {ready && count > 0 && <Badge n={count} />}
          </Link>
        </div>
      </div>

      {/* Mega menus (computers) */}
      <div
        className={`absolute inset-x-0 top-full hidden lg:block ${mega ? "" : "pointer-events-none"}`}
        onMouseEnter={() => mega && openMega(mega)}
        onMouseLeave={closeMegaSoon}
        aria-hidden={!mega}
      >
        <div className={`wrap transition-all duration-300 ease-[var(--ease-out-soft)] ${mega ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}>
          <div className="overflow-hidden rounded-b-2xl bg-white text-ink shadow-[0_24px_48px_rgb(16_40_20/0.22)] ring-1 ring-black/5">
            {mega === "shop" && <ShopMega data={data} />}
            {mega === "studio" && <StudioMega data={data} />}
          </div>
        </div>
      </div>

      {searchOpen && (
        <form
          className="border-t border-ink/10 bg-bone text-ink"
          onSubmit={(e) => {
            e.preventDefault();
            setSearchOpen(false);
            router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
          }}
        >
          <div className="wrap flex items-center gap-3 py-3">
            <IconSearch className="h-5 w-5 shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search shirts, collections, designs")}
              aria-label={t("Search products")}
              className="h-10 w-full bg-transparent text-lg outline-none"
            />
          </div>
        </form>
      )}

      {menuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[76px] z-40 overflow-y-auto bg-bone text-ink lg:hidden">
          <nav className="wrap flex flex-col gap-1 pb-24 pt-6" aria-label="Mobile">
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <span className="text-sm font-semibold text-muted">{t("Language")}</span>
              <LangSwitch tone="light" className="text-[15px]" />
            </div>
            {[...LINKS, { href: "/wishlist", label: "Wishlist" }, { href: "/shop", label: "Search" }].map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setMenuOpen(false)} className="border-b border-ink/10 py-4 text-2xl font-semibold">
                {t(l.label)}
              </Link>
            ))}
            <Link
              href={isAdmin ? "/admin" : "/admin/login"}
              onClick={() => setMenuOpen(false)}
              className="mt-5 flex items-center gap-3 rounded-2xl bg-pale p-4"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf text-white"><IconUser className="h-6 w-6" /></span>
              <span className="min-w-0 flex-1">
                <b className="block">{isAdmin ? t("Admin panel") : t("Profile")}</b>
                <span className="text-sm text-muted">{isAdmin ? t("Orders, products and settings") : t("Store owner? Sign in here")}</span>
              </span>
              <IconArrow className="h-5 w-5 shrink-0 text-leaf" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute right-2 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e3262c] px-1 text-[11px] font-bold text-white">
      {n}
    </span>
  );
}

function ProfilePanel({ open, isAdmin, wishlistCount }: { open: boolean; isAdmin: boolean; wishlistCount: number }) {
  const t = useT();
  const row = "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors hover:bg-pale";
  return (
    <div
      className={`absolute right-0 top-full z-10 w-72 pt-2 transition-all duration-200 ${open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"}`}
      aria-hidden={!open}
    >
      <div className="relative rounded-2xl bg-white p-3 text-ink shadow-[0_20px_44px_rgb(16_40_20/0.25)] ring-1 ring-black/5">
        <span aria-hidden="true" className="absolute -top-1.5 right-6 h-3 w-3 rotate-45 bg-white ring-1 ring-black/5 [clip-path:polygon(0_0,100%_0,0_100%)]" />
        {isAdmin ? (
          <>
            <div className="flex items-center gap-3 rounded-xl bg-pale p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white"><IconUser className="h-5 w-5" /></span>
              <span><b className="block leading-tight">{t("Store admin")}</b><span className="text-[13px] text-muted">{t("Signed in")}</span></span>
            </div>
            <div className="mt-2 space-y-0.5">
              <Link href="/admin" tabIndex={open ? 0 : -1} className={row}>{t("Dashboard")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
              <Link href="/admin/orders" tabIndex={open ? 0 : -1} className={row}>{t("Orders")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
              <Link href="/admin/bulk" tabIndex={open ? 0 : -1} className={row}>{t("Bulk requests")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
              <Link href="/admin/products" tabIndex={open ? 0 : -1} className={row}>{t("Products")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
              <Link href="/admin/settings" tabIndex={open ? 0 : -1} className={row}>{t("Settings")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
            </div>
            <form action={logout} className="mt-2 border-t border-ink/10 pt-2">
              <button tabIndex={open ? 0 : -1} className="w-full rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold text-[#c62828] transition-colors hover:bg-[#fdecea]">{t("Sign out")}</button>
            </form>
          </>
        ) : (
          <>
            <p className="px-3 pt-1 text-lg font-bold">{t("Hello!")}</p>
            <p className="px-3 text-[13px] leading-snug text-muted">{t("No account needed. Shop, then track your order with its number and your phone.")}</p>
            <div className="mt-3 space-y-0.5">
              <Link href="/track" tabIndex={open ? 0 : -1} className={row}>{t("Track my order")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
              <Link href="/wishlist" tabIndex={open ? 0 : -1} className={row}>
                {t("Wishlist")}
                {wishlistCount > 0 ? <span className="rounded-full bg-leaf px-2 text-xs text-white">{wishlistCount}</span> : <IconArrow className="h-4 w-4 text-leaf" />}
              </Link>
              <Link href="/bulk" tabIndex={open ? 0 : -1} className={row}>{t("Bulk & team orders")} <IconArrow className="h-4 w-4 text-leaf" /></Link>
            </div>
            <div className="mt-2 border-t border-ink/10 pt-3">
              <p className="px-3 text-[12px] font-semibold uppercase tracking-wide text-muted">{t("Store owner?")}</p>
              <Link href="/admin/login" tabIndex={open ? 0 : -1} className="btn btn-leaf mt-2 w-full !min-h-11 !rounded-xl !py-2 text-[15px]">{t("Admin login")}</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const megaHead = "text-[13px] font-bold uppercase tracking-[0.12em] text-leaf [html[lang=bn]_&]:tracking-normal [html[lang=bn]_&]:text-[15px]";
const megaLink = "block py-1.5 text-[15.5px] text-ink/80 transition-colors hover:translate-x-0.5 hover:text-leaf";

function ShopMega({ data }: { data: NavData }) {
  const t = useT();
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr_1fr_minmax(0,1.5fr)] gap-8 p-8">
        <div>
          <p className={megaHead}>{t("Categories")}</p>
          <ul className="mt-3">
            <li><Link href="/shop" className={megaLink}>{t("All shirts")}</Link></li>
            {data.categories.map((c) => <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className={megaLink}>{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className={megaHead}>{t("Collections")}</p>
          <ul className="mt-3">
            {data.collections.map((c) => <li key={c.slug}><Link href={`/shop?collection=${c.slug}`} className={megaLink}>{c.name}</Link></li>)}
            <li><Link href="/shop?flag=bestseller" className={megaLink}>{t("Best sellers")}</Link></li>
            <li><Link href="/shop?flag=featured" className={megaLink}>{t("Featured")}</Link></li>
          </ul>
        </div>
        <div>
          <p className={megaHead}>{t("Shop by colour")}</p>
          <ul className="mt-3 grid grid-cols-1 gap-0.5">
            {data.colors.slice(0, 8).map((c) => (
              <li key={c.key}>
                <Link href={`/shop?color=${c.key}`} className={`${megaLink} flex items-center gap-2.5`}>
                  <span className="h-4 w-4 shrink-0 rounded-full border border-black/15" style={{ background: c.hex }} />{t(c.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-l border-ink/10 pl-8">
          <p className={megaHead}>{t("New arrivals")}</p>
          <div className="mt-3 grid grid-cols-2 gap-4">
            {data.newest.slice(0, 4).map((p) => (
              <Link key={p.slug} href={`/product/${p.slug}`} className="group min-w-0">
                <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-[linear-gradient(160deg,#eef3ec,#dfe8dc)]">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <ProductTee style={p.style} color={p.hex} art={p.art} shadow={false} className="h-full w-full p-2 transition-transform duration-500 group-hover:scale-105" />
                  )}
                </span>
                <span className="mt-1.5 block truncate text-[14px] font-semibold group-hover:text-leaf">{p.name}</span>
                <span className="block text-[13px] text-muted">{formatTaka(p.price)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between bg-bone-2 px-8 py-4">
        <Link href="/shop" className="flex items-center gap-2 font-bold text-leaf hover:underline">{t("View all shirts")} <IconArrow className="h-4 w-4" /></Link>
        <span className="flex gap-6 text-[14px] font-semibold text-ink/70">
          <Link href="/size-guide" className="hover:text-leaf">{t("Size guide")}</Link>
          <Link href="/bulk" className="hover:text-leaf">{t("Bulk & team orders")}</Link>
        </span>
      </div>
    </>
  );
}

function StudioMega({ data }: { data: NavData }) {
  const t = useT();
  return (
    <>
      <div className="grid grid-cols-[1fr_1fr_minmax(0,1.3fr)] gap-8 p-8">
        <div>
          <p className={megaHead}>{t("Start with a style")}</p>
          <ul className="mt-3">
            {data.styles.map((s) => <li key={s.key}><Link href={`/studio?style=${s.key}`} className={megaLink}>{t(s.label)}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className={megaHead}>{t("Pick a shirt colour")}</p>
          <div className="mt-4 grid grid-cols-4 gap-2.5">
            {data.colors.map((c) => (
              <Link key={c.key} href={`/studio?color=${c.key}`} title={t(c.label)} aria-label={t(c.label)} className="aspect-square rounded-xl border border-black/10 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md" style={{ background: c.hex }} />
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-[linear-gradient(135deg,#3f7843,#1f4123)] p-6 text-white">
          <div>
            <p className="text-sm font-semibold text-signal">{t("Design studio")}</p>
            <p className="mt-1 text-2xl font-bold leading-tight">{t("Your words, your art, your shirt.")}</p>
            <ul className="mt-3 space-y-1.5 text-[14px] text-white/85">
              <li>✓ {t("100+ ready designs and Bangla fonts")}</li>
              <li>✓ {t("Upload your own logo or photo")}</li>
              <li>✓ {t("Live price as you design")}</li>
            </ul>
          </div>
          <Link href="/studio" className="btn btn-sky w-fit !rounded-full !px-6">{t("Start designing")} <IconArrow className="arrow h-4 w-4" /></Link>
        </div>
      </div>
      <div className="flex items-center justify-between bg-bone-2 px-8 py-4">
        <Link href="/studio" className="flex items-center gap-2 font-bold text-leaf hover:underline">{t("Open the design studio")} <IconArrow className="h-4 w-4" /></Link>
        <Link href="/bulk" className="text-[14px] font-semibold text-ink/70 hover:text-leaf">{t("Need 20+ shirts? Get a bulk quote")}</Link>
      </div>
    </>
  );
}
