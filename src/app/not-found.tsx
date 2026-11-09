import Link from "next/link";
import { getT } from "@/lib/i18n-server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="flex min-h-screen flex-col items-start justify-center bg-ink px-6 text-bone md:px-16">
      <p className="spec text-bone/60">{t("Error 404")}</p>
      <h1 className="display mt-3 text-[clamp(2.25rem,6vw,4rem)]">{t("Lost the thread")}</h1>
      <p className="mt-4 max-w-md text-bone/70">{t("We couldn't find that page. It may have moved, or the link may be wrong.")}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="btn btn-signal">{t("Go home")}</Link>
        <Link href="/shop" className="btn btn-line-light">{t("Shop shirts")}</Link>
      </div>
    </main>
  );
}
