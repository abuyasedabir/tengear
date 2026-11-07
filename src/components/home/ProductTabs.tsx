"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { IconArrow } from "../icons";

type Tab = { key: string; label: string; href: string; cards: ReactNode[] };

/** One product section with tabs, instead of several near-identical grids in a row. */
export function ProductTabs({ tabs }: { tabs: Tab[] }) {
  const shown = tabs.filter((t) => t.cards.length > 0);
  const [active, setActive] = useState(shown[0]?.key);
  const tab = shown.find((t) => t.key === active) ?? shown[0];
  if (!tab) return null;

  return (
    <section className="wrap py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1">
          <p className="spec text-muted">Shop the drop</p>
          <div role="tablist" aria-label="Product groups" className="mt-3 flex flex-wrap gap-x-6 gap-y-1 md:gap-x-10">
            {shown.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={t.key === tab.key}
                onClick={() => setActive(t.key)}
                className={`display relative pb-2 text-[clamp(1.85rem,3.6vw,3.75rem)] transition-colors ${t.key === tab.key ? "text-ink" : "text-ink/25 hover:text-ink/60"}`}
              >
                {t.label}
                <span className={`absolute inset-x-0 bottom-0 h-1 origin-left bg-signal transition-transform duration-300 ${t.key === tab.key ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            ))}
          </div>
        </div>
        <Link href={tab.href} className="mb-3 flex items-center gap-2 text-base font-semibold underline-offset-4 hover:underline">
          See all <IconArrow className="h-4 w-4" />
        </Link>
      </div>
      <div key={tab.key} role="tabpanel" className="rise mt-8 grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4" style={{ animationDuration: "0.5s" }}>
        {tab.cards}
      </div>
    </section>
  );
}
