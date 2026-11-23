"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ProductArt } from "@/db/schema";
import { formatTaka } from "@/lib/bd";
import { useT } from "./LangProvider";
import { ProductTee } from "./Tee";
import { IconArrow, IconClose, IconSearch } from "./icons";

type Hit = { slug: string; name: string; price: number; image?: string; style: string; hex: string; art: ProductArt };
type LinkHit = { href: string; name: string; kind: string };

export function SearchPanel({ onClose, popular }: { onClose: () => void; popular: { href: string; name: string }[] }) {
  const t = useT();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [links, setLinks] = useState<LinkHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState("");
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) {
      setHits([]);
      setLinks([]);
      setDone("");
      setLoading(false);
      return;
    }
    const ctl = new AbortController();
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d: { products: Hit[]; links: LinkHit[] }) => {
          setHits(d.products);
          setLinks(d.links);
          setDone(q);
          setActive(-1);
          setLoading(false);
        })
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const hrefs = [...links.map((l) => l.href), ...hits.map((h) => `/product/${h.slug}`)];
  const seeAll = `/shop?q=${encodeURIComponent(q)}`;
  const showResults = q.length >= 2;

  return (
    <div className="border-t border-ink/10 bg-bone text-ink shadow-[0_18px_36px_rgb(16_40_20/0.16)]">
      <form
        role="search"
        className="wrap"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && hrefs[active]) router.push(hrefs[active]);
          else if (q) router.push(seeAll);
          onClose();
        }}
      >
        <div className="flex items-center gap-3 border-b border-ink/10 py-3">
          <IconSearch className="h-5 w-5 shrink-0 text-ink/60" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, hrefs.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, -1));
              }
            }}
            placeholder={t("Search shirts, collections, designs")}
            aria-label={t("Search products")}
            role="combobox"
            aria-expanded={showResults}
            aria-controls="search-results"
            aria-activedescendant={active >= 0 ? `search-opt-${active}` : undefined}
            autoComplete="off"
            enterKeyHint="search"
            className="h-10 w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-ink/45"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="rounded-full p-1.5 text-ink/60 hover:bg-pale hover:text-ink"
              aria-label={t("Clear search")}
            >
              <IconClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <div id="search-results" role="listbox" aria-label={t("Search suggestions")} className="max-h-[min(70vh,560px)] overflow-y-auto py-4">
          {!showResults && (
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">{t("Popular searches")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {popular.map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    onClick={onClose}
                    className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-[14px] font-semibold transition-colors hover:border-leaf hover:text-leaf"
                  >
                    {t(p.name)}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {showResults && (
            <div aria-live="polite">
              {links.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {links.map((l, i) => (
                    <Link
                      key={l.href}
                      id={`search-opt-${i}`}
                      role="option"
                      aria-selected={active === i}
                      href={l.href}
                      onClick={onClose}
                      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[14px] font-semibold transition-colors ${active === i ? "border-leaf bg-pale text-leaf" : "border-ink/15 bg-white hover:border-leaf hover:text-leaf"}`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{t(l.kind)}</span>
                      {t(l.name)}
                    </Link>
                  ))}
                </div>
              )}

              {hits.length > 0 && (
                <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                  {hits.map((h, j) => {
                    const i = links.length + j;
                    return (
                      <li key={h.slug}>
                        <Link
                          id={`search-opt-${i}`}
                          role="option"
                          aria-selected={active === i}
                          href={`/product/${h.slug}`}
                          onClick={onClose}
                          className={`group flex items-center gap-3 rounded-xl p-2 transition-colors ${active === i ? "bg-pale" : "hover:bg-pale"}`}
                        >
                          <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[linear-gradient(160deg,#eef3ec,#dfe8dc)]">
                            {h.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={h.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                            ) : (
                              <ProductTee style={h.style} color={h.hex} art={h.art} shadow={false} className="h-full w-full p-1" />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] font-semibold group-hover:text-leaf">
                              <Mark text={h.name} q={done} />
                            </span>
                            <span className="block text-[14px] text-muted">{formatTaka(h.price)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {!loading && done === q && hits.length === 0 && links.length === 0 && (
                <p className="py-6 text-center text-[15px] text-muted">{t("No shirts match “{q}”. Try another word.", { q })}</p>
              )}
              {loading && hits.length === 0 && <p className="py-6 text-center text-[15px] text-muted">{t("Searching…")}</p>}

              {hits.length > 0 && (
                <Link href={seeAll} onClick={onClose} className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-bone-2 py-3 font-bold text-leaf hover:underline">
                  {t("See all results for “{q}”", { q })} <IconArrow className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-signal/60 px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
