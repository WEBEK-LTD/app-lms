import type { Lang } from "@/i18n/config";
import type { Says } from "./types";

/** 326 What the admin's actions answer (they write English) in the person's language. */

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function sayer(lang: Lang, says: readonly Says[], fallback: (english: string) => string): (english: string) => string {
  if (lang !== "ar" && lang !== "tr") return fallback;
  const at = lang === "ar" ? 1 : 2;
  const exact = new Map(says.map((s) => [s[0], s[at]]));
  const shaped = says.filter((s) => s[0].includes("{}")).map((s) => ({ like: new RegExp(`^${s[0].split("{}").map(escape).join("(.+?)")}$`, "s"), text: s[at] }));
  return (english) => {
    const found = exact.get(english);
    if (found !== undefined) return found;
    for (const { like, text } of shaped) {
      const m = like.exec(english);
      if (!m) continue;
      let n = 0;
      return text.replace(/\{\}/g, () => m[++n] ?? "");
    }
    return fallback(english);
  };
}
