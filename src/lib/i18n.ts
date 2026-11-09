import { BN } from "./i18n-bn";

/**
 * Two languages. English text is the key: t("Add to cart") gives the Bangla line when the visitor chose Bangla,
 * and falls back to the English when a line has no translation yet, so nothing ever shows up blank.
 */
export type Lang = "en" | "bn";
export const LANG_COOKIE = "lang";

export type T = (text: string, vars?: Record<string, string | number>) => string;

export function makeT(lang: Lang): T {
  return (text, vars) => {
    let out = lang === "bn" ? (BN[text] ?? text) : text;
    if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
    return out;
  };
}

/** Price lines are built in English ("Style: Oversized", "Front: 2 extra elements"); this translates each part. */
export function translateLine(t: T, label: string): string {
  const extra = label.match(/^(Front|Back): (\d+) extra elements?$/);
  if (extra) return t("{side}: {n} extra element(s)", { side: t(extra[1]), n: extra[2] });
  const upload = label.match(/^Your artwork setup × (\d+)$/);
  if (upload) return t("Your artwork setup × {n}", { n: upload[1] });
  const idx = label.indexOf(": ");
  if (idx > 0) return `${t(label.slice(0, idx))}: ${t(label.slice(idx + 2))}`;
  return t(label);
}
