import type { Lang } from "@/i18n/config";
import { phrasesOf, saysKeyword, stem } from "./keywords";
import type { SeoCompetitorPage, SeoKeywordData, SeoKeywordMap } from "./types";

/**
 * 277 One keyword, our page and the competitors' side by side: the
 * competitor pages the bot read that say the keyword (in its language), and
 * the gap: words they use in their titles, descriptions and headings that
 * our page's title and description don't (their site names left out).
 */

export interface KeywordComparison {
  /** Their pages that say the keyword, the ones saying it in the title first. */
  theirs: (SeoCompetitorPage & { inTitle: boolean })[];
  /** Words they use and we don't, the most used first. */
  gap: { word: string; pages: number }[];
  /** Whether our title and description say the keyword. */
  oursSays: { title: boolean; description: boolean };
}

const MAX_PAGES = 6;
const MAX_GAP = 14;

/** A text's single words worth comparing, by stem (the first way each is written kept). */
function wordsOf(text: string, lang: Lang): Map<string, string> {
  const out = new Map<string, string>();
  for (const phrase of phrasesOf(text, lang)) {
    if (phrase.includes(" ")) continue;
    const key = stem(phrase.toLocaleLowerCase(lang === "tr" ? "tr" : "en"), lang);
    if (!out.has(key)) out.set(key, phrase.toLocaleLowerCase(lang === "tr" ? "tr" : "en"));
  }
  return out;
}

export function compareKeyword(keyword: string, lang: Lang, ours: { title: string; description: string } | null, pages: readonly SeoCompetitorPage[]): KeywordComparison {
  const theirs = pages
    .filter((p) => p.lang === lang && saysKeyword(`${p.title}. ${p.description}. ${p.headings.join(". ")}`, keyword, lang))
    .map((p) => ({ ...p, inTitle: saysKeyword(p.title, keyword, lang) }))
    .sort((a, b) => Number(b.inTitle) - Number(a.inTitle) || a.site.localeCompare(b.site))
    .slice(0, MAX_PAGES);
  const own = wordsOf(ours ? `${ours.title}. ${ours.description}` : "", lang);
  const skip = new Set([...wordsOf(keyword, lang).keys(), ...theirs.flatMap((p) => [...wordsOf(p.site.replace(/[^\p{L}\p{N}]+/gu, " "), lang).keys()])]);
  const counts = new Map<string, { word: string; pages: number }>();
  for (const page of theirs) {
    for (const [key, word] of wordsOf(`${page.title}. ${page.description}. ${page.headings.join(". ")}`, lang)) {
      if (own.has(key) || skip.has(key)) continue;
      const seen = counts.get(key) ?? { word, pages: 0 };
      seen.pages += 1;
      counts.set(key, seen);
    }
  }
  const min = theirs.length > 1 ? 2 : 1;
  const gap = [...counts.values()]
    .filter((g) => g.pages >= min)
    .sort((a, b) => b.pages - a.pages || a.word.localeCompare(b.word))
    .slice(0, MAX_GAP);
  return {
    theirs,
    gap,
    oursSays: { title: Boolean(ours && saysKeyword(ours.title, keyword, lang)), description: Boolean(ours && saysKeyword(ours.description, keyword, lang)) },
  };
}

/** The keywords that can be compared: those with a page of ours, once each in a language, the first 80. */
export function comparableKeywords(data: Pick<SeoKeywordData, "mapped">): SeoKeywordMap[] {
  const seen = new Set<string>();
  return data.mapped
    .filter((m) => m.path && m.source !== "suggest")
    .filter((m) => {
      const key = `${m.lang}|${m.keyword}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 80);
}
