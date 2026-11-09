"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductTee } from "@/components/Tee";
import { WishButton } from "@/components/WishButton";
import { useT } from "@/components/LangProvider";
import { formatTaka } from "@/lib/bd";
import { useCart } from "@/lib/cart";
import type { ProductView } from "@/lib/store";

export default function WishlistPage() {
  const t = useT();
  const { wishlist, ready } = useCart();
  const [products, setProducts] = useState<ProductView[] | null>(null);
  const ids = wishlist.join(",");

  useEffect(() => {
    if (!ready) return;
    if (!ids) {
      setProducts([]);
      return;
    }
    fetch(`/api/products?ids=${ids}`)
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setProducts([]));
  }, [ids, ready]);

  const shown = products?.filter((p) => wishlist.includes(p.id));

  return (
    <div className="wrap min-h-[60vh] py-8 md:py-12">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("Wishlist")}</h1>
      {shown && shown.length === 0 && (
        <div className="mt-6">
          <p className="text-muted">{t("Tap the heart on any shirt to save it here for later.")}</p>
          <Link href="/shop" className="btn btn-ink mt-5">{t("Browse shirts")}</Link>
        </div>
      )}
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {shown?.map((p) => (
          <article key={p.id} className="card relative">
            <div className="card-media">
              <Link href={`/product/${p.slug}`} aria-label={p.name} className="absolute inset-0">
                {p.images[0] ? (
                  <div className="view photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0]} alt={p.name} />
                  </div>
                ) : (
                  <div className="view"><ProductTee style={p.style} color={p.hex} art={p.art} title={p.name} /></div>
                )}
              </Link>
              <WishButton id={p.id} name={p.name} className="absolute right-2 top-2" />
            </div>
            <div className="mt-3 flex justify-between gap-3 text-base font-semibold">
              <Link href={`/product/${p.slug}`} className="min-w-0 truncate hover:underline">{p.name}</Link>
              <span className="shrink-0">{formatTaka(p.price)}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
