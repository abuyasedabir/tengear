import { cookies } from "next/headers";
import { LANG_COOKIE, makeT, type Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return value === "bn" ? "bn" : "en";
}

export async function getT() {
  return makeT(await getLang());
}
