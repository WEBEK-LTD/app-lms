import { saveSeoSiteSectionAction, undoSeoSiteSectionAction } from "@/app/actions/admin-seo-site";
import { LANGS } from "@/i18n/config";
import { dayTime } from "../../../owner/content/build";
import type { Action, Field, FormValues, Runs, Section } from "../../../owner/content/types";
import { readSeoSiteSettings, SETTING_DEFAULTS } from "../../../seo-bot/site-cache";
import { formSection } from "../../../seo-bot/site-form";
import { KIND_NAMES, parseSection, SEO_KINDS, VERIFICATION_ENGINES, type SeoKind, type SeoSettingSection, type SeoSiteSettings } from "../../../seo-bot/site-settings";
import type { SeoSettingRow } from "../../../seo-bot/types";
import type { StaffContext } from "../../api/http";
import { sayer } from "../says";
import type { AdminAct, AdminCollection, AdminContent, Says } from "../types";
import { noted, noteOf, only } from "./seo-kit";

/** 326 Admin › SEO › Settings' sections in Yallapp Business: each one form, its last change with an undo, and what was wrong beside its field. */

/** A setting's name in what the checks say (lib/seo-bot/site-settings.ts), its field in the form, and the name in Arabic and Turkish. */
type Named = readonly [english: string, field: string, arabic: string, turkish: string];

const LANG_TEXT = { en: ["الإنجليزية", "İngilizce"], ar: ["العربية", "Arapça"], tr: ["التركية", "Türkçe"] } as const;
const PER_LANG = [
  ["separator", "separator", "الفاصل", "ayırıcı"],
  ["title template", "template", "قالب العنوان", "başlık şablonu"],
  ["brand name", "brand", "اسم العلامة", "marka adı"],
  ["default description", "defaultDescription", "الوصف الافتراضي", "varsayılan açıklama"],
  ["home page title", "homeTitle", "عنوان الصفحة الرئيسية", "ana sayfa başlığı"],
  ["home page description", "homeDescription", "وصف الصفحة الرئيسية", "ana sayfa açıklaması"],
] as const;

const NAMES: readonly Named[] = [
  ...LANGS.flatMap((l) => PER_LANG.map(([english, name, arabic, turkish]): Named => [`${l.toUpperCase()} ${english}`, `s.langs.${l}.${name}`, `${arabic} (${LANG_TEXT[l][0]})`, `${LANG_TEXT[l][1]} ${turkish}`])),
  ...SEO_KINDS.flatMap((k): Named[] => [
    [`${KIND_NAMES[k].en} title template`, `s.kinds.${k}.title`, `قالب عنوان (${KIND_NAMES[k].ar})`, `${KIND_NAMES[k].tr} başlık şablonu`],
    [`${KIND_NAMES[k].en} description template`, `s.kinds.${k}.description`, `قالب وصف (${KIND_NAMES[k].ar})`, `${KIND_NAMES[k].tr} açıklama şablonu`],
    [`${KIND_NAMES[k].en} priority`, `s.kinds.${k}.priority`, `أولوية (${KIND_NAMES[k].ar})`, `${KIND_NAMES[k].tr} önceliği`],
  ]),
  ["Share image", "s.image", "صورة المشاركة", "Paylaşım görseli"],
  ["X (Twitter) handle", "s.twitterHandle", "حساب X (Twitter)", "X (Twitter) kullanıcı adı"],
  ["Facebook app ID", "s.facebookAppId", "معرّف تطبيق Facebook", "Facebook uygulama kimliği"],
  ["Facebook page", "s.facebookPage", "صفحة Facebook", "Facebook sayfası"],
  ["Profiles (https addresses)", "s.profiles", "حسابات العلامة (روابط https)", "Profiller (https adresleri)"],
  ["Organization name", "s.name", "اسم المؤسسة", "Kuruluş adı"],
  ["Logo", "s.logo", "الشعار", "Logo"],
  ["Contact email", "s.email", "بريد التواصل", "İletişim e-postası"],
  ["Contact phone", "s.phone", "هاتف التواصل", "İletişim telefonu"],
  ...VERIFICATION_ENGINES.map((e): Named => [`${e[0]!.toUpperCase()}${e.slice(1)}`, `s.${e}`, `${e[0]!.toUpperCase()}${e.slice(1)}`, `${e[0]!.toUpperCase()}${e.slice(1)}`]),
  ["Allow lines (paths from /)", "s.allow", "أسطر السماح (مسارات تبدأ بـ /)", "Allow satırları (/ ile başlayan yollar)"],
  ["Disallow lines (paths from /)", "s.disallow", "أسطر المنع (مسارات تبدأ بـ /)", "Disallow satırları (/ ile başlayan yollar)"],
  ["Left-out paths", "s.exclude", "المسارات المستبعدة", "Dışarıda bırakılan yollar"],
  ["IndexNow key", "s.enabled", "مفتاح IndexNow", "IndexNow anahtarı"],
  ["Paths the bot never changes", "s.neverPaths", "صفحات لا يغيّرها البرنامج", "Botun hiç değiştirmediği yollar"],
  ["Protected words (2 to 60 characters each)", "s.protectedWords", "الكلمات المحمية (من 2 إلى 60 حرفًا لكل منها)", "Korunan kelimeler (her biri 2 ile 60 karakter)"],
];

/** What a check says after the setting's name. */
const RULES: readonly Says[] = [
  ["up to {} characters.", "حتى {} حرفًا.", "en fazla {} karakter."],
  ["company registration or tax details don't go here.", "لا تكتب بيانات السجل التجاري أو الضرائب هنا.", "şirket sicil veya vergi bilgileri buraya yazılmaz."],
  ["{} isn't a variable. Use {}.", "{} ليس متغيرًا معروفًا. استخدم {}.", "{} bir değişken değil. Şunları kullanın: {}."],
  ["it needs {}, or every page of its kind would say the same.", "يجب أن يحتوي على {}، وإلا ظهر النص نفسه في كل الصفحات من هذا النوع.", "{} içermeli, yoksa bu türdeki her sayfa aynı şeyi söyler."],
  ["one of {}.", "اختر واحدًا من {}.", "şunlardan biri: {}."],
  ["an https address or a path of the site, like /brand/og.png.", "رابط https أو مسار في الموقع مثل /brand/og.png.", "bir https adresi ya da /brand/og.png gibi site içi bir yol."],
  ["an https address or a path of the site.", "رابط https أو مسار في الموقع.", "bir https adresi ya da site içi bir yol."],
  ["letters, digits and _ only, up to 15, like @yallapp.", "حروف إنجليزية وأرقام و_ فقط، حتى 15، مثل @yallapp.", "yalnızca harf, rakam ve _, en fazla 15, @yallapp gibi."],
  ["digits only.", "أرقام فقط.", "yalnızca rakam."],
  ["its https://www.facebook.com/… address.", "رابطها على https://www.facebook.com/….", "https://www.facebook.com/… adresi."],
  ['"{}" isn\'t one.', "«{}» غير صحيح.", '"{}" geçerli değil.'],
  ["up to {}.", "حتى {}.", "en fazla {}."],
  ["an email address.", "اكتب بريدًا إلكترونيًا صحيحًا.", "bir e-posta adresi."],
  ["digits, spaces, ( ) and -, with + for the country code.", "أرقام ومسافات و( ) و-، مع + قبل رمز الدولة.", "rakam, boşluk, ( ) ve -, ülke kodu için +."],
  ["paste the code (or the whole meta tag) the search engine gives.", "الصق الرمز (أو وسم meta كاملًا) الذي يعطيه محرك البحث.", "arama motorunun verdiği kodu (ya da tüm meta etiketini) yapıştırın."],
  ["0 to 1.", "من 0 إلى 1.", "0 ile 1 arası."],
  ["32 letters a to f and digits.", "32 خانة من الحروف a إلى f والأرقام.", "a ile f arası harfler ve rakamlardan 32 karakter."],
];

/** What is said as a whole. */
const WHOLE: readonly Says[] = [
  ["Allow {}: the dashboard, admin, payment and other private areas always stay closed to crawlers.", "السماح بـ {}: تبقى لوحة التحكم والإدارة والدفع والمناطق الخاصة الأخرى مغلقة دائمًا أمام برامج الزحف.", "Allow {}: panel, yönetim, ödeme ve diğer özel alanlar tarayıcılara hep kapalı kalır."],
  ["Disallow /: that blocks the whole site. Use the switch to block every crawler, with its confirmation.", "منع / يغلق الموقع كله. استخدم مفتاح منع كل برامج الزحف مع التأكيد.", "Disallow /: bu tüm siteyi engeller. Her tarayıcıyı engellemek için onayıyla birlikte anahtarı kullanın."],
  ["That isn't JSON. Paste the whole file Export gave.", "هذا ليس ملف JSON. الصق الملف كاملًا كما صدّرته.", "Bu JSON değil. Dışa aktarmanın verdiği dosyanın tamamını yapıştırın."],
  ['That isn\'t an export of these settings (its "format" must be "{}").', "هذا الملف ليس تصديرًا لهذه الإعدادات (يجب أن تكون قيمة format هي {}).", 'Bu, bu ayarların bir dışa aktarımı değil ("format" değeri "{}" olmalı).'],
  ["This export is of a version these settings don't read.", "هذا الملف من إصدار لا تقرؤه هذه الإعدادات.", "Bu dışa aktarım, bu ayarların okumadığı bir sürümden."],
  ['"{}" isn\'t a section of these settings.', "«{}» ليس قسمًا من هذه الإعدادات.", '"{}" bu ayarların bir bölümü değil.'],
  ["bot: not an object.", "إعدادات البرنامج (bot) غير صحيحة.", "bot: bir nesne değil."],
  ["bot: {} is 0 to {}.", "إعدادات البرنامج: {} من 0 إلى {}.", "bot: {} 0 ile {} arası."],
  ["bot: competitors is a list.", "إعدادات البرنامج: المنافسون يجب أن يكونوا قائمة.", "bot: competitors bir liste olmalı."],
  ['bot: competitor "{}" needs a name and 1 to 6 public https pages.', "إعدادات البرنامج: المنافس «{}» يحتاج إلى اسم ومن 1 إلى 6 صفحات https عامة.", 'bot: "{}" rakibi için bir ad ve herkese açık 1 ile 6 https sayfası gerekir.'],
  ["bot: up to {} competitors.", "إعدادات البرنامج: حتى {} منافسًا.", "bot: en fazla {} rakip."],
  [
    "This import keeps crawlers out of the whole site or hides main pages from search engines: tick the confirmation to save it.",
    "هذا الاستيراد يمنع برامج الزحف عن الموقع كله أو يخفي صفحات أساسية عن محركات البحث: فعّل التأكيد لحفظه.",
    "Bu içe aktarma tarayıcıları tüm siteden uzak tutuyor ya da ana sayfaları arama motorlarından gizliyor: kaydetmek için onayı işaretleyin.",
  ],
  ["That isn't a section of these settings.", "هذا ليس قسمًا من هذه الإعدادات.", "Bu, bu ayarların bir bölümü değil."],
  ["Tick the confirmation to keep every crawler out of the whole site.", "فعّل التأكيد لمنع كل برامج الزحف عن الموقع كله.", "Her tarayıcıyı tüm siteden uzak tutmak için onayı işaretleyin."],
];

const SECTION_NAMES: Record<SeoSettingSection, readonly [string, string, string]> = {
  titles: ["Titles and descriptions", "العناوين والأوصاف", "Başlıklar ve açıklamalar"],
  social: ["Social sharing", "المشاركة على الشبكات الاجتماعية", "Sosyal paylaşım"],
  schema: ["Structured data", "البيانات المنظمة", "Yapılandırılmış veri"],
  verification: ["Verification", "إثبات ملكية الموقع", "Doğrulama"],
  robots: ["robots.txt", "ملف robots.txt", "robots.txt"],
  sitemap: ["Sitemap", "خريطة الموقع", "Site haritası"],
  indexing: ["Indexing", "الظهور في محركات البحث", "Dizine ekleme"],
  indexnow: ["IndexNow", "خدمة IndexNow", "IndexNow"],
  automation: ["The bot's automation", "عمل البرنامج التلقائي", "Botun otomasyonu"],
};
export const sectionName = (c: AdminContent, section: SeoSettingSection): string => c.w(...SECTION_NAMES[section]);

type Lang = AdminContent["lang"];
const at = (lang: Lang) => (lang === "ar" ? 2 : lang === "tr" ? 3 : 0);

/** One thing a check found: its field, and the words in the person's language. */
export function explain(lang: Lang, error: string): { field: string | null; text: string } {
  // An import names the section first.
  const section = (Object.keys(SECTION_NAMES) as SeoSettingSection[]).find((s) => error.startsWith(`${s}: `));
  if (section) return { field: null, text: `${SECTION_NAMES[section][lang === "ar" ? 1 : lang === "tr" ? 2 : 0]}: ${explain(lang, error.slice(section.length + 2)).text}` };
  const whole = sayer(lang, WHOLE, () => "")(error);
  if (whole) return { field: error.startsWith("Allow ") ? "s.allow" : error.startsWith("Disallow ") ? "s.disallow" : null, text: whole };
  const named = NAMES.find((n) => error.startsWith(`${n[0]}: `));
  if (!named) return { field: error.startsWith("Allow ") ? "s.allow" : error.startsWith("Disallow ") ? "s.disallow" : null, text: error };
  return { field: named[1], text: `${named[at(lang)]}: ${sayer(lang, RULES, (english) => english)(error.slice(named[0].length + 2))}` };
}

/** "Tick the confirmation to hide home, doc pages from search engines." */
function confirmText(lang: Lang, why: string): string {
  const kinds = /^Tick the confirmation to hide (.+) pages from search engines\.$/.exec(why)?.[1];
  if (!kinds || (lang !== "ar" && lang !== "tr")) return explain(lang, why).text;
  const names = kinds.split(", ").map((k) => (Object.hasOwn(KIND_NAMES, k) ? KIND_NAMES[k as SeoKind][lang] : k));
  return lang === "ar" ? `فعّل التأكيد لإخفاء هذه الأنواع عن محركات البحث: ${names.join("، ")}.` : `Şu sayfa türlerini arama motorlarından gizlemek için onayı işaretleyin: ${names.join(", ")}.`;
}

/**
 * A section saved by its own action. What was wrong comes back joined and
 * cut short in the address it goes to, so the section's check is asked again
 * for each one, to stand beside its field.
 */
const savesSection =
  (section: SeoSettingSection): Runs<StaffContext> =>
  async (data, who) => {
    try {
      await saveSeoSiteSectionAction(data);
      return { ok: true };
    } catch (error) {
      const found = noteOf(error);
      if (!found) throw error;
      if (found.tone === "success" || found.tone === "info") return { ok: true, message: found.text };
      if (found.id === "site_confirm") return { message: found.text, errors: { confirm: confirmText(who.lang, found.why ?? "") } };
      const errors: Record<string, string> = {};
      const rest: string[] = [];
      for (const one of parseSection(section, formSection(data), SETTING_DEFAULTS).errors) {
        const { field, text } = explain(who.lang, one);
        if (field) errors[field] = errors[field] ? `${errors[field]}\n${text}` : text;
        else rest.push(text);
      }
      return { message: [found.text, ...rest].join("\n"), errors };
    }
  };

export interface SectionNow<S extends SeoSettingSection> {
  settings: SeoSiteSettings;
  value: SeoSiteSettings[S];
  rows: SeoSettingRow[];
}
async function now<S extends SeoSettingSection>(c: AdminContent, section: S): Promise<SectionNow<S>> {
  const [settings, rows] = await Promise.all([readSeoSiteSettings(c.store), c.store.listSeoSettings()]);
  return { settings, value: settings[section], rows };
}

interface Described<S extends SeoSettingSection> {
  section: S;
  icon: string;
  /** What the page says above its form, after the last change. */
  head?: (c: AdminContent, now: SectionNow<S>) => Section[] | Promise<Section[]>;
  form: (c: AdminContent, now: SectionNow<S>) => { fields: Field[] } & FormValues | Promise<{ fields: Field[] } & FormValues>;
  /** Its switches: an off one is sent as "0", as the website's form does. */
  switches?: readonly string[];
  /** What a ticked `confirm` sends. */
  confirm?: string;
  /** More of what the website's form sends. */
  data?: (form: FormData) => void;
  tools?: (c: AdminContent, now: SectionNow<S>) => (Action | null)[];
  acts?: Record<string, AdminAct>;
}

/** One section's page: its form, its last change and an undo of it. */
export function settingsSection<S extends SeoSettingSection>(x: Described<S>): AdminCollection {
  return {
    id: `seo-${x.section}`,
    icon: x.icon,
    group: "seo",
    permission: "view",
    change: "seo.manage",
    single: true,
    listed: false,
    modern: true,
    label: (c) => sectionName(c, x.section),
    head: async (c) => {
      const all = await now(c, x.section);
      const row = all.rows.find((r) => r.section === x.section);
      const back = row && row.previous !== null && row.previous !== undefined;
      return [
        ...((await x.head?.(c, all)) ?? []),
        {
          title: null,
          text: row
            ? c.w(`Last changed by ${row.updatedBy} on ${dayTime(c, row.updatedAt)}`, `آخر تغيير بواسطة ${row.updatedBy} في ${dayTime(c, row.updatedAt)}`, `Son değiştiren: ${row.updatedBy}, ${dayTime(c, row.updatedAt)}`)
            : c.w("Not changed yet: the website uses what it did before these settings.", "لم يتغير بعد: يستخدم الموقع ما كان عليه قبل هذه الإعدادات.", "Henüz değiştirilmedi: site bu ayarlardan önceki halini kullanıyor."),
          actions: [back ? { id: "undo", label: c.w("Undo the last change", "التراجع عن آخر تغيير", "Son değişikliği geri al"), confirm: c.w("The section goes back to what it was before its last change.", "يعود هذا القسم إلى ما كان عليه قبل آخر تغيير.", "Bölüm son değişiklikten önceki haline döner.") } : null],
        },
      ];
    },
    form: async (c) => x.form(c, await now(c, x.section)),
    tools: async (c) => (x.tools ? only(x.tools(c, await now(c, x.section))) : []),
    save: {
      action: savesSection(x.section),
      data: (_c, sent, _id, form) => {
        form.set("section", x.section);
        for (const name of x.switches ?? []) form.set(name, sent.values[name] === "on" ? "1" : "0");
        if (x.confirm && sent.values.confirm === "on") form.set("confirm", x.confirm);
        else form.delete("confirm");
        x.data?.(form);
      },
    },
    acts: { undo: { action: noted(undoSeoSiteSectionAction), data: (_c, _id, _v, form) => form.set("section", x.section) }, ...x.acts },
  };
}

/** Each line of a list on its own line of a box. */
export const inLines = (list: readonly string[]): string => list.join("\n");
