import { AddedToast } from "@/components/AddedToast";
import { Footer } from "@/components/Footer";
import { MobileTabBar } from "@/components/MobileTabBar";
import { Nav } from "@/components/Nav";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { LangProvider } from "@/components/LangProvider";
import Link from "next/link";
import { currentAdminId } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { getLang, getT } from "@/lib/i18n-server";
import { getCategories, getCollections, getSettings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories, collections, lang, t, isAdmin] = await Promise.all([
    getSettings(),
    getCategories(),
    getCollections(),
    getLang(),
    getT(),
    currentAdminId().then((id) => id != null).catch(() => false),
  ]);
  return (
    <LangProvider lang={lang}>
    <CartProvider>
      {isAdmin && (
        <div className="bg-ink text-bone">
          <div className="wrap flex h-9 items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2 truncate text-bone/75"><span className="h-2 w-2 shrink-0 rounded-full bg-signal" aria-hidden="true" />{t("Signed in as admin")}</span>
            <Link href="/admin" className="shrink-0 font-semibold text-signal hover:underline">{t("Open admin panel")} →</Link>
          </div>
        </div>
      )}
      {settings.announcement.active && settings.announcement.text && (
        <div className="bg-signal px-4 py-2.5 text-center text-sm font-bold lg:text-base text-ink">{settings.announcement.text}</div>
      )}
      <Nav isAdmin={isAdmin} />
      <main>{children}</main>
      <Footer settings={settings} isAdmin={isAdmin} />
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
