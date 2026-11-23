import Link from "next/link";
import { PopularSlider } from "@/components/home/PopularSlider";
import { ProductTabs } from "@/components/home/ProductTabs";
import { QuickDesigner } from "@/components/home/QuickDesigner";
import { IconArrow, IconStar } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductTee } from "@/components/Tee";
import { TrustBar } from "@/components/TrustBar";
import { getT } from "@/lib/i18n-server";
import { getBanners, getCategories, getCollections, getGraphics, getOptions, getProducts, getSettings, getSocialPosts, getTestimonials } from "@/lib/store";

/** Colours offered in the quick designer, in the demo's order. */
const DESIGNER_COLORS = ["ink", "bone", "bottle", "sand", "maroon"];

export default async function HomePage() {
  const [t, settings, options, graphics, categories, collections, featured, bestsellers, newest, banners, reviews, social] = await Promise.all([
    getT(),
    getSettings(),
    getOptions(),
    getGraphics(),
    getCategories(),
    getCollections(),
    getProducts({ flag: "featured", limit: 8 }),
    getProducts({ flag: "bestseller", limit: 8 }),
    getProducts({ flag: "new", limit: 8 }),
    getBanners(),
    getTestimonials(),
    getSocialPosts(),
  ]);

  const swatches = options.colors.map((c) => ({ key: c.key, label: c.label, hex: c.value }));
  const designerSwatches = DESIGNER_COLORS.flatMap((k) => swatches.filter((c) => c.key === k));
  const designs = graphics.filter((g) => g.svg).map((g) => ({ id: g.id, name: g.name, category: g.category }));

  // Photographed products first, then the best sellers and featured shirts.
  const seen = new Set<number>();
  const popular = [...newest, ...bestsellers, ...featured]
    .sort((a, b) => Number(b.images.length > 0) - Number(a.images.length > 0))
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .slice(0, 6)
    .map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.images[0], style: p.style, hex: p.hex, art: p.art }));

  const collectionTiles = await Promise.all(
    collections.slice(0, 3).map(async (c) => ({ collection: c, lead: (await getProducts({ collection: c.slug, limit: 1 }))[0] })),
  );
  const categoryTiles = await Promise.all(
    categories.slice(0, 6).map(async (c) => ({ category: c, lead: (await getProducts({ category: c.slug, limit: 1 }))[0] })),
  );
  const [banner] = banners;
  // The admin banner often already promotes bulk orders; don't say it twice.
  const bannerIsBulk = !!banner?.ctaHref?.startsWith("/bulk");
  const avg = reviews.length ? Math.round((reviews.reduce((n, r) => n + r.rating, 0) / reviews.length) * 10) / 10 : 0;

  return (
    <>
      <QuickDesigner swatches={designerSwatches.length ? designerSwatches : swatches.slice(0, 5)} designs={designs} />

      <PopularSlider slides={popular} />

      {/* Shop by category */}
      {categoryTiles.length > 0 && (
        <section className="wrap pt-6 md:pt-10" aria-labelledby="home-cats">
          <div className="flex items-end justify-between gap-4">
            <h2 id="home-cats" className="text-[24px] font-bold md:text-[34px]">{t("Shop by category")}</h2>
            <Link href="/shop" className="group flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-leaf"><span className="link-u">{t("All products")}</span> <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
          <ul className="-mx-4 mt-5 no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0">
            {categoryTiles.map(({ category, lead }) => (
              <li key={category.id} className="w-[38%] shrink-0 snap-start sm:w-[24%] md:w-auto">
                <Link href={`/shop?category=${category.slug}`} className="group block text-center">
                  <span className="block aspect-square overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#eef3ec,#dfe8dc)] ring-1 ring-ink/5 transition-[box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] group-hover:-translate-y-1 group-hover:shadow-[var(--shadow-lift)] group-hover:ring-2 group-hover:ring-leaf/50">
                    {lead?.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={lead.images[0]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : lead ? (
                      <ProductTee style={lead.style} color={lead.hex} art={lead.art} shadow={false} className="h-full w-full p-3 transition-transform duration-500 group-hover:scale-105" />
                    ) : null}
                  </span>
                  <span className="mt-2.5 block truncate text-[16px] font-semibold transition-colors group-hover:text-leaf md:text-[17px]">{t(category.name)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ProductTabs
        tabs={[
          { key: "new", label: t("New arrivals"), href: "/shop?flag=new", cards: newest.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />) },
          { key: "best", label: t("Top selling"), href: "/shop?flag=bestseller", cards: bestsellers.map((p) => <ProductCard key={p.id} product={p} />) },
          { key: "featured", label: t("Featured"), href: "/shop?flag=featured", cards: featured.map((p) => <ProductCard key={p.id} product={p} />) },
        ]}
      />

      {/* How it works */}
      <section className="wrap pb-10 md:pb-14" aria-labelledby="home-how">
        <div className="rounded-3xl bg-bone-2 p-6 md:p-10">
          <div className="text-center">
            <p className="text-sm font-semibold text-leaf">{t("How it works")}</p>
            <h2 id="home-how" className="display mt-1 text-[clamp(1.6rem,3.5vw,2.5rem)]">{t("Your shirt in three easy steps")}</h2>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: 1, title: t("Pick a shirt"), body: t("Choose a ready-made design or a plain tee in your colour and size.") },
              { n: 2, title: t("Make it yours"), body: t("Add your name, a photo or a design in the studio. You see the preview before you order.") },
              { n: 3, title: t("Pay on delivery"), body: t("We print it and bring it to your door. Pay cash, bKash or Nagad when it arrives.") },
            ].map((step) => (
              <li key={step.n} className="lift flex gap-4 rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)] md:p-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf text-lg font-bold text-white">{step.n}</span>
                <span>
                  <span className="block text-[19px] font-bold">{step.title}</span>
                  <span className="mt-1 block text-[16px] leading-relaxed text-muted">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/studio" className="btn btn-sky justify-center !rounded-full">{t("Start designing")} <IconArrow className="arrow h-5 w-5" /></Link>
            <Link href="/shop" className="btn justify-center !rounded-full border border-ink/20 bg-white text-ink hover:border-leaf hover:text-leaf">{t("Shop ready-made")}</Link>
          </div>
        </div>
      </section>

      <TrustBar />

      {/* Bulk orders */}
      {!bannerIsBulk && (
      <section className="wrap pt-8 md:pt-12">
        <Link href="/bulk" className="group relative flex flex-col gap-5 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#2f6534,#1f4123)] p-6 text-white shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)] md:flex-row md:items-center md:justify-between md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-sky/20 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold text-signal">{t("Bulk & team orders")}</p>
            <h2 className="display mt-2 text-[clamp(1.75rem,4vw,2.75rem)]">{t("Shirts for your team, batch or office?")}</h2>
            <p className="mt-2 max-w-xl text-white/80">{t("Order {min} or more and save up to {off}%. Free mockup before we print.", { min: settings.bulk.minQty, off: Math.max(0, ...settings.bulk.tiers.map((x) => x.off)) })}</p>
          </div>
          <span className="btn btn-sky relative shrink-0 !rounded-full">{t("Get a bulk quote")} <IconArrow className="arrow h-5 w-5" /></span>
        </Link>
      </section>
      )}

      {/* Collections */}
      {collectionTiles.length > 0 && (
        <section className={`wrap pb-14 md:pb-20 ${bannerIsBulk ? "pt-8 md:pt-12" : "pt-14 md:pt-20"}`}>
          <Heading title={t("Collections")} href="/shop" cta={t("All products")} />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {collectionTiles.map(({ collection, lead }) => (
              <Link key={collection.id} href={`/shop?collection=${collection.slug}`} className="reveal group relative flex min-h-[360px] overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#9b98b5,#56536f)] text-white shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)] md:min-h-[460px]">
                {lead?.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.images[0]} alt={lead.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : lead && (
                  <div className="absolute inset-0 flex items-center justify-center p-6 pb-24 transition-transform duration-700 group-hover:scale-105">
                    <ProductTee style={lead.style} color={lead.hex} art={lead.art} className="h-full w-full" title={lead.name} />
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="relative mt-auto w-full p-5">
                  <h3 className="text-3xl font-bold md:text-4xl">{collection.name}</h3>
                  <p className="mt-1 flex items-center justify-between gap-2 text-[15px] opacity-90">{collection.tagline} <IconArrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Promotional banner */}
      {banner && (
        <section className="wrap pb-14 md:pb-20">
          <div className="relative overflow-hidden rounded-2xl bg-bottle text-white">
            {banner.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={banner.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            )}
            <div className="relative flex flex-col items-start justify-between gap-6 p-7 md:flex-row md:items-end md:p-12">
              <div>
                {banner.eyebrow && <p className="text-sm font-semibold opacity-80">{banner.eyebrow}</p>}
                <h2 className="display mt-2 max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)]">{banner.title}</h2>
                {banner.subtitle && <p className="mt-3 max-w-xl opacity-90">{banner.subtitle}</p>}
              </div>
              {banner.ctaLabel && <Link href={banner.ctaHref} className="btn btn-sky shrink-0">{banner.ctaLabel} <IconArrow /></Link>}
            </div>
          </div>
        </section>
      )}

      {/* Reviews: only shown when there are reviews to show */}
      {reviews.length > 0 && (
        <section className="wrap pb-14 md:pb-20">
          <Heading title={t("Customer reviews")} />
          <p className="mt-3 flex items-center justify-center gap-2 text-[15px] text-muted">
            <span className="flex gap-0.5 text-leaf" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <IconStar key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "" : "opacity-20"}`} />)}</span>
            {t("{avg} out of 5 from {n} reviews", { avg, n: reviews.length })}
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <figure key={r.id} className="reveal lift flex flex-col justify-between gap-6 rounded-3xl bg-bone-2 p-6 shadow-[var(--shadow-soft)]">
                <div>
                  <div className="flex gap-0.5 text-leaf" aria-label={t("{n} out of 5 stars", { n: r.rating })}>
                    {Array.from({ length: 5 }, (_, i) => <IconStar key={i} className={`h-4 w-4 ${i < r.rating ? "" : "opacity-20"}`} />)}
                  </div>
                  <blockquote className="mt-4 text-lg font-medium leading-snug md:text-[19px]">“{r.quote}”</blockquote>
                </div>
                <figcaption className="text-[15px]"><b>{r.name}</b>{r.location && <span className="text-muted"> · {r.location}</span>}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Social */}
      {social.length > 0 && (
        <section className="wrap pb-16 md:pb-24">
          <Heading title={t("Up close")} href={settings.store.instagram || undefined} cta={settings.store.instagram ? t("Follow us") : undefined} external />
          <div className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-6">
            {social.slice(0, 6).map((post) => {
              const href = post.href || settings.store.instagram || (post.product ? `/product/${post.product.slug}` : "/shop");
              return (
                <a key={post.id} href={href} className="group relative block aspect-square overflow-hidden rounded-xl bg-pale" aria-label={post.caption || post.product?.name || "TenGear post"}>
                  {post.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.imageUrl} alt={post.caption} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : post.product ? (
                    <ProductTee style={post.product.style} color={post.product.swatches[1]?.hex ?? post.product.hex} art={post.product.art} viewBox="130 80 340 340" shadow={false} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  ) : null}
                </a>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}

/** Centred title with a thin rule under it, as in the demo. */
function Heading({ title, href, cta, external }: { title: string; href?: string; cta?: string; external?: boolean }) {
  return (
    <div className="text-center">
      <h2 className="title-rule text-[24px] font-bold md:text-[34px]">{title}</h2>
      {href && cta && (
        external ? (
          <a href={href} target="_blank" rel="noopener" className="group mt-3 mx-auto flex w-fit items-center gap-2 text-[15px] font-semibold text-leaf"><span className="link-u">{cta}</span> <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" /></a>
        ) : (
          <Link href={href} className="group mt-3 mx-auto flex w-fit items-center gap-2 text-[15px] font-semibold text-leaf"><span className="link-u">{cta}</span> <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        )
      )}
    </div>
  );
}
