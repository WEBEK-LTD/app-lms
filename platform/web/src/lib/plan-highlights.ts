import type { PlanFeature, PlanLimits, SupportLevel } from "./plans";

/**
 * A Studio plan's "What's included", written from its own numbers and what
 * it has when the team leaves it empty in Admin › Plans: the pages a
 * project may have, storage, app users and languages, the project types,
 * then the rest. Up to 10 lines of up to 80 characters, like a typed one.
 *
 * 293 Written each time the plan is read (plans.ts `plansWith`), never kept:
 * lines kept with the plan went on saying its old numbers ("Up to 10 pages"
 * under "20 Studio pages") once those, or the words here, had changed.
 */

export type HighlightLang = "en" | "ar" | "tr";

/** The project types a Studio plan may have, in the order they're named. */
const KINDS = ["delivery", "food", "rides", "instructors", "school", "travel", "car_showroom"] as const satisfies readonly PlanFeature[];

const WORDS: Record<
  HighlightLang,
  {
    pages: (n: number | null) => string;
    storage: (gb: number | null) => string;
    users: (n: number | null) => string;
    languages: (n: number | null) => string;
    kinds: string;
    kind: Record<(typeof KINDS)[number], string>;
    comma: string;
    and: string;
    ios: string;
    android: string;
    courier: string;
    /** 116 The staff app of schools and academies (293 of the one the plan has), alone or with the couriers' app. */
    staff: string;
    staffSchools: string;
    staffAcademies: string;
    courierStaff: string;
    motion: string;
    templates: string;
    /** 138 Every plan: Google Play and the App Store (Google Play alone without the iOS app). */
    publish: string;
    publishPlay: string;
    /** 138 The other Android stores, connected with the client's own account. */
    moreStores: string;
    support: Record<SupportLevel, string>;
    manager: string;
  }
> = {
  en: {
    pages: (n) => (n === null ? "Unlimited pages per project" : n === 1 ? "1 page per project" : `Up to ${n} pages per project`),
    storage: (gb) => (gb === null ? "Unlimited media storage" : `${gb} GB of media storage`),
    users: (n) => (n === null ? "Unlimited app users" : `Up to ${n.toLocaleString("en")} app users`),
    languages: (n) => (n === null ? "Every app language" : n === 1 ? "1 app language" : `${n} app languages`),
    kinds: "Projects: ",
    kind: { delivery: "delivery", food: "food delivery", rides: "rides", instructors: "academies", school: "schools", travel: "travel", car_showroom: "car showrooms" },
    comma: ", ",
    and: " and ",
    ios: "Android and iOS apps",
    android: "An Android app",
    courier: "A second app for couriers",
    staff: "A staff app for schools and academies",
    staffSchools: "A staff app for schools",
    staffAcademies: "A staff app for academies",
    courierStaff: "Second apps for couriers and for staff",
    motion: "Motion in the editor",
    templates: "Pages saved as your own templates",
    publish: "We publish to Google Play and the App Store for you",
    publishPlay: "We publish to Google Play for you",
    moreStores: "Automatic updates to Galaxy Store, GetApps and AppGallery with your account",
    support: { email: "Email support", whatsapp: "WhatsApp support", priority: "Priority support", dedicated: "Fastest support" },
    manager: "Your own account manager",
  },
  ar: {
    pages: (n) => (n === null ? "صفحات غير محدودة لكل مشروع" : n === 1 ? "صفحة واحدة لكل مشروع" : n === 2 ? "حتى صفحتين لكل مشروع" : `حتى ${ar(n, "صفحات", "صفحة")} لكل مشروع`),
    storage: (gb) => (gb === null ? "مساحة وسائط بلا حد" : `${gb} غيغابايت لمساحة الوسائط`),
    users: (n) => (n === null ? "مستخدمون بلا حد للتطبيق" : `حتى ${ar(n, "مستخدمين", "مستخدم")} للتطبيق`),
    languages: (n) => (n === null ? "كل لغات التطبيق" : n === 1 ? "لغة واحدة للتطبيق" : n === 2 ? "لغتان للتطبيق" : `${ar(n, "لغات", "لغة")} للتطبيق`),
    kinds: "المشاريع: ",
    kind: { delivery: "التوصيل", food: "توصيل الطعام", rides: "الرحلات", instructors: "الأكاديميات", school: "المدارس", travel: "السفر", car_showroom: "معارض السيارات" },
    comma: "، ",
    and: " و",
    ios: "تطبيق Android وiOS",
    android: "تطبيق Android",
    courier: "تطبيق ثانٍ للمناديب",
    staff: "تطبيق للعاملين في المدارس والأكاديميات",
    staffSchools: "تطبيق للعاملين في المدارس",
    staffAcademies: "تطبيق للعاملين في الأكاديميات",
    courierStaff: "تطبيقات ثانية للمناديب وللعاملين",
    motion: "الحركة في المحرر",
    templates: "حفظ الصفحات كقوالب خاصة بك",
    publish: "ننشر التطبيق على Google Play وApp Store نيابةً عنك",
    publishPlay: "ننشر التطبيق على Google Play نيابةً عنك",
    moreStores: "تحديثات تلقائية على Galaxy Store وGetApps وAppGallery بحسابك",
    support: { email: "دعم بالبريد الإلكتروني", whatsapp: "دعم عبر WhatsApp", priority: "دعم بأولوية", dedicated: "أسرع دعم" },
    manager: "مدير حساب خاص بك",
  },
  tr: {
    pages: (n) => (n === null ? "Proje başına sınırsız sayfa" : `Proje başına ${n} sayfaya kadar`),
    storage: (gb) => (gb === null ? "Sınırsız medya alanı" : `${gb} GB medya alanı`),
    users: (n) => (n === null ? "Sınırsız uygulama kullanıcısı" : `${n.toLocaleString("tr")} uygulama kullanıcısına kadar`),
    languages: (n) => (n === null ? "Tüm uygulama dilleri" : `${n} uygulama dili`),
    kinds: "Projeler: ",
    kind: { delivery: "teslimat", food: "yemek teslimatı", rides: "yolculuk", instructors: "akademiler", school: "okullar", travel: "seyahat", car_showroom: "otomobil galerileri" },
    comma: ", ",
    and: " ve ",
    ios: "Android ve iOS uygulaması",
    android: "Android uygulaması",
    courier: "Kuryeler için ikinci bir uygulama",
    staff: "Okullar ve akademiler için personel uygulaması",
    staffSchools: "Okullar için personel uygulaması",
    staffAcademies: "Akademiler için personel uygulaması",
    courierStaff: "Kuryeler ve personel için ikinci uygulamalar",
    motion: "Editörde hareket",
    templates: "Sayfaları kendi şablonunuz olarak kaydetme",
    publish: "Google Play ve App Store'da sizin için yayınlıyoruz",
    publishPlay: "Google Play'de sizin için yayınlıyoruz",
    moreStores: "Kendi hesabınızla Galaxy Store, GetApps ve AppGallery'ye otomatik güncellemeler",
    support: { email: "E-posta desteği", whatsapp: "WhatsApp desteği", priority: "Öncelikli destek", dedicated: "En hızlı destek" },
    manager: "Size özel hesap yöneticisi",
  },
};

/** An Arabic count: the plural from 3 to 10, the singular otherwise. */
function ar(n: number, plural: string, singular: string): string {
  return `${n.toLocaleString("en")} ${n >= 3 && n <= 10 ? plural : singular}`;
}

export const HIGHLIGHT_LIMITS = { lines: 10, length: 80 } as const;

/** A list in words: "a, b and c". */
function listOf(items: string[], w: { comma: string; and: string }): string {
  return items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(w.comma)}${w.and}${items.at(-1)}`;
}

/** What a line is about, a feature by its own id: a card that says some of it already leaves those lines out (`linesBeside`). */
export type LineAbout = "pages" | "storage" | "users" | "languages" | "phones" | "publish" | "support" | "manager" | "stores" | PlanFeature;

interface PlanNumbers {
  features: readonly PlanFeature[];
  limits: PlanLimits;
}

/** The plan's lines from its numbers, in order, without what `said` names. */
function linesOf(lang: HighlightLang, plan: PlanNumbers, said: readonly LineAbout[] = []): string[] {
  const w = WORDS[lang];
  const say = (about: LineAbout) => !said.includes(about);
  const has = (f: PlanFeature) => plan.features.includes(f);
  const kinds = KINDS.filter((k) => has(k) && say(k)).map((k) => w.kind[k]);
  // The project types on one line, or two when they don't fit.
  const kindLines: string[] = [];
  if (kinds.length) {
    const line = `${w.kinds}${listOf(kinds, w)}`;
    if (line.length <= HIGHLIGHT_LIMITS.length) kindLines.push(line);
    else {
      const half = Math.ceil(kinds.length / 2);
      kindLines.push(`${w.kinds}${kinds.slice(0, half).join(w.comma)}`, `${w.kinds}${listOf(kinds.slice(half), w)}`);
    }
  }
  const couriers = has("courier_app") && say("courier_app");
  // 116 Schools' and academies' staff app comes with their kind.
  const staff = has("school") ? (has("instructors") ? w.staff : w.staffSchools) : has("instructors") ? w.staffAcademies : null;
  return [
    say("pages") ? w.pages(plan.limits.studioPages ?? null) : null,
    say("storage") ? w.storage(plan.limits.storageGb) : null,
    say("users") ? w.users(plan.limits.appUsers) : null,
    say("languages") ? w.languages(plan.limits.languages) : null,
    ...kindLines,
    say("phones") ? (has("ios") ? w.ios : w.android) : null,
    couriers ? (staff ? w.courierStaff : w.courier) : staff,
    say("publish") && has("auto_publish") ? (has("ios") ? w.publish : w.publishPlay) : null,
    say("studio_motion") && has("studio_motion") ? w.motion : null,
    say("studio_templates") && has("studio_templates") ? w.templates : null,
    say("support") ? w.support[plan.limits.support] : null,
    say("manager") && plan.limits.accountManager ? w.manager : null,
    // 138 Every plan; last, so a long list keeps its support lines.
    say("stores") ? w.moreStores : null,
  ].flatMap((l) => (l ? [l.slice(0, HIGHLIGHT_LIMITS.length)] : []));
}

export function planHighlights(lang: HighlightLang, plan: PlanNumbers): string[] {
  return linesOf(lang, plan).slice(0, HIGHLIGHT_LIMITS.lines);
}

/**
 * 293 The lines of a plan (in its words for the language, `planFor`) for a
 * card that says some of them by itself: the team's own, all of them; of
 * those written from the plan's numbers, the ones about something else, so
 * a card never says a thing twice.
 */
export function linesBeside(lang: HighlightLang, plan: PlanNumbers & { highlights: readonly string[]; writtenIn?: readonly HighlightLang[] }, said: readonly LineAbout[]): string[] {
  return plan.writtenIn?.includes(lang) ? linesOf(lang, plan, said) : [...plan.highlights];
}

/** The lines' places in a list, in order. */
const PLACES = ["pages", "storage", "users", "languages", "kinds", "phones", "second", "publish", "motion", "templates", "support", "manager", "stores"] as const;
type Place = (typeof PLACES)[number];
/** The places every list fills (the others only when the plan has it). */
const ALWAYS: readonly Place[] = ["pages", "storage", "users", "languages", "phones", "support"];

/** 293 Words the lines had before, "#" for a number. Lines aren't kept any more, so a new wording needs no entry here. */
const EARLIER: Record<HighlightLang, Partial<Record<Place, readonly string[]>>> = {
  en: { publish: ["We publish to the stores for you"] },
  ar: {
    pages: ["صفحات بلا حد لكل مشروع"],
    storage: ["# جيجابايت لمساحة الوسائط"],
    phones: ["تطبيق أندرويد وiOS", "تطبيق أندرويد"],
    second: ["تطبيق ثانٍ للمندوبين", "تطبيقات ثانية للمندوبين وللعاملين"],
    publish: ["ننشر التطبيق في المتاجر نيابةً عنك"],
    support: ["دعم عبر واتساب"],
  },
  tr: { publish: ["Mağazalarda sizin için yayınlıyoruz"] },
};

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const patterns = new Map<HighlightLang, [Place, RegExp][]>();

/** Each place's words in a language, today's and earlier ones, with any number in the numbers' places. */
function patternsOf(lang: HighlightLang): [Place, RegExp][] {
  const made = patterns.get(lang);
  if (made) return made;
  const w = WORDS[lang];
  // None, one, two, a few (its own plural in Arabic) and many.
  const counted = (say: (n: number | null) => string) => [say(null), say(1), say(2), say(5).replace("5", "#"), say(987).replace("987", "#")];
  const today: Record<Exclude<Place, "kinds">, readonly string[]> = {
    pages: counted(w.pages),
    storage: counted(w.storage),
    users: counted(w.users),
    languages: counted(w.languages),
    phones: [w.ios, w.android],
    second: [w.courier, w.staff, w.staffSchools, w.staffAcademies, w.courierStaff],
    publish: [w.publish, w.publishPlay],
    motion: [w.motion],
    templates: [w.templates],
    support: Object.values(w.support),
    manager: [w.manager],
    stores: [w.moreStores],
  };
  const kind = `(?:${Object.values(w.kind).map(escaped).join("|")})`;
  const list = PLACES.map((place): [Place, RegExp] => {
    if (place === "kinds") return [place, new RegExp(`^${escaped(w.kinds)}${kind}(?:(?:, |، |${escaped(w.and)})${kind})*$`)];
    const texts = [...today[place], ...(EARLIER[lang][place] ?? [])];
    return [place, new RegExp(`^(?:${texts.map((t) => escaped(t).replace("#", "[\\d.,]+")).join("|")})$`)];
  });
  patterns.set(lang, list);
  return list;
}

/**
 * 293 Whether a list of lines kept with a plan is one the code wrote, from
 * whatever numbers the plan had and in any words the lines have had: every
 * line in its place, and none of the team's. Only for plans saved before
 * the lines stopped being kept (`PlanSetting.linesKnown`).
 */
export function writtenByCode(lang: HighlightLang, lines: readonly string[]): boolean {
  let at = 0;
  for (const [place, words] of patternsOf(lang)) {
    // A full list was cut at its tenth line.
    if (at === lines.length && lines.length === HIGHLIGHT_LIMITS.lines) return true;
    const from = at;
    while (at < lines.length && at - from < (place === "kinds" ? 2 : 1) && words.test(lines[at]!)) at++;
    if (at === from && ALWAYS.includes(place)) return false;
  }
  return at === lines.length;
}
