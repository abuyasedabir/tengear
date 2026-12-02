import type { Metadata } from "next";
import Link from "next/link";
import { FilterPanel } from "@/components/FilterPanel";
import { IconClose } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { getT } from "@/lib/i18n-server";
import { getCategories, getCollections, getOptions, getProducts, type ProductFilters } from "@/lib/store";

type Search = Record<string, string | string[] | undefined>;

export const metadata: Metadata = {
  title: "Shop T-Shirts",
  description: "Original graphic tees, oversized fits, long sleeves and polos, delivered across Bangladesh with Cash on Delivery.",
};

const SORTS = [
  ["newest", "Newest"],
  ["popular", "Most popular"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
];
const PRICES = [
  ["0-800", "Under ৳800"],
  ["800-1000", "৳800 to ৳1,000"],
  ["1000-99999", "Over ৳1,000"],
];
const FLAG_TITLES: Record<string, string> = { new: "New arrivals", bestseller: "Best sellers", featured: "Featured" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const raw = await searchParams;
  const get = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string) : undefined);

  const [min, max] = (get("price") ?? "").split("-").map(Number);
  const flag = get("flag");
  const filters: ProductFilters = {
    category: get("category"),
    collection: get("collection"),
    color: get("color"),
    size: get("size"),
    q: get("q")?.slice(0, 80),
    sort: get("sort"),
    min: Number.isFinite(min) ? min : undefined,
    max: Number.isFinite(max) ? max : undefined,
    flag: flag === "new" || flag === "bestseller" || flag === "featured" ? flag : undefined,
  };

  const [t, products, categories, collections, options] = await Promise.all([getT(), getProducts(filters), getCategories(), getCollections(), getOptions()]);

  const current = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) if (typeof v === "string" && v) current.set(k, v);

  const link = (key: string, value?: string) => {
    const next = new URLSearchParams(current);
    if (!value || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const collection = collections.find((c) => c.slug === filters.collection);
  const category = categories.find((c) => c.slug === filters.category);
  const title = filters.q ? `“${filters.q}”` : (collection?.name ?? category?.name ?? (flag && FLAG_TITLES[flag] && t(FLAG_TITLES[flag])) ?? t("All shirts"));
  const sub = collection?.tagline ?? category?.description;
  const color = options.colors.find((c) => c.key === filters.color);
  const size = options.sizes.find((o) => o.key === filters.size);
  const price = PRICES.find(([v]) => v === get("price"));
  // Every filter in use, each removable with one tap.
  const active = [
    filters.q && { key: "q", label: `“${filters.q}”` },
    flag && FLAG_TITLES[flag] && { key: "flag", label: t(FLAG_TITLES[flag]) },
    category && { key: "category", label: t(category.name) },
    collection && { key: "collection", label: t(collection.name) },
    color && { key: "color", label: t(color.label), hex: color.value },
    size && { key: "size", label: `${t("Size")} ${size.label}` },
    price && { key: "price", label: t(price[1]) },
  ].filter(Boolean) as { key: string; label: string; hex?: string }[];
  const hasFilters = active.length > 0;
  const popular = products.length === 0 ? await getProducts({ sort: "popular", limit: 4 }) : [];

  return (
    <div className="wrap py-8 md:py-12">
      <header className="border-b border-ink/15 pb-6">
        <p className="spec text-muted">{products.length === 1 ? t("1 style") : t("{n} styles", { n: products.length })}</p>
        <h1 className="display mt-2 break-words text-[clamp(2.25rem,6vw,4rem)]">{title}</h1>
        {sub && <p className="mt-3 max-w-lg text-[17px] text-ink-soft">{sub}</p>}
      </header>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[230px_minmax(0,1fr)] [&>*]:min-w-0">
        <aside aria-label={t("Filters")}>
          <FilterPanel startOpen={false} labels={[t("Filter"), t("Show"), t("Hide")]} count={active.length}>
              <FilterGroup title={t("Category")}>
                {categories.map((c) => <Chip key={c.id} href={link("category", c.slug)} on={filters.category === c.slug}>{t(c.name)}</Chip>)}
              </FilterGroup>
              <FilterGroup title={t("Collection")}>
                {collections.map((c) => <Chip key={c.id} href={link("collection", c.slug)} on={filters.collection === c.slug}>{t(c.name)}</Chip>)}
              </FilterGroup>
              <FilterGroup title={t("Colour")}>
                <div className="flex flex-wrap gap-1">
                  {options.colors.map((c) => (
                    <Link key={c.key} href={link("color", c.key)} scroll={false} title={t(c.label)} aria-label={t(c.label)} aria-current={filters.color === c.key} className="flex h-9 w-9 items-center justify-center">
                      <span className={`block h-6 w-6 rounded-full border border-ink/25 transition-transform hover:scale-115 ${filters.color === c.key ? "ring-2 ring-ink ring-offset-2 ring-offset-bone" : ""}`} style={{ background: c.value }} />
                    </Link>
                  ))}
                </div>
              </FilterGroup>
              <FilterGroup title={t("Size")}>
                <div className="flex flex-wrap gap-1.5">
                  {options.sizes.map((s) => (
                    <Link key={s.key} href={link("size", s.key)} scroll={false} className={`flex h-9 min-w-10 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors ${filters.size === s.key ? "bg-leaf text-white" : "bg-bone-2 hover:bg-pale max-lg:bg-white"}`}>{s.label}</Link>
                  ))}
                </div>
              </FilterGroup>
              <FilterGroup title={t("Price")}>
                {PRICES.map(([v, label]) => <Chip key={v} href={link("price", v)} on={get("price") === v}>{t(label)}</Chip>)}
              </FilterGroup>
              {hasFilters && <Link href="/shop" className="inline-block text-sm font-semibold underline underline-offset-4">{t("Clear all filters")}</Link>}
          </FilterPanel>
        </aside>

        <div>
          <div className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto">
            <span className="spec shrink-0 text-muted">{t("Sort")}</span>
            {SORTS.map(([v, label]) => {
              const on = (filters.sort ?? "newest") === v;
              const next = new URLSearchParams(current);
              next.set("sort", v);
              return <Link key={v} href={`/shop?${next}`} scroll={false} className={`chip shrink-0 rounded-full px-4 py-2 text-[14px] font-semibold ${on ? "bg-leaf text-white shadow-[0_3px_10px_rgb(47_101_52/0.3)]" : "bg-bone-2 text-ink-soft hover:bg-pale hover:text-ink"}`}>{t(label)}</Link>;
            })}
          </div>

          {hasFilters && (
            <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label={t("Filters")}>
              {active.map((f) => (
                <li key={f.key}>
                  <Link href={link(f.key)} scroll={false} aria-label={t("Remove filter: {name}", { name: f.label })} className="group flex min-h-9 items-center gap-2 rounded-full bg-pale py-1 pl-3 pr-2 text-[14px] font-semibold text-leaf transition-colors hover:bg-signal">
                    {f.hex && <span className="h-3.5 w-3.5 rounded-full border border-ink/25" style={{ background: f.hex }} />}
                    {f.label}
                    <IconClose className="h-4 w-4 opacity-60 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
              <li><Link href="/shop" scroll={false} className="link-u px-1 text-[14px] font-semibold text-muted">{t("Clear all filters")}</Link></li>
            </ul>
          )}

          {products.length === 0 ? (
            <>
            <div className="rounded-3xl bg-bone-2 p-8 text-center md:p-10">
              <h2 className="text-xl font-bold">{t("No shirts match those filters")}</h2>
              <p className="mx-auto mt-2 max-w-sm text-muted">{t("Try removing a filter, or make exactly what you had in mind in the studio.")}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link href="/shop" className="btn btn-line">{t("Clear filters")}</Link>
                <Link href="/studio" className="btn btn-ink">{t("Open the studio")}</Link>
              </div>
            </div>
            {popular.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-5 text-[22px] font-bold">{t("You may like these")}</h2>
                <div className="grid grid-cols-2 gap-x-3 gap-y-8 xl:grid-cols-4">{popular.map((p) => <ProductCard key={p.id} product={p} />)}</div>
              </section>
            )}
            </>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 3} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="spec mb-2 text-muted">{title}</h2>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} aria-current={on} className={`flex min-h-9 items-center justify-between rounded-lg px-2 py-1.5 text-[15px] transition-colors hover:bg-pale ${on ? "bg-pale font-bold text-leaf" : ""}`}>
      {children}
      {on && <span className="h-2 w-2 rounded-full bg-leaf" />}
    </Link>
  );
}
