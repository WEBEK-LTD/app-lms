import type { Lang } from "@/i18n/config";
import { COMPETITORS } from "../compare";
import { containsPhrase, normalize, squash } from "./text";
import type { SeoKeywordMap, SeoPageFacts, SeoPhrase, SeoReadPage } from "./types";

/**
 * 269 Keywords: the phrases competitors' public pages lead with (their
 * titles, descriptions and headings), as 1 to 3 word phrases without stop
 * words at their ends (English, Arabic and Turkish), the gap (phrases none
 * of our pages targets) and the page each keyword belongs to, by the words
 * they share.
 */

const STOP: Record<Lang, ReadonlySet<string>> = {
  en: new Set(
    (
      "a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its itself just let me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours get got make made new one use using via vs per etc us page home menu login sign log log-in signup today now see read learn"
    ).split(" "),
  ),
  tr: new Set(
    (
      "ve ile için bir bu şu o da de ki mi mı mu mü ya veya ama fakat çok daha en gibi kadar olan olarak her hiç ne nasıl neden niçin hangi biz siz onlar ben sen sizin bizim onun bunu şunu bunlar şunlar ise yani artık sonra önce üzere göre karşı diğer başka tüm bütün hem değil var yok olur oldu olan olması sayfa giriş kayıt hemen şimdi"
    ).split(" "),
  ),
  ar: new Set(
    (
      "في من على إلى الى عن مع أو او و ثم أن ان إن لا ما لم لن هل قد كل بعض هذا هذه ذلك تلك التي الذي الذين هو هي هم نحن أنت انت أنا انا كما بين عند حتى إذا اذا لكن بل غير أي اي كان كانت يكون تكون ليس به بها له لها لك لكم منه منها فيه فيها عليه عليها الآن الان هنا هناك مع جدا كيف لماذا متى أين اين تسجيل دخول الرئيسية"
    ).split(" "),
  ),
};

/** Brand words never offered as keywords: ours and the competitors' (their names belong on their compare pages only). */
const BRAND_WORDS = new Set(
  ["yallapp", "yalla", "يلا", ...COMPETITORS.flatMap((c) => c.name.split(/\s+/)), ...COMPETITORS.map((c) => c.id)].map((w) => normalize(w, "en")).filter(Boolean),
);

/** The language a text is written in: Arabic letters, Turkish letters or words, else English. */
export function detectLang(text: string): Lang {
  const letters = text.replace(/[^\p{L}]/gu, "");
  if (!letters) return "en";
  const arabic = (letters.match(/[؀-ۿ]/g) ?? []).length;
  if (arabic / letters.length > 0.3) return "ar";
  if (/[ğışİĞŞ]/.test(text) || /\b(ve|için|ile|uygulama|uygulaması|mobil)\b/i.test(text)) return "tr";
  return "en";
}

/** A word's simple stem, so "apps" meets "app" and "التطبيقات" meets "تطبيق". */
export function stem(word: string, lang: Lang): string {
  if (lang === "ar") {
    let w = word.replace(/^(وال|بال|كال|فال|لل|ال)/, "");
    if (w.length > 4) w = w.replace(/(ات|ون|ين|ه)$/, "");
    return w;
  }
  if (lang === "tr") return word.length > 5 ? word.replace(/(lari|leri|lar|ler|si|su|i|u)$/, "") : word;
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && /(ches|shes|xes|sses)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/** A text's words, normalised. */
export function words(text: string, lang: Lang): string[] {
  return normalize(text, lang)
    .split(" ")
    .filter((w) => w.length >= 2);
}

/** The stop words as compared: normalised like the words they're compared with ("için" as "icin"). */
const STOP_NORMAL: Record<Lang, ReadonlySet<string>> = {
  en: new Set([...STOP.en].map((w) => normalize(w, "en"))),
  tr: new Set([...STOP.tr].map((w) => normalize(w, "tr"))),
  ar: new Set([...STOP.ar].map((w) => normalize(w, "ar"))),
};

const isStop = (w: string, lang: Lang) => STOP_NORMAL[lang].has(w) || (lang !== "en" && STOP_NORMAL.en.has(w));

/** A text's words as written (lower case in its language, Arabic without its marks), each with its normalised form for comparing. */
function writtenWords(text: string, lang: Lang): { written: string; normal: string }[] {
  return text
    .toLocaleLowerCase(lang === "tr" ? "tr" : "en")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .map((written) => ({ written, normal: normalize(written, lang) }))
    .filter((w) => w.normal.length >= 2 && !w.normal.includes(" "));
}

/**
 * The 1 to 3 word phrases of a text, as written (so a Turkish or Arabic
 * phrase keeps its letters when the bot puts it in a title): none starting
 * or ending with a stop word, no numbers alone, no brand names.
 */
export function phrasesOf(text: string, lang: Lang): string[] {
  const out: string[] = [];
  // Phrases don't cross sentence or list breaks.
  for (const chunk of text.split(/[.,;:!?|·•()\[\]{}"“”«»\n–—/؟،؛]+/u)) {
    const list = writtenWords(chunk, lang);
    for (let i = 0; i < list.length; i++) {
      for (let n = 1; n <= 3 && i + n <= list.length; n++) {
        const gram = list.slice(i, i + n);
        if (isStop(gram[0]!.normal, lang) || isStop(gram[gram.length - 1]!.normal, lang)) continue;
        if (gram.some((w) => /^\d+$/.test(w.normal) || w.normal.length > 30 || BRAND_WORDS.has(w.normal))) continue;
        if (n === 1 && gram[0]!.normal.length < 4) continue;
        out.push(gram.map((w) => w.written).join(" "));
      }
    }
  }
  return out;
}

/** A text's words by their stems, for comparing a keyword with a page's text. */
function stemmed(text: string, lang: Lang): string {
  return words(text, lang)
    .map((w) => stem(w, lang))
    .join(" ");
}

/** Whether a text says a keyword, as whole words, allowing for plurals and endings ("restoran uygulamaları" in "Restoran uygulaması"). */
export function saysKeyword(text: string, keyword: string, lang: Lang): boolean {
  if (containsPhrase(text, keyword, lang)) return true;
  const k = stemmed(keyword, lang);
  return Boolean(k) && ` ${stemmed(text, lang)} `.includes(` ${k} `);
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…" };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " ";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

const textOf = (html: string) => squash(decodeEntities(html.replace(/<[^>]+>/g, " ")));

/** What a public page says first: its title, meta description and h1 to h3 headings (scripts, styles and comments left out). */
export function readPage(html: string): SeoReadPage {
  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ");
  const title = textOf(body.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  let description = "";
  for (const tag of body.match(/<meta\b[^>]*>/gi) ?? []) {
    if (/\bname\s*=\s*["']?description["'\s>]/i.test(tag)) {
      description = textOf(tag.match(/\bcontent\s*=\s*"([^"]*)"/i)?.[1] ?? tag.match(/\bcontent\s*=\s*'([^']*)'/i)?.[1] ?? "");
      break;
    }
  }
  const headings: { level: 1 | 2 | 3; text: string }[] = [];
  for (const match of body.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const text = textOf(match[2]!);
    if (text) headings.push({ level: Number(match[1]) as 1 | 2 | 3, text: text.slice(0, 300) });
    if (headings.length >= 80) break;
  }
  return { title: title.slice(0, 300), description: description.slice(0, 500), headings };
}

/** One competitor page as read. */
export interface CompetitorPage {
  site: string;
  url: string;
  read: SeoReadPage;
}

const WEIGHT = { title: 3, description: 2, h1: 3, h2: 1.5, h3: 1 };

/**
 * The phrases competitors' pages use, by language: how strongly (titles and
 * main headings weigh most) and on how many sites. A phrase stays when two
 * sites use it, or one leans on it (in a title or a main heading); single
 * words need two sites. The strongest 300.
 */
export function competitorPhrases(pages: readonly CompetitorPage[]): SeoPhrase[] {
  const found = new Map<string, { phrase: string; lang: Lang; weight: number; sites: Set<string>; sources: Set<string> }>();
  for (const page of pages) {
    const read = page.read;
    const lang = detectLang(`${read.title} ${read.headings.map((h) => h.text).join(" ")}`);
    const parts: [string, number][] = [
      [read.title, WEIGHT.title],
      [read.description, WEIGHT.description],
      ...read.headings.map((h): [string, number] => [h.text, h.level === 1 ? WEIGHT.h1 : h.level === 2 ? WEIGHT.h2 : WEIGHT.h3]),
    ];
    const seen = new Map<string, number>();
    for (const [text, weight] of parts) for (const phrase of phrasesOf(text, lang)) seen.set(phrase, Math.max(seen.get(phrase) ?? 0, weight) + (seen.has(phrase) ? 0.25 : 0));
    for (const [phrase, weight] of seen) {
      const key = `${lang}:${normalize(phrase, lang)}`;
      const row = found.get(key) ?? { phrase, lang, weight: 0, sites: new Set<string>(), sources: new Set<string>() };
      row.weight += weight;
      row.sites.add(page.site);
      if (row.sources.size < 3) row.sources.add(page.url);
      found.set(key, row);
    }
  }
  return [...found.values()]
    .filter((r) => (r.phrase.includes(" ") ? r.sites.size >= 2 || r.weight >= 3 : r.sites.size >= 2))
    .map((r) => ({ phrase: r.phrase, lang: r.lang, weight: Math.round(r.weight * 100) / 100, sites: r.sites.size, sources: [...r.sources] }))
    .sort((a, b) => b.sites - a.sites || b.weight - a.weight || b.phrase.split(" ").length - a.phrase.split(" ").length || a.phrase.localeCompare(b.phrase))
    .slice(0, 300);
}

type PageText = Pick<SeoPageFacts, "path" | "lang" | "title" | "description" | "priority"> & Partial<Pick<SeoPageFacts, "h1" | "summary" | "primaryKeyword">>;

/** Whether one of our pages in the keyword's language says it in its title, description or main heading. */
export function isTargeted(keyword: string, lang: Lang, pages: readonly PageText[]): boolean {
  return pages.some((p) => p.lang === lang && (saysKeyword(p.title, keyword, lang) || saysKeyword(p.description, keyword, lang) || (p.h1 ? saysKeyword(p.h1, keyword, lang) : false)));
}

/**
 * The page a keyword belongs to: the one in its language whose title,
 * description, address, summary and own keyword share most of its words
 * (at least half of them); the higher sitemap priority on a tie. Null when
 * none shares enough.
 */
export function bestPage(keyword: string, lang: Lang, pages: readonly PageText[]): string | null {
  const wanted = [...new Set(words(keyword, lang).filter((w) => !isStop(w, lang)).map((w) => stem(w, lang)))];
  if (!wanted.length) return null;
  let best: { path: string; score: number; priority: number } | null = null;
  for (const page of pages) {
    if (page.lang !== lang) continue;
    const weighted: [string, number][] = [
      [page.title, 3],
      [page.description, 2],
      [page.path.replace(/[/-]/g, " "), 2],
      [page.primaryKeyword ?? "", 2],
      [page.summary ?? "", 1],
    ];
    const stems = new Map<string, number>();
    for (const [text, weight] of weighted) for (const w of words(text, lang)) stems.set(stem(w, lang), Math.max(stems.get(stem(w, lang)) ?? 0, weight));
    const matched = wanted.filter((w) => stems.has(w));
    if (matched.length * 2 < wanted.length) continue;
    const score = matched.reduce((n, w) => n + stems.get(w)!, 0) / wanted.length;
    if (!best || score > best.score || (score === best.score && page.priority > best.priority)) best = { path: page.path, score, priority: page.priority };
  }
  return best?.path ?? null;
}

/** Every keyword with its page and whether it is targeted already; the gap is the competitors' phrases none of our pages targets. */
export function mapKeywords(
  keywords: readonly { keyword: string; lang: Lang; source: SeoKeywordMap["source"] }[],
  pages: readonly PageText[],
): { mapped: SeoKeywordMap[]; gap: SeoKeywordMap[] } {
  const mapped: SeoKeywordMap[] = [];
  const seen = new Set<string>();
  for (const k of keywords) {
    const key = `${k.lang}:${normalize(k.keyword, k.lang)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    mapped.push({ keyword: k.keyword, lang: k.lang, source: k.source, path: bestPage(k.keyword, k.lang, pages), targeted: isTargeted(k.keyword, k.lang, pages) });
  }
  return { mapped, gap: mapped.filter((m) => m.source === "competitor" && !m.targeted) };
}
