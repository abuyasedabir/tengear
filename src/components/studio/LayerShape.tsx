"use client";

import { useEffect, useState } from "react";
import { fontByKey, lineBaselines, type Layer, type TextLayer } from "@/lib/design";
import { EFFECT_BOX, effectMaskUrl } from "@/lib/effects";
import { glyphsFor, shadowOffset } from "@/lib/render";

/** One pass of a text layer (fill, outline or shadow), straight or curved. */
function TextPass({ layer, dx = 0, dy = 0, fill, stroke, strokeWidth = 0 }: { layer: TextLayer; dx?: number; dy?: number; fill: string; stroke?: string; strokeWidth?: number }) {
  const font = fontByKey(layer.font);
  const common = {
    fill,
    stroke,
    strokeWidth: strokeWidth || undefined,
    strokeLinejoin: "round" as const,
    fontSize: layer.size,
    fontWeight: font.weight,
    fontStyle: layer.italic ? "italic" : "normal",
    style: { fontFamily: `"${font.family}"`, whiteSpace: "pre" as const },
  };
  if (layer.curve && typeof document !== "undefined") {
    return (
      <g transform={dx || dy ? `translate(${dx} ${dy})` : undefined}>
        {glyphsFor(layer).map((g, i) => (
          <text key={i} textAnchor="middle" transform={`translate(${g.x} ${g.y}) rotate(${g.rot})`} {...common}>{g.ch}</text>
        ))}
      </g>
    );
  }
  const lines = layer.text.split("\n");
  const baselines = lineBaselines(lines.length, layer.size);
  return (
    <text textAnchor="middle" letterSpacing={layer.spacing} transform={dx || dy ? `translate(${dx} ${dy})` : undefined} {...common}>
      {lines.map((line, i) => <tspan key={i} x={0} y={baselines[i]}>{line || " "}</tspan>)}
    </text>
  );
}

export function TextShape({ layer }: { layer: TextLayer }) {
  const outline = layer.outline ?? 0;
  const o = shadowOffset(layer);
  const sc = layer.shadowColor ?? "#000000";
  return (
    <g>
      {layer.shadow && outline > 0 && <TextPass layer={layer} dx={o} dy={o} fill={sc} stroke={sc} strokeWidth={outline * 2} />}
      {layer.shadow && <TextPass layer={layer} dx={o} dy={o} fill={sc} />}
      {outline > 0 && <TextPass layer={layer} fill={layer.outlineColor ?? "#000000"} stroke={layer.outlineColor ?? "#000000"} strokeWidth={outline * 2} />}
      <TextPass layer={layer} fill={layer.color} />
    </g>
  );
}

/** A layer drawn at the origin, before its position and rotation are applied. */
export function LayerBody({ layer }: { layer: Layer }) {
  if (layer.type === "text") return <TextShape layer={layer} />;
  const h = layer.w * layer.aspect;
  return (
    <image
      href={layer.src}
      x={-layer.w / 2}
      y={-h / 2}
      width={layer.w}
      height={h}
      preserveAspectRatio="none"
      transform={layer.flip ? "scale(-1 1)" : undefined}
    />
  );
}

/** Masks for the vintage effects; place inside the shirt SVG and pass the same prefix to PlacedLayer. */
export function EffectMasks({ prefix }: { prefix: string }) {
  const [urls, setUrls] = useState<{ worn: string; grunge: string } | null>(null);
  useEffect(() => {
    setUrls({ worn: effectMaskUrl("worn"), grunge: effectMaskUrl("grunge") });
  }, []);
  if (!urls) return null;
  return (
    <defs>
      {(["worn", "grunge"] as const).map((k) => (
        <mask key={k} id={`${prefix}-${k}`} maskUnits="userSpaceOnUse" x={0} y={0} width={600} height={660}>
          <rect width={600} height={660} fill="#fff" />
          <image href={urls[k]} x={EFFECT_BOX.x} y={EFFECT_BOX.y} width={EFFECT_BOX.w} height={EFFECT_BOX.h} preserveAspectRatio="none" />
        </mask>
      ))}
    </defs>
  );
}

/** A layer in shirt coordinates, with its print effect applied. */
export function PlacedLayer({ layer, prefix, children }: { layer: Layer; prefix: string; children?: React.ReactNode }) {
  const effect = layer.effect ?? "clean";
  return (
    <g mask={effect === "clean" ? undefined : `url(#${prefix}-${effect})`}>
      <g transform={`translate(${layer.x} ${layer.y}) rotate(${layer.rotation})`}>
        <LayerBody layer={layer} />
        {children}
      </g>
    </g>
  );
}
