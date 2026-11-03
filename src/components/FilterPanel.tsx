"use client";

import { useEffect, useRef } from "react";

/** Filters start folded away on phones, so products come first, and always open on large screens. */
export function FilterPanel({ children, startOpen }: { children: React.ReactNode; startOpen: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current && (startOpen || window.matchMedia("(min-width: 1024px)").matches)) ref.current.open = true;
  }, [startOpen]);
  return (
    <details ref={ref} className="group border-b border-ink/15 pb-3 lg:border-0">
      <summary className="flex min-h-11 list-none items-center justify-between font-bold lg:hidden">
        Filter
        <span className="spec text-muted group-open:hidden">Show</span>
        <span className="spec hidden text-muted group-open:inline">Hide</span>
      </summary>
      <div className="mt-3 space-y-6 lg:mt-0">{children}</div>
    </details>
  );
}
