import { DEFAULT_LANG, isLang, type Lang } from "@/i18n/config";
import type { CardText } from "./types";

/**
 * 290 The cards' language. The link on a printed card has none in it, so
 * /card and /card/{slug} show the visitor's: the one they chose with the
 * switch (the site's `yallapp_lang` cookie), else the first of the
 * browser's languages (Accept-Language, by its weights) that the site has:
 * Arabic (right to left), Turkish or English; else English. /ar/card… and
 * /tr/card… are always in their own language.
 */
export function pickCardLang(acceptLanguage: string | null | undefined, chosen?: string | null): Lang {
  if (isLang(chosen)) return chosen;
  const ranked = (acceptLanguage ?? "")
    .split(",")
    .map((part, i) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split("-")[0] ?? "", weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .filter((x) => x.lang && x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i);
  return ranked.map((x) => x.lang).find(isLang) ?? DEFAULT_LANG;
}

/** A card's address in a language: /card, /ar/card, /tr/card/jane-doe. */
export function cardPath(lang: Lang | null, slug?: string): string {
  return `${lang && lang !== DEFAULT_LANG ? `/${lang}` : ""}/card${slug ? `/${slug}` : ""}`;
}

/** A text in the language, else in English. */
export function textIn(lang: Lang, text: CardText | undefined): string {
  return (text?.[lang]?.trim() || text?.en?.trim()) ?? "";
}
