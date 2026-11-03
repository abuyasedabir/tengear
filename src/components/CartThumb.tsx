import type { CartItem } from "@/lib/cart";
import { ProductTee } from "./Tee";

export function CartThumb({ item }: { item: CartItem }) {
  const src = item.previewFront ?? item.image;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={item.name} className="h-full w-full object-contain" />;
  }
  return <ProductTee style={item.style} color={item.colorHex} art={item.art} className="h-full w-full" title={item.name} shadow={false} />;
}
