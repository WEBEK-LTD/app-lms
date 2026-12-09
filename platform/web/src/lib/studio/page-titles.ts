import { LAYOUT_LIMITS, ownPageCount, type LanguageCode, type LayoutPage } from "@/lib/pages/types";

/** The longest page name the editor takes. */
export const PAGE_TITLE_MAX = 60;

/**
 * 258 A new page's name, written in the language being edited: there, and
 * (a page always has one) as the main language's name too until the owner
 * renames it there.
 */
export function newPageTitle(title: string, lang: LanguageCode, defaultLang: LanguageCode): Pick<LayoutPage, "title" | "translations"> {
  const name = title.trim().slice(0, PAGE_TITLE_MAX);
  if (lang === defaultLang) return { title: name };
  return { title: name, translations: { [lang]: { title: name } } as LayoutPage["translations"] };
}

/** 258 A page's name in each of the app's languages, as the rename form starts. */
export function pageTitles(page: LayoutPage, languages: readonly LanguageCode[], defaultLang: LanguageCode): Record<string, string> {
  return Object.fromEntries(languages.map((lang) => [lang, lang === defaultLang ? page.title : ((page.translations?.[lang]?.title as string | undefined) ?? "")]));
}

/**
 * 258 A page renamed, a name per language: the main language's is needed
 * (null when it's empty); another left empty shows the main one.
 */
export function renamedPage(page: LayoutPage, titles: Record<string, string>, languages: readonly LanguageCode[], defaultLang: LanguageCode): LayoutPage | null {
  const main = (titles[defaultLang] ?? "").trim().slice(0, PAGE_TITLE_MAX);
  if (!main) return null;
  const translations: Record<string, Record<string, string>> = { ...(page.translations ?? {}) };
  for (const lang of languages) {
    if (lang === defaultLang) continue;
    const name = (titles[lang] ?? "").trim().slice(0, PAGE_TITLE_MAX);
    const { title: _old, ...rest } = translations[lang] ?? {};
    void _old;
    if (name) translations[lang] = { ...rest, title: name };
    else if (Object.keys(rest).length) translations[lang] = rest;
    else delete translations[lang];
  }
  const { translations: _was, ...base } = page;
  void _was;
  return { ...base, title: main, ...(Object.keys(translations).length ? { translations: translations as LayoutPage["translations"] } : {}) };
}

/** 258 The app has as many of its own pages as it can (`LAYOUT_LIMITS.maxPages`): Add page is off. */
export function atPageLimit(pages: readonly LayoutPage[]): boolean {
  return ownPageCount(pages) >= LAYOUT_LIMITS.maxPages;
}
