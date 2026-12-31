import "server-only";
import { cache } from "react";
import { STUDIO_ONLY_CONTENT, STUDIO_ONLY_MESSAGES, STUDIO_ONLY_TEXTS, type Passage } from "@/content/studio-only";
import { messagesFor, type Lang, type Messages } from "@/i18n";
import { getStore } from "./data";
import { REGULAR_EDITOR_DEFAULT_OPEN, regularEditorOpen } from "./regular-editor";

/**
 * 323 The public site while the regular editor is closed to new customers
 * (lib/regular-editor.ts): Yallapp Studio and its plans only. Nothing is
 * deleted: each page asks `siteTexts` and shows its open version or its
 * closed one, with the closed wordings of content/studio-only.ts laid over
 * the site's own texts.
 */

/** Whether the public pages offer the regular editor too, once per render; as the site is set by default when the database can't be read (a build). */
export const siteRegularOpen = cache(async (): Promise<boolean> => {
  try {
    return await regularEditorOpen(await getStore());
  } catch {
    return REGULAR_EDITOR_DEFAULT_OPEN;
  }
});

/** A passage as it is looked for: a `{count}` in it is also the number written in its place. */
function finder(open: string): string | RegExp {
  if (!/\{\w+\}/.test(open)) return open;
  return new RegExp(open.split(/\{\w+\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\S{1,16}"), "g");
}

type Finder = readonly [find: string | RegExp, closed: string];

const finders = (passages: readonly Passage[]): Finder[] => passages.map(([open, closed]) => [finder(open), closed]);

const replaceIn = (text: string, all: readonly Finder[]) => all.reduce((said, [find, closed]) => said.replaceAll(find, () => closed), text);

/** Every text in a value (a string, a list, an object's fields, all the way in) said another way; the rest as it is. */
function deepSay<T>(value: T, say: (text: string) => string): T {
  if (typeof value === "string") return say(value) as T;
  if (Array.isArray(value)) return value.map((item) => deepSay(item, say)) as T;
  if (value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, deepSay(item, say)])) as T;
  }
  return value;
}

/** A catalog with some of its texts replaced, by their keys. */
function laidOver<T>(texts: T, over: unknown): T {
  if (over === undefined) return texts;
  if (typeof texts !== "object" || texts === null) return over as T;
  const part = over as Record<string, unknown>;
  return Object.fromEntries(Object.entries(texts).map(([key, value]) => [key, laidOver(value, part[key])])) as T;
}

const textFinders = new Map<Lang, Finder[]>();
const catalogs = new Map<Lang, Messages>();

/** The site's own texts of a language with the regular editor left out. */
export function studioOnlyText<T>(lang: Lang, value: T): T {
  let all = textFinders.get(lang);
  if (!all) textFinders.set(lang, (all = finders(STUDIO_ONLY_TEXTS[lang])));
  return deepSay(value, (text) => replaceIn(text, all));
}

/** The catalog of a language with the regular editor left out. */
export function studioOnlyMessages(lang: Lang): Messages {
  let own = catalogs.get(lang);
  if (!own) catalogs.set(lang, (own = laidOver(studioOnlyText(lang, messagesFor(lang)), STUDIO_ONLY_MESSAGES[lang])));
  return own;
}

/** A page's editable texts (lib/content/site.ts) with the regular editor left out: the passages the team hasn't rewritten. */
export function studioOnlyContent(key: string, lang: Lang, fields: Record<string, string>): Record<string, string> {
  const passages = STUDIO_ONLY_CONTENT[key]?.[lang];
  if (!passages) return fields;
  const all = finders(passages);
  return Object.fromEntries(Object.entries(fields).map(([name, text]) => [name, replaceIn(text, all)]));
}

export interface SiteTexts {
  /** Whether the regular editor and its plans are offered to visitors. */
  open: boolean;
  /** The site's catalog, as it is said now. */
  m: Messages;
  /** Texts from the lists in code (lib/marketing-lang.ts, site/app-builder-text.ts, content/occasions), as they are said now. */
  say: <T>(value: T) => T;
}

/** What the public pages say now, and whether they offer the regular editor. */
export const siteTexts = cache(async (lang: Lang): Promise<SiteTexts> => textsFor(lang, await siteRegularOpen()));

/** `siteTexts` for a state that is known already. */
export function textsFor(lang: Lang, open: boolean): SiteTexts {
  return open ? { open, m: messagesFor(lang), say: (value) => value } : { open, m: studioOnlyMessages(lang), say: (value) => studioOnlyText(lang, value) };
}
