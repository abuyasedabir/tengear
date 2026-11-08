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
    <section className="wrap py-12 md:py-20">
      <div className="text-center">
        <p className="mx-auto w-fit min-w-[60%] border-b border-ink/40 px-4 pb-1 text-[22px] md:text-3xl">Shop the drop</p>
        <div role="tablist" aria-label="Product groups" className="mt-5 flex flex-wrap justify-center gap-2">
          {shown.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={t.key === tab.key}
              onClick={() => setActive(t.key)}
              className={`rounded-lg px-5 py-2.5 text-[15px] font-semibold transition-colors md:text-lg ${t.key === tab.key ? "bg-[#6aa25f] text-white shadow-[0_3px_6px_rgba(0,0,0,0.25)]" : "bg-signal hover:bg-signal-hover"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link href={tab.href} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-leaf underline-offset-4 hover:underline">
          See all <IconArrow className="h-4 w-4" />
        </Link>
      </div>
      <div key={tab.key} role="tabpanel" className="rise mt-8 grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4" style={{ animationDuration: "0.5s" }}>
        {tab.cards}
      </div>
    </section>
  );
}
