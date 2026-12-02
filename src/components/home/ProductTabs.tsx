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
        <h2 className="title-rule section-title">{tr("Shop the drop")}</h2>
        <div role="tablist" aria-label={tr("Product groups")} className="mx-auto mt-5 flex w-fit flex-wrap justify-center gap-1 rounded-2xl bg-bone-2 p-1.5">
          {shown.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={t.key === tab.key}
              onClick={() => setActive(t.key)}
              className={`chip rounded-xl px-4 py-2.5 text-[15px] font-semibold md:px-6 md:text-[17px] ${t.key === tab.key ? "bg-leaf text-white shadow-[0_4px_12px_rgb(47_101_52/0.35)]" : "text-ink-soft hover:bg-white hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link href={tab.href} className="group mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-leaf">
          <span className="link-u">{tr("See all")}</span> <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <div key={tab.key} role="tabpanel" className="rise mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4" style={{ animationDuration: "0.5s" }}>
        {tab.cards}
      </div>
    </section>
  );
}
