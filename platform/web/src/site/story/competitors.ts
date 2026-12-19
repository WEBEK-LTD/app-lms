import type { Lang } from "@/i18n";
import type { StoryId } from "./types";

/**
 * The comparison on each story page: companies that make and sell such
 * apps (SaaS builders, white-label and clone-script vendors), what their own
 * sites say, checked on 10 November 2026 (the academy's on 12 November,
 * 131.40 the flower shop's on 14 November), with the pages it comes from.
 * Only rows their sites state plainly: which apps come with it, whether the
 * apps carry the client's own name, how it is priced, whether prices are
 * published, and whether Arabic is stated. No prices are quoted (several
 * vendors give different ones on their own pages). Fair and factual: where
 * a site says nothing, the cell says "not stated".
 */

type Cell = Record<Lang, string>;

export interface CompareColumn {
  name: string;
  kind: Cell;
  apps: Cell;
  ownName: Cell;
  pricing: Cell;
  published: Cell;
  arabic: Cell;
  /** The vendor's own pages these come from. */
  sources: string[];
}

const NOT_STATED: Cell = { en: "Not stated", ar: "غير مذكور", tr: "Belirtilmemiş" };
const YES_PUBLISHED: Cell = { en: "Yes", ar: "نعم", tr: "Evet" };
const NOT_PUBLISHED: Cell = { en: "No, on request", ar: "لا، عند الطلب", tr: "Hayır, talep üzerine" };

const SAAS: Cell = { en: "Subscription software", ar: "برنامج باشتراك", tr: "Abonelikli yazılım" };
const SCRIPT: Cell = { en: "Source code to buy and run", ar: "شيفرة مصدرية تُشترى وتُشغَّل", tr: "Satın alınıp çalıştırılan kaynak kod" };
const CLONE: Cell = { en: "White-label and clone apps", ar: "تطبيقات جاهزة بعلامتك أو مستنسخة", tr: "Beyaz etiketli ve klon uygulamalar" };
const QUOTE: Cell = { en: "Quote per project", ar: "عرض سعر لكل مشروع", tr: "Proje başına teklif" };

const COLUMNS = {
  classera: {
    name: "Classera",
    kind: SAAS,
    apps: { en: "One app with a view for each role; fees, bus and pick-up services", ar: "تطبيق واحد بواجهة لكل دور؛ وخدمات للرسوم والحافلة والاستلام", tr: "Her rol için bir görünümlü tek uygulama; ücret, servis ve teslim alma hizmetleri" },
    ownName: { en: "Not stated; its store app is listed as Classera", ar: "غير مذكور؛ تطبيقه في المتجر باسم Classera", tr: "Belirtilmemiş; mağazadaki uygulaması Classera adıyla" },
    pricing: { en: "Demo or trial first; the fees service is a subscription", ar: "عرض توضيحي أو تجربة أولًا؛ وخدمة الرسوم باشتراك", tr: "Önce demo veya deneme; ücret hizmeti abonelikle" },
    published: NOT_PUBLISHED,
    arabic: { en: "Yes: an Arabic site and app listing", ar: "نعم: موقع وصفحة تطبيق بالعربية", tr: "Evet: Arapça site ve uygulama sayfası" },
    sources: ["https://classera.com/en/company/new_release/", "https://classera.com/en/products/c-pay/", "https://classera.com/ar/requestdemo/"],
  },
  fedena: {
    name: "Fedena",
    kind: SAAS,
    apps: { en: "Apps for parents, teachers and students, with an administrator view", ar: "تطبيقات لأولياء الأمور والمعلمين والطلاب، مع واجهة للإدارة", tr: "Veliler, öğretmenler ve öğrenciler için uygulamalar, yönetici görünümüyle" },
    ownName: { en: "Yes, stated: apps in the school's brand", ar: "نعم، مذكور: تطبيقات بعلامة المدرسة", tr: "Evet, belirtilmiş: okulun markasıyla uygulamalar" },
    pricing: { en: "Yearly subscription; cost depends on the plugins chosen", ar: "اشتراك سنوي؛ والتكلفة بحسب الإضافات المختارة", tr: "Yıllık abonelik; maliyet seçilen eklentilere göre" },
    published: { en: "Yes, for its plans; the mobile app's price not shown", ar: "نعم لباقاته؛ وسعر تطبيق الهاتف غير معروض", tr: "Paketleri için evet; mobil uygulamanın fiyatı gösterilmiyor" },
    arabic: { en: "Arabic listed; right to left stated for the web product", ar: "العربية مذكورة؛ والاتجاه من اليمين لليسار مذكور لنسخة الويب", tr: "Arapça listede; sağdan sola web ürünü için belirtilmiş" },
    sources: ["https://fedena.com/pricing-and-plans", "https://fedena.com/mobile_app", "https://fedena.com/101-reasons"],
  },
  myclassboard: {
    name: "MyClassboard",
    kind: SAAS,
    apps: { en: "Teacher, parent, transport and school admin apps", ar: "تطبيقات للمعلم وولي الأمر والنقل وإدارة المدرسة", tr: "Öğretmen, veli, ulaşım ve okul yönetimi uygulamaları" },
    ownName: { en: "The school's logo inside its apps; an own store listing not stated", ar: "شعار المدرسة داخل تطبيقاته؛ ولا ذكر لصفحة متجر باسمها", tr: "Okulun logosu uygulamalarının içinde; ayrı mağaza sayfası belirtilmemiş" },
    pricing: { en: "Not published; apps included with the licence", ar: "غير منشور؛ والتطبيقات ضمن الترخيص", tr: "Yayınlanmamış; uygulamalar lisansa dahil" },
    published: NOT_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://www.myclassboard.com/mobile-apps/", "https://www.myclassboard.com/why-myclassboard/"],
  },
  eschool: {
    name: "WRTeam eSchool",
    kind: SCRIPT,
    apps: { en: "Student and parent app, teacher and staff app, web admin", ar: "تطبيق للطالب وولي الأمر، وتطبيق للمعلم والموظفين، ولوحة ويب", tr: "Öğrenci ve veli uygulaması, öğretmen ve personel uygulaması, web yönetimi" },
    ownName: { en: "You rebrand it and publish it yourself", ar: "تغيّر علامته وتنشره بنفسك", tr: "Markasını siz değiştirip kendiniz yayınlarsınız" },
    pricing: { en: "One-time licence; hosting and publishing are yours", ar: "ترخيص لمرة واحدة؛ والاستضافة والنشر عليك", tr: "Tek seferlik lisans; barındırma ve yayın sizde" },
    published: YES_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://marketplace.wrteam.in/products/eschool-saas-multi-school-management-erp"],
  },
  appscrip: {
    name: "Appscrip",
    kind: CLONE,
    apps: { en: "Rider app, driver app, dispatch console, admin panel", ar: "تطبيق للراكب، وتطبيق للسائق، ولوحة توزيع، ولوحة إدارة", tr: "Yolcu uygulaması, sürücü uygulaması, sevk konsolu, yönetim paneli" },
    ownName: { en: "Yes, white-label; store submission in its process", ar: "نعم، بعلامتك؛ والنشر في المتاجر ضمن خطواته", tr: "Evet, beyaz etiket; mağaza gönderimi sürecinde" },
    pricing: { en: "Project price; add-on modules priced separately", ar: "سعر للمشروع؛ والوحدات الإضافية بسعر منفصل", tr: "Proje fiyatı; ek modüller ayrı fiyatlı" },
    published: { en: "Starting prices, different on different pages", ar: "أسعار بداية تختلف من صفحة لأخرى", tr: "Sayfadan sayfaya değişen başlangıç fiyatları" },
    arabic: { en: "Arabic and English stated on its Dubai pages", ar: "العربية والإنجليزية مذكورتان في صفحات دبي", tr: "Dubai sayfalarında Arapça ve İngilizce belirtilmiş" },
    sources: ["https://appscrip.com/uber-clone/", "https://appscrip.com/white-label-taxi-app/", "https://appscrip.com/blog/taxi-app-development-dubai/"],
  },
  onde: {
    name: "Onde",
    kind: SAAS,
    apps: { en: "Passenger and driver apps, dispatch and admin panels", ar: "تطبيقا الراكب والسائق، ولوحتا التوزيع والإدارة", tr: "Yolcu ve sürücü uygulamaları, sevk ve yönetim panelleri" },
    ownName: { en: "Yes, white-label; Onde publishes the apps", ar: "نعم، بعلامتك؛ وOnde تنشر التطبيقات", tr: "Evet, beyaz etiket; uygulamaları Onde yayınlar" },
    pricing: { en: "Setup fee, then a monthly fee or a share of revenue", ar: "رسوم تأسيس، ثم رسوم شهرية أو نسبة من الإيراد", tr: "Kurulum ücreti, sonra aylık ücret veya gelir payı" },
    published: { en: "Some, on its blog pages", ar: "بعضها، في صفحات مدونته", tr: "Bazıları, blog sayfalarında" },
    arabic: NOT_STATED,
    sources: ["https://onde.app/blog/how-to-start-taxi-business-initial-costs", "https://onde.app/blog/startups/best-white-label-ride-hailing-apps-2025"],
  },
  apporio: {
    name: "Apporio",
    kind: CLONE,
    apps: { en: "User app, driver app, admin and dispatcher panels", ar: "تطبيق للمستخدم، وتطبيق للسائق، ولوحتا الإدارة والتوزيع", tr: "Kullanıcı uygulaması, sürücü uygulaması, yönetim ve sevk panelleri" },
    ownName: { en: "Yes; its team publishes the apps", ar: "نعم؛ وفريقه ينشر التطبيقات", tr: "Evet; uygulamaları ekibi yayınlar" },
    pricing: QUOTE,
    published: NOT_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://www.apporio.com/product/apporio-taxi-uber-clone-script", "https://www.apporio.com/product/super-app-development"],
  },
  codebrewRides: {
    name: "Code Brew Labs",
    kind: { en: "Agency with ready-made clone apps", ar: "وكالة بتطبيقات مستنسخة جاهزة", tr: "Hazır klon uygulamaları olan ajans" },
    apps: { en: "Customer and driver apps, admin and dispatcher dashboard", ar: "تطبيقا العميل والسائق، ولوحة الإدارة والتوزيع", tr: "Müşteri ve sürücü uygulamaları, yönetim ve sevk paneli" },
    ownName: { en: "White-label apps; store listing not stated", ar: "تطبيقات بعلامتك؛ ولا ذكر لصفحة المتجر", tr: "Beyaz etiketli uygulamalar; mağaza sayfası belirtilmemiş" },
    pricing: QUOTE,
    published: { en: "Estimates on its articles only", ar: "تقديرات في مقالاته فقط", tr: "Yalnızca makalelerinde tahminler" },
    arabic: NOT_STATED,
    sources: ["https://www.code-brew.com/uber-clone/", "https://www.code-brew.com/how-much-is-the-cost-for-taxi-app-development/"],
  },
  tookan: {
    name: "Tookan",
    kind: SAAS,
    apps: { en: "Driver app and dashboard; a customer app on some tiers", ar: "تطبيق للسائق ولوحة؛ وتطبيق للعميل في بعض الباقات", tr: "Sürücü uygulaması ve panel; bazı paketlerde müşteri uygulaması" },
    ownName: { en: "On paid tiers; its terms say the apps stay Tookan's property", ar: "في باقات مدفوعة؛ وشروطه تقول إن التطبيقات تبقى ملكًا لـ Tookan", tr: "Ücretli paketlerde; şartlarına göre uygulamalar Tookan'ın mülkü kalır" },
    pricing: { en: "Monthly, with a fee per task over the plan", ar: "شهري، مع رسوم لكل مهمة فوق الباقة", tr: "Aylık, paketi aşan her görev için ücret" },
    published: YES_PUBLISHED,
    arabic: { en: "Arabic listed for the driver app", ar: "العربية مذكورة لتطبيق السائق", tr: "Sürücü uygulaması için Arapça listede" },
    sources: ["https://jungleworks.com/tookan/pricing/", "https://jungleworks.com/tookan/terms-of-service/", "https://help.jungleworks.com/knowledge-base/languages-supported/"],
  },
  shipday: {
    name: "Shipday",
    kind: SAAS,
    apps: { en: "Driver app, dispatch and tracking page; no customer ordering app", ar: "تطبيق للسائق ولوحة توزيع وصفحة تتبع؛ بلا تطبيق طلب للعملاء", tr: "Sürücü uygulaması, sevk ve takip sayfası; müşteri sipariş uygulaması yok" },
    ownName: { en: "Your brand inside the Shipday Driver app and on tracking", ar: "علامتك داخل تطبيق Shipday Driver وفي التتبع", tr: "Markanız Shipday Driver uygulamasının içinde ve takipte" },
    pricing: { en: "Monthly, with a fee per order over the plan", ar: "شهري، مع رسوم لكل طلب فوق الباقة", tr: "Aylık, paketi aşan her sipariş için ücret" },
    published: YES_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://www.shipday.com/pricing", "https://www.shipday.com/features/branded-tracking-and-customer-communication"],
  },
  onfleet: {
    name: "Onfleet",
    kind: SAAS,
    apps: { en: "Driver app, dispatcher dashboard, tracking page", ar: "تطبيق للسائق، ولوحة للموزّع، وصفحة تتبع", tr: "Sürücü uygulaması, sevk paneli, takip sayfası" },
    ownName: { en: "The tracking page only; its apps keep Onfleet's name", ar: "صفحة التتبع فقط؛ وتطبيقاته تبقى باسم Onfleet", tr: "Yalnızca takip sayfası; uygulamaları Onfleet adını taşır" },
    pricing: { en: "Monthly, with a fee per delivery over the plan", ar: "شهري، مع رسوم لكل توصيلة فوق الباقة", tr: "Aylık, paketi aşan her teslimat için ücret" },
    published: YES_PUBLISHED,
    arabic: { en: "Yes, in the driver app", ar: "نعم، في تطبيق السائق", tr: "Evet, sürücü uygulamasında" },
    sources: ["https://onfleet.com/pricing", "https://onfleet.com/blog/frequently-asked-questions-about-onfleet/", "https://support.onfleet.com/hc/en-us/articles/360023910491-Driver-Settings"],
  },
  apporioDelivery: {
    name: "Apporio",
    kind: CLONE,
    apps: { en: "Customer app, delivery partner app, admin panel", ar: "تطبيق للعميل، وتطبيق للمندوب، ولوحة إدارة", tr: "Müşteri uygulaması, teslimat ortağı uygulaması, yönetim paneli" },
    ownName: { en: "Yes, under your store account", ar: "نعم، في حسابك على المتجر", tr: "Evet, mağaza hesabınızda" },
    pricing: { en: "One-time payment, by quote", ar: "دفعة واحدة، بعرض سعر", tr: "Tek seferlik ödeme, teklifle" },
    published: NOT_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://www.apporio.com/product/logistics-app-development", "https://www.apporio.com/product/delivery-app-development"],
  },
  yelo: {
    name: "Yelo",
    kind: SAAS,
    apps: { en: "Customer apps; vendor and driver apps on higher tiers", ar: "تطبيقات للعملاء؛ وتطبيقات للمتاجر والسائقين في باقات أعلى", tr: "Müşteri uygulamaları; satıcı ve sürücü uygulamaları üst paketlerde" },
    ownName: { en: "Depends on the tier", ar: "بحسب الباقة", tr: "Pakete göre" },
    pricing: { en: "Monthly tiers; a fee per order over the plan", ar: "باقات شهرية؛ ورسوم لكل طلب فوق الباقة", tr: "Aylık paketler; paketi aşan her sipariş için ücret" },
    published: YES_PUBLISHED,
    arabic: { en: "Right to left stated; Arabic checkout shown", ar: "الاتجاه من اليمين لليسار مذكور؛ ودفع بالعربية معروض", tr: "Sağdan sola belirtilmiş; Arapça ödeme gösterilmiş" },
    sources: ["https://jungleworks.com/yelo/pricing/", "https://jungleworks.com/yelo/online-marketplace-software/", "https://help.jungleworks.com/yelo/whats-new/"],
  },
  enatega: {
    name: "Enatega",
    kind: { en: "One-time licence", ar: "ترخيص لمرة واحدة", tr: "Tek seferlik lisans" },
    apps: { en: "Customer, rider and vendor apps, web dashboard, admin", ar: "تطبيقات للعميل والمندوب والمتجر، ولوحة ويب، وإدارة", tr: "Müşteri, kurye ve satıcı uygulamaları, web paneli, yönetim" },
    ownName: { en: "Yes; publishing included on its higher plan", ar: "نعم؛ والنشر ضمن باقته الأعلى", tr: "Evet; yayın üst paketine dahil" },
    pricing: { en: "One-time payment, no commission on orders", ar: "دفعة واحدة، بلا عمولة على الطلبات", tr: "Tek seferlik ödeme, siparişlerden komisyon yok" },
    published: { en: "No, quoted on a call", ar: "لا، يُعرض السعر في مكالمة", tr: "Hayır, görüşmede teklif" },
    arabic: { en: "Yes, Arabic right to left", ar: "نعم، العربية من اليمين لليسار", tr: "Evet, sağdan sola Arapça" },
    sources: ["https://enatega.com/", "https://enatega.com/enatega-multivendor-one-time-license-marketplace/", "https://enatega.com/yalla-delivery/"],
  },
  deonde: {
    name: "Deonde",
    kind: SAAS,
    apps: { en: "Customer, driver and partner apps, admin, ordering website", ar: "تطبيقات للعميل والسائق والشريك، وإدارة، وموقع للطلب", tr: "Müşteri, sürücü ve iş ortağı uygulamaları, yönetim, sipariş sitesi" },
    ownName: { en: "Yes, for a one-time fee per app", ar: "نعم، برسوم لمرة واحدة لكل تطبيق", tr: "Evet, uygulama başına tek seferlik ücretle" },
    pricing: { en: "Monthly, no commission; a fee per order over the plan", ar: "شهري بلا عمولة؛ ورسوم لكل طلب فوق الباقة", tr: "Aylık, komisyonsuz; paketi aşan her sipariş için ücret" },
    published: YES_PUBLISHED,
    arabic: { en: "Yes, Arabic and right to left", ar: "نعم، العربية ومن اليمين لليسار", tr: "Evet, Arapça ve sağdan sola" },
    sources: ["https://deonde.co/pricing.shtml", "https://deonde.co/faq.shtml", "https://deonde.co/talabat-alternative.shtml"],
  },
  sixammart: {
    name: "6amMart",
    kind: SCRIPT,
    apps: { en: "Customer app, admin and store panels; store and delivery apps sold separately", ar: "تطبيق للعميل ولوحتا الإدارة والمتجر؛ وتطبيقا المتجر والتوصيل يُباعان منفصلين", tr: "Müşteri uygulaması, yönetim ve mağaza panelleri; mağaza ve teslimat uygulamaları ayrı satılır" },
    ownName: { en: "You rebrand it; publishing is a paid extra", ar: "تغيّر علامته بنفسك؛ والنشر خدمة مدفوعة إضافية", tr: "Markasını siz değiştirirsiniz; yayın ücretli ek hizmet" },
    pricing: { en: "One-time licences, paid installation optional", ar: "تراخيص لمرة واحدة، والتثبيت المدفوع اختياري", tr: "Tek seferlik lisanslar, ücretli kurulum isteğe bağlı" },
    published: YES_PUBLISHED,
    arabic: { en: "Right to left stated", ar: "الاتجاه من اليمين لليسار مذكور", tr: "Sağdan sola belirtilmiş" },
    sources: ["https://6ammart.app/pricing/", "https://6ammart.app/features/", "https://6ammart.app/installation/"],
  },
  // The academy story, checked on 12 November 2026.
  kajabi: {
    name: "Kajabi",
    kind: SAAS,
    apps: { en: "Its website and the Kajabi app; an app under your brand as an extra", ar: "موقعها وتطبيق Kajabi؛ وتطبيق بعلامتك كإضافة", tr: "Sitesi ve Kajabi uygulaması; ek olarak kendi markanızla bir uygulama" },
    ownName: { en: "Yes, a branded app: on its top plan, an add-on on the others", ar: "نعم، تطبيق بعلامتك: في باقتها العليا، وإضافة مدفوعة في غيرها", tr: "Evet, markalı uygulama: en üst pakette, diğerlerinde ek olarak" },
    pricing: { en: "Monthly or yearly plans; card processing fees apart", ar: "باقات شهرية أو سنوية؛ ورسوم معالجة البطاقات منفصلة", tr: "Aylık veya yıllık paketler; kart işlem ücretleri ayrı" },
    published: YES_PUBLISHED,
    arabic: { en: "Not among its listed site languages", ar: "ليست ضمن لغات المواقع المذكورة لديها", tr: "Listelediği site dilleri arasında yok" },
    sources: [
      "https://www.kajabi.com/pricing",
      "https://help.kajabi.com/articles/mobile-apps/branded-app/kajabi-branded-app-overview",
      "https://help.kajabi.com/articles/mobile-apps/branded-app/kajabi-branded-app-faqs",
      "https://help.kajabi.com/en/articles/12696242-change-your-site-language",
    ],
  },
  thinkific: {
    name: "Thinkific",
    kind: SAAS,
    apps: { en: "Its website and the Thinkific app; a branded app as an add-on", ar: "موقعها وتطبيق Thinkific؛ وتطبيق بعلامتك كإضافة", tr: "Sitesi ve Thinkific uygulaması; ek olarak markalı uygulama" },
    ownName: { en: "Yes, as a paid add-on, in your own store accounts", ar: "نعم، كإضافة مدفوعة، في حساباتك على المتاجر", tr: "Evet, ücretli ek olarak, kendi mağaza hesaplarınızda" },
    pricing: { en: "Monthly or yearly plans; a gateway fee on lower plans with your own Stripe or PayPal", ar: "باقات شهرية أو سنوية؛ ورسوم بوابة في الباقات الأدنى مع Stripe أو PayPal الخاص بك", tr: "Aylık veya yıllık paketler; alt paketlerde kendi Stripe veya PayPal hesabınızla ağ geçidi ücreti" },
    published: YES_PUBLISHED,
    arabic: { en: "Courses may be written in Arabic; its site text and right to left are not offered", ar: "يمكن كتابة الدورات بالعربية؛ أما نصوص الموقع والاتجاه من اليمين لليسار فغير متاحة", tr: "Kurslar Arapça yazılabilir; site metinleri ve sağdan sola sunulmuyor" },
    sources: [
      "https://www.thinkific.com/pricing/",
      "https://www.thinkific.com/features/branded-mobile/",
      "https://support.thinkific.com/hc/en-us/articles/13166713617431-Maximize-Your-Brand-Potential-With-the-Branded-Mobile-App",
      "https://support.thinkific.com/hc/en-us/articles/360035031914-Does-Thinkific-support-Arabic-and-Hebrew",
    ],
  },
  learnworlds: {
    name: "LearnWorlds",
    kind: SAAS,
    apps: { en: "Its online school; a mobile app as a paid add-on on higher plans", ar: "مدرستها على الإنترنت؛ وتطبيق للهاتف كإضافة مدفوعة في الباقات الأعلى", tr: "Çevrim içi okulu; üst paketlerde ücretli ek olarak mobil uygulama" },
    ownName: { en: "Yes, in your own developer accounts, with a one-time publishing fee", ar: "نعم، في حسابات المطوّر الخاصة بك، مع رسوم نشر لمرة واحدة", tr: "Evet, kendi geliştirici hesaplarınızda, tek seferlik yayın ücretiyle" },
    pricing: { en: "Monthly or yearly plans; a fee per sale on its first plan; the app an add-on", ar: "باقات شهرية أو سنوية؛ ورسوم على كل عملية بيع في باقتها الأولى؛ والتطبيق إضافة", tr: "Aylık veya yıllık paketler; ilk paketinde satış başına ücret; uygulama ek" },
    published: YES_PUBLISHED,
    arabic: { en: "Right to left stated for some languages; Arabic pages through a translation integration", ar: "الاتجاه من اليمين لليسار مذكور لبعض اللغات؛ والصفحات العربية عبر تكامل للترجمة", tr: "Bazı diller için sağdan sola belirtilmiş; Arapça sayfalar bir çeviri entegrasyonuyla" },
    sources: [
      "https://www.learnworlds.com/branded-mobile-app-online-courses/",
      "https://support.learnworlds.com/support/solutions/articles/12000108295-before-purchasing-a-learnworlds-mobile-app",
      "https://www.learnworlds.com/blog/business/budget-friendly-learning-management-system/",
      "https://support.learnworlds.com/support/solutions/articles/12000080532-how-to-enable-the-right-to-left-text-in-your-school-rtl-",
      "https://support.learnworlds.com/support/solutions/articles/12000096288-how-to-integrate-weglot-for-a-multilanguage-school-experience",
    ],
  },
  graphy: {
    name: "Graphy",
    kind: SAAS,
    apps: { en: "Its website; Android and iOS apps from its middle plan", ar: "موقعها؛ وتطبيقا أندرويد وiOS بدءًا من باقتها الوسطى", tr: "Sitesi; orta paketinden itibaren Android ve iOS uygulamaları" },
    ownName: { en: "Yes, a branded app from its middle plan", ar: "نعم، تطبيق بعلامتك بدءًا من باقتها الوسطى", tr: "Evet, orta paketinden itibaren markalı uygulama" },
    pricing: { en: "Monthly plans; no transaction fee stated", ar: "باقات شهرية؛ وبلا رسوم على المعاملات كما تذكر", tr: "Aylık paketler; işlem ücreti olmadığı belirtilmiş" },
    published: YES_PUBLISHED,
    arabic: NOT_STATED,
    sources: ["https://graphy.com/us/pricing/", "https://graphy.com/blog/kajabi-alternatives/"],
  },
  // 131.40 The flower shop's story, checked on 14 November 2026.
  tapcart: {
    name: "Tapcart",
    kind: SAAS,
    apps: { en: "iOS and Android apps for a Shopify store; Shopify only", ar: "تطبيقا iOS وأندرويد لمتجر على Shopify؛ لـ Shopify فقط", tr: "Bir Shopify mağazası için iOS ve Android uygulamaları; yalnızca Shopify" },
    ownName: { en: "Yes, with no Tapcart branding, in your own developer accounts", ar: "نعم، بلا علامة Tapcart، في حسابات المطوّر الخاصة بك", tr: "Evet, Tapcart markası olmadan, kendi geliştirici hesaplarınızda" },
    pricing: { en: "Monthly plans, billed through Shopify; the store accounts' fees apart", ar: "باقات شهرية تُدفع عبر Shopify؛ ورسوم حسابات المتاجر منفصلة", tr: "Shopify üzerinden faturalanan aylık paketler; mağaza hesaplarının ücretleri ayrı" },
    published: { en: "Yes, different on different pages", ar: "نعم، وتختلف من صفحة لأخرى", tr: "Evet, sayfadan sayfaya farklı" },
    arabic: { en: "Not stated; languages through Shopify Markets", ar: "غير مذكورة؛ واللغات عبر Shopify Markets", tr: "Belirtilmemiş; diller Shopify Markets ile" },
    sources: ["https://www.tapcart.com/pricing", "https://academy.tapcart.com/classes/your-apple-developer-account", "https://www.tapcart.com/integrations/shopify-markets"],
  },
  appmysite: {
    name: "AppMySite",
    kind: SAAS,
    apps: { en: "Android and iPhone apps from a WooCommerce or WordPress site; iPhone from its Pro plan", ar: "تطبيقا أندرويد وiPhone من موقع WooCommerce أو WordPress؛ وiPhone بدءًا من باقة Pro", tr: "WooCommerce veya WordPress sitesinden Android ve iPhone uygulamaları; iPhone, Pro paketinden itibaren" },
    ownName: { en: "On paid plans, without its branding; help with publishing on its top plan", ar: "في الباقات المدفوعة، بلا علامته؛ والمساعدة في النشر في باقته العليا", tr: "Ücretli paketlerde, markası olmadan; yayın desteği en üst paketinde" },
    pricing: { en: "Monthly or yearly plans, or a one-time lifetime plan; one plan per app", ar: "باقات شهرية أو سنوية، أو باقة مدى الحياة بدفعة واحدة؛ باقة لكل تطبيق", tr: "Aylık veya yıllık paketler ya da tek ödemeli ömür boyu paket; uygulama başına bir paket" },
    published: { en: "Yes, different by region", ar: "نعم، وتختلف بحسب المنطقة", tr: "Evet, bölgeye göre farklı" },
    arabic: { en: "Right to left for Arabic, on its Premium plan", ar: "من اليمين لليسار للعربية، في باقة Premium", tr: "Arapça için sağdan sola, Premium paketinde" },
    sources: ["https://www.appmysite.com/woocommerce-pricing/", "https://www.appmysite.com/features/", "https://docs.appmysite.com/frequently-asked-questions/app-features-and-settings/languages-support"],
  },
  mobiloud: {
    name: "MobiLoud",
    kind: { en: "Managed apps made from your website", ar: "تطبيقات تُصنع من موقعك وتُدار لك", tr: "Sitenizden yapılan, sizin için yönetilen uygulamalar" },
    apps: { en: "iOS and Android apps of your shop's website: Shopify, WooCommerce and others", ar: "تطبيقا iOS وأندرويد لموقع متجرك: Shopify وWooCommerce وغيرهما", tr: "Mağaza sitenizin iOS ve Android uygulamaları: Shopify, WooCommerce ve diğerleri" },
    ownName: { en: "Yes, in your own Apple and Google developer accounts", ar: "نعم، في حسابَي المطوّر الخاصين بك لدى Apple وGoogle", tr: "Evet, kendi Apple ve Google geliştirici hesaplarınızda" },
    pricing: { en: "Monthly, less on a yearly term; no share of sales", ar: "شهري، وأقل بالتزام سنوي؛ بلا نسبة من المبيعات", tr: "Aylık, yıllık taahhütte daha az; satışlardan pay yok" },
    published: { en: "Yes, different on different pages", ar: "نعم، وتختلف من صفحة لأخرى", tr: "Evet, sayfadan sayfaya farklı" },
    arabic: NOT_STATED,
    sources: ["https://www.mobiloud.com/", "https://www.mobiloud.com/faqs/", "https://www.mobiloud.com/blog/shopify-mobile-app-builders/", "https://www.mobiloud.com/blog/woocommerce-mobile-app-builders/"],
  },
  deondeFlowers: {
    name: "Deonde",
    kind: SAAS,
    apps: { en: "Customer and driver apps, a florist portal, an admin panel and an ordering site", ar: "تطبيقا العميل والسائق، وبوابة لمحل الزهور، ولوحة إدارة، وموقع للطلب", tr: "Müşteri ve sürücü uygulamaları, çiçekçi portalı, yönetim paneli ve sipariş sitesi" },
    ownName: { en: "Yes, under your brand; a one-time fee for each branded app", ar: "نعم، بعلامتك؛ ورسوم لمرة واحدة لكل تطبيق بعلامتك", tr: "Evet, markanızla; markalı her uygulama için tek seferlik ücret" },
    pricing: { en: "Monthly, no commission on orders", ar: "شهري، بلا عمولة على الطلبات", tr: "Aylık, siparişlerden komisyon yok" },
    published: { en: "Yes, different on different pages", ar: "نعم، وتختلف من صفحة لأخرى", tr: "Evet, sayfadan sayfaya farklı" },
    arabic: { en: "Yes, Arabic and right to left", ar: "نعم، العربية ومن اليمين لليسار", tr: "Evet, Arapça ve sağdan sola" },
    sources: ["https://deonde.co/flower-delivery-software.shtml", "https://deonde.co/faq.shtml", "https://deonde.co/food-delivery-software.shtml"],
  },
} satisfies Record<string, CompareColumn>;

/** Each story's companies, in the order shown. */
const BY_STORY: Record<StoryId, (keyof typeof COLUMNS)[]> = {
  school: ["classera", "fedena", "myclassboard", "eschool"],
  rides: ["appscrip", "onde", "apporio", "codebrewRides"],
  delivery: ["tookan", "shipday", "onfleet", "apporioDelivery"],
  "multi-vendor": ["yelo", "enatega", "deonde", "sixammart"],
  academy: ["kajabi", "thinkific", "learnworlds", "graphy"],
  flowers: ["tapcart", "appmysite", "mobiloud", "deondeFlowers"],
  // 208 The clothes shop: the companies that make apps for online shops (Tapcart's are fashion brands').
  clothes: ["tapcart", "appmysite", "mobiloud"],
  // 209 The cosmetics shop: the same companies that make apps for online shops.
  beauty: ["tapcart", "appmysite", "mobiloud"],
  // 209 The kids' clothes shop: the same companies that make apps for online shops.
  kids: ["tapcart", "appmysite", "mobiloud"],
  // 209 Toys
  // 209 The toy shop: the companies that make apps for online shops.
  toys: ["tapcart", "appmysite", "mobiloud"],
  // 210 The home decor shop: the same companies that make apps for online shops.
  decor: ["tapcart", "appmysite", "mobiloud"],
  // 210 The crochet shop: the same companies that make apps for online shops.
  crochet: ["tapcart", "appmysite", "mobiloud"],
  // 210 The furniture shop: the same companies that make apps for online shops.
  furniture: ["tapcart", "appmysite", "mobiloud"],
  // 211 The electronics shop: the same companies that make apps for online shops.
  electronics: ["tapcart", "appmysite", "mobiloud"],
  // 211 The mobiles shop: the same companies that make apps for online shops.
  mobiles: ["tapcart", "appmysite", "mobiloud"],
  // 211 The computers shop: the same companies that make apps for online shops.
  computers: ["tapcart", "appmysite", "mobiloud"],
  // 266 The car showroom: the same app builders, which make an app from a shop's or a dealer's website.
  "car-showroom": ["tapcart", "appmysite", "mobiloud"],
  // 289 The fashion marketplace: the companies that sell multi-vendor marketplace software.
  "fashion-marketplace": ["yelo", "deonde", "sixammart"],
};

export function competitorsOf(story: StoryId): CompareColumn[] {
  return BY_STORY[story].map((key) => COLUMNS[key]);
}

/** Custom development by an agency, described in words only. */
export const AGENCY: Omit<CompareColumn, "name" | "sources"> = {
  kind: { en: "An app built for you from scratch", ar: "تطبيق يُبنى لك من الصفر", tr: "Sizin için sıfırdan yapılan uygulama" },
  apps: { en: "What you specify and pay for", ar: "ما تحدّده وتدفع ثمنه", tr: "Belirleyip ödediğiniz kadarı" },
  ownName: { en: "Usually yes, under your accounts", ar: "غالبًا نعم، في حساباتك", tr: "Genellikle evet, hesaplarınızda" },
  pricing: { en: "Quoted after scoping; hosting, maps and upkeep usually extra; months of work", ar: "عرض سعر بعد تحديد النطاق؛ والاستضافة والخرائط والصيانة غالبًا إضافية؛ وشهور من العمل", tr: "Kapsam belirlendikten sonra teklif; barındırma, harita ve bakım genellikle ek; aylarca süren iş" },
  published: { en: "Rarely", ar: "نادرًا", tr: "Nadiren" },
  arabic: { en: "Depends on the team", ar: "بحسب الفريق", tr: "Ekibe göre" },
};

/** Yallapp's own column, by story (whether prices are published depends on the plans offered). */
export const YALLAPP: Record<StoryId, Pick<CompareColumn, "kind" | "apps" | "ownName" | "pricing" | "arabic">> = {
  school: {
    kind: { en: "A Yallapp Studio bundle", ar: "باقة من Yallapp Studio", tr: "Bir Yallapp Studio paketi" },
    apps: { en: "The school's app for students and parents, its staff app, and Studio for the office", ar: "تطبيق المدرسة للطلاب وأولياء الأمور، وتطبيق موظفيها، وStudio للإدارة", tr: "Öğrenci ve veliler için okulun uygulaması, personel uygulaması ve ofis için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no fee per student", ar: "باقة Studio؛ بلا رسوم لكل طالب", tr: "Bir Studio paketi; öğrenci başına ücret yok" },
    arabic: { en: "Yes: Arabic, right to left, in the apps and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيقات وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamalarda ve Studio'da" },
  },
  rides: {
    kind: { en: "A Yallapp Studio bundle", ar: "باقة من Yallapp Studio", tr: "Bir Yallapp Studio paketi" },
    apps: { en: "The riders' app, the drivers' app under your name, and Studio for your team", ar: "تطبيق الركاب، وتطبيق السائقين باسمك، وStudio لفريقك", tr: "Yolcu uygulaması, adınızla sürücü uygulaması ve ekibiniz için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your fares", ar: "باقة Studio؛ بلا نسبة من أجرتك", tr: "Bir Studio paketi; ücretlerinizden pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the apps and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيقات وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamalarda ve Studio'da" },
  },
  delivery: {
    kind: { en: "A Yallapp Studio bundle", ar: "باقة من Yallapp Studio", tr: "Bir Yallapp Studio paketi" },
    apps: { en: "The customers' app, a courier app under your name, and Studio for dispatch", ar: "تطبيق العملاء، وتطبيق مناديب باسمك، وStudio للتوزيع", tr: "Müşteri uygulaması, adınızla kurye uygulaması ve sevk için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no fee per parcel", ar: "باقة Studio؛ بلا رسوم لكل طرد", tr: "Bir Studio paketi; paket başına ücret yok" },
    arabic: { en: "Yes: Arabic, right to left, in the apps and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيقات وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamalarda ve Studio'da" },
  },
  "multi-vendor": {
    kind: { en: "A Yallapp Studio bundle", ar: "باقة من Yallapp Studio", tr: "Bir Yallapp Studio paketi" },
    apps: { en: "The customers' app, the places' app and web panel, the couriers' app, and Studio for you", ar: "تطبيق العملاء، وتطبيق المتاجر ولوحتها على الويب، وتطبيق المناديب، وStudio لك", tr: "Müşteri uygulaması, işletmelerin uygulaması ve web paneli, kurye uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no fee per order", ar: "باقة Studio؛ بلا رسوم لكل طلب", tr: "Bir Studio paketi; sipariş başına ücret yok" },
    arabic: { en: "Yes: Arabic, right to left, in the apps and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيقات وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamalarda ve Studio'da" },
  },
  academy: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The academy's own app for its students, and Studio for you", ar: "تطبيق الأكاديمية الخاص لطلابها، وStudio لك", tr: "Akademinin öğrencileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your course sales", ar: "باقة Studio؛ بلا نسبة من مبيعات دوراتك", tr: "Bir Studio paketi; kurs satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  flowers: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 211 Nawah, the computers shop: a template, as Lujain is.
  computers: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 208 Lujain, the clothes shop: a template, as Leqaa is.
  clothes: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },  // 209 Toys
  // 209 Toot, the toy shop: a template, as Lujain is.
  toys: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 209 Velours, the cosmetics shop: a template, as Lujain is.
  beauty: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 209 Toota, the kids' clothes shop: a template, as Lujain is.
  kids: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 210 Sakan, the home decor shop: a template, as Lujain is.
  decor: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 210 Ghurza, the crochet shop: a template, as Lujain is.
  crochet: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 210 Rukn, the furniture shop: a template, as Lujain is.
  furniture: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 211 Madar, the electronics shop: a template, as Lujain is.
  electronics: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 211 Nova, the mobiles shop: a template, as Lujain is.
  mobiles: {
    kind: { en: "A Yallapp Studio template", ar: "قالب من Yallapp Studio", tr: "Bir Yallapp Studio şablonu" },
    apps: { en: "The shop's own app for its customers, and Studio for you", ar: "تطبيق المتجر الخاص لعملائه، وStudio لك", tr: "Mağazanın müşterileri için kendi uygulaması ve sizin için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; no share of your sales", ar: "باقة Studio؛ بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 266 The car showroom: a Studio kind with five templates.
  "car-showroom": {
    kind: { en: "A Yallapp Studio kind, from one of five templates", ar: "نوع من Yallapp Studio، من أحد خمسة قوالب", tr: "Beş şablondan biriyle bir Yallapp Studio türü" },
    apps: { en: "The showroom's own app for its customers, and Studio for the team", ar: "تطبيق المعرض الخاص لعملائه، وStudio لفريقه", tr: "Galerinin müşterileri için kendi uygulaması ve ekip için Studio" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; rentals paid to your own account, no share of them", ar: "باقة Studio؛ والإيجارات تُدفع في حسابك، بلا نسبة منها", tr: "Bir Studio paketi; kiralamalar kendi hesabınıza, onlardan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app and in Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق وفي Studio", tr: "Evet: Arapça, sağdan sola, uygulamada ve Studio'da" },
  },
  // 289 The fashion marketplace: a Studio bundle on the store engine.
  "fashion-marketplace": {
    kind: { en: "A Yallapp Studio bundle", ar: "باقة من Yallapp Studio", tr: "Bir Yallapp Studio paketi" },
    apps: { en: "The customers' app, the boutiques' web panel, and your dashboard and Yallapp Business", ar: "تطبيق العملاء، ولوحة البوتيكات على الويب، ولوحتك وYallapp Business", tr: "Müşteri uygulaması, butiklerin web paneli, sizin paneliniz ve Yallapp Business" },
    ownName: { en: "Yes: your name, your icon, your store accounts", ar: "نعم: اسمك وأيقونتك وحساباتك في المتاجر", tr: "Evet: adınız, simgeniz, mağaza hesaplarınız" },
    pricing: { en: "A Studio plan; payments to your own account, no share of your sales", ar: "باقة Studio؛ والمدفوعات في حسابك، بلا نسبة من مبيعاتك", tr: "Bir Studio paketi; ödemeler kendi hesabınıza, satışlarınızdan pay yok" },
    arabic: { en: "Yes: Arabic, right to left, in the app, the panels and Studio", ar: "نعم: العربية من اليمين لليسار، في التطبيق واللوحات وStudio", tr: "Evet: Arapça, sağdan sola, uygulamada, panellerde ve Studio'da" },
  },
};

export const PRICES_ON_PAGE: Cell = { en: "Yes, on this page", ar: "نعم، في هذه الصفحة", tr: "Evet, bu sayfada" };
export const PRICES_ON_REQUEST: Cell = { en: "On request for now", ar: "عند الطلب حاليًا", tr: "Şimdilik talep üzerine" };
