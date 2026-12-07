"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { graphicUrl, Tee } from "../Tee";
import { IconCheck, IconDownload, IconFlip, IconLayers, IconRedo, IconSearch, IconShapes, IconShirt, IconSparkle, IconTrash, IconType, IconUndo, IconUpload, IconZoom } from "../icons";
import { LayerBody, TextShape as TextPreview } from "./LayerShape";
import { TEMPLATES, buildTemplate, type Template } from "./templates";
import { Stage } from "./Stage";
import type { ProductArt } from "@/db/schema";
import { formatTaka } from "@/lib/bd";
import { useCart, type CartItem } from "@/lib/cart";
import { FONTS, PRINT_AREA, PRINT_WIDTH_INCHES, contrastColor, type ImageLayer, type Layer, type PrintEffect, type Side, type TextLayer } from "@/lib/design";
import { EFFECTS } from "@/lib/effects";
import { priceCustom, sumLines, type PrintFees } from "@/lib/pricing";
import { canvasToBlob, prepareAndUpload, renderPreview, uploadBlob } from "@/lib/render";
import type { Option } from "@/lib/store";
import { useT } from "../LangProvider";
import { translateLine } from "@/lib/i18n";

type GraphicItem = { id: number; name: string; category: string; aspect: number; imageUrl: string | null; recolorable: boolean };
type Tab = "shirt" | "ideas" | "text" | "upload" | "graphics" | "layers";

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
  { key: "ideas", label: "Ideas", icon: IconSparkle },
  { key: "text", label: "Text", icon: IconType },
  { key: "graphics", label: "Graphics", icon: IconShapes },
  { key: "upload", label: "Upload", icon: IconUpload },
  { key: "layers", label: "Layers", icon: IconLayers },
];

const INK_COLORS = ["#111111", "#F7F5EF", "#C92F1E", "#FF6A1A", "#D49A2A", "#F2C94C", "#2F6534", "#5BC8F5", "#1B2A49", "#E58FA8", "#7A4FBF", "#8A8F94"];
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
  const tr = useT();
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
  const [message, setMessage] = useState<{ tone: "error" | "warn" | "info"; text: string } | null>(null);
  const [zoom, setZoom] = useState(false);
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

  /** Picking something on the shirt opens the panel that edits it. */
  function selectOnShirt(id: string | null) {
    setSelectedId(id);
    const layer = layers.find((l) => l.id === id);
    if (layer) setTab(layer.type === "text" ? "text" : layer.source === "graphic" ? "graphics" : "upload");
  }

  function startAgain() {
    setLayers([]);
    commit([]);
    setSelectedId(null);
    setMessage({ tone: "info", text: "Shirt cleared. Press Undo to bring your design back." });
  }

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

  function applyTemplate(tpl: Template) {
    const byName = new Map(graphics.map((g) => [g.name, g]));
    const next = buildTemplate(tpl, { ink, g: (name) => byName.get(name), graphicSrc: (g, color) => graphicUrl(g.id, color) }, newId);
    setLayers(next);
    commit(next);
    setSelectedId(null);
    setSide(next.some((l) => l.side === "front") ? "front" : "back");
    setMessage({ tone: "info", text: tr("{name} added. Tap any word on the shirt to change it, or press Undo to go back.", { name: tr(tpl.name) }) });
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
      if (dpi < 120) setMessage({ tone: "warn", text: tr("This image is {w} × {h} pixels and may print a little soft at this size. A larger original will look sharper.", { w: width, h: height }) });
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
      <div className="mx-auto grid max-w-[1800px] grid-cols-1 lg:h-[calc(100svh-96px)] lg:min-h-[640px] lg:grid-cols-[76px_330px_1fr_320px]">
        {/* Tabs */}
        <nav aria-label={tr("Studio tools")} className="no-scrollbar sticky top-[calc(76px+max(44svh,260px))] z-20 order-2 flex overflow-x-auto bg-ink text-bone lg:static lg:order-none lg:flex-col">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)} aria-current={tab === key} className={`flex min-h-16 min-w-[16.66%] flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold transition-colors lg:min-h-20 lg:flex-none ${tab === key ? "bg-signal text-ink" : "hover:bg-ink-2"}`}>
              <Icon className="h-5 w-5" /> {tr(label)}
              {key === "layers" && layers.length > 0 && <span className="sr-only">({layers.length})</span>}
            </button>
          ))}
        </nav>

        {/* Tool panel */}
        <section aria-label={tr(TABS.find((x) => x.key === tab)!.label)} className="order-3 min-h-[40svh] bg-bone p-4 lg:min-h-0 lg:overflow-y-auto lg:order-none lg:border-r lg:border-ink/10">
          {tab === "shirt" && <ShirtPanel options={options} config={config} setConfig={setConfig} setShirtColor={setShirtColor} />}
          {tab === "ideas" && (
            <IdeasPanel
              graphics={graphics}
              style={config.style}
              colorHex={colorHex}
              ink={ink}
              hasDesign={layers.length > 0}
              onPick={applyTemplate}
            />
          )}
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
              colorHex={colorHex}
              ink={ink}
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
        <section aria-label={tr("Live preview")} className="sticky top-[76px] z-20 order-1 flex h-[44svh] min-h-[260px] flex-col overflow-hidden bg-[radial-gradient(62%_56%_at_50%_44%,#ffffff_0%,#f1f6ef_52%,#dde8d9_100%)] lg:relative lg:top-0 lg:order-none lg:h-auto">
          <div className="absolute inset-x-3 top-3 z-10 flex items-start justify-between">
            <div className="flex gap-1">
              <button onClick={undo} disabled={past.length === 0} aria-label={tr("Undo")} title={tr("Undo")} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-40"><IconUndo className="h-5 w-5" /></button>
              <button onClick={redo} disabled={future.length === 0} aria-label={tr("Redo")} title={tr("Redo")} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-40"><IconRedo className="h-5 w-5" /></button>
            </div>
            <div className="flex gap-1">
              {!selected && layers.length > 0 && (
                <button onClick={startAgain} className="flex h-10 items-center rounded-lg bg-white/90 px-3 text-sm font-semibold shadow-sm transition-colors hover:bg-white">{tr("Start again")}</button>
              )}
              {selected && (
                <button onClick={() => removeLayer(selected.id)} className="flex h-10 items-center gap-1.5 rounded-lg bg-white/90 px-3 text-sm font-semibold text-[#c0392b] shadow-sm"><IconTrash className="h-4 w-4" /> {tr("Remove")}</button>
              )}
              <button onClick={() => setZoom((z) => !z)} aria-pressed={zoom} aria-label={zoom ? tr("Zoom out") : tr("Zoom in on the print")} title={zoom ? tr("Zoom out") : tr("Zoom in")} className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-sm transition-colors ${zoom ? "bg-leaf text-white" : "bg-white/90 hover:bg-white"}`}><IconZoom className="h-5 w-5" /></button>
              <button onClick={download} disabled={busy !== ""} aria-label={tr("Download a preview image")} title={tr("Download a preview image")} className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur transition-colors hover:bg-white disabled:opacity-40"><IconDownload className="h-5 w-5" /></button>
            </div>
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute bottom-[7%] left-1/2 h-8 w-[46%] -translate-x-1/2 rounded-[50%] bg-black/15 blur-xl" />
          <div className="min-h-0 flex-1 p-3 pt-14 transition-transform duration-500 ease-[var(--ease-out-soft)]" style={{ transform: zoom ? "scale(1.65)" : undefined, transformOrigin: side === "front" ? "50% 52%" : "50% 50%" }}>
            <Stage
              style={config.style}
              side={side}
              color={colorHex}
              layers={layers}
              selectedId={selectedId}
              onSelect={selectOnShirt}
              onChange={changeLayer}
              onCommit={() => commit()}
            />
          </div>

          <div className="absolute bottom-3 left-3 z-10 flex items-end gap-2 max-lg:bottom-2 max-lg:left-2">
            <button onClick={() => { setSide(otherSide); setSelectedId(null); }} aria-label={tr(otherSide === "back" ? "Show the back" : "Show the front")} className="group w-14 rounded-xl lg:w-20 bg-white/90 p-1 shadow-md transition-transform hover:-translate-y-0.5">
              <Tee style={config.style} side={otherSide} color={colorHex} shadow={false} className="h-auto w-full">
                {otherLayers.length > 0 && (
                  <g>
                    {otherLayers.map((l) => (
                      <g key={l.id} transform={`translate(${l.x} ${l.y}) rotate(${l.rotation})`}>
                        <LayerBody layer={l} />
                      </g>
                    ))}
                  </g>
                )}
              </Tee>
              <span className="spec block text-center">{tr(otherSide)}</span>
            </button>
          </div>
          {message && (
            <div className={`absolute inset-x-3 top-16 z-10 flex items-start gap-2 rounded-xl p-3 text-sm font-semibold shadow-md lg:hidden ${message.tone === "error" ? "bg-[#fbe9e7] text-[#9b2c1f]" : message.tone === "info" ? "bg-pale text-leaf" : "bg-[#f8ecd2]"}`}>
              <p role="alert" className="min-w-0 flex-1">{tr(message.text)}</p>
              <button onClick={() => setMessage(null)} aria-label={tr("Dismiss")} className="-m-2 flex h-9 w-9 shrink-0 items-center justify-center text-lg leading-none">×</button>
            </div>
          )}
          {hydrated && layers.length === 0 && !message && (
            <div className="absolute inset-x-0 bottom-4 z-10 mx-auto flex w-fit gap-2">
              <button onClick={() => setTab("ideas")} className="rounded-full bg-leaf px-4 py-2 text-sm font-bold text-white shadow-md transition-transform hover:-translate-y-0.5">{tr("Pick an idea")}</button>
              <button onClick={() => setTab("text")} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-leaf shadow-md transition-transform hover:-translate-y-0.5">{tr("Add text")}</button>
            </div>
          )}
          <p className="spec absolute bottom-4 right-3 z-10 rounded-full bg-white/90 px-3 py-1 shadow-sm">{tr(side)}</p>
        </section>

        {/* Summary */}
        <aside aria-label={tr("Your shirt")} className="order-4 overflow-y-auto bg-bone p-4 lg:border-l lg:border-ink/10">
          <p className="spec text-muted">{tr("Your shirt")}</p>
          <h1 className="display mt-1 text-3xl md:text-4xl">{editKey ? tr("Editing design") : initial.product ? tr("Your {name}", { name: initial.product.name }) : tr("Design studio")}</h1>

          {message && (
            <p role="alert" className={`mt-3 hidden rounded-lg p-3 text-sm font-medium lg:block ${message.tone === "error" ? "bg-[#c0392b]/10 text-[#9b2c1f]" : message.tone === "info" ? "bg-pale text-leaf" : "bg-[#d49a2a]/20"}`}>{tr(message.text)}</p>
          )}

          <ol className="mt-4 grid grid-cols-3 gap-1.5 text-[12px] font-semibold" aria-label={tr("How it works")}>
            {[
              { label: "Shirt", done: true },
              { label: "Design", done: layers.length > 0 },
              { label: "Size", done: layers.length > 0 },
            ].map((step, i) => (
              <li key={step.label} className={`flex items-center gap-1.5 rounded-full px-2 py-1.5 ${step.done ? "bg-pale text-leaf" : "bg-bone-2 text-muted"}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${step.done ? "bg-leaf text-white" : "bg-bone-3 text-ink"}`}>{i + 1}</span>
                {tr(step.label)}
              </li>
            ))}
          </ol>

          <dl className="mt-4 space-y-1.5 border-t border-ink/15 pt-3 text-sm" aria-live="polite">
            {breakdown.map((line) => (
              <div key={line.label} className="flex justify-between gap-3">
                <dt className="text-ink/75">{translateLine(tr, line.label)}</dt>
                <dd className="shrink-0">{line.amount < 0 ? "−" : ""}{formatTaka(Math.abs(line.amount))}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-ink/15 pt-2 text-lg font-bold">
              <dt>{tr("Per shirt")}</dt><dd data-testid="unit-price">{formatTaka(unitPrice)}</dd>
            </div>
          </dl>

          <div className="mt-4">
            <p className="field-label">{tr("Size")}</p>
            <div className="flex flex-wrap gap-1.5">
              {options.sizes.map((s) => (
                <button key={s.key} onClick={() => setConfig((c) => ({ ...c, size: s.key }))} aria-pressed={config.size === s.key} className={`h-11 min-w-11 rounded-lg border px-2 text-sm font-semibold transition-colors ${config.size === s.key ? "border-leaf bg-leaf text-white" : "border-ink/25 hover:border-leaf"}`}>{s.label}</button>
              ))}
            </div>
            <Link href="/size-guide" target="_blank" className="mt-1.5 inline-block text-xs underline underline-offset-2">{tr("Size guide")}</Link>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm font-semibold">{tr("Quantity")}</p>
            <div className="flex h-11 items-center rounded-lg border border-ink/25">
              <button aria-label={tr("Decrease quantity")} onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-10">−</button>
              <input aria-label={tr("Quantity")} inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(200, Number(e.target.value.replace(/\D/g, "")) || 1)))} className="h-full w-10 bg-transparent text-center font-semibold outline-none" />
              <button aria-label={tr("Increase quantity")} onClick={() => setQty((q) => Math.min(200, q + 1))} className="h-full w-10">+</button>
            </div>
          </div>

          <button onClick={addToCart} disabled={busy !== "" || uploading} className="btn btn-sky mt-4 w-full">
            {busy === "cart" ? tr("Saving your design…") : editKey ? `${tr("Update cart")} · ${formatTaka(unitPrice * qty)}` : `${tr("Add to cart")} · ${formatTaka(unitPrice * qty)}`}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-muted">{tr("Your design saves automatically on this device. Drag anything on the shirt to move it, and pull the corners to resize.")}</p>
        </aside>
      </div>

      {/* Phones: size, price and Add to cart always within reach, above the tab bar. */}
      <div className="sticky bottom-[calc(76px+env(safe-area-inset-bottom))] z-30 flex items-center gap-2 border-t border-ink/10 bg-white p-2.5 pb-7 shadow-[0_-6px_18px_rgb(16_40_20/0.12)] lg:hidden">
        <label className="shrink-0">
          <span className="sr-only">{tr("Size")}</span>
          <select value={config.size} onChange={(e) => setConfig((c) => ({ ...c, size: e.target.value }))} className="h-12 rounded-lg border border-ink/25 bg-white px-2 text-base font-bold">
            {options.sizes.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
          </select>
        </label>
        <button onClick={addToCart} disabled={busy !== "" || uploading} className="btn btn-sky min-w-0 flex-1 !px-3">
          <span className="truncate">{busy === "cart" ? tr("Saving your design…") : `${editKey ? tr("Update cart") : tr("Add to cart")} · ${formatTaka(unitPrice * qty)}`}</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- Panels ---------- */

function PanelTitle({ children }: { children: React.ReactNode }) {
  const tr = useT();
  return <h2 className="display mb-4 text-2xl">{typeof children === "string" ? tr(children) : children}</h2>;
}

function ShirtPanel({ options, config, setConfig, setShirtColor }: {
  options: Props["options"];
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  setShirtColor: (key: string) => void;
}) {
  const tr = useT();
  const colorLabel = options.colors.find((c) => c.key === config.color)?.label;
  return (
    <>
      <PanelTitle>Choose your shirt</PanelTitle>
      <Group title="Style">
        <div className="grid grid-cols-3 gap-1.5">
          {options.styles.map((s) => (
            <button key={s.key} onClick={() => setConfig((c) => ({ ...c, style: s.key }))} aria-pressed={config.style === s.key} className={`rounded-xl border p-1.5 text-[13px] font-semibold transition-colors ${config.style === s.key ? "border-leaf bg-pale" : "border-transparent bg-bone-2 hover:border-leaf"}`}>
              <Tee style={s.key} color="#F1EEE6" shadow={false} className="h-auto w-full" title={tr(s.label)} />
              <span className="mt-1 block leading-tight">{tr(s.label)}</span>
              {s.priceDelta > 0 && <span className="block font-normal text-muted">+৳{s.priceDelta}</span>}
            </button>
          ))}
        </div>
      </Group>
      <Group title={`${tr("Colour")}: ${tr(colorLabel ?? "")}`}>
        <div className="flex flex-wrap gap-0.5">
          {options.colors.map((c) => (
            <button key={c.key} onClick={() => setShirtColor(c.key)} aria-label={tr(c.label)} title={tr(c.label)} aria-pressed={config.color === c.key} className="flex h-11 w-11 items-center justify-center">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 shadow-[inset_0_-2px_4px_rgb(0_0_0/0.12)] transition-transform duration-200 hover:scale-110 ${config.color === c.key ? "scale-110 ring-[2.5px] ring-leaf ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c.value, color: contrastColor(c.value) }}>{config.color === c.key && <IconCheck className="h-4 w-4" />}</span>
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
  const tr = useT();
  return <div className="mb-5"><h3 className="field-label">{tr(title)}</h3>{children}</div>;
}

function Choice({ list, value, onPick }: { list: Option[]; value: string; onPick: (key: string) => void }) {
  const tr = useT();
  return (
    <div className="space-y-2">
      {list.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onPick(o.key)}
            aria-pressed={on}
            className={`group flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all duration-300 ease-[var(--ease-out-soft)] ${on ? "border-leaf bg-[linear-gradient(135deg,#f3f9f1,#e4f1e0)] shadow-[0_6px_16px_rgb(47_101_52/0.16)]" : "border-ink/10 bg-white hover:-translate-y-0.5 hover:border-leaf/50 hover:shadow-[var(--shadow-soft)]"}`}
          >
            <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${on ? "border-leaf bg-leaf text-white" : "border-ink/25 bg-white group-hover:border-leaf/60"}`}>
              {on && <IconCheck className="h-3.5 w-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <b className={`block text-[15px] leading-snug ${on ? "text-leaf" : ""}`}>{tr(o.label)}</b>
              <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{tr(o.value)}</span>
            </span>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-bold ${o.priceDelta !== 0 ? (on ? "bg-leaf text-white" : "bg-pale text-leaf") : "text-muted"}`}>
              {o.priceDelta !== 0 ? `+৳${o.priceDelta}` : tr("Included")}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ColorRow({ value, onChange, label = "Colour" }: { value: string; onChange: (c: string) => void; label?: string }) {
  const tr = useT();
  return (
    <Group title={label}>
      <div className="flex flex-wrap items-center gap-0.5">
        {INK_COLORS.map((c) => (
          <button key={c} onClick={() => onChange(c)} aria-label={`Colour ${c}`} aria-pressed={value.toLowerCase() === c.toLowerCase()} className="flex h-10 w-10 items-center justify-center">
            <span className={`block h-7 w-7 rounded-full border border-ink/25 ${value.toLowerCase() === c.toLowerCase() ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c }} />
          </button>
        ))}
        <label className="ml-1 flex h-9 cursor-pointer items-center gap-1.5 border border-ink/25 px-2 text-xs font-semibold">
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0" /> {tr("Custom")}
        </label>
      </div>
    </Group>
  );
}

function Slider({ label, value, min, max, onChange, unit = "" }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; unit?: string }) {
  const tr = useT();
  return (
    <label className="mb-3 block text-sm">
      <span className="mb-1 flex justify-between font-semibold">{tr(label)}<span className="font-normal text-muted">{value}{unit}</span></span>
      <input type="range" value={value} min={min} max={max} onChange={(e) => onChange(Number(e.target.value))} className="h-6 w-full accent-[#2f6534]" />
    </label>
  );
}

function PlacementRow({ placements, layer, onEdit }: { placements: { label: string; x: number; y: number; w: number }[]; layer: Layer; onEdit: (id: string, patch: Partial<Layer>) => void }) {
  const tr = useT();
  return (
    <Group title="Quick position">
      <div className="grid grid-cols-2 gap-1.5">
        {placements.map((p) => (
          <button
            key={p.label}
            onClick={() => onEdit(layer.id, layer.type === "text"
              ? { x: p.x, y: p.y, rotation: 0, size: p.w < 100 ? 16 : layer.size }
              : { x: p.x, y: p.y, rotation: 0, w: p.w })}
            className="rounded-lg border border-bone-3 bg-white p-2 text-xs font-semibold transition-colors hover:border-leaf hover:bg-pale"
          >{tr(p.label)}</button>
        ))}
      </div>
    </Group>
  );
}

/** Quick looks for a text layer; each preview is drawn with the layer's own font. */
const TEXT_LOOKS: { label: string; patch: (l: TextLayer) => Partial<TextLayer> }[] = [
  { label: "Plain", patch: () => ({ curve: 0, outline: 0, shadow: false }) },
  { label: "Arch", patch: () => ({ curve: 38 }) },
  { label: "Smile", patch: () => ({ curve: -38 }) },
  { label: "Outline", patch: (l) => ({ outline: 3, outlineColor: outlineFor(l.color) }) },
  { label: "Shadow", patch: () => ({ shadow: true, shadowColor: "#C92F1E" }) },
  { label: "Retro", patch: (l) => ({ outline: 3, outlineColor: outlineFor(l.color), shadow: true, shadowColor: "#D49A2A" }) },
];

function outlineFor(color: string) {
  return contrastColor(color) === "#111111" ? "#111111" : "#F7F5EF";
}

function TextLooks({ layer, onEdit }: { layer: TextLayer; onEdit: (id: string, patch: Partial<Layer>) => void }) {
  const tr = useT();
  const sample = (layer.text.split(String.fromCharCode(10))[0] || "Text").slice(0, 10);
  return (
    <Group title="Text style">
      <div className="grid grid-cols-3 gap-1.5">
        {TEXT_LOOKS.map((look) => {
          const preview: TextLayer = { ...layer, text: sample, size: 30, spacing: Math.min(layer.spacing, 4), x: 0, y: 0, rotation: 0, effect: "clean", ...look.patch(layer) };
          if (preview.outline) preview.outline = 2;
          return (
            <button key={look.label} onClick={() => onEdit(layer.id, look.patch(layer))} className="group rounded-lg border border-bone-3 bg-white p-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 hover:border-leaf hover:shadow-md">
              <svg viewBox="-80 -34 160 60" className="h-12 w-full rounded-md bg-[#2f3a33]" aria-hidden="true">
                <TextPreview layer={{ ...preview, color: preview.color === "#111111" ? "#F7F5EF" : preview.color, outlineColor: preview.outlineColor === "#F7F5EF" ? "#111111" : preview.outlineColor }} />
              </svg>
              <span className="mt-1 block">{tr(look.label)}</span>
            </button>
          );
        })}
      </div>
    </Group>
  );
}

function EffectPicker({ value, onPick }: { value: PrintEffect; onPick: (e: PrintEffect) => void }) {
  const tr = useT();
  return (
    <Group title="Print finish">
      <div className="grid grid-cols-3 gap-1.5">
        {EFFECTS.map((e) => (
          <button key={e.key} onClick={() => onPick(e.key)} aria-pressed={value === e.key} title={tr(e.hint)} className={`rounded-lg border p-2 text-left text-xs transition-colors ${value === e.key ? "border-leaf bg-pale" : "border-bone-3 hover:border-leaf"}`}>
            <span className="block font-bold">{tr(e.label)}</span>
            <span className="block leading-tight text-muted">{tr(e.hint)}</span>
          </button>
        ))}
      </div>
    </Group>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const tr = useT();
  return (
    <label className="mb-3 flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold">
      {tr(label)}
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-6 w-11 rounded-full bg-bone-3 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-leaf peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-leaf" />
    </label>
  );
}

function TextPanel({ selected, onAdd, onEdit, placements }: {
  selected: TextLayer | null;
  onAdd: (text: string) => void;
  onEdit: (id: string, patch: Partial<Layer>) => void;
  placements: { label: string; x: number; y: number; w: number }[];
}) {
  const tr = useT();
  const [draft, setDraft] = useState("");
  const [fontSet, setFontSet] = useState<"en" | "bn">("en");
  const bangla = /[ঀ-৿]/;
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
          <label htmlFor="new-text" className="field-label">{tr("What should it say? English or বাংলা")}</label>
          <textarea id="new-text" rows={2} maxLength={160} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={tr("Type here")} className="field" />
          <button disabled={!draft.trim()} className="btn btn-signal mt-2 w-full">{tr("Add to shirt")}</button>
          <p className="mt-4 field-label">{tr("Or start with")}</p>
          <div className="flex flex-wrap gap-1.5">
            {["Your name", "TEAM 2026", "আমার বাংলাদেশ", "Kushtia", "Family Trip", "Est. 2026"].map((idea) => (
              <button key={idea} type="button" onClick={() => onAdd(idea)} className="rounded-full border border-bone-3 px-3 py-1.5 text-xs font-semibold transition-colors hover:border-leaf hover:bg-pale">{idea}</button>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">{tr("Already added some text? Tap it on the shirt to edit it.")}</p>
        </form>
      ) : (
        <>
          <Group title="Your text">
            <textarea rows={2} maxLength={160} value={selected.text} onChange={(e) => onEdit(selected.id, { text: e.target.value || " " })} aria-label={tr("Edit text")} className="field" />
          </Group>
          <TextLooks layer={selected} onEdit={onEdit} />
          <Group title="Font">
            <div className="mb-2 inline-flex rounded-full bg-bone-2 p-1 text-xs font-semibold">
              {(["en", "bn"] as const).map((k) => (
                <button key={k} onClick={() => setFontSet(k)} aria-pressed={fontSet === k} className={`rounded-full px-3 py-1 transition-colors ${fontSet === k ? "bg-leaf text-white" : ""}`}>{k === "en" ? "English" : "বাংলা"}</button>
              ))}
            </div>
            <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
              {FONTS.filter((f) => (fontSet === "bn" ? f.bangla : !f.bangla)).map((f) => (
                <button key={f.key} onClick={() => onEdit(selected.id, { font: f.key })} aria-pressed={selected.font === f.key} style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight }} className={`truncate rounded-lg border px-2 py-2 text-base transition-colors ${selected.font === f.key ? "border-leaf bg-pale" : "border-bone-3 bg-white hover:border-leaf"}`}>
                  {fontSet === "bn" ? f.label : bangla.test(selected.text) ? f.label : (selected.text.split(String.fromCharCode(10))[0] || f.label).slice(0, 12)}
                </button>
              ))}
            </div>
          </Group>
          <ColorRow value={selected.color} onChange={(color) => onEdit(selected.id, { color })} />
          <Slider label="Size" value={selected.size} min={8} max={220} onChange={(size) => onEdit(selected.id, { size })} />
          <Slider label="Curve" value={selected.curve ?? 0} min={-100} max={100} onChange={(curve) => onEdit(selected.id, { curve })} />
          <Slider label="Letter spacing" value={selected.spacing} min={-3} max={30} onChange={(spacing) => onEdit(selected.id, { spacing })} />
          <Slider label="Rotation" value={selected.rotation} min={-180} max={180} unit="°" onChange={(rotation) => onEdit(selected.id, { rotation })} />
          <div className="mb-5 rounded-xl border border-bone-3 p-3">
            <Slider label="Outline" value={selected.outline ?? 0} min={0} max={12} onChange={(outline) => onEdit(selected.id, { outline, outlineColor: selected.outlineColor ?? outlineFor(selected.color) })} />
            {(selected.outline ?? 0) > 0 && <ColorRow label="Outline colour" value={selected.outlineColor ?? "#111111"} onChange={(outlineColor) => onEdit(selected.id, { outlineColor })} />}
            <Toggle label="Drop shadow" checked={Boolean(selected.shadow)} onChange={(shadow) => onEdit(selected.id, { shadow, shadowColor: selected.shadowColor ?? "#C92F1E" })} />
            {selected.shadow && <ColorRow label="Shadow colour" value={selected.shadowColor ?? "#C92F1E"} onChange={(shadowColor) => onEdit(selected.id, { shadowColor })} />}
            <Toggle label="Italic" checked={selected.italic} onChange={(italic) => onEdit(selected.id, { italic })} />
          </div>
          <EffectPicker value={selected.effect ?? "clean"} onPick={(effect) => onEdit(selected.id, { effect })} />
          <PlacementRow placements={placements} layer={selected} onEdit={onEdit} />
          <AddAnother onAdd={onAdd} />
        </>
      )}
    </>
  );
}

function AddAnother({ onAdd }: { onAdd: (text: string) => void }) {
  const tr = useT();
  return <button onClick={() => onAdd("New text")} className="btn btn-line w-full">{tr("Add another text")}</button>;
}

function ImageControls({ selected, onEdit, placements }: { selected: ImageLayer; onEdit: (id: string, patch: Partial<Layer>) => void; placements: { label: string; x: number; y: number; w: number }[] }) {
  const tr = useT();
  return (
    <div className="mt-5 rounded-xl border border-bone-3 bg-white/60 p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="truncate text-sm font-bold">{tr("Editing: {name}", { name: selected.name })}</h3>
        <button onClick={() => onEdit(selected.id, { flip: !selected.flip })} aria-pressed={Boolean(selected.flip)} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${selected.flip ? "border-leaf bg-pale" : "border-bone-3 hover:border-leaf"}`}>
          <IconFlip className="h-4 w-4" /> {tr("Mirror")}
        </button>
      </div>
      {selected.source === "graphic" && selected.graphicId && selected.color && (
        <ColorRow value={selected.color} onChange={(color) => onEdit(selected.id, { color, src: graphicUrl(selected.graphicId!, color) })} />
      )}
      <Slider label="Size" value={Math.round(selected.w)} min={16} max={360} onChange={(w) => onEdit(selected.id, { w })} />
      <Slider label="Rotation" value={selected.rotation} min={-180} max={180} unit="°" onChange={(rotation) => onEdit(selected.id, { rotation })} />
      <EffectPicker value={selected.effect ?? "clean"} onPick={(effect) => onEdit(selected.id, { effect })} />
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
  const tr = useT();
  const [over, setOver] = useState(false);
  return (
    <>
      <PanelTitle>Upload your art</PanelTitle>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); onUpload(e.dataTransfer.files); }}
        className={`flex min-h-44 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${over ? "border-leaf bg-pale" : "border-ink/25 hover:border-leaf"}`}
      >
        <IconUpload className="h-7 w-7" />
        <span className="font-bold">{uploading ? tr("Uploading…") : tr("Choose an image")}</span>
        <span className="text-sm text-muted">{tr("or drag it here. PNG, JPG or WebP.")}</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} className="sr-only" onChange={(e) => { onUpload(e.target.files); e.target.value = ""; }} />
      </label>
      <ul className="mt-3 space-y-1 text-sm text-muted">
        <li>{tr("A PNG with a transparent background looks best.")}</li>
        <li>{tr("Adds ৳{fee} per image for print setup.", { fee })}</li>
        <li>{tr("Only upload art you have the right to use.")}</li>
      </ul>
      {selected && <ImageControls selected={selected} onEdit={onEdit} placements={placements} />}
    </>
  );
}

function GraphicsPanel({ graphics, colorHex, ink, onPick, selected, onEdit, placements }: {
  graphics: GraphicItem[];
  colorHex: string;
  ink: string;
  onPick: (g: GraphicItem) => void;
  selected: ImageLayer | null;
  onEdit: (id: string, patch: Partial<Layer>) => void;
  placements: { label: string; x: number; y: number; w: number }[];
}) {
  // Shapes and Trending first: they are what people look for most when building their own design.
  const categories = useMemo(() => {
    const all = [...new Set(graphics.map((g) => g.category))];
    const first = ["Shapes", "Trending"].filter((c) => all.includes(c));
    return ["All", ...first, ...all.filter((c) => !first.includes(c))];
  }, [graphics]);
  const tr = useT();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = graphics.filter((g) => (category === "All" || g.category === category) && (!q || `${g.name} ${g.category}`.toLowerCase().includes(q)));
  return (
    <>
      <PanelTitle>Design library</PanelTitle>
      {selected?.source === "graphic" && <div className="-mt-5 mb-4"><ImageControls selected={selected} onEdit={onEdit} placements={placements} /></div>}
      <label className="relative mb-3 block">
        <span className="sr-only">{tr("Search designs")}</span>
        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("Search {n} designs", { n: graphics.length })} className="field !h-11 !rounded-full !pl-9" />
      </label>
      <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)} aria-pressed={c === category} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${c === category ? "border-leaf bg-leaf text-white" : "border-ink/15 bg-white hover:border-leaf"}`}>{tr(c)}</button>
        ))}
      </div>
      {shown.length === 0 && <p className="py-6 text-center text-sm text-muted">{tr("No designs match “{q}”.", { q: query })}</p>}
      <div className="grid grid-cols-3 gap-2">
        {shown.map((g) => (
          <button key={g.id} onClick={() => onPick(g)} title={g.name} aria-label={tr("Add {name}", { name: g.name })} className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-xl p-2.5 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] transition-all hover:-translate-y-0.5 hover:shadow-md" style={{ background: colorHex }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.imageUrl ?? graphicUrl(g.id, ink)} alt="" loading="lazy" className="max-h-full max-w-full transition-transform duration-300 group-hover:scale-110" />
            {!g.recolorable && <span className="absolute left-1 top-1 rounded-full bg-white/90 px-1.5 text-[9px] font-bold uppercase tracking-wide text-leaf">{tr("Colour")}</span>}
            <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-black/60 px-1 py-0.5 text-center text-[10px] font-semibold text-white transition-transform group-hover:translate-y-0">{g.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function IdeasPanel({ graphics, style, colorHex, ink, hasDesign, onPick }: {
  graphics: GraphicItem[];
  style: string;
  colorHex: string;
  ink: string;
  hasDesign: boolean;
  onPick: (t: Template) => void;
}) {
  const tr = useT();
  const byName = useMemo(() => new Map(graphics.map((g) => [g.name, g])), [graphics]);
  const ready = useMemo(
    () => TEMPLATES.map((tpl) => ({ tpl, layers: buildTemplate(tpl, { ink, g: (n) => byName.get(n), graphicSrc: (g, c) => graphicUrl(g.id, c) }, () => tpl.key) })),
    [byName, ink],
  );
  return (
    <>
      <PanelTitle>Ready-made ideas</PanelTitle>
      <p className="-mt-2 mb-4 text-sm text-muted">{tr("Pick one to start, then change any word, colour or picture.")}{hasDesign ? ` ${tr("This replaces what's on your shirt now (Undo brings it back).")}` : ""}</p>
      <div className="grid grid-cols-2 gap-2">
        {ready.map(({ tpl, layers }) => {
          const front = layers.filter((l) => l.side === "front");
          const back = layers.filter((l) => l.side === "back");
          const showSide: Side = back.length > front.length ? "back" : "front";
          const shown = showSide === "back" ? back : front;
          return (
            <button key={tpl.key} onClick={() => onPick(tpl)} className="group rounded-2xl border border-bone-3 bg-white p-2 text-left transition-all hover:-translate-y-0.5 hover:border-leaf hover:shadow-[var(--shadow-lift)]">
              <div className="rounded-xl bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e7efe4)]">
                <Tee style={style} side={showSide} color={colorHex} shadow={false} viewBox="120 110 360 400" className="h-auto w-full">
                  {shown.map((l, i) => (
                    <g key={`${tpl.key}-${i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rotation})`}><LayerBody layer={l} /></g>
                  ))}
                </Tee>
              </div>
              <span className="mt-1.5 block px-1 text-sm font-bold leading-tight">{tr(tpl.name)}</span>
              <span className="block px-1 text-[11px] leading-snug text-muted">{tr(tpl.tag)}</span>
            </button>
          );
        })}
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
  const tr = useT();
  if (layers.length === 0) {
    return (
      <>
        <PanelTitle>Layers</PanelTitle>
        <p className="text-sm text-muted">{tr("Everything you add to the shirt shows up here, so you can reorder, copy or remove it.")}</p>
      </>
    );
  }
  return (
    <>
      <PanelTitle>Layers</PanelTitle>
      <ul className="space-y-1.5">
        {[...layers].reverse().map((l) => (
          <li key={l.id} className={`rounded-xl border p-2.5 ${l.id === selectedId ? "border-ink bg-white" : "border-bone-3"}`}>
            <button onClick={() => onSelect(l)} className="flex w-full items-center gap-2 text-left">
              <span className="spec w-11 shrink-0 text-muted">{tr(l.side)}</span>
              <span className="truncate text-sm font-semibold">{l.type === "text" ? l.text : l.name}</span>
            </button>
            <div className="mt-1.5 flex items-center gap-1 text-xs font-semibold">
              <button onClick={() => onMove(l.id, 1)} className="h-9 rounded-lg border border-bone-3 px-2 transition-colors hover:border-leaf hover:bg-pale">{tr("Forward")}</button>
              <button onClick={() => onMove(l.id, -1)} className="h-9 rounded-lg border border-bone-3 px-2 transition-colors hover:border-leaf hover:bg-pale">{tr("Back")}</button>
              <button onClick={() => onDuplicate(l)} className="h-9 rounded-lg border border-bone-3 px-2 transition-colors hover:border-leaf hover:bg-pale">{tr("Copy")}</button>
              <button onClick={() => onEdit(l.id, { side: l.side === "front" ? "back" : "front" })} className="h-9 rounded-lg border border-bone-3 px-2 transition-colors hover:border-leaf hover:bg-pale" title={tr("Move to the other side")}>{tr("Flip")}</button>
              <button onClick={() => onRemove(l.id)} aria-label={tr("Remove")} className="ml-auto flex h-8 w-8 items-center justify-center text-signal-2"><IconTrash className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
