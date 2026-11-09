"use client";

import Link from "next/link";
import { useState } from "react";

type Column = { title: string; links: [string, string][] };

/** Footer link columns: tidy tap-to-open sections on phones, open columns from tablets up. */
export function FooterLinks({ columns, label, headingClass }: { columns: Column[]; label: string; headingClass: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <nav aria-label={label} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] sm:grid sm:grid-cols-3 sm:gap-x-6 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
      {columns.map(({ title, links }, i) => {
        const isOpen = open === title;
        const id = `footer-links-${i}`;
        return (
          <div key={title} className="border-b border-white/10 last:border-b-0 sm:border-0">
            <h2>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : title)}
                aria-expanded={isOpen}
                aria-controls={id}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-[16.5px] font-bold text-white transition-colors active:bg-white/5 sm:pointer-events-none sm:px-0 sm:py-0"
              >
                <span className="sm:hidden">{title}</span>
                <span className={`hidden sm:inline ${headingClass}`}>{title}</span>
                <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-signal transition-transform duration-300 sm:hidden ${isOpen ? "rotate-45 bg-signal !text-ink" : ""}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-4 w-4"><path d="M12 5v14M5 12h14" /></svg>
                </span>
              </button>
            </h2>
            <div id={id} className={`grid transition-[grid-template-rows] duration-300 ease-out sm:!grid-rows-[1fr] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <ul className={`min-h-0 overflow-hidden ${isOpen ? "" : "invisible"} sm:visible sm:mt-4 sm:space-y-1 sm:overflow-visible`}>
                {links.map(([href, text]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex items-center gap-0 px-5 py-2.5 text-[15.5px] text-white/80 transition-colors hover:text-white sm:-mx-1 sm:inline-flex sm:rounded sm:px-1 sm:py-1.5 sm:text-[15px] sm:text-white/75"
                    >
                      <span aria-hidden="true" className="h-[2px] w-0 rounded-full bg-signal transition-all duration-200 group-hover:mr-2 group-hover:w-3" />
                      {text}
                    </Link>
                  </li>
                ))}
                <li aria-hidden="true" className="h-2 sm:hidden" />
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
