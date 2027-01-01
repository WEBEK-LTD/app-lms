import type { Lang } from "@/i18n/config";
import type { Messages } from "@/i18n";

/**
 * 323 What the public site says while the regular editor is closed to new
 * customers (lib/regular-editor.ts): the texts that name it, its plans
 * (Starter, Growth, Pro, Business) or its page editor, each beside its
 * Yallapp Studio wording. lib/studio-only.ts lays these over the texts where
 * they are read; open again, the texts are as they were, untouched.
 *
 * A passage is exact: a text the team wrote itself (Admin › Website content,
 * the site editor) doesn't have it, so it stays as the team wrote it.
 * tests/unit/phase323-studio-only-texts.test.ts fails when a passage is no
 * longer in the site's own text, so a text that is changed is changed here too.
 */
export type Passage = readonly [open: string, closed: string];

/** Some of a catalog's texts, by the same keys. */
export type Part<T> = { [K in keyof T]?: T[K] extends string ? string : Part<T[K]> };

/** The site's catalog (i18n/messages): the texts said another way, by their keys. */
export const STUDIO_ONLY_MESSAGES: Record<Lang, Part<Messages>> = {
  en: {
    home: { alsoClassic: "More kinds of apps:", looksTitle: "Ready designs for each kind of app, light and dark" },
    solutions: {
      studioKindsTitle: "More kinds of apps",
      studioKindsText: "Yallapp Studio also makes these kinds of apps: {kinds}. The pages below say more.",
      studioText: "These apps are made in Yallapp Studio: start from a ready template and design every page freely.",
    },
    pricing: {
      fullEditor: "The Studio editor",
      periodHint: "Choose how long to pay for: the prices below change with it.",
      lifetimeBoth: "On every plan that is sold for life.",
      aboutTitle: "Yallapp Studio, in detail",
      aboutText: "What it gives you, how it works and who it suits, with the real editor and an app made in it.",
      studioWhoText:
        "Any business that wants an app of its own, like a shop, a restaurant, a clinic or an academy, and the ones that need more: delivery companies, food delivery, rides and taxis, academies with many teachers, schools and universities.",
      compareAllText: "Every feature and limit of the plans, side by side.",
    },
    studio: {
      onlyStudio: "",
      everyKind: "And every other kind of app",
      plansTitle: "Yallapp Studio's plans",
      plansText: "Each plan says what it includes.",
      regularDemos: "More demo apps",
      howTitle: "Made in Yallapp Studio",
      howText:
        "Your app is made in Yallapp Studio, in your account: pick the kind of project, where its content comes from and a template, then design its pages in the editor. The setup steps, building and publishing are the ones on this page.",
    },
    meta: {
      featuresDescription: "Yallapp app builder features: your brand, a visual editor, more than 80 languages, code sign-in, push, card payments and live maps for couriers.",
      pricingDescription: "Yallapp Studio's plans: design your app freely, with push notifications, card payments and chat on every plan, and publishing done for you.",
    },
  },
  ar: {
    home: { alsoClassic: "وأنواع أخرى من التطبيقات:", looksTitle: "تصاميم جاهزة لكل نوع من التطبيقات، بالوضعين الفاتح والداكن" },
    solutions: {
      studioKindsTitle: "أنواع أخرى من التطبيقات",
      studioKindsText: "يصنع Yallapp Studio هذه الأنواع أيضًا: {kinds}. وتجد المزيد في الصفحات أدناه.",
      studioText: "تُصنع هذه التطبيقات في Yallapp Studio: ابدأ من قالب جاهز، وصمّم كل صفحة بحرية.",
    },
    pricing: {
      fullEditor: "محرر Studio",
      periodHint: "اختر مدة الاشتراك: تتغيّر معها الأسعار أدناه.",
      lifetimeBoth: "في كل باقة تُباع مدى الحياة.",
      aboutTitle: "Yallapp Studio بالتفصيل",
      aboutText: "ما يقدّمه لك، وكيف يعمل، ولمن يناسب، مع المحرر الحقيقي وتطبيق صُنع فيه.",
      studioWhoText:
        "كل نشاط يريد تطبيقًا خاصًا به، مثل متجر أو مطعم أو عيادة أو أكاديمية، والأنشطة التي تحتاج إلى أكثر: شركات التوصيل، وتوصيل الطعام، وتوصيل الركاب وسيارات الأجرة، والأكاديميات متعددة المدرسين، والمدارس والجامعات.",
      compareAllText: "كل ميزات الباقات وحدودها، جنبًا إلى جنب.",
    },
    studio: {
      onlyStudio: "",
      everyKind: "وكل أنواع التطبيقات الأخرى",
      plansTitle: "باقات Yallapp Studio",
      plansText: "كل باقة توضّح ما تتضمّنه.",
      regularDemos: "المزيد من التطبيقات التجريبية",
      howTitle: "يُصنع في Yallapp Studio",
      howText:
        "يُصنع تطبيقك في Yallapp Studio داخل حسابك: اختر نوع المشروع ومصدر محتواه وقالبًا، ثم صمّم صفحاته في المحرر. أما خطوات الإعداد والبناء والنشر فهي المذكورة في هذه الصفحة.",
    },
    meta: {
      featuresDescription: "مزايا منشئ تطبيقات Yallapp: علامتك التجارية ومحرّر مرئي وأكثر من 80 لغة، ودخول برمز وإشعارات ودفع بالبطاقة وخرائط حيّة.",
      pricingDescription: "باقات Yallapp Studio: صمّم تطبيقك بحرية، مع الإشعارات والدفع بالبطاقة والمحادثة في كل باقة، ونشر نتولّاه عنك.",
    },
  },
  tr: {
    home: { alsoClassic: "Diğer uygulama türleri:", looksTitle: "Her uygulama türü için hazır tasarımlar, açık ve koyu" },
    solutions: {
      studioKindsTitle: "Diğer uygulama türleri",
      studioKindsText: "Yallapp Studio şu uygulama türlerini de yapar: {kinds}. Daha fazlası aşağıdaki sayfalarda.",
      studioText: "Bu uygulamalar Yallapp Studio'da yapılır: hazır bir şablonla başlayın, her sayfayı özgürce tasarlayın.",
    },
    pricing: {
      fullEditor: "Studio düzenleyicisi",
      periodHint: "Ödeme dönemini seçin: aşağıdaki fiyatlar buna göre değişir.",
      lifetimeBoth: "Ömür boyu satılan her pakette.",
      aboutTitle: "Yallapp Studio, ayrıntılı olarak",
      aboutText: "Size neler sunduğu, nasıl çalıştığı ve kimlere uygun olduğu; gerçek düzenleyici ve onunla yapılmış bir uygulamayla.",
      studioWhoText:
        "Mağaza, restoran, klinik ya da akademi gibi kendi uygulamasını isteyen her işletme ve daha fazlasına ihtiyaç duyanlar: teslimat şirketleri, yemek teslimatı, yolcu taşıma ve taksiler, çok öğretmenli akademiler, okullar ve üniversiteler.",
      compareAllText: "Paketlerin tüm özellikleri ve limitleri, yan yana.",
    },
    studio: {
      onlyStudio: "",
      everyKind: "Ve diğer tüm uygulama türleri",
      plansTitle: "Yallapp Studio paketleri",
      plansText: "Her paket neleri içerdiğini söyler.",
      regularDemos: "Daha fazla demo uygulama",
      howTitle: "Yallapp Studio'da yapılır",
      howText:
        "Uygulamanız hesabınızdaki Yallapp Studio'da yapılır: proje türünü, içeriğin nereden geleceğini ve bir şablonu seçin, ardından sayfalarını düzenleyicide tasarlayın. Kurulum adımları, derleme ve yayınlama bu sayfada anlatıldığı gibidir.",
    },
    meta: {
      featuresDescription: "Yallapp mobil uygulama oluşturucu özellikleri: markanız, görsel düzenleyici, 80'den fazla dil, kodla giriş, bildirimler, kartla ödeme ve canlı harita.",
      pricingDescription: "Yallapp Studio paketleri: uygulamanızı özgürce tasarlayın; her pakette bildirimler, kartla ödeme ve sohbet, yayını da sizin için biz yaparız.",
    },
  },
};

/** The comparison pages' words (lib/compare.ts), by their keys: every app beside the others' is made in Studio. */
export const STUDIO_ONLY_COMPARE: Record<Lang, { intro: string; regular: string; studio: string; statKinds: string }> = {
  en: {
    intro: "Every feature of the apps made in Yallapp Studio next to AppMySite, MobiLoud, Appy Pie, GoodBarber, FlutterFlow and Adalo, from their own websites.",
    regular: "Apps for every kind of business",
    studio: "Apps for bigger services",
    statKinds: "kinds of app",
  },
  ar: {
    intro: "كل ميزة في التطبيقات المصنوعة في Yallapp Studio بجانب AppMySite وMobiLoud وAppy Pie وGoodBarber وFlutterFlow وAdalo، من مواقعهم نفسها.",
    regular: "تطبيقات لكل نوع من الأنشطة",
    studio: "تطبيقات للخدمات الأكبر",
    statKinds: "نوعًا من التطبيقات",
  },
  tr: {
    intro: "Yallapp Studio'da yapılan uygulamaların tüm özellikleri; AppMySite, MobiLoud, Appy Pie, GoodBarber, FlutterFlow ve Adalo'nun kendi siteleriyle yan yana.",
    regular: "Her iş türü için uygulamalar",
    studio: "Daha büyük hizmetler için uygulamalar",
    statKinds: "uygulama türü",
  },
};

/** /llms.txt's two lines (lib/llms.ts): Studio is what makes every app, and /compare is beside the others only. */
export const STUDIO_ONLY_LLMS: Record<"en" | "ar", { studio: string; compare: string }> = {
  en: {
    studio:
      "Apps are designed in Yallapp Studio, in a visual editor. It makes every kind of app above, and the ones that need more: delivery companies, with Yallapp Courier for their couriers (on Google Play, and coming to the App Store), food delivery from many restaurants, rides and taxis on a live map, academies with many teachers, schools and universities.",
    compare: "Yallapp next to other app builders, feature by feature",
  },
  ar: {
    studio:
      "وتُصمَّم التطبيقات في Yallapp Studio، في محرر مرئي. وهو يصنع كل الأنواع السابقة، والأنواع التي تحتاج إلى أكثر: شركات التوصيل مع تطبيق Yallapp Courier لمناديبها (متاح على Google Play، وقريبًا على App Store)، وتوصيل الطعام من مطاعم كثيرة، والمشاوير وسيارات الأجرة على خريطة حيّة، والأكاديميات متعددة المدرسين، والمدارس، والجامعات.",
    compare: "Yallapp بجانب منشئي التطبيقات الآخرين ميزةً بميزة",
  },
};

/**
 * Passages of the texts in code: the features, the steps and the kinds of
 * apps (lib/marketing.ts, content/<lang>/marketing.ts), the catalog's longer
 * texts, the app builder's pages (site/app-builder-text.ts) and the
 * occasions' (content/occasions).
 */
export const STUDIO_ONLY_TEXTS: Record<Lang, readonly Passage[]> = {
  en: [
    // With Studio alone there is nothing to set its kinds apart from.
    ["and project types only Studio makes: delivery companies", "and apps for bigger services too: delivery companies"],
    ["It also makes apps only Studio offers:", "It also makes apps for bigger services:"],
    ["Every kind of app Yallapp makes, and project types only Studio offers.", "Every kind of app, from shops and academies to delivery companies and schools."],
    ["For projects designed freely in the Studio editor, and the kinds only Studio makes.", "For every kind of app, designed freely in the Studio editor."],
    ["For apps that need more than a template: you design every screen, and Studio makes kinds of app nothing else here does.", "You design every screen, and Studio makes every kind of app, from shops and academies to delivery companies and schools."],
    ["Projects only Studio makes", "Apps for bigger services"],
    // The catalog (i18n/messages/en.ts).
    [
      "the iOS app for the App Store comes with Growth and up. On every plan we publish your app and every update on Google Play and the App Store for you;",
      "the iOS app for the App Store comes with the plans that include it. On every plan we publish your app and every update on Google Play and, with an iOS app, on the App Store for you;",
    ],
    [" Studio projects have their own plans.", ""],
    [" The demo apps of regular apps are on the Demo page.", " There are more demo apps on the Demo page."],
    [" Studio's home keeps your projects apart from your regular apps.", " Studio's home shows all your projects."],
    ["Starter, Growth, Pro and Business: apps on Google Play,", "Yallapp Studio's plans: apps on Google Play,"],
    // The kinds of apps, the features and the steps.
    ["Turn on in-app purchases (Growth and up) and people buy", "Turn on in-app purchases and people buy"],
    ["Three templates", "Ready templates"],
    ["Classic, Bold and Minimal, each with its own layout and default font.", "Each kind of app has ready templates, each a whole app with its own pages and look."],
    ["Sharp, soft or round corners, and flat, outlined or elevated cards", "Corners, borders and shadows, on every element"],
    ["A secondary color for highlights and progress", "Every color with its own shade for dark mode"],
    ["Stack blocks, drag them into order and see a live preview.", "Drag any element, drop it anywhere, and see it on the phone as you go."],
    [
      "{blocks} blocks: banners, lists, sliders, cards, gallery, video, map, opening hours, team, reviews, questions, countdown, form, continue learning for academies and more",
      "Rows, columns, layers, grids and sliders; texts, pictures, buttons, lists, forms, maps, videos, countdowns and more",
    ],
    ["Show a block to everyone, or only to signed-in or signed-out people", "Show an element to everyone, or only to signed-in or signed-out people"],
    ["Your changes are saved as a draft while you work. Publish when you're ready, or discard the draft.", "Your changes are saved as you go. Publish when you're ready."],
    ["A draft is saved as you edit", "Undo and redo as you work"],
    ["Go back to the published pages at any time", "Bring back an earlier publish at any time"],
    ["On the Pro and Business plans and every Studio plan, people write", "On every plan, people write"],
    ["From the Growth plan up, the app shows", "On every plan, the app shows"],
    ["From the Growth plan up, shops and academies", "On every plan, shops and academies"],
    ["in-app purchase (Growth and up). Without it", "in-app purchase. Without it"],
    ["From the Growth plan up, customers of a shop", "On every plan, customers of a shop"],
    ["iOS build (Growth and up), uploaded", "iOS build, on the plans that include it, uploaded"],
    ["A plan for each app: Starter, Growth, Pro or Business, or a Studio plan for a Studio project", "One of Yallapp Studio's plans for each app"],
    [" and have Studio's own plans.", ", on one of its plans."],
    [" and has Studio's own plans.", " and is on one of its plans."],
    ["Studio's own plans", "Yallapp Studio's plans"],
    // /app-builder and /lifetime-app-builder.
    ["A page editor for your app's home and pages", "A visual editor for your app's home and pages"],
    ["Your brand, a page editor, an app in", "Your brand, a visual editor, an app in"],
    ["The iOS app comes with Growth and up, and with the Yallapp Studio plans that include it.", "The iOS app comes with the plans that include it."],
    [", on the app's plans and Yallapp Studio's alike.", ", on Yallapp Studio's plans."],
    ["On the app's plans and Yallapp Studio's alike", "On Yallapp Studio's plans"],
    // The occasions' pages.
    ["for the regular apps and Yallapp Studio, with the code", "made in Yallapp Studio, with the code"],
    [
      "Sign up, then choose how you make your app: the app editor, for an app from your website, shop or academy, or Yallapp Studio, where every screen is designed. Then pick your kind of app.",
      "Sign up, then pick your kind of app in Yallapp Studio, where every screen is designed.",
    ],
    ["then your pages: from blocks in the page editor, or element by element in Studio.", "then your pages, element by element in Studio."],
    ["the iOS app with Growth and up, and with the Studio plans that include it.", "the iOS app with the plans that include it."],
    ["Three templates (Classic, Bold and Minimal), hundreds of free fonts", "Ready templates for each kind of app, hundreds of free fonts"],
    ["Offline mode, on Growth and up, shows", "Offline mode shows"],
    [
      "Build your screens from blocks such as banners, lists, videos and buttons, keep a draft and publish: the app shows the change the next time it opens. Starter has the simple editor for the ready-made pages; Growth and up the full one.",
      "Build your screens from elements such as rows, lists, videos and buttons, saved as you go, and publish: the app shows the change the next time it opens.",
    ],
    [
      "Chat with your customers in the app on Pro, Business and every Studio plan, and give loyalty points in shops without a website on Growth and up.",
      "Chat with your customers in the app, and give loyalty points in shops without a website, on every plan too.",
    ],
    ["into their own merchant account, on Growth and up.", "into their own merchant account, on every plan."],
    ["through Google Play and the App Store, on Growth and up and on every Studio plan.", "through Google Play and the App Store, on every plan."],
    ["Email support on Starter, WhatsApp on Growth, priority support on Pro, and on Business the fastest, with your own account manager.", "Each plan says the support that comes with it."],
    [" The plans of regular apps aren't in the offer.", ""],
    [" The plans of regular apps aren't in this offer.", ""],
    ["Not for the regular apps' plans (Starter, Growth, Pro and Business) or Studio's other plans.", "Not for Studio's other plans."],
    ["The regular apps' plans and Yallapp Studio's other plans aren't part of it,", "Yallapp Studio's other plans aren't part of it,"],
  ],
  ar: [
    // With Studio alone there is nothing to set its kinds apart from.
    ["وأنواع مشاريع لا يصنعها إلا Studio: شركات التوصيل", "وتطبيقات للخدمات الأكبر أيضًا: شركات التوصيل"],
    ["ويصنع أيضًا تطبيقات لا يقدّمها إلا Studio:", "ويصنع أيضًا تطبيقات للخدمات الأكبر:"],
    ["كل أنواع التطبيقات التي يصنعها Yallapp، وأنواع مشاريع لا يقدّمها إلا Studio.", "كل أنواع التطبيقات، من المتاجر والأكاديميات إلى شركات التوصيل والمدارس."],
    ["للمشاريع المصمَّمة بحرية في محرر Studio، وللأنواع التي لا يصنعها إلا Studio.", "لكل أنواع التطبيقات، بتصميم حرّ في محرر Studio."],
    ["للتطبيقات التي تحتاج إلى أكثر من قالب: تصمّم كل شاشة بنفسك، ويصنع Studio أنواعًا من التطبيقات لا تتوفر إلا فيه.", "تصمّم كل شاشة بنفسك، ويصنع Studio كل أنواع التطبيقات، من المتاجر والأكاديميات إلى شركات التوصيل والمدارس."],
    ["مشاريع لا يصنعها إلا Studio", "تطبيقات للخدمات الأكبر"],
    [
      "ويأتي تطبيق iOS لمتجر App Store مع باقة Growth وما فوقها. وفي كل باقة ننشر تطبيقك وكل تحديث له على Google Play وApp Store نيابةً عنك؛",
      "ويأتي تطبيق iOS لمتجر App Store مع الباقات التي تتضمّنه. وفي كل باقة ننشر تطبيقك وكل تحديث له على Google Play نيابةً عنك، وعلى App Store مع تطبيق iOS؛",
    ],
    [" ولمشاريع Studio باقاتها الخاصة.", ""],
    [" أما التطبيقات التجريبية للتطبيقات العادية فتجدها في صفحة «تجربة».", " وتجد المزيد من التطبيقات التجريبية في صفحة «تجربة»."],
    [" وتبقي الصفحة الرئيسية لـ Studio مشاريعك منفصلة عن تطبيقاتك العادية.", " وتعرض الصفحة الرئيسية لـ Studio كل مشاريعك."],
    ["Starter وGrowth وPro وBusiness: تطبيقات على Google Play", "باقات Yallapp Studio: تطبيقات على Google Play"],
    ["فعّل الشراء داخل التطبيق (من باقة Growth فما فوق) فيشتري", "فعّل الشراء داخل التطبيق فيشتري"],
    ["ثلاثة قوالب", "قوالب جاهزة"],
    ["كلاسيكي وجريء وبسيط، لكلٍّ منها تخطيطه وخطّه الافتراضي.", "لكل نوع من التطبيقات قوالب جاهزة، وكل قالب تطبيق كامل بصفحاته ومظهره."],
    ["زوايا حادة أو ناعمة أو مستديرة، وبطاقات مسطّحة أو محدّدة أو بارزة", "الزوايا والحدود والظلال، لكل عنصر"],
    ["لون ثانوي للعناصر البارزة وأشرطة التقدّم", "لكل لون درجته الخاصة في الوضع الداكن"],
    ["رتّب الكتل واسحبها إلى مكانها وشاهد معاينة مباشرة.", "اسحب أي عنصر وأفلته في أي مكان، وشاهده على الهاتف أثناء العمل."],
    [
      "{blocks} كتلة: لافتات وقوائم وشرائح وبطاقات ومعرض صور وفيديو وخريطة ومواعيد عمل وفريق وآراء وأسئلة وعدّاد تنازلي ونموذج، ومتابعة التعلّم للأكاديميات، وغيرها",
      "صفوف وأعمدة وطبقات وشبكات وشرائح؛ ونصوص وصور وأزرار وقوائم ونماذج وخرائط وفيديو وعدّاد تنازلي، وغيرها",
    ],
    ["اعرض الكتلة للجميع، أو لمن", "اعرض العنصر للجميع، أو لمن"],
    ["تُحفظ تعديلاتك كمسودة أثناء العمل. انشرها حين تكون جاهزًا، أو تجاهل المسودة.", "تُحفظ تعديلاتك أولًا بأول. انشرها حين تكون جاهزًا."],
    ["تُحفظ المسودة أثناء التعديل", "التراجع والإعادة أثناء العمل"],
    ["العودة إلى الصفحات المنشورة في أي وقت", "استعادة نشر سابق في أي وقت"],
    ["في باقتي Pro وBusiness وكل باقات Studio، يراسلك", "في كل باقة، يراسلك"],
    ["من باقة Growth فما فوق، يعرض التطبيق", "في كل باقة، يعرض التطبيق"],
    ["من باقة Growth فما فوق، تستقبل", "في كل باقة، تستقبل"],
    ["من Apple (من باقة Growth فما فوق). ومن دونه", "من Apple. ومن دونه"],
    ["من باقة Growth فما فوق، يكسب", "في كل باقة، يكسب"],
    ["إصدار iOS (من باقة Growth فما فوق)، يُرفع", "إصدار iOS، في الباقات التي تتضمّنه، يُرفع"],
    ["باقة لكل تطبيق: Starter أو Growth أو Pro أو Business، أو إحدى باقات Studio لمشروع Studio", "إحدى باقات Yallapp Studio لكل تطبيق"],
    ["، ولها باقات Studio الخاصة.", "، على إحدى باقاته."],
    ["، وله باقات Studio الخاصة.", "، على إحدى باقاته."],
    ["باقات Studio الخاصة", "باقات Yallapp Studio"],
    ["محرر صفحات لرئيسية تطبيقك وصفحاته", "محرر مرئي لرئيسية تطبيقك وصفحاته"],
    ["علامتك، ومحرر الصفحات، وتطبيق", "علامتك، ومحرر مرئي، وتطبيق"],
    ["ويأتي تطبيق iOS مع باقة Growth وما فوقها ومع باقات Yallapp Studio التي تتضمنه.", "ويأتي تطبيق iOS مع الباقات التي تتضمنه."],
    ["نفسه، على باقات التطبيق وباقات Yallapp Studio على حد سواء.", "نفسه، على باقات Yallapp Studio."],
    ["على باقات التطبيق وباقات Yallapp Studio على حد سواء", "على باقات Yallapp Studio"],
    ["تطبيقك الخاص على Android وiOS، للتطبيقات العادية وYallapp Studio، بالرمز", "تطبيقك الخاص على Android وiOS، تصنعه في Yallapp Studio، بالرمز"],
    [
      "سجّل، ثم اختر طريقة صنع تطبيقك: محرر التطبيقات لتطبيق من موقعك الإلكتروني أو متجرك أو أكاديميتك، أو Yallapp Studio حيث تُصمَّم كل شاشة. ثم اختر نوع تطبيقك.",
      "سجّل، ثم اختر نوع تطبيقك في Yallapp Studio، حيث تُصمَّم كل شاشة.",
    ],
    ["ثم صفحاتك: من الكتل في محرر الصفحات، أو عنصرًا عنصرًا في Studio.", "ثم صفحاتك، عنصرًا عنصرًا في Studio."],
    ["وتطبيق iOS مع باقة Growth وما فوقها ومع باقات Studio التي تتضمنه.", "وتطبيق iOS مع الباقات التي تتضمنه."],
    ["ثلاثة قوالب (Classic وBold وMinimal)، ومئات", "قوالب جاهزة لكل نوع من التطبيقات، ومئات"],
    ["ويعرض وضع العمل دون اتصال، في باقة Growth وما فوقها، آخر", "ويعرض وضع العمل دون اتصال آخر"],
    [
      "ابنِ شاشاتك من كتل مثل اللافتات والقوائم والفيديوهات والأزرار، واحفظ مسودة ثم انشر: يُظهر التطبيق التغيير في المرة التالية التي يُفتح فيها. في باقة Starter المحرر المبسّط للصفحات الجاهزة، وفي Growth وما فوقها المحرر الكامل.",
      "ابنِ شاشاتك من عناصر مثل الصفوف والقوائم والفيديوهات والأزرار، وتُحفظ أولًا بأول، ثم انشر: يُظهر التطبيق التغيير في المرة التالية التي يُفتح فيها.",
    ],
    [
      "وتحدّث مع عملائك داخل التطبيق في باقتي Pro وBusiness وفي كل باقات Studio، وامنح نقاط الولاء في المتاجر التي لا موقع لها في باقة Growth وما فوقها.",
      "وتحدّث مع عملائك داخل التطبيق، وامنح نقاط الولاء في المتاجر التي لا موقع لها، في كل الباقات أيضًا.",
    ],
    ["مباشرةً في حساب التاجر الخاص بها، في باقة Growth وما فوقها.", "مباشرةً في حساب التاجر الخاص بها، في كل باقة."],
    ["عبر Google Play وApp Store، في باقة Growth وما فوقها وفي كل باقات Studio.", "عبر Google Play وApp Store، في كل باقة."],
    ["دعم بالبريد الإلكتروني في Starter، وعبر WhatsApp في Growth، ودعم ذو أولوية في Pro، والأسرع في Business مع مدير حساب خاص بك.", "توضّح كل باقة الدعم الذي يأتي معها."],
    [" أما باقات التطبيقات العادية فليست ضمن العرض.", ""],
    [" أما باقات التطبيقات العادية فليست ضمن هذا العرض.", ""],
    ["لا يشمل باقات التطبيقات العادية (Starter وGrowth وPro وBusiness) ولا باقات Studio الأخرى.", "لا يشمل باقات Studio الأخرى."],
    ["لا يشمل باقات التطبيقات العادية ولا باقات Yallapp Studio الأخرى،", "لا يشمل باقات Yallapp Studio الأخرى،"],
  ],
  tr: [
    // With Studio alone there is nothing to set its kinds apart from.
    ["yalnızca Studio'nun yaptığı proje türleri: kuryeleri", "daha büyük hizmetler için de uygulamalar: kuryeleri"],
    ["Yalnızca Studio'nun sunduğu uygulamaları da yapar:", "Daha büyük hizmetler için uygulamalar da yapar:"],
    ["Yallapp'in yaptığı her uygulama türü ve yalnızca Studio'nun sunduğu proje türleri.", "Mağazalardan ve akademilerden teslimat şirketlerine ve okullara kadar her uygulama türü."],
    ["Studio düzenleyicisinde özgürce tasarlanan projeler ve yalnızca Studio'nun yaptığı türler için.", "Studio düzenleyicisinde özgürce tasarlanan her uygulama türü için."],
    ["Bir şablondan fazlasına ihtiyaç duyan uygulamalar için: her ekranı siz tasarlarsınız ve Studio, yalnızca kendisinde bulunan uygulama türlerini yapar.", "Her ekranı siz tasarlarsınız; Studio, mağazalardan ve akademilerden teslimat şirketlerine ve okullara kadar her uygulama türünü yapar."],
    ["Yalnızca Studio'nun yaptığı projeler", "Daha büyük hizmetler için uygulamalar"],
    [
      "App Store için iOS uygulaması Growth ve üzeri paketlerde gelir. Her pakette uygulamanızı ve her güncellemesini Google Play ve App Store'da sizin için biz yayınlıyoruz;",
      "App Store için iOS uygulaması, onu içeren paketlerde gelir. Her pakette uygulamanızı ve her güncellemesini Google Play'de, iOS uygulaması varsa App Store'da da sizin için biz yayınlıyoruz;",
    ],
    [" Studio projelerinin kendi paketleri vardır.", ""],
    [" Normal uygulamaların demo uygulamaları Demo sayfasında.", " Daha fazla demo uygulama Demo sayfasında."],
    [" Studio ana sayfası projelerinizi normal uygulamalarınızdan ayrı tutar.", " Studio ana sayfası tüm projelerinizi gösterir."],
    ["Starter, Growth, Pro ve Business: Google Play,", "Yallapp Studio paketleri: Google Play,"],
    ["Uygulama içi satın almayı açın (Growth ve üzeri); insanlar", "Uygulama içi satın almayı açın; insanlar"],
    ["Üç şablon", "Hazır şablonlar"],
    ["Klasik, Cesur ve Sade; her birinin kendi düzeni ve varsayılan yazı tipi vardır.", "Her uygulama türünün hazır şablonları vardır; her biri sayfaları ve görünümüyle eksiksiz bir uygulamadır."],
    ["Keskin, yumuşak veya yuvarlak köşeler; düz, çerçeveli veya gölgeli kartlar", "Her öğede köşeler, kenarlıklar ve gölgeler"],
    ["Vurgular ve ilerleme için ikincil bir renk", "Her rengin koyu mod için kendi tonu"],
    ["Blokları üst üste ekleyin, sıraya sürükleyin ve canlı önizlemeyi görün.", "Herhangi bir öğeyi sürükleyip istediğiniz yere bırakın ve çalışırken telefonda görün."],
    [
      "{blocks} blok: banner, liste, kaydırıcı, kartlar, galeri, video, harita, çalışma saatleri, ekip, yorumlar, sorular, geri sayım, form, akademiler için öğrenmeye devam ve daha fazlası",
      "Satır, sütun, katman, ızgara ve kaydırıcı; metin, resim, düğme, liste, form, harita, video, geri sayım ve daha fazlası",
    ],
    ["Bir bloğu herkese ya da", "Bir öğeyi herkese ya da"],
    ["Çalışırken değişiklikleriniz taslak olarak kaydedilir. Hazır olduğunuzda yayınlayın ya da taslağı silin.", "Değişiklikleriniz siz çalıştıkça kaydedilir. Hazır olduğunuzda yayınlayın."],
    ["Düzenledikçe taslak kaydedilir", "Çalışırken geri alma ve yineleme"],
    ["İstediğiniz an yayınlanmış sayfalara dönün", "Önceki bir yayını istediğiniz an geri getirin"],
    ["Pro ve Business paketlerinde ve her Studio paketinde insanlar", "Her pakette insanlar"],
    ["Growth ve üzeri paketlerde uygulama,", "Her pakette uygulama,"],
    ["Growth ve üzeri paketlerde web sitesi olmayan mağazalar", "Her pakette web sitesi olmayan mağazalar"],
    ["satışı yapın (Growth ve üzeri). Bunu", "satışı yapın. Bunu"],
    ["Growth ve üzeri paketlerde web sitesi olmayan bir mağazanın", "Her pakette web sitesi olmayan bir mağazanın"],
    ["iOS derlemesi (Growth ve üzeri); TestFlight'a", "Onu içeren paketlerde iOS derlemesi; TestFlight'a"],
    ["Her uygulamaya bir paket: Starter, Growth, Pro veya Business; Studio projesine bir Studio paketi", "Her uygulamaya bir Yallapp Studio paketi"],
    ["Yallapp Studio'da yapılır ve Studio'nun kendi paketleri vardır.", "Yallapp Studio'da, onun paketlerinden biriyle yapılır."],
    ["Studio'nun kendi paketleri", "Yallapp Studio paketleri"],
    ["Uygulamanızın ana sayfası ve sayfaları için sayfa düzenleyici", "Uygulamanızın ana sayfası ve sayfaları için görsel düzenleyici"],
    ["Markanız, sayfa düzenleyici, Türkçe,", "Markanız, görsel düzenleyici, Türkçe,"],
    ["iOS uygulaması Growth ve üstünde ve bunu içeren Yallapp Studio paketlerinde gelir.", "iOS uygulaması, onu içeren paketlerde gelir."],
    ["uygulama oluşturucu, uygulamanın paketlerinde de Yallapp Studio'nunkilerde de.", "uygulama oluşturucu, Yallapp Studio paketlerinde."],
    ["Uygulamanın paketlerinde de Yallapp Studio'nunkilerde de", "Yallapp Studio paketlerinde"],
    ["Normal uygulamalar ve Yallapp Studio için kendi Android ve iOS uygulamanız,", "Yallapp Studio'da yapılan kendi Android ve iOS uygulamanız,"],
    [
      "Kaydolun, ardından uygulamanızı nasıl yapacağınızı seçin: web sitenizden, mağazanızdan ya da akademinizden bir uygulama için uygulama düzenleyicisi ya da her ekranın tasarlandığı Yallapp Studio. Sonra uygulama türünüzü seçin.",
      "Kaydolun, ardından her ekranın tasarlandığı Yallapp Studio'da uygulama türünüzü seçin.",
    ],
    ["ardından sayfalarınız: sayfa düzenleyicisinde bloklarla ya da Studio'da öğe öğe.", "ardından Studio'da öğe öğe sayfalarınız."],
    ["iOS uygulaması Growth ve üstünde ve bunu içeren Studio paketlerinde vardır.", "iOS uygulaması onu içeren paketlerde vardır."],
    ["Üç şablon (Classic, Bold ve Minimal), yüzlerce", "Her uygulama türü için hazır şablonlar, yüzlerce"],
    ["Growth ve üstündeki çevrimdışı mod,", "Çevrimdışı mod,"],
    [
      "Ekranlarınızı afiş, liste, video ve düğme gibi bloklardan oluşturun, taslak olarak saklayın ve yayınlayın: uygulama değişikliği bir sonraki açılışta gösterir. Starter'da hazır sayfalar için basit düzenleyici, Growth ve üstünde tam düzenleyici vardır.",
      "Ekranlarınızı satır, liste, video ve düğme gibi öğelerden oluşturun; siz çalıştıkça kaydedilir. Yayınlayın: uygulama değişikliği bir sonraki açılışta gösterir.",
    ],
    [
      "Pro, Business ve tüm Studio paketlerinde müşterilerinizle uygulama içinde sohbet edin; Growth ve üstünde web sitesi olmayan mağazalarda sadakat puanı verin.",
      "Yine her pakette müşterilerinizle uygulama içinde sohbet edin, web sitesi olmayan mağazalarda sadakat puanı verin.",
    ],
    ["Web sitesi olmayan mağazalar ve akademiler, Growth ve üstünde, iyzico,", "Web sitesi olmayan mağazalar ve akademiler, her pakette, iyzico,"],
    ["üzerinden satın; Growth ve üstünde ve tüm Studio paketlerinde.", "üzerinden her pakette satın."],
    ["Starter'da e-posta, Growth'ta WhatsApp, Pro'da öncelikli destek ve Business'ta kendi hesap yöneticinizle en hızlısı.", "Her paket, birlikte gelen desteği söyler."],
    [" Normal uygulamaların paketleri kampanyaya dahil değildir.", ""],
    [" Normal uygulamaların paketleri bu kampanyaya dahil değildir.", ""],
    ["Normal uygulama paketleri (Starter, Growth, Pro ve Business) ve Studio'nun diğer paketleri dahil değil.", "Studio'nun diğer paketleri dahil değil."],
    ["Normal uygulama paketleri ve Yallapp Studio'nun diğer paketleri dahil değil;", "Yallapp Studio'nun diğer paketleri dahil değil;"],
  ],
};

/** Where an answer or a guide speaks of the iPhone app: it depends on the plan. */
const IOS_PLANS = {
  en: "the plans that include it (the [pricing page](/pricing) says which)",
  ar: "الباقات التي تتضمّنه (توضّحها [صفحة الأسعار](/pricing))",
  tr: "onu içeren paketlerle ([fiyatlar sayfası](/pricing) hangileri olduğunu gösterir)",
} as const;

/**
 * Where a project says where its content comes from: **Content source** in a
 * Studio project's menu (lib/studio/project-nav.ts, `studio.navSource`),
 * which opens the setup's Website step. The step stays named, so the guide
 * reads right to someone whose app was made with the regular editor too.
 */
const CONTENT_SOURCE: Record<Lang, readonly Passage[]> = {
  en: [["In your Yallapp dashboard, open **App setup › Website**", "In your project's menu in Yallapp Studio, open **Content source** (the **Website** step of App setup)"]],
  ar: [["في لوحة تحكم Yallapp، افتح **إعداد التطبيق › الموقع الإلكتروني**", "في قائمة مشروعك في Yallapp Studio، افتح **مصدر المحتوى** (خطوة **الموقع الإلكتروني** من إعداد التطبيق)"]],
  tr: [["Yallapp panelinizde **Uygulama kurulumu › Web sitesi**'ni açın", "Yallapp Studio'da projenizin menüsünden **İçerik kaynağı**'nı (Uygulama kurulumunun **Web sitesi** adımı) açın"]],
};

/**
 * Passages of the texts the team can edit, by their key (lib/content/site.ts):
 * the FAQ's Markdown and the guides'. A guide that is for apps made with the
 * regular editor stays as it is, and says so first.
 */
export const STUDIO_ONLY_CONTENT: Record<string, Record<Lang, readonly Passage[]>> = {
  faq: {
    en: [
      ["Every kind of app Yallapp makes, and the kinds only Studio offers:", "Every kind of app, like shops, restaurants, clinics and academies, and for bigger services:"],
      [". In Yallapp Studio, ", ". Then "],
      ["### How are Studio plans different from the regular plans?", "### What do Yallapp Studio's plans include?"],
      ["They're separate. A Studio project is paid on one of Studio's own plans, and a regular app on a regular plan (Starter, Growth, Pro or Business). Every Studio plan has", "Every plan has"],
      [
        "### Do I still need Studio for a regular app?\n\nNo. Regular apps keep their page editor and ready-made designs, and stay in your dashboard. Your Studio projects are kept apart, in Studio, each with its own dashboard. See [Regular or Studio?](/compare/regular-vs-studio).\n\n",
        "",
      ],
      ["It also has demo apps to install on an Android phone; the regular apps' are on the [Demo](/demo) page.", "It also has demo apps to install on an Android phone, and there are more on the [Demo](/demo) page."],
      ["the iOS app for the App Store comes with Growth and up.", `the iOS app for the App Store comes with ${IOS_PLANS.en}.`],
      ["Yes, on every plan but Starter. Turn on", "Yes, on every Yallapp Studio plan. Turn on"],
      ["Yes, on every plan but Starter. Take", "Yes, on every Yallapp Studio plan. Take"],
      ["In the pages editor you can write", "In the Studio editor you can write"],
      [
        "Starter is the Android app. Growth adds the iOS app, card payments, in-app purchases, offline mode, loyalty points, and more app users and languages. Pro adds unlimited app users, every app language, chat with your customers and priority support. Business adds a dedicated account manager. We publish",
        "The iOS app, the kinds of projects, motion, templates and the number of Studio pages change from plan to plan, and so do the limits, like app users, languages and media storage. We publish",
      ],
      ["Yes, from the Growth plan up. Starter is the Android app only. For a Studio project, the [pricing page](/pricing) says which plans include it.", "Yes, on the plans that include it: the [pricing page](/pricing) says which."],
    ],
    ar: [
      ["كل أنواع التطبيقات التي يصنعها Yallapp، والأنواع التي لا يقدّمها إلا Studio:", "كل أنواع التطبيقات، مثل المتاجر والمطاعم والعيادات والأكاديميات، وللخدمات الأكبر:"],
      [". وفي Yallapp Studio ", ". ثم "],
      ["### ما الفرق بين باقات Studio والباقات العادية؟", "### ماذا تتضمّن باقات Yallapp Studio؟"],
      ["هي منفصلة. مشروع Studio يُدفع على إحدى باقات Studio الخاصة، والتطبيق العادي على باقة عادية (Starter أو Growth أو Pro أو Business). تتضمّن كل باقات Studio محرر", "تتضمّن كل الباقات محرر"],
      [
        "### هل أحتاج إلى Studio لتطبيق عادي؟\n\nلا. تحتفظ التطبيقات العادية بمحرر الصفحات والتصاميم الجاهزة، وتبقى في لوحة التحكم. أما مشاريع Studio فتبقى منفصلة في Studio، لكلٍّ منها لوحة تحكم خاصة. اطّلع على [تطبيق عادي أم Studio؟](/compare/regular-vs-studio).\n\n",
        "",
      ],
      ["؛ أما التطبيقات التجريبية للتطبيقات العادية ففي صفحة [تجربة](/demo).", "، والمزيد منها في صفحة [تجربة](/demo)."],
      ["ويأتي تطبيق iOS لمتجر App Store مع باقة Growth وما فوقها.", `ويأتي تطبيق iOS لمتجر App Store مع ${IOS_PLANS.ar}.`],
      ["نعم، في كل الباقات ما عدا Starter. فعّل", "نعم، في كل باقات Yallapp Studio. فعّل"],
      ["نعم، في كل الباقات ما عدا Starter. استقبل", "نعم، في كل باقات Yallapp Studio. استقبل"],
      ["في محرّر الصفحات يمكنك كتابة", "في محرر Studio يمكنك كتابة"],
      [
        "Starter هي تطبيق Android. وتضيف Growth تطبيق iOS والدفع بالبطاقة والشراء داخل التطبيق والعمل دون اتصال ونقاط الولاء، وعددًا أكبر من المستخدمين واللغات. وتضيف Pro عددًا غير محدود من المستخدمين وكل لغات التطبيق والمحادثة مع عملائك ودعمًا بأولوية. وتضيف Business مدير حساب مخصّصًا. وننشر",
        "يختلف من باقة إلى أخرى تطبيق iOS وأنواع المشاريع والحركة والقوالب وعدد صفحات Studio، وكذلك الحدود مثل مستخدمي التطبيق واللغات ومساحة الوسائط. وننشر",
      ],
      ["نعم، من باقة Growth فما فوق. أما Starter فتطبيق Android فقط. ولمشاريع Studio توضح [صفحة الأسعار](/pricing) الباقات التي تتضمنه.", "نعم، في الباقات التي تتضمّنه: توضّحها [صفحة الأسعار](/pricing)."],
    ],
    tr: [
      ["Yallapp'in yaptığı her uygulama türünü ve yalnızca Studio'nun sunduğu türleri:", "Mağaza, restoran, klinik ve akademi gibi her uygulama türünü ve daha büyük hizmetler için şunları:"],
      [". Yallapp Studio'da ", ". Ayrıca "],
      ["### Studio paketleri normal paketlerden nasıl farklı?", "### Yallapp Studio paketleri neler içerir?"],
      ["Ayrıdırlar. Bir Studio projesi Studio'nun kendi paketlerinden biriyle, normal bir uygulama ise normal bir paketle (Starter, Growth, Pro ya da Business) ödenir. Her Studio paketinde", "Her pakette"],
      [
        "### Normal bir uygulama için Studio gerekli mi?\n\nHayır. Normal uygulamalar sayfa düzenleyicilerini ve hazır tasarımlarını korur ve panelinizde kalır. Studio projeleriniz ise Studio'da, her biri kendi paneliyle ayrı tutulur. [Normal mi, Studio mu?](/compare/regular-vs-studio) sayfasına bakın.\n\n",
        "",
      ],
      ["demo uygulamalar da var; normal uygulamaların demoları ise [Demo](/demo) sayfasında.", "demo uygulamalar da var; daha fazlası [Demo](/demo) sayfasında."],
      ["App Store için iOS uygulaması Growth ve üzeri paketlerde gelir.", `App Store için iOS uygulaması ${IOS_PLANS.tr} gelir.`],
      ["Evet, Starter dışındaki her pakette. [Uygulama", "Evet, her Yallapp Studio paketinde. [Uygulama"],
      ["Evet, Starter dışındaki her pakette. Banka", "Evet, her Yallapp Studio paketinde. Banka"],
      ["Sayfa düzenleyicide sayfa metinlerinizi", "Studio düzenleyicisinde sayfa metinlerinizi"],
      [
        "Starter, Android uygulamasıdır. Growth; iOS uygulaması, kartla ödeme, uygulama içi satın alma, çevrimdışı mod, sadakat puanları ile daha fazla uygulama kullanıcısı ve dil ekler. Pro; sınırsız uygulama kullanıcısı, tüm uygulama dilleri, müşterilerinizle sohbet ve öncelikli destek ekler. Business size özel bir hesap yöneticisi ekler. Uygulamanızı",
        "iOS uygulaması, proje türleri, hareket, şablonlar ve Studio sayfası sayısı pakete göre değişir; uygulama kullanıcısı, dil ve medya alanı gibi sınırlar da. Uygulamanızı",
      ],
      ["Evet, Growth ve üzeri paketlerde. Starter yalnızca Android uygulamasıdır. Studio projelerinde hangi paketlerin içerdiğini [fiyatlar sayfası](/pricing) gösterir.", "Evet, onu içeren paketlerde: hangileri olduğunu [fiyatlar sayfası](/pricing) gösterir."],
    ],
  },
  "doc-getting-started": {
    en: [
      ["Choose what to make: a [Yallapp Studio](/docs/yallapp-studio) project, or [an app type](/docs/app-types) under **Other app types**.", "Choose what to make in [Yallapp Studio](/docs/yallapp-studio): it makes [every kind of app](/docs/app-types)."],
      ["Build your [pages and look](/docs/pages-and-look) and turn on", "Design your pages in [the Studio editor](/docs/studio-elements) and turn on"],
    ],
    ar: [
      ["اختر ما تصنعه: مشروعًا في [Yallapp Studio](/docs/yallapp-studio)، أو [نوع تطبيق](/docs/app-types) من **أنواع تطبيقات تانية**.", "اختر ما تصنعه في [Yallapp Studio](/docs/yallapp-studio): فهو يصنع [كل أنواع التطبيقات](/docs/app-types)."],
      ["ابنِ [صفحاتك ومظهرك](/docs/pages-and-look) وفعّل", "صمّم صفحاتك في [محرر Studio](/docs/studio-elements) وفعّل"],
    ],
    tr: [
      ["Ne yapacağınızı seçin: bir [Yallapp Studio](/docs/yallapp-studio) projesi ya da **Diğer uygulama türleri** altındaki [bir uygulama türü](/docs/app-types).", "[Yallapp Studio](/docs/yallapp-studio)'da ne yapacağınızı seçin: [her uygulama türünü](/docs/app-types) yapar."],
      ["[Sayfalarınızı ve görünümünüzü](/docs/pages-and-look) oluşturun ve", "Sayfalarınızı [Studio düzenleyicisinde](/docs/studio-elements) tasarlayın ve"],
    ],
  },
  "doc-create-account": {
    en: [
      ["Yallapp Studio's kinds of apps, from our real demos, come first, and the app editor's types are under **Other app types**.", "Yallapp Studio's kinds of apps, from our real demos."],
      [": Yallapp Studio's kinds of apps come first, and the app editor's types are under **Other app types** below them.", ", with Yallapp Studio's kinds of apps."],
    ],
    ar: [
      ["تأتي أولًا أنواع تطبيقات Yallapp Studio من عروضنا التجريبية الحقيقية، وأنواع محرر التطبيقات تحت **أنواع تطبيقات تانية**.", "أنواع تطبيقات Yallapp Studio من عروضنا التجريبية الحقيقية."],
      [": تأتي أنواع تطبيقات Yallapp Studio أولًا، وأنواع محرر التطبيقات تحت **أنواع تطبيقات تانية** أسفلها.", "، وفيها أنواع تطبيقات Yallapp Studio."],
    ],
    tr: [
      ["önce gerçek demolarımızla Yallapp Studio'nun uygulama türleri gelir, uygulama düzenleyicisinin türleri ise **Diğer uygulama türleri** altındadır.", "gerçek demolarımızla Yallapp Studio'nun uygulama türleri oradadır."],
      ["önce Yallapp Studio'nun uygulama türleri gelir, uygulama düzenleyicisinin türleri ise onların altında, **Diğer uygulama türleri** bölümündedir.", "Yallapp Studio'nun uygulama türleri oradadır."],
    ],
  },
  "doc-app-types": {
    en: [
      [
        "You choose it once, on the first page of **App setup**, and you can change it later. On a new account's first page, Yallapp Studio's kinds of apps come first, and these types are under **Other app types** below them.",
        "You choose it when you start your project in [Yallapp Studio](/docs/yallapp-studio), which makes all of these, and more, like delivery companies.",
      ],
    ],
    ar: [
      [
        "تختاره مرة واحدة، في الصفحة الأولى من **إعداد التطبيق**، ويمكنك تغييره لاحقًا. وفي الصفحة الأولى من حساب جديد تأتي أنواع تطبيقات Yallapp Studio أولًا، وهذه الأنواع تحت **أنواع تطبيقات تانية** أسفلها.",
        "تختاره عندما تبدأ مشروعك في [Yallapp Studio](/docs/yallapp-studio)، الذي يصنع كل هذه الأنواع وغيرها، مثل شركات التوصيل.",
      ],
    ],
    tr: [
      [
        "Onu bir kez, **Uygulama kurulumu**'nun ilk sayfasında seçersiniz ve daha sonra değiştirebilirsiniz. Yeni bir hesabın ilk sayfasında önce Yallapp Studio'nun uygulama türleri gelir; bu türler onların altında, **Diğer uygulama türleri** bölümündedir.",
        "Onu projenize [Yallapp Studio](/docs/yallapp-studio)'da başlarken seçersiniz; Studio bunların hepsini ve teslimat şirketleri gibi daha fazlasını yapar.",
      ],
    ],
  },
  "doc-restaurants": {
    en: [["Choose **Restaurant & café** on the first page of **App setup**, then **I don't have a website** on the Website step.", "Choose **Restaurant & café** when you start a project in [Yallapp Studio](/docs/yallapp-studio), then **No website: everything from here** as its content source."]],
    ar: [["اختر **مطعم ومقهى** في الصفحة الأولى من **إعداد التطبيق**، ثم **ليس لديّ موقع إلكتروني** في خطوة «الموقع الإلكتروني».", "اختر **مطعم ومقهى** عند بدء مشروع في [Yallapp Studio](/docs/yallapp-studio)، ثم **بدون موقع: كله من هنا** مصدرًا لمحتواه."]],
    tr: [["**Uygulama kurulumu**'nun ilk sayfasında **Restoran ve kafe**'yi, ardından Web sitesi adımında **Web sitem yok**'u seçin.", "[Yallapp Studio](/docs/yallapp-studio)'da projenize başlarken **Restoran ve kafe**'yi, ardından içerik kaynağı olarak **Web sitesi yok: her şey buradan**'ı seçin."]],
  },
  "doc-clinics": {
    en: [["Choose **Clinic** on the first page of **App setup**, then **I don't have a website** on the Website step.", "Choose **Clinic** when you start a project in [Yallapp Studio](/docs/yallapp-studio), then **No website: everything from here** as its content source."]],
    ar: [["اختر **عيادة** في الصفحة الأولى من **إعداد التطبيق**، ثم **ليس لديّ موقع إلكتروني** في خطوة «الموقع الإلكتروني».", "اختر **عيادة** عند بدء مشروع في [Yallapp Studio](/docs/yallapp-studio)، ثم **بدون موقع: كله من هنا** مصدرًا لمحتواه."]],
    tr: [["**Uygulama kurulumu**'nun ilk sayfasında **Klinik**'i, ardından Web sitesi adımında **Web sitem yok**'u seçin.", "[Yallapp Studio](/docs/yallapp-studio)'da projenize başlarken **Klinik**'i, ardından içerik kaynağı olarak **Web sitesi yok: her şey buradan**'ı seçin."]],
  },
  "doc-fitness": {
    en: [["Choose **Gym & fitness** on the first page of **App setup**, then **I don't have a website** on the Website step.", "Choose **Gym & fitness** when you start a project in [Yallapp Studio](/docs/yallapp-studio), then **No website: everything from here** as its content source."]],
    ar: [["اختر **صالة رياضية ولياقة** في الصفحة الأولى من **إعداد التطبيق**، ثم **ليس لديّ موقع إلكتروني** في خطوة «الموقع الإلكتروني».", "اختر **صالة رياضية ولياقة** عند بدء مشروع في [Yallapp Studio](/docs/yallapp-studio)، ثم **بدون موقع: كله من هنا** مصدرًا لمحتواه."]],
    tr: [["**Uygulama kurulumu**'nun ilk sayfasında **Spor salonu ve fitness**'ı, ardından Web sitesi adımında **Web sitem yok**'u seçin.", "[Yallapp Studio](/docs/yallapp-studio)'da projenize başlarken **Spor salonu ve fitness**'ı, ardından içerik kaynağı olarak **Web sitesi yok: her şey buradan**'ı seçin."]],
  },
  "doc-yallapp-studio": {
    en: [
      ["**Studio projects only** come first, then every kind of app.", "the kinds **For bigger services** come first, then every other kind of app."],
      ["travel companies, and Studio's own plans.", "travel companies, and Studio's plans."],
      ["every kind of app Yallapp makes, and the project types only Studio offers, like delivery companies.", "every kind of app, from shops and academies to delivery companies."],
      ["A delivery company's project is made in Studio only.", "A delivery company's app is made in Studio too."],
      ["the project types only Studio offers (such as", "the project types for bigger services (such as"],
      ["how its projects differ from regular apps, making", "what it makes, making"],
      ["lists your Studio projects, apart from your regular apps.", "lists your projects."],
      ["## Regular apps and Studio projects", "## What Studio makes"],
      ["- **Pages**: regular apps use the page editor, with its blocks and ready-made designs. Studio projects use the Studio editor, where any element goes anywhere.", "- **Pages**: you design them in the Studio editor, where any element goes anywhere, from a ready template or a blank page."],
      ["- **Plans**: they're separate. A regular app is paid on a regular plan (Starter, Growth, Pro or Business), and a Studio project on one of Studio's own plans.", "- **Plans**: each project has a plan of its own, one of Studio's: see the [pricing page](/pricing)."],
      ["- **In your account**: your regular apps stay in the dashboard; your Studio projects are in Studio, each with its own dashboard.", "- **In your account**: your projects are in Studio, each with its own dashboard."],
      [
        "Building, the setup steps and publishing on the app stores work the same way for both. Not sure which one to pick? See [Yallapp regular apps or Yallapp Studio](/compare/regular-vs-studio).",
        "The setup steps, building and publishing on the app stores work the same way for every kind of app: see [The setup steps](/docs/setup-steps).",
      ],
      ["where its content comes from, as for a regular app of the same kind.", "where its content comes from: your website, an online platform, your own API, or what you add in the dashboard."],
      ["with the same pages as a regular app of its kind.", "with the pages its kind of app needs."],
    ],
    ar: [
      ["تأتي **مشاريع Studio بس** أولًا، ثم كل أنواع التطبيقات.", "تأتي الأنواع **للأنشطة الكبيرة** أولًا، ثم كل الأنواع الأخرى."],
      ["وشركات السفر، وباقات Studio الخاصة.", "وشركات السفر، وباقات Studio."],
      ["كل أنواع التطبيقات التي يصنعها Yallapp، وأنواع المشاريع التي لا يقدّمها إلا Studio، مثل شركات التوصيل.", "كل أنواع التطبيقات، من المتاجر والأكاديميات إلى شركات التوصيل."],
      ["لا يُصنع مشروع شركة التوصيل إلا في Studio.", "يُصنع تطبيق شركة التوصيل في Studio أيضًا."],
      ["وأنواع المشاريع التي لا يقدّمها إلا Studio (مثل", "وأنواع المشاريع للخدمات الأكبر (مثل"],
      ["وكيف تختلف مشاريعه عن التطبيقات العادية، وإنشاء", "وما يصنعه، وإنشاء"],
      ["مشاريع Studio الخاصة بك منفصلةً عن تطبيقاتك العادية.", "كل مشاريعك."],
      ["## التطبيقات العادية ومشاريع Studio", "## ما يصنعه Studio"],
      ["- **الصفحات**: تستخدم التطبيقات العادية محرر الصفحات بأقسامه وتصاميمه الجاهزة. وتستخدم مشاريع Studio محرر Studio، حيث يوضع أي عنصر في أي مكان.", "- **الصفحات**: تصمّمها في محرر Studio، حيث يوضع أي عنصر في أي مكان، من قالب جاهز أو صفحة فارغة."],
      ["- **الباقات**: منفصلة. التطبيق العادي يُدفع على باقة عادية (Starter أو Growth أو Pro أو Business)، ومشروع Studio على إحدى باقات Studio الخاصة.", "- **الباقات**: لكل مشروع باقته الخاصة من باقات Studio: اطّلع على [صفحة الأسعار](/pricing)."],
      ["- **في حسابك**: تبقى تطبيقاتك العادية في لوحة التحكم، ومشاريع Studio في Studio، لكلٍّ منها لوحة تحكم خاصة.", "- **في حسابك**: مشاريعك في Studio، لكلٍّ منها لوحة تحكم خاصة."],
      [
        "أما البناء وخطوات الإعداد والنشر على متاجر التطبيقات فتعمل بالطريقة نفسها في الحالتين. لست متأكدًا أيّهما تختار؟ اطّلع على [تطبيقات Yallapp العادية أم Yallapp Studio](/compare/regular-vs-studio).",
        "أما خطوات الإعداد والبناء والنشر على متاجر التطبيقات فتعمل بالطريقة نفسها لكل أنواع التطبيقات: اطّلع على [خطوات الإعداد](/docs/setup-steps).",
      ],
      ["من أين يأتي محتواه، كما في التطبيق العادي من النوع نفسه.", "من أين يأتي محتواه: موقعك، أو منصة على الإنترنت، أو واجهتك البرمجية الخاصة، أو ما تضيفه في لوحة التحكم."],
      ["بالصفحات نفسها التي لتطبيق عادي من نوعه.", "بالصفحات التي يحتاجها نوعه."],
    ],
    tr: [
      ["Önce **Yalnızca Studio projeleri**, ardından her uygulama türü gelir.", "Önce **Daha büyük hizmetler için** olan türler, ardından diğer tüm türler gelir."],
      ["seyahat şirketleri ve Studio'nun kendi paketleri.", "seyahat şirketleri ve Studio paketleri."],
      ["Studio, Yallapp'in yaptığı her uygulama türünü ve teslimat şirketleri gibi yalnızca Studio'nun sunduğu proje türlerini yapar.", "Studio, mağazalardan ve akademilerden teslimat şirketlerine kadar her uygulama türünü yapar."],
      ["Bir teslimat şirketinin projesi yalnızca Studio'da yapılır.", "Bir teslimat şirketinin uygulaması da Studio'da yapılır."],
      ["yalnızca Studio'nun sunduğu proje türleri (teslimat", "daha büyük hizmetler için proje türleri (teslimat"],
      ["projeleri normal uygulamalardan nasıl ayrılır, proje", "neler yapar, proje"],
      ["Studio projelerinizi normal uygulamalarınızdan ayrı olarak listeler.", "projelerinizi listeler."],
      ["## Normal uygulamalar ve Studio projeleri", "## Studio neler yapar"],
      ["- **Sayfalar**: normal uygulamalar blokları ve hazır tasarımlarıyla sayfa düzenleyicisini kullanır. Studio projeleri, her öğenin her yere konabildiği Studio düzenleyicisini kullanır.", "- **Sayfalar**: onları her öğenin her yere konabildiği Studio düzenleyicisinde, hazır bir şablonla ya da boş bir sayfayla tasarlarsınız."],
      ["- **Paketler**: ayrıdır. Normal bir uygulama normal bir paketle (Starter, Growth, Pro ya da Business), bir Studio projesi ise Studio'nun kendi paketlerinden biriyle ödenir.", "- **Paketler**: her projenin Studio paketlerinden kendi paketi vardır: [fiyatlar sayfasına](/pricing) bakın."],
      ["- **Hesabınızda**: normal uygulamalarınız panelde kalır; Studio projeleriniz Studio'dadır, her birinin kendi paneliyle.", "- **Hesabınızda**: projeleriniz Studio'dadır, her birinin kendi paneliyle."],
      [
        "Derleme, kurulum adımları ve uygulama mağazalarında yayınlama ikisinde de aynı şekilde işler. Hangisini seçeceğinizden emin değil misiniz? [Yallapp normal uygulama mı, Yallapp Studio mu?](/compare/regular-vs-studio) sayfasına bakın.",
        "Kurulum adımları, derleme ve uygulama mağazalarında yayınlama her uygulama türünde aynı şekilde işler: [Kurulum adımları](/docs/setup-steps) sayfasına bakın.",
      ],
      ["içeriğin nereden geldiği, aynı türdeki normal bir uygulamada olduğu gibi.", "içeriğin nereden geldiği: web siteniz, çevrimiçi bir platform, kendi API'niz ya da panelde ekledikleriniz."],
      ["Projenin paneli, kendi türündeki normal bir uygulamayla aynı sayfalarla açılır.", "Projenin paneli, türünün ihtiyaç duyduğu sayfalarla açılır."],
    ],
  },
  "guide-install-plugin": CONTENT_SOURCE,
  "doc-shopify": CONTENT_SOURCE,
  "doc-ikas": CONTENT_SOURCE,
  "doc-ticimax": CONTENT_SOURCE,
  "doc-ideasoft": CONTENT_SOURCE,
  "doc-wix": CONTENT_SOURCE,
  "doc-salla": CONTENT_SOURCE,
  "doc-zid": CONTENT_SOURCE,
  "doc-teachable": CONTENT_SOURCE,
  "doc-thinkific": CONTENT_SOURCE,
  "doc-simplybook": CONTENT_SOURCE,
  "doc-content-sources": {
    en: [["On the **Website** step of App setup you choose", "On your project's **Content source** page in Yallapp Studio (the **Website** step of App setup) you choose"]],
    ar: [["في خطوة **الموقع الإلكتروني** من إعداد التطبيق، تختار", "في صفحة **مصدر المحتوى** لمشروعك في Yallapp Studio (خطوة **الموقع الإلكتروني** من إعداد التطبيق)، تختار"]],
    tr: [["Uygulama kurulumunun **Web sitesi** adımında, uygulamanızın", "Projenizin Yallapp Studio'daki **İçerik kaynağı** sayfasında (Uygulama kurulumunun **Web sitesi** adımı), uygulamanızın"]],
  },
  "guide-custom-api": {
    en: [
      ["The **Pages & look** editor in the Yallapp dashboard doesn't reach", "The Studio editor doesn't reach"],
      ["In your Yallapp dashboard, open **App setup** and the **Website** step.", "In your project's menu in Yallapp Studio, open **Content source** (the **Website** step of App setup)."],
    ],
    ar: [
      ["ولا يصل محرر **الصفحات والمظهر** في لوحة تحكم Yallapp إلى", "ولا يصل محرر Studio إلى"],
      ["في لوحة تحكم Yallapp، افتح **إعداد التطبيق** وخطوة **الموقع الإلكتروني**.", "في قائمة مشروعك في Yallapp Studio، افتح **مصدر المحتوى** (خطوة **الموقع الإلكتروني** من إعداد التطبيق)."],
    ],
    tr: [
      ["Yallapp panelindeki **Sayfalar ve görünüm** düzenleyicisi kendi", "Studio düzenleyicisi kendi"],
      ["Yallapp panelinizde **Uygulama kurulumu**'nu ve **Web sitesi** adımını açın.", "Yallapp Studio'da projenizin menüsünden **İçerik kaynağı**'nı (Uygulama kurulumunun **Web sitesi** adımı) açın."],
    ],
  },
  "doc-setup-steps": {
    en: [
      ["**App setup** in your dashboard takes you through five steps.", "**App setup**, under **Settings** in your project's menu in Yallapp Studio, takes you through five steps."],
      ["Your pages, the secondary color, corners and cards are set later in [Pages and look](/docs/pages-and-look).", "Your pages are designed later, in [the Studio editor](/docs/studio-elements)."],
    ],
    ar: [
      ["يأخذك **إعداد التطبيق** في لوحة التحكم عبر خمس خطوات.", "يأخذك **إعداد التطبيق** عبر خمس خطوات، وتجده في **الإعدادات** في قائمة مشروعك في Yallapp Studio."],
      ["أما صفحاتك واللون الثانوي والزوايا والبطاقات فتُضبط لاحقًا في [الصفحات والمظهر](/docs/pages-and-look).", "أما صفحاتك فتُصمَّم لاحقًا في [محرر Studio](/docs/studio-elements)."],
    ],
    tr: [
      ["Panelinizdeki **Uygulama kurulumu** sizi beş adımdan geçirir.", "**Uygulama kurulumu** sizi beş adımdan geçirir; Yallapp Studio'da projenizin menüsündeki **Ayarlar** onu açar."],
      ["Sayfalarınız, ikincil renk, köşeler ve kartlar daha sonra [Sayfalar ve görünüm](/docs/pages-and-look) bölümünde ayarlanır.", "Sayfalarınız daha sonra [Studio düzenleyicisinde](/docs/studio-elements) tasarlanır."],
    ],
  },
  "doc-pages-and-look": {
    en: [
      ["Build your app's pages with blocks, set the bottom tabs, choose the look", "For apps made with the regular editor: build your app's pages with blocks, set the bottom tabs, choose the look"],
      [
        "The **Pages & look** editor in your dashboard is where you build",
        "> This guide is for apps made with the regular editor. Starting now? Your app is made in Yallapp Studio: read [Yallapp Studio: design your app freely](/docs/yallapp-studio).\n\nThe **Pages & look** editor in your dashboard is where you build",
      ],
    ],
    ar: [
      ["ابنِ صفحات تطبيقك بالكتل، واضبط", "للتطبيقات المصنوعة بالمحرر العادي: ابنِ صفحات تطبيقك بالكتل، واضبط"],
      [
        "محرّر **الصفحات والمظهر** في لوحة التحكم هو المكان",
        "> هذا الدليل للتطبيقات المصنوعة بالمحرر العادي. تبدأ الآن؟ يُصنع تطبيقك في Yallapp Studio: اقرأ [Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio).\n\nمحرّر **الصفحات والمظهر** في لوحة التحكم هو المكان",
      ],
    ],
    tr: [
      ["Uygulamanızın sayfalarını bloklarla oluşturun, alt", "Normal düzenleyiciyle yapılan uygulamalar için: uygulamanızın sayfalarını bloklarla oluşturun, alt"],
      [
        "Panelinizdeki **Sayfalar ve görünüm** düzenleyicisi, uygulamanızın",
        "> Bu rehber, normal düzenleyiciyle yapılan uygulamalar içindir. Yeni mi başlıyorsunuz? Uygulamanız Yallapp Studio'da yapılır: [Yallapp Studio: uygulamanızı özgürce tasarlayın](/docs/yallapp-studio) rehberini okuyun.\n\nPanelinizdeki **Sayfalar ve görünüm** düzenleyicisi, uygulamanızın",
      ],
    ],
  },
  "doc-preview-your-app": {
    en: [
      ["The overview, every setup step and **Pages & look** have the same button.", "The overview and every setup step have the same button."],
      ["can show the draft from **Pages & look**: select **Draft from Pages & look** above the phone.", "can show the draft of your pages: select it above the phone."],
    ],
    ar: [
      ["ويوجد الزر نفسه في النظرة العامة وكل خطوة إعداد و**الصفحات والمظهر**.", "ويوجد الزر نفسه في النظرة العامة وكل خطوة إعداد."],
      ["يمكنها عرض المسودة من **الصفحات والمظهر**: اختر **المسودة من الصفحات والمظهر** فوق الهاتف.", "يمكنها عرض مسودة صفحاتك: اخترها فوق الهاتف."],
    ],
    tr: [
      ["Genel bakışta, her kurulum adımında ve **Sayfalar ve görünüm**'de de aynı düğme vardır.", "Genel bakışta ve her kurulum adımında da aynı düğme vardır."],
      ["uygulamalar **Sayfalar ve görünüm**'deki taslağı gösterebilir: telefonun üstündeki **Sayfalar ve görünüm'deki taslak**'ı seçin.", "uygulamalar sayfalarınızın taslağını gösterebilir: telefonun üstünden seçin."],
    ],
  },
  "doc-studio-templates": {
    en: [["on a card for each kind of app; the App editor's demos are apart, below.", "on a card for each kind of app."]],
    ar: [["في بطاقة لكل نوع من التطبيقات؛ أما عروض محرر التطبيق فمنفصلة في الأسفل.", "في بطاقة لكل نوع من التطبيقات."]],
    tr: [["her şablon ana sayfasının resmi ve adıyla; Uygulama düzenleyicisinin demoları ayrı olarak alttadır.", "her şablon ana sayfasının resmi ve adıyla."]],
  },
  "doc-languages": {
    en: [["in your dashboard (or **Pages & look › Languages**).", "in your dashboard."]],
    ar: [["في لوحة التحكم (أو **الصفحات والمظهر › اللغات**).", "في لوحة التحكم."]],
    tr: [["**Diller**'i (ya da **Sayfalar ve görünüm › Diller**'i) açın.", "**Diller**'i açın."]],
  },
  "doc-chat": {
    en: [["On the **Pro** and **Business** plans, and on every Yallapp Studio plan, your app", "On every Yallapp Studio plan, your app"]],
    ar: [["في باقتي **Pro** و**Business** وفي كل باقات Yallapp Studio يضم", "في كل باقات Yallapp Studio يضم"]],
    tr: [["**Pro** ve **Business** paketlerinde ve her Yallapp Studio paketinde uygulamanızda", "Her Yallapp Studio paketinde uygulamanızda"]],
  },
  "doc-analytics": {
    en: [["as long as your plan says: 3 months on Starter, 1 year on Growth, 2 years on Pro and 3 years on Business (your plan's details", "as long as your plan says (your plan's details"]],
    ar: [["التي تحددها باقتك: 3 أشهر في Starter، وسنة في Growth، وسنتان في Pro، و3 سنوات في Business (تذكر", "التي تحددها باقتك (تذكر"]],
    tr: [["boyunca saklanır: Starter'da 3 ay, Growth'ta 1 yıl, Pro'da 2 yıl ve Business'ta 3 yıl (süreyi", "boyunca saklanır (süreyi"]],
  },
  "doc-yallapp-business": {
    en: [
      ["(the Business plan, and Studio's Business plan when it includes one)", "(its plan says when it does)"],
      [" An app on a regular plan sees what Prime is, with a link to the website.", ""],
    ],
    ar: [
      ["(باقة Business، وباقة Business في Studio حين تتضمّنه)", "(توضّح باقته ذلك)"],
      [" ويرى التطبيق على باقة عادية ما هي برايم، مع رابط إلى الموقع.", ""],
    ],
    tr: [
      ["(Business paketi ve içerdiğinde Studio'nun Business paketi)", "(paketi bunu söyler)"],
      [" Normal bir paketteki uygulama Prime'ın ne olduğunu web sitesine bir bağlantıyla görür.", ""],
    ],
  },
  "guide-app-store": {
    en: [["The iOS app comes with the Growth plan and up, and we", `The iOS app comes with ${IOS_PLANS.en}, and we`]],
    ar: [["يأتي تطبيق iOS مع باقة Growth وما فوقها، ونرفع", `يأتي تطبيق iOS مع ${IOS_PLANS.ar}، ونرفع`]],
    tr: [["iOS uygulaması Growth ve üzeri paketlerle gelir;", `iOS uygulaması ${IOS_PLANS.tr} gelir;`]],
  },
  "doc-builds": {
    en: [
      ["come back as your draft on **Pages & look**, to check and publish.", "come back as your draft in the editor, to check and publish."],
      ["The iPhone app comes with the Growth plan and up, and needs", `The iPhone app comes with ${IOS_PLANS.en}, and needs`],
    ],
    ar: [
      ["إلى مسودتك في **الصفحات والمظهر** لتراجعها", "إلى مسودتك في المحرر لتراجعها"],
      ["يأتي تطبيق iPhone مع باقة Growth وما فوقها، ويحتاج", `يأتي تطبيق iPhone مع ${IOS_PLANS.ar}، ويحتاج`],
    ],
    tr: [
      ["sayfalar **Sayfalar ve görünüm**'deki taslağınıza döner;", "sayfalar düzenleyicideki taslağınıza döner;"],
      ["iPhone uygulaması Growth ve üzeri paketlerle gelir ve Yayın", `iPhone uygulaması ${IOS_PLANS.tr} gelir ve Yayın`],
    ],
  },
  "guide-release-update": {
    en: [["From Growth up, a new build starts", "On every Yallapp Studio plan, a new build starts"]],
    ar: [["وبدءًا من باقة Growth، يبدأ", "وفي كل باقات Yallapp Studio، يبدأ"]],
    tr: [["Growth ve üzerinde uygulamanızın", "Her Yallapp Studio paketinde uygulamanızın"]],
  },
  "guide-store-rejection": {
    en: [["Build your home page with blocks in [Pages and look](/docs/pages-and-look),", "Design your home page in [the Studio editor](/docs/studio-elements),"]],
    ar: [["ابنِ صفحتك الرئيسية بالكتل في [الصفحات والمظهر](/docs/pages-and-look)،", "صمّم صفحتك الرئيسية في [محرر Studio](/docs/studio-elements)،"]],
    tr: [["Ana sayfanızı [Sayfalar ve görünüm](/docs/pages-and-look) bölümünde bloklarla oluşturun", "Ana sayfanızı [Studio düzenleyicisinde](/docs/studio-elements) tasarlayın"]],
  },
  "doc-store-orders": {
    en: [["On every plan but Starter, give your customers points", "On every Yallapp Studio plan, give your customers points"]],
    ar: [["في كل الباقات ما عدا Starter، امنح", "في كل باقات Yallapp Studio، امنح"]],
    tr: [["Starter dışındaki tüm paketlerde müşterilerinize", "Tüm Yallapp Studio paketlerinde müşterilerinize"]],
  },
  "doc-card-payments": {
    en: [["Card payments come with every plan but Starter.", "Card payments come with every Yallapp Studio plan."]],
    ar: [["ويأتي الدفع بالبطاقة مع كل باقة ما عدا Starter.", "ويأتي الدفع بالبطاقة مع كل باقات Yallapp Studio."]],
    tr: [["Kartla ödeme, Starter dışındaki her pakette vardır.", "Kartla ödeme her Yallapp Studio paketinde vardır."]],
  },
  "doc-in-app-purchases": {
    en: [["It comes with every plan but Starter, for academies", "It comes with every Yallapp Studio plan, for academies"]],
    ar: [["وهي متاحة في كل الباقات ما عدا Starter، للأكاديميات", "وهي متاحة في كل باقات Yallapp Studio، للأكاديميات"]],
    tr: [["Starter dışındaki tüm paketlerde, kursları", "Tüm Yallapp Studio paketlerinde, kursları"]],
  },
  "doc-courses": {
    en: [["which come with every plan but Starter, courses", "which come with every Yallapp Studio plan, courses"]],
    ar: [["المتاح في كل باقة ما عدا Starter، تُشترى", "المتاح في كل باقات Yallapp Studio، تُشترى"]],
    tr: [["Starter dışındaki her pakette bulunan [uygulama", "Her Yallapp Studio paketinde bulunan [uygulama"]],
  },
  "doc-news": {
    en: [["Change it on **Pages & look**: list blocks can show the latest articles, a section's, the top stories or articles you pick.", "Change it in the editor: a list can show your latest articles, or one section's."]],
    ar: [["غيّرها في **الصفحات والمظهر**: يمكن لكتل القوائم أن تعرض أحدث المقالات، أو مقالات قسم، أو أبرز الأخبار، أو مقالات تختارها.", "غيّرها في المحرر: يمكن للقائمة أن تعرض أحدث مقالاتك، أو مقالات قسم واحد."]],
    tr: [["Bunu **Sayfalar ve görünüm**'de değiştirin: liste blokları en yeni makaleleri, bir bölümün makalelerini, manşetleri ya da seçtiğiniz makaleleri gösterebilir.", "Bunu düzenleyicide değiştirin: bir liste en yeni makalelerinizi ya da bir bölümün makalelerini gösterebilir."]],
  },
  "doc-events": {
    en: [["Change it on **Pages & look**: list blocks can show your next events or events you pick.", "Change it in the editor: a list can show your events."]],
    ar: [["غيّرها في **الصفحات والمظهر**: يمكن لكتل القوائم أن تعرض فعالياتك القادمة أو فعاليات تختارها.", "غيّرها في المحرر: يمكن للقائمة أن تعرض فعالياتك."]],
    tr: [["Bunu **Sayfalar ve görünüm**'de değiştirin: liste blokları sıradaki etkinliklerinizi ya da seçtiğiniz etkinlikleri gösterebilir.", "Bunu düzenleyicide değiştirin: bir liste etkinliklerinizi gösterebilir."]],
  },
  "doc-plans-and-billing": {
    en: [
      ["The Starter, Growth, Pro and Business plans, changing plans,", "Yallapp Studio's plans, changing plans,"],
      ["## The four plans", "## What each plan includes"],
      [
        "- **Starter**: the Android app for Google Play, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, with one content source.",
        "- **Every plan**: the Studio editor, the Android app for Google Play, Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps, push notifications, card payments in the app, chat, loyalty points, offline mode and automatic rebuilds.",
      ],
      ["- **Growth**: adds the iOS app for the App Store, more app users and languages, card payments in the app, offline mode and automatic rebuilds.", "- **On the plans that include it**: the iOS app for the App Store."],
      ["- **Pro**: adds unlimited app users, every language and chat, with priority support.", "- **By plan**: the kinds of projects, like delivery companies and schools, and motion and Studio's templates."],
      ["- **Business**: everything in Pro, with a dedicated account manager and custom features on request.", "- **Limits by plan**: Studio pages, app users, languages and media storage."],
      ["on Google Play, and on the App Store from Growth up.", "on Google Play and, with an iOS app, on the App Store."],
      [
        "## Yallapp Studio's plans\n\nThese four plans are for regular apps. Projects made in Yallapp Studio are paid on Studio's own plans, apart from these: a Studio project can't be on Starter, Growth, Pro or Business, and a regular app can't be on a Studio plan. See [Yallapp Studio](/docs/yallapp-studio).",
        "If you already have an app with us, it keeps its plan and its price: they're on its **Plan** page.",
      ],
    ],
    ar: [
      ["باقات Starter وGrowth وPro وBusiness، وتغيير الباقة،", "باقات Yallapp Studio، وتغيير الباقة،"],
      ["## الباقات الأربع", "## ما تتضمّنه كل باقة"],
      [
        "- **Starter**: تطبيق Android لمتاجر Google Play وSamsung Galaxy Store وHuawei AppGallery وXiaomi GetApps، ومصدر محتوى واحد.",
        "- **كل باقة**: محرر Studio، وتطبيق Android لمتاجر Google Play وSamsung Galaxy Store وHuawei AppGallery وXiaomi GetApps، والإشعارات الفورية، والدفع بالبطاقة في التطبيق، والمحادثات، ونقاط الولاء، ووضع العمل دون اتصال، وإعادة البناء التلقائية.",
      ],
      ["- **Growth**: تضيف تطبيق iOS لمتجر App Store، ومستخدمين ولغات أكثر، والدفع بالبطاقة في التطبيق، ووضع العمل دون اتصال، وإعادة البناء التلقائية.", "- **في الباقات التي تتضمّنه**: تطبيق iOS لمتجر App Store."],
      ["- **Pro**: تضيف عددًا غير محدود من مستخدمي التطبيق، وكل اللغات، والمحادثات، مع دعم ذي أولوية.", "- **حسب الباقة**: أنواع المشاريع، مثل شركات التوصيل والمدارس، والحركة وقوالب Studio."],
      ["- **Business**: كل ما في Pro، مع مدير حساب مخصّص وميزات خاصة عند الطلب.", "- **حدود كل باقة**: صفحات Studio، ومستخدمو التطبيق، واللغات، ومساحة الوسائط."],
      ["على Google Play، وعلى App Store ابتداءً من Growth.", "على Google Play، وعلى App Store مع تطبيق iOS."],
      [
        "## باقات Yallapp Studio\n\nهذه الباقات الأربع للتطبيقات العادية. أما المشاريع المصنوعة في Yallapp Studio فتُدفع على باقات Studio الخاصة، المنفصلة عن هذه: لا يمكن أن يكون مشروع Studio على Starter أو Growth أو Pro أو Business، ولا أن يكون تطبيق عادي على باقة من باقات Studio. اطّلع على [Yallapp Studio](/docs/yallapp-studio).",
        "وإن كان لديك تطبيق معنا بالفعل، فإنه يحتفظ بباقته وسعره: تجدهما في صفحة **الباقة** الخاصة به.",
      ],
    ],
    tr: [
      ["Starter, Growth, Pro ve Business paketleri, paket değiştirme,", "Yallapp Studio paketleri, paket değiştirme,"],
      ["## Dört paket", "## Her paket neler içerir"],
      [
        "- **Starter**: Google Play, Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps için Android uygulaması ve bir içerik kaynağı.",
        "- **Her pakette**: Studio düzenleyicisi, Google Play, Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps için Android uygulaması, anlık bildirimler, uygulamada kartla ödemeler, sohbet, sadakat puanları, çevrimdışı mod ve otomatik yeniden derlemeler.",
      ],
      ["- **Growth**: App Store için iOS uygulaması, daha fazla uygulama kullanıcısı ve dil, uygulamada kartla ödemeler, çevrimdışı mod ve otomatik yeniden derlemeler ekler.", "- **Onu içeren paketlerde**: App Store için iOS uygulaması."],
      ["- **Pro**: sınırsız uygulama kullanıcısı, tüm diller ve sohbet ekler; öncelikli destekle.", "- **Pakete göre**: teslimat şirketleri ve okullar gibi proje türleri, hareket ve Studio şablonları."],
      ["- **Business**: Pro'daki her şey, size özel bir hesap yöneticisi ve istek üzerine özel özelliklerle.", "- **Pakete göre sınırlar**: Studio sayfaları, uygulama kullanıcıları, diller ve medya alanı."],
      ["Google Play'de, Growth'tan itibaren App Store'da da biz yayınlarız.", "Google Play'de, iOS uygulaması varsa App Store'da da biz yayınlarız."],
      [
        "## Yallapp Studio paketleri\n\nBu dört paket normal uygulamalar içindir. Yallapp Studio'da yapılan projeler bunlardan ayrı, Studio'nun kendi paketleriyle ödenir: bir Studio projesi Starter, Growth, Pro ya da Business'ta olamaz, normal bir uygulama da bir Studio paketinde olamaz. Bkz. [Yallapp Studio](/docs/yallapp-studio).",
        "Bizimle zaten bir uygulamanız varsa paketi ve fiyatı aynı kalır: ikisi de uygulamanın **Paket** sayfasındadır.",
      ],
    ],
  },
  "doc-multi-vendor": {
    en: [["project, on Studio's own plans.", "project, on one of Studio's plans."]],
    ar: [["على باقات Studio الخاصة.", "على إحدى باقات Studio."]],
    tr: [["projesidir ve Studio'nun kendi paketlerindedir.", "projesidir ve Studio paketlerinden biriyle ödenir."]],
  },
  "doc-several-apps": {
    en: [["You can have one app on Starter and another on Pro.", "Two apps can be on two different plans."]],
    ar: [["ويمكن أن يكون لديك تطبيق على Starter وآخر على Pro.", "ويمكن أن يكون لديك تطبيقان على باقتين مختلفتين."]],
    tr: [["Bir uygulamanız Starter'da, diğeri Pro'da olabilir.", "İki uygulamanız iki ayrı pakette olabilir."]],
  },
  "doc-team": {
    en: [["**App setup**, **Pages & look**, **Languages**,", "**App setup**, **Languages**,"]],
    ar: [["**إعداد التطبيق** و**الصفحات والمظهر** و**اللغات**", "**إعداد التطبيق** و**اللغات**"]],
    tr: [["**Uygulama kurulumu**, **Sayfalar ve görünüm**, **Diller**,", "**Uygulama kurulumu**, **Diller**,"]],
  },
};
