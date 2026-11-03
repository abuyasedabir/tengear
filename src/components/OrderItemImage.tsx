import type { schema } from "@/db";
import { ProductTee } from "./Tee";

type Item = typeof schema.orderItems.$inferSelect;
type Product = typeof schema.products.$inferSelect;

/** The picture for an order line: the saved preview, the product's photo or its generated shirt. */
export function OrderItemImage({ item, product, className }: { item: Item; product?: Product; className?: string }) {
  const src = item.previewFront || product?.images[0];
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={item.name} className={`bg-bone-2 object-contain ${className}`} />;
  }
  return (
    <div className={`bg-bone-2 ${className}`}>
      <ProductTee style={product?.style ?? "classic"} color={item.colorHex || "#17191A"} art={product?.art} shadow={false} className="h-full w-full" title={item.name} />
    </div>
  );
}
