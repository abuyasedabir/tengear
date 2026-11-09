import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { IconArrow } from "@/components/icons";
import { getT } from "@/lib/i18n-server";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Our Story", description: "TenGear is a custom T-shirt brand from Kushtia, Bangladesh." };

export default async function AboutPage() {
  const [t, { about }] = await Promise.all([getT(), getSettings()]);
  return (
    <>
      <section className="bg-ink text-bone">
        <div className="wrap py-16 md:py-28">
          <p className="spec text-bone/60">{t("Our story")} · {t("Kushtia, Bangladesh")}</p>
          <h1 className="display mt-5 max-w-6xl text-[clamp(2.25rem,6vw,4rem)]">{about.heading}</h1>
        </div>
      </section>
      <section className="wrap grid gap-10 py-14 md:grid-cols-2 md:py-24">
        <div className="relative min-h-[420px] overflow-hidden md:min-h-[640px]">
          <Image src="/brand/hem-stack.webp" alt="TenGear T-shirts stacked to show the printed hem" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center">
          <div className="prose-tg max-w-xl text-lg leading-relaxed">
            {about.body.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <Link href="/studio" className="btn btn-signal">{t("Design your own")} <IconArrow /></Link>
            <Link href="/shop" className="btn btn-line">{t("Shop the collection")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
