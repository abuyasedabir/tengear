"use client";

import { useState } from "react";
import { IconCheck } from "./icons";

export function CopyButton({ text, label, done, className = "" }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch {
          // Clipboard blocked: the text is on screen to copy by hand.
        }
      }}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink/20 px-4 text-[14px] font-semibold transition-colors hover:border-leaf hover:bg-pale hover:text-leaf ${className}`}
    >
      {copied && <IconCheck className="h-4 w-4" />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
