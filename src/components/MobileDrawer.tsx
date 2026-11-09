"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { logout } from "@/app/admin/actions";
import { IconClose, IconHeart, IconRuler, IconShirt, IconSparkle, IconStar, IconWhatsApp } from "./icons";
import { LangSwitch, useT } from "./LangProvider";
import { LogoMark } from "./Logo";

type P = { className?: string };
const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const IconHome = ({ className }: P) => <svg {...svg} className={className}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>;
const IconGrid = ({ className }: P) => <svg {...svg} className={className}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>;
const IconTeam = ({ className }: P) => <svg {...svg} className={className}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6" /><circle cx="17" cy="9" r="2.6" /><path d="M16 14.2c2.9.2 5 2.4 5 5.8" /></svg>;
const IconTruck = ({ className }: P) => <svg {...svg} className={className}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>;
const IconInfo = ({ className }: P) => <svg {...svg} className={className}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.01" /></svg>;
const IconChevron = ({ className }: P) => <svg {...svg} strokeWidth={2.2} className={className}><path d="m9 6 6 6-6 6" /></svg>;
const IconLogin = ({ className }: P) => <svg {...svg} className={className}><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></svg>;
const IconTag = ({ className }: P) => <svg {...svg} className={className}><path d="M3 12V4h8l9 9-8 8-9-9Z" /><circle cx="7.5" cy="7.5" r="1.3" /></svg>;

type Props = {
  open: boolean;
  onClose: () => void;
  isAdmin: boolean;
  wishlistCount: number;
  categories: { slug: string; name: string }[];
};

/** The phone menu: slides in from the left over the page, like a shopping app. */
export function MobileDrawer({ open, onClose, isAdmin, wishlistCount, categories }: Props) {
  const t = useT();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState(() => new URLSearchParams());
  useEffect(() => setMounted(true), []);
  // Read the query string when the menu opens (avoids a Suspense boundary for useSearchParams).
  useEffect(() => {
    if (open) setSearch(new URLSearchParams(window.location.search));
  }, [open]);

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

  if (!mounted) return null;

  const here = (href: string) => {
    const [path, qs] = href.split("?");
    if (path !== pathname) return false;
    if (!qs) return path !== "/shop" || !search.toString();
    const want = new URLSearchParams(qs);
    return [...want].every(([k, v]) => search.get(k) === v);
  };

  const main = [
    { href: "/", label: "Home", icon: IconHome },
    { href: "/shop", label: "Shop all", icon: IconGrid },
    { href: "/shop?flag=new", label: "New Arrivals", icon: IconSparkle, tone: "text-[#2f9e5a]" },
    { href: "/studio", label: "Design Studio", icon: IconShirt, tone: "text-[#1e8fc9]" },
    { href: "/shop?flag=bestseller", label: "Top selling", icon: IconStar, tone: "text-[#d49a2a]" },
    { href: "/bulk", label: "Bulk Orders", icon: IconTeam },
  ];
  const more = [
    { href: "/track", label: "Track Order", icon: IconTruck },
    { href: "/wishlist", label: "Wishlist", icon: IconHeart, count: wishlistCount },
    { href: "/size-guide", label: "Size guide", icon: IconRuler },
    { href: "/about", label: "Our Story", icon: IconInfo },
    { href: "/contact", label: "Contact us", icon: IconWhatsApp },
  ];

  const row = (on: boolean) =>
    `group flex items-center gap-4 rounded-xl px-3 py-3 text-[16.5px] font-medium transition-colors active:bg-pale ${on ? "bg-pale font-semibold text-leaf" : "text-ink/85 hover:bg-bone-2"}`;

  return createPortal(
    <div className={`fixed inset-0 z-[90] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("Menu")}
        className={`absolute inset-y-0 left-0 flex w-[86%] max-w-[360px] flex-col bg-white text-ink shadow-[12px_0_40px_rgb(0_0_0/0.3)] transition-transform duration-300 ease-[var(--ease-out-soft)] ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Welcome and sign in */}
        <div className="relative shrink-0 overflow-hidden bg-[linear-gradient(150deg,#2f6534,#16301a)] px-5 pb-5 pt-[calc(1.25rem+env(safe-area-inset-top))] text-white">
          <LogoMark className="pointer-events-none absolute -right-6 -top-4 h-36 w-36 text-white/[0.06]" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-white/60">{isAdmin ? t("Signed in") : t("Welcome to")}</p>
              <p className="text-[22px] font-bold leading-tight">{isAdmin ? t("Store admin") : "TenGear"}</p>
            </div>
            <button type="button" onClick={onClose} tabIndex={open ? 0 : -1} aria-label={t("Close menu")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
              <IconClose className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mt-4 grid grid-cols-2 gap-2.5">
            {isAdmin ? (
              <>
                <Link href="/admin" onClick={onClose} tabIndex={open ? 0 : -1} className="flex h-11 items-center justify-center rounded-xl bg-white text-[15px] font-bold text-leaf transition-transform active:scale-[0.98]">{t("Admin panel")}</Link>
                <form action={logout}>
                  <button tabIndex={open ? 0 : -1} className="flex h-11 w-full items-center justify-center rounded-xl border border-white/30 text-[15px] font-semibold transition-colors hover:bg-white/10">{t("Sign out")}</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/admin/login" onClick={onClose} tabIndex={open ? 0 : -1} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white text-[15px] font-bold text-leaf transition-transform active:scale-[0.98]">
                  <IconLogin className="h-[18px] w-[18px]" />{t("Login")}
                </Link>
                <Link href="/track" onClick={onClose} tabIndex={open ? 0 : -1} className="flex h-11 items-center justify-center rounded-xl border border-white/30 text-[15px] font-semibold transition-colors hover:bg-white/10">{t("Track Order")}</Link>
              </>
            )}
          </div>
          {!isAdmin && <p className="relative mt-2.5 text-[12px] leading-snug text-white/55">{t("Shoppers don't need an account. Login is for the store team.")}</p>}
        </div>

        <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
          <div className="mb-2 flex items-center justify-between rounded-xl bg-bone-2 px-3 py-2">
            <span className="text-[14px] font-semibold text-ink/70">{t("Language")}</span>
            <LangSwitch tone="light" />
          </div>

          <ul>
            {main.map(({ href, label, icon: Icon, tone }) => (
              <li key={href}>
                <Link href={href} onClick={onClose} tabIndex={open ? 0 : -1} className={row(here(href))}>
                  <Icon className={`h-[22px] w-[22px] shrink-0 ${tone ?? "text-ink/60"} transition-transform group-hover:scale-110`} />
                  {t(label)}
                </Link>
              </li>
            ))}
          </ul>

          {categories.length > 0 && (
            <>
              <p className="mt-4 border-t border-ink/10 px-3 pb-1 pt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-muted [html[lang=bn]_&]:tracking-normal">{t("Categories")}</p>
              <ul>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop?category=${c.slug}`} onClick={onClose} tabIndex={open ? 0 : -1} className={row(here(`/shop?category=${c.slug}`))}>
                      <IconTag className="h-5 w-5 shrink-0 text-ink/50" />
                      <span className="flex-1">{c.name}</span>
                      <IconChevron className="h-4 w-4 text-ink/35 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-4 border-t border-ink/10 px-3 pb-1 pt-4 text-[12px] font-bold uppercase tracking-[0.12em] text-muted [html[lang=bn]_&]:tracking-normal">{t("Help & more")}</p>
          <ul>
            {more.map(({ href, label, icon: Icon, count }) => (
              <li key={href}>
                <Link href={href} onClick={onClose} tabIndex={open ? 0 : -1} className={row(here(href))}>
                  <Icon className="h-[22px] w-[22px] shrink-0 text-ink/60" />
                  <span className="flex-1">{t(label)}</span>
                  {count ? <span className="rounded-full bg-[#e3262c] px-2 text-[12px] font-bold text-white">{count}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>,
    document.body,
  );
}
