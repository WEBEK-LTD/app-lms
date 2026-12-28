import type { Lang } from "@/i18n/config";

/**
 * 288 The words of /app-builder and /lifetime-app-builder, in every
 * language: two pages for the searches people make for an app builder
 * ("app builder", "no-code app builder", "lifetime app builder"). Every
 * fact here is one the rest of the site states (the five stores, the
 * content sources, the features, what lifetime covers).
 */

export interface QA {
  q: string;
  a: string;
}

export interface AppBuilderWords {
  /** The search the page is for (the SEO bot's primary keyword). */
  keyword: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  start: string;
  demo: string;
  /** The hero's two notices: the app on the store, and its colours being chosen. */
  stageLive: string;
  stageLiveSub: string;
  stageBrand: string;
  stageBrandSub: string;
  storesLabel: string;
  sourcesTitle: string;
  sourcesText: string;
  sources: { title: string; text: string }[];
  sourcesMore: string;
  kindsTitle: string;
  kindsText: string;
  kindsMore: string;
  featuresTitle: string;
  featuresText: string;
  features: string[];
  featuresMore: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
  stepsMore: string;
  studioTitle: string;
  studioText: string;
  studioMore: string;
  lifetimeTitle: string;
  lifetimeText: string;
  lifetimeMore: string;
  compareTitle: string;
  compareText: string;
  /** "{name} alternative". */
  compareOne: string;
  compareAll: string;
  faqTitle: string;
  faq: QA[];
}

export interface LifetimeWords {
  /** The search the page is for (the SEO bot's primary keyword). */
  keyword: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** The hero's plan, year after year. */
  stagePlan: string;
  stagePaid: string;
  stageNone: string;
  pricesTitle: string;
  pricesText: string;
  /** "Get {plan} for life". */
  choose: string;
  payOnce: string;
  /** No plan is sold for life right now. */
  noneTitle: string;
  noneText: string;
  seePricing: string;
  coversTitle: string;
  whyTitle: string;
  why: string[];
  builderTitle: string;
  builderText: string;
  builderMore: string;
  faqTitle: string;
  /** The first question's answer is what lifetime covers (the team's note on the pricing page when it has one). */
  faqCovers: string;
  faq: QA[];
}

export const APP_BUILDER: Record<Lang, AppBuilderWords> = {
  en: {
    keyword: "app builder",
    metaTitle: "App builder: make Android and iOS apps, no code",
    metaDescription:
      "Yallapp is a no-code app builder for Android and iOS: your brand, your content, and publishing on Google Play and the App Store done for you.",
    eyebrow: "No-code app builder",
    title: "The app builder for Android and iOS apps, with no code",
    intro:
      "Make a real app for your business, with your name, logo and colours, from the website you already run, from your online store's platform or with no website at all. We publish it for you on Google Play and the App Store; on Galaxy Store, AppGallery and GetApps, connect your account once and every version goes there by itself.",
    start: "Start building your app",
    demo: "Try a demo app",
    stageLive: "Published",
    stageLiveSub: "Google Play and the App Store",
    stageBrand: "Your colours",
    stageBrandSub: "Your name and logo",
    storesLabel: "The five app stores",
    sourcesTitle: "Build from what you already have",
    sourcesText: "Your app's content comes from where you keep it today, and stays up to date by itself.",
    sources: [
      { title: "Your WordPress website", text: "Install the Yallapp plugin: your courses, products, bookings and posts appear in the app." },
      { title: "Your online store's platform", text: "Connect Shopify, Wix, Salla, Zid, ikas, Teachable, Thinkific and more, or your own API." },
      { title: "No website at all", text: "Add your products, courses, menu or services in the Yallapp dashboard. We host them for you." },
    ],
    sourcesMore: "See every integration",
    kindsTitle: "What you can build",
    kindsText: "Apps made in Yallapp Studio, each with the screens its business needs.",
    kindsMore: "See the apps made in Studio",
    featuresTitle: "Everything an app builder should do",
    featuresText: "What your Yallapp app can do. The pricing page says which plan each one comes with.",
    features: [
      "Your brand: your app's name, icon, logo and colours",
      "A page editor for your app's home and pages",
      "English, Arabic and Turkish, right to left included",
      "Push notifications to your users",
      "Card payments through your own payment account",
      "Sign-in with a code by WhatsApp or email",
      "Publishing on Google Play and the App Store, done for you",
    ],
    featuresMore: "See every feature",
    stepsTitle: "From sign-up to the app stores",
    steps: [
      { title: "Sign up", text: "Create your account and choose where your content comes from." },
      { title: "Make it yours", text: "Add your name, logo and colours, and arrange your app's pages." },
      { title: "Publish", text: "We build your app and publish it on Google Play and the App Store for you." },
    ],
    stepsMore: "See how it works",
    studioTitle: "Want a design all your own? Yallapp Studio",
    studioText: "Yallapp Studio is the app builder where you design every screen freely, from a ready design or from a blank page.",
    studioMore: "Discover Yallapp Studio",
    lifetimeTitle: "An app builder you pay for once",
    lifetimeText: "Some plans are sold for life: one payment, and nothing to renew, year after year.",
    lifetimeMore: "See the lifetime app builder",
    compareTitle: "Yallapp next to other app builders",
    compareText: "Feature by feature, from what each one lists on its own website.",
    compareOne: "{name} alternative",
    compareAll: "Compare every app builder",
    faqTitle: "Questions about the app builder",
    faq: [
      { q: "Do I need to know how to code?", a: "No. You make your app in the Yallapp dashboard, with no code, and we build and publish it for you." },
      { q: "Can I make an iPhone app and an Android app?", a: "Yes. The Android app comes with every plan. The iOS app comes with Growth and up, and with the Yallapp Studio plans that include it. You set your app up once for both." },
      { q: "Do I need a website?", a: "No. Your app can use your WordPress website, your online store's platform or your own API, or you can add everything in the Yallapp dashboard with no website at all." },
      { q: "Who publishes the app on the stores?", a: "We do, in your own developer accounts: on Google Play and, when your plan has the iOS app, on the App Store. For Galaxy Store, AppGallery and GetApps, connect your account once and every version goes there by itself, or upload the files with our guides." },
      { q: "Is there a lifetime plan?", a: "Yes, wherever a plan is sold for life: you pay once and there is nothing to renew. The lifetime app builder page has the prices." },
    ],
  },
  ar: {
    keyword: "منشئ تطبيقات",
    metaTitle: "منشئ تطبيقات: أنشئ تطبيق أندرويد وiOS بدون برمجة",
    metaDescription:
      "Yallapp منشئ تطبيقات بدون برمجة لأندرويد وiOS: علامتك ومحتواك من موقعك أو من لوحة التحكم، وننشر تطبيقك نيابةً عنك على Google Play وApp Store.",
    eyebrow: "منشئ تطبيقات بدون برمجة",
    title: "منشئ تطبيقات Android وiOS بدون برمجة",
    intro:
      "اصنع تطبيقًا حقيقيًا لنشاطك باسمك وشعارك وألوانك، من موقعك الحالي أو من منصة متجرك أو بدون موقع على الإطلاق. وننشره لك على Google Play وApp Store، أما Galaxy Store وAppGallery وGetApps فتربط حسابك مرة واحدة ويصل إليها كل إصدار تلقائيًا.",
    start: "ابدأ بناء تطبيقك",
    demo: "جرّب تطبيقًا تجريبيًا",
    stageLive: "تم النشر",
    stageLiveSub: "Google Play وApp Store",
    stageBrand: "ألوانك",
    stageBrandSub: "اسمك وشعارك",
    storesLabel: "متاجر التطبيقات الخمسة",
    sourcesTitle: "ابنِ تطبيقك مما لديك",
    sourcesText: "يأتي محتوى تطبيقك من المكان الذي تحفظه فيه اليوم، ويبقى محدّثًا تلقائيًا.",
    sources: [
      { title: "موقعك على WordPress", text: "ثبّت إضافة Yallapp، فتظهر دوراتك ومنتجاتك وحجوزاتك ومقالاتك في التطبيق." },
      { title: "منصة متجرك", text: "اربط Shopify أو Wix أو سلة أو زد أو ikas أو Teachable أو Thinkific وغيرها، أو واجهتك البرمجية الخاصة." },
      { title: "بدون موقع", text: "أضف منتجاتك أو دوراتك أو قائمة طعامك أو خدماتك في لوحة تحكم Yallapp، ونستضيفها لك." },
    ],
    sourcesMore: "شاهد كل التكاملات",
    kindsTitle: "ما الذي يمكنك بناؤه",
    kindsText: "تطبيقات صُنعت في Yallapp Studio، كل تطبيق بالشاشات التي يحتاجها نشاطه.",
    kindsMore: "شاهد التطبيقات المصنوعة في Studio",
    featuresTitle: "كل ما يجب أن يفعله منشئ التطبيقات",
    featuresText: "ما يستطيع تطبيقك أن يفعله. وفي صفحة الأسعار الباقة التي تأتي معها كل ميزة.",
    features: [
      "علامتك: اسم تطبيقك وأيقونته وشعاره وألوانه",
      "محرر صفحات لرئيسية تطبيقك وصفحاته",
      "العربية والإنجليزية والتركية، مع الكتابة من اليمين لليسار",
      "إشعارات فورية لمستخدميك",
      "الدفع بالبطاقة عبر حساب الدفع الخاص بك",
      "تسجيل الدخول برمز عبر WhatsApp أو البريد الإلكتروني",
      "النشر على Google Play وApp Store، ونقوم به نيابةً عنك",
    ],
    featuresMore: "شاهد كل المميزات",
    stepsTitle: "من التسجيل حتى المتاجر",
    steps: [
      { title: "سجّل", text: "أنشئ حسابك واختر مصدر محتواك." },
      { title: "اجعله بهويتك", text: "أضف اسمك وشعارك وألوانك، ورتّب صفحات تطبيقك." },
      { title: "انشر", text: "نبني تطبيقك وننشره على Google Play وApp Store نيابةً عنك." },
    ],
    stepsMore: "شاهد كيف يعمل",
    studioTitle: "تريد تصميمًا خاصًا بك بالكامل؟ Yallapp Studio",
    studioText: "Yallapp Studio هو منشئ التطبيقات الذي تصمّم فيه كل شاشة بحرية، من تصميم جاهز أو من صفحة فارغة.",
    studioMore: "اكتشف Yallapp Studio",
    lifetimeTitle: "منشئ تطبيقات تدفع له مرة واحدة",
    lifetimeText: "بعض الباقات تُباع مدى الحياة: دفعة واحدة، ولا شيء تجدّده عامًا بعد عام.",
    lifetimeMore: "شاهد منشئ التطبيقات مدى الحياة",
    compareTitle: "Yallapp بجانب منشئي التطبيقات الآخرين",
    compareText: "ميزةً بميزة، مما يذكره كل منهم على موقعه.",
    compareOne: "بديل {name}",
    compareAll: "قارن كل منشئي التطبيقات",
    faqTitle: "أسئلة عن منشئ التطبيقات",
    faq: [
      { q: "هل أحتاج إلى معرفة البرمجة؟", a: "لا. تصنع تطبيقك في لوحة تحكم Yallapp بدون برمجة، ونحن نبنيه وننشره لك." },
      { q: "هل يمكنني صنع تطبيق iPhone وتطبيق Android؟", a: "نعم. يأتي تطبيق Android مع كل باقة، ويأتي تطبيق iOS مع باقة Growth وما فوقها ومع باقات Yallapp Studio التي تتضمنه. وتُعدّ تطبيقك مرة واحدة للاثنين." },
      { q: "هل أحتاج إلى موقع؟", a: "لا. يمكن لتطبيقك أن يستخدم موقعك على WordPress أو منصة متجرك أو واجهتك البرمجية، أو تضيف كل شيء في لوحة تحكم Yallapp بدون موقع على الإطلاق." },
      { q: "من ينشر التطبيق على المتاجر؟", a: "نحن، في حسابات المطوّر الخاصة بك: على Google Play، وعلى App Store إن كان في باقتك تطبيق iOS. أما Galaxy Store وAppGallery وGetApps فتربط حسابك مرة واحدة ويصل إليها كل إصدار تلقائيًا، أو ترفع الملفات بأدلتنا." },
      { q: "هل توجد باقة مدى الحياة؟", a: "نعم، حيثما تُباع باقة مدى الحياة: تدفع مرة واحدة ولا شيء تجدّده. وفي صفحة منشئ التطبيقات مدى الحياة الأسعار." },
    ],
  },
  tr: {
    keyword: "uygulama oluşturucu",
    metaTitle: "Uygulama oluşturucu: kodsuz Android ve iOS",
    metaDescription:
      "Yallapp, Android ve iOS için kodsuz bir uygulama oluşturucu: sizin markanız, sizin içeriğiniz; Google Play ve App Store'da yayını sizin için biz yaparız.",
    eyebrow: "Kodsuz uygulama oluşturucu",
    title: "Kod yazmadan Android ve iOS uygulama oluşturucu",
    intro:
      "İşletmeniz için adınız, logonuz ve renklerinizle gerçek bir uygulama yapın: mevcut web sitenizden, mağaza platformunuzdan ya da hiç web sitesi olmadan. Google Play ve App Store'da yayını biz yaparız; Galaxy Store, AppGallery ve GetApps hesaplarınızı bir kez bağlayın, her sürüm oraya kendiliğinden gitsin.",
    start: "Uygulamanızı oluşturmaya başlayın",
    demo: "Demo uygulamayı deneyin",
    stageLive: "Yayında",
    stageLiveSub: "Google Play ve App Store",
    stageBrand: "Renkleriniz",
    stageBrandSub: "Adınız ve logonuz",
    storesLabel: "Beş uygulama mağazası",
    sourcesTitle: "Elinizdekinden oluşturun",
    sourcesText: "Uygulamanızın içeriği bugün tuttuğunuz yerden gelir ve kendiliğinden güncel kalır.",
    sources: [
      { title: "WordPress web siteniz", text: "Yallapp eklentisini kurun: kurslarınız, ürünleriniz, rezervasyonlarınız ve yazılarınız uygulamada görünür." },
      { title: "Mağaza platformunuz", text: "Shopify, Wix, Salla, Zid, ikas, Teachable, Thinkific ve daha fazlasını ya da kendi API'nizi bağlayın." },
      { title: "Hiç web sitesi olmadan", text: "Ürünlerinizi, kurslarınızı, menünüzü veya hizmetlerinizi Yallapp panelinde ekleyin. Onları biz barındırırız." },
    ],
    sourcesMore: "Tüm entegrasyonları görün",
    kindsTitle: "Neler oluşturabilirsiniz",
    kindsText: "Yallapp Studio'da yapılan uygulamalar, her biri işinin ihtiyaç duyduğu ekranlarla.",
    kindsMore: "Studio'da yapılan uygulamaları görün",
    featuresTitle: "Bir uygulama oluşturucunun yapması gereken her şey",
    featuresText: "Uygulamanızın yapabilecekleri. Her birinin hangi pakette olduğu fiyatlar sayfasında yazar.",
    features: [
      "Markanız: uygulamanızın adı, simgesi, logosu ve renkleri",
      "Uygulamanızın ana sayfası ve sayfaları için sayfa düzenleyici",
      "Türkçe, İngilizce ve Arapça, sağdan sola dahil",
      "Kullanıcılarınıza anlık bildirimler",
      "Kendi ödeme hesabınızla kartla ödeme",
      "WhatsApp veya e-posta ile kodla giriş",
      "Google Play ve App Store'da yayını biz yaparız",
    ],
    featuresMore: "Tüm özellikleri görün",
    stepsTitle: "Kayıttan uygulama mağazalarına",
    steps: [
      { title: "Kaydolun", text: "Hesabınızı oluşturun ve içeriğinizin nereden geleceğini seçin." },
      { title: "Kendinize uyarlayın", text: "Adınızı, logonuzu ve renklerinizi ekleyin, uygulamanızın sayfalarını düzenleyin." },
      { title: "Yayınlayın", text: "Uygulamanızı derler, Google Play ve App Store'da sizin için yayınlarız." },
    ],
    stepsMore: "Nasıl çalıştığını görün",
    studioTitle: "Tamamen size ait bir tasarım mı? Yallapp Studio",
    studioText: "Yallapp Studio, her ekranı özgürce tasarladığınız uygulama oluşturucu: hazır bir tasarımdan ya da boş bir sayfadan.",
    studioMore: "Yallapp Studio'yu keşfedin",
    lifetimeTitle: "Bir kez ödediğiniz uygulama oluşturucu",
    lifetimeText: "Bazı paketler ömür boyu satılır: tek ödeme, yıllar boyunca yenilenecek bir şey yok.",
    lifetimeMore: "Ömür boyu uygulama oluşturucuyu görün",
    compareTitle: "Diğer uygulama oluşturucuların yanında Yallapp",
    compareText: "Her birinin kendi web sitesinde listelediklerinden, özellik özellik.",
    compareOne: "{name} alternatifi",
    compareAll: "Tüm uygulama oluşturucuları karşılaştırın",
    faqTitle: "Uygulama oluşturucu hakkında sorular",
    faq: [
      { q: "Kod yazmayı bilmem gerekiyor mu?", a: "Hayır. Uygulamanızı Yallapp panelinde kod yazmadan yaparsınız; derleyip yayınlamayı biz yaparız." },
      { q: "iPhone ve Android uygulaması yapabilir miyim?", a: "Evet. Android uygulaması her pakette vardır. iOS uygulaması Growth ve üstünde ve bunu içeren Yallapp Studio paketlerinde gelir. Uygulamanızı ikisi için bir kez kurarsınız." },
      { q: "Web sitem olması gerekiyor mu?", a: "Hayır. Uygulamanız WordPress web sitenizi, mağaza platformunuzu veya kendi API'nizi kullanabilir ya da hiç web sitesi olmadan her şeyi Yallapp panelinde ekleyebilirsiniz." },
      { q: "Uygulamayı mağazalarda kim yayınlar?", a: "Biz, kendi geliştirici hesaplarınızda: Google Play'de ve paketinizde iOS uygulaması varsa App Store'da. Galaxy Store, AppGallery ve GetApps için hesabınızı bir kez bağlayın, her sürüm oraya kendiliğinden gitsin; ya da dosyaları rehberlerimizle yükleyin." },
      { q: "Ömür boyu paket var mı?", a: "Evet, bir paket ömür boyu satıldığında: bir kez ödersiniz ve yenilenecek bir şey yoktur. Fiyatlar ömür boyu uygulama oluşturucu sayfasında." },
    ],
  },
};

export const LIFETIME: Record<Lang, LifetimeWords> = {
  en: {
    keyword: "lifetime app builder",
    metaTitle: "Lifetime app builder: pay once for your app",
    metaDescription:
      "A lifetime app builder for Android and iOS apps: pay once for a Yallapp plan, with nothing to renew, and publish on Google Play, the App Store and more.",
    eyebrow: "Lifetime",
    title: "The lifetime app builder: pay once, keep your plan",
    intro:
      "One payment and your Yallapp plan is yours, with nothing to renew, year after year. The same app builder for Android and iOS apps, on the app's plans and Yallapp Studio's alike.",
    stagePlan: "Your plan",
    stagePaid: "Paid once",
    stageNone: "Nothing to renew",
    pricesTitle: "Lifetime prices",
    pricesText: "Each plan sold for life, at its one-time price.",
    choose: "Get {plan} for life",
    payOnce: "Pay once",
    noneTitle: "No plan is sold for life right now",
    noneText: "The pricing page has every plan and how long you can pay for it.",
    seePricing: "See pricing",
    coversTitle: "What lifetime covers",
    whyTitle: "Why pay once",
    why: [
      "One payment, and nothing to renew",
      "Your app on Google Play, the App Store, Galaxy Store, AppGallery and GetApps",
      "The plan's features as they are on the day you pay",
      "On the app's plans and Yallapp Studio's alike",
    ],
    builderTitle: "The whole app builder",
    builderText: "Your brand, a page editor, an app in English, Arabic and Turkish, push notifications, card payments, and publishing done for you.",
    builderMore: "See the app builder",
    faqTitle: "Questions about lifetime",
    faqCovers: "What does lifetime cover?",
    faq: [
      { q: "Is it really one payment?", a: "Yes. A lifetime plan is paid once, and there is nothing to renew." },
      { q: "What isn't included?", a: "Add-ons, the app stores' own fees and work outside the plan are paid separately." },
      { q: "Can I change a lifetime plan later?", a: "Yes, through our team: talk to us on WhatsApp or by email and we'll change it for you." },
    ],
  },
  ar: {
    keyword: "منشئ تطبيقات مدى الحياة",
    metaTitle: "منشئ تطبيقات مدى الحياة: ادفع مرة واحدة لتطبيقك",
    metaDescription:
      "منشئ تطبيقات مدى الحياة لأندرويد وiOS: ادفع مرة واحدة لباقة Yallapp ولا شيء تجدّده، وانشر على Google Play وApp Store وغيرهما.",
    eyebrow: "مدى الحياة",
    title: "منشئ التطبيقات مدى الحياة: ادفع مرة واحدة، وباقتك لك",
    intro:
      "دفعة واحدة وتصبح باقة Yallapp لك، ولا شيء تجدّده عامًا بعد عام. منشئ تطبيقات Android وiOS نفسه، على باقات التطبيق وباقات Yallapp Studio على حد سواء.",
    stagePlan: "باقتك",
    stagePaid: "دُفعت مرة واحدة",
    stageNone: "لا شيء تجدّده",
    pricesTitle: "أسعار مدى الحياة",
    pricesText: "كل باقة تُباع مدى الحياة، بسعرها لمرة واحدة.",
    choose: "احصل على {plan} مدى الحياة",
    payOnce: "ادفع مرة واحدة",
    noneTitle: "لا توجد باقة تُباع مدى الحياة الآن",
    noneText: "في صفحة الأسعار كل الباقات والمدد التي يمكنك الدفع لها.",
    seePricing: "شاهد الأسعار",
    coversTitle: "ما الذي تشمله باقة مدى الحياة",
    whyTitle: "لماذا تدفع مرة واحدة",
    why: [
      "دفعة واحدة، ولا شيء تجدّده",
      "تطبيقك على Google Play وApp Store وGalaxy Store وAppGallery وGetApps",
      "مميزات الباقة كما هي يوم الدفع",
      "على باقات التطبيق وباقات Yallapp Studio على حد سواء",
    ],
    builderTitle: "منشئ التطبيقات كله",
    builderText: "علامتك، ومحرر الصفحات، وتطبيق بالعربية والإنجليزية والتركية، والإشعارات الفورية، والدفع بالبطاقة، والنشر نقوم به نيابةً عنك.",
    builderMore: "شاهد منشئ التطبيقات",
    faqTitle: "أسئلة عن باقة مدى الحياة",
    faqCovers: "ما الذي تشمله باقة مدى الحياة؟",
    faq: [
      { q: "هل هي دفعة واحدة فعلًا؟", a: "نعم. باقة مدى الحياة تُدفع مرة واحدة، ولا شيء تجدّده." },
      { q: "ما الذي لا تشمله؟", a: "الإضافات ورسوم المتاجر نفسها والأعمال خارج الباقة تُدفع منفصلة." },
      { q: "هل يمكنني تغيير باقة مدى الحياة لاحقًا؟", a: "نعم، عن طريق فريقنا: راسلنا على WhatsApp أو بالبريد الإلكتروني ونغيّرها لك." },
    ],
  },
  tr: {
    keyword: "ömür boyu uygulama oluşturucu",
    metaTitle: "Ömür boyu uygulama oluşturucu: bir kez ödeyin",
    metaDescription:
      "Android ve iOS için ömür boyu uygulama oluşturucu: Yallapp paketine bir kez ödeyin, yenilenecek bir şey yok; Google Play, App Store ve diğerlerinde yayınlayın.",
    eyebrow: "Ömür boyu",
    title: "Ömür boyu uygulama oluşturucu: bir kez ödeyin, paketiniz sizin",
    intro:
      "Tek ödemeyle Yallapp paketiniz sizin olur; yıllar boyunca yenilenecek bir şey yok. Android ve iOS için aynı uygulama oluşturucu, uygulamanın paketlerinde de Yallapp Studio'nunkilerde de.",
    stagePlan: "Paketiniz",
    stagePaid: "Bir kez ödendi",
    stageNone: "Yenilenecek bir şey yok",
    pricesTitle: "Ömür boyu fiyatlar",
    pricesText: "Ömür boyu satılan her paket, tek seferlik fiyatıyla.",
    choose: "{plan} paketini ömür boyu alın",
    payOnce: "Bir kez ödeyin",
    noneTitle: "Şu anda ömür boyu satılan bir paket yok",
    noneText: "Fiyatlar sayfasında her paket ve ne kadar süre için ödeyebileceğiniz var.",
    seePricing: "Fiyatları görün",
    coversTitle: "Ömür boyu neleri kapsar",
    whyTitle: "Neden bir kez ödemeli",
    why: [
      "Tek ödeme, yenilenecek bir şey yok",
      "Uygulamanız Google Play, App Store, Galaxy Store, AppGallery ve GetApps'te",
      "Paketin özellikleri, ödediğiniz gün olduğu gibi",
      "Uygulamanın paketlerinde de Yallapp Studio'nunkilerde de",
    ],
    builderTitle: "Uygulama oluşturucunun tamamı",
    builderText: "Markanız, sayfa düzenleyici, Türkçe, İngilizce ve Arapça bir uygulama, anlık bildirimler, kartla ödeme ve sizin için yaptığımız yayın.",
    builderMore: "Uygulama oluşturucuyu görün",
    faqTitle: "Ömür boyu hakkında sorular",
    faqCovers: "Ömür boyu neleri kapsar?",
    faq: [
      { q: "Gerçekten tek ödeme mi?", a: "Evet. Ömür boyu paket bir kez ödenir ve yenilenecek bir şey yoktur." },
      { q: "Neler dahil değil?", a: "Eklentiler, uygulama mağazalarının kendi ücretleri ve paket dışındaki işler ayrıca ödenir." },
      { q: "Ömür boyu paketi sonra değiştirebilir miyim?", a: "Evet, ekibimiz aracılığıyla: bize WhatsApp'tan veya e-postayla yazın, sizin için değiştirelim." },
    ],
  },
};
