"use client";

import { useEffect, useRef } from "react";

/** Filters start folded away on phones, so products come first, and always open on large screens. */
export function FilterPanel({ children, startOpen, labels = ["Filter", "Show", "Hide"], count = 0 }: { children: React.ReactNode; startOpen: boolean; labels?: string[]; count?: number }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (ref.current && (startOpen || window.matchMedia("(min-width: 1024px)").matches)) ref.current.open = true;
  }, [startOpen]);
  return (
    <details ref={ref} className="group rounded-2xl bg-bone-2 px-4 py-1 lg:bg-transparent lg:p-0">
      <summary className="flex min-h-11 list-none items-center justify-between font-bold lg:hidden">
        <span className="flex items-center gap-2">{labels[0]}{count > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-leaf px-1.5 text-[13px] text-white">{count}</span>}</span>
        <span className="spec text-muted group-open:hidden">{labels[1]}</span>
        <span className="spec hidden text-muted group-open:inline">{labels[2]}</span>
      </summary>
      <div className="mb-4 mt-3 space-y-6 lg:my-0">{children}</div>
    </details>
  );
}
