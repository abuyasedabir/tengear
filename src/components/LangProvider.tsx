"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useTransition } from "react";
import { LANG_COOKIE, makeT, type Lang, type T } from "@/lib/i18n";

const Ctx = createContext<{ lang: Lang; t: T }>({ lang: "en", t: makeT("en") });

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(lang) }), [lang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx).t;
export const useLang = () => useContext(Ctx).lang;

/** English ⇄ বাংলা. Remembered for a year on this device. */
export function LangSwitch({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const pick = (next: Lang) => {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    start(() => router.refresh());
  };
  const base = tone === "dark" ? "bg-black/20 text-white" : "bg-bone-2 text-ink";
  const on = tone === "dark" ? "bg-white text-leaf shadow" : "bg-leaf text-white shadow";
  return (
    <div role="group" aria-label="Language / ভাষা" className={`inline-flex items-center rounded-full p-1 text-[13px] font-bold ${base} ${pending ? "opacity-70" : ""} ${className}`}>
      <button type="button" onClick={() => pick("en")} aria-pressed={lang === "en"} className={`rounded-full px-2.5 py-1 transition-all ${lang === "en" ? on : "opacity-80 hover:opacity-100"}`}>EN</button>
      <button type="button" onClick={() => pick("bn")} aria-pressed={lang === "bn"} lang="bn" className={`rounded-full px-2.5 py-1 transition-all ${lang === "bn" ? on : "opacity-80 hover:opacity-100"}`}>বাংলা</button>
    </div>
  );
}
