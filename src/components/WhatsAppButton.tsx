"use client";

import { usePathname } from "next/navigation";
import { IconWhatsApp } from "./icons";
import { useT } from "./LangProvider";
import { waDigits } from "@/lib/bd";

/** Floating chat button. Many Bangladeshi shoppers prefer to ask a quick question on WhatsApp before ordering. */
export function WhatsAppButton({ number }: { number: string }) {
  const pathname = usePathname();
  const t = useT();
  const digits = waDigits(number);
  // Keep the studio canvas and checkout free of distractions.
  if (!digits || pathname.startsWith("/studio") || pathname.startsWith("/checkout")) return null;

  const text = encodeURIComponent("Hi TenGear, I have a question about an order.");
  return (
    <a
      href={`https://wa.me/${digits}?text=${text}`}
      target="_blank"
      rel="noopener"
      aria-label={t("Chat with us on WhatsApp")}
      className="group fixed bottom-6 right-6 z-40 hidden h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-[#073E21] shadow-xl transition-transform hover:scale-105 lg:flex"
    >
      <IconWhatsApp className="h-7 w-7" />
      <span className="hidden text-base font-bold md:inline">{t("Chat with us")}</span>
    </a>
  );
}
