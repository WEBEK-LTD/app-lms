import type { Lang } from "@/i18n/config";
import { LANG_INFO, LANGS } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { seoNote, type SeoNoteId } from "@/app/admin/seo/notes";
import type { FormState } from "../../../forms";
import { count } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { Base, Option, Pick, Runs, Section, Status, To, Tone } from "../../../owner/content/types";
import { FIXABLE } from "../../../seo-bot/audit";
import { isBotPath } from "../../../seo-bot/pages";
import { KIND_NAMES, type SeoKind } from "../../../seo-bot/site-template";
import type { Rating } from "../../../seo-bot/speed";
import type { SeoChangeReason, SeoField, SeoIssueType } from "../../../seo-bot/types";
import type { StaffContext } from "../../api/http";
import { word } from "../build";
import { sayer } from "../says";
import type { AdminContent } from "../types";
import { BOT_SAYS } from "./seo-says";

/** 326 Admin › SEO in Yallapp Business: what its collections share (seo*.ts). */

type Said = readonly [english: string, arabic: string, turkish: string];

export const ISSUES: Record<SeoIssueType, Said> = {
  title_missing: ["Title missing", "العنوان مفقود", "Başlık eksik"],
  title_short: ["Title too short", "العنوان قصير جدًا", "Başlık çok kısa"],
  title_long: ["Title too long", "العنوان طويل جدًا", "Başlık çok uzun"],
  desc_missing: ["Description missing", "الوصف مفقود", "Açıklama eksik"],
  desc_short: ["Description too short", "الوصف قصير جدًا", "Açıklama çok kısa"],
  desc_long: ["Description too long", "الوصف طويل جدًا", "Açıklama çok uzun"],
  title_duplicate: ["Same title as another page", "العنوان مكرر في صفحة أخرى", "Başka bir sayfayla aynı başlık"],
  desc_duplicate: ["Same description as another page", "الوصف مكرر في صفحة أخرى", "Başka bir sayfayla aynı açıklama"],
  canonical_missing: ["Canonical address missing", "الرابط الأساسي (canonical) مفقود", "Standart (canonical) adres eksik"],
  hreflang_missing: ["Language links (hreflang) missing", "روابط اللغات (hreflang) مفقودة", "Dil bağlantıları (hreflang) eksik"],
  jsonld_missing: ["Structured data (JSON-LD) missing", "البيانات المنظمة (JSON-LD) مفقودة", "Yapılandırılmış veri (JSON-LD) eksik"],
  h1_missing: ["Main heading (H1) missing", "العنوان الرئيسي للصفحة (H1) مفقود", "Ana başlık (H1) eksik"],
  lang_missing: ["Language version missing (shows English)", "نسخة اللغة مفقودة (تظهر بالإنجليزية)", "Dil sürümü eksik (İngilizce gösteriyor)"],
};

export const FIELDS: Record<SeoField, Said> = {
  title: ["Title", "العنوان", "Başlık"],
  description: ["Description", "الوصف", "Açıklama"],
  image: ["Share image", "صورة المشاركة", "Paylaşım görseli"],
  noindex: ["Search engines", "محركات البحث", "Arama motorları"],
  sitemap: ["Sitemap", "خريطة الموقع", "Site haritası"],
  focus: ["Focus keyword", "الكلمة الأساسية", "Odak anahtar kelime"],
};

export const REASONS: Record<SeoChangeReason, Said> = {
  title_long: ["Title too long", "العنوان طويل جدًا", "Başlık çok uzun"],
  title_short: ["Title too short", "العنوان قصير جدًا", "Başlık çok kısa"],
  title_missing: ["Title missing", "العنوان مفقود", "Başlık eksik"],
  title_duplicate: ["Same title as another page", "العنوان مكرر في صفحة أخرى", "Başka bir sayfayla aynı başlık"],
  desc_long: ["Description too long", "الوصف طويل جدًا", "Açıklama çok uzun"],
  desc_short: ["Description too short", "الوصف قصير جدًا", "Açıklama çok kısa"],
  desc_missing: ["Description missing", "الوصف مفقود", "Açıklama eksik"],
  desc_duplicate: ["Same description as another page", "الوصف مكرر في صفحة أخرى", "Başka bir sayfayla aynı açıklama"],
  keyword_gsc: ["Searched words (Search Console)", "كلمات يبحث عنها الناس (Search Console)", "Aranan kelimeler (Search Console)"],
  keyword_gap: ["Competitors' words (the gap)", "كلمات المنافسين (غير المستخدمة لدينا)", "Rakiplerin kelimeleri (bizde olmayanlar)"],
  manual: ["Set by the team", "كتبه الفريق", "Ekip tarafından yazıldı"],
  keyword_focus: ["The page's focus keyword", "الكلمة الأساسية للصفحة", "Sayfanın odak anahtar kelimesi"],
};

const LANG_WORDS: Record<Lang, Said> = { en: ["English", "الإنجليزية", "İngilizce"], ar: ["Arabic", "العربية", "Arapça"], tr: ["Turkish", "التركية", "Türkçe"] };
export const langName = (c: AdminContent, lang: Lang): string => word(c, LANG_WORDS, lang);
export const langOptions = (c: AdminContent): Option[] => LANGS.map((value) => ({ value, label: langName(c, value) }));
export const isLang = (value: unknown): value is Lang => typeof value === "string" && (LANGS as readonly string[]).includes(value);
export const allOf = (c: AdminContent): Option => ({ value: "", label: c.w("All", "الكل", "Tümü") });
export const langPick = (c: AdminContent): Pick => ({ name: "lang", label: c.w("Language", "اللغة", "Dil"), options: [allOf(c), ...langOptions(c)], value: "" });
export const pickedLang = (c: AdminContent): Lang | null => (isLang(c.picked.lang) ? c.picked.lang : null);

export const kindName = (c: AdminContent, kind: string): string => (Object.hasOwn(KIND_NAMES, kind) ? KIND_NAMES[kind as SeoKind][c.lang === "ar" || c.lang === "tr" ? c.lang : "en"] : kind);

const sayers = new Map<Lang, (english: string) => string>();
/** A text the bot wrote in English, in the person's language. */
export const botSaid = (c: AdminContent, text: string): string => {
  const known = sayers.get(c.lang) ?? sayer(c.lang, BOT_SAYS, (english) => english);
  sayers.set(c.lang, known);
  return known(text);
};

/** An address, or numbers with an arrow between them, in their own order inside Arabic. */
export const ltr = (c: Base, text: string): string => (c.lang === "ar" ? `\u2066${text}\u2069` : text);
/** A page's address in its language. */
export const address = (c: Base, lang: Lang, path: string): string => ltr(c, localePath(lang, path));
export const fromTo = (c: Base, before: string, after: string): string => ltr(c, `${before} → ${after}`);
/** One decimal, as Search Console's positions are. */
export const place = (c: Base, n: number): string => n.toLocaleString(LANG_INFO[c.lang].intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const pagesCount = (c: AdminContent, n: number): string => c.w(`${count(c, n)} ${n === 1 ? "page" : "pages"}`, n === 1 ? "صفحة واحدة" : n === 2 ? "صفحتان" : `${count(c, n)} ${n % 100 >= 3 && n % 100 <= 10 ? "صفحات" : "صفحة"}`, `${count(c, n)} sayfa`);
export const letters = (c: AdminContent, n: number): string => c.w(`${count(c, n)} ${n === 1 ? "character" : "characters"}`, `عدد الحروف ${count(c, n)}`, `${count(c, n)} karakter`);
/** A chart's day. */
export const chartDay = (c: Base, day: string): string => new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/** A line over the days that have a figure. */
export function dayChart(c: Base, name: string, days: readonly string[], values: readonly (number | null)[], texts: (n: number) => string, upsideDown = false): Section["chart"] {
  const known = days.flatMap((day, i) => (values[i] === null || values[i] === undefined ? [] : [{ day, n: values[i] }]));
  return { kind: "line", labels: known.map((k) => chartDay(c, k.day)), series: [{ name, values: known.map((k) => (upsideDown ? -k.n : k.n)), texts: known.map((k) => texts(k.n)) }] };
}

export const note = (text: string | null, tone: Tone = "info"): Section => ({ title: null, text, tone });
export const plain = (title: string | null, text: string): Section => ({ title, text });
export const only = <T>(list: (T | null | undefined | false)[]): T[] => list.filter((x): x is T => Boolean(x));

const packed = (text: string) => Buffer.from(text, "utf8").toString("base64url");
const unpacked = (text: string) => Buffer.from(text, "base64url").toString("utf8");

/** An ID of an address, or of a name: with none of the signs an API address gives a meaning to. */
export const idOfText = packed;
export const textOfId = (id: string): string => (id.length <= 2000 ? unpacked(id) : "");

/** A page in a language: `ar.` and its address. */
export const pageId = (lang: Lang, path: string): string => `${lang}.${packed(path)}`;
export function pageOfId(id: string | null): { lang: Lang; path: string } | null {
  const [lang, rest] = (id ?? "").split(".");
  const path = rest ? textOfId(rest) : "";
  return isLang(lang) && path.length <= 255 && isBotPath(path) ? { lang, path } : null;
}
/** The page's own page in the app, for the website's pages the bot looks after. */
export const toPage = (lang: Lang, path: string): To | undefined => (isBotPath(path) ? { collection: "seo-pages", item: pageId(lang, path) } : undefined);

export const botFixes = (c: AdminContent, type: SeoIssueType): Status => (FIXABLE.has(type) ? { label: c.w("Bot fixes", "يصلحها البرنامج", "Bot düzeltir"), tone: "warn" } : { label: c.w("For the team", "للفريق", "Ekip için"), tone: "neutral" });

export const ratingTone = (rating: Rating | null): Tone | undefined => (rating === "good" ? "good" : rating === "improve" ? "warn" : rating === "poor" ? "bad" : undefined);

/** One read for a whole request: a page's choices and its content ask for the same large run. Only for pages nothing changes. */
const reads = new WeakMap<StaffContext, Map<string, Promise<unknown>>>();
export function once<T>(c: AdminContent, name: string, read: () => Promise<T>): Promise<T> {
  const mine = reads.get(c.staff) ?? new Map<string, Promise<unknown>>();
  reads.set(c.staff, mine);
  if (!mine.has(name)) mine.set(name, read());
  return mine.get(name) as Promise<T>;
}

type FormAction = (data: FormData) => Promise<void>;
type Fields = string | readonly string[];

/**
 * The SEO actions say how they went in the address they go to (`?note=`).
 * Here it is the action's answer: a good or plain note is its message, a
 * warning is a refusal, beside its field when `at` names one.
 */
export function noted(action: FormAction, at: Partial<Record<SeoNoteId, Fields>> = {}): Runs<StaffContext> {
  return async (data): Promise<FormState> => {
    try {
      await action(data);
      return { ok: true };
    } catch (error) {
      const found = noteOf(error);
      if (!found) throw error;
      if (found.tone === "success" || found.tone === "info") return { ok: true, message: found.text };
      const names = at[found.id];
      return names ? { message: found.text, errors: Object.fromEntries([names].flat().map((name) => [name, found.text])) } : { message: found.text };
    }
  };
}

/** The note an action went away with, and what was wrong (`why`). */
export function noteOf(error: unknown): { id: SeoNoteId; tone: "success" | "warn" | "danger" | "info"; text: string; why: string | null } | null {
  const to = redirectedTo(error);
  if (to === null) return null;
  const query = new URL(to, "http://admin.local").searchParams;
  const found = seoNote(query.get("note"));
  return found && { ...found, why: query.get("why") };
}
