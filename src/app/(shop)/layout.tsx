import { AddedToast } from "@/components/AddedToast";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Nav } from "@/components/Nav";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LangProvider } from "@/components/LangProvider";
import { currentAdminId } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { getLang } from "@/lib/i18n-server";
import { getCategories, getCollections, getOptions, getProducts, getSettings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, collections, lang, isAdmin, options, newest] = await Promise.all([
    getSettings(),
    getCategories(),
    getCollections(),
    getLang(),
    currentAdminId().then((id) => id != null).catch(() => false),
    getOptions(),
    getProducts({ flag: "new", limit: 4 }),
  ]);
  const navData = {
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
    collections: collections.map((c) => ({ slug: c.slug, name: c.name })),
    colors: options.colors.map((c) => ({ key: c.key, label: c.label, hex: c.value })),
    styles: options.styles.map((s) => ({ key: s.key, label: s.label })),
    newest: newest.map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.images[0], style: p.style, hex: p.hex, art: p.art })),
  };
  return (
    <LangProvider lang={lang}>
    <CartProvider>
      {settings.announcement.active && settings.announcement.text && (
        <div className="bg-signal px-4 py-2.5 text-center text-sm font-bold lg:text-base text-ink">{settings.announcement.text}</div>
      )}
      <Nav isAdmin={isAdmin} data={navData} />
      <main>{children}</main>
      <Footer settings={settings} />
      <AddedToast />
      <WhatsAppButton number={settings.store.whatsapp} />
      {/* Room so the phone tab bar never covers the end of the page */}
      <div aria-hidden="true" className="h-[calc(116px+env(safe-area-inset-bottom))] bg-bone-2 lg:hidden" />
      <MobileTabBar
        whatsapp={settings.store.whatsapp}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        collections={collections.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </CartProvider>
    </LangProvider>
  );
}
