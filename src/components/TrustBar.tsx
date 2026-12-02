"use client";

import Link from "next/link";
import { useT } from "./LangProvider";
import { IconCash, IconEye, IconSwap, IconTruck } from "./icons";

/**
 * The four promises Bangladeshi shoppers look for before ordering online: pay on delivery, reach,
 * a way out if something is wrong, and confidence the shirt matches the picture.
 */
export function TrustBar({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const items = [
    { icon: IconCash, title: t("Cash on Delivery"), body: t("Pay when your shirt arrives.") },
    { icon: IconTruck, title: t("All 64 districts"), body: t("Delivered to your door, anywhere in Bangladesh.") },
    { icon: IconSwap, title: t("Easy replacement"), body: t("Damaged, misprinted or wrong size? We replace it."), href: "/policies#returns" },
    { icon: IconEye, title: t("What you see is what we print"), body: t("Your live preview is the shirt we make.") },
  ];

  if (compact) {
    return (
      <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pale text-leaf"><Icon className="h-[18px] w-[18px]" /></span>
            <span><b className="block">{title}</b><span className="text-ink-soft">{body}</span></span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-label={t("Why shop with TenGear")} className="py-6 md:py-10">
      <ul className="wrap grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body, href }) => (
          <li key={title} className="flex flex-col items-start gap-3 lift rounded-2xl bg-bone-2 p-4 sm:flex-row md:gap-4 md:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf text-white shadow-[0_4px_10px_rgb(47_101_52/0.35)] md:h-12 md:w-12">
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <b className="block text-base leading-tight md:text-lg">{title}</b>
              <span className="mt-1 block text-[14px] leading-relaxed text-ink-soft md:text-[15px]">
                {body}
                {href && <> <Link href={href} className="font-semibold text-leaf underline underline-offset-2 hover:no-underline">{t("Details")}</Link></>}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
