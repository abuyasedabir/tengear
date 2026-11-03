import Image from "next/image";
import Link from "next/link";
import { DesignTeaser } from "@/components/home/DesignTeaser";
import { Hero } from "@/components/home/Hero";
import { IconArrow, IconStar } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductTee } from "@/components/Tee";
import { contrastColor } from "@/lib/design";
import { getBanners, getCollections, getGraphics, getOptions, getProducts, getSettings, getSocialPosts, getTestimonials } from "@/lib/store";

export const revalidate = 300;

const WHY = [
  ["See it before you buy", "Every change appears on the shirt instantly, front and back. What you approve is what we print."],
  ["Made for one, or for fifty", "There's no minimum order. One shirt with your name, or a matching set for the whole team."],
  ["Your choice of fabric", "Pick the weight that suits you, from everyday combed cotton to thick heavyweight."],
  ];

const TICKER = "Ten Gear - make your own design";

export default async function HomePage() {
  const [settings, options, graphics, collections, featured, bestsellers, newest, banners, reviews, social] = await Promise.all([
    getSettings(),
    getOptions(),
    getGraphics(),
    getCollections(),
    getProducts({ flag: "featured", limit: 6 }),
    getProducts({ flag: "bestseller", limit: 8 }),
    getProducts({ flag: "new", limit: 4 }),
    getBanners(),
    getTestimonials(),
    getSocialPosts(),
  ]);

  const swatches = options.colors.map((c) => ({ key: c.key, label: c.label, hex: c.value }));
  const heroSwatches = swatches.filter((c) => ["ink", "bone", "sage", "sand", "bottle"].includes(c.key));
  const collectionTiles = await Promise.all(
    collections.slice(0, 3).map(async (c) => ({ collection: c, lead: (await getProducts({ collection: c.slug, limit: 1 }))[0] })),
  );
  const heroGraphic = graphics.find((g) => g.name === "TenGear Mark") ?? graphics[0];
  const [banner] = banners;
  const mobilePay = [settings.payments.bkash.number && "bKash", settings.payments.nagad.number && "Nagad"].filter(Boolean).join(" or ");
  const why = [...WHY, ["Pay the way you like", `Cash on Delivery across all 64 districts${mobilePay ? `, or pay ahead with ${mobilePay}` : ""}.`]];

  return (
    <>
      <Hero hero={settings.hero} swatches={heroSwatches.length ? heroSwatches : swatches.slice(0, 5)} graphicId={heroGraphic?.id ?? 1} />

      <div className="overflow-hidden border-b border-ink/10 bg-bone py-3" aria-hidden="true">
        <div className="ticker">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="display flex items-center gap-6 pr-6 text-2xl">
              {TICKER} <span className="h-2.5 w-2.5 rounded-full bg-signal" />
            </span>
          ))}
        </div>
      </div>

      {/* Brand photography */}
      <section className="grid bg-ink text-bone md:grid-cols-2">
        <div className="relative min-h-[420px] md:min-h-[720px]">
          <Image src="/brand/hem-stack.webp" alt="TenGear T-shirts stacked in white, black, sand and sage, showing the printed TenGear hem" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="reveal relative flex flex-col justify-center overflow-hidden px-4 py-14 md:px-12 lg:px-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/badge-light.svg" alt="" width={120} height={120} loading="lazy" className="mb-8 h-24 w-24 md:h-28 md:w-28" />
          <h2 className="display text-[clamp(3.5rem,7vw,7.5rem)]">{settings.store.tagline}</h2>
          <p className="mt-5 max-w-md text-bone/75">Gear Up Your Style With TenGear. Soft, heavy oversized tees, finished with our name on the hem.</p>
          <Link href="/shop" className="btn btn-line-light mt-8 self-start">Shop the collection <IconArrow /></Link>
        </div>
      </section>

      {/* Collections */}
      <section className="wrap py-16 md:py-24">
        <Heading eyebrow="Collections" title="Pick your signal" href="/shop" cta="All products" />
        <div className="mt-8 grid gap-3 md:grid-cols-12">
          {collectionTiles.map(({ collection, lead }, i) => (
            <Link
              key={collection.id}
              href={`/shop?collection=${collection.slug}`}
              className={`reveal group relative flex min-h-[420px] overflow-hidden md:min-h-[600px] ${i === 0 ? "bg-ink text-bone md:col-span-6" : i === 1 ? "bg-bone-2 text-ink md:col-span-3" : "bg-signal text-ink md:col-span-3"}`}
            >
              {lead?.images[0] ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={lead.images[0]} alt={lead.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                </>
              ) : lead && (
                <div className="absolute inset-0 flex items-center justify-center p-6 pb-24 transition-transform duration-700 ease-out-soft group-hover:scale-105">
                  <ProductTee style={lead.style} color={i === 0 ? (lead.swatches.find((c) => contrastColor(c.hex) === "#111111")?.hex ?? lead.hex) : lead.hex} art={lead.art} className="h-full w-full" title={lead.name} />
                </div>
              )}
              <div className={`relative mt-auto w-full p-5 ${lead?.images[0] ? "text-white" : ""}`}>
                <h3 className="display text-[clamp(2.75rem,4.5vw,4.5rem)]">{collection.name}</h3>
                <p className="mt-2 flex items-center justify-between gap-2 text-sm opacity-90">{collection.tagline} <IconArrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <DesignTeaser swatches={swatches.slice(0, 7)} />

      {/* Best sellers */}
      <section className="py-16 md:py-24">
        <div className="wrap"><Heading eyebrow="Most wanted" title="Best sellers" href="/shop?flag=bestseller" cta="See them all" /></div>
        <div className="no-scrollbar rail mt-8 flex snap-x gap-3 overflow-x-auto">
          {bestsellers.map((p) => (
            <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[40vw] lg:w-[24vw] 2xl:w-[400px]"><ProductCard product={p} /></div>
          ))}
        </div>
      </section>

      {/* Promotional banner */}
      {banner && (
        <section className={`${banner.theme === "bottle" ? "bg-bottle text-bone" : banner.theme === "ink" ? "bg-ink text-bone" : banner.theme === "bone" ? "bg-bone-2 text-ink" : "bg-signal text-ink"} relative overflow-hidden`}>
          {banner.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={banner.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          )}
          <div className="wrap relative flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-end md:py-20">
            <div className="reveal">
              {banner.eyebrow && <p className="spec opacity-80">{banner.eyebrow}</p>}
              <h2 className="display mt-3 max-w-4xl text-[clamp(3.25rem,8vw,8rem)]">{banner.title}</h2>
              {banner.subtitle && <p className="mt-4 max-w-xl opacity-90">{banner.subtitle}</p>}
            </div>
            {banner.ctaLabel && <Link href={banner.ctaHref} className="btn shrink-0 bg-ink text-bone hover:bg-bone hover:text-ink">{banner.ctaLabel} <IconArrow /></Link>}
          </div>
        </section>
      )}

      {/* New arrivals + Featured */}
      <section className="wrap py-16 md:py-24">
        <Heading eyebrow="Just landed" title="New arrivals" href="/shop?flag=new" cta="Shop new" />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4">
          {newest.map((p) => <div key={p.id} className="reveal"><ProductCard product={p} /></div>)}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="wrap pb-16 md:pb-24">
          <Heading eyebrow="Staff picks" title="Featured" href="/shop?flag=featured" cta="See all" />
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3">
            {featured.slice(0, 3).map((p) => <div key={p.id} className="reveal"><ProductCard product={p} /></div>)}
          </div>
        </section>
      )}

      {/* Why TenGear */}
      <section className="bg-ink text-bone">
        <div className="wrap grid gap-10 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <p className="spec text-bone/60">Why TenGear</p>
            <h2 className="display mt-4 text-[clamp(3.25rem,6.5vw,6.5rem)]">Every shirt has a spec.</h2>
          </div>
          <dl className="md:col-span-7">
            {why.map(([title, body], i) => (
              <div key={title} className="reveal grid gap-1 border-t border-bone/20 py-5 sm:grid-cols-[3rem_1fr_1.3fr] sm:gap-4">
                <span className="spec pt-1 text-signal">0{i + 1}</span>
                <dt className="text-lg font-bold">{title}</dt>
                <dd className="text-sm leading-relaxed text-bone/70">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Reviews: only shown when there are reviews to show */}
      {reviews.length > 0 && (
        <section className="wrap py-16 md:py-24">
          <Heading eyebrow="Customer reviews" title="Word gets around" />
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <figure key={r.id} className="reveal flex flex-col justify-between gap-8 bg-bone-2 p-6">
                <div>
                  <div className="flex gap-0.5 text-signal" aria-label={`${r.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, i) => <IconStar key={i} className={`h-4 w-4 ${i < r.rating ? "" : "opacity-20"}`} />)}
                  </div>
                  <blockquote className="mt-4 text-lg font-medium leading-snug">“{r.quote}”</blockquote>
                </div>
                <figcaption className="text-sm"><b>{r.name}</b>{r.location && <span className="text-muted"> · {r.location}</span>}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Social */}
      {social.length > 0 && (
        <section className={`wrap pb-16 md:pb-24 ${reviews.length === 0 ? "pt-16 md:pt-24" : ""}`}>
          <Heading eyebrow="Follow along" title="Up close" href={settings.store.instagram || undefined} cta={settings.store.instagram ? "Follow us" : undefined} external />
          <div className="mt-8 grid grid-cols-2 gap-1.5 md:grid-cols-6">
            {social.slice(0, 6).map((post, i) => {
              const href = post.href || settings.store.instagram || (post.product ? `/product/${post.product.slug}` : "/shop");
              return (
                <a key={post.id} href={href} className={`group relative block aspect-square overflow-hidden ${["bg-ink", "bg-signal", "bg-bone-2", "bg-bottle", "bg-bone-3", "bg-ink-2"][i % 6]}`} aria-label={post.caption || post.product?.name || "TenGear post"}>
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

function Heading({ eyebrow, title, href, cta, external }: { eyebrow: string; title: string; href?: string; cta?: string; external?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="spec text-muted">{eyebrow}</p>
        <h2 className="display mt-3 text-[clamp(3rem,7vw,7rem)]">{title}</h2>
      </div>
      {href && cta && (
        external ? (
          <a href={href} target="_blank" rel="noopener" className="mb-2 hidden shrink-0 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline sm:flex">{cta} <IconArrow className="h-4 w-4" /></a>
        ) : (
          <Link href={href} className="mb-2 hidden shrink-0 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline sm:flex">{cta} <IconArrow className="h-4 w-4" /></Link>
        )
      )}
    </div>
  );
}
