import type { SeoPageFacts } from "./types";

/** 269 Arabic and Turkish pages whose title and description are the English page's: their language version is missing. */
export function markMissingLanguages(facts: SeoPageFacts[]): SeoPageFacts[] {
  const english = new Map(facts.filter((f) => f.lang === "en").map((f) => [f.path, f]));
  return facts.map((f) => {
    if (f.lang === "en" || f.langMissing) return f;
    const en = english.get(f.path);
    const same = en && en.builtInTitle === f.builtInTitle && en.builtInDescription === f.builtInDescription && /\p{L}{3}/u.test(f.builtInDescription);
    return same ? { ...f, langMissing: true } : f;
  });
}
