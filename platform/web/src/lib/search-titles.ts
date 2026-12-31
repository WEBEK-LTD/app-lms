import type { Lang } from "@/i18n/config";

/**
 * 285 The title search engines show for a page whose own title was too short
 * (under 30 characters with " · Yallapp"), 299.1 or too long (over 60, which
 * the SEO bot then cut at a word: "Yallapp Studio: kendi mobil uygulamanızı"):
 * the page's heading stays as it is, only its <title> (and its share card's
 * title) differs. Admin › SEO's overrides still come first. Each is 20 to 50
 * characters, so with " · Yallapp" it is 30 to 60, and each differs from the
 * other pages' in its language. 322 The pages that sell say here what people
 * type in a search (docs/SEO_KEYWORDS.md), while the menus, the breadcrumbs
 * and the lists keep each kind's short name ("Store apps").
 */
export const SEARCH_TITLES: Readonly<Record<string, Partial<Record<Lang, string>>>> = {
  "/demo/studio": { en: "Yallapp Studio demo: screens from real apps", ar: "تجربة Yallapp Studio: شاشات من تطبيقات حقيقية" },
  "/developers": { ar: "مرجع API للمطورين: كل نقاط الاتصال" },
  "/docs": { en: "Documentation: set up and publish your app", ar: "الدليل: إعداد تطبيقك ونشره خطوة بخطوة", tr: "Belgeler: uygulamanızı kurun ve yayınlayın" },
  "/docs/account-and-support": { ar: "حسابك والدعم: تسجيل الدخول والمساعدة", tr: "Hesabınız ve destek: giriş, şifre ve yardım" },
  "/docs/analytics": { en: "Analytics: installs, visits and sales in your app", ar: "الإحصاءات: من يثبت تطبيقك وماذا يشاهد", tr: "Analiz: uygulamanızın kurulum ve kullanımı" },
  "/docs/app-links": { ar: "روابط تفتح تطبيقك على الشاشة المناسبة" },
  "/docs/app-store": { ar: "النشر على App Store باسم حسابك في Apple" },
  "/docs/app-types": { ar: "اختر نوع تطبيقك: متجر أو أكاديمية أو غيرهما" },
  "/docs/card-payments": { en: "Card payments: Stripe, PayPal, iyzico and more", ar: "الدفع بالبطاقة: Stripe وPayPal وiyzico وغيرها", tr: "Kartla ödeme: Stripe, PayPal, iyzico ve dahası" },
  "/docs/chat": { en: "Chat in your app: messages and course groups", ar: "المحادثات في تطبيقك: الرسائل ومجموعات الدورات" },
  "/docs/clinics": { ar: "العيادات: الأطباء والزيارات واستمارة المريض" },
  "/docs/create-account": { en: "Create your account and choose a plan", ar: "أنشئ حسابك واختر باقة لتطبيقك" },
  "/docs/developer-accounts": { en: "Google Play and Apple developer accounts", ar: "حسابات المطورين في Google Play وApple" },
  "/docs/events": { en: "Events and tickets: sell and check QR tickets", ar: "الفعاليات والتذاكر: بيع التذاكر وفحص QR" },
  "/docs/fitness": { en: "Gyms and studios: classes and memberships", ar: "الصالات الرياضية: الجدول والحصص والاشتراكات", tr: "Spor salonları: ders programı ve üyelikler" },
  "/docs/getting-started": { en: "Getting started: from sign-up to the stores" },
  "/docs/ideasoft": { en: "Connect your IdeaSoft store to an app", ar: "ربط متجرك على IdeaSoft بتطبيق جوال", tr: "IdeaSoft mağazanızı uygulamaya bağlayın" },
  "/docs/ikas": { en: "Connect your ikas store to an app", ar: "ربط متجرك على ikas بتطبيق جوال", tr: "ikas mağazanızı uygulamaya bağlayın" },
  "/docs/in-app-purchases": { en: "In-app purchases: Google Play and the App Store", ar: "الشراء داخل التطبيق عبر Google Play وApp Store", tr: "Uygulama içi satın alma: Google Play, App Store" },
  "/docs/languages": { ar: "اللغات والترجمات: تطبيقك بأي لغة", tr: "Diller ve çeviriler: uygulamanız her dilde" },
  "/docs/media": { en: "Media and storage: videos, pictures and PDFs", ar: "الوسائط والتخزين: الفيديوهات والصور وملفات PDF", tr: "Medya ve depolama: video, görsel ve PDF" },
  "/docs/news": { en: "News and blog apps from WordPress or RSS", ar: "تطبيقات الأخبار والمدونات من WordPress أو RSS" },
  "/docs/pages-and-look": { en: "Pages and look: build your app's screens", ar: "الصفحات والمظهر: صمم شاشات تطبيقك", tr: "Sayfalar ve görünüm: uygulama ekranlarınız" },
  "/docs/preview-your-app": { en: "Preview your app before you build it", ar: "معاينة تطبيقك قبل بنائه ونشره" },
  "/docs/protection": { en: "Screen protection: block screenshots in your app", ar: "حماية الشاشة: منع لقطات الشاشة وتسجيلها", tr: "Ekran koruması: ekran görüntüsünü engelleyin" },
  "/docs/real-estate": { tr: "İlanlar ve talepler: emlak uygulamanız" },
  "/docs/restaurants": { ar: "المطاعم والمقاهي: القائمة والطلبات والمطبخ", tr: "Restoranlar ve kafeler: menü, teslimat, mutfak" },
  "/docs/salla": { ar: "تطبيق جوّال لمتجر سلة (Salla): خطوات الربط" },
  "/docs/setup-steps": { en: "The setup steps: from app type to publishing", ar: "خطوات الإعداد: من نوع التطبيق حتى النشر", tr: "Kurulum adımları: uygulama türünden yayına" },
  "/docs/shopify": { en: "Connect your Shopify store to an app", ar: "ربط متجرك على Shopify بتطبيق جوال", tr: "Shopify mağazanızı uygulamaya bağlayın" },
  "/docs/simplybook": { ar: "ربط SimplyBook.me بتطبيق الحجوزات" },
  "/docs/stability": { ar: "الأعطال والاستقرار: أداء تطبيقك على الهواتف" },
  "/docs/studio-market": { en: "Studio Market: buy, apply and sell templates", tr: "Studio Market: şablon alın, uygulayın, satın" },
  "/docs/teachable": { en: "Connect your Teachable school to an app", ar: "ربط مدرستك على Teachable بتطبيق أكاديمية" },
  "/docs/team": { en: "Your team: invite people and set permissions", ar: "فريقك: دعوة زملائك وتحديد صلاحياتهم", tr: "Ekibiniz: kişileri davet edin, yetki verin" },
  "/docs/thinkific": { en: "Connect your Thinkific school to an app", ar: "ربط مدرستك على Thinkific بتطبيق أكاديمية" },
  "/docs/ticimax": { en: "Connect your Ticimax store to an app", ar: "ربط متجرك على Ticimax بتطبيق جوال", tr: "Ticimax mobil uygulama: mağazanızı bağlayın" },
  "/docs/updates": { en: "Release an update to your Android and iOS app", ar: "إصدار تحديث لتطبيقك على أندرويد وiOS" },
  "/docs/videos": { en: "Lesson videos don't play: what to check", ar: "فيديوهات الدروس لا تعمل: ما الذي تتحقق منه", tr: "Ders videoları oynamıyor: ne kontrol edilmeli" },
  "/docs/wix": { ar: "ربط متجرك على Wix بتطبيق جوال" },
  "/docs/wordpress-license": { ar: "تفعيل ترخيص إضافة WordPress" },
  "/docs/wordpress-plugin": { en: "WordPress app plugin: connect your site", ar: "إضافة ووردبريس لتحويل موقعك إلى تطبيق", tr: "WordPress eklentisi: sitenizi uygulamaya bağlayın" },
  "/docs/zid": { ar: "تطبيق جوّال لمتجر زد (Zid): خطوات الربط" },
  "/features": { tr: "Uygulama oluşturucu: sayfa, ödeme ve bildirim" },
  "/privacy": { en: "Privacy policy: your data and your rights", ar: "سياسة الخصوصية: بياناتك وحقوقك", tr: "Gizlilik politikası: verileriniz ve haklarınız" },
  "/refund": { en: "Refund policy: cancellations and renewals", ar: "سياسة الاسترداد: الإلغاء والتجديد", tr: "İade politikası: iptal ve yenilemeler" },
  "/solutions/academy": { en: "Academy app for Tutor LMS and WordPress", ar: "إنشاء تطبيق أكاديمية ودورات عبر الإنترنت", tr: "Akademi ve online kurs mobil uygulaması" },
  "/solutions/bookings": { en: "Bookings apps for appointments and services", ar: "تطبيقات الحجوزات والمواعيد للخدمات" },
  "/solutions/car-showroom": { en: "Car showroom apps: sales, rentals, test drives" },
  "/solutions/clinic": { en: "Clinic apps for doctors' appointments", ar: "تطبيقات العيادات لحجز مواعيد الأطباء", tr: "Klinik uygulamaları: doktor randevusu" },
  "/solutions/delivery": { en: "Courier company app with live tracking", ar: "تطبيق شركة شحن وتوصيل مع تطبيق للمندوب", tr: "Kurye firması uygulaması: canlı kurye takibi" },
  "/solutions/fitness": { en: "Gym & fitness apps: classes and memberships" },
  "/solutions/food": { en: "Food delivery apps for your restaurants" },
  "/solutions/multi-vendor": { en: "Multi-vendor apps: many shops in one app" },
  "/solutions/news": { en: "News & blog apps with breaking-news alerts" },
  "/solutions/real-estate": { en: "Real estate apps for listings and inquiries", ar: "تطبيقات العقارات للعروض والاستفسارات", tr: "Emlak uygulamaları: ilanlar ve talepler" },
  "/solutions/restaurant": { en: "Restaurant ordering app under your name", ar: "إنشاء تطبيق مطعم لطلبات الاستلام والتوصيل", tr: "Restoran sipariş uygulaması: kendi adınızla" },
  "/solutions/rides": { en: "White-label taxi app for your company", ar: "إنشاء تطبيق تاكسي وتوصيل ركاب باسم شركتك", tr: "Taksi uygulaması: firmanızın kendi adıyla" },
  "/solutions/school": { en: "School app for parents, students and staff", ar: "تطبيق مدرسة لأولياء الأمور والطلاب والمعلمين", tr: "Okul mobil uygulaması: veli, öğrenci, personel" },
  "/solutions/store": { en: "WooCommerce and Shopify store app builder", ar: "إنشاء تطبيق متجر إلكتروني لنظامي Android وiOS", tr: "E-ticaret mobil uygulaması: Ticimax, WooCommerce" },
  "/solutions/university": { en: "University apps: courses, attendance, results", ar: "تطبيقات الجامعات: المقررات والحضور والنتائج" },
  "/terms": { en: "Terms of service for the site, plugin and apps", ar: "شروط الخدمة للموقع والإضافة والتطبيقات", tr: "Hizmet şartları: site, eklenti ve uygulamalar" },
  "/yallapp-studio": { tr: "Yallapp Studio: uygulamanızı kendiniz tasarlayın" },
};

/** The page's search title in its language, when it has one. */
export function searchTitle(lang: Lang, path: string): string | undefined {
  return SEARCH_TITLES[path]?.[lang];
}

/**
 * 322 The description search engines show for a solution's page: 70 to 160
 * characters, with the words people type. The line under the heading is
 * longer and begins with the page's slogan, so it is cut in a search; it
 * still serves as the description once the team writes its own in Admin ›
 * Website content (src/site/solutions.tsx), and Admin › SEO's comes first.
 */
export const SEARCH_DESCRIPTIONS: Readonly<Record<string, Record<Lang, string>>> = {
  "/solutions/academy": {
    en: "Turn your Tutor LMS, LearnDash, LearnPress, Teachable or Thinkific courses into your academy's own mobile app, with protected video lessons and progress.",
    ar: "حوّل دوراتك على Tutor LMS أو LearnDash أو LearnPress أو Teachable إلى تطبيق أكاديمية يحمل اسمك، بدروس فيديو محمية ومتابعة لتقدّم الطالب.",
    tr: "Tutor LMS, LearnDash, LearnPress, Teachable veya Thinkific kurslarınızı akademinizin adını taşıyan mobil uygulamaya dönüştürün; dersler korumalı videoyla.",
  },
  "/solutions/delivery": {
    en: "A delivery app under your company's name: customers send parcels and follow them on the map, couriers take jobs in their app, and you run it from one dashboard.",
    ar: "تطبيق باسم شركة الشحن والتوصيل: يرسل العملاء الطرود ويتتبعونها على الخريطة، ويستلم المندوب المهام ويحصّل المبالغ، وتدير أنت الشحنات والأسعار.",
    tr: "Kurye firmanızın adını taşıyan uygulama: müşteri paketini haritada canlı izler, kuryeler işlerini uygulamadan alır, siz gönderileri panelden yönetirsiniz.",
  },
  "/solutions/restaurant": {
    en: "A restaurant ordering app with your name on it: your menu with options, pickup or delivery, card payments, a kitchen screen and a notification at every step.",
    ar: "تطبيق طلبات باسم مطعمك: قائمة طعام بخياراتها، واستلام أو توصيل، ودفع بالبطاقة، وشاشة للمطبخ، وإشعار للعميل في كل خطوة من خطوات الطلب.",
    tr: "Restoranınızın adını taşıyan sipariş uygulaması: seçenekli menü, gel-al veya teslimat, kartla ödeme, mutfak ekranı ve siparişin her adımında bildirim.",
  },
  "/solutions/rides": {
    en: "A taxi app under your company's name: riders see the fare and follow the driver live, drivers have their own app, and you manage rides, fares and areas.",
    ar: "تطبيق تاكسي باسم شركتك: يرى الراكب الأجرة قبل الطلب ويتابع السائق على الخريطة، ولسائقيك تطبيقهم الخاص، وتدير أنت الرحلات والأجرة والمناطق.",
    tr: "Firmanızın adını taşıyan taksi uygulaması: yolcu ücreti önceden görür, sürücüyü haritada izler; sürücülerin ayrı uygulaması olur, siz panelden yönetirsiniz.",
  },
  "/solutions/school": {
    en: "Your school's own app for parents and students: timetable, homework, grades, attendance, fees and the school bus on the map, plus an app for your staff.",
    ar: "تطبيق باسم مدرستك: يتابع ولي الأمر الجدول والواجبات والدرجات والحضور والرسوم وموقع الحافلة، وللمعلمين والموظفين تطبيقهم الخاص.",
    tr: "Okulunuzun kendi mobil uygulaması: veliler ders programını, ödevleri, notları, yoklamayı ve servisi takip eder; öğretmen ve personelin ayrı uygulaması olur.",
  },
  "/solutions/store": {
    en: "Turn your WooCommerce, Shopify, ikas, Ticimax, Wix, Salla or Zid store into a branded mobile app for Android and iOS, with your own checkout.",
    ar: "حوّل متجرك على WooCommerce أو Shopify أو سلة (Salla) أو زد (Zid) إلى تطبيق جوّال يحمل اسمك لنظامي Android وiOS، مع صفحة الدفع الخاصة بمتجرك.",
    tr: "Ticimax, ikas, IdeaSoft, WooCommerce veya Shopify mağazanızı markanızı taşıyan bir Android ve iOS mobil uygulamasına dönüştürün; ödeme kendi sayfanızda.",
  },
};

/** 322 The page's search description in its language, when it has one. */
export function searchDescription(lang: Lang, path: string): string | undefined {
  return SEARCH_DESCRIPTIONS[path]?.[lang];
}
