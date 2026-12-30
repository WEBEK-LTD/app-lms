import { createHash } from "node:crypto";
import { MORE_VERSION, moreWords } from "../more";
import { isArabicScript, MORE_LANGS } from "../more/languages";
import { arabicLines, keepSum } from "../sums";

// 239.6 One copy of the dictionaries in the server's code, whatever route asks (./texts.ts).
const { PAGE_TEXTS_AR, PAGE_TEXTS_FR, PAGE_TEXTS_TR, SERVER_MESSAGES_AR, SERVER_MESSAGES_FR, SERVER_MESSAGES_TR } = await import("./texts");

/**
 * 43 Yallapp's own translations of the texts it writes in English, in the
 * languages it ships (Arabic and Turkish; the app's interface strings are
 * in the app itself, mobile/lib/l10n). Page texts (default tabs, page
 * titles, home blocks, the designs' sample texts, what a new block starts
 * with) are filled into a served layout where the owner hasn't written
 * their own translation (lib/pages/builtin.ts); the hosted API's messages
 * are answered in the asked language. Keys are the English texts exactly:
 * a text the owner changed is theirs, and isn't translated.
 *
 * 304 And its French (./fr.ts) and 307 the languages of ../more, which are
 * only filled into what is served: a text without one is served in English.
 */

interface Dictionary {
  exact: Map<string, string>;
  /** Keys with placeholders (`{app}`, `{0}`), as patterns. */
  patterns: { regex: RegExp; names: string[]; translation: string }[];
}

const PLACEHOLDER = /\{([a-z0-9_]+)\}/g;

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compile(entries: Record<string, string>): Dictionary {
  const exact = new Map<string, string>();
  const patterns: Dictionary["patterns"] = [];
  for (const [key, translation] of Object.entries(entries)) {
    exact.set(key, translation);
    // The app's name alone, with no words around it, would match any text.
    if (!/\p{L}/u.test(key.replace(PLACEHOLDER, ""))) continue;
    const names = [...key.matchAll(PLACEHOLDER)].map((m) => m[1]!);
    if (!names.length) continue;
    const source = key
      .split(PLACEHOLDER)
      .map((part, i) => (i % 2 === 1 ? "(.+?)" : escapeRegex(part)))
      .join("");
    patterns.push({ regex: new RegExp(`^${source}$`, "s"), names, translation });
  }
  return { exact, patterns };
}

/** 304 A text served with the shop's own cut-off time in place of its [bracket] ("Order before 14:00 …", lib/pages/template-translations.ts). */
function withCutoff(texts: Record<string, string>): Record<string, string> {
  const out = { ...texts };
  for (const [english, text] of Object.entries(texts)) if (/\[[^\]]*cut-off[^\]]*\]/.test(english)) out[english.replace(/\[[^\]]*\]/, "{time}")] = text.replace(/\[[^\]]*\]/, "{time}");
  return out;
}

/** 307 The dictionaries of the languages of ../more, each made once an app that offers it asks. */
function lazily(part: "pages" | "messages", dictionaries: Record<string, Dictionary>): Record<string, Dictionary> {
  for (const lang of MORE_LANGS) {
    Object.defineProperty(dictionaries, lang, {
      configurable: true,
      get() {
        const texts = moreWords(lang)?.[part] ?? {};
        const value = compile(part === "pages" ? withCutoff(texts) : texts);
        Object.defineProperty(dictionaries, lang, { value });
        return value;
      },
    });
  }
  return dictionaries;
}

const PAGE_TEXTS: Record<string, Dictionary> = lazily("pages", { ar: compile(PAGE_TEXTS_AR), tr: compile(PAGE_TEXTS_TR), fr: compile(withCutoff(PAGE_TEXTS_FR)) });
const SERVER_MESSAGES: Record<string, Dictionary> = lazily("messages", { ar: compile(SERVER_MESSAGES_AR), tr: compile(SERVER_MESSAGES_TR), fr: compile(SERVER_MESSAGES_FR) });

/** Languages with all of Yallapp's translations of its page texts and messages, which a new app's pages are written with. */
export const DICTIONARY_LANGUAGES: readonly string[] = ["ar", "tr"];

/** 304 Languages only filled into what is served, never written in a layout: French, and 307 those after it. */
export const SERVED_ONLY_LANGUAGES: readonly string[] = ["fr", ...MORE_LANGS];

/** Languages filled into what is served: all of them. */
export const SERVED_LANGUAGES: readonly string[] = [...DICTIONARY_LANGUAGES, ...SERVED_ONLY_LANGUAGES];

/** Changes whenever a translation does: served layouts carry it in their version, so apps fetch the new texts. */
export const DICTIONARY_VERSION = createHash("sha256")
  .update(JSON.stringify([PAGE_TEXTS_AR, PAGE_TEXTS_TR, SERVER_MESSAGES_AR, SERVER_MESSAGES_TR, PAGE_TEXTS_FR, SERVER_MESSAGES_FR, MORE_VERSION]))
  .digest("hex")
  .slice(0, 8);

/** 110 What an app's name doesn't start with: an English word that starts a phrase ("our school", "the city"). */
const ENGLISH_WORDS = /^(?:our|your|the|my|a|an|this|that|their|its)\s/;

function lookup(dictionaries: Record<string, Dictionary>, text: string, lang: string): string | null {
  const dictionary = dictionaries[lang];
  if (!dictionary || !text) return null;
  const found = dictionary.exact.get(text);
  if (found !== undefined) return found;
  for (const { regex, names, translation } of dictionary.patterns) {
    const match = regex.exec(text);
    if (!match) continue;
    // 110 An app's name, not English words ("Welcome to our school" isn't "Welcome to {app}"): those stay untranslated.
    if (names.some((name, i) => name === "app" && match[i + 1] !== "our app" && ENGLISH_WORDS.test(match[i + 1] ?? ""))) continue;
    let out = translation;
    names.forEach((name, i) => {
      let value = match[i + 1] ?? "";
      // An app without a name yet is "our app", in the language too.
      if (name === "app" && value === "our app") value = dictionary.exact.get("our app") ?? value;
      out = out.replaceAll(`{${name}}`, isArabicScript(lang) ? keepSum(value) : value);
    });
    return isArabicScript(lang) ? arabicLines(out) : out;
  }
  return null;
}

/** Yallapp's translation of a page text it wrote, or null (the owner's own text, or a language without them). */
export function builtInText(text: string, lang: string): string | null {
  return lookup(PAGE_TEXTS, text, lang);
}

/** The hosted API's message in the language, or null to keep it in English. */
export function serverMessage(text: string, lang: string): string | null {
  return lookup(SERVER_MESSAGES, text, lang);
}

/** The language an app asks in (`Accept-Language`: the app sends the one in use), as a code: "ar" for "ar-EG". */
export function requestLanguage(acceptLanguage: string | null | undefined): string | null {
  const first = (acceptLanguage ?? "").split(",")[0]?.split(";")[0]?.trim().toLowerCase() ?? "";
  const code = first.split(/[-_]/)[0] ?? "";
  return /^[a-z]{2,3}$/.test(code) ? code : null;
}

/** An error body (`{ code, message }`) with its message in `lang` when Yallapp has it. */
export function localizedError<T>(body: T, lang: string | null): T {
  if (!lang || !body || typeof body !== "object" || Array.isArray(body)) return body;
  const message = (body as Record<string, unknown>).message;
  if (typeof message !== "string") return body;
  const translated = serverMessage(message, lang);
  return translated === null ? body : { ...body, message: translated };
}

/** Whether Yallapp wrote this text (it has a translation in every language it ships). */
export function isYallappText(text: string): boolean {
  return DICTIONARY_LANGUAGES.every((lang) => builtInText(text, lang) !== null);
}

/**
 * 156 Yallapp's page texts as words in its languages (the English, with its
 * Arabic and Turkish), to tell its translations from the owner's
 * (lib/pages/template-translations.ts). Texts with placeholders other than
 * the app's name are left out.
 */
export const PAGE_TEXT_FORMS: readonly { en: string; ar?: string; tr?: string }[] = Object.keys({ ...PAGE_TEXTS_AR, ...PAGE_TEXTS_TR })
  .filter((en) => [...en.matchAll(PLACEHOLDER)].every((m) => m[1] === "app"))
  .map((en) => ({ en, ...(PAGE_TEXTS_AR[en] !== undefined ? { ar: PAGE_TEXTS_AR[en] } : {}), ...(PAGE_TEXTS_TR[en] !== undefined ? { tr: PAGE_TEXTS_TR[en] } : {}) }));
