import { newIndexNowKeyAction, submitIndexNowAllAction } from "@/app/actions/admin-seo-site";
import { homeTexts, titleSamples } from "@/app/admin/seo/settings/titles/samples";
import { LANGS } from "@/i18n/config";
import { COMPANY } from "../../../company";
import { formValues } from "../../../forms";
import { count, dayTime, fact, field, joined, section } from "../../../owner/content/build";
import type { Field, Section } from "../../../owner/content/types";
import { LOGO_PATH, siteUrl } from "../../../seo";
import { indexNowLog, indexNowReachable } from "../../../seo-bot/indexnow";
import { seoOverrides } from "../../../seo-bot/overrides";
import { robotsText, sitemapPathOf, siteRobots } from "../../../seo-bot/site-apply";
import { CHANGE_FREQUENCIES, IMPORTANT_KINDS, isSeoKind, kindOfPath, RUN_EVERY_LABEL, TRAINING_CRAWLERS, VERIFICATION_ENGINES, VERIFICATION_META, type ChangeFrequency, type RunEvery, type VerificationEngine } from "../../../seo-bot/site-settings";
import { buildSitemap } from "../../../seo-bot/site-sitemap";
import { DEFAULT_BRAND, DEFAULT_SEPARATOR, DEFAULT_TITLE_TEMPLATE, DESCRIPTION_VARIABLES, SEO_KINDS, SEPARATORS, TITLE_VARIABLES, titlesPreview, type SeoKind } from "../../../seo-bot/site-template";
import { AUTO_REDIRECT_MIN_SCORE, AUTO_REDIRECTS_A_RUN } from "../../../seo-bot/stages";
import { PROTECTED_TERMS, textLength } from "../../../seo-bot/text";
import { PRIVATE_PATHS } from "../../../sitemap";
import { many, on, word } from "../build";
import type { AdminContent } from "../types";
import { botSaid, isLang, kindName, langName, langOptions, letters, ltr, note, noted, only, plain } from "./seo-kit";
import { inLines, settingsSection } from "./seo-settings-kit";

/** 326 Admin › SEO › Settings: the website's own settings, a page each (titles, sharing, structured data, verification, robots.txt, sitemap, indexing, IndexNow, the bot's automation). */

const kindOptions = (c: AdminContent) => SEO_KINDS.map((value) => ({ value, label: kindName(c, value) }));

const TEMPLATE_KINDS = SEO_KINDS.filter((k) => k !== "home");

export const titles = settingsSection({
  section: "titles",
  icon: "title",
  head: (c) => [
    note(
      c.w(
        `Empty fields keep what the site shows today: the page's title, then ${DEFAULT_SEPARATOR} and ${DEFAULT_BRAND}. A page's own text set in Pages, or the bot's, wins over the templates.`,
        `الحقول الفارغة تُبقي ما يعرضه الموقع اليوم: عنوان الصفحة ثم ${DEFAULT_SEPARATOR} ثم ${DEFAULT_BRAND}. النص الخاص بصفحة من «الصفحات» أو من البرنامج له الأولوية على القوالب.`,
        `Boş alanlar sitenin bugün gösterdiğini korur: sayfanın başlığı, sonra ${DEFAULT_SEPARATOR} ve ${DEFAULT_BRAND}. Bir sayfanın Sayfalar'da ayarlanan ya da botun yazdığı metni şablonlardan önce gelir.`,
      ),
    ),
    plain(
      c.w("Variables", "المتغيرات", "Değişkenler"),
      c.w(
        `In a title template: ${TITLE_VARIABLES.join(" ")}\nIn a description template: ${DESCRIPTION_VARIABLES.join(" ")}\nA title template needs %title%, a description template %description% (or every page of the kind would say the same).`,
        `في قالب العنوان: ${ltr(c, TITLE_VARIABLES.join(" "))}\nفي قالب الوصف: ${ltr(c, DESCRIPTION_VARIABLES.join(" "))}\nيجب أن يحتوي قالب العنوان على ${ltr(c, "%title%")} وقالب الوصف على ${ltr(c, "%description%")}، وإلا ظهر النص نفسه في كل الصفحات من هذا النوع.`,
        `Başlık şablonunda: ${TITLE_VARIABLES.join(" ")}\nAçıklama şablonunda: ${DESCRIPTION_VARIABLES.join(" ")}\nBaşlık şablonunda %title%, açıklama şablonunda %description% bulunmalı (yoksa bu türdeki her sayfa aynı şeyi söyler).`,
      ),
    ),
  ],
  form: (c, { value: t }) => {
    const home = homeTexts();
    const empty = (text: string) => c.w(`Empty: ${text}`, `فارغ: ${text}`, `Boşsa: ${text}`);
    return {
      fields: [
        ...LANGS.flatMap((l) =>
          section(langName(c, l), [
            field.select(`s.langs.${l}.separator`, c.w("Separator", "الفاصل", "Ayırıcı"), SEPARATORS.map((value) => ({ value, label: value }))),
            field.text(`s.langs.${l}.template`, c.w("Title template", "قالب العنوان", "Başlık şablonu"), { max: 120, hint: empty(ltr(c, DEFAULT_TITLE_TEMPLATE)) }),
            field.text(`s.langs.${l}.brand`, c.w("Brand name", "اسم العلامة", "Marka adı"), { max: 40, hint: empty(DEFAULT_BRAND) }),
            field.text(`s.langs.${l}.homeTitle`, c.w("Home page title", "عنوان الصفحة الرئيسية", "Ana sayfa başlığı"), { max: 120, hint: empty(home[l].title) }),
            field.long(`s.langs.${l}.homeDescription`, c.w("Home page description", "وصف الصفحة الرئيسية", "Ana sayfa açıklaması"), { max: 300, hint: empty(home[l].description) }),
            field.long(`s.langs.${l}.defaultDescription`, c.w("Default description", "الوصف الافتراضي", "Varsayılan açıklama"), { max: 300, hint: c.w("For a page without a description of its own. Every page has one today, so this is a safety net.", "للصفحة التي ليس لها وصف خاص. كل الصفحات لها وصف اليوم، فهذا احتياط فقط.", "Kendi açıklaması olmayan bir sayfa için. Bugün her sayfanın var, bu yüzden bu bir güvenlik ağı.") }),
          ]),
        ),
        ...TEMPLATE_KINDS.flatMap((k) =>
          section(c.w(`Kind of page: ${kindName(c, k)}`, `نوع الصفحة: ${kindName(c, k)}`, `Sayfa türü: ${kindName(c, k)}`), [
            field.text(`s.kinds.${k}.title`, c.w("Title template", "قالب العنوان", "Başlık şablonu"), { max: 120, hint: c.w("Empty: the language's. Wins over it, in every language.", "فارغ: قالب اللغة. له الأولوية عليه في كل اللغات.", "Boşsa: dilin şablonu. Her dilde ondan önce gelir.") }),
            field.text(`s.kinds.${k}.description`, c.w("Description template", "قالب الوصف", "Açıklama şablonu"), { max: 300, hint: empty(ltr(c, "%description%")) }),
          ]),
        ),
      ],
      values: Object.fromEntries([
        ...LANGS.flatMap((l) => {
          const v = t.langs[l];
          return [
            [`s.langs.${l}.separator`, v.separator ?? DEFAULT_SEPARATOR],
            [`s.langs.${l}.template`, v.template ?? ""],
            [`s.langs.${l}.brand`, v.brand ?? ""],
            [`s.langs.${l}.homeTitle`, v.homeTitle ?? ""],
            [`s.langs.${l}.homeDescription`, v.homeDescription ?? ""],
            [`s.langs.${l}.defaultDescription`, v.defaultDescription ?? ""],
          ];
        }),
        ...TEMPLATE_KINDS.flatMap((k) => [
          [`s.kinds.${k}.title`, t.kinds[k]?.title ?? ""],
          [`s.kinds.${k}.description`, t.kinds[k]?.description ?? ""],
        ]),
      ]) as Record<string, string>,
    };
  },
  tools: (c) => [
    {
      id: "preview",
      label: c.w("Preview", "معاينة", "Önizleme"),
      withForm: true,
      fields: [field.select("previewKind", c.w("Kind of page", "نوع الصفحة", "Sayfa türü"), kindOptions(c)), field.select("previewLang", c.w("Language", "اللغة", "Dil"), langOptions(c))],
      values: { previewKind: "solution", previewLang: "en" },
    },
  ],
  acts: {
    preview: {
      action: async (data) => ({ ok: true, values: formValues(data) }),
      shows: async (c, state) => {
        const v = state?.values ?? {};
        const lang = isLang(v.previewLang) ? v.previewLang : "en";
        const kind: SeoKind = isSeoKind(v.previewKind) ? v.previewKind : "solution";
        const own = (name: string) => v[`s.langs.${lang}.${name}`] ?? "";
        const shown = titlesPreview({
          lang,
          kind,
          own: { separator: own("separator"), template: own("template"), brand: own("brand"), defaultDescription: own("defaultDescription"), homeTitle: own("homeTitle"), homeDescription: own("homeDescription") },
          kindFields: { title: v[`s.kinds.${kind}.title`] ?? "", description: v[`s.kinds.${kind}.description`] ?? "" },
          samples: titleSamples(await c.store.latestSeoRunWith("audit")),
          home: homeTexts()[lang],
        });
        const size = (label: string, text: string, [min, max]: [number, number]) => {
          const n = textLength(text);
          return { label, value: c.w(`${letters(c, n)}, best ${min} to ${max}`, `${letters(c, n)}، الأفضل من ${min} إلى ${max}`, `${letters(c, n)}, en iyisi ${min} ile ${max}`), tone: !n ? ("neutral" as const) : n < min - 10 || n > max + 10 ? ("bad" as const) : n < min || n > max ? ("warn" as const) : ("good" as const) };
        };
        return [
          { title: c.w("In Google's results", "في نتائج Google", "Google sonuçlarında"), lines: [{ title: shown.title, detail: shown.description || "-", status: { label: `${kindName(c, kind)} · ${langName(c, lang)}`, tone: "neutral" } }], facts: [size(c.w("Title", "العنوان", "Başlık"), shown.title, [30, 60]), size(c.w("Description", "الوصف", "Açıklama"), shown.description, [70, 160])] },
          plain(
            null,
            shown.home
              ? c.w("The home page shows its own whole title.", "تعرض الصفحة الرئيسية عنوانها الكامل الخاص بها.", "Ana sayfa kendi tam başlığını gösterir.")
              : c.w(`A page of this kind as an example: "${shown.sample.title}".`, `صفحة من هذا النوع كمثال: «${shown.sample.title}».`, `Örnek olarak bu türden bir sayfa: "${shown.sample.title}".`),
          ),
        ];
      },
    },
  },
});

export const social = settingsSection({
  section: "social",
  icon: "public",
  head: (c) => [note(c.w("What a link to one of our pages shows when it's shared on WhatsApp, X, Facebook, LinkedIn and others. Empty fields keep what the site does today.", "ما يظهر عند مشاركة رابط لإحدى صفحاتنا على WhatsApp وX وFacebook وLinkedIn وغيرها. الحقول الفارغة تُبقي ما يفعله الموقع اليوم.", "Sayfalarımızdan birinin bağlantısı WhatsApp, X, Facebook, LinkedIn ve diğerlerinde paylaşıldığında ne göründüğü. Boş alanlar sitenin bugün yaptığını korur."))],
  form: (c, { value: s }) => ({
    fields: [
      field.text("s.image", c.w("Default share image", "صورة المشاركة الافتراضية", "Varsayılan paylaşım görseli"), {
        max: 500,
        hint: c.w(
          "For pages that don't name their own: an https address or a path of the site (/brand/og.png or https://…), best 1200 × 630. Pages that draw their own image (the home page, pricing, solutions, templates, documentation…) keep it. Empty: the site's own image.",
          "للصفحات التي ليس لها صورة خاصة: رابط https أو مسار في الموقع (/brand/og.png أو https://…)، والأفضل 1200 × 630. الصفحات التي لها صورتها الخاصة (الرئيسية والأسعار والحلول والقوالب والتوثيق…) تحتفظ بها. فارغ: صورة الموقع نفسها.",
          "Kendi görselini belirtmeyen sayfalar için: bir https adresi ya da site içi bir yol (/brand/og.png veya https://…), en iyisi 1200 × 630. Kendi görselini çizen sayfalar (ana sayfa, fiyatlar, çözümler, şablonlar, belgeler…) onu korur. Boşsa: sitenin kendi görseli.",
        ),
      }),
      field.text("s.twitterHandle", c.w("X (Twitter) handle", "حساب X (Twitter)", "X (Twitter) kullanıcı adı"), { max: 60, hint: c.w("Shown as the card's site and author, like @yallapp. Empty: none.", "يظهر كاسم الموقع والكاتب في البطاقة، مثل @yallapp. فارغ: بدون.", "Kartın sitesi ve yazarı olarak görünür, @yallapp gibi. Boşsa: yok.") }),
      field.select(
        "s.twitterCard",
        c.w("X card", "بطاقة X", "X kartı"),
        [
          { value: "summary_large_image", label: c.w("Large image", "صورة كبيرة", "Büyük görsel") },
          { value: "summary", label: c.w("Small image beside the text", "صورة صغيرة بجانب النص", "Metnin yanında küçük görsel") },
        ],
        { hint: c.w("The large image card is what the site uses today.", "يستخدم الموقع اليوم بطاقة الصورة الكبيرة.", "Site bugün büyük görselli kartı kullanıyor.") },
      ),
      field.text("s.facebookAppId", c.w("Facebook app ID", "معرّف تطبيق Facebook", "Facebook uygulama kimliği"), { max: 20, hint: c.w("Only if the team has a Facebook app for the site's insights. Digits only.", "فقط إذا كان لدى الفريق تطبيق Facebook لإحصاءات الموقع. أرقام فقط.", "Yalnızca ekibin site istatistikleri için bir Facebook uygulaması varsa. Yalnızca rakam.") }),
      field.text("s.facebookPage", c.w("Facebook page", "صفحة Facebook", "Facebook sayfası"), { max: 500, hint: c.w("Its https://www.facebook.com/… address; added to the profiles below.", "رابطها على https://www.facebook.com/…، ويُضاف إلى الحسابات بالأسفل.", "https://www.facebook.com/… adresi; aşağıdaki profillere eklenir.") }),
      field.long("s.profiles", c.w("The brand's profiles", "حسابات العلامة", "Markanın profilleri"), {
        hint: c.w(
          "One https address a line (Instagram, LinkedIn, YouTube, X…), up to 12. Search engines read them as the same organization (sameAs in the structured data). An empty box means none.",
          "رابط https في كل سطر (Instagram وLinkedIn وYouTube وX…)، حتى 12. تفهم محركات البحث أنها للمؤسسة نفسها (sameAs في البيانات المنظمة). إذا تركته فارغًا فلا حسابات.",
          "Her satırda bir https adresi (Instagram, LinkedIn, YouTube, X…), en fazla 12. Arama motorları bunları aynı kuruluş olarak okur (yapılandırılmış veride sameAs). Boş kutu hiç yok demektir.",
        ),
      }),
    ],
    values: { "s.image": s.image ?? "", "s.twitterHandle": s.twitterHandle ?? "", "s.twitterCard": s.twitterCard ?? "summary_large_image", "s.facebookAppId": s.facebookAppId ?? "", "s.facebookPage": s.facebookPage ?? "", "s.profiles": inLines(s.profiles ?? COMPANY.profiles) },
  }),
});

const SCHEMA_SWITCHES = ["s.searchAction", "s.offers", "s.breadcrumbs", "s.faq"] as const;

export const schema = settingsSection({
  section: "schema",
  icon: "widgets",
  switches: SCHEMA_SWITCHES,
  head: (c, { settings }) => [
    plain(
      null,
      c.w(
        "What search engines read about Yallapp and its pages beyond the text (schema.org JSON-LD): the organization on the home page, the product with its plans, the trail of each page and the questions and answers.",
        "ما تقرؤه محركات البحث عن Yallapp وصفحاته إلى جانب النص (schema.org JSON-LD): المؤسسة في الصفحة الرئيسية، والمنتج وباقاته، ومسار كل صفحة، والأسئلة والأجوبة.",
        "Arama motorlarının Yallapp ve sayfaları hakkında metnin ötesinde okudukları (schema.org JSON-LD): ana sayfada kuruluş, planlarıyla ürün, her sayfanın izi ve sorular ile yanıtlar.",
      ),
    ),
    note(
      c.w(
        "Never company registration details: no registration or tax number and no legal address go in the structured data, only the city the team works from (Cairo).",
        "لا تُكتب بيانات التسجيل أبدًا: لا رقم سجل أو ضرائب ولا عنوان قانوني في البيانات المنظمة، فقط المدينة التي يعمل منها الفريق (القاهرة).",
        "Şirket sicil bilgileri asla: yapılandırılmış veriye sicil veya vergi numarası ve yasal adres girmez, yalnızca ekibin çalıştığı şehir (Kahire) girer.",
      ),
      "neutral",
    ),
    {
      title: c.w("Profiles (sameAs)", "الحسابات (sameAs)", "Profiller (sameAs)"),
      facts: [...(settings.social.profiles ?? COMPANY.profiles), ...(settings.social.facebookPage ? [settings.social.facebookPage] : [])].map((p) => ({ label: new URL(p).hostname.replace(/^www\./, ""), value: p, kind: "link" as const })),
      lines: [{ title: c.w("Set in Social sharing", "تُضبط من صفحة المشاركة", "Sosyal paylaşımda ayarlanır"), to: { collection: "seo-social" } }],
    },
  ],
  form: (c, { value: s }) => ({
    fields: [
      field.text("s.name", c.w("Organization name", "اسم المؤسسة", "Kuruluş adı"), { max: 80, hint: c.w(`Empty: ${COMPANY.name}.`, `فارغ: ${COMPANY.name}.`, `Boşsa: ${COMPANY.name}.`) }),
      field.text("s.logo", c.w("Logo", "الشعار", "Logo"), { max: 500, hint: c.w(`A square image, at least 112 px: an https address or a path of the site. Empty: the square logo (${LOGO_PATH}).`, `صورة مربعة لا تقل عن 112 بكسل: رابط https أو مسار في الموقع. فارغ: الشعار المربع (${ltr(c, LOGO_PATH)}).`, `En az 112 piksel kare bir görsel: bir https adresi ya da site içi bir yol. Boşsa: kare logo (${LOGO_PATH}).`) }),
      field.email("s.email", c.w("Contact email", "بريد التواصل", "İletişim e-postası"), { max: 200, hint: c.w("Empty: the support email in the admin's Settings.", "فارغ: بريد الدعم في إعدادات الإدارة.", "Boşsa: yönetim ayarlarındaki destek e-postası.") }),
      field.phone("s.phone", c.w("Contact phone", "هاتف التواصل", "İletişim telefonu"), { max: 30, hint: c.w("With the country code, like +90 555 000 00 00. Set, it replaces the support numbers (Egypt's, Türkiye's and the international one) with this one.", "مع رمز الدولة، مثل ‎+90 555 000 00 00. عند كتابته يحل محل أرقام الدعم (مصر وتركيا والرقم الدولي).", "Ülke koduyla, +90 555 000 00 00 gibi. Girilirse destek numaralarının (Mısır, Türkiye ve uluslararası) yerine geçer.") }),
      field.switch("s.searchAction", c.w("Search box", "مربع البحث", "Arama kutusu"), { hint: c.w("Tells Google the site can be searched (the documentation's search), so it may show a search box under the site's result. Off today.", "يخبر Google أن الموقع قابل للبحث (بحث التوثيق)، فقد تعرض مربع بحث تحت نتيجة الموقع. متوقف اليوم.", "Google'a sitede arama yapılabildiğini söyler (belgelerin araması), böylece sitenin sonucunun altında bir arama kutusu gösterebilir. Bugün kapalı.") }),
      field.switch("s.offers", c.w("Plans and prices", "الباقات والأسعار", "Planlar ve fiyatlar"), { hint: c.w("The product's offers (each plan with a price) on the home page and the pricing page.", "عروض المنتج (كل باقة بسعرها) في الصفحة الرئيسية وصفحة الأسعار.", "Ürünün teklifleri (fiyatıyla her plan), ana sayfada ve fiyat sayfasında.") }),
      field.switch("s.breadcrumbs", c.w("Breadcrumbs", "مسار الصفحة", "Gezinme yolu"), { hint: c.w("Each page's trail from the home page, shown by Google instead of the address.", "مسار كل صفحة من الصفحة الرئيسية، تعرضه Google بدلًا من الرابط.", "Her sayfanın ana sayfadan başlayan izi; Google adres yerine bunu gösterir.") }),
      field.switch("s.faq", c.w("Questions and answers", "الأسئلة والأجوبة", "Sorular ve yanıtlar"), { hint: c.w("The FAQ page's and the solutions' questions, for search engines that show them.", "أسئلة صفحة الأسئلة الشائعة وصفحات الحلول، لمحركات البحث التي تعرضها.", "SSS sayfasının ve çözümlerin soruları, bunları gösteren arama motorları için.") }),
    ],
    values: { "s.name": s.name ?? "", "s.logo": s.logo ?? "", "s.email": s.email ?? "", "s.phone": s.phone ?? "", "s.searchAction": on(s.searchAction), "s.offers": on(s.offers), "s.breadcrumbs": on(s.breadcrumbs), "s.faq": on(s.faq) },
  }),
});

const ENGINES: Record<VerificationEngine, { name: string; where: readonly [string, string, string] }> = {
  google: { name: "Google Search Console", where: ["Search Console › Add property › URL prefix › HTML tag", "من Search Console: إضافة موقع › بادئة عنوان URL › علامة HTML", "Search Console › Mülk ekle › URL ön eki › HTML etiketi"] },
  bing: { name: "Bing Webmaster Tools", where: ["Bing Webmaster Tools › Add a site › HTML Meta Tag", "من Bing Webmaster Tools: إضافة موقع › HTML Meta Tag", "Bing Webmaster Tools › Site ekle › HTML Meta Tag"] },
  yandex: { name: "Yandex Webmaster", where: ["Yandex Webmaster › Add site › Meta tag", "من Yandex Webmaster: إضافة موقع › Meta tag", "Yandex Webmaster › Site ekle › Meta etiketi"] },
  baidu: { name: "Baidu Search Resource Platform", where: ["Baidu › Site verification › HTML tag", "من Baidu: إثبات ملكية الموقع › HTML tag", "Baidu › Site doğrulama › HTML etiketi"] },
  pinterest: { name: "Pinterest", where: ["Pinterest › Settings › Claimed accounts › Website › Add HTML tag", "من Pinterest: الإعدادات › الحسابات المطالب بها › موقع ويب › إضافة علامة HTML", "Pinterest › Ayarlar › Sahiplenilen hesaplar › Web sitesi › HTML etiketi ekle"] },
};

export const verification = settingsSection({
  section: "verification",
  icon: "verified",
  head: (c, { value }) => [
    note(
      c.w(
        "Search engines' tools ask for a tag on the site to prove it's ours. Paste the code, or the whole <meta …> tag they give; it goes on every public page (never the dashboard).",
        "تطلب أدوات محركات البحث وسمًا في الموقع لإثبات أنه لنا. الصق الرمز أو وسم <meta …> كاملًا كما أعطوه لك، ويوضع في كل الصفحات العامة (وليس في لوحة التحكم).",
        "Arama motorlarının araçları, sitenin bizim olduğunu kanıtlamak için sitede bir etiket ister. Verdikleri kodu ya da tüm <meta …> etiketini yapıştırın; herkese açık her sayfaya eklenir (panele asla).",
      ),
    ),
    { title: c.w("On the site", "موجودة في الموقع", "Sitede"), lines: VERIFICATION_ENGINES.filter((e) => value[e]).map((e) => ({ title: ENGINES[e].name, status: { label: c.w("On the site", "موجود في الموقع", "Sitede"), tone: "good" as const } })) },
  ],
  form: (c, { value }) => ({
    fields: VERIFICATION_ENGINES.map((e) => field.text(`s.${e}`, ENGINES[e].name, { max: 400, hint: `${c.w(...ENGINES[e].where)}. ${c.w("Shown as", "يظهر هكذا:", "Şöyle görünür:")} ${ltr(c, `<meta name="${VERIFICATION_META[e]}" content="…">`)}` })),
    values: Object.fromEntries(VERIFICATION_ENGINES.map((e) => [`s.${e}`, value[e] ?? ""])),
  }),
});

export const robots = settingsSection({
  section: "robots",
  icon: "shield",
  switches: ["s.blockAll"],
  confirm: "block-all",
  head: (c, { value: r }) =>
    only<Section>([
      r.blockAll ? note(c.w("Every crawler is kept out of the whole site: search engines drop its pages over the coming weeks.", "كل برامج الزحف ممنوعة عن الموقع كله: ستزيل محركات البحث صفحاته خلال الأسابيع القادمة.", "Her tarayıcı tüm siteden uzak tutuluyor: arama motorları önümüzdeki haftalarda sayfalarını çıkarır."), "bad") : null,
      plain(c.w("robots.txt now", "ملف robots.txt الآن", "Şu anki robots.txt"), robotsText(siteRobots(siteUrl(), r)).trim()),
      {
        title: null,
        text: c.w("What crawlers read at /robots.txt, made from the settings below (the website's copy follows a save within a minute).", "ما تقرؤه برامج الزحف في /robots.txt، ويُنشأ من الإعدادات بالأسفل (تتحدث نسخة الموقع خلال دقيقة من الحفظ).", "Tarayıcıların /robots.txt'de okuduğu, aşağıdaki ayarlardan yapılır (sitenin kopyası kaydetmeden sonra bir dakika içinde güncellenir)."),
        facts: [fact(c.w("Open /robots.txt", "فتح ملف robots.txt", "/robots.txt'yi aç"), `${siteUrl()}/robots.txt`, "link")],
      },
      {
        title: c.w(`The private areas, always closed (${PRIVATE_PATHS.length})`, `المناطق الخاصة، مغلقة دائمًا (${PRIVATE_PATHS.length})`, `Özel alanlar, her zaman kapalı (${PRIVATE_PATHS.length})`),
        text: `${c.w("They stay closed to every crawler whatever is added here.", "تبقى مغلقة أمام كل برامج الزحف مهما أضفت هنا.", "Buraya ne eklenirse eklensin her tarayıcıya kapalı kalırlar.")}\n${ltr(c, PRIVATE_PATHS.join("  "))}`,
      },
    ]),
  form: (c, { value: r }) => ({
    fields: [
      field.long("s.disallow", c.w("More Disallow lines", "أسطر منع إضافية (Disallow)", "Ek Disallow satırları"), { hint: c.w("One path a line, from /, for every crawler; * and $ work as in robots.txt. Not / alone: that's the switch below.", "مسار في كل سطر يبدأ بـ /، لكل برامج الزحف. الرمزان * و$ يعملان كما في robots.txt. لا تكتب / وحدها: لذلك مفتاح بالأسفل.", "Her tarayıcı için her satırda / ile başlayan bir yol; * ve $ robots.txt'deki gibi çalışır. Tek başına / değil: onun için aşağıda anahtar var.") }),
      field.long("s.allow", c.w("More Allow lines", "أسطر سماح إضافية (Allow)", "Ek Allow satırları"), { hint: c.w("Opens a path inside one that's closed. Never one of the private areas.", "يفتح مسارًا داخل مسار مغلق. لا يفتح المناطق الخاصة أبدًا.", "Kapalı bir yolun içindeki bir yolu açar. Özel alanlardan birini asla.") }),
      field.many(
        "s.blockCrawlers[]",
        c.w("Training crawlers", "برامج نسخ الصفحات للتدريب", "Eğitim tarayıcıları"),
        TRAINING_CRAWLERS.map((x) => ({ value: x.agent, label: c.w(`${x.agent} · ${x.owner}`, `برنامج ${x.agent} · ${CRAWLER_OWNERS[x.agent]?.[0] ?? x.owner}`, `${x.agent} · ${CRAWLER_OWNERS[x.agent]?.[1] ?? x.owner}`) })),
        {
          hint: c.w(
            "These copy websites' pages to train automated writing tools and send no visitors. Search engines' own crawlers (Googlebot, Bingbot) aren't among them. All are let in today; tick those to keep out.",
            "تنسخ صفحات المواقع لتدريب أدوات الكتابة الآلية ولا ترسل زوارًا. ليست منها برامج محركات البحث نفسها (Googlebot وBingbot). كلها مسموح بها اليوم، فاختر ما تريد منعه.",
            "Bunlar otomatik yazı araçlarını eğitmek için sitelerin sayfalarını kopyalar ve ziyaretçi göndermez. Arama motorlarının kendi tarayıcıları (Googlebot, Bingbot) aralarında değil. Bugün hepsine izin var; uzak tutmak istediklerinizi işaretleyin.",
          ),
        },
      ),
      ...section(c.w("Keep every crawler out", "منع كل برامج الزحف", "Her tarayıcıyı dışarıda tut"), [
        field.switch("s.blockAll", c.w("Disallow the whole site", "منع الموقع كله", "Tüm siteyi engelle"), { hint: c.w("Only for a site that isn't live yet: Google and the others stop reading every page and drop them from their results.", "فقط لموقع لم يُطلق بعد: تتوقف Google وغيرها عن قراءة كل الصفحات وتزيلها من النتائج.", "Yalnızca henüz yayında olmayan bir site için: Google ve diğerleri her sayfayı okumayı bırakır ve sonuçlarından çıkarır.") }),
        r.blockAll ? null : field.switch("confirm", c.w("I understand this takes the whole website out of search engines.", "أفهم أن هذا يزيل الموقع كله من محركات البحث.", "Bunun tüm siteyi arama motorlarından çıkardığını anlıyorum."), { when: { field: "s.blockAll", is: ["on"] }, hint: c.w("Needed to switch it on.", "مطلوب للتشغيل.", "Açmak için gerekli.") }),
      ]),
    ],
    values: { "s.disallow": inLines(r.disallow), "s.allow": inLines(r.allow), "s.blockCrawlers[]": many(r.blockCrawlers), "s.blockAll": on(r.blockAll), confirm: "" },
  }),
});

/** Whose crawler it is, in Arabic and Turkish, where the owner's name alone isn't it. */
const CRAWLER_OWNERS: Record<string, readonly [string, string]> = {
  "Google-Extended": ["Google (للتدريب فقط، ولا يؤثر في بحث Google)", "Google (yalnızca eğitim; Google Arama etkilenmez)"],
  "Applebot-Extended": ["Apple (للتدريب فقط، ولا يؤثر في Siri وSpotlight)", "Apple (yalnızca eğitim; Siri ve Spotlight etkilenmez)"],
};

const FREQUENCIES: Record<ChangeFrequency, readonly [string, string, string]> = {
  always: ["always", "دائمًا", "her zaman"],
  hourly: ["hourly", "كل ساعة", "saatte bir"],
  daily: ["daily", "يوميًا", "günlük"],
  weekly: ["weekly", "أسبوعيًا", "haftalık"],
  monthly: ["monthly", "شهريًا", "aylık"],
  yearly: ["yearly", "سنويًا", "yıllık"],
  never: ["never", "أبدًا", "asla"],
};

/** The sitemap's addresses by kind; null when it couldn't be counted. */
async function sitemapCounts(c: AdminContent, settings: Parameters<typeof buildSitemap>[3]): Promise<{ total: number; kinds: Map<SeoKind, number> } | null> {
  const entries = await buildSitemap(c.store, siteUrl(), await seoOverrides(), settings, c.now).catch(() => null);
  if (!entries) return null;
  const kinds = new Map<SeoKind, number>();
  for (const e of entries) {
    const kind = kindOfPath(sitemapPathOf(e.url, siteUrl()).path);
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  return { total: entries.length, kinds };
}

export const sitemap = settingsSection({
  section: "sitemap",
  icon: "map",
  switches: SEO_KINDS.map((k) => `s.kinds.${k}.include`),
  head: async (c, { settings }) => {
    const counted = await sitemapCounts(c, settings);
    return [
      counted
        ? {
            title: c.w("The sitemap now", "خريطة الموقع الآن", "Şu anki site haritası"),
            tiles: [{ label: c.w("Addresses", "الروابط", "Adresler"), value: count(c, counted.total), detail: c.w("Each page in English, Arabic and Turkish", "كل صفحة بالإنجليزية والعربية والتركية", "Her sayfa İngilizce, Arapça ve Türkçe") }],
            text: c.w("Without the pages hidden in Pages or Indexing. The Community lists its own pages at /community/sitemap.xml.", "بدون الصفحات المخفية من «الصفحات» أو «الظهور في محركات البحث». للمجتمع خريطته الخاصة في /community/sitemap.xml.", "Sayfalar'da ya da Dizine ekleme'de gizlenen sayfalar hariç. Topluluk kendi sayfalarını /community/sitemap.xml'de listeler."),
            facts: [fact(c.w("Open /sitemap.xml", "فتح خريطة الموقع", "/sitemap.xml'yi aç"), `${siteUrl()}/sitemap.xml`, "link")],
          }
        : note(c.w("The sitemap couldn't be counted just now.", "تعذر عدّ روابط خريطة الموقع الآن.", "Site haritası şu anda sayılamadı."), "warn"),
      plain(
        c.w("What it lists", "ما الذي تعرضه", "Neleri listeler"),
        c.w("Empty fields keep each page's own priority (the home page 1.0, main pages 0.8 or 0.9, legal pages 0.3) and no change frequency, as today.", "الحقول الفارغة تُبقي أولوية كل صفحة كما هي (الرئيسية 1.0، والصفحات الأساسية 0.8 أو 0.9، والصفحات القانونية 0.3) بدون معدل تغيير، كما هو اليوم.", "Boş alanlar her sayfanın kendi önceliğini (ana sayfa 1,0, ana bölümler 0,8 veya 0,9, yasal sayfalar 0,3) ve bugünkü gibi değişiklik sıklığı olmamasını korur."),
      ),
    ];
  },
  form: async (c, { value: s, settings }) => {
    const counted = await sitemapCounts(c, settings);
    return {
      fields: [
        ...SEO_KINDS.flatMap((k): Field[] =>
          section(`${kindName(c, k)} (${count(c, counted?.kinds.get(k) ?? 0)})`, [
            field.switch(`s.kinds.${k}.include`, c.w("In the sitemap", "في خريطة الموقع", "Site haritasında")),
            field.decimal(`s.kinds.${k}.priority`, c.w("Priority", "الأولوية", "Öncelik"), { hint: c.w("0 to 1. Empty: each page's own.", "من 0 إلى 1. فارغ: أولوية كل صفحة.", "0 ile 1. Boşsa: her sayfanın kendisininki.") }),
            field.select(`s.kinds.${k}.changeFrequency`, c.w("Change frequency", "معدل التغيير", "Değişiklik sıklığı"), [{ value: "", label: c.w("None", "بدون", "Yok") }, ...CHANGE_FREQUENCIES.map((value) => ({ value, label: word(c, FREQUENCIES, value) }))]),
          ]),
        ),
        ...section(c.w("Left out", "مستبعدة", "Dışarıda bırakılanlar"), [
          field.long("s.exclude", c.w("Paths left out", "المسارات المستبعدة", "Dışarıda bırakılan yollar"), {
            hint: c.w(
              "One English path a line, left out in every language, like /demo/studio; end one with * to leave out what's under it, like /docs/old/*. One page in one language: Pages › Remove from the sitemap.",
              "مسار إنجليزي في كل سطر، يُستبعد في كل اللغات، مثل /demo/studio. أنهِ المسار بـ * لاستبعاد كل ما تحته، مثل /docs/old/*. لصفحة واحدة بلغة واحدة: من الصفحات › إزالتها من خريطة الموقع.",
              "Her satırda İngilizce bir yol, her dilde dışarıda bırakılır, /demo/studio gibi; altındakileri de bırakmak için * ile bitirin, /docs/old/* gibi. Tek dilde tek sayfa: Sayfalar › Site haritasından çıkar.",
            ),
          }),
        ]),
      ],
      values: {
        ...Object.fromEntries(SEO_KINDS.flatMap((k) => [[`s.kinds.${k}.include`, on(s.kinds[k]?.include ?? true)], [`s.kinds.${k}.priority`, String(s.kinds[k]?.priority ?? "")], [`s.kinds.${k}.changeFrequency`, s.kinds[k]?.changeFrequency ?? ""]])),
        "s.exclude": inLines(s.exclude),
      } as Record<string, string>,
    };
  },
});

export const indexing = settingsSection({
  section: "indexing",
  icon: "visibility",
  confirm: "important",
  head: (c) => [
    {
      title: c.w("Kinds hidden from search engines", "أنواع مخفية عن محركات البحث", "Arama motorlarından gizlenen türler"),
      text: c.w(
        "A ticked kind's pages tell search engines not to list them (noindex, their links still followed) and leave the sitemap, in every language. Every kind is listed today. For one page alone, use Hide from search on its page.",
        "صفحات النوع المختار تطلب من محركات البحث عدم عرضها (noindex مع متابعة روابطها) وتخرج من خريطة الموقع في كل اللغات. كل الأنواع معروضة اليوم. لصفحة واحدة فقط استخدم «إخفاء عن البحث» في صفحتها.",
        "İşaretlenen türün sayfaları arama motorlarına kendilerini listelememelerini söyler (noindex, bağlantıları yine izlenir) ve her dilde site haritasından çıkar. Bugün her tür listeleniyor. Tek bir sayfa için o sayfadaki Aramadan gizle'yi kullanın.",
      ),
      lines: [{ title: c.w("SEO pages", "صفحات الموقع", "SEO sayfaları"), to: { collection: "seo-pages" } }],
    },
    plain(
      c.w("Search results and filtered lists", "نتائج البحث والقوائم المصفّاة", "Arama sonuçları ve filtrelenmiş listeler"),
      c.w(
        "• The documentation's search results (/docs/search, in every language) are always hidden from search engines and never in the sitemap.\n• Studio Market with a search or a filter (/templates?…) is hidden too, with /templates as its canonical address.\n• The website has no numbered pages (page 2, 3…): its lists show in full.",
        `• نتائج البحث في التوثيق (${ltr(c, "/docs/search")} بكل اللغات) مخفية دائمًا عن محركات البحث وليست في خريطة الموقع.\n• سوق الاستوديو مع بحث أو تصفية (${ltr(c, "/templates?…")}) مخفي أيضًا، ورابطه الأساسي ${ltr(c, "/templates")}.\n• لا توجد في الموقع صفحات مرقمة (صفحة 2 و3…): تظهر القوائم كاملة.`,
        "• Belgelerin arama sonuçları (/docs/search, her dilde) arama motorlarından hep gizlidir ve site haritasına hiç girmez.\n• Arama ya da filtreli Studio Market (/templates?…) da gizlidir, standart adresi /templates'dir.\n• Sitede numaralı sayfalar yok (sayfa 2, 3…): listeleri tam gösterilir.",
      ),
    ),
  ],
  form: (c, { value }) => ({
    fields: [
      field.many(
        "s.noindexKinds[]",
        c.w("Hidden kinds", "الأنواع المخفية", "Gizlenen türler"),
        SEO_KINDS.map((k) => ({ value: k, label: IMPORTANT_KINDS.includes(k) ? `${kindName(c, k)} (${c.w("Main pages", "صفحات أساسية", "Ana sayfalar")})` : kindName(c, k) })),
      ),
      field.switch("confirm", c.w("I confirm hiding main pages", "أؤكد إخفاء صفحات أساسية", "Ana sayfaları gizlemeyi onaylıyorum"), { hint: c.w("Hiding a kind marked Main pages takes many of the site's pages out of Google. Tick to confirm, when you hide one.", "إخفاء نوع مكتوب بجانبه «صفحات أساسية» يزيل كثيرًا من صفحات الموقع من Google. فعّل هذا للتأكيد عند إخفاء أحدها.", "Ana sayfalar olarak işaretli bir türü gizlemek sitenin birçok sayfasını Google'dan çıkarır. Birini gizlerken onaylamak için işaretleyin.") }),
    ],
    values: { "s.noindexKinds[]": many(value.noindexKinds), confirm: "" },
  }),
});

export const indexnow = settingsSection({
  section: "indexnow",
  icon: "send",
  switches: ["s.enabled"],
  head: async (c, { value: s }) => {
    const base = siteUrl();
    const log = await indexNowLog(c.store).catch(() => []);
    return only<Section>([
      plain(
        null,
        c.w(
          "Bing, Yandex, Seznam, Naver and the other engines that read IndexNow hear at once when a page changes, instead of at their next visit. Google doesn't use it. Off unless switched on.",
          "تعرف Bing وYandex وSeznam وNaver وغيرها من المحركات التي تستخدم IndexNow بتغيّر الصفحة فورًا بدلًا من انتظار زيارتها القادمة. لا تستخدمه Google. متوقف ما لم تشغّله.",
          "Bing, Yandex, Seznam, Naver ve IndexNow okuyan diğer motorlar bir sayfa değiştiğinde bir sonraki ziyaretlerini beklemeden hemen haber alır. Google kullanmaz. Açılmadıkça kapalıdır.",
        ),
      ),
      indexNowReachable(base) ? null : note(c.w(`This server's address (${base}) isn't a public https one, so nothing is sent from here.`, `رابط هذا الخادم (${ltr(c, base)}) ليس رابط https عامًا، لذلك لا يُرسل شيء من هنا.`, `Bu sunucunun adresi (${base}) herkese açık bir https adresi değil, bu yüzden buradan hiçbir şey gönderilmez.`), "neutral"),
      s.key
        ? {
            title: c.w("Key file", "ملف المفتاح", "Anahtar dosyası"),
            facts: [
              { label: c.w("State", "الحالة", "Durum"), value: s.enabled ? c.w("Served", "متاح", "Sunuluyor") : c.w("Not served while off", "غير متاح أثناء الإيقاف", "Kapalıyken sunulmuyor"), tone: s.enabled ? "good" : "neutral" },
              fact(c.w("Address", "الرابط", "Adres"), `${base}/${s.key}.txt`, s.enabled ? "link" : "code"),
            ],
            actions: [
              { id: "new-key", label: c.w("Make a new key", "إنشاء مفتاح جديد", "Yeni anahtar oluştur"), confirm: c.w("The old key's file stops answering.", "سيتوقف ملف المفتاح القديم عن العمل.", "Eski anahtarın dosyası yanıt vermeyi bırakır.") },
              s.enabled ? { id: "send-all", label: c.w("Send every page of the sitemap now", "إرسال كل صفحات خريطة الموقع الآن", "Site haritasındaki her sayfayı şimdi gönder") } : null,
            ],
          }
        : null,
      {
        title: c.w("Last submits", "آخر الإرسالات", "Son gönderimler"),
        text: log.length ? null : c.w("Nothing sent yet.", "لم يُرسل شيء بعد.", "Henüz bir şey gönderilmedi."),
        lines: log.map((entry) => ({
          title: dayTime(c, entry.at)!,
          detail: joined(c, [c.w(`${entry.urls} address${entry.urls === 1 ? "" : "es"}`, `عدد الروابط ${count(c, entry.urls)}`, `${entry.urls} adres`), entry.by]),
          status: entry.error ? { label: botSaid(c, entry.error), tone: "warn" as const } : { label: c.w(`Taken (${entry.status})`, `تم الاستلام (${entry.status})`, `Alındı (${entry.status})`), tone: "good" as const },
        })),
      },
    ]);
  },
  form: (c, { value: s }) => ({
    fields: [field.switch("s.enabled", c.w("Tell IndexNow when a page changes", "إبلاغ IndexNow عند تغيّر صفحة", "Bir sayfa değiştiğinde IndexNow'a haber ver"), { hint: c.w("After the bot's changes and the team's (Pages, an undo), in the background once the change is saved: it never slows a page or the admin.", "بعد تغييرات البرنامج والفريق (من الصفحات أو عند التراجع)، في الخلفية بعد حفظ التغيير: لا يبطئ الصفحات أو الإدارة.", "Botun ve ekibin değişikliklerinden sonra (Sayfalar, bir geri alma), değişiklik kaydedilince arka planda: bir sayfayı ya da yönetimi asla yavaşlatmaz.") })],
    values: { "s.enabled": on(s.enabled) },
  }),
  acts: { "new-key": { action: noted(newIndexNowKeyAction) }, "send-all": { action: noted(submitIndexNowAllAction) } },
});

const RUNS: Record<RunEvery, readonly [string, string, string]> = { day: [RUN_EVERY_LABEL.day, "مرة كل يوم", "Günde bir"], "2days": [RUN_EVERY_LABEL["2days"], "كل يومين", "İki günde bir"], week: [RUN_EVERY_LABEL.week, "مرة كل أسبوع", "Haftada bir"] };

export const automation = settingsSection({
  section: "automation",
  icon: "settings",
  switches: ["s.titles", "s.descriptions"],
  // An empty one first, as the website's form: no language chosen is a choice too.
  data: (form) => form.append("s.langs[]", ""),
  head: (c) => [
    note(c.w("The bot always checks every page and suggests; these decide what it changes without asking. Every change it makes is on the Changes page with an undo.", "يفحص البرنامج كل الصفحات دائمًا ويقترح، وهذه الإعدادات تحدد ما يغيّره دون سؤال. كل تغيير يظهر في صفحة التغييرات ويمكن التراجع عنه.", "Bot her sayfayı hep denetler ve önerir; bunlar sormadan neyi değiştireceğini belirler. Yaptığı her değişiklik, geri alma seçeneğiyle Değişiklikler sayfasındadır.")),
    plain(
      c.w("The schedule", "الجدول", "Zamanlama"),
      c.w(
        "The schedule that wakes the bot is fixed: every 10 minutes (Netlify's scheduled function seo-bot, set in the code and applied at each deploy, so it can't be changed here). Each call works about 10 seconds; a run carries on call after call until it's done, and a new run starts only as often as set below.",
        "الجدول الذي يوقظ البرنامج ثابت: كل 10 دقائق (دالة seo-bot المجدولة في Netlify، محددة في الكود وتُطبق مع كل نشر، فلا يمكن تغييرها هنا). تعمل كل مرة نحو 10 ثوانٍ، ويستمر التشغيل حتى يكتمل، ولا يبدأ تشغيل جديد إلا حسب المحدد بالأسفل.",
        "Botu uyandıran zamanlama sabittir: 10 dakikada bir (Netlify'ın zamanlanmış seo-bot işlevi; kodda ayarlıdır ve her dağıtımda uygulanır, bu yüzden burada değiştirilemez). Her çağrı yaklaşık 10 saniye çalışır; bir çalışma bitene kadar çağrıdan çağrıya sürer ve yeni bir çalışma yalnızca aşağıda ayarlanan sıklıkta başlar.",
      ),
    ),
  ],
  form: (c, { value: a }) => ({
    fields: [
      field.switch("s.titles", c.w("Change titles", "تغيير العناوين", "Başlıkları değiştir"), { hint: c.w("Shorten long ones, lengthen short ones with the page's keyword, tell duplicates apart, bring in searched words.", "تقصير الطويلة، وإطالة القصيرة بكلمة الصفحة، وتمييز المكررة، وإضافة الكلمات التي يبحث عنها الناس.", "Uzunları kısaltır, kısaları sayfanın anahtar kelimesiyle uzatır, aynı olanları ayırt eder, aranan kelimeleri ekler.") }),
      field.switch("s.descriptions", c.w("Change descriptions", "تغيير الأوصاف", "Açıklamaları değiştir"), { hint: c.w("Write missing ones from the page's own text, shorten long ones, lengthen short ones.", "كتابة الأوصاف المفقودة من نص الصفحة، وتقصير الطويلة، وإطالة القصيرة.", "Eksikleri sayfanın kendi metninden yazar, uzunları kısaltır, kısaları uzatır.") }),
      field.select(
        "s.redirects",
        c.w("Redirects from the link check", "التحويلات من فحص الروابط", "Bağlantı denetiminden yönlendirmeler"),
        [
          { value: "suggest", label: c.w("Suggest only", "اقتراح فقط", "Yalnızca öner") },
          { value: "auto", label: c.w("Add the closest ones", "إضافة الأقرب تلقائيًا", "En yakınlarını ekle") },
        ],
        {
          hint: c.w(
            `Suggest only: shown in Links and Redirects, and the team adds one with a touch (as today). Add the closest ones: an old address that answers 404 goes to the page it most likely means when they match closely (a score of ${AUTO_REDIRECT_MIN_SCORE} or more), up to ${AUTO_REDIRECTS_A_RUN} a run, as 301. Never from a live page or a private area. Each is in Redirects to change or remove.`,
            `اقتراح فقط: تظهر في «فحص الروابط» و«تحويل الروابط» ويضيفها الفريق بلمسة (كما هو اليوم). إضافة الأقرب: يُحوّل الرابط القديم غير الموجود (404) إلى الصفحة المقصودة على الأرجح عندما يتطابقان بدرجة ${AUTO_REDIRECT_MIN_SCORE} أو أكثر، حتى ${AUTO_REDIRECTS_A_RUN} في كل تشغيل، بالنوع 301. لا يكون أبدًا من صفحة تعمل أو منطقة خاصة. وتجد كلًا منها في التحويلات لتعديله أو حذفه.`,
            `Yalnızca öner: Bağlantılar ve Yönlendirmeler'de gösterilir, ekip bir dokunuşla ekler (bugünkü gibi). En yakınlarını ekle: 404 veren eski bir adres, yakından eşleştiğinde (${AUTO_REDIRECT_MIN_SCORE} ve üstü puan) büyük olasılıkla kastettiği sayfaya gider; çalışma başına en fazla ${AUTO_REDIRECTS_A_RUN}, 301 olarak. Açık bir sayfadan ya da özel bir alandan asla. Her biri değiştirmek veya kaldırmak için Yönlendirmeler'dedir.`,
          ),
        },
      ),
      field.many("s.langs[]", c.w("Languages it changes", "اللغات التي يغيّرها", "Değiştirdiği diller"), langOptions(c), { hint: c.w("It still checks every language; it changes only these.", "يفحص كل اللغات، لكنه يغيّر هذه فقط.", "Her dili yine denetler; yalnızca bunları değiştirir.") }),
      field.long("s.neverPaths", c.w("Pages it never changes", "صفحات لا يغيّرها أبدًا", "Hiç değiştirmediği sayfalar"), { hint: c.w("One English path a line, in every language, like /pricing; end one with * for what's under it, like /docs/*. One page alone: Pages › Lock.", "مسار إنجليزي في كل سطر، لكل اللغات، مثل /pricing. أنهِ المسار بـ * ليشمل ما تحته، مثل /docs/*. لصفحة واحدة: من الصفحات › قفل الصفحة.", "Her satırda İngilizce bir yol, her dilde, /pricing gibi; altındakiler için * ile bitirin, /docs/* gibi. Tek bir sayfa: Sayfalar › Kilitle.") }),
      field.long("s.protectedWords", c.w("Protected words", "الكلمات المحمية", "Korunan kelimeler"), {
        hint: c.w(
          `One a line: a change that would cut or change one of them in a title or description isn't made. Always kept whole besides: ${PROTECTED_TERMS.slice(0, 6).join(", ")} and the competitors' names.`,
          `كلمة في كل سطر: لا يجري أي تغيير يقطع إحداها أو يبدلها في عنوان أو وصف. وتبقى كاملة دائمًا أيضًا: ${PROTECTED_TERMS.slice(0, 6).join("، ")} وأسماء المنافسين.`,
          `Her satırda bir tane: bir başlıkta ya da açıklamada bunlardan birini kesecek veya değiştirecek değişiklik yapılmaz. Ayrıca hep bütün kalanlar: ${PROTECTED_TERMS.slice(0, 6).join(", ")} ve rakiplerin adları.`,
        ),
      }),
      field.select("s.runEvery", c.w("A new run starts", "يبدأ تشغيل جديد", "Yeni çalışma başlar"), (Object.keys(RUN_EVERY_LABEL) as RunEvery[]).map((value) => ({ value, label: word(c, RUNS, value) })), { hint: c.w("A run checks every page, reads keywords, makes its changes, then checks links and speed. Run now on the Overview starts one at once.", "يفحص كل تشغيل الصفحات كلها ويقرأ الكلمات المفتاحية ويجري تغييراته ثم يفحص الروابط والسرعة. «تشغيل الآن» في النظرة العامة يبدأ واحدًا فورًا.", "Bir çalışma her sayfayı denetler, anahtar kelimeleri okur, değişikliklerini yapar, sonra bağlantıları ve hızı denetler. Genel bakıştaki Şimdi çalıştır hemen bir tane başlatır.") }),
    ],
    values: { "s.titles": on(a.titles), "s.descriptions": on(a.descriptions), "s.redirects": a.redirects, "s.langs[]": many(a.langs), "s.neverPaths": inLines(a.neverPaths), "s.protectedWords": inLines(a.protectedWords), "s.runEvery": a.runEvery },
  }),
});
