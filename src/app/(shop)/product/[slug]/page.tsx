import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductBuy } from "@/components/ProductBuy";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getOptions, getProductBySlug, getProducts, getSettings } from "@/lib/store";

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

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

  const [options, categories, settings] = await Promise.all([getOptions(), getCategories(), getSettings()]);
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
      <nav aria-label="Breadcrumb" className="spec mb-5 flex flex-wrap gap-2 text-muted">
        <Link href="/shop" className="hover:text-ink">Shop</Link>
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
      />

      {related.length > 0 && (
        <section className="mt-20 border-t border-ink/15 pt-10">
          <h2 className="display text-[clamp(2.75rem,6vw,5rem)]">You might also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
