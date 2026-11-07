"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { Logo } from "./Logo";
import { IconBag, IconClose, IconHeart, IconMenu, IconSearch } from "./icons";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?flag=new", label: "New Arrivals" },
  { href: "/studio", label: "Design Studio" },
  { href: "/about", label: "Our Story" },
  { href: "/track", label: "Track Order" },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, wishlist, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const overHero = pathname === "/" && !scrolled && !menuOpen && !searchOpen;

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

  const tone = overHero ? "text-bone" : "text-ink";
  const iconBtn = "relative flex h-11 w-11 items-center justify-center transition-colors hover:text-signal lg:h-14 lg:w-12 xl:w-14";

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        overHero ? "bg-ink lg:bg-transparent" : "border-b border-ink/10 bg-bone/95 backdrop-blur"
      } ${tone}`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-24">
        <div className="flex items-center gap-1 lg:hidden">
          <button className={iconBtn} onClick={() => setMenuOpen((v) => !v)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
        </div>

        <Link href="/" aria-label="TenGear home" className="shrink-0">
          <Logo light={overHero} size="nav" />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-8 2xl:gap-12" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="group relative whitespace-nowrap py-2 text-[17px] font-bold xl:text-xl 2xl:text-[22px]">
              {l.label}
              <span className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center">
          <button className={`${iconBtn} hidden sm:flex`} onClick={() => setSearchOpen((v) => !v)} aria-label="Search">
            <IconSearch className="h-6 w-6 lg:h-7 lg:w-7 2xl:h-8 2xl:w-8" />
          </button>
          <Link href="/wishlist" className={`${iconBtn} hidden sm:flex`} aria-label={`Wishlist, ${wishlist.length} items`}>
            <IconHeart className="h-6 w-6 lg:h-7 lg:w-7 2xl:h-8 2xl:w-8" />
            {ready && wishlist.length > 0 && <Badge n={wishlist.length} />}
          </Link>
          <Link href="/cart" className={iconBtn} aria-label={`Cart, ${count} items`}>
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
              placeholder="Search shirts, collections, designs"
              aria-label="Search products"
              className="h-10 w-full bg-transparent text-lg outline-none"
            />
          </div>
        </form>
      )}

      {menuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-bone text-ink lg:hidden">
          <nav className="wrap flex flex-col gap-1 pb-24 pt-6" aria-label="Mobile">
            {[...LINKS, { href: "/wishlist", label: "Wishlist" }, { href: "/shop", label: "Search" }].map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setMenuOpen(false)} className="display border-b border-ink/10 py-3 text-5xl">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-signal px-1 text-[11px] font-bold text-ink">
      {n}
    </span>
  );
}
