"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PRINT_AREA, type Layer, type Side } from "@/lib/design";
import { ensureFonts, measureText } from "@/lib/render";
import { Tee } from "../Tee";
import { EffectMasks, LayerBody, TextShape } from "./LayerShape";

type Drag =
  | { mode: "move"; id: string; dx: number; dy: number }
  | { mode: "resize"; id: string; startDist: number; startValue: number }
  | { mode: "rotate"; id: string };

type Props = {
  style: string;
  side: Side;
  color: string;
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Called continuously while dragging. */
  onChange: (id: string, patch: Partial<Layer>) => void;
  /** Called when a drag ends, so it counts as one undo step. */
  onCommit: () => void;
};

const SNAP = 4;

export { TextShape };

export function Stage({ style, side, color, layers, selectedId, onSelect, onChange, onCommit }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState(false);
  const [guides, setGuides] = useState({ x: false, y: false });
  const [, forceFontRedraw] = useState(0);
  const fx = `fx${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const area = PRINT_AREA[side];
  const visible = layers.filter((l) => l.side === side);
  const selected = visible.find((l) => l.id === selectedId) ?? null;

  useEffect(() => {
    ensureFonts(layers).then(() => forceFontRedraw((n) => n + 1));
  }, [layers]);

  const toShirt = (e: { clientX: number; clientY: number }) => {
    const svg = wrap.current?.querySelector("svg");
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return { x: 0, y: 0 };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    return { x: pt.x, y: pt.y };
  };

  const clampX = (x: number) => Math.min(area.x + area.w, Math.max(area.x, x));
  const clampY = (y: number) => Math.min(area.y + area.h, Math.max(area.y, y));

  function begin(e: React.PointerEvent, next: Drag) {
    e.stopPropagation();
    e.preventDefault();
    drag.current = next;
    setDragging(true);
    wrap.current?.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const layer = layers.find((l) => l.id === d.id);
    if (!layer) return;
    const p = toShirt(e);
    if (d.mode === "move") {
      let x = clampX(p.x - d.dx);
      let y = clampY(p.y - d.dy);
      const midX = area.x + area.w / 2;
      const midY = area.y + area.h / 2;
      const snapX = Math.abs(x - midX) < SNAP;
      const snapY = Math.abs(y - midY) < SNAP;
      if (snapX) x = midX;
      if (snapY) y = midY;
      setGuides({ x: snapX, y: snapY });
      onChange(d.id, { x, y });
    } else if (d.mode === "resize") {
      const ratio = Math.hypot(p.x - layer.x, p.y - layer.y) / d.startDist;
      if (layer.type === "text") onChange(d.id, { size: Math.round(Math.min(220, Math.max(8, d.startValue * ratio))) });
      else onChange(d.id, { w: Math.round(Math.min(area.w * 1.5, Math.max(16, d.startValue * ratio))) });
    } else {
      let angle = (Math.atan2(p.y - layer.y, p.x - layer.x) * 180) / Math.PI + 90;
      if (angle > 180) angle -= 360;
      for (const stop of [-180, -90, -45, 0, 45, 90, 180]) if (Math.abs(angle - stop) < 4) angle = stop;
      onChange(d.id, { rotation: Math.round(angle) });
    }
  }

  function end() {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    setGuides({ x: false, y: false });
    onCommit();
  }

  const box = selected
    ? selected.type === "text"
      ? measureText(selected)
      : { w: selected.w, h: selected.w * selected.aspect }
    : null;

  return (
    <div
      ref={wrap}
      className="relative mx-auto aspect-[600/660] h-full max-h-full max-w-full touch-none select-none"
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <Tee style={style} side={side} color={color} detail className="h-full w-full" title="Your T-shirt design">
        <EffectMasks prefix={fx} />
        <defs>
          {/* Prints follow the fabric: a gentle warp along the folds and a little cotton texture soaking through the ink. */}
          <filter id={`${fx}-ink`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves={2} seed={7} result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale={4} xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves={1} seed={3} result="fibre" />
            <feColorMatrix in="fibre" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.5 1.28" result="soak" />
            <feComposite in="bent" in2="soak" operator="in" />
          </filter>
        </defs>
        <defs><clipPath id="print-area"><rect x={area.x} y={area.y} width={area.w} height={area.h} /></clipPath></defs>
        <rect x={area.x} y={area.y} width={area.w} height={area.h} fill="transparent" onPointerDown={() => onSelect(null)} />
        <g clipPath="url(#print-area)" filter={`url(#${fx}-ink)`}>
          {visible.map((layer) => (
            <g key={layer.id} mask={(layer.effect ?? "clean") === "clean" ? undefined : `url(#${fx}-${layer.effect})`}>
              <g
                transform={`translate(${layer.x} ${layer.y}) rotate(${layer.rotation})`}
                style={{ cursor: "move" }}
                data-layer={layer.id}
                onPointerDown={(e) => {
                  onSelect(layer.id);
                  const p = toShirt(e);
                  begin(e, { mode: "move", id: layer.id, dx: p.x - layer.x, dy: p.y - layer.y });
                }}
              >
                <LayerBody layer={layer} />
                {layer.type === "text" && (() => {
                  const m = measureText(layer);
                  return <rect x={-m.w / 2} y={-m.h / 2} width={m.w} height={m.h} fill="transparent" />;
                })()}
              </g>
            </g>
          ))}
        </g>
      </Tee>

      {/* Editing guides, drawn over the shirt's shading and left out of the final image. */}
      <svg viewBox="0 0 600 660" className="pointer-events-none absolute inset-0 h-full w-full">
        <rect
          x={area.x} y={area.y} width={area.w} height={area.h}
          fill="none" stroke={dragging || selected ? "#FF6A1A" : "#888"} strokeOpacity={dragging || selected ? 0.9 : 0.45}
          strokeWidth={1} strokeDasharray="5 5" vectorEffect="non-scaling-stroke"
        />
        {guides.x && <line x1={area.x + area.w / 2} x2={area.x + area.w / 2} y1={area.y} y2={area.y + area.h} stroke="#FF6A1A" strokeWidth={1.5} />}
        {guides.y && <line x1={area.x} x2={area.x + area.w} y1={area.y + area.h / 2} y2={area.y + area.h / 2} stroke="#FF6A1A" strokeWidth={1.5} />}
        {selected && box && (
          <g transform={`translate(${selected.x} ${selected.y}) rotate(${selected.rotation})`} className="pointer-events-auto">
            <rect x={-box.w / 2 - 3} y={-box.h / 2 - 3} width={box.w + 6} height={box.h + 6} fill="none" stroke="#FF6A1A" strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <line x1={0} x2={0} y1={-box.h / 2 - 3} y2={-box.h / 2 - 28} stroke="#FF6A1A" strokeWidth={1.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <Handle
              x={0} y={-box.h / 2 - 32} cursor="grab" round label="Rotate"
              onPointerDown={(e) => begin(e, { mode: "rotate", id: selected.id })}
            />
            {([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sy]) => (
              <Handle
                key={`${sx}${sy}`} x={(sx * box.w) / 2 + sx * 3} y={(sy * box.h) / 2 + sy * 3} cursor={sx === sy ? "nwse-resize" : "nesw-resize"} label="Resize"
                onPointerDown={(e) => {
                  const p = toShirt(e);
                  begin(e, {
                    mode: "resize",
                    id: selected.id,
                    startDist: Math.max(1, Math.hypot(p.x - selected.x, p.y - selected.y)),
                    startValue: selected.type === "text" ? selected.size : selected.w,
                  });
                }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

function Handle({ x, y, cursor, round, label, onPointerDown }: { x: number; y: number; cursor: string; round?: boolean; label: string; onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <g style={{ cursor }} onPointerDown={onPointerDown} role="button" aria-label={label}>
      <circle cx={x} cy={y} r={20} fill="transparent" />
      {round ? (
        <circle cx={x} cy={y} r={7} fill="#fff" stroke="#FF6A1A" strokeWidth={2} />
      ) : (
        <rect x={x - 6} y={y - 6} width={12} height={12} fill="#fff" stroke="#FF6A1A" strokeWidth={2} />
      )}
    </g>
  );
}
