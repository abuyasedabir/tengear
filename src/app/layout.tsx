import type { Metadata, Viewport } from "next";
import { Archivo, DM_Mono, Hind_Siliguri, Montserrat } from "next/font/google";
import "./globals.css";
import { getLang } from "@/lib/i18n-server";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const mont = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-mont", display: "swap" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dmmono", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali"], weight: ["500", "700"], variable: "--font-hind", display: "swap", preload: false });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "TenGear | Custom T-Shirts, Designed by You", template: "%s | TenGear" },
  description:
    "Design your own T-shirt online with a live preview, or shop original graphic tees. Made in Kushtia and delivered across Bangladesh with Cash on Delivery.",
  keywords: ["custom t-shirt Bangladesh", "t-shirt design online", "graphic tees Bangladesh", "TenGear", "Kushtia"],
  openGraph: { siteName: "TenGear", type: "website", locale: "en_BD" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#386b3a", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${archivo.variable} ${mont.variable} ${dmMono.variable} ${hind.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
