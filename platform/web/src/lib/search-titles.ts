import type { Lang } from "@/i18n/config";

/**
 * 285 The title search engines show for a page whose own title was too short
 * (under 30 characters with " · Yallapp"), 299.1 or too long (over 60, which
 * the SEO bot then cut at a word: "Yallapp Studio: kendi mobil uygulamanızı"):
 * the page's heading stays as it is, only its <title> (and its share card's
 * title) differs. Admin › SEO's overrides still come first. Each is 20 to 50
 * characters, so with " · Yallapp" it is 30 to 60, and each differs from the
 * other pages' in its language.
 */
export const SEARCH_TITLES: Readonly<Record<string, Partial<Record<Lang, string>>>> = {
  "/compare/adalo": { en: "Yallapp vs Adalo: which app builder fits you", ar: "Yallapp مقابل Adalo: أي منصة تناسبك؟", tr: "Yallapp ve Adalo: hangisi size uygun?" },
  "/compare/appypie": { en: "Yallapp vs Appy Pie: which app builder fits you", tr: "Yallapp ve Appy Pie: hangisi size uygun?" },
  "/compare/mobiloud": { en: "Yallapp vs MobiLoud: which app builder fits you", tr: "Yallapp ve MobiLoud: hangisi size uygun?" },
  "/demo/studio": { en: "Yallapp Studio demo: screens from real apps", ar: "تجربة Yallapp Studio: شاشات من تطبيقات حقيقية" },
  "/developers": { ar: "مرجع API للمطورين: كل نقاط الاتصال" },
  "/docs": { en: "Documentation: set up and publish your app", ar: "الدليل: إعداد تطبيقك ونشره خطوة بخطوة", tr: "Belgeler: uygulamanızı kurun ve yayımlayın" },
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
  "/docs/salla": { ar: "ربط متجرك على Salla بتطبيق جوال" },
  "/docs/setup-steps": { en: "The setup steps: from app type to publishing", ar: "خطوات الإعداد: من نوع التطبيق حتى النشر", tr: "Kurulum adımları: uygulama türünden yayına" },
  "/docs/shopify": { en: "Connect your Shopify store to an app", ar: "ربط متجرك على Shopify بتطبيق جوال", tr: "Shopify mağazanızı uygulamaya bağlayın" },
  "/docs/simplybook": { ar: "ربط SimplyBook.me بتطبيق الحجوزات" },
  "/docs/stability": { ar: "الأعطال والاستقرار: أداء تطبيقك على الهواتف" },
  "/docs/studio-market": { en: "Studio Market: buy, apply and sell templates", tr: "Studio Market: şablon alın, uygulayın, satın" },
  "/docs/teachable": { en: "Connect your Teachable school to an app", ar: "ربط مدرستك على Teachable بتطبيق أكاديمية" },
  "/docs/team": { en: "Your team: invite people and set permissions", ar: "فريقك: دعوة زملائك وتحديد صلاحياتهم", tr: "Ekibiniz: kişileri davet edin, yetki verin" },
  "/docs/thinkific": { en: "Connect your Thinkific school to an app", ar: "ربط مدرستك على Thinkific بتطبيق أكاديمية" },
  "/docs/ticimax": { en: "Connect your Ticimax store to an app", ar: "ربط متجرك على Ticimax بتطبيق جوال", tr: "Ticimax mağazanızı uygulamaya bağlayın" },
  "/docs/updates": { en: "Release an update to your Android and iOS app", ar: "إصدار تحديث لتطبيقك على أندرويد وiOS" },
  "/docs/videos": { en: "Lesson videos don't play: what to check", ar: "فيديوهات الدروس لا تعمل: ما الذي تتحقق منه", tr: "Ders videoları oynamıyor: ne kontrol edilmeli" },
  "/docs/wix": { ar: "ربط متجرك على Wix بتطبيق جوال" },
  "/docs/wordpress-license": { ar: "تفعيل ترخيص إضافة WordPress" },
  "/docs/zid": { ar: "ربط متجرك على Zid بتطبيق جوال" },
  "/features": { tr: "Uygulama oluşturucu: sayfa, ödeme ve bildirim" },
  "/privacy": { en: "Privacy policy: your data and your rights", ar: "سياسة الخصوصية: بياناتك وحقوقك", tr: "Gizlilik politikası: verileriniz ve haklarınız" },
  "/refund": { en: "Refund policy: cancellations and renewals", ar: "سياسة الاسترداد: الإلغاء والتجديد", tr: "İade politikası: iptal ve yenilemeler" },
  "/solutions/academy": { en: "Academy apps for courses and online lessons", ar: "تطبيقات الأكاديميات والدورات عبر الإنترنت" },
  "/solutions/bookings": { en: "Bookings apps for appointments and services", ar: "تطبيقات الحجوزات والمواعيد للخدمات" },
  "/solutions/car-showroom": { en: "Car showroom apps: sales, rentals, test drives" },
  "/solutions/clinic": { en: "Clinic apps for doctors' appointments", ar: "تطبيقات العيادات لحجز مواعيد الأطباء", tr: "Klinik uygulamaları: doktor randevusu" },
  "/solutions/delivery": { en: "Delivery apps with live courier tracking", ar: "تطبيقات التوصيل مع تتبع المندوب مباشرة" },
  "/solutions/fitness": { en: "Gym & fitness apps: classes and memberships" },
  "/solutions/food": { en: "Food delivery apps for your restaurants" },
  "/solutions/multi-vendor": { en: "Multi-vendor apps: many shops in one app" },
  "/solutions/news": { en: "News & blog apps with breaking-news alerts" },
  "/solutions/real-estate": { en: "Real estate apps for listings and inquiries", ar: "تطبيقات العقارات للعروض والاستفسارات", tr: "Emlak uygulamaları: ilanlar ve talepler" },
  "/solutions/rides": { en: "Ride and taxi apps with live driver tracking" },
  "/solutions/school": { en: "School apps for students, parents and staff", ar: "تطبيقات المدارس للطلاب وأولياء الأمور", tr: "Okul uygulamaları: öğrenci, veli ve personel" },
  "/solutions/store": { en: "Store apps for your online shop", ar: "تطبيقات المتاجر لمتجرك الإلكتروني", tr: "Mağaza uygulamaları: online mağazanız için" },
  "/solutions/university": { en: "University apps: courses, attendance, results", ar: "تطبيقات الجامعات: المقررات والحضور والنتائج" },
  "/terms": { en: "Terms of service for the site, plugin and apps", ar: "شروط الخدمة للموقع والإضافة والتطبيقات", tr: "Hizmet şartları: site, eklenti ve uygulamalar" },
  "/yallapp-studio": { tr: "Yallapp Studio: uygulamanızı kendiniz tasarlayın" },
};

/** The page's search title in its language, when it has one. */
export function searchTitle(lang: Lang, path: string): string | undefined {
  return SEARCH_TITLES[path]?.[lang];
}
