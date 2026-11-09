"use client";

import { useEffect, useRef } from "react";

/** Filters start folded away on phones, so products come first, and always open on large screens. */
export function FilterPanel({ children, startOpen, labels = ["Filter", "Show", "Hide"] }: { children: React.ReactNode; startOpen: boolean; labels?: string[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current && (startOpen || window.matchMedia("(min-width: 1024px)").matches)) ref.current.open = true;
  }, [startOpen]);
  return (
    <details ref={ref} className="group border-b border-ink/15 pb-3 lg:border-0">
      <summary className="flex min-h-11 list-none items-center justify-between font-bold lg:hidden">
        {labels[0]}
        <span className="spec text-muted group-open:hidden">{labels[1]}</span>
        <span className="spec hidden text-muted group-open:inline">{labels[2]}</span>
      </summary>
      <div className="mt-3 space-y-6 lg:mt-0">{children}</div>
    </details>
  );
}
