"use client";

import { usePathname } from "next/navigation";
import { IconWhatsApp } from "./icons";

/** Floating chat button. Many Bangladeshi shoppers prefer to ask a quick question on WhatsApp before ordering. */
export function WhatsAppButton({ number }: { number: string }) {
  const pathname = usePathname();
  const digits = number.replace(/\D/g, "");
  // The studio and checkout have their own buttons along the bottom on phones.
  if (!digits || pathname.startsWith("/studio") || pathname.startsWith("/checkout")) return null;

  const text = encodeURIComponent("Hi TenGear, I have a question about an order.");
  return (
    <a
      href={`https://wa.me/${digits}?text=${text}`}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-24 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-[#073E21] shadow-xl transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
    >
      <IconWhatsApp className="h-7 w-7" />
      <span className="hidden text-base font-bold md:inline">Chat with us</span>
    </a>
  );
}
