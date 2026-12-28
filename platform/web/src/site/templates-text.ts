import type { Lang } from "@/i18n";

/**
 * 106.13 The words of the website's Studio Market pages (/templates and
 * /templates/<slug>) in English, Modern Standard Arabic and Turkish. The
 * market's parts (cards, prices, plans, the demo) take theirs from
 * site/templates-words.ts. What it says about buying, renewing and payouts
 * is what the dashboard, the designer terms and the privacy policy say
 * (Phase 106), nothing new.
 */

export interface TemplatesText {
  metaTitle: string;
  metaDescription: string;
  ogText: string;
  eyebrow: string;
  title: string;
  lead: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchButton: string;
  statsTemplates: string;
  statsDesigners: string;
  statsReviewed: string;
  kindsLabel: string;
  kindAll: string;
  priceLabel: string;
  priceAll: string;
  priceFree: string;
  pricePaid: string;
  sortShown: string;
  sortPopular: string;
  sortNewest: string;
  sortName: string;
  results: string;
  clear: string;
  byDesigner: string;
  noResults: string;
  noResultsText: string;
  emptyTitle: string;
  emptyText: string;
  featuredEyebrow: string;
  /** 299.11 Beside the featured template's designer, why it is there (catalog.ts `featuredTemplate`). */
  featuredHint: string;
  featuredOnMost: string;
  featuredNew: string;
  viewFeatured: string;
  flashEyebrow: string;
  flashTitle: string;
  flashHint: string;
  justIn: string;
  newWeek: string;
  newWeekHint: string;
  lastDays: string;
  popular: string;
  topDesigners: string;
  topDesignersHint: string;
  everyTemplate: string;
  seeAll: string;
  designersEyebrow: string;
  designersTitle: string;
  designersText: string;
  designersButton: string;
  ownersTitle: string;
  ownersText: string;
  ownersButton: string;
  /** /demo/studio's link to the market. */
  demoLink: string;
  // A template's page
  usedBy: string;
  newOnMarket: string;
  updatedOn: string;
  included: string;
  includedTitle: string;
  includedHint: string;
  screensWord: string;
  elementsWord: string;
  languagesLine: string;
  languageNames: Record<"en" | "ar" | "tr", string>;
  lightDarkValue: string;
  bothIncluded: string;
  rtl: string;
  rtlHint: string;
  kindsFit: string;
  about: string;
  designerEyebrow: string;
  seeDesigner: string;
  fromWord: string;
  fromLabel: string;
  planLabel: string;
  freePlanHint: string;
  /** 299.11 Under the price: the Yallapp plan that publishes an app with every page of it; a free template's and a paid one's. */
  publishFree: string;
  publishPaid: string;
  getFree: string;
  haveAccount: string;
  visitorNote: string;
  planPanel: string;
}

const EN: TemplatesText = {
  metaTitle: "Studio Market: ready app designs",
  metaDescription: "Whole app designs, made or reviewed by Yallapp's team. Try each one in the demo, then apply it to your Studio app. Yallapp's own designs are free.",
  ogText: "Whole app designs, made or reviewed by our team.",
  eyebrow: "Studio Market",
  title: "Ready designs for your whole app.",
  lead: "Whole app designs, made or reviewed by our team. Try one in the demo, then apply it to your Studio app. Yallapp's own designs are free.",
  searchLabel: "Search the templates",
  searchPlaceholder: "Template or kind of app",
  searchButton: "Search",
  statsTemplates: "{count, plural, one {{count} template} other {{count} templates}}",
  statsDesigners: "{count, plural, one {{count} designer} other {{count} designers}}",
  statsReviewed: "made or reviewed by our team",
  kindsLabel: "Kinds of app",
  kindAll: "All",
  priceLabel: "Price",
  priceAll: "All",
  priceFree: "Free",
  pricePaid: "Paid",
  sortShown: "Order: {sort}",
  sortPopular: "Most applied",
  sortNewest: "Newest",
  sortName: "Name",
  results: "{count, plural, =0 {No templates} one {{count} template} other {{count} templates}}",
  clear: "Clear",
  byDesigner: "By {name}",
  noResults: "Nothing matches",
  noResultsText: "Try other words, or another kind of app or price.",
  emptyTitle: "The first templates are on their way",
  emptyText: "Designers are making them in Yallapp Studio, and our team reviews each one before it's published.",
  featuredEyebrow: "Featured",
  featuredHint: "The template applied most in the last 30 days.",
  featuredOnMost: "The template on the most apps.",
  featuredNew: "One of the newest templates.",
  viewFeatured: "See the template",
  flashEyebrow: "On now",
  flashTitle: "Flash sales",
  flashHint: "For a few hours or days only, the soonest to end first.",
  justIn: "Just in",
  newWeek: "New this week",
  newWeekHint: "Published after our team reviewed them.",
  lastDays: "The last 30 days",
  popular: "Most applied",
  topDesigners: "Top designers",
  topDesignersHint: "The designers whose templates are on the most apps.",
  everyTemplate: "Every template",
  seeAll: "See all {count}",
  designersEyebrow: "For designers",
  designersTitle: "Design in Studio? Sell your templates here.",
  designersText: "Studio is free for designers, and you don't need an app of your own. Yallapp takes 25% of each sale and you always get exactly 75%, paid on the 1st of every month once your balance is USD 250 or more.",
  designersButton: "Become a designer",
  ownersTitle: "How buying a template works",
  ownersText: "Applying, renewing, moving a template to another app and what happens when a plan ends, step by step.",
  ownersButton: "Read the guide",
  demoLink: "Ready designs on Studio Market",
  usedBy: "{count, plural, one {{count} app uses it} other {{count} apps use it}}",
  newOnMarket: "New on Studio Market",
  updatedOn: "Updated {date}",
  included: "What's included",
  includedTitle: "The whole app, designed.",
  includedHint: "Everything below is applied to your app at once; your content stays yours.",
  screensWord: "screens",
  elementsWord: "elements",
  languagesLine: "{count, plural, one {language: {names}} other {languages: {names}}}",
  languageNames: { en: "English", ar: "Arabic", tr: "Turkish" },
  lightDarkValue: "Light & dark",
  bothIncluded: "both included",
  rtl: "Right to left",
  rtlHint: "for Arabic",
  kindsFit: "app kinds it fits",
  about: "About this template",
  designerEyebrow: "The designer",
  seeDesigner: "{count, plural, one {See the template} other {See all {count} templates}}",
  fromWord: "From",
  fromLabel: "Price",
  planLabel: "Plan",
  freePlanHint: "Never ends · every update",
  publishFree: "The design is free. To publish your app with all its pages ({count}), choose the {plan} plan.",
  publishPaid: "This price is for the design. To publish your app with all its pages ({count}), choose the {plan} plan.",
  getFree: "Apply it to my app, free",
  haveAccount: "I have an account: sign in",
  visitorNote: "You'll make a free Yallapp account first, then come back here to finish.",
  planPanel: "Plans and prices",
};

const AR: TemplatesText = {
  metaTitle: "ماركت Studio: تصاميم تطبيقات جاهزة لتطبيقك",
  metaDescription: "تصاميم تطبيقات كاملة صممها فريق Yallapp أو راجعها. جرّب كل تصميم في العرض التجريبي، ثم طبّقه على تطبيقك في Studio. وتصاميم Yallapp نفسها مجانية.",
  ogText: "تصاميم تطبيقات كاملة صممها فريقنا أو راجعها.",
  eyebrow: "ماركت Studio",
  title: "تصاميم جاهزة لتطبيقك كله.",
  lead: "تصاميم تطبيقات كاملة صممها فريقنا أو راجعها. جرّب أيًّا منها في العرض التجريبي، ثم طبّقه على تطبيقك في Studio. وتصاميم Yallapp نفسها مجانية.",
  searchLabel: "ابحث في القوالب",
  searchPlaceholder: "قالب أو نوع تطبيق",
  searchButton: "بحث",
  statsTemplates: "{count, plural, =0 {لا قوالب} one {قالب واحد} two {قالبان} few {{count} قوالب} other {{count} قالبًا}}",
  statsDesigners: "{count, plural, =0 {لا مصممين} one {مصمم واحد} two {مصممان} few {{count} مصممين} other {{count} مصممًا}}",
  statsReviewed: "صممها فريقنا أو راجعها",
  kindsLabel: "أنواع التطبيقات",
  kindAll: "الكل",
  priceLabel: "السعر",
  priceAll: "الكل",
  priceFree: "مجاني",
  pricePaid: "مدفوع",
  sortShown: "الترتيب: {sort}",
  sortPopular: "الأكثر تطبيقًا",
  sortNewest: "الأحدث",
  sortName: "الاسم",
  results: "{count, plural, =0 {لا قوالب} one {قالب واحد} two {قالبان} few {{count} قوالب} other {{count} قالبًا}}",
  clear: "مسح",
  byDesigner: "من تصميم {name}",
  noResults: "لا توجد نتائج مطابقة",
  noResultsText: "جرّب كلمات أخرى، أو نوع تطبيق أو سعرًا آخر.",
  emptyTitle: "القوالب الأولى في الطريق",
  emptyText: "يصممها المصممون في Yallapp Studio، ويراجع فريقنا كل قالب قبل نشره.",
  featuredEyebrow: "مختار",
  featuredHint: "القالب الأكثر تطبيقًا في آخر 30 يومًا.",
  featuredOnMost: "القالب الذي يستخدمه أكبر عدد من التطبيقات.",
  featuredNew: "من أحدث القوالب.",
  viewFeatured: "عرض القالب",
  flashEyebrow: "الآن",
  flashTitle: "العروض الخاطفة",
  flashHint: "لساعات أو أيام قليلة فقط، والأقرب انتهاءً أولًا.",
  justIn: "وصل حديثًا",
  newWeek: "جديد هذا الأسبوع",
  newWeekHint: "نُشرت بعد أن راجعها فريقنا.",
  lastDays: "آخر 30 يومًا",
  popular: "الأكثر تطبيقًا",
  topDesigners: "أبرز المصممين",
  topDesignersHint: "المصممون الذين تعمل قوالبهم على أكبر عدد من التطبيقات.",
  everyTemplate: "كل القوالب",
  seeAll: "عرض الكل ({count})",
  designersEyebrow: "للمصممين",
  designersTitle: "تصمم في Studio؟ بع قوالبك هنا.",
  designersText: "Studio مجاني للمصممين، ولا تحتاج إلى تطبيق خاص بك. تأخذ Yallapp نسبة 25% من كل عملية بيع وتحصل أنت دائمًا على 75% بالضبط، تُحوَّل إليك في اليوم الأول من كل شهر متى بلغ رصيدك 250 دولارًا أمريكيًا أو أكثر.",
  designersButton: "ابدأ كمصمم",
  ownersTitle: "كيف يعمل شراء قالب",
  ownersText: "التطبيق والتجديد ونقل القالب إلى تطبيق آخر وما يحدث عند انتهاء الخطة، خطوة بخطوة.",
  ownersButton: "اقرأ الدليل",
  demoLink: "تصاميم جاهزة في ماركت Studio",
  usedBy: "{count, plural, one {يستخدمه تطبيق واحد} two {يستخدمه تطبيقان} few {يستخدمه {count} تطبيقات} other {يستخدمه {count} تطبيقًا}}",
  newOnMarket: "جديد في ماركت Studio",
  updatedOn: "حُدّث في {date}",
  included: "ما يتضمنه",
  includedTitle: "التطبيق كله، مصممًا.",
  includedHint: "يُطبَّق كل ما يلي على تطبيقك دفعة واحدة، ويبقى محتواك ملكك.",
  screensWord: "شاشات",
  elementsWord: "عناصر",
  languagesLine: "{count, plural, one {اللغة: {names}} other {اللغات: {names}}}",
  languageNames: { en: "الإنجليزية", ar: "العربية", tr: "التركية" },
  lightDarkValue: "فاتح وداكن",
  bothIncluded: "كلاهما متضمَّن",
  rtl: "من اليمين إلى اليسار",
  rtlHint: "للعربية",
  kindsFit: "أنواع التطبيقات التي يناسبها",
  about: "عن هذا القالب",
  designerEyebrow: "المصمم",
  seeDesigner: "{count, plural, one {عرض القالب} two {عرض القالبين} few {عرض القوالب الـ {count}} other {عرض القوالب الـ {count}}}",
  fromWord: "ابتداءً من",
  fromLabel: "السعر",
  planLabel: "الخطة",
  freePlanHint: "لا تنتهي · كل التحديثات",
  publishFree: "التصميم مجاني. ولنشر تطبيقك بكل صفحاته ({count})، اختر باقة {plan}.",
  publishPaid: "هذا سعر التصميم. ولنشر تطبيقك بكل صفحاته ({count})، اختر باقة {plan}.",
  getFree: "طبّقه على تطبيقي مجانًا",
  haveAccount: "لديّ حساب: تسجيل الدخول",
  visitorNote: "ستنشئ أولًا حسابًا مجانيًا في Yallapp، ثم تعود إلى هنا لإكمال الخطوات.",
  planPanel: "الخطط والأسعار",
};

const TR: TemplatesText = {
  metaTitle: "Studio Market: hazır uygulama tasarımları",
  metaDescription: "Yallapp ekibinin hazırladığı ya da incelediği eksiksiz uygulama tasarımları. Her birini demoda deneyin, sonra Studio uygulamanıza uygulayın. Yallapp'in kendi tasarımları ücretsizdir.",
  ogText: "Ekibimizin hazırladığı ya da incelediği eksiksiz uygulama tasarımları.",
  eyebrow: "Studio Market",
  title: "Bütün uygulamanız için hazır tasarımlar.",
  lead: "Ekibimizin hazırladığı ya da incelediği eksiksiz uygulama tasarımları. Birini demoda deneyin, sonra Studio uygulamanıza uygulayın. Yallapp'in kendi tasarımları ücretsizdir.",
  searchLabel: "Şablonlarda ara",
  searchPlaceholder: "Şablon veya uygulama türü",
  searchButton: "Ara",
  statsTemplates: "{count, plural, other {{count} şablon}}",
  statsDesigners: "{count, plural, other {{count} tasarımcı}}",
  statsReviewed: "ekibimiz hazırladı ya da inceledi",
  kindsLabel: "Uygulama türleri",
  kindAll: "Tümü",
  priceLabel: "Fiyat",
  priceAll: "Tümü",
  priceFree: "Ücretsiz",
  pricePaid: "Ücretli",
  sortShown: "Sıra: {sort}",
  sortPopular: "En çok uygulanan",
  sortNewest: "En yeni",
  sortName: "Ad",
  results: "{count, plural, =0 {Şablon yok} other {{count} şablon}}",
  clear: "Temizle",
  byDesigner: "Tasarım: {name}",
  noResults: "Eşleşen bir şey yok",
  noResultsText: "Başka kelimeler, başka bir uygulama türü veya fiyat deneyin.",
  emptyTitle: "İlk şablonlar yolda",
  emptyText: "Tasarımcılar onları Yallapp Studio'da hazırlıyor; ekibimiz her birini yayınlanmadan önce inceliyor.",
  featuredEyebrow: "Öne çıkan",
  featuredHint: "Son 30 günde en çok uygulanan şablon.",
  featuredOnMost: "En çok uygulamada kullanılan şablon.",
  featuredNew: "En yeni şablonlardan biri.",
  viewFeatured: "Şablonu incele",
  flashEyebrow: "Şimdi",
  flashTitle: "Flaş indirimler",
  flashHint: "Yalnızca birkaç saat veya gün; ilk bitecek olan önce.",
  justIn: "Yeni geldi",
  newWeek: "Bu hafta yeni",
  newWeekHint: "Ekibimiz inceledikten sonra yayınlandı.",
  lastDays: "Son 30 gün",
  popular: "En çok uygulanan",
  topDesigners: "Öne çıkan tasarımcılar",
  topDesignersHint: "Şablonları en çok uygulamada olan tasarımcılar.",
  everyTemplate: "Tüm şablonlar",
  seeAll: "Tümünü gör ({count})",
  designersEyebrow: "Tasarımcılar için",
  designersTitle: "Studio'da mı tasarlıyorsunuz? Şablonlarınızı burada satın.",
  designersText: "Studio tasarımcılar için ücretsizdir ve kendi uygulamanız olması gerekmez. Yallapp her satışın %25'ini alır, siz her zaman tam %75'ini alırsınız; bakiyeniz 250 ABD doları veya üzerindeyken her ayın 1'inde ödenir.",
  designersButton: "Tasarımcı olun",
  ownersTitle: "Şablon satın almak nasıl işler",
  ownersText: "Uygulama, yenileme, şablonu başka bir uygulamaya taşıma ve plan bittiğinde ne olacağı, adım adım.",
  ownersButton: "Rehberi okuyun",
  demoLink: "Studio Market'te hazır tasarımlar",
  usedBy: "{count, plural, other {{count} uygulama kullanıyor}}",
  newOnMarket: "Studio Market'te yeni",
  updatedOn: "{date} tarihinde güncellendi",
  included: "Neler dahil",
  includedTitle: "Bütün uygulama, tasarlanmış.",
  includedHint: "Aşağıdakilerin hepsi uygulamanıza bir kerede uygulanır; içeriğiniz sizin kalır.",
  screensWord: "ekran",
  elementsWord: "öğe",
  languagesLine: "{count, plural, other {dil: {names}}}",
  languageNames: { en: "İngilizce", ar: "Arapça", tr: "Türkçe" },
  lightDarkValue: "Açık ve koyu",
  bothIncluded: "ikisi de dahil",
  rtl: "Sağdan sola",
  rtlHint: "Arapça için",
  kindsFit: "uyduğu uygulama türü",
  about: "Bu şablon hakkında",
  designerEyebrow: "Tasarımcı",
  seeDesigner: "{count, plural, one {Şablonu incele} other {{count} şablonun hepsini gör}}",
  fromWord: "Başlangıç",
  fromLabel: "Fiyat",
  planLabel: "Plan",
  freePlanHint: "Hiç bitmez · her güncelleme",
  publishFree: "Tasarım ücretsizdir. Uygulamanızı tüm sayfalarıyla ({count}) yayınlamak için {plan} paketini seçin.",
  publishPaid: "Bu fiyat tasarım içindir. Uygulamanızı tüm sayfalarıyla ({count}) yayınlamak için {plan} paketini seçin.",
  getFree: "Uygulamama ücretsiz uygula",
  haveAccount: "Hesabım var: giriş yap",
  visitorNote: "Önce ücretsiz bir Yallapp hesabı açacak, sonra bitirmek için buraya döneceksiniz.",
  planPanel: "Planlar ve fiyatlar",
};

const TEXT: Record<Lang, TemplatesText> = { en: EN, ar: AR, tr: TR };

export function templatesText(lang: Lang): TemplatesText {
  return TEXT[lang];
}
