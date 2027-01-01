import { disconnectGscAction, saveSeoSettingsAction, weeklyReportEmailAction } from "@/app/actions/admin-seo";
import { applySeoImportAction, previewSeoImportAction, type ImportPreview } from "@/app/actions/admin-seo-site";
import type { FormState } from "../../../forms";
import { count, dayTime, fact, field } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { appUrl, sessionSecret } from "../../../env";
import { gscClient, gscRedirectUri } from "../../../seo-bot/gsc";
import { gscPhoneUrl } from "../../../seo-bot/gsc-phone";
import { gscSetting, MAX_LINK_PAGES, MAX_PAGE_BUDGET, seoBotSetting } from "../../../seo-bot/settings";
import { seoSettingsFile } from "../../../seo-bot/settings-file";
import type { SeoSettingSection } from "../../../seo-bot/site-settings";
import { MAX_SPEED_PAGES } from "../../../seo-bot/speed";
import { DESC_MAX, DESC_MIN, TITLE_MAX, TITLE_MIN } from "../../../seo-bot/text";
import type { SeoGscSetting } from "../../../seo-bot/types";
import type { StaffContext } from "../../api/http";
import { on } from "../build";
import type { AdminArea, AdminCollection, AdminContent } from "../types";
import { botSaid, ltr, note, noted, only, plain } from "./seo-kit";
import { explain, sectionName } from "./seo-settings-kit";
import { automation, indexing, indexnow, robots, schema, sitemap, social, titles, verification } from "./seo-settings-site";

/** 326 Admin › SEO › Settings: Search Console, what the bot does a run, the weekly report, its rules; the website's own settings (seo-settings-site.ts); and export and import. */

const yes = (c: AdminContent, value: boolean) => (value ? c.w("On", "يعمل", "Açık") : c.w("Off", "متوقف", "Kapalı"));

function searchConsole(c: AdminContent, gsc: SeoGscSetting | null): Section[] {
  const title = "Google Search Console";
  const what = c.w(
    "The words people search for that show our pages, with clicks, impressions and position. Read-only access, connected once with a Google sign-in; the token is stored encrypted.",
    "الكلمات التي يبحث عنها الناس وتظهر فيها صفحاتنا، مع النقرات ومرات الظهور والترتيب. صلاحية قراءة فقط، وتُربط مرة واحدة بتسجيل الدخول إلى Google، ويُحفظ رمز الوصول مشفّرًا.",
    "İnsanların arayıp sayfalarımızı gördüğü kelimeler; tıklamalar, gösterimler ve sırayla. Salt okunur erişim, bir kez Google girişiyle bağlanır; erişim anahtarı şifreli saklanır.",
  );
  if (!gscClient())
    return [
      {
        title,
        text: `${what}\n\n${c.w(
          `Not set up on the server: it needs SEARCH_CONSOLE_CLIENT_ID and SEARCH_CONSOLE_CLIENT_SECRET (a Google OAuth client of type Web application, with the address below as a redirect address). The bot works without it, from the audit and the competitors.`,
          "غير مُعدّ على الخادم: يحتاج إلى SEARCH_CONSOLE_CLIENT_ID وSEARCH_CONSOLE_CLIENT_SECRET (عميل Google OAuth من نوع Web application، مع الرابط بالأسفل كرابط رجوع). يعمل البرنامج بدونه من الفحص والمنافسين.",
          "Sunucuda kurulmadı: SEARCH_CONSOLE_CLIENT_ID ve SEARCH_CONSOLE_CLIENT_SECRET gerekir (Web application türünde bir Google OAuth istemcisi, yönlendirme adresi olarak aşağıdaki adresle). Bot onsuz da denetim ve rakiplerle çalışır.",
        )}`,
        facts: [{ label: c.w("State", "الحالة", "Durum"), value: c.w("Not set up", "غير مُعدّ", "Kurulmadı"), tone: "neutral" }, fact(c.w("Redirect address", "رابط الرجوع", "Yönlendirme adresi"), gscRedirectUri(appUrl()), "code")],
      },
    ];
  const connect = (label: string) => ({ id: "connect", label, tone: "primary" as const });
  const again = c.w("Connect again", "ربط من جديد", "Yeniden bağla");
  if (!gsc) return [{ title, text: what, facts: [{ label: c.w("State", "الحالة", "Durum"), value: c.w("Not connected", "غير مربوط", "Bağlı değil"), tone: "warn" }], actions: [connect(c.w("Connect Search Console", "ربط Search Console", "Search Console'u bağla"))] }];
  return only<Section>([
    {
      title,
      text: what,
      facts: [
        { label: c.w("State", "الحالة", "Durum"), value: gsc.property ? c.w("Connected", "مربوط", "Bağlı") : c.w("Connected, no property", "مربوط بدون موقعنا", "Bağlı, mülk yok"), tone: gsc.property && !gsc.lastError ? "good" : "warn" },
        fact(c.w("Property", "الموقع في Search Console", "Mülk"), gsc.property, "code"),
        fact(c.w("Connected by", "ربطه", "Bağlayan"), gsc.connectedBy),
        fact(c.w("Connected on", "تاريخ الربط", "Bağlanma tarihi"), dayTime(c, gsc.connectedAt)),
      ],
      actions: [...(gsc.property && !gsc.lastError ? [] : [connect(again)]), { id: "disconnect", label: c.w("Disconnect", "فصل", "Bağlantıyı kes"), tone: "danger", confirm: c.w("Google's access is revoked and the bot stops reading searches. What it has read stays.", "تُلغى صلاحية الوصول من Google ويتوقف البرنامج عن قراءة عمليات البحث. ما قُرئ من قبل يبقى.", "Google erişimi iptal edilir ve bot aramaları okumayı bırakır. Okudukları kalır.") }],
    },
    gsc.lastError ? note(botSaid(c, gsc.lastError), "warn") : null,
  ]);
}

const settings: AdminCollection = {
  id: "seo-settings",
  icon: "tune",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  page: true,
  modern: true,
  label: (c) => c.w("SEO settings", "إعدادات SEO", "SEO ayarları"),
  detail: async (c) => {
    const [setting, gsc] = await Promise.all([seoBotSetting(c.store), gscSetting(c.store)]);
    const email = c.staff.user.email;
    const mine = !setting.reportOptOut.some((e) => e.toLowerCase() === email.toLowerCase());
    const limits = c.w(`Titles of ${TITLE_MIN} to ${TITLE_MAX} characters, descriptions of ${DESC_MIN} to ${DESC_MAX}; Arabic is counted in characters too.`, `العناوين من ${TITLE_MIN} إلى ${TITLE_MAX} حرفًا، والأوصاف من ${DESC_MIN} إلى ${DESC_MAX} حرفًا، والعربية تُحسب بالحروف أيضًا.`, `Başlıklar ${TITLE_MIN} ile ${TITLE_MAX}, açıklamalar ${DESC_MIN} ile ${DESC_MAX} karakter; Arapça da karakterle sayılır.`);
    const rules = [
      limits,
      c.w("A long text is cut at a word or the end of a sentence, never inside a word or a brand name, and never leaving a comma or an \"and\" at the end.", "يُقصّر النص الطويل عند نهاية كلمة أو جملة، وليس داخل كلمة أو اسم علامة، ولا يُترك في نهايته فاصلة أو حرف عطف.", "Uzun bir metin bir kelimede ya da cümlenin sonunda kesilir; asla bir kelimenin veya marka adının içinde değil, sonunda virgül ya da \"ve\" bırakmadan."),
      c.w("A short title gets the page's keyword; a missing or short description is written from the page's own first paragraph.", "يُضاف إلى العنوان القصير كلمة الصفحة المفتاحية، ويُكتب الوصف المفقود أو القصير من الفقرة الأولى في الصفحة.", "Kısa bir başlığa sayfanın anahtar kelimesi eklenir; eksik veya kısa bir açıklama sayfanın kendi ilk paragrafından yazılır."),
      c.w("Two pages with the same title get what tells them apart (a template's designer or kind, a guide's section); the language's name only as the last resort.", "عند تكرار العنوان في صفحتين يُضاف ما يميز كلًا منهما (مصمم القالب أو نوعه، أو قسم الدليل)، واسم اللغة فقط كحل أخير.", "Aynı başlıklı iki sayfaya onları ayıran şey eklenir (bir şablonun tasarımcısı ya da türü, bir kılavuzun bölümü); dilin adı yalnızca son çaredir."),
      c.w("A keyword a page ranks for (Search Console) without saying it, or its focus keyword, goes into its title or description, when the lengths still hold.", "الكلمة التي تظهر بها الصفحة في البحث (Search Console) دون أن تذكرها، أو كلمتها الأساسية، تُضاف إلى العنوان أو الوصف إذا سمح الطول.", "Bir sayfanın söylemediği halde sıralandığı anahtar kelime (Search Console) ya da odak anahtar kelimesi, uzunluklar elverdiğinde başlığına veya açıklamasına eklenir."),
      c.w("The competitors' words stay a list for you on Keywords: the bot never writes one on its own.", "تبقى كلمات المنافسين قائمة لك في «الكلمات المفتاحية»: لا يكتب البرنامج أيًا منها بنفسه.", "Rakiplerin kelimeleri Anahtar kelimeler'de sizin için bir liste olarak kalır: bot hiçbirini kendiliğinden yazmaz."),
      c.w("Before it changes anything, the bot takes back its own texts that are out of date: made from words the page no longer has, or holding a competitor's words.", "قبل أي تغيير يسحب البرنامج نصوصه القديمة: المبنية على كلمات لم تعد في الصفحة، أو التي فيها كلمات لمنافس.", "Bot bir şeyi değiştirmeden önce kendi eskimiş metinlerini geri alır: sayfada artık olmayan kelimelerden yapılmış ya da bir rakibin kelimelerini içerenler."),
      c.w("Never the dashboard, sign-in, payment or noindex pages; never company registration details; English, Arabic and Turkish each on their own.", "لا يقترب أبدًا من لوحة التحكم أو صفحات الدخول والدفع أو الصفحات المخفية (noindex)، ولا من بيانات تسجيل الشركة. الإنجليزية والعربية والتركية كل منها على حدة.", "Panel, giriş, ödeme ya da noindex sayfalarına asla; şirket sicil bilgilerine asla; İngilizce, Arapça ve Türkçe her biri ayrı ayrı."),
      c.w("Every change is logged with an undo; a text the team undid is left alone from then on.", "يُسجل كل تغيير مع إمكانية التراجع عنه، والنص الذي تراجع عنه الفريق لا يُغيّر بعد ذلك.", "Her değişiklik geri alma seçeneğiyle kaydedilir; ekibin geri aldığı bir metne bir daha dokunulmaz."),
      c.w("A page the team locked, or whose texts the team set in Pages, is never changed by the bot.", "لا يغيّر البرنامج أبدًا صفحة قفلها الفريق أو كتب نصوصها.", "Ekibin kilitlediği ya da metinlerini Sayfalar'da yazdığı bir sayfayı bot asla değiştirmez."),
    ];
    const sections: SeoSettingSection[] = ["titles", "social", "schema", "verification", "robots", "sitemap", "indexing", "indexnow", "automation"];
    return {
      title: c.w("SEO settings", "إعدادات SEO", "SEO ayarları"),
      children: [...sections.map((s) => ({ collection: `seo-${s}`, label: sectionName(c, s) })), { collection: "seo-transfer", label: transferName(c) }].map((x) => ({ ...x, to: { collection: x.collection } })),
      sections: only<Section>([
        ...searchConsole(c, gsc),
        {
          title: c.w("The bot", "برنامج SEO", "Bot"),
          facts: [
            fact(c.w("Changes a run, at most", "أقصى عدد تغييرات في كل تشغيل", "Çalışma başına en fazla değişiklik"), count(c, setting.maxChanges)),
            fact(c.w("Competitor pages read a run, at most", "أقصى عدد صفحات منافسين تُقرأ في كل تشغيل", "Çalışma başına okunan en fazla rakip sayfası"), count(c, setting.pageBudget)),
            fact(c.w("Our pages read for links, a run", "صفحاتنا التي تُقرأ روابطها في كل تشغيل", "Çalışma başına bağlantıları okunan sayfalarımız"), count(c, setting.linkPages)),
            fact(c.w("Pages checked for speed, a run", "الصفحات التي تُفحص سرعتها في كل تشغيل", "Çalışma başına hızı denetlenen sayfa"), count(c, setting.speedPages)),
            fact(c.w("Google's search suggestions as keywords", "اقتراحات بحث Google ككلمات مفتاحية", "Anahtar kelime olarak Google arama önerileri"), yes(c, setting.suggestions)),
            fact(c.w("Weekly report emailed to the team", "إرسال التقرير الأسبوعي للفريق بالبريد", "Haftalık raporun ekibe e-postası"), yes(c, setting.weeklyEmail)),
          ],
          actions: [
            {
              id: "bot",
              label: c.w("Change", "تعديل", "Değiştir"),
              tone: "primary",
              fields: [
                field.whole("maxChanges", c.w("Changes a run, at most", "أقصى عدد تغييرات في كل تشغيل", "Çalışma başına en fazla değişiklik"), { required: true, hint: c.w("0 to 100. 0: it checks and reads keywords, and changes nothing.", "من 0 إلى 100. الصفر: يفحص ويقرأ الكلمات المفتاحية ولا يغيّر شيئًا.", "0 ile 100. 0: denetler ve anahtar kelimeleri okur, hiçbir şeyi değiştirmez.") }),
                field.whole("pageBudget", c.w("Competitor pages read a run, at most", "أقصى عدد صفحات منافسين تُقرأ في كل تشغيل", "Çalışma başına okunan en fazla rakip sayfası"), { required: true, hint: c.w(`Up to ${MAX_PAGE_BUDGET}.`, `حتى ${MAX_PAGE_BUDGET}.`, `En fazla ${MAX_PAGE_BUDGET}.`) }),
                field.whole("linkPages", c.w("Our pages read for links, a run", "صفحاتنا التي تُقرأ روابطها في كل تشغيل", "Çalışma başına bağlantıları okunan sayfalarımız"), { required: true, hint: c.w(`The link check reads them as visitors get them, six at a time, up to ${MAX_LINK_PAGES}. Every page (the default) finds pages few others link to; 0 switches it off.`, `يقرؤها فحص الروابط كما تصل إلى الزوار، ست صفحات في كل مرة، حتى ${MAX_LINK_PAGES}. قراءة كل الصفحات (الوضع المعتاد) تكشف الصفحات التي تشير إليها صفحات قليلة. الصفر يوقف الفحص.`, `Bağlantı denetimi bunları ziyaretçilerin gördüğü gibi, altışar altışar okur, en fazla ${MAX_LINK_PAGES}. Her sayfa (varsayılan) az sayfanın bağlantı verdiği sayfaları bulur; 0 kapatır.`) }),
                field.whole("speedPages", c.w("Pages checked for speed, a run", "الصفحات التي تُفحص سرعتها في كل تشغيل", "Çalışma başına hızı denetlenen sayfa"), { required: true, hint: c.w(`Up to ${MAX_SPEED_PAGES}, on phones and computers, with Google PageSpeed Insights. 0 switches it off.`, `حتى ${MAX_SPEED_PAGES}، على الهواتف وأجهزة الكمبيوتر، عبر PageSpeed Insights من Google. الصفر يوقف الفحص.`, `En fazla ${MAX_SPEED_PAGES}, telefonlarda ve bilgisayarlarda, Google PageSpeed Insights ile. 0 kapatır.`) }),
                field.switch("suggestions", c.w("Use Google's search suggestions as keywords", "استخدام اقتراحات بحث Google ككلمات مفتاحية", "Google arama önerilerini anahtar kelime olarak kullan"), { hint: c.w("Off unless switched on: a few requests a run to Google's suggestion service for our top words.", "متوقف ما لم تشغّله: طلبات قليلة في كل تشغيل إلى خدمة اقتراحات Google لأهم كلماتنا.", "Açılmadıkça kapalı: her çalışmada en önemli kelimelerimiz için Google'ın öneri hizmetine birkaç istek.") }),
                field.switch("weeklyEmail", c.w("Email the weekly report to the team", "إرسال التقرير الأسبوعي للفريق بالبريد الإلكتروني", "Haftalık raporu ekibe e-postayla gönder"), { hint: c.w("Once a week, to each team member who can manage SEO (each can switch it off for themselves below). The report is on the Overview either way.", "مرة كل أسبوع لكل عضو يستطيع إدارة SEO (يمكن لكل شخص إيقافه لنفسه بالأسفل). يظهر التقرير في النظرة العامة في كل الأحوال.", "Haftada bir, SEO'yu yönetebilen her ekip üyesine (herkes aşağıdan kendisi için kapatabilir). Rapor her durumda Genel bakışta.") }),
              ],
              values: { maxChanges: String(setting.maxChanges), pageBudget: String(setting.pageBudget), linkPages: String(setting.linkPages), speedPages: String(setting.speedPages), suggestions: on(setting.suggestions), weeklyEmail: on(setting.weeklyEmail) },
            },
          ],
        },
        c.may("seo.manage")
          ? {
              title: c.w("Your weekly report", "تقريرك الأسبوعي", "Haftalık raporunuz"),
              text: `${c.w("What the bot changed, the health score, new issues, the keywords that moved most and the slowest pages, by email each week.", "ما الذي غيّره البرنامج، وتقييم الموقع، والمشكلات الجديدة، والكلمات الأكثر حركة، وأبطأ الصفحات، بالبريد كل أسبوع.", "Botun neleri değiştirdiği, sağlık puanı, yeni sorunlar, en çok hareket eden anahtar kelimeler ve en yavaş sayfalar, her hafta e-postayla.")}\n${
                !setting.weeklyEmail
                  ? c.w("The weekly email is off for the whole team.", "البريد الأسبوعي متوقف للفريق كله.", "Haftalık e-posta tüm ekip için kapalı.")
                  : mine
                    ? c.w(`It's emailed to you (${email}).`, `يُرسل إليك (${ltr(c, email)}).`, `Size e-postayla gönderiliyor (${email}).`)
                    : c.w("You don't get it by email.", "لا يصلك بالبريد الإلكتروني.", "Size e-postayla gelmiyor.")
              }`,
              actions: [mine ? { id: "report-off", label: c.w("Stop emailing it to me", "إيقاف إرساله إليّ", "Bana göndermeyi durdur") } : { id: "report-on", label: c.w("Email it to me", "أرسله إليّ بالبريد", "Bana e-postayla gönder") }],
            }
          : null,
        plain(c.w("The bot's rules", "قواعد البرنامج", "Botun kuralları"), rules.map((r) => `• ${r}`).join("\n")),
      ]),
    };
  },
  acts: {
    connect: {
      action: async (_data, staff) => {
        const url = await gscPhoneUrl(staff.user.id, staff.deps.baseUrl, sessionSecret(), staff.deps.now);
        return url ? { ok: true, values: { url } } : { message: "Search Console isn't set up on the server." };
      },
      shows: (c, state) => [
        {
          title: c.w("Google's sign-in", "تسجيل الدخول إلى Google", "Google girişi"),
          text: c.w(
            "Open it and choose the Google account that owns the site's Search Console. Google allows its sign-in only in the phone's own browser. The link works once, for a few minutes: don't send it to anyone. Then come back here and refresh.",
            "افتحه واختر حساب Google الذي يملك موقعنا في Search Console. لا تسمح Google بتسجيل الدخول إلا في متصفح الهاتف نفسه. يعمل الرابط مرة واحدة ولدقائق قليلة، فلا ترسله لأحد. بعدها ارجع هنا وحدّث الصفحة.",
            "Açın ve sitenin Search Console'una sahip Google hesabını seçin. Google, girişine yalnızca telefonun kendi tarayıcısında izin verir. Bağlantı birkaç dakika için bir kez çalışır: kimseye göndermeyin. Sonra buraya dönüp yenileyin.",
          ),
          facts: [{ label: c.w("Open Google", "فتح Google", "Google'ı aç"), value: state?.values?.url ?? "", kind: "link" }],
        },
      ],
    },
    disconnect: { action: noted(disconnectGscAction) },
    bot: {
      action: noted(saveSeoSettingsAction),
      data: (_c, _id, values, form) => {
        // As the website's checkboxes send it, and the sign that the weekly email's one was there.
        for (const name of ["suggestions", "weeklyEmail"]) form.set(name, values[name] === "on" ? "1" : "");
        form.set("weeklyEmailShown", "1");
      },
    },
    "report-on": { action: noted(weeklyReportEmailAction), data: (_c, _id, _v, form) => form.set("on", "1") },
    "report-off": { action: noted(weeklyReportEmailAction), data: (_c, _id, _v, form) => form.set("on", "0") },
  },
};

const transferName = (c: AdminContent) => c.w("Export and import", "التصدير والاستيراد", "Dışa ve içe aktarma");

/** As much as the website's form takes. */
const MAX_IMPORT = 500_000;

/** The export chosen as a file, else what was pasted; or what is wrong with it. */
async function importText(data: FormData): Promise<{ text: string } | { errors: Record<string, string> }> {
  const file = data.get("file");
  if (file instanceof File && file.size) return file.size > MAX_IMPORT ? { errors: { file: "That file is too large to be an export of these settings." } } : { text: await file.text() };
  const text = String(data.get("text") ?? "").trim();
  return text ? { text } : { errors: { file: "Choose the file Export gave, or paste it." } };
}
const refused = (who: StaffContext, errors: readonly string[]) => ({ message: [noteSaved(who), ...errors.map((e) => `• ${explain(who.lang, e).text}`)].join("\n") });
const noteSaved = (who: StaffContext) => (who.lang === "ar" ? "لم يُحفظ شيء:" : who.lang === "tr" ? "Hiçbir şey kaydedilmedi:" : "Nothing was saved:");

type Previewed = FormState & { preview?: Extract<ImportPreview, { ok: true }> };

/** What the export would change, without saving it. */
async function checkImport(data: FormData, who: StaffContext): Promise<Previewed> {
  const given = await importText(data);
  if ("errors" in given) return given;
  const preview = await previewSeoImportAction(given.text);
  return preview.ok ? { ok: true, preview } : refused(who, preview.errors);
}

async function saveImport(data: FormData, who: StaffContext): Promise<FormState> {
  const given = await importText(data);
  if ("errors" in given) return given;
  // The website's Save shows only under what the import changes.
  if (data.get("seen") !== "on") return { errors: { seen: "Check what it changes first, then switch this on." } };
  const result = await applySeoImportAction(given.text, data.get("confirm") === "on");
  if (!result.ok) return refused(who, result.errors);
  const n = result.changes.length;
  return { ok: true, message: result.saved ? `Imported: ${n} setting${n === 1 ? "" : "s"} changed.` : "Nothing to change: the settings are the same." };
}

const transfer: AdminCollection = {
  id: "seo-transfer",
  icon: "download",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  single: true,
  listed: false,
  modern: true,
  label: transferName,
  head: async (c) => [
    {
      title: c.w("Export", "التصدير", "Dışa aktarma"),
      text: `${c.w(
        "Every SEO setting as a JSON file: the website's (titles, sharing, structured data, verification, robots.txt, sitemap, indexing, IndexNow, the bot's automation) and the bot's own (its limits and competitors). Search Console's connection and each person's email choice aren't in it.",
        "كل إعدادات SEO في ملف JSON: إعدادات الموقع (العناوين والمشاركة والبيانات المنظمة وإثبات الملكية وrobots.txt وخريطة الموقع والظهور في البحث وIndexNow وعمل البرنامج التلقائي) وإعدادات البرنامج نفسه (حدوده والمنافسون). لا يشمل ربط Search Console ولا اختيار كل شخص للبريد.",
        "Her SEO ayarı bir JSON dosyasında: sitenin ayarları (başlıklar, paylaşım, yapılandırılmış veri, doğrulama, robots.txt, site haritası, dizine ekleme, IndexNow, botun otomasyonu) ve botun kendi ayarları (sınırları ve rakipler). Search Console bağlantısı ve kişilerin e-posta tercihleri içinde değildir.",
      )}${c.may("seo.manage") ? "" : `\n${c.w("Your role can't export the settings.", "صلاحيتك لا تسمح بتصدير الإعدادات.", "Rolünüz ayarları dışa aktaramaz.")}`}`,
      facts: [c.may("seo.manage") && { label: c.w("Download the settings", "تنزيل الإعدادات", "Ayarları indir"), value: `yallapp-seo-settings-${c.now.toISOString().slice(0, 10)}.json`, file: "settings" }],
    },
    plain(
      c.w("Import", "الاستيراد", "İçe aktarma"),
      c.w(
        "An export from here (or another copy of the site): every value is checked as the forms check it, and you see what would change before anything is saved. Sections it doesn't have stay as they are; each saved section can be undone on its own page.",
        "ملف صُدّر من هنا (أو من نسخة أخرى من الموقع): تُفحص كل قيمة كما تفحصها النماذج، وترى ما سيتغير قبل حفظ أي شيء. الأقسام غير الموجودة فيه تبقى كما هي، ويمكن التراجع عن كل قسم محفوظ من صفحته.",
        "Buradan (ya da sitenin başka bir kopyasından) bir dışa aktarım: her değer formların denetlediği gibi denetlenir ve bir şey kaydedilmeden önce neyin değişeceğini görürsünüz. İçinde olmayan bölümler olduğu gibi kalır; kaydedilen her bölüm kendi sayfasından geri alınabilir.",
      ),
    ),
  ],
  form: async (c) => ({
    fields: [
      field.file("file", c.w("The export's file", "ملف التصدير", "Dışa aktarma dosyası"), { accept: [".json"], max: 1 }),
      field.long("text", c.w("Or the export pasted", "أو الصق محتوى الملف", "Ya da yapıştırılmış dışa aktarma"), { hint: c.w('The whole file, from { "format": "yallapp-seo-settings" … to the end.', "الملف كاملًا من { \"format\": \"yallapp-seo-settings\" … إلى النهاية.", 'Dosyanın tamamı, { "format": "yallapp-seo-settings" … ile başlayıp sonuna kadar.') }),
      field.switch("seen", c.w("I checked what it changes", "راجعت ما سيغيّره", "Neleri değiştireceğini inceledim"), { hint: c.w("Press Check what it changes first, then switch this on and save.", "اضغط «مراجعة التغييرات» أولًا، ثم فعّل هذا واحفظ.", "Önce Neyi değiştirdiğini denetle'ye basın, sonra bunu açıp kaydedin.") }),
      field.switch("confirm", c.w("Save it even if it hides pages", "حفظه حتى لو أخفى صفحات", "Sayfaları gizlese bile kaydet"), { hint: c.w("Needed when the import keeps every crawler out of the site or hides main pages from search engines.", "مطلوب عندما يمنع الاستيراد كل برامج الزحف عن الموقع أو يخفي صفحات أساسية عن محركات البحث.", "İçe aktarma her tarayıcıyı siteden uzak tutuyorsa ya da ana sayfaları arama motorlarından gizliyorsa gerekir.") }),
    ],
    values: { text: "", seen: "", confirm: "" },
  }),
  tools: (c) => [{ id: "check", label: c.w("Check what it changes", "مراجعة التغييرات", "Neyi değiştirdiğini denetle"), tone: "primary", withForm: true }],
  save: { action: saveImport },
  acts: {
    check: {
      action: checkImport,
      shows: (c, state) => {
        const changes = (state as Previewed | undefined)?.preview?.changes ?? [];
        if (!changes.length) return [note(c.w("The export matches the settings now: nothing would change.", "الملف مطابق للإعدادات الحالية: لن يتغير شيء.", "Dışa aktarma şu anki ayarlarla aynı: hiçbir şey değişmez."))];
        return [
          {
            title: c.w(`${changes.length} setting${changes.length === 1 ? "" : "s"} would change`, `الإعدادات التي ستتغير: ${changes.length}`, `${changes.length} ayar değişecek`),
            table: {
              columns: [{ label: c.w("Setting", "الإعداد", "Ayar") }, { label: c.w("Now", "الآن", "Şimdi") }, { label: c.w("After the import", "بعد الاستيراد", "İçe aktarmadan sonra") }],
              rows: changes.map((x) => ({ cells: [ltr(c, `${x.section}.${x.key}`), x.before || "-", x.after || "-"] })),
            },
          },
        ];
      },
    },
  },
  files: {
    settings: async (c) => {
      if (!c.may("seo.manage")) return null;
      const file = await seoSettingsFile(c.store, c.now);
      return { name: file.name, type: "application/json", content: Buffer.from(file.text, "utf8") };
    },
  },
};

export const seoSettingsArea: AdminArea = {
  collections: [settings, titles, social, schema, verification, robots, sitemap, indexing, indexnow, automation, transfer],
  says: [
    ["That file is too large to be an export of these settings.", "هذا الملف أكبر من أن يكون تصديرًا لهذه الإعدادات.", "Bu dosya, bu ayarların bir dışa aktarımı olamayacak kadar büyük."],
    ["Choose the file Export gave, or paste it.", "اختر الملف الذي صدّرته أو الصق محتواه.", "Dışa aktarmanın verdiği dosyayı seçin ya da yapıştırın."],
    ["Check what it changes first, then switch this on.", "راجع التغييرات أولًا ثم فعّل هذا.", "Önce neyi değiştirdiğini denetleyin, sonra bunu açın."],
    ["Imported: 1 setting changed.", "تم الاستيراد: تغيّر إعداد واحد.", "İçe aktarıldı: 1 ayar değişti."],
    ["Imported: {} settings changed.", "تم الاستيراد: تغيّر {} من الإعدادات.", "İçe aktarıldı: {} ayar değişti."],
    ["Search Console isn't set up on the server.", "Search Console غير مُعدّ على الخادم.", "Search Console sunucuda kurulmadı."],
    ["Nothing to change: the settings are the same.", "لا يوجد ما يتغير: الإعدادات كما هي.", "Değişecek bir şey yok: ayarlar aynı."],
  ],
  pages: {
    "seo/settings": "seo-settings",
    "seo/settings/titles": "seo-titles",
    "seo/settings/social": "seo-social",
    "seo/settings/schema": "seo-schema",
    "seo/settings/verification": "seo-verification",
    "seo/settings/robots": "seo-robots",
    "seo/settings/sitemap": "seo-sitemap",
    "seo/settings/indexing": "seo-indexing",
    "seo/settings/indexnow": "seo-indexnow",
    "seo/settings/automation": "seo-automation",
    "seo/settings/transfer": "seo-transfer",
  },
};
