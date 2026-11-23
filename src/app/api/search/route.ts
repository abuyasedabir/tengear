import { NextResponse } from "next/server";
import { BN } from "@/lib/i18n-bn";
import { getCategories, getCollections, getProducts, searchTerms } from "@/lib/store";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ products: [], links: [] });

  const terms = searchTerms(q).map((t) => t.toLowerCase());
  const hit = (name: string) => {
    const en = name.toLowerCase();
    return terms.some((t) => en.includes(t)) || (BN[name] ?? "").includes(q);
  };

  const [products, categories, collections] = await Promise.all([getProducts({ q, limit: 24 }), getCategories(), getCollections()]);
  return NextResponse.json({
    products: products
      .map((p, i) => ({ p, rank: (terms.some((t) => p.name.toLowerCase().includes(t)) ? 0 : 1000) + i }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 6)
      .map(({ p }) => p)
      .map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.images[0], style: p.style, hex: p.hex, art: p.art })),
    links: [
      ...categories.filter((c) => hit(c.name)).map((c) => ({ href: `/shop?category=${c.slug}`, name: c.name, kind: "Category" })),
      ...collections.filter((c) => hit(c.name)).map((c) => ({ href: `/shop?collection=${c.slug}`, name: c.name, kind: "Collection" })),
    ].slice(0, 4),
  });
}
