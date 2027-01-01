import { templateForms } from "../i18n/builtin/template-forms";
import { builtInText, SERVED_ONLY_LANGUAGES } from "../i18n/builtin";
import { senseOf } from "../i18n/builtin/senses";
import { isLanguageCode } from "../i18n/locales";
import { withMainOptions } from "./translate";
import type { FormField, LayoutContent, Translations } from "./types";

/**
 * 304 Yallapp's French, and 307 its languages after it
 * (`SERVED_ONLY_LANGUAGES`), in what an app is served, for an app that
 * offers them: every text that is still one of Yallapp's words (Studio's
 * templates, the demos, the pages it writes), at any depth of a page, gets
 * its translation where the owner wrote none. Only when served, never
 * saved: a draft keeps the owner's words alone, and an app made before a
 * language has it without its owner rebuilding a page. A text the owner
 * changed is theirs and stays as they wrote it.
 */

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** One of Yallapp's words, in any of the languages it writes them in, said in `to`; null for any other text. */
export function servedWord(text: string, to: string): string | null {
  const own = text.trim();
  const english = templateForms().get(own);
  return builtInText(own, to) ?? (english ? builtInText(english, to) : null) ?? linesOf(own, (line) => servedWord(line, to));
}

/** Words written together, one a line (a quiz's answers), each translated; null when one of them isn't Yallapp's. */
function linesOf(text: string, translate: (line: string) => string | null): string | null {
  if (!text.includes("\n")) return null;
  const lines = text.split("\n").map((line) => (line.trim() ? translate(line) : line));
  return lines.includes(null) ? null : lines.join("\n");
}

/** A text of Yallapp's in `lang` (its English beside it, when it has it), said in `to`; null for any other text. */
export function servedTextOf(text: string, lang: string, to: string, english?: string): string | null {
  const own = text.trim();
  if (!own) return null;
  if (lang === "en") return builtInText(own, to) ?? linesOf(own, (line) => builtInText(line, to));
  const source = english?.trim() || templateForms().get(own);
  if (source) return builtInText(source, to) ?? linesOf(source, (line) => builtInText(line, to));
  return linesOf(own, (line) => servedWord(line, to));
}

/** One object with its words in `langs` beside its other translations, or as its text for the main language. */
function filled(value: Record<string, unknown>, main: string, langs: readonly string[]): Record<string, unknown> {
  const translations = isRecord(value.translations) ? (value.translations as Translations) : null;
  if (!translations) return value;
  // The fields a template translates are the ones that have a translation.
  const fields = new Set(Object.values(translations).flatMap((t) => (isRecord(t) ? Object.keys(t) : [])));
  let out = value;
  let beside = translations;
  for (const lang of langs) {
    const own: Record<string, string> = {};
    for (const field of fields) {
      const text = value[field];
      if (typeof text !== "string" || translations[lang]?.[field]?.trim()) continue;
      // A text in an app whose main language this is is still in one of the template's languages.
      const english = main === "en" ? text : (translations.en?.[field] ?? templateForms().get(text.trim()) ?? "");
      const sense = senseOf(english, main === "ar" ? text : translations.ar?.[field], lang);
      const words = sense ?? (main === lang ? (servedWord(text, lang) ?? servedTextOf(text, "ar", lang, translations.en?.[field])) : servedTextOf(text, main, lang, translations.en?.[field]));
      if (words !== null && words !== text) own[field] = words;
    }
    if (!Object.keys(own).length) continue;
    if (main === lang) {
      const english = { ...beside.en };
      for (const field of Object.keys(own)) english[field] ??= value[field] as string;
      beside = { ...beside, en: english };
      out = { ...out, ...own, translations: beside };
    } else {
      beside = { ...beside, [lang]: { ...beside[lang], ...own } };
      out = { ...out, translations: beside };
    }
  }
  return out;
}

/** 318.5 A form's choice with its options' words in `langs`, as `filled` does a text's: beside their others, or as the options for the main language. */
function filledOptions(field: FormField, main: string, langs: readonly string[]): FormField {
  const all = field.option_translations;
  if (!all || !field.options) return field;
  const added = langs.flatMap((lang) => {
    const words = field.options!.flatMap((option) => {
      if (all[lang]?.[option]?.trim()) return [];
      const said = main === lang ? servedWord(option, lang) : servedTextOf(option, main, lang, all.en?.[option]);
      return said !== null && said !== option ? [[option, said] as const] : [];
    });
    return words.length ? [[lang, { ...all[lang], ...Object.fromEntries(words) }] as const] : [];
  });
  if (!added.length) return field;
  const out = { ...field, option_translations: { ...all, ...Object.fromEntries(added) } };
  return added.some(([lang]) => lang === main) ? withMainOptions(out, "en", main) : out;
}

/** `value` (a page's tree) with its words in `langs` at any depth; the same object when nothing was added. */
function walked<T>(value: T, main: string, langs: readonly string[]): T {
  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((item) => {
      const next = walked(item, main, langs);
      if (next !== item) changed = true;
      return next;
    });
    return (changed ? out : value) as T;
  }
  if (!isRecord(value)) return value;
  let out: Record<string, unknown> = value;
  for (const [key, child] of Object.entries(value)) {
    if (key === "translations" || key === "option_translations" || child === null || typeof child !== "object") continue;
    const next = walked(child, main, langs);
    if (next !== child) out = { ...out, [key]: next };
  }
  if (out.option_translations) out = { ...filledOptions(out as unknown as FormField, main, langs) };
  return filled(out, main, langs) as T;
}

/** The app's languages whose words are only filled into what is served. */
const servedOnly = (languages: readonly string[]) => languages.filter((l) => SERVED_ONLY_LANGUAGES.includes(l));

/** The layout's Studio pages with their words in those languages; the same layout when the app has none of them or no such page. */
export function withServedPages<T extends Pick<LayoutContent, "languages" | "pages">>(layout: T): T {
  const langs = servedOnly(layout.languages.available);
  if (!langs.length) return layout;
  const main = layout.languages.default;
  let changed = false;
  const pages = layout.pages.map((page) => {
    if (!page.studio) return page;
    const studio = walked(page.studio, main, langs);
    if (studio === page.studio) return page;
    changed = true;
    return { ...page, studio };
  });
  return changed ? { ...layout, pages } : layout;
}

/** Every text given per language, at any depth, with `langs` where it is still one of Yallapp's. */
function textsIn(value: unknown, langs: readonly string[]): unknown {
  if (Array.isArray(value)) return value.map((item) => textsIn(item, langs));
  if (!isRecord(value)) return value;
  const entries = Object.entries(value);
  if (entries.length > 1 && entries.every(([code, text]) => isLanguageCode(code) && typeof text === "string")) {
    const texts = value as Record<string, string>;
    if (!texts.en) return value;
    const added = langs.flatMap((lang) => {
      const words = texts[lang]?.trim() ? null : (senseOf(texts.en!, texts.ar, lang) ?? servedTextOf(texts.en!, "en", lang));
      return words === null ? [] : [[lang, words] as const];
    });
    return added.length ? { ...texts, ...Object.fromEntries(added) } : value;
  }
  return Object.fromEntries(entries.map(([key, child]) => [key, textsIn(child, langs)]));
}

/** Studio › Screens (the sign-in's welcome, the launch title, the menu's names) in those of the app's languages. */
export function withServedScreens<T>(screens: T, languages: readonly string[]): T {
  const langs = servedOnly(languages);
  return langs.length ? (textsIn(screens, langs) as T) : screens;
}
