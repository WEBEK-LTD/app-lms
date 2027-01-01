import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import type { DataStore } from "../../../data/store";
import type { FormState } from "../../../forms";
import { field } from "../../../owner/content/build";
import type { Pick, Status } from "../../../owner/content/types";
import { builtInDocument, fieldProblem, ownText, shownText } from "../../../site-editor/document";
import { builtInFor, editorDocument, editorPage, type EditorPage } from "../../../site-editor/registry";
import type { Device, SiteDocument, SitePageRecord, SiteSection } from "../../../site-editor/types";
import { widgetInfo, type WidgetField, type WidgetInfo } from "../../../site-editor/widgets";
import type { StaffContext } from "../../api/http";
import { choices, status, word, type Words } from "../build";
import type { AdminContent } from "../types";
import { changing, LANG_WORDS, said, stable, type Answer } from "./content-editing";
import { SITE_WORDS } from "./site-editor-words";

/** 326 The site editor on the phone: a page's working copy read and saved as the website's editor does, and its words in the person's language. */

/** The site's own sections and the editor's actions bring the whole website's drawing with them: loaded when a page is opened or changed. */
export const editorActions = () => import("@/app/actions/site-editor");

export const DEVICE_WORDS: Record<Device, readonly [string, string, string]> = { desktop: ["Desktop", "الكمبيوتر", "Masaüstü"], tablet: ["Tablet", "التابلت", "Tablet"], phone: ["Phone", "الهاتف", "Telefon"] };

const PAGES: Words = {
  home: ["Home", "الرئيسية", "Ana sayfa"],
  pricing: ["Pricing", "الأسعار", "Fiyatlar"],
  features: ["Features", "المميزات", "Özellikler"],
  solutions: ["Solutions", "الحلول", "Çözümler"],
  "yallapp-studio": ["Yallapp Studio", "يلا آب ستوديو (Yallapp Studio)", "Yallapp Studio"],
  templates: ["Templates", "القوالب", "Şablonlar"],
  "how-it-works": ["How it works", "كيف يعمل", "Nasıl çalışır"],
  integrations: ["Integrations", "الربط مع الخدمات", "Entegrasyonlar"],
  contact: ["Contact", "تواصل معنا", "İletişim"],
  faq: ["FAQ", "الأسئلة الشائعة", "SSS"],
  "yallapp-courier": ["Yallapp Courier", "تطبيق المندوب (Yallapp Courier)", "Yallapp Courier"],
  "yallapp-community": ["Yallapp Community", "مجتمع Yallapp", "Yallapp Community"],
  demo: ["Demo", "التطبيقات التجريبية", "Demo"],
  "demo-studio": ["Studio demo", "عروض Studio التجريبية", "Studio demosu"],
  designers: ["Designer pages", "صفحات المصممين", "Tasarımcı sayfaları"],
  developers: ["Developers", "المطورون", "Geliştiriciler"],
  compare: ["Compare", "المقارنة", "Karşılaştırma"],
  docs: ["Docs", "مركز المساعدة", "Dokümanlar"],
  solution: ["Solution page (template)", "صفحة الحل (نموذج)", "Çözüm sayfası (şablon)"],
  template: ["Template page (template)", "صفحة القالب (نموذج)", "Şablon sayfası (şablon)"],
  story: ["Story page (template)", "صفحة القصة (نموذج)", "Hikâye sayfası (şablon)"],
  doc: ["Doc article (template)", "صفحة المقال (نموذج)", "Makale sayfası (şablon)"],
  occasion: ["Occasion page (template)", "صفحة المناسبة (نموذج)", "Özel gün sayfası (şablon)"],
  header: ["Header", "رأس الصفحة", "Üst bölüm"],
  footer: ["Footer", "تذييل الصفحة", "Alt bölüm"],
};
/** A page's name; one made in the editor has the title the team gave it. */
export const pageName = (c: AdminContent, page: { key: string; label: string }): string => (PAGES[page.key] ? word(c, PAGES, page.key) : page.label);
export const PAGE_NAMES = PAGES;

const CONTENT: Words = { ...PAGES, "API reference": ["API reference", "مرجع الواجهة البرمجية", "API referansı"] };
const SENTENCE = /(?<=\.) (?=[A-Z{])/;
const STARTS = /^Its texts start as Admin › Website content › (.+?)'s\.$/;

/** One sentence of the editor's own words; null when it isn't translated. */
function sentence(text: string, at: 0 | 1): string | null {
  const own = SITE_WORDS[text]?.[at];
  if (own) return own;
  const line = /^List: line (\d+)$/.exec(text)?.[1];
  if (line) return at === 0 ? `القائمة: السطر ${line}` : `Liste: ${line}. satır`;
  const from = STARTS.exec(text)?.[1];
  const page = from ? Object.values(CONTENT).find((w) => w[0] === from) : undefined;
  if (page) return at === 0 ? `تبدأ نصوصه من نصوص صفحة «${page[1]}» في محتوى الموقع.` : `Metinleri Yönetim › Web sitesi içeriği › ${page[2]} metinleriyle başlar.`;
  return null;
}
/** The editor's English (a section's name, a field, a note) in the person's language, sentence by sentence. */
export function say(c: AdminContent, text: string): string {
  if (c.lang !== "ar" && c.lang !== "tr") return text;
  const at = c.lang === "ar" ? 0 : 1;
  return sentence(text, at) ?? text.split(SENTENCE).map((s) => sentence(s, at) ?? s).join(" ");
}
/** What of a text has no Arabic or Turkish yet (the test). */
export const unsaid = (text: string): string[] => (sentence(text, 0) ? [] : text.split(SENTENCE).filter((s) => !sentence(s, 0) || !sentence(s, 1)));

/** A list's items, one and several. */
export const NOUNS: Record<string, { one: readonly [string, string, string]; all: readonly [string, string, string] }> = {
  column: { one: ["column", "عمود", "sütun"], all: ["Columns", "الأعمدة", "Sütunlar"] },
  line: { one: ["line", "سطر", "satır"], all: ["Lines", "الأسطر", "Satırlar"] },
  link: { one: ["link", "رابط", "bağlantı"], all: ["Links", "الروابط", "Bağlantılar"] },
  feature: { one: ["feature", "ميزة", "özellik"], all: ["Features", "المميزات", "Özellikler"] },
  number: { one: ["number", "رقم", "sayı"], all: ["Numbers", "الأرقام", "Sayılar"] },
  question: { one: ["question", "سؤال", "soru"], all: ["Questions", "الأسئلة", "Sorular"] },
};

// ---- A page's working copy ----

export interface OpenPage {
  page: EditorPage;
  record: SitePageRecord | null;
  doc: SiteDocument;
}
export async function openPage(store: DataStore, key: string | null | undefined): Promise<OpenPage | null> {
  const page = await editorPage(key, store);
  if (!page) return null;
  const record = await store.getSitePage(page.key);
  return { page, record, doc: editorDocument(page.key, record) ?? builtInDocument(page.key) };
}

export const docKey = (key: string) => `site ${key}`;
export const readDoc = (who: StaffContext, key: string) => async () => (await openPage(who.deps.store, key))?.doc;
const GONE: Answer = { ok: false, error: "This page isn't there any more. It may have been deleted." };

/** The page's draft after a change, saved as "Save draft" does and kept to undo. */
export async function changeDoc(who: StaffContext, key: string, edit: (doc: SiteDocument) => SiteDocument | Answer): Promise<Answer> {
  const open = await openPage(who.deps.store, key);
  if (!open) return GONE;
  const next = edit(open.doc);
  if ("ok" in next) return next;
  if (stable(next) === stable(open.doc)) return { ok: true };
  const { saveSiteDraftAction } = await editorActions();
  return changing(who, docKey(key), readDoc(who, key), () => saveSiteDraftAction({ page: key, doc: next, rev: open.record?.rev ?? 0, auto: false }));
}

const first = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** Why a field's value isn't allowed, without the field's name (it is beside it). */
export function wrongIn(f: Parameters<typeof fieldProblem>[0], value: string): string | null {
  const problem = fieldProblem({ ...f, label: "" }, value);
  return problem ? first(problem.slice(2)) : null;
}

/** The editor's answer with "Section 3 (Heading): " left out: the phone's form is that section's. `at`: the field each kind of problem is about. */
export function answered(answer: Answer, message: string, at: [RegExp, string][] = []): FormState {
  if (answer.ok) return said(answer, message);
  const error = first(answer.error.replace(/^Section \d+(?: \([^)]*\))?: |^Page settings: /, ""));
  const name = at.find(([like]) => like.test(error))?.[1];
  return name ? { errors: { [name]: error } } : { message: error };
}

// ---- Its texts ----

export type BuiltIn = Partial<Record<Lang, Record<string, string>>>;
/** The built-in texts of the site's sections on a page, by section and language: what an empty field shows. */
export async function builtInTexts(key: string, langs: readonly Lang[] = LANGS): Promise<Record<string, BuiltIn>> {
  const [{ sectionWords }, { sharedSectionWords }] = await Promise.all([import("@/site/page-sections"), import("@/site/editor/sections")]);
  const out: Record<string, BuiltIn> = {};
  for (const lang of langs) for (const [type, fields] of Object.entries({ ...(await sectionWords(key, lang)), ...(await sharedSectionWords(lang)) })) (out[type] ??= {})[lang] = fields;
  return out;
}

/** What visitors read in a field: its own text, the built-in one, else the English. */
export const readText = (content: SiteSection["content"], lang: Lang, f: WidgetField, builtIn?: BuiltIn): string => (f.kind === "choice" ? ownText(content, "en", f.name) : shownText(content, lang, f.name, builtIn?.[lang]?.[f.name]).text);

export const sectionName = (c: AdminContent, type: string): string => {
  const info = widgetInfo(type);
  return info ? say(c, info.name) : type;
};
/** The start of a section's title or text, for lists. */
export function sectionText(section: SiteSection, lang: Lang, builtIn?: BuiltIn): string {
  const text = ["title", "headline", "text", "label", "heading", "caption", "about"].map((f) => shownText(section.content, lang, f, builtIn?.[lang]?.[f]).text).find(Boolean) ?? "";
  const inItems = text || section.items.map((item) => ["label", "title", "text", "question"].map((f) => shownText(item.content, lang, f).text).find(Boolean)).filter(Boolean).join(" · ");
  return inItems.replace(/\s+/g, " ").slice(0, 120);
}

// ---- Choices and states ----

/** The language and the device a page is looked at in. */
export const lookPicks = (c: AdminContent): Pick[] => [
  { name: "lang", label: c.w("Language", "اللغة", "Dil"), value: LANGS.includes(c.lang as Lang) ? c.lang : "en", options: choices(c, LANG_WORDS) },
  { name: "device", label: c.w("Device", "الجهاز", "Cihaz"), value: "phone", options: choices(c, DEVICE_WORDS) },
];
export const pickedLang = (c: AdminContent): Lang => (c.picked.lang ?? "en") as Lang;
export const pickedDevice = (c: AdminContent): Device => (c.picked.device ?? "phone") as Device;
export const langLabel = (c: AdminContent, lang: Lang): string => word(c, LANG_WORDS, lang);
export const nativeName = (lang: Lang): string => LANG_INFO[lang].nativeName;

export const hasDraft = (r: SitePageRecord | null | undefined): boolean => Boolean(r?.draft && r.draftAt && (!r.publishedAt || r.draftAt > r.publishedAt));
export function pageStatus(c: AdminContent, r: SitePageRecord | null | undefined, kind: EditorPage["kind"]): Status {
  if (hasDraft(r)) return status(r!.published ? c.w("Draft, not published", "مسودة لم تُنشر", "Yayınlanmamış taslak") : c.w("Draft", "مسودة", "Taslak"), "warn");
  if (r?.published) return status(c.w(`Published, version ${r.version}`, `منشورة، النسخة ${r.version}`, `Yayında, sürüm ${r.version}`), "success");
  return status(kind === "custom" ? c.w("Not on the site", "ليست على الموقع", "Sitede değil") : c.w("As it is in code", "كما هي في الكود", "Koddaki hâliyle"));
}

/** Whether the draft is the page as it is in code, brought back: published as no document at all, so it keeps up with the code. */
export const isInCode = (o: OpenPage): boolean => Boolean(o.record?.draft) && o.page.kind !== "custom" && stable(o.doc) === stable(builtInFor(o.page.key));

export const isSiteSection = (info: WidgetInfo): boolean => info.group === "site";
export const overField = (c: AdminContent) =>
  field.switch("over", c.w("Save over someone else's change", "الحفظ فوق تعديل شخص آخر", "Başkasının değişikliğinin üzerine kaydet"), { hint: c.w("Only needed when saving says that someone else changed this meanwhile.", "يلزم فقط إذا ظهر عند الحفظ أن شخصًا آخر عدّل هذا الجزء في هذه الأثناء.", "Yalnızca kaydederken bunu bu sırada başkasının değiştirdiği söylenirse gerekir.") });
