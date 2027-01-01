import type { Lang } from "@/i18n/config";
import type { Says } from "./types";

/** 326 What the admin's actions answer (they write English) in the person's language. */

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface Book {
  exact: Map<string, string>;
  shaped: { like: RegExp; text: string }[];
}

function book(says: readonly Says[], at: 1 | 2): Book {
  const exact = new Map<string, string>();
  for (const s of says) if (!exact.has(s[0])) exact.set(s[0], s[at]);
  const shaped = says
    .filter((s) => s[0].includes("{}"))
    // The one that says the most comes first: "Enter the {}." would take many others.
    .sort((a, b) => b[0].length - a[0].length)
    .map((s) => ({ like: new RegExp(`^${s[0].split("{}").map(escape).join("(.+?)")}$`, "s"), text: s[at] }));
  return { exact, shaped };
}

function find({ exact, shaped }: Book, english: string): string | null {
  const found = exact.get(english);
  if (found !== undefined) return found;
  for (const { like, text } of shaped) {
    const m = like.exec(english);
    if (!m) continue;
    let n = 0;
    return text.replace(/\{\}/g, () => m[++n] ?? "");
  }
  return null;
}

export function sayer(lang: Lang, says: readonly Says[], fallback: (english: string) => string): (english: string) => string {
  if (lang !== "ar" && lang !== "tr") return fallback;
  let words: Book | null = null;
  return (english) => find((words ??= book(says, lang === "ar" ? 1 : 2)), english) ?? fallback(english);
}
