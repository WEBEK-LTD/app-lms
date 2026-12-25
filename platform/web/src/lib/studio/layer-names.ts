import type { StudioNode } from "../pages/types";
import { APP_WORDS, appWord, type AppWord } from "./app-words";

/**
 * 249 #31 A name Studio wrote (a design's group, "Streak and live class"; a
 * page, "Home") in the dashboard's language: the same word in `lang` when
 * the name is one of Studio's app words in English, Arabic or Turkish. A
 * name the owner wrote is not one of them, and stays as written.
 */
const byApp = new Map<string, Map<string, AppWord>>();

function wordsOf(app: string): Map<string, AppWord> {
  let map = byApp.get(app);
  if (map) return map;
  map = new Map();
  for (const lang of ["en", "ar", "tr"] as const) {
    for (const [word, value] of Object.entries(APP_WORDS[lang]) as [AppWord, string][]) {
      // A word with the app's name in it, only with the name.
      if (value.includes("{app}") && !app) continue;
      const text = value.replaceAll("{app}", app).trim();
      if (text && !map.has(text)) map.set(text, word);
    }
  }
  byApp.set(app, map);
  return map;
}

export function nameIn(lang: string, name: string, app = ""): string {
  const word = wordsOf(app).get(name.trim());
  return word ? appWord(lang, word, app) : name;
}

/** 295.19 The names our designs give that are no app word and stand in none of their texts. */
const OUR_NAMES: Readonly<Record<string, { ar: string; tr: string }>> = {
  "Send today · the shop's cut-off": { ar: "أرسل اليوم · آخر موعد للطلب", tr: "Bugün gönderin · mağazanın son saati" },
  "Delivery days · today, tomorrow, a date": { ar: "أيام التوصيل · اليوم وغدًا وتاريخ", tr: "Teslimat günleri · bugün, yarın, bir tarih" },
  "Floral rule": { ar: "فاصل من الزهور", tr: "Çiçekli çizgi" },
};

/**
 * 295.19 An element's own name in the dashboard's language: Studio's word
 * for it, else the words of the text it was named after ("From our kitchen",
 * the heading inside it) in that language, else as written.
 */
export function nodeNameIn(lang: string, node: StudioNode, app = ""): string {
  const name = node.name!;
  const known = nameIn(lang, name, app);
  if (known !== name) return known;
  if (lang === "ar" || lang === "tr") {
    const ours = Object.hasOwn(OUR_NAMES, name) ? OUR_NAMES[name]![lang] : null;
    if (ours) return ours;
  }
  return namesake(node, name.trim(), lang) ?? name;
}

function namesake(node: StudioNode, name: string, lang: string): string | null {
  for (const field of ["text", "title"] as const) {
    if (![node[field], ...Object.values(node.translations ?? {}).map((x) => x?.[field])].some((x) => typeof x === "string" && x.trim() === name)) continue;
    // A design written in Arabic has its Arabic words as the text itself.
    const said = node.translations?.[lang as "ar"]?.[field] ?? (lang === "ar" && /[\u0600-\u06ff]/.test(node[field] ?? "") ? node[field] : null);
    if (typeof said === "string" && said.trim()) return said.trim();
  }
  for (const child of node.children ?? []) {
    const said = namesake(child, name, lang);
    if (said) return said;
  }
  return null;
}

/** 249 #26 Whether `name` is words `child` itself shows (its text or title, in any of its languages): a container named after its heading. */
export function carriesName(child: StudioNode, name: string): boolean {
  const own = name.trim();
  if (!own) return false;
  const texts = [child.text, child.title, ...Object.values(child.translations ?? {}).flatMap((x) => [x?.text, x?.title])];
  return texts.some((x) => typeof x === "string" && x.trim() === own);
}

/** 249 #26 The element `parent` named for "In:": its own name (in the dashboard's language), unless it is words `child` shows; then its kind. */
export function parentName(parent: StudioNode, child: StudioNode, kind: string, lang: string, app = ""): string {
  if (!parent.name || carriesName(child, parent.name)) return kind;
  return nodeNameIn(lang, parent, app);
}
