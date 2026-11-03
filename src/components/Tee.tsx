import { useId, type ReactNode } from "react";
import { contrastColor, type Side } from "@/lib/design";
import { teeBase, teeDefs, teeShade } from "@/lib/tee";
import type { ArtPlacement, ProductArt } from "@/db/schema";

type TeeProps = {
  style: string;
  side?: Side;
  color: string;
  detail?: boolean;
  shadow?: boolean;
  viewBox?: string;
  className?: string;
  title?: string;
  children?: ReactNode;
};

export function Tee({ style, side = "front", color, detail, shadow = true, viewBox = "0 0 600 660", className, title, children }: TeeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const opts = { style, side, color, uid, detail, shadow };
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title ?? `${color} ${style} T-shirt, ${side}`}>
      <defs dangerouslySetInnerHTML={{ __html: teeDefs(opts) }} />
      <g dangerouslySetInnerHTML={{ __html: teeBase(opts) }} />
      {children}
      <g dangerouslySetInnerHTML={{ __html: teeShade(opts) }} pointerEvents="none" />
    </svg>
  );
}

export function graphicUrl(id: number, color: string) {
  return `/api/graphics/${id}?color=${color.replace("#", "")}`;
}

function Art({ art, shirtColor }: { art: ArtPlacement; shirtColor: string }) {
  const color = art.color === "auto" ? contrastColor(shirtColor) : art.color;
  const h = art.w * 1.5;
  return <image href={graphicUrl(art.graphicId, color)} x={art.x - art.w / 2} y={art.y - h / 2} width={art.w} height={h} preserveAspectRatio="xMidYMid meet" />;
}

type ProductTeeProps = Omit<TeeProps, "children"> & { art?: ProductArt };

/** A shirt wearing a product's graphic. */
export function ProductTee({ art, side = "front", ...rest }: ProductTeeProps) {
  const placement = art?.[side];
  return <Tee side={side} {...rest}>{placement && <Art art={placement} shirtColor={rest.color} />}</Tee>;
}
