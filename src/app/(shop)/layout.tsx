import { AddedToast } from "@/components/AddedToast";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Nav } from "@/components/Nav";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LangProvider } from "@/components/LangProvider";
import { CartProvider } from "@/lib/cart";
import { getLang } from "@/lib/i18n-server";
import { getCategories, getCollections, getSettings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, collections, lang] = await Promise.all([getSettings(), getCategories(), getCollections(), getLang()]);
  return (
    <LangProvider lang={lang}>
    <CartProvider>
      {settings.announcement.active && settings.announcement.text && (
        <div className="bg-signal px-4 py-2.5 text-center text-sm font-bold lg:text-base text-ink">{settings.announcement.text}</div>
      )}
      <Nav />
      <main>{children}</main>
      <Footer settings={settings} />
      <AddedToast />
      <WhatsAppButton number={settings.store.whatsapp} />
      {/* Room so the phone tab bar never covers the end of the page */}
      <div aria-hidden="true" className="h-[calc(76px+env(safe-area-inset-bottom))] lg:hidden" />
      <MobileTabBar
        whatsapp={settings.store.whatsapp}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        collections={collections.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </CartProvider>
    </LangProvider>
  );
}
