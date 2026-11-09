"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { LangSwitch, useT } from "./LangProvider";
import { LogoMark, Wordmark } from "./Logo";
import { IconBag, IconClose, IconHeart, IconMenu, IconSearch } from "./icons";

const LINKS: { href: string; label: string; wide?: "xl" | "2xl" }[] = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?flag=new", label: "New Arrivals" },
  { href: "/studio", label: "Design Studio" },
  { href: "/bulk", label: "Bulk Orders" },
  { href: "/about", label: "Our Story", wide: "2xl" },
  { href: "/track", label: "Track Order", wide: "xl" },
];

export function Nav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const { count, wishlist, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const iconBtn = "relative flex h-11 w-11 items-center justify-center transition-colors hover:text-signal lg:h-14 lg:w-12 xl:w-14";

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

        <nav className="hidden items-center gap-5 lg:flex xl:gap-5 2xl:gap-7" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`group relative whitespace-nowrap py-2 ${l.wide === "2xl" ? "hidden 2xl:block" : l.wide === "xl" ? "hidden xl:block" : ""} text-[16px] font-bold xl:text-[18px] 2xl:text-[21px]`}>
              {t(l.label)}
              <span className="absolute inset-x-0 bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-signal transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center">
          <span className="mr-2 hidden lg:block"><LangSwitch /></span>
          <button className={iconBtn} onClick={() => setSearchOpen((v) => !v)} aria-label={t("Search")}>
            <IconSearch className="h-7 w-7 2xl:h-8 2xl:w-8" />
          </button>
          <Link href="/wishlist" className={`${iconBtn} hidden sm:flex`} aria-label={t("Wishlist, {n} items", { n: wishlist.length })}>
            <IconHeart className="h-6 w-6 lg:h-7 lg:w-7 2xl:h-8 2xl:w-8" />
            {ready && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <Link href="/cart" className={`${iconBtn} hidden lg:flex`} aria-label={t("Cart, {n} items", { n: count })}>
            <IconBag className="h-6 w-6 lg:h-7 lg:w-7 2xl:h-8 2xl:w-8" />
            {ready && count > 0 && <Badge n={count} />}
          </Link>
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
            <Link href={isAdmin ? "/admin" : "/admin/login"} onClick={() => setMenuOpen(false)} className="mt-4 text-sm font-semibold text-muted underline-offset-4 hover:underline">
              {isAdmin ? t("Admin panel") : t("Admin login")} →
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e3262c] px-1 text-[11px] font-bold text-white">
      {n}
    </span>
  );
}
