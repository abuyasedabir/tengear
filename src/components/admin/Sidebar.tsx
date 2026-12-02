"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/admin/actions";
import { Logo } from "../Logo";
import { IconClose, IconMenu } from "../icons";

const LINKS = [
  ["/admin", "Overview"],
  ["/admin/orders", "Orders"],
  ["/admin/bulk", "Bulk requests"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/options", "Colours, sizes & options"],
  ["/admin/graphics", "Design library"],
  ["/admin/customers", "Customers"],
  ["/admin/subscribers", "Subscribers"],
  ["/admin/content", "Banners & reviews"],
  ["/admin/settings", "Settings & pricing"],
];

export function Sidebar({ pending, bulkNew = 0 }: { pending: number; bulkNew?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <aside className="z-40 bg-ink text-bone lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col">
      <div className="flex h-16 items-center justify-between px-4">
        <Link href="/admin"><Logo light /></Link>
        <button className="flex h-11 w-11 items-center justify-center lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
        </button>
      </div>
      <div className={`${open ? "flex" : "hidden"} flex-1 flex-col overflow-y-auto lg:flex`}>
        <nav className="flex-1 px-2" aria-label="Admin">
          {LINKS.map(([href, label]) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[15px] font-semibold transition-colors ${active ? "bg-signal text-ink" : "text-bone/80 hover:bg-ink-2 hover:text-bone"}`}>
                {label}
                {(() => {
                  const n = href === "/admin/orders" ? pending : href === "/admin/bulk" ? bulkNew : 0;
                  return n > 0 && <span className={`min-w-5 rounded-full px-1.5 text-center text-xs ${active ? "bg-ink text-bone" : "bg-signal text-ink"}`}>{n}</span>;
                })()}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-bone/15 p-2">
          <Link href="/" className="block px-3 py-2 text-sm text-bone/70 hover:text-bone">← View website</Link>
          <form action={logout}><button className="w-full px-3 py-2 text-left text-sm text-bone/70 hover:text-bone">Sign out</button></form>
        </div>
      </div>
    </aside>
  );
}
