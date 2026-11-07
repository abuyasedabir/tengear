import { AddedToast } from "@/components/AddedToast";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CartProvider } from "@/lib/cart";
import { getSettings } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      {settings.announcement.active && settings.announcement.text && (
        <div className="bg-signal px-4 py-2.5 text-center text-sm font-bold lg:text-base text-ink">{settings.announcement.text}</div>
      )}
      <Nav />
      <main>{children}</main>
      <Footer settings={settings} />
      <AddedToast />
      <WhatsAppButton number={settings.store.whatsapp} />
    </CartProvider>
  );
}
