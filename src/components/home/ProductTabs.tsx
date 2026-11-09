"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { IconArrow } from "../icons";
import { useT } from "../LangProvider";

type Tab = { key: string; label: string; href: string; cards: ReactNode[] };

/** One product section with tabs, instead of several near-identical grids in a row. */
export function ProductTabs({ tabs }: { tabs: Tab[] }) {
  const tr = useT();
  const shown = tabs.filter((t) => t.cards.length > 0);
  const [active, setActive] = useState(shown[0]?.key);
  const tab = shown.find((t) => t.key === active) ?? shown[0];
  if (!tab) return null;

  return (
    <section className="wrap py-12 md:py-20">
      <div className="text-center">
        <p className="title-rule text-[22px] font-semibold md:text-3xl">{tr("Shop the drop")}</p>
        <div role="tablist" aria-label={tr("Product groups")} className="mx-auto mt-5 flex w-fit flex-wrap justify-center gap-1 rounded-2xl bg-bone-2 p-1.5">
          {shown.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={t.key === tab.key}
              onClick={() => setActive(t.key)}
              className={`rounded-xl px-4 py-2.5 text-[14px] font-semibold transition-all duration-300 md:px-6 md:text-lg ${t.key === tab.key ? "bg-leaf text-white shadow-[0_4px_12px_rgb(47_101_52/0.35)]" : "text-ink/70 hover:bg-white hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link href={tab.href} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-leaf underline-offset-4 hover:underline">
          {tr("See all")} <IconArrow className="h-4 w-4" />
        </Link>
      </div>
      <div key={tab.key} role="tabpanel" className="rise mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4" style={{ animationDuration: "0.5s" }}>
        {tab.cards}
      </div>
    </section>
  );
}
