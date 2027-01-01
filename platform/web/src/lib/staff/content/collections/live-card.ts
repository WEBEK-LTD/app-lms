import { addLiveEntryAction, deleteLiveEntryAction, hideLiveEntryAction, saveLiveSettingAction } from "@/app/actions/admin-live";
import { countryName, countryOptions } from "../../../account/country";
import { collectLiveEvents, liveItems } from "../../../live-activity/feed";
import { maskedName } from "../../../live-activity/names";
import { liveSetting } from "../../../live-activity/settings";
import { LIVE_FEED_DAYS, LIVE_KINDS, LIVE_LIMITS, LIVE_PAGES, LIVE_SHOW_SECONDS, type LiveActivityEntry } from "../../../live-activity/types";
import { day, fact, field, joined, saves } from "../../../owner/content/build";
import { PLANS } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { choices, many, on, status, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { given } from "./market-kit";

/** 326 Admin › Live activity: the small card on the website's marketing pages, its settings and the customers added by hand. */

const DAY = 86_400_000;
const KINDS: Words = {
  subscription: ["Subscriptions (paid with consent, and manual entries)", "الاشتراكات (المدفوعة بموافقة أصحابها والمضافة يدويًا)", "Abonelikler (izinle ödenen ve elle eklenenler)"],
  demo: ["Someone trying a demo (city or country only)", "شخص يجرّب تطبيقًا تجريبيًا (المدينة أو البلد فقط)", "Bir demo deneyen biri (yalnızca şehir veya ülke)"],
  published: ["An app going live on a store (kind and store only)", "تطبيق نُشر في متجر (النوع والمتجر فقط)", "Mağazada yayına giren bir uygulama (yalnızca tür ve mağaza)"],
  account: ["A new account (country only)", "حساب جديد (البلد فقط)", "Yeni bir hesap (yalnızca ülke)"],
  fact: ["Facts from the code, only when there is nothing else", "معلومات ثابتة، فقط عندما لا يوجد غيرها", "Başka bir şey yokken, koddan bilgiler"],
};
const WHERE: Words = { all: ["All marketing pages", "كل الصفحات التسويقية", "Tüm tanıtım sayfaları"], home_pricing: ["Only the home and pricing pages", "الصفحة الرئيسية وصفحة الأسعار فقط", "Yalnızca ana sayfa ve fiyatlar"] };

const shownAs = (e: LiveActivityEntry) => maskedName(e.firstName, e.lastInitial) ?? e.firstName;
const isOld = (c: AdminContent, e: LiveActivityEntry) => e.agreedAt.getTime() < c.now.getTime() - LIVE_FEED_DAYS * DAY;
const stateOf = (c: AdminContent, e: LiveActivityEntry) =>
  e.hidden ? status(c.w("Hidden", "مخفي", "Gizli")) : isOld(c, e) ? status(c.w(`Older than ${LIVE_FEED_DAYS} days`, `أقدم من ${LIVE_FEED_DAYS} يومًا`, `${LIVE_FEED_DAYS} günden eski`)) : status(c.w("Shown", "ظاهر", "Görünüyor"), "success");
const placeOf = (c: AdminContent, e: LiveActivityEntry) => [e.city, e.country ? countryName(e.country, c.lang) : null].filter(Boolean).join(", ");

export const liveActivity: AdminCollection = {
  id: "live-activity",
  icon: "bolt",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  modern: true,
  label: (c) => c.w("Live activity", "النشاط المباشر", "Canlı etkinlik"),
  addLabel: (c) => c.w("Add a customer", "إضافة عميل", "Müşteri ekle"),
  empty: (c) => c.w("No customers added by hand yet.", "لم يُضف عملاء يدويًا بعد.", "Henüz elle eklenen müşteri yok."),
  head: async (c) => {
    const setting = await liveSetting(c.store, { fresh: true });
    const [events, payments] = await Promise.all([collectLiveEvents(c.store, setting, c.now), c.store.listPaidPlanPaymentsSince(new Date(c.now.getTime() - LIVE_FEED_DAYS * DAY))]);
    const items = liveItems(events, c.lang);
    const allowed = new Set(payments.filter((p) => p.showOnSite === true).map((p) => p.clientId)).size;
    return [
      {
        title: null,
        text: c.w(
          `A small card in the bottom corner of the website's marketing pages (bottom left in English and Turkish, bottom right in Arabic) shows what really happened lately, one card at a time for ${LIVE_SHOW_SECONDS} seconds: plans paid by clients who ticked “Show my first name and plan on Yallapp's website”, the customers you add below, demos being tried (a city or country, never a name), apps going live on a store (the kind and the store only) and new accounts (the country only). With none of these, it states a count from the code. Never add anyone who didn't agree, and nothing that didn't happen.`,
          `بطاقة صغيرة في أسفل صفحات الموقع التسويقية (يسارًا بالإنجليزية والتركية ويمينًا بالعربية) تعرض ما حدث فعلًا مؤخرًا، بطاقة واحدة في كل مرة لمدة ${LIVE_SHOW_SECONDS} ثوانٍ: باقات دفعها عملاء وافقوا على إظهار اسمهم الأول وباقتهم في موقع Yallapp، والعملاء الذين تضيفهم أدناه، وتجربة التطبيقات التجريبية (المدينة أو البلد بدون اسم)، وتطبيقات نُشرت في متجر (النوع والمتجر فقط)، وحسابات جديدة (البلد فقط). وبدون شيء من ذلك تعرض رقمًا ثابتًا. لا تضف أبدًا من لم يوافق، ولا شيئًا لم يحدث.`,
          `Sitenin tanıtım sayfalarının alt köşesindeki küçük bir kart (İngilizce ve Türkçede sol altta, Arapçada sağ altta) son zamanlarda gerçekten olanları ${LIVE_SHOW_SECONDS} saniyeliğine tek tek gösterir: “Adımı ve planımı Yallapp'in sitesinde göster”i işaretleyen müşterilerin ödediği planlar, aşağıda eklediğiniz müşteriler, denenen demolar (şehir veya ülke, asla ad değil), mağazada yayına giren uygulamalar (yalnızca tür ve mağaza) ve yeni hesaplar (yalnızca ülke). Bunların hiçbiri yoksa koddan bir sayı söyler. Kabul etmeyen birini veya olmayan bir şeyi asla eklemeyin.`,
        ),
      },
      {
        title: c.w("What the card shows now", "ما تعرضه البطاقة الآن", "Kartın şimdi gösterdiği"),
        text: [
          setting.on ? c.w("On.", "تعمل.", "Açık.") : c.w("Off: visitors see nothing.", "متوقفة: لا يرى الزوار شيئًا.", "Kapalı: ziyaretçiler bir şey görmez."),
          c.w(`${allowed} ${allowed === 1 ? "client" : "clients"} who paid in the last ${LIVE_FEED_DAYS} days allowed their first name and plan on the website. The website reads this at most once a minute.`, `عدد العملاء الذين دفعوا في آخر ${LIVE_FEED_DAYS} يومًا وسمحوا بإظهار اسمهم الأول وباقتهم: ${allowed}. يقرأ الموقع هذا مرة كل دقيقة على الأكثر.`, `Son ${LIVE_FEED_DAYS} günde ödeyip adının ve planının sitede görünmesine izin veren müşteri: ${allowed}. Site bunu en fazla dakikada bir okur.`),
          items.length ? null : c.w("No cards: the card stays hidden.", "لا توجد بطاقات: تبقى مخفية.", "Kart yok: gizli kalır."),
        ]
          .filter(Boolean)
          .join(" "),
        lines: items.map((item) => ({ title: item.text.map((part) => part.text).join(""), detail: joined(c, [item.detail, item.at ? day(c, item.at) : null]) })),
      },
    ];
  },
  tools: async (c) => {
    const setting = await liveSetting(c.store, { fresh: true });
    const seconds = c.w("seconds", "ثانية", "saniye");
    const limits = (name: keyof typeof LIVE_LIMITS) => c.w(`From ${LIVE_LIMITS[name].min} to ${LIVE_LIMITS[name].max}.`, `من ${LIVE_LIMITS[name].min} إلى ${LIVE_LIMITS[name].max}.`, `${LIVE_LIMITS[name].min} ile ${LIVE_LIMITS[name].max} arası.`);
    return [
      {
        id: "settings",
        label: c.w("Settings", "الإعدادات", "Ayarlar"),
        fields: [
          field.switch("on", c.w("Show the live activity card on the website", "عرض بطاقة النشاط المباشر في الموقع", "Canlı etkinlik kartını sitede göster")),
          field.many("kinds", c.w("Kinds of card", "أنواع البطاقات", "Kart türleri"), choices(c, KINDS, LIVE_KINDS)),
          field.select("pages", c.w("Pages", "الصفحات", "Sayfalar"), choices(c, WHERE, LIVE_PAGES)),
          field.whole("firstDelaySeconds", c.w("First card after", "أول بطاقة بعد", "İlk kart"), { unit: seconds, hint: limits("firstDelaySeconds") }),
          field.whole("gapSeconds", c.w("Pause between cards", "المدة بين البطاقات", "Kartlar arası"), { unit: seconds, hint: limits("gapSeconds") }),
          field.whole("maxPerVisit", c.w("Cards per visit", "عدد البطاقات في الزيارة", "Ziyaret başına kart"), { hint: limits("maxPerVisit") }),
        ],
        values: { on: on(setting.on), kinds: many(setting.kinds), pages: setting.pages, firstDelaySeconds: String(setting.firstDelaySeconds), gapSeconds: String(setting.gapSeconds), maxPerVisit: String(setting.maxPerVisit) },
      },
    ];
  },
  list: async (c) => {
    const [entries, plans] = await Promise.all([c.store.listLiveActivityEntries(), getPlans(c.store)]);
    return entries.map((e) => ({
      id: e.id,
      title: shownAs(e),
      subtitle: joined(c, [plans[e.plan]?.name ?? e.plan, placeOf(c, e)]),
      status: stateOf(c, e),
      meta: [c.w("Manual", "مضاف يدويًا", "Elle eklendi"), c.w(`Agreed ${day(c, e.agreedAt)}`, `وافق في ${day(c, e.agreedAt)}`, `Kabul: ${day(c, e.agreedAt)}`), e.createdBy],
    }));
  },
  detail: async (c, id) => {
    const [e, plans] = await Promise.all([c.store.getLiveActivityEntry(id), getPlans(c.store)]);
    if (!e) return null;
    return {
      title: shownAs(e),
      subtitle: plans[e.plan]?.name ?? e.plan,
      status: stateOf(c, e),
      canEdit: false,
      deleteText: c.w(`Delete ${shownAs(e)} from the website's live activity?`, `حذف ${shownAs(e)} من النشاط المباشر في الموقع؟`, `${shownAs(e)} sitenin canlı etkinliğinden silinsin mi?`),
      actions: [e.hidden ? { id: "show", label: c.w("Show", "إظهار", "Göster"), tone: "primary" } : { id: "hide", label: c.w("Hide", "إخفاء", "Gizle") }],
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Shown as", "يظهر باسم", "Gösterilen ad"), shownAs(e)),
            fact(c.w("Plan", "الباقة", "Plan"), plans[e.plan]?.name ?? e.plan),
            fact(c.w("Place", "المكان", "Yer"), placeOf(c, e) || "—"),
            fact(c.w("Agreed", "تاريخ الموافقة", "Kabul tarihi"), day(c, e.agreedAt)),
            fact(c.w("Added by", "أضافه", "Ekleyen"), e.createdBy),
            e.clientId ? { label: c.w("Client", "العميل", "Müşteri"), value: c.w("Open", "فتح", "Aç"), to: { collection: "clients", item: e.clientId } } : null,
          ],
        },
      ],
    };
  },
  form: async (c, id) => {
    if (id) return null;
    const plans = await getPlans(c.store);
    return {
      fields: [
        field.info("about", c.w(`A real customer who signed up offline, after a meeting for example, and pays later. They show like any subscription: their first name and the initial of their last name, the plan, the city or country if you give one, and how long ago. Entries older than ${LIVE_FEED_DAYS} days stop showing.`, `عميل حقيقي اشترك خارج الموقع، بعد اجتماع مثلًا، وسيدفع لاحقًا. يظهر مثل أي اشتراك: الاسم الأول وأول حرف من اسم العائلة والباقة والمدينة أو البلد إن ذكرتهما ومنذ متى. يتوقف ظهور ما هو أقدم من ${LIVE_FEED_DAYS} يومًا.`, `Örneğin bir görüşmeden sonra site dışında kaydolan ve sonra ödeyecek gerçek bir müşteri. Her abonelik gibi görünür: adı ve soyadının baş harfi, planı, verirseniz şehri veya ülkesi ve ne kadar önce olduğu. ${LIVE_FEED_DAYS} günden eski kayıtlar görünmez.`)),
        field.text("firstName", c.w("First name", "الاسم الأول", "Ad"), { required: true, max: 40 }),
        field.text("lastName", c.w("Last name or initial", "اسم العائلة أو أول حرف منه", "Soyadı veya baş harfi"), { max: 40, hint: c.w("Only its initial is kept and shown: “Ahmed M.”", "يُحفظ ويظهر أول حرف منه فقط: \"أحمد م.\"", "Yalnızca baş harfi saklanır ve gösterilir: “Ahmet M.”") }),
        field.select("plan", c.w("Plan", "الباقة", "Plan"), [{ value: "", label: c.w("Choose…", "اختر…", "Seçin…") }, ...PLANS.filter((p) => plans[p]).map((p) => ({ value: p, label: plans[p].name }))], { required: true }),
        field.date("agreedOn", c.w("The day they subscribed or agreed", "يوم الاشتراك أو الموافقة", "Abone olduğu veya kabul ettiği gün"), { required: true }),
        field.text("city", c.w("City (optional)", "المدينة (اختياري)", "Şehir (isteğe bağlı)"), { max: 60 }),
        field.select("country", c.w("Country (optional)", "البلد (اختياري)", "Ülke (isteğe bağlı)"), [{ value: "", label: c.w("None", "بدون", "Yok") }, ...countryOptions(c.lang).map((x) => ({ value: x.code, label: x.name }))]),
        field.find("client", c.w("Their client account (optional)", "حساب العميل (اختياري)", "Müşteri hesabı (isteğe bağlı)"), { collection: "clients" }, { hint: c.w("To link the entry to it.", "لربط السجل به.", "Kaydı ona bağlamak için.") }),
        field.switch("consent", c.w("This customer agreed to be shown on the website.", "وافق هذا العميل على ظهوره في الموقع.", "Bu müşteri sitede gösterilmeyi kabul etti."), { required: true }),
      ],
      values: { agreedOn: c.now.toISOString().slice(0, 10) },
    };
  },
  save: { action: saves(addLiveEntryAction) },
  remove: { action: deleteLiveEntryAction },
  acts: {
    settings: { action: saves(saveLiveSettingAction) },
    hide: { action: hideLiveEntryAction, data: given("id", { hidden: "true" }) },
    show: { action: hideLiveEntryAction, data: given("id", { hidden: "false" }) },
  },
};

export const liveSays: readonly Says[] = [
  ["First card after: a whole number from {} to {}.", "أول بطاقة بعد: رقم صحيح من {} إلى {}.", "İlk kart: {} ile {} arası bir tam sayı."],
  ["Pause between cards: a whole number from {} to {}.", "المدة بين البطاقات: رقم صحيح من {} إلى {}.", "Kartlar arası: {} ile {} arası bir tam sayı."],
  ["Cards per visit: a whole number from {} to {}.", "عدد البطاقات في الزيارة: رقم صحيح من {} إلى {}.", "Ziyaret başına kart: {} ile {} arası bir tam sayı."],
  ["Choose where the card shows.", "اختر أين تظهر البطاقة.", "Kartın nerede görüneceğini seçin."],
  ["Choose at least one kind of card, or switch the card off.", "اختر نوعًا واحدًا على الأقل أو أوقف البطاقة.", "En az bir kart türü seçin veya kartı kapatın."],
  ["Saved. Visitors see the new settings within a minute or two.", "تم الحفظ. يرى الزوار الإعدادات الجديدة خلال دقيقة أو دقيقتين.", "Kaydedildi. Ziyaretçiler yeni ayarları bir iki dakika içinde görür."],
  ["Saved. The card is off: visitors stop seeing it within a minute or two.", "تم الحفظ. البطاقة متوقفة ولن يراها الزوار خلال دقيقة أو دقيقتين.", "Kaydedildi. Kart kapalı: ziyaretçiler bir iki dakika içinde görmez olur."],
  ["Enter the first name: one word, letters only, up to 20.", "أدخل الاسم الأول: كلمة واحدة من حروف فقط وبحد أقصى 20 حرفًا.", "Adı girin: tek kelime, yalnızca harf, en fazla 20."],
  ["The last name or its initial starts with a letter.", "يبدأ اسم العائلة أو الحرف الأول منه بحرف.", "Soyadı veya baş harfi bir harfle başlar."],
  ["Choose the plan.", "اختر الباقة.", "Planı seçin."],
  ["A city's name, in letters.", "اسم مدينة بالحروف.", "Harflerle bir şehir adı."],
  ["Choose a country from the list.", "اختر بلدًا من القائمة.", "Listeden bir ülke seçin."],
  ["Enter the day they subscribed or agreed.", "أدخل يوم الاشتراك أو الموافقة.", "Abone olduğu veya kabul ettiği günü girin."],
  ["Tick the box: a customer is shown on the website only when they agreed to it.", "فعّل الموافقة: لا يظهر العميل في الموقع إلا بموافقته.", "Kutuyu işaretleyin: müşteri yalnızca kabul ettiğinde sitede gösterilir."],
  ["No client has this email or ID. Leave it empty to add the customer without one.", "لا يوجد عميل بهذا البريد أو المعرّف. اتركه فارغًا لإضافة العميل بدونه.", "Bu e-posta veya kimlikte müşteri yok. Onsuz eklemek için boş bırakın."],
  ["{} added. The card shows them within a minute or two.", "أُضيف {} ويظهر في البطاقة خلال دقيقة أو دقيقتين.", "{} eklendi. Kart bir iki dakika içinde gösterir."],
];
