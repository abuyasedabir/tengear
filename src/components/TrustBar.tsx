import Link from "next/link";
import { IconCash, IconEye, IconSwap, IconTruck } from "./icons";

/**
 * The four promises Bangladeshi shoppers look for before ordering online: pay on delivery, reach,
 * a way out if something is wrong, and confidence the shirt matches the picture.
 */
export function TrustBar({ compact = false }: { compact?: boolean }) {
  const items = [
    { icon: IconCash, title: "Cash on Delivery", body: "Pay when your shirt arrives." },
    { icon: IconTruck, title: "All 64 districts", body: "Delivered to your door, anywhere in Bangladesh." },
    { icon: IconSwap, title: "Easy replacement", body: "Damaged, misprinted or wrong size? We replace it.", href: "/policies#returns" },
    { icon: IconEye, title: "What you see is what we print", body: "Your live preview is the shirt we make." },
  ];

  if (compact) {
    return (
      <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-2.5">
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-signal-2" />
            <span><b className="block">{title}</b><span className="text-ink/70">{body}</span></span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-label="Why shop with TenGear" className="border-b border-ink/10 bg-bone">
      <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-6 py-8 md:py-10 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body, href }) => (
          <li key={title} className="flex items-start gap-3 md:gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-signal md:h-12 md:w-12">
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <b className="block text-base leading-tight md:text-lg">{title}</b>
              <span className="mt-1 block text-sm text-ink/70 md:text-[15px]">
                {body}
                {href && <> <Link href={href} className="underline underline-offset-2">Details</Link></>}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
