"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { graphicUrl, Tee } from "../Tee";
import { IconDownload, IconLayers, IconRedo, IconShapes, IconShirt, IconTrash, IconType, IconUndo, IconUpload } from "../icons";
import { Stage, TextShape } from "./Stage";
import type { ProductArt } from "@/db/schema";
import { formatTaka } from "@/lib/bd";
import { useCart, type CartItem } from "@/lib/cart";
import { FONTS, PRINT_AREA, PRINT_WIDTH_INCHES, contrastColor, type ImageLayer, type Layer, type Side, type TextLayer } from "@/lib/design";
import { priceCustom, sumLines, type PrintFees } from "@/lib/pricing";
import { canvasToBlob, prepareAndUpload, renderPreview, uploadBlob } from "@/lib/render";
import type { Option } from "@/lib/store";

type GraphicItem = { id: number; name: string; category: string; aspect: number; imageUrl: string | null; recolorable: boolean };
type Tab = "shirt" | "text" | "upload" | "graphics" | "layers";

type Props = {
  options: { styles: Option[]; colors: Option[]; sizes: Option[]; fits: Option[]; fabrics: Option[] };
  graphics: GraphicItem[];
  fees: PrintFees;
  initial: {
    color?: string;
    style?: string;
    text?: string;
    editKey?: string;
    product?: { name: string; style: string; art: ProductArt; color: string };
    /** A library design picked on the home page, placed ready on the shirt. */
    graphic?: number;
    side?: "front" | "back";
  };
};

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "shirt", label: "Shirt", icon: IconShirt },
  { key: "text", label: "Text", icon: IconType },
  { key: "upload", label: "Upload", icon: IconUpload },
  { key: "graphics", label: "Graphics", icon: IconShapes },
  { key: "layers", label: "Layers", icon: IconLayers },
];

const INK_COLORS = ["#111111", "#F7F5EF", "#FF6A1A", "#C92F1E", "#0F4A38", "#1B2A49", "#D49A2A", "#8FB6D1", "#E58FA8", "#7A4FBF"];
const DRAFT_KEY = "tg_studio_draft";
const newId = () => Math.random().toString(36).slice(2, 10);

const PLACEMENTS: Record<Side, { label: string; x: number; y: number; w: number }[]> = {
  front: [
    { label: "Centre chest", x: 300, y: 290, w: 190 },
    { label: "Left chest", x: 365, y: 195, w: 60 },
    { label: "Right chest", x: 235, y: 195, w: 60 },
    { label: "Full front", x: 300, y: 315, w: 236 },
  ],
  back: [
    { label: "Full back", x: 300, y: 300, w: 236 },
    { label: "Upper back", x: 300, y: 195, w: 180 },
    { label: "Neck label", x: 300, y: 140, w: 60 },
    { label: "Lower back", x: 300, y: 420, w: 140 },
  ],
};

type Config = { style: string; color: string; size: string; fit: string; fabric: string };

export function Studio({ options, graphics, fees, initial }: Props) {
  const router = useRouter();
  const { items, add, replace } = useCart();

  const [config, setConfig] = useState<Config>({
    style: options.styles[0]?.key ?? "classic",
    color: options.colors[0]?.key ?? "ink",
    size: options.sizes.find((s) => s.key === "M")?.key ?? options.sizes[0]?.key ?? "M",
    fit: options.fits[0]?.key ?? "regular",
    fabric: options.fabrics[0]?.key ?? "combed",
  });
  const [layers, setLayers] = useState<Layer[]>([]);
  const [past, setPast] = useState<Layer[][]>([]);
  const [future, setFuture] = useState<Layer[][]>([]);
  const lastCommitted = useRef<Layer[]>([]);
  const [side, setSide] = useState<Side>("front");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("shirt");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState<"" | "cart" | "download">("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "warn"; text: string } | null>(null);
  const [editKey, setEditKey] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const colorOption = options.colors.find((c) => c.key === config.color) ?? options.colors[0];
  const colorHex = colorOption?.value ?? "#17191A";
  const ink = contrastColor(colorHex);

  /* ---------- Starting state: edit from cart, a product, a text link, or the saved draft ---------- */
  useEffect(() => {
    let startLayers: Layer[] = [];
    let start: Partial<Config> = {};
    const editing = initial.editKey ? items.find((i) => i.key === initial.editKey) : undefined;

    if (editing) {
      startLayers = editing.layers ?? [];
      start = { style: editing.style, color: editing.color, size: editing.size, fit: editing.fit, fabric: editing.fabric };
      setQty(editing.qty);
      setEditKey(editing.key);
    } else if (initial.product) {
      const { product } = initial;
      const hex = options.colors.find((c) => c.key === (initial.color ?? product.color))?.value ?? colorHex;
      for (const s of ["front", "back"] as const) {
        const art = product.art[s];
        const g = art && graphics.find((x) => x.id === art.graphicId);
        if (art && g) {
          startLayers.push({
            id: newId(), type: "image", side: s, source: "graphic", graphicId: g.id, name: g.name, aspect: g.aspect, w: art.w, x: art.x, y: art.y, rotation: 0,
            color: contrastColor(hex), src: graphicUrl(g.id, contrastColor(hex)),
          });
        }
      }
      start = { style: product.style, color: initial.color ?? product.color };
    } else {
      try {
        const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
        if (draft) {
          startLayers = draft.layers ?? [];
          start = draft.config ?? {};
        }
      } catch {
        // A damaged or blocked draft just means starting fresh.
      }
      if (initial.color) start.color = initial.color;
      if (initial.style) start.style = initial.style;
      const picked = initial.graphic ? graphics.find((x) => x.id === initial.graphic) : undefined;
      if (picked) {
        const hex = options.colors.find((c) => c.key === (start.color ?? config.color))?.value ?? colorHex;
        const color = picked.recolorable ? contrastColor(hex) : undefined;
        const side = initial.side ?? "front";
        startLayers = [{
          id: newId(), type: "image", side, source: "graphic", graphicId: picked.id, name: picked.name, aspect: picked.aspect,
          w: side === "front" ? 200 : 220, x: 300, y: side === "front" ? 290 : 280, rotation: 0,
          color, src: picked.imageUrl ?? graphicUrl(picked.id, color ?? contrastColor(hex)),
        }];
        setSide(side);
      }
      if (initial.text) {
        const hex = options.colors.find((c) => c.key === (start.color ?? config.color))?.value ?? colorHex;
        startLayers = [...startLayers, makeText(initial.text, contrastColor(hex), "front")];
        setTab("text");
      }
    }

    const has = (list: Option[], key?: string) => list.some((o) => o.key === key);
    setConfig((c) => ({
      style: has(options.styles, start.style) ? start.style! : c.style,
      color: has(options.colors, start.color) ? start.color! : c.color,
      size: has(options.sizes, start.size) ? start.size! : c.size,
      fit: has(options.fits, start.fit) ? start.fit! : c.fit,
      fabric: has(options.fabrics, start.fabric) ? start.fabric! : c.fabric,
    }));
    setLayers(startLayers);
    lastCommitted.current = startLayers;
    if (initial.text) setSelectedId(startLayers.at(-1)?.id ?? null);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length > 0 || !initial.editKey]);

  useEffect(() => {
    if (!hydrated || editKey) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ config, layers }));
    } catch {
      // The draft is a convenience only.
    }
  }, [config, layers, hydrated, editKey]);

  /* ---------- History ---------- */
  const layersRef = useRef(layers);
  layersRef.current = layers;

  const commit = useCallback((next?: Layer[]) => {
    const value = next ?? layersRef.current;
    if (JSON.stringify(value) === JSON.stringify(lastCommitted.current)) return;
    const previous = lastCommitted.current;
    setPast((p) => [...p.slice(-40), previous]);
    setFuture([]);
    lastCommitted.current = value;
  }, []);

  const undo = useCallback(() => {
    const previous = past[past.length - 1];
    if (!previous) return;
    setPast(past.slice(0, -1));
    setFuture([lastCommitted.current, ...future]);
    lastCommitted.current = previous;
    setLayers(previous);
    setSelectedId(null);
  }, [past, future]);

  const redo = useCallback(() => {
    const [next, ...rest] = future;
    if (!next) return;
    setPast([...past, lastCommitted.current]);
    setFuture(rest);
    lastCommitted.current = next;
    setLayers(next);
  }, [past, future]);

  const changeLayer = useCallback((id: string, patch: Partial<Layer>) => {
    setLayers((current) => current.map((l) => (l.id === id ? ({ ...l, ...patch } as Layer) : l)));
  }, []);

  /** For form controls: applies now, and groups rapid changes into one undo step. */
  const commitTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const editLayer = useCallback((id: string, patch: Partial<Layer>) => {
    changeLayer(id, patch);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => commit(), 500);
  }, [changeLayer, commit]);

  function addLayer(layer: Layer) {
    const next = [...layers, layer];
    setLayers(next);
    commit(next);
    setSelectedId(layer.id);
  }

  const removeLayer = useCallback((id: string) => {
    const next = layersRef.current.filter((l) => l.id !== id);
    setLayers(next);
    commit(next);
    setSelectedId(null);
  }, [commit]);

  function moveLayer(id: string, delta: number) {
    const i = layers.findIndex((l) => l.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= layers.length) return;
    const next = [...layers];
    [next[i], next[j]] = [next[j], next[i]];
    setLayers(next);
    commit(next);
  }

  function duplicateLayer(layer: Layer) {
    addLayer({ ...layer, id: newId(), x: Math.min(layer.x + 14, PRINT_AREA[layer.side].x + PRINT_AREA[layer.side].w), y: layer.y + 14 });
  }

  const selected = layers.find((l) => l.id === selectedId) ?? null;

  /* ---------- Keyboard ---------- */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (!selectedId) return;
      const layer = layers.find((l) => l.id === selectedId);
      if (!layer) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        removeLayer(selectedId);
      } else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        editLayer(selectedId, { x: layer.x + dx, y: layer.y + dy });
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, layers, undo, redo, removeLayer, editLayer]);

  /* ---------- Adding things ---------- */
  function makeText(text: string, color: string, onSide: Side): TextLayer {
    return { id: newId(), type: "text", side: onSide, text, font: "anton", color, size: 44, spacing: 0, italic: false, x: 300, y: onSide === "front" ? 270 : 240, rotation: 0 };
  }

  function addGraphic(g: GraphicItem) {
    const place = PLACEMENTS[side][0];
    const color = g.recolorable ? ink : undefined;
    addLayer({
      id: newId(), type: "image", side, source: "graphic", graphicId: g.id, name: g.name, aspect: g.aspect, w: 170, x: place.x, y: place.y, rotation: 0,
      color, src: g.imageUrl ?? graphicUrl(g.id, ink),
    });
  }

  async function onUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const { url, width, height } = await prepareAndUpload(file);
      const aspect = height / width;
      const place = PLACEMENTS[side][0];
      const w = Math.min(170, 300 / aspect);
      addLayer({ id: newId(), type: "image", side, source: "upload", src: url, name: file.name.slice(0, 100), aspect, w, x: place.x, y: place.y, rotation: 0 });
      // Sharpness at the default print width of about 8.5 inches.
      const dpi = width / ((w / PRINT_AREA[side].w) * PRINT_WIDTH_INCHES);
      if (dpi < 120) setMessage({ tone: "warn", text: `This image is ${width} × ${height} pixels and may print a little soft at this size. A larger original will look sharper.` });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Upload failed. Please try again." });
    } finally {
      setUploading(false);
    }
  }

  function setShirtColor(key: string) {
    const nextHex = options.colors.find((c) => c.key === key)?.value ?? colorHex;
    const oldInk = contrastColor(colorHex);
    const newInk = contrastColor(nextHex);
    setConfig((c) => ({ ...c, color: key }));
    // Keep auto-coloured art visible when switching between dark and light shirts.
    if (oldInk !== newInk) {
      const next = layers.map((l): Layer => {
        if (l.type === "text" && l.color === oldInk) return { ...l, color: newInk };
        if (l.type === "image" && l.source === "graphic" && l.color === oldInk && l.graphicId) return { ...l, color: newInk, src: graphicUrl(l.graphicId, newInk) };
        return l;
      });
      setLayers(next);
      commit(next);
    }
  }

  /* ---------- Price ---------- */
  const find = (list: Option[], key: string) => list.find((o) => o.key === key);
  const breakdown = useMemo(
    () => priceCustom({
      fees,
      style: find(options.styles, config.style),
      fabric: find(options.fabrics, config.fabric),
      fit: find(options.fits, config.fit),
      size: find(options.sizes, config.size),
      layers,
    }),
    [fees, options, config, layers],
  );
  const unitPrice = sumLines(breakdown);

  /* ---------- Finish ---------- */
  async function addToCart() {
    setMessage(null);
    if (layers.length === 0) {
      setMessage({ tone: "error", text: "Your shirt is still blank. Add some text, a graphic or your own image first." });
      setTab("text");
      return;
    }
    setBusy("cart");
    setSelectedId(null);
    try {
      const makePreview = async (s: Side) => {
        const canvas = await renderPreview({ style: config.style, side: s, color: colorHex, layers });
        return uploadBlob(await canvasToBlob(canvas, "image/webp", 0.9), "preview", `preview-${s}.webp`);
      };
      const previewFront = await makePreview("front");
      const previewBack = layers.some((l) => l.side === "back") ? await makePreview("back") : undefined;
      const style = find(options.styles, config.style);
      const item: CartItem = {
        key: editKey ?? `c${newId()}`,
        kind: "custom",
        qty,
        name: `Custom ${style?.label ?? "T-Shirt"}`,
        style: config.style,
        color: config.color,
        colorLabel: colorOption.label,
        colorHex,
        size: config.size,
        fit: config.fit,
        fabric: config.fabric,
        unitPrice,
        layers,
        previewFront,
        previewBack,
      };
      if (editKey) {
        replace(editKey, item);
        router.push("/cart");
      } else {
        add(item);
      }
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "We couldn't save your design. Please try again." });
    } finally {
      setBusy("");
    }
  }

  async function download() {
    setBusy("download");
    try {
      const canvas = await renderPreview({ style: config.style, side, color: colorHex, layers, scale: 2 });
      const blob = await canvasToBlob(canvas);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `ten-gear-design-${side}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      setMessage({ tone: "error", text: "We couldn't create the image. Please try again." });
    } finally {
      setBusy("");
    }
  }

  const otherSide: Side = side === "front" ? "back" : "front";
  const otherLayers = layers.filter((l) => l.side === otherSide);

  return (
    <div className="bg-bone-2">
      <div className="mx-auto grid max-w-[1800px] lg:h-[calc(100svh-96px)] lg:min-h-[640px] lg:grid-cols-[76px_330px_1fr_320px]">
        {/* Tabs */}
        <nav aria-label="Studio tools" className="no-scrollbar order-2 flex overflow-x-auto bg-ink text-bone lg:order-none lg:flex-col">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} aria-current={tab === key} className={`flex min-h-16 min-w-[20%] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors lg:min-h-20 lg:flex-none ${tab === key ? "bg-signal text-ink" : "hover:bg-ink-2"}`}>
              <Icon className="h-5 w-5" /> {label}
              {key === "layers" && layers.length > 0 && <span className="sr-only">({layers.length})</span>}
            </button>
          ))}
        </nav>

        {/* Tool panel */}
        <section aria-label={tab} className="order-3 overflow-y-auto bg-bone p-4 lg:order-none lg:border-r lg:border-ink/10">
          {tab === "shirt" && <ShirtPanel options={options} config={config} setConfig={setConfig} setShirtColor={setShirtColor} />}
          {tab === "text" && (
            <TextPanel
              selected={selected?.type === "text" ? selected : null}
              onAdd={(text) => addLayer(makeText(text, ink, side))}
              onEdit={editLayer}
              placements={PLACEMENTS[side]}
            />
          )}
          {tab === "upload" && (
            <UploadPanel
              uploading={uploading}
              onUpload={onUpload}
              selected={selected?.type === "image" ? selected : null}
              onEdit={editLayer}
              placements={PLACEMENTS[side]}
              fee={fees.uploadFee}
            />
          )}
          {tab === "graphics" && (
            <GraphicsPanel
              graphics={graphics}
              onPick={addGraphic}
              selected={selected?.type === "image" ? selected : null}
              onEdit={editLayer}
              placements={PLACEMENTS[side]}
            />
          )}
          {tab === "layers" && (
            <LayersPanel
              layers={layers}
              selectedId={selectedId}
              onSelect={(l) => {
                setSide(l.side);
                setSelectedId(l.id);
              }}
              onRemove={removeLayer}
              onMove={moveLayer}
              onDuplicate={duplicateLayer}
              onEdit={editLayer}
            />
          )}
        </section>

        {/* Stage */}
        <section aria-label="Live preview" className="relative order-1 flex h-[58svh] min-h-[380px] flex-col lg:order-none lg:h-auto">
          <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between">
            <div className="flex gap-1">
              <button onClick={undo} disabled={past.length === 0} aria-label="Undo" title="Undo" className="flex h-10 w-10 items-center justify-center bg-bone disabled:opacity-40"><IconUndo className="h-5 w-5" /></button>
              <button onClick={redo} disabled={future.length === 0} aria-label="Redo" title="Redo" className="flex h-10 w-10 items-center justify-center bg-bone disabled:opacity-40"><IconRedo className="h-5 w-5" /></button>
            </div>
            <div className="flex gap-1">
              {selected && (
                <button onClick={() => removeLayer(selected.id)} className="flex h-10 items-center gap-1.5 bg-bone px-3 text-sm font-semibold text-signal-2"><IconTrash className="h-4 w-4" /> Remove</button>
              )}
              <button onClick={download} disabled={busy !== ""} aria-label="Download a preview image" title="Download a preview image" className="flex h-10 w-10 items-center justify-center bg-bone disabled:opacity-40"><IconDownload className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="min-h-0 flex-1 p-3 pt-14">
            <Stage
              style={config.style}
              side={side}
              color={colorHex}
              layers={layers}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={changeLayer}
              onCommit={() => commit()}
            />
          </div>

          <div className="absolute bottom-3 left-3 z-10 flex items-end gap-2">
            <button onClick={() => { setSide(otherSide); setSelectedId(null); }} aria-label={`Show the ${otherSide}`} className="group w-20 bg-bone p-1 transition-transform hover:-translate-y-0.5">
              <Tee style={config.style} side={otherSide} color={colorHex} shadow={false} className="h-auto w-full">
                {otherLayers.length > 0 && (
                  <g>
                    {otherLayers.map((l) => (
                      <g key={l.id} transform={`translate(${l.x} ${l.y}) rotate(${l.rotation})`}>
                        {l.type === "text" ? <TextShape layer={l} /> : <image href={l.src} x={-l.w / 2} y={-(l.w * l.aspect) / 2} width={l.w} height={l.w * l.aspect} preserveAspectRatio="none" />}
                      </g>
                    ))}
                  </g>
                )}
              </Tee>
              <span className="spec block text-center">{otherSide}</span>
            </button>
          </div>
          <p className="spec absolute bottom-4 right-3 z-10 rounded-sm bg-bone px-2 py-1">{side}</p>
        </section>

        {/* Summary */}
        <aside aria-label="Your shirt" className="order-4 overflow-y-auto bg-bone p-4 lg:border-l lg:border-ink/10">
          <p className="spec text-muted">Your shirt</p>
          <h1 className="display mt-1 text-3xl md:text-4xl">{editKey ? "Editing design" : initial.product ? `Your ${initial.product.name}` : "Design studio"}</h1>

          {message && (
            <p role="alert" className={`mt-3 p-3 text-sm font-medium ${message.tone === "error" ? "bg-signal/10 text-signal-2" : "bg-[#d49a2a]/20"}`}>{message.text}</p>
          )}

          <dl className="mt-4 space-y-1.5 border-t border-ink/15 pt-3 text-sm" aria-live="polite">
            {breakdown.map((line) => (
              <div key={line.label} className="flex justify-between gap-3">
                <dt className="text-ink/75">{line.label}</dt>
                <dd className="shrink-0">{line.amount < 0 ? "−" : ""}{formatTaka(Math.abs(line.amount))}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-ink/15 pt-2 text-lg font-bold">
              <dt>Per shirt</dt><dd data-testid="unit-price">{formatTaka(unitPrice)}</dd>
            </div>
          </dl>

          <div className="mt-4">
            <p className="field-label">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {options.sizes.map((s) => (
                <button key={s.key} onClick={() => setConfig((c) => ({ ...c, size: s.key }))} aria-pressed={config.size === s.key} className={`h-10 min-w-11 border px-2 text-sm font-semibold transition-colors ${config.size === s.key ? "border-ink bg-ink text-bone" : "border-ink/25 hover:border-ink"}`}>{s.label}</button>
              ))}
            </div>
            <Link href="/size-guide" target="_blank" className="mt-1.5 inline-block text-xs underline underline-offset-2">Size guide</Link>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Quantity</p>
            <div className="flex h-10 items-center border border-ink/25">
              <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-10">−</button>
              <input aria-label="Quantity" inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(200, Number(e.target.value.replace(/\D/g, "")) || 1)))} className="h-full w-10 bg-transparent text-center font-semibold outline-none" />
              <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(200, q + 1))} className="h-full w-10">+</button>
            </div>
          </div>

          <button onClick={addToCart} disabled={busy !== "" || uploading} className="btn btn-signal mt-4 w-full">
            {busy === "cart" ? "Saving your design…" : editKey ? `Update cart · ${formatTaka(unitPrice * qty)}` : `Add to cart · ${formatTaka(unitPrice * qty)}`}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-muted">Your design saves automatically on this device. Drag anything on the shirt to move it, and pull the corners to resize.</p>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Panels ---------- */

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="display mb-4 text-3xl">{children}</h2>;
}

function ShirtPanel({ options, config, setConfig, setShirtColor }: {
  options: Props["options"];
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  setShirtColor: (key: string) => void;
}) {
  const colorLabel = options.colors.find((c) => c.key === config.color)?.label;
  return (
    <>
      <PanelTitle>Choose your shirt</PanelTitle>
      <Group title="Style">
        <div className="grid grid-cols-3 gap-1.5">
          {options.styles.map((s) => (
            <button key={s.key} onClick={() => setConfig((c) => ({ ...c, style: s.key }))} aria-pressed={config.style === s.key} className={`border p-1.5 text-xs font-semibold transition-colors ${config.style === s.key ? "border-ink bg-white" : "border-transparent bg-bone-2 hover:border-ink/40"}`}>
              <Tee style={s.key} color="#F1EEE6" shadow={false} className="h-auto w-full" title={s.label} />
              <span className="mt-1 block leading-tight">{s.label}</span>
              {s.priceDelta > 0 && <span className="block font-normal text-muted">+৳{s.priceDelta}</span>}
            </button>
          ))}
        </div>
      </Group>
      <Group title={`Colour: ${colorLabel ?? ""}`}>
        <div className="flex flex-wrap gap-0.5">
          {options.colors.map((c) => (
            <button key={c.key} onClick={() => setShirtColor(c.key)} aria-label={c.label} title={c.label} aria-pressed={config.color === c.key} className="flex h-11 w-11 items-center justify-center">
              <span className={`block h-8 w-8 rounded-full border border-ink/25 transition-transform hover:scale-110 ${config.color === c.key ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c.value }} />
            </button>
          ))}
        </div>
      </Group>
      <Group title="Fit">
        <Choice list={options.fits} value={config.fit} onPick={(fit) => setConfig((c) => ({ ...c, fit }))} />
      </Group>
      <Group title="Fabric">
        <Choice list={options.fabrics} value={config.fabric} onPick={(fabric) => setConfig((c) => ({ ...c, fabric }))} />
      </Group>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mb-5"><h3 className="field-label">{title}</h3>{children}</div>;
}

function Choice({ list, value, onPick }: { list: Option[]; value: string; onPick: (key: string) => void }) {
  return (
    <div className="space-y-1.5">
      {list.map((o) => (
        <button key={o.key} onClick={() => onPick(o.key)} aria-pressed={value === o.key} className={`flex w-full items-start justify-between gap-3 border p-2.5 text-left text-sm transition-colors ${value === o.key ? "border-ink bg-white" : "border-bone-3 hover:border-ink/40"}`}>
          <span><b className="block">{o.label}</b><span className="text-xs text-muted">{o.value}</span></span>
          {o.priceDelta !== 0 && <span className="shrink-0 text-xs font-semibold">+৳{o.priceDelta}</span>}
        </button>
      ))}
    </div>
  );
}

function ColorRow({ value, onChange, label = "Colour" }: { value: string; onChange: (c: string) => void; label?: string }) {
  return (
    <Group title={label}>
      <div className="flex flex-wrap items-center gap-0.5">
        {INK_COLORS.map((c) => (
          <button key={c} onClick={() => onChange(c)} aria-label={`Colour ${c}`} aria-pressed={value.toLowerCase() === c.toLowerCase()} className="flex h-10 w-10 items-center justify-center">
            <span className={`block h-7 w-7 rounded-full border border-ink/25 ${value.toLowerCase() === c.toLowerCase() ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c }} />
          </button>
        ))}
        <label className="ml-1 flex h-9 cursor-pointer items-center gap-1.5 border border-ink/25 px-2 text-xs font-semibold">
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" /> Custom
        </label>
      </div>
    </Group>
  );
}

function Slider({ label, value, min, max, onChange, unit = "" }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="mb-3 block text-sm">
      <span className="mb-1 flex justify-between font-semibold">{label}<span className="font-normal text-muted">{value}{unit}</span></span>
      <input type="range" value={value} min={min} max={max} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full accent-[#FF6A1A]" />
    </label>
  );
}

function PlacementRow({ placements, layer, onEdit }: { placements: { label: string; x: number; y: number; w: number }[]; layer: Layer; onEdit: (id: string, patch: Partial<Layer>) => void }) {
  return (
    <Group title="Quick position">
      <div className="grid grid-cols-2 gap-1.5">
        {placements.map((p) => (
          <button
            key={p.label}
            onClick={() => onEdit(layer.id, layer.type === "text"
              ? { x: p.x, y: p.y, rotation: 0, size: p.w < 100 ? 16 : layer.size }
              : { x: p.x, y: p.y, rotation: 0, w: p.w })}
            className="border border-bone-3 p-2 text-xs font-semibold transition-colors hover:border-ink"
          >{p.label}</button>
        ))}
      </div>
    </Group>
  );
}

function TextPanel({ selected, onAdd, onEdit, placements }: {
  selected: TextLayer | null;
  onAdd: (text: string) => void;
  onEdit: (id: string, patch: Partial<Layer>) => void;
  placements: { label: string; x: number; y: number; w: number }[];
}) {
  const [draft, setDraft] = useState("");
  return (
    <>
      <PanelTitle>Add your words</PanelTitle>
      {!selected ? (
        <form onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) {
            onAdd(draft.trim());
            setDraft("");
          }
        }}>
          <label htmlFor="new-text" className="field-label">What should it say? English or বাংলা</label>
          <textarea id="new-text" rows={2} maxLength={160} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type here" className="field" />
          <button disabled={!draft.trim()} className="btn btn-ink mt-2 w-full">Add to shirt</button>
          <p className="mt-3 text-sm text-muted">Already added some text? Tap it on the shirt to edit it.</p>
        </form>
      ) : (
        <>
          <Group title="Your text">
            <textarea rows={2} maxLength={160} value={selected.text} onChange={(e) => onEdit(selected.id, { text: e.target.value || " " })} aria-label="Edit text" className="field" />
          </Group>
          <Group title="Font">
            <div className="grid grid-cols-2 gap-1.5">
              {FONTS.map((f) => (
                <button key={f.key} onClick={() => onEdit(selected.id, { font: f.key })} aria-pressed={selected.font === f.key} style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight }} className={`truncate border px-2 py-2 text-base transition-colors ${selected.font === f.key ? "border-ink bg-white" : "border-bone-3 hover:border-ink/40"}`}>{f.label}</button>
              ))}
            </div>
          </Group>
          <ColorRow value={selected.color} onChange={(color) => onEdit(selected.id, { color })} />
          <Slider label="Size" value={selected.size} min={8} max={220} onChange={(size) => onEdit(selected.id, { size })} />
          <Slider label="Letter spacing" value={selected.spacing} min={-3} max={30} onChange={(spacing) => onEdit(selected.id, { spacing })} />
          <Slider label="Rotation" value={selected.rotation} min={-180} max={180} unit="°" onChange={(rotation) => onEdit(selected.id, { rotation })} />
          <label className="mb-4 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={selected.italic} onChange={(e) => onEdit(selected.id, { italic: e.target.checked })} className="h-4 w-4 accent-[#FF6A1A]" /> Italic</label>
          <PlacementRow placements={placements} layer={selected} onEdit={onEdit} />
          <AddAnother onAdd={onAdd} />
        </>
      )}
    </>
  );
}

function AddAnother({ onAdd }: { onAdd: (text: string) => void }) {
  return <button onClick={() => onAdd("New text")} className="btn btn-line w-full">Add another text</button>;
}

function ImageControls({ selected, onEdit, placements }: { selected: ImageLayer; onEdit: (id: string, patch: Partial<Layer>) => void; placements: { label: string; x: number; y: number; w: number }[] }) {
  return (
    <div className="mt-5 border-t border-ink/15 pt-4">
      <h3 className="mb-3 truncate text-sm font-bold">Editing: {selected.name}</h3>
      {selected.source === "graphic" && selected.graphicId && selected.color && (
        <ColorRow value={selected.color} onChange={(color) => onEdit(selected.id, { color, src: graphicUrl(selected.graphicId!, color) })} />
      )}
      <Slider label="Size" value={Math.round(selected.w)} min={16} max={360} onChange={(w) => onEdit(selected.id, { w })} />
      <Slider label="Rotation" value={selected.rotation} min={-180} max={180} unit="°" onChange={(rotation) => onEdit(selected.id, { rotation })} />
      <PlacementRow placements={placements} layer={selected} onEdit={onEdit} />
    </div>
  );
}

function UploadPanel({ uploading, onUpload, selected, onEdit, placements, fee }: {
  uploading: boolean;
  onUpload: (files: FileList | null) => void;
  selected: ImageLayer | null;
  onEdit: (id: string, patch: Partial<Layer>) => void;
  placements: { label: string; x: number; y: number; w: number }[];
  fee: number;
}) {
  const [over, setOver] = useState(false);
  return (
    <>
      <PanelTitle>Upload your art</PanelTitle>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); onUpload(e.dataTransfer.files); }}
        className={`flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed p-5 text-center transition-colors ${over ? "border-signal bg-signal/5" : "border-ink/25 hover:border-ink"}`}
      >
        <IconUpload className="h-7 w-7" />
        <span className="font-bold">{uploading ? "Uploading…" : "Choose an image"}</span>
        <span className="text-sm text-muted">or drag it here. PNG, JPG or WebP.</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} className="sr-only" onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }} />
      </label>
      <ul className="mt-3 space-y-1 text-sm text-muted">
        <li>A PNG with a transparent background looks best.</li>
        <li>Adds ৳{fee} per image for print setup.</li>
        <li>Only upload art you have the right to use.</li>
      </ul>
      {selected && <ImageControls selected={selected} onEdit={onEdit} placements={placements} />}
    </>
  );
}

function GraphicsPanel({ graphics, onPick, selected, onEdit, placements }: {
  graphics: GraphicItem[];
  onPick: (g: GraphicItem) => void;
  selected: ImageLayer | null;
  onEdit: (id: string, patch: Partial<Layer>) => void;
  placements: { label: string; x: number; y: number; w: number }[];
}) {
  const categories = useMemo(() => ["All", ...new Set(graphics.map((g) => g.category))], [graphics]);
  const [category, setCategory] = useState("All");
  const shown = category === "All" ? graphics : graphics.filter((g) => g.category === category);
  return (
    <>
      <PanelTitle>Design library</PanelTitle>
      {selected?.source === "graphic" && <div className="-mt-5 mb-4"><ImageControls selected={selected} onEdit={onEdit} placements={placements} /></div>}
      <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)} aria-pressed={c === category} className={`shrink-0 border px-3 py-1.5 text-xs font-semibold transition-colors ${c === category ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink"}`}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {shown.map((g) => (
          <button key={g.id} onClick={() => onPick(g)} title={g.name} aria-label={`Add ${g.name}`} className="group flex aspect-square items-center justify-center bg-bone-2 p-2 transition-colors hover:bg-bone-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.imageUrl ?? graphicUrl(g.id, "#111111")} alt="" loading="lazy" className="max-h-full max-w-full transition-transform group-hover:scale-105" />
          </button>
        ))}
      </div>
    </>
  );
}

function LayersPanel({ layers, selectedId, onSelect, onRemove, onMove, onDuplicate, onEdit }: {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (l: Layer) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, delta: number) => void;
  onDuplicate: (l: Layer) => void;
  onEdit: (id: string, patch: Partial<Layer>) => void;
}) {
  if (layers.length === 0) {
    return (
      <>
        <PanelTitle>Layers</PanelTitle>
        <p className="text-sm text-muted">Everything you add to the shirt shows up here, so you can reorder, copy or remove it.</p>
      </>
    );
  }
  return (
    <>
      <PanelTitle>Layers</PanelTitle>
      <ul className="space-y-1.5">
        {[...layers].reverse().map((l) => (
          <li key={l.id} className={`border p-2 ${l.id === selectedId ? "border-ink bg-white" : "border-bone-3"}`}>
            <button onClick={() => onSelect(l)} className="flex w-full items-center gap-2 text-left">
              <span className="spec w-11 shrink-0 text-muted">{l.side}</span>
              <span className="truncate text-sm font-semibold">{l.type === "text" ? l.text : l.name}</span>
            </button>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold">
              <button onClick={() => onMove(l.id, 1)} className="h-8 border border-bone-3 px-2 hover:border-ink">Forward</button>
              <button onClick={() => onMove(l.id, -1)} className="h-8 border border-bone-3 px-2 hover:border-ink">Back</button>
              <button onClick={() => onDuplicate(l)} className="h-8 border border-bone-3 px-2 hover:border-ink">Copy</button>
              <button onClick={() => onEdit(l.id, { side: l.side === "front" ? "back" : "front" })} className="h-8 border border-bone-3 px-2 hover:border-ink" title="Move to the other side">Flip</button>
              <button onClick={() => onRemove(l.id)} aria-label="Remove" className="ml-auto flex h-8 w-8 items-center justify-center text-signal-2"><IconTrash className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
