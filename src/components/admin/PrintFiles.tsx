"use client";

import { useState } from "react";
import type { Layer, Side } from "@/lib/design";
import { canvasToBlob, renderPrintFile } from "@/lib/render";

/** Production downloads: the design alone on a transparent background, plus the customer's original uploads. */
export function PrintFiles({ layers, orderNumber, itemId }: { layers: Layer[]; orderNumber: string; itemId: number }) {
  const [busy, setBusy] = useState<Side | null>(null);
  const [error, setError] = useState("");
  const sides = (["front", "back"] as const).filter((side) => layers.some((l) => l.side === side));
  const uploads = layers.flatMap((l) => (l.type === "image" && l.source === "upload" ? [l] : []));
  const texts = layers.flatMap((l) => (l.type === "text" ? [l] : []));

  async function download(side: Side) {
    setBusy(side);
    setError("");
    try {
      const blob = await canvasToBlob(await renderPrintFile(side, layers));
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${orderNumber}-item${itemId}-${side}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      setError("We couldn't create the file. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-3 bg-bone p-3 text-sm">
      <p className="font-semibold">Print files</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {sides.map((side) => (
          <button key={side} type="button" disabled={busy !== null} onClick={() => download(side)} className="btn btn-line !min-h-9 !px-3 !py-1 text-sm capitalize">
            {busy === side ? "Creating…" : `Download ${side} (PNG)`}
          </button>
        ))}
        {uploads.map((l, i) => (
          <a key={l.id} href={l.src} target="_blank" rel="noopener" download className="btn btn-line !min-h-9 !px-3 !py-1 text-sm">Customer's image {uploads.length > 1 ? i + 1 : ""}</a>
        ))}
      </div>
      {texts.length > 0 && <p className="mt-2 text-xs text-muted">Text on this shirt: {texts.map((t) => `“${t.text}”`).join(", ")}</p>}
      {error && <p role="alert" className="mt-2 font-semibold text-signal-2">{error}</p>}
    </div>
  );
}
