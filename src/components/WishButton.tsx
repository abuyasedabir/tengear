"use client";

import { useCart } from "@/lib/cart";
import { IconHeart } from "./icons";

export function WishButton({ id, name, className = "" }: { id: number; name: string; className?: string }) {
  const { wishlist, toggleWish } = useCart();
  const on = wishlist.includes(id);
  return (
    <button
      onClick={() => toggleWish(id)}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`flex h-10 w-10 items-center justify-center transition-transform hover:scale-110 active:scale-95 ${on ? "text-[#e3262c]" : "text-ink/70 hover:text-ink"} ${className}`}
    >
      <IconHeart className="h-5 w-5" filled={on} />
    </button>
  );
}
