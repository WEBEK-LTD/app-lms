import { addReviewAction, deleteReviewAction, hideReviewAction, moveReviewAction, saveReviewsSettingAction } from "@/app/actions/admin-reviews";
import { GET as openPhoto } from "@/app/api/reviews/photo/[name]/route";
import { messagesFor } from "@/i18n";
import { formatMessage, formatNumber } from "@/i18n/format";
import { REVIEW_SOURCE_BRANDS, REVIEW_SOURCES, type ReviewSource } from "../../../brands";
import { day, fact, field, joined, saves, section, wordsOnly } from "../../../owner/content/build";
import { PLANS } from "../../../plans";
import { reviewsSetting, reviewsView, shownReviews } from "../../../reviews/reviews";
import { REVIEW_TEXT_MAX, type SiteReview } from "../../../reviews/types";
import { getPlans } from "../../../settings/platform";
import { choices, on, status, word } from "../build";
import { asStaff } from "../run";
import type { AdminCollection, AdminContent, Says } from "../types";
import { fileFrom, given, LANGUAGES } from "./market-kit";

/** 326 Admin › Reviews: real customers' reviews on the home page, in the team's order. */

const sourceName = (c: AdminContent, s: ReviewSource) => (s === "direct" ? c.w("Given directly", "قُدّم لنا مباشرة", "Doğrudan verildi") : REVIEW_SOURCE_BRANDS[s].name);
const stars = (n: number) => `${"★".repeat(n)}${"☆".repeat(5 - n)}`;
const photoOf = (c: AdminContent, r: SiteReview, shown: boolean) => (r.photo && shown ? c.link(`/api/reviews/photo/${r.photo}`) : null);

export const reviews: AdminCollection = {
  id: "reviews",
  icon: "star",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  modern: true,
  label: (c) => c.w("Reviews", "آراء العملاء", "Yorumlar"),
  addLabel: (c) => c.w("Add a review", "إضافة رأي", "Yorum ekle"),
  empty: (c) => c.w("None yet.", "لا توجد آراء بعد.", "Henüz yok."),
  head: async (c) => {
    const [all, setting] = await Promise.all([c.store.listSiteReviews(), reviewsSetting(c.store, { fresh: true })]);
    return [
      {
        title: null,
        text: c.w(
          "Reviews from real customers, on the home page in every language, in the order below. Add only reviews a customer really gave and agreed to show, with their name as they agreed. With no review shown, the home page has no reviews section at all.",
          "آراء عملاء حقيقيين تظهر في الصفحة الرئيسية بكل اللغات وبالترتيب أدناه. أضف فقط ما كتبه عميل فعلًا ووافق على عرضه، وباسمه كما وافق. بدون آراء معروضة لا يظهر قسم الآراء في الصفحة الرئيسية.",
          "Gerçek müşterilerin yorumları, ana sayfada her dilde, aşağıdaki sırayla. Yalnızca müşterinin gerçekten verdiği ve gösterilmesini kabul ettiği yorumları, kabul ettiği adla ekleyin. Gösterilen yorum yoksa ana sayfada yorum bölümü hiç olmaz.",
        ),
        facts: [
          fact(c.w("Reviews", "الآراء", "Yorumlar"), all.length),
          fact(c.w("Shown", "المعروضة", "Gösterilen"), shownReviews(all).length),
          fact(c.w("Sample cards", "بطاقات نموذجية", "Örnek kartlar"), setting.samples ? c.w("On until a real review is shown", "تعمل حتى يُعرض رأي حقيقي", "Gerçek yorum gösterilene kadar açık") : c.w("Off", "متوقفة", "Kapalı")),
          { label: c.w("Preview of the home page's section", "معاينة القسم في الصفحة الرئيسية", "Ana sayfa bölümünün önizlemesi"), value: c.w("Open", "فتح", "Aç"), to: { collection: "reviews-preview" } },
        ],
      },
    ];
  },
  tools: async (c) => [
    {
      id: "samples",
      label: c.w("Sample cards", "بطاقات نموذجية", "Örnek kartlar"),
      fields: [
        field.switch("samples", c.w("Show sample cards until real reviews are added", "عرض بطاقات نموذجية حتى تُضاف آراء حقيقية", "Gerçek yorumlar eklenene kadar örnek kartları göster"), {
          hint: c.w("Each sample card says “Sample review” on it, names a role instead of a person, and has no rating, score, source badge or link; the section says they aren't real. As soon as one real review is shown, samples are never shown.", "كل بطاقة نموذجية مكتوب عليها أنها نموذج، وتذكر دورًا بدل اسم شخص، وليس بها تقييم أو مصدر أو رابط، ويوضح القسم أنها ليست حقيقية. بمجرد عرض رأي حقيقي واحد لا تظهر النماذج أبدًا.", "Her örnek kartta “Örnek yorum” yazar, kişi yerine bir rol adı vardır; puanı, kaynağı veya bağlantısı yoktur; bölüm bunların gerçek olmadığını söyler. Tek bir gerçek yorum gösterildiği anda örnekler asla gösterilmez."),
        }),
      ],
      values: { samples: on((await reviewsSetting(c.store, { fresh: true })).samples) },
    },
  ],
  list: async (c) => {
    const all = await c.store.listSiteReviews();
    const shown = new Set(shownReviews(all).map((r) => r.id));
    return all.map((r, i) => ({
      id: r.id,
      title: `${i + 1}. ${r.name}`,
      subtitle: r.text,
      image: photoOf(c, r, shown.has(r.id)),
      status: r.hidden ? status(c.w("Hidden", "مخفي", "Gizli")) : status(c.w("Shown", "ظاهر", "Görünüyor"), "success"),
      meta: [stars(r.rating), joined(c, [r.role, r.city, r.appName]) || c.w("No role or city", "بدون دور أو مدينة", "Rol veya şehir yok"), sourceName(c, r.source), day(c, r.reviewedAt)],
    }));
  },
  detail: async (c, id) => {
    const r = await c.store.getSiteReview(id);
    if (!r) return null;
    const plans = await getPlans(c.store);
    const shown = shownReviews([r]).length > 0;
    return {
      title: r.name,
      subtitle: stars(r.rating),
      images: [photoOf(c, r, shown)],
      status: r.hidden ? status(c.w("Hidden", "مخفي", "Gizli")) : status(c.w("Shown", "ظاهر", "Görünüyor"), "success"),
      link: r.sourceUrl,
      canEdit: false,
      deleteText: c.w(`Delete ${r.name}'s review and its photo?`, `حذف رأي ${r.name} وصورته؟`, `${r.name} yorumu ve fotoğrafı silinsin mi?`),
      actions: [r.hidden ? { id: "show", label: c.w("Show", "إظهار", "Göster"), tone: "primary" } : { id: "hide", label: c.w("Hide", "إخفاء", "Gizle") }],
      sections: [
        { title: word(c, LANGUAGES, r.lang), text: r.text },
        ...Object.entries(r.translations).map(([lang, text]) => ({ title: c.w(`Translation: ${word(c, LANGUAGES, lang)}`, `الترجمة: ${word(c, LANGUAGES, lang)}`, `Çeviri: ${word(c, LANGUAGES, lang)}`), text })),
        {
          title: null,
          facts: [
            fact(c.w("Role or business", "الدور أو النشاط", "Rol veya işletme"), r.role),
            fact(c.w("City", "المدينة", "Şehir"), r.city),
            fact(c.w("The app", "التطبيق", "Uygulama"), r.appName),
            fact(c.w("Plan", "الباقة", "Plan"), r.plan ? (plans[r.plan]?.name ?? r.plan) : null),
            fact(c.w("Where it was written", "أين كُتب", "Nerede yazıldı"), sourceName(c, r.source)),
            fact(c.w("The original review", "الرأي الأصلي", "Özgün yorum"), r.sourceUrl, "link"),
            fact(c.w("The day they gave it", "يوم كتابته", "Verildiği gün"), day(c, r.reviewedAt)),
            fact(c.w("Added by", "أضافه", "Ekleyen"), r.createdBy),
            // A hidden review's photo opens only for the team.
            r.photo && !shown ? { label: c.w("Photo", "الصورة", "Fotoğraf"), value: c.w("Open", "فتح", "Aç"), file: "photo" } : null,
            r.clientId ? { label: c.w("Client", "العميل", "Müşteri"), value: c.w("Open", "فتح", "Aç"), to: { collection: "clients", item: r.clientId } } : null,
          ],
        },
      ],
    };
  },
  form: async (c, id) => {
    if (id) return null;
    const plans = await getPlans(c.store);
    const today = c.now.toISOString().slice(0, 10);
    return {
      fields: [
        field.text("name", c.w("Customer's name, as they agreed to be shown", "اسم العميل كما وافق على ظهوره", "Müşterinin adı, gösterilmesini kabul ettiği gibi"), { required: true, max: 80 }),
        field.text("role", c.w("Role or business (optional)", "الدور أو النشاط (اختياري)", "Rol veya işletme (isteğe bağlı)"), { max: 80 }),
        field.text("city", c.w("City (optional)", "المدينة (اختياري)", "Şehir (isteğe bağlı)"), { max: 60 }),
        field.text("appName", c.w("The app (optional)", "التطبيق (اختياري)", "Uygulama (isteğe bağlı)"), { max: 80, hint: c.w("Shown with the name, as the customer agreed.", "يظهر مع الاسم كما وافق العميل.", "Müşterinin kabul ettiği gibi adla birlikte gösterilir.") }),
        field.select("plan", c.w("Plan (optional, not shown)", "الباقة (اختيارية ولا تظهر)", "Plan (isteğe bağlı, gösterilmez)"), [{ value: "", label: c.w("None", "بدون", "Yok") }, ...PLANS.filter((p) => plans[p]).map((p) => ({ value: p, label: plans[p].name }))]),
        field.find("client", c.w("Their client account (optional, not shown)", "حساب العميل (اختياري ولا يظهر)", "Müşteri hesabı (isteğe bağlı, gösterilmez)"), { collection: "clients" }),
        field.select("rating", c.w("Stars", "النجوم", "Yıldız"), [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: c.w(`${n} of 5`, `${n} من 5`, `5 üzerinden ${n}`) }))),
        field.date("reviewedOn", c.w("The day they gave it", "يوم كتابته", "Verildiği gün"), { required: true }),
        field.select("lang", c.w("Written in", "كُتب بـ", "Yazıldığı dil"), choices(c, LANGUAGES)),
        field.select("source", c.w("Where it was written", "أين كُتب", "Nerede yazıldı"), REVIEW_SOURCES.map((s) => ({ value: s, label: s === "direct" ? c.w("Given to us directly (no badge)", "قُدّم لنا مباشرة (بدون شارة)", "Doğrudan bize verildi (rozetsiz)") : REVIEW_SOURCE_BRANDS[s].name }))),
        field.url("sourceUrl", c.w("Link to the original review (optional)", "رابط الرأي الأصلي (اختياري)", "Özgün yorumun bağlantısı (isteğe bağlı)"), { max: 500, when: { field: "source", is: REVIEW_SOURCES.filter((s) => s !== "direct") }, hint: c.w("https:// or http:// only. The card's badge opens it in a new tab.", "يبدأ بـ https:// أو http:// فقط. تفتحه شارة البطاقة في نافذة جديدة.", "Yalnızca https:// veya http://. Karttaki rozet yeni sekmede açar.") }),
        field.pictures("photo", c.w("Photo (optional)", "الصورة (اختيارية)", "Fotoğraf (isteğe bağlı)"), 1, { hint: c.w("Only with the customer's agreement. Without one, the card shows their initial.", "بموافقة العميل فقط. بدونها تعرض البطاقة أول حرف من اسمه.", "Yalnızca müşterinin izniyle. Yoksa kartta adının ilk harfi görünür.") }),
        field.long("text", c.w("The review, as the customer wrote it", "الرأي كما كتبه العميل", "Müşterinin yazdığı gibi yorum"), { required: true, max: REVIEW_TEXT_MAX }),
        ...section(c.w("Translations (optional)", "الترجمات (اختيارية)", "Çeviriler (isteğe bağlı)"), [
          field.long("text_en", word(c, LANGUAGES, "en"), { max: REVIEW_TEXT_MAX, hint: c.w("Each language page shows its translation; without one, it shows the customer's own words. The language it was written in is skipped.", "تعرض صفحة كل لغة ترجمتها، وبدونها تعرض كلمات العميل نفسها. تُتجاهل اللغة التي كُتب بها.", "Her dil sayfası kendi çevirisini gösterir; yoksa müşterinin kendi sözlerini. Yazıldığı dil atlanır.") }),
          field.long("text_ar", word(c, LANGUAGES, "ar"), { max: REVIEW_TEXT_MAX }),
          field.long("text_tr", word(c, LANGUAGES, "tr"), { max: REVIEW_TEXT_MAX }),
        ]),
        ...section(c.w("Agreement", "الموافقة", "Onay"), [field.switch("consent", c.w("This is a real review and the customer agreed to it being shown.", "هذا رأي حقيقي ووافق العميل على عرضه.", "Bu gerçek bir yorum ve müşteri gösterilmesini kabul etti."), { required: true })]),
      ],
      values: { rating: "5", lang: "en", source: "direct", reviewedOn: today },
    };
  },
  save: {
    action: saves(addReviewAction),
    data: (_c, sent, _id, form) => {
      const photo = sent.pictures.photo?.added[0];
      if (photo) form.set("photo", photo);
      // Hidden on the form for a review given directly, which has no address.
      if (sent.values.source === "direct") form.set("sourceUrl", "");
    },
  },
  remove: { action: deleteReviewAction },
  move: { action: moveReviewAction, data: (_c, _id, step, form) => form.set("direction", step) },
  acts: {
    hide: { action: hideReviewAction, data: given("id", { hidden: "true" }) },
    show: { action: hideReviewAction, data: given("id", { hidden: "false" }) },
    samples: { action: saves(saveReviewsSettingAction) },
  },
  files: {
    photo: async (c, id) => {
      const photo = (await c.store.getSiteReview(id))?.photo;
      return photo ? asStaff(c.staff, async () => fileFrom(await openPhoto(new Request(c.link(`/api/reviews/photo/${photo}`)), { params: Promise.resolve({ name: photo }) }), photo)) : null;
    },
  },
};

/** The home page's reviews section as visitors see it now, in the person's language; the labelled samples when there is nothing to show. */
export const reviewsPreview: AdminCollection = {
  id: "reviews-preview",
  icon: "visibility",
  group: "content",
  permission: "view",
  listed: false,
  page: true,
  modern: true,
  label: (c) => c.w("Preview of the home page's section", "معاينة القسم في الصفحة الرئيسية", "Ana sayfa bölümünün önizlemesi"),
  detail: async (c) => {
    const [all, setting] = await Promise.all([c.store.listSiteReviews(), reviewsSetting(c.store, { fresh: true })]);
    const live = reviewsView(all, setting, c.lang);
    const view = (live ?? reviewsView(all, { samples: true }, c.lang))!;
    const words = messagesFor(c.lang).reviews;
    const score = (n: number) => formatNumber(c.lang, n, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return {
      title: wordsOnly(words.title),
      sections: [
        live?.kind === "real"
          ? { title: null, text: c.w("The shown reviews, as the home page has them.", "الآراء المعروضة كما هي في الصفحة الرئيسية.", "Ana sayfadaki haliyle gösterilen yorumlar."), facts: [fact(c.w("Average", "المتوسط", "Ortalama"), `${formatMessage(c.lang, words.average, { average: score(view.kind === "real" ? view.average : 0) })}`)] }
          : live
            ? { title: null, tone: "warn" as const, text: c.w("No real review is shown yet, so the home page shows these labelled sample cards. They disappear as soon as you add a real review.", "لا يوجد رأي حقيقي معروض بعد، لذلك تعرض الصفحة الرئيسية هذه البطاقات النموذجية الموضح أنها نماذج. تختفي بمجرد إضافة رأي حقيقي.", "Henüz gerçek yorum gösterilmiyor, bu yüzden ana sayfada bu etiketli örnek kartlar var. Gerçek bir yorum eklediğiniz anda kaybolurlar.") }
            : { title: null, tone: "neutral" as const, text: c.w("Sample, not shown on the site. No real review is shown and the sample cards are off, so the home page has no reviews section.", "نموذج لا يظهر في الموقع. لا يوجد رأي حقيقي معروض والبطاقات النموذجية متوقفة، لذلك ليس في الصفحة الرئيسية قسم للآراء.", "Örnek, sitede gösterilmiyor. Gerçek yorum yok ve örnek kartlar kapalı, bu yüzden ana sayfada yorum bölümü yok.") },
        ...view.reviews.map((r) => ({
          title: r.sample ? `${r.name} · ${words.sampleLabel}` : `${r.name} · ${stars(r.rating)}`,
          text: r.text,
          images: [r.photoUrl ? c.link(r.photoUrl) : null],
          facts: [fact(c.w("Who", "من", "Kim"), r.byline), fact(c.w("The app", "التطبيق", "Uygulama"), r.about), r.source === "direct" ? null : r.sourceUrl ? fact(sourceName(c, r.source), r.sourceUrl, "link") : fact(c.w("Written on", "كُتب على", "Yazıldığı yer"), sourceName(c, r.source))],
        })),
      ],
    };
  },
};

export const reviewSays: readonly Says[] = [
  ["Enter the customer's name as they agreed to be shown.", "أدخل اسم العميل كما وافق على ظهوره.", "Müşterinin gösterilmesini kabul ettiği adı girin."],
  ["Choose a plan from the list.", "اختر باقة من القائمة.", "Listeden bir plan seçin."],
  ["Choose 1 to 5 stars.", "اختر من نجمة إلى 5 نجوم.", "1 ile 5 yıldız arası seçin."],
  ["Choose the language it was written in.", "اختر اللغة التي كُتب بها.", "Yazıldığı dili seçin."],
  ["Enter the review as the customer wrote it.", "أدخل الرأي كما كتبه العميل.", "Yorumu müşterinin yazdığı gibi girin."],
  ["Up to {} characters.", "بحد أقصى {} حرف.", "En fazla {} karakter."],
  ["Choose where the review was written.", "اختر أين كُتب الرأي.", "Yorumun nerede yazıldığını seçin."],
  ["An address starting with https:// or http://, up to 500 characters.", "عنوان يبدأ بـ https:// أو http:// وبحد أقصى 500 حرف.", "https:// veya http:// ile başlayan, en fazla 500 karakterlik bir adres."],
  ["A review given to us directly has no address. Choose where it was written, or leave the address empty.", "الرأي المقدم لنا مباشرة ليس له عنوان. اختر أين كُتب أو اترك العنوان فارغًا.", "Doğrudan bize verilen yorumun adresi olmaz. Nerede yazıldığını seçin veya adresi boş bırakın."],
  ["Enter the day the customer gave the review.", "أدخل اليوم الذي كتب فيه العميل رأيه.", "Müşterinin yorumu verdiği günü girin."],
  ["The day can't be in the future.", "لا يمكن أن يكون اليوم في المستقبل.", "Gün gelecekte olamaz."],
  ["Tick the box: only real reviews the customer agreed to show can be added.", "فعّل الموافقة: لا يُضاف إلا رأي حقيقي وافق العميل على عرضه.", "Kutuyu işaretleyin: yalnızca müşterinin gösterilmesini kabul ettiği gerçek yorumlar eklenebilir."],
  ["No client has this email or ID. Leave it empty to add the review without one.", "لا يوجد عميل بهذا البريد أو المعرّف. اتركه فارغًا لإضافة الرأي بدونه.", "Bu e-posta veya kimlikte müşteri yok. Yorumu onsuz eklemek için boş bırakın."],
  ["The photo is over 5 MB. Make it smaller.", "الصورة أكبر من 5 ميجابايت. صغّرها.", "Fotoğraf 5 MB'den büyük. Küçültün."],
  ["Use a PNG, JPEG or WebP photo.", "استخدم صورة PNG أو JPEG أو WebP.", "PNG, JPEG veya WebP fotoğraf kullanın."],
  ["Added {}'s review. It shows on the home page now.", "أُضيف رأي {} ويظهر في الصفحة الرئيسية الآن.", "{} yorumu eklendi. Artık ana sayfada görünüyor."],
  ["Saved. Until a real review is shown, the home page shows the labelled sample cards.", "تم الحفظ. تعرض الصفحة الرئيسية البطاقات النموذجية حتى يُعرض رأي حقيقي.", "Kaydedildi. Gerçek bir yorum gösterilene kadar ana sayfada etiketli örnek kartlar görünür."],
  ["Saved. Until a real review is shown, the home page has no reviews section.", "تم الحفظ. لن يظهر قسم الآراء في الصفحة الرئيسية حتى يُعرض رأي حقيقي.", "Kaydedildi. Gerçek bir yorum gösterilene kadar ana sayfada yorum bölümü olmaz."],
];
