import { templateForms } from "../i18n/builtin/template-forms";
import { builtInText } from "../i18n/builtin";
import { isLanguageCode } from "../i18n/locales";
import type { LayoutContent, Translations } from "./types";

/**
 * 304 Yallapp's French in what an app is served, for an app that offers
 * French: every text that is still one of Yallapp's words (Studio's
 * templates, the demos, the pages it writes), at any depth of a page, gets
 * its French where the owner wrote none. Only when served, never saved: a
 * draft keeps the owner's words alone, and an app made before French has it
 * without its owner rebuilding a page. A text the owner changed is theirs
 * and stays as they wrote it.
 */

export const FRENCH = "fr";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** The French of one of Yallapp's words, in any of the languages it writes them in; null for any other text. */
export function frenchWord(text: string): string | null {
  const own = text.trim();
  const english = templateForms().get(own);
  return builtInText(own, FRENCH) ?? (english ? builtInText(english, FRENCH) : null) ?? linesOf(own, frenchWord);
}

/** Words written together, one a line (a quiz's answers), each in French; null when one of them isn't Yallapp's. */
function linesOf(text: string, french: (line: string) => string | null): string | null {
  if (!text.includes("\n")) return null;
  const lines = text.split("\n").map((line) => (line.trim() ? french(line) : line));
  return lines.includes(null) ? null : lines.join("\n");
}

/** The French of a text of Yallapp's in `lang` (its English beside it, when it has it); null for any other text. */
export function frenchOf(text: string, lang: string, english?: string): string | null {
  const own = text.trim();
  if (!own) return null;
  if (lang === "en") return builtInText(own, FRENCH) ?? linesOf(own, (line) => builtInText(line, FRENCH));
  const source = english?.trim() || templateForms().get(own);
  if (source) return builtInText(source, FRENCH) ?? linesOf(source, (line) => builtInText(line, FRENCH));
  return linesOf(own, frenchWord);
}

/** One object with its French beside its other translations, or as its text when French is the main language. */
function filled(value: Record<string, unknown>, main: string): Record<string, unknown> {
  const translations = isRecord(value.translations) ? (value.translations as Translations) : null;
  if (!translations) return value;
  // The fields a template translates are the ones that have a translation.
  const fields = new Set(Object.values(translations).flatMap((t) => (isRecord(t) ? Object.keys(t) : [])));
  const french: Record<string, string> = {};
  for (const field of fields) {
    const text = value[field];
    if (typeof text !== "string" || translations[FRENCH]?.[field]?.trim()) continue;
    // A text in a French-first app is still in one of the template's languages.
    const words = main === FRENCH ? (frenchWord(text) ?? frenchOf(text, "ar", translations.en?.[field])) : frenchOf(text, main, translations.en?.[field]);
    if (words !== null && words !== text) french[field] = words;
  }
  if (!Object.keys(french).length) return value;
  if (main !== FRENCH) return { ...value, translations: { ...translations, [FRENCH]: { ...translations[FRENCH], ...french } } };
  const english = { ...translations.en };
  for (const field of Object.keys(french)) english[field] ??= value[field] as string;
  return { ...value, ...french, translations: { ...translations, en: english } };
}

/** `value` (a page's tree) with its French at any depth; the same object when nothing was added. */
function walked<T>(value: T, main: string): T {
  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((item) => {
      const next = walked(item, main);
      if (next !== item) changed = true;
      return next;
    });
    return (changed ? out : value) as T;
  }
  if (!isRecord(value)) return value;
  let out: Record<string, unknown> = value;
  for (const [key, child] of Object.entries(value)) {
    if (key === "translations" || child === null || typeof child !== "object") continue;
    const next = walked(child, main);
    if (next !== child) out = { ...out, [key]: next };
  }
  return filled(out, main) as T;
}

/** The layout's Studio pages with their French; the same layout when the app has no French or no such page. */
export function withFrenchPages<T extends Pick<LayoutContent, "languages" | "pages">>(layout: T): T {
  if (!layout.languages.available.includes(FRENCH)) return layout;
  const main = layout.languages.default;
  let changed = false;
  const pages = layout.pages.map((page) => {
    if (!page.studio) return page;
    const studio = walked(page.studio, main);
    if (studio === page.studio) return page;
    changed = true;
    return { ...page, studio };
  });
  return changed ? { ...layout, pages } : layout;
}

/** Every text given per language, at any depth, with its French where it is still one of Yallapp's. */
function textsWithFrench(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(textsWithFrench);
  if (!isRecord(value)) return value;
  const entries = Object.entries(value);
  if (entries.length > 1 && entries.every(([code, text]) => isLanguageCode(code) && typeof text === "string")) {
    const texts = value as Record<string, string>;
    const french = texts[FRENCH]?.trim() || !texts.en ? null : frenchOf(texts.en, "en");
    return french === null ? value : { ...texts, [FRENCH]: french };
  }
  return Object.fromEntries(entries.map(([key, child]) => [key, textsWithFrench(child)]));
}

/** Studio › Screens (the sign-in's welcome, the launch title, the menu's names) with its French, in an app that offers it. */
export function withFrenchScreens<T>(screens: T, languages: readonly string[]): T {
  return languages.includes(FRENCH) ? (textsWithFrench(screens) as T) : screens;
}
