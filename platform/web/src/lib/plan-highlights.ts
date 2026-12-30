import type { PlanFeature, PlanLimits, SupportLevel } from "./plans";

/**
 * A plan's "What's included", in our own words for what the plan has.
 *
 * A Studio plan's is written from its own numbers and what it has when the
 * team leaves it empty in Admin › Plans: the pages a project may have,
 * storage, app users and languages, the project types, then the rest. Up to
 * 10 lines of up to 80 characters, like a typed one. 293 Written each time
 * the plan is read (plans.ts `plansWith`), never kept: lines kept with the
 * plan went on saying its old numbers ("Up to 10 pages" under "20 Studio
 * pages") once those, or the words here, had changed.
 *
 * 293.8 A list the team wrote, on a regular plan or a Studio one, is kept as
 * it wrote it. Our standard lines in it ("Up to 1,000 app users", "Email
 * support") still say what the plan has now (`linesNow`), the others stay
 * word for word.
 */

export type HighlightLang = "en" | "ar" | "tr";

/** The project types a Studio plan may have, in the order they're named. */
const KINDS = ["delivery", "food", "rides", "instructors", "school", "travel", "car_showroom", "realty"] as const satisfies readonly PlanFeature[];

/** What a line says for a number, or without a limit. */
type Counted = (n: number | null) => string;

interface Words {
  pages: Counted;
  storage: Counted;
  users: Counted;
  languages: Counted;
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

const WORDS: Record<HighlightLang, Words> = {
  en: {
    pages: (n) => (n === null ? "Unlimited pages per project" : n === 1 ? "1 page per project" : `Up to ${n} pages per project`),
    storage: (gb) => (gb === null ? "Unlimited media storage" : `${gb} GB of media storage`),
    users: (n) => (n === null ? "Unlimited app users" : `Up to ${n.toLocaleString("en")} app users`),
    languages: (n) => (n === null ? "Every app language" : n === 1 ? "1 app language" : `${n} app languages`),
    kinds: "Projects: ",
    kind: { delivery: "delivery", food: "food delivery", rides: "rides", instructors: "academies", school: "schools", travel: "travel", car_showroom: "car showrooms", realty: "real estate companies" },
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
    users: (n) => (n === null ? "مستخدمون بلا حد للتطبيق" : usersAr(n)),
    languages: (n) => (n === null ? "كل لغات التطبيق" : n === 1 ? "لغة واحدة للتطبيق" : n === 2 ? "لغتان للتطبيق" : `${ar(n, "لغات", "لغة")} للتطبيق`),
    kinds: "المشاريع: ",
    kind: { delivery: "التوصيل", food: "توصيل الطعام", rides: "الرحلات", instructors: "الأكاديميات", school: "المدارس", travel: "السفر", car_showroom: "معارض السيارات", realty: "شركات العقارات" },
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
    kind: { delivery: "teslimat", food: "yemek teslimatı", rides: "yolculuk", instructors: "akademiler", school: "okullar", travel: "seyahat", car_showroom: "otomobil galerileri", realty: "gayrimenkul şirketleri" },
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

/**
 * 293.8 The four regular plans' words (lib/plans.ts, and their translations in
 * content/ar and content/tr): their own where Studio's lines say the same
 * thing in others, and for what only they say.
 */
interface RegularWords extends Words {
  sources: Counted;
  push: string;
  editor: string;
  simpleEditor: string;
  payments: string;
  offline: string;
  rebuilds: string;
  chat: string;
  custom: string;
  team: string;
}

const REGULAR_WORDS: Record<HighlightLang, RegularWords> = {
  en: {
    ...WORDS.en,
    ios: "Android & iOS apps",
    android: "Android app (APK & AAB)",
    languages: (n) => (n === null ? "All app languages" : WORDS.en.languages(n)),
    manager: "A dedicated account manager",
    sources: (n) => (n === null ? "Unlimited connected platforms" : n === 1 ? "1 connected platform" : `${n} connected platforms`),
    push: "Push notifications",
    editor: "Full page editor",
    simpleEditor: "Simple page editor",
    payments: "Card payments in the app",
    offline: "Offline mode",
    rebuilds: "Automatic rebuilds when you change settings",
    chat: "Chat with your customers in the app",
    custom: "Custom features on request",
    team: "Several team members",
  },
  ar: {
    ...WORDS.ar,
    ios: "تطبيقات Android وiOS",
    android: "تطبيق Android \u200f(APK وAAB)",
    users: (n) => (n === null ? "عدد غير محدود من المستخدمين" : usersAr(n)),
    languages: (n) => (n === null ? "جميع لغات التطبيق" : WORDS.ar.languages(n)),
    publish: "ننشر على Google Play وApp Store نيابةً عنك",
    publishPlay: "ننشر على Google Play نيابةً عنك",
    support: { ...WORDS.ar.support, email: "دعم عبر البريد الإلكتروني" },
    manager: "مدير حساب مخصّص",
    sources: (n) => (n === null ? "عدد غير محدود من المنصات المتصلة" : n === 1 ? "منصة متصلة واحدة" : n === 2 ? "منصتان متصلتان" : ar(n, "منصات متصلة", "منصة متصلة")),
    push: "الإشعارات الفورية",
    editor: "محرّر صفحات كامل",
    simpleEditor: "محرّر صفحات بسيط",
    payments: "الدفع بالبطاقة داخل التطبيق",
    offline: "العمل دون اتصال",
    rebuilds: "إعادة البناء تلقائيًا عند تغيير الإعدادات",
    chat: "الدردشة مع عملائك داخل التطبيق",
    custom: "مزايا مخصّصة عند الطلب",
    team: "عدة أعضاء في الفريق",
  },
  tr: {
    ...WORDS.tr,
    ios: "Android ve iOS uygulamaları",
    android: "Android uygulaması (APK ve AAB)",
    publish: "Google Play ve App Store'da sizin için biz yayınlarız",
    publishPlay: "Google Play'de sizin için biz yayınlarız",
    manager: "Size özel bir hesap yöneticisi",
    sources: (n) => (n === null ? "Sınırsız bağlı platform" : `${n} bağlı platform`),
    push: "Anlık bildirimler",
    editor: "Tam sayfa düzenleyici",
    simpleEditor: "Basit sayfa düzenleyici",
    payments: "Uygulama içinde kartla ödeme",
    offline: "Çevrimdışı mod",
    rebuilds: "Ayarları değiştirdiğinizde otomatik yeniden derleme",
    chat: "Uygulamada müşterilerinizle sohbet",
    custom: "Talep üzerine özel özellikler",
    team: "Birden fazla ekip üyesi",
  },
};

const AR_COUNT = new Intl.PluralRules("ar");

/** An Arabic count with its noun: the plural from 3 to 10 (103 to 110 too), its own form from 11 to 99 where it has one, else the singular. */
function ar(n: number, few: string, other: string, many: string = other): string {
  const rule = AR_COUNT.select(n);
  return `${n.toLocaleString("en")} ${rule === "few" ? few : rule === "many" ? many : other}`;
}

/** An app's users in Arabic: "حتى 5 مستخدمين", "حتى 11 مستخدمًا", "حتى 1,000 مستخدم". */
function usersAr(n: number): string {
  if (n === 1) return "مستخدم واحد للتطبيق";
  return n === 2 ? "حتى مستخدمَين للتطبيق" : `حتى ${ar(n, "مستخدمين", "مستخدم", "مستخدمًا")} للتطبيق`;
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

/** The lines' places in a Studio plan's list, in order. */
const PLACES = ["pages", "storage", "users", "languages", "kinds", "phones", "second", "publish", "motion", "templates", "support", "manager", "stores"] as const;
/** 293.8 What our lines in a regular plan's list are about. */
const REGULAR_PLACES = ["phones", "publish", "sources", "users", "languages", "storage", "push", "editor", "payments", "offline", "rebuilds", "chat", "support", "manager", "custom", "team", "stores"] as const;
type Place = (typeof PLACES)[number] | (typeof REGULAR_PLACES)[number];

/** Only a Studio plan has pages per project. */
const isStudio = (plan: PlanNumbers) => plan.limits.studioPages !== undefined;

/** What our lines say of the plan as it is now, by place, in a Studio plan's order, without what `said` names. */
function placedLines(lang: HighlightLang, plan: PlanNumbers, said: readonly LineAbout[] = []): [Place, string][] {
  const studio = isStudio(plan);
  const w: Words = studio ? WORDS[lang] : REGULAR_WORDS[lang];
  const { limits } = plan;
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
  const lines: [Place, string | false | null][] = [
    ["pages", studio && say("pages") && w.pages(limits.studioPages ?? null)],
    ["storage", say("storage") && w.storage(limits.storageGb)],
    ["users", say("users") && w.users(limits.appUsers)],
    ["languages", say("languages") && w.languages(limits.languages)],
    ...kindLines.map((line): [Place, string] => ["kinds", line]),
    ["phones", say("phones") && (has("ios") ? w.ios : w.android)],
    ["second", couriers ? (staff ? w.courierStaff : w.courier) : staff],
    ["publish", say("publish") && has("auto_publish") && (has("ios") ? w.publish : w.publishPlay)],
    ["motion", say("studio_motion") && has("studio_motion") && w.motion],
    ["templates", say("studio_templates") && has("studio_templates") && w.templates],
    ["support", say("support") && w.support[limits.support]],
    ["manager", say("manager") && limits.accountManager && w.manager],
    // 138 Every plan; last, so a long list keeps its support lines.
    ["stores", say("stores") && w.moreStores],
  ];
  if (!studio) {
    const r = REGULAR_WORDS[lang];
    lines.push(
      ["sources", r.sources(limits.sources)],
      ["push", has("push") && r.push],
      ["editor", has("page_editor") ? r.editor : has("page_editor_basic") && r.simpleEditor],
      ["payments", has("card_payments") && r.payments],
      ["offline", has("offline_downloads") && r.offline],
      ["rebuilds", has("auto_rebuild") && r.rebuilds],
      ["chat", has("chat") && r.chat],
      ["custom", limits.customFeatures && r.custom],
      ["team", (limits.teamMembers === null || limits.teamMembers > 1) && r.team],
    );
  }
  return lines.flatMap(([place, line]): [Place, string][] => (line ? [[place, line.slice(0, HIGHLIGHT_LIMITS.length)]] : []));
}

export function planHighlights(lang: HighlightLang, plan: PlanNumbers): string[] {
  return placedLines(lang, plan)
    .map(([, line]) => line)
    .slice(0, HIGHLIGHT_LIMITS.lines);
}

/**
 * 293 The lines of a plan (in its words for the language, `planFor`) for a
 * card that says some of them by itself: the team's own, all of them; of
 * those written from the plan's numbers (293.8 and of our standard ones in a
 * Studio plan's own list), the ones about something else, so a card never
 * says a thing twice.
 */
export function linesBeside(lang: HighlightLang, plan: PlanNumbers & { highlights: readonly string[]; writtenIn?: readonly HighlightLang[] }, said: readonly LineAbout[]): string[] {
  if (plan.writtenIn?.includes(lang)) return placedLines(lang, plan, said).map(([, line]) => line);
  return isStudio(plan) ? linesNow(lang, plan, plan.highlights, { said }).map((l) => l.text) : [...plan.highlights];
}

/** The places every Studio list fills (the others only when the plan has it). */
const ALWAYS: readonly Place[] = ["pages", "storage", "users", "languages", "phones", "support"];

/** 293 Words the lines had before, "#" for a number. A list of the team's own may still have one of them (293.8), so words changed above are added here. */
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

/** 293.8 The same for the regular plans' lines. */
const EARLIER_REGULAR: typeof EARLIER = {
  en: { publish: ["We publish to Google Play & App Store", "We publish to all five app stores"] },
  ar: { publish: ["ننشر لك على Google Play وApp Store", "ننشر على متاجر التطبيقات الخمسة"] },
  tr: { publish: ["Google Play ve App Store'da sizin için yayınlarız", "Google Play ve App Store'da sizin için biz yayımlarız", "Google Play'de sizin için biz yayımlarız", "Beş uygulama mağazasının hepsinde biz yayımlarız"] },
};

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Patterns = Partial<Record<Place, RegExp>>;
const patterns = new Map<string, Patterns>();

/** Each place's words in a language, a Studio list's or a regular one's, today's and earlier ones, with any number in the numbers' places. */
function patternsOf(lang: HighlightLang, family: "studio" | "regular"): Patterns {
  const made = patterns.get(`${lang} ${family}`);
  if (made) return made;
  const r = REGULAR_WORDS[lang];
  const w: Words = family === "studio" ? WORDS[lang] : r;
  // None, one, two, a few, many (87) and other counts (500): Arabic has its own words for each.
  const counted = (say: Counted) => [say(null), say(1), say(2), ...[5, 987, 500].map((n) => say(n).replace(String(n), "#"))];
  const texts: Partial<Record<Place, readonly string[]>> = {
    storage: counted(w.storage),
    users: counted(w.users),
    languages: counted(w.languages),
    phones: [w.ios, w.android],
    publish: [w.publish, w.publishPlay],
    support: Object.values(w.support),
    manager: [w.manager],
    stores: [w.moreStores],
    ...(family === "studio"
      ? { pages: counted(w.pages), second: [w.courier, w.staff, w.staffSchools, w.staffAcademies, w.courierStaff], motion: [w.motion], templates: [w.templates] }
      : {
          sources: counted(r.sources),
          push: [r.push],
          editor: [r.editor, r.simpleEditor],
          payments: [r.payments],
          offline: [r.offline],
          rebuilds: [r.rebuilds],
          chat: [r.chat],
          custom: [r.custom],
          team: [r.team],
        }),
  };
  const earlier = (family === "studio" ? EARLIER : EARLIER_REGULAR)[lang];
  const list: Patterns = {};
  for (const [place, today] of Object.entries(texts) as [Place, readonly string[]][]) {
    list[place] = new RegExp(`^(?:${[...today, ...(earlier[place] ?? [])].map((t) => escaped(t).replace("#", "[\\d.,]+")).join("|")})$`);
  }
  if (family === "studio") {
    const kind = `(?:${Object.values(w.kind).map(escaped).join("|")})`;
    list.kinds = new RegExp(`^${escaped(w.kinds)}${kind}(?:(?:, |، |${escaped(w.and)})${kind})*$`);
  }
  patterns.set(`${lang} ${family}`, list);
  return list;
}

/** 293.8 What a line in a plan's own list is about when it's one of ours, in either family's words; null for the team's own. */
function placeOf(lang: HighlightLang, line: string, studio: boolean): Place | null {
  const places: readonly Place[] = studio ? PLACES : REGULAR_PLACES;
  return places.find((place) => patternsOf(lang, "studio")[place]?.test(line) || patternsOf(lang, "regular")[place]?.test(line)) ?? null;
}

/**
 * 293.8 The lines of a list as the plan is now. One of our standard lines is
 * said again from the plan's numbers and features (in `to`, another language
 * than the list's), once in a list, and left out when the plan doesn't have
 * it or `said` names it; the team's own lines (`ours: false`) stay word for
 * word.
 */
export function linesNow(
  lang: HighlightLang,
  plan: PlanNumbers,
  lines: readonly string[],
  { to = lang, said = [] }: { to?: HighlightLang; said?: readonly LineAbout[] } = {},
): { text: string; ours: boolean }[] {
  const now = placedLines(to, plan, said);
  const done = new Set<Place>();
  return lines.flatMap((line): { text: string; ours: boolean }[] => {
    const place = placeOf(lang, line, isStudio(plan));
    if (!place) return [{ text: line, ours: false }];
    if (done.has(place)) return [];
    done.add(place);
    return now.flatMap(([at, text]) => (at === place ? [{ text, ours: true }] : []));
  });
}

/**
 * 293 Whether a list of lines kept with a plan is one the code wrote, from
 * whatever numbers the plan had and in any words the lines have had: every
 * line in its place, and none of the team's. Only for plans saved before
 * the lines stopped being kept (`PlanSetting.linesKnown`).
 */
export function writtenByCode(lang: HighlightLang, lines: readonly string[]): boolean {
  const words = patternsOf(lang, "studio");
  let at = 0;
  for (const place of PLACES) {
    // A full list was cut at its tenth line.
    if (at === lines.length && lines.length === HIGHLIGHT_LIMITS.lines) return true;
    const from = at;
    while (at < lines.length && at - from < (place === "kinds" ? 2 : 1) && words[place]!.test(lines[at]!)) at++;
    if (at === from && ALWAYS.includes(place)) return false;
  }
  return at === lines.length;
}
