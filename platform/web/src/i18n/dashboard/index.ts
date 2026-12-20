import type { Lang } from "../config";
import { flattenMessages, formatMessage, lookup, translateFrom, type MessageValues } from "../format";
import { nestedValue } from "./nested";
import type { Leaves } from "..";
import type { Strings } from "../types";
import type * as Catalogs from "./catalogs";

/**
 * 56 The client dashboard's texts in English (the source), Arabic and
 * Turkish, one file per area (`./common.ts`, `./courses.ts`, …), each with
 * `en` (`as const`), `ar` and `tr` side by side; ar and tr have the type
 * `Strings<typeof en>`, so a missing key fails the type check, and
 * tests/unit/dashboard-i18n.test.ts checks placeholders and marked words.
 *
 * - Server components: `const { t } = await dashboardText()` (lib/dashboard-lang.ts).
 * - Client components: `const t = useDashT()` (components/dashboard-i18n.tsx);
 *   the layout gives them the catalog of the person's language.
 * - `known` parts hold English texts that shared code produces (server
 *   actions' messages, lib labels, notices): `k(english)` on the server and
 *   `FormMessage`/`FieldError` in the browser translate them by their English
 *   text, with `{name}` parts filled from it.
 *
 * Keys are `area.key`, e.g. `t("nav.overview")`. The admin stays in English
 * and doesn't use these, except 290 its Business cards page (`cards`).
 */

// Loaded with import() so the server function keeps one copy of the words (./catalogs.ts).
const { AREAS } = await import("./catalogs");

type Areas = typeof Catalogs.AREAS;
type English = { [K in keyof Areas]: Areas[K]["en"] };

export type DashboardMessages = Strings<English>;
export type DashKey = Leaves<English>;
export type DashT = (key: DashKey, values?: MessageValues) => string;

function catalog(lang: Lang): DashboardMessages {
  return Object.fromEntries(Object.entries(AREAS).map(([name, area]) => [name, area[lang]])) as DashboardMessages;
}

const CATALOGS: Record<Lang, DashboardMessages> = { en: catalog("en"), ar: catalog("ar"), tr: catalog("tr") };

export function dashboardMessages(lang: Lang): DashboardMessages {
  return CATALOGS[lang];
}

/** `t(key, values)` for a language. */
export function getDashT(lang: Lang): DashT {
  const messages = dashboardMessages(lang);
  return (key, values) => formatMessage(lang, lookup(messages, key), values);
}

/** Whether a dotted key is in a `known` part. */
export const isKnownKey = (key: string) => key.split(".").includes("known");

/** The `known` texts of a catalog by their dotted keys. */
export function knownMessages(messages: DashboardMessages): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, text] of flattenMessages(messages)) if (isKnownKey(key)) out.set(key, text);
  return out;
}

const knownCache = new Map<Lang, Map<string, string>>();
function known(lang: Lang): Map<string, string> {
  let map = knownCache.get(lang);
  if (!map) knownCache.set(lang, (map = knownMessages(CATALOGS[lang])));
  return map;
}

/** The English `known` texts, for the browser to translate server messages (components/dashboard-i18n.tsx). */
export function knownEnglish(): Record<string, string> {
  return Object.fromEntries(known("en"));
}

/**
 * An English text from shared code in a language, when the catalogs know it; else as it is.
 * 283 A text made of known texts one after the other (a build's message: the Android job's
 * words, then the iOS job's) is translated text by text, when every one of them is known.
 */
export function knownTranslator(lang: Lang): (english: string) => string {
  if (lang === "en") return (english) => english;
  const source = known("en");
  const target = known(lang);
  const one = (english: string) => translateFrom(lang, source, target, english, nestedValue(lang, source, target));
  const joined = (english: string, depth: number): string | null => {
    if (depth > 4) return null;
    let best: string | null = null;
    for (const [key, message] of source) {
      if (message.length < english.length && english.startsWith(`${message} `) && target.has(key) && (!best || message.length > best.length)) best = message;
    }
    if (!best) return null;
    const rest = english.slice(best.length + 1);
    const restOne = one(rest);
    const tail = restOne !== rest ? restOne : joined(rest, depth + 1);
    return tail === null ? null : `${one(best)} ${tail}`;
  };
  return (english) => {
    const out = one(english);
    return out !== english ? out : (joined(english, 0) ?? english);
  };
}
