import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductBuy } from "@/components/ProductBuy";
import { ProductCard } from "@/components/ProductCard";
import { IconStar } from "@/components/icons";
import { getT } from "@/lib/i18n-server";
import { getCategories, getOptions, getProductBySlug, getProducts, getSettings, getTestimonials } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description || `${product.name} from TenGear. ৳${product.price}, Cash on Delivery across Bangladesh.`,
    alternates: { canonical: `/product/${product.slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [t, options, categories, settings, reviews] = await Promise.all([getT(), getOptions(), getCategories(), getSettings(), getTestimonials()]);
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const category = categories.find((c) => c.id === product.categoryId);
  const related = (await getProducts({ category: category?.slug, limit: 5 })).filter((p) => p.id !== product.id).slice(0, 4);

  const sizes = options.sizes.filter((s) => product.sizes.includes(s.key));
  const fabric = options.fabrics.find((f) => f.key === product.fabric);
  const style = options.styles.find((s) => s.key === product.style);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.code,
    description: product.description,
    brand: { "@type": "Brand", name: "TenGear" },
    image: product.images,
    offers: { "@type": "Offer", price: product.price, priceCurrency: "BDT", availability: "https://schema.org/InStock", url: `/product/${product.slug}` },
  };

  return (
    <div className="wrap py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label={t("Breadcrumb")} className="spec mb-5 flex flex-wrap gap-2 text-muted">
        <Link href="/shop" className="hover:text-ink">{t("Shop")}</Link>
        {category && <><span>/</span><Link href={`/shop?category=${category.slug}`} className="hover:text-ink">{category.name}</Link></>}
        <span>/</span><span className="text-ink">{product.code}</span>
      </nav>

      <ProductBuy
        product={product}
        sizes={sizes.map((s) => ({ key: s.key, label: s.label, priceDelta: s.priceDelta, value: s.value }))}
        fabricLabel={fabric?.label ?? ""}
        fabricNote={fabric?.value ?? ""}
        styleLabel={style?.label ?? ""}
        shippingEta={settings.shipping.eta}
        shipping={settings.shipping}
        returnsNote={settings.policies.returns}
        whatsapp={settings.store.whatsapp}
        siteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? ""}
      />

      {/* Shop-wide reviews from Admin > Banners & reviews (sample reviews stay hidden on the live site) */}
      {reviews.length > 0 && (
        <section className="mt-14 rounded-3xl bg-bone-2 p-5 md:p-8" aria-labelledby="reviews-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="reviews-title" className="text-[24px] font-bold md:text-[28px]">{t("What our customers say")}</h2>
              <p className="mt-1 flex items-center gap-2 text-[15px] text-muted">
                <span className="flex gap-0.5 text-[#e0a526]" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <IconStar key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "" : "opacity-25"}`} />)}</span>
                {t("{avg} out of 5 from {n} reviews", { avg: avg.toFixed(1), n: reviews.length })}
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <figure key={r.id} className="lift flex flex-col justify-between gap-5 rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
                <div>
                  <div className="flex gap-0.5 text-[#e0a526]" aria-label={t("{n} out of 5 stars", { n: r.rating })}>
                    {Array.from({ length: 5 }, (_, i) => <IconStar key={i} className={`h-4 w-4 ${i < r.rating ? "" : "opacity-25"}`} />)}
                  </div>
                  <blockquote className="mt-3 text-[15.5px] leading-relaxed">“{r.quote}”</blockquote>
                </div>
                <figcaption className="flex items-center gap-3 text-sm">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-leaf font-bold text-white" aria-hidden="true">{r.name.trim().charAt(0).toUpperCase()}</span>
                  <span><b>{r.name}</b>{r.location && <span className="block text-muted">{r.location}</span>}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16 border-t border-ink/15 pt-10">
          <h2 className="display text-[clamp(2.25rem,6vw,4rem)]">{t("You might also like")}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
