import { addonRetired } from "../../../addons/rules";
import type { AddonDef } from "../../../addons/types";
import { PLAN_FEATURES, type PlanFeature, type PlanLimitDef, type PlanLimitId, limitDefName, type SupportLevel } from "../../../plans";
import { word, type Words } from "../build";
import type { AdminContent } from "../types";

/** 326 The words of a plan's features and limits, and of the app types and websites it offers, as Admin › Plans and Admin › Add-ons say them. */

export const FEATURE_WORDS: Words = {
  ios: ["iOS app", "تطبيق iOS", "iOS uygulaması"],
  push: ["Push notifications", "الإشعارات", "Anlık bildirimler"],
  offline_downloads: ["Offline mode", "العمل بدون إنترنت", "Çevrimdışı mod"],
  page_editor: ["Full page editor", "محرر الصفحات الكامل", "Tam sayfa düzenleyici"],
  page_editor_basic: ["Simple page editor", "محرر الصفحات البسيط", "Basit sayfa düzenleyici"],
  card_payments: ["Card payments in the app", "الدفع بالبطاقة داخل التطبيق", "Uygulamada kartla ödeme"],
  auto_rebuild: ["Automatic rebuilds", "إعادة البناء تلقائيًا", "Otomatik yeniden derleme"],
  auto_publish: ["We publish for you", "ننشر بدلًا عنك", "Sizin için biz yayınlarız"],
  chat: ["Chat in the app", "المحادثة داخل التطبيق", "Uygulama içi sohbet"],
  loyalty: ["Loyalty points", "نقاط الولاء", "Sadakat puanları"],
  store_billing: ["In-app purchases", "الشراء داخل التطبيق", "Uygulama içi satın alma"],
  studio: ["Yallapp Studio", "Yallapp Studio", "Yallapp Studio"],
  studio_motion: ["Motion in the editor", "الحركة في المحرر", "Düzenleyicide hareket"],
  studio_templates: ["Save pages as own templates", "حفظ الصفحات كقوالب خاصة", "Sayfaları kendi şablonu olarak kaydetme"],
  delivery: ["Delivery & courier projects", "مشاريع التوصيل والمندوبين", "Teslimat ve kurye projeleri"],
  courier_app: ["A second app for couriers", "تطبيق ثانٍ للمندوبين", "Kuryeler için ikinci uygulama"],
  food: ["Food delivery from many restaurants", "توصيل الطعام من عدة مطاعم", "Birçok restorandan yemek siparişi"],
  market: ["Marketplace: restaurants, supermarkets and stores", "سوق متعدد: مطاعم وسوبرماركت ومتاجر", "Pazar yeri: restoranlar, marketler ve mağazalar"],
  rides: ["Ride hailing", "طلب السيارات", "Araç çağırma"],
  instructors: ["Academies with many teachers", "أكاديميات بعدة مدرسين", "Çok eğitmenli akademiler"],
  school: ["Schools", "المدارس", "Okullar"],
  travel: ["Travel: hotels and flights", "السفر: فنادق ورحلات طيران", "Seyahat: oteller ve uçuşlar"],
  car_showroom: ["Car showroom", "معرض سيارات", "Oto galeri"],
  realty: ["Real estate company", "شركة عقارية", "Gayrimenkul şirketi"],
  home_services: ["Home services", "خدمات منزلية", "Ev hizmetleri"],
  yalla_lms: ["Yalla LMS", "Yalla LMS", "Yalla LMS"],
  yalla_theme: ["Yalla theme", "قالب Yalla", "Yalla teması"],
  yalla_exams: ["Yalla Exams", "Yalla Exams", "Yalla Exams"],
  yalla_seasons: ["Yalla Seasons", "Yalla Seasons", "Yalla Seasons"],
  yalla_editor: ["Yalla Editor", "Yalla Editor", "Yalla Editor"],
  yalla_store: ["Yalla Store", "Yalla Store", "Yalla Store"],
  university: ["Universities", "الجامعات", "Üniversiteler"],
  taxi: ["Live taxi on the map", "تاكسي مباشر على الخريطة", "Haritada canlı taksi"],
};
export const featureName = (c: AdminContent, id: string): string => (FEATURE_WORDS[id] ? word(c, FEATURE_WORDS, id) : (PLAN_FEATURES.find((f) => f.id === id)?.label ?? id));

/** Where each feature is held to (PLAN_FEATURES' `enforced`), in Arabic and Turkish. */
const ENFORCED: Partial<Record<PlanFeature, readonly [arabic: string, turkish: string]>> = {
  ios: ["لا يُبنى تطبيق iOS، ولا يُرسل مفتاح App Store إلى نظام البناء.", "Derlemeler iOS'u atlar ve App Store anahtarı derleme hattına verilmez."],
  push: ["إعدادات التطبيق (features.push) وترخيص الإضافة وصفحة الإشعارات.", "Uygulama ayarı (features.push), eklentinin lisansı ve Bildirimler sayfası."],
  offline_downloads: ["إعدادات التطبيق (features.offline): بدونها لا يحفظ التطبيق شيئًا على الهاتف.", "Uygulama ayarı (features.offline); bu olmadan uygulama telefonda hiçbir şey saklamaz."],
  page_editor: ["الصفحات المرسلة إلى التطبيق (الخادم المستضاف وعنوان الصفحات في الإضافة) ومحرر الصفحات.", "Sunulan sayfa düzeni (barındırılan API ve eklentinin düzen adresi) ve sayfa düzenleyici."],
  page_editor_basic: [
    "محرر الصفحات (الأقسام الأساسية فقط، بدون تنسيق أو أقسام محفوظة أو صفحات جديدة) والصفحات المرسلة إلى التطبيق (بدون أقسام صفحات الويب أو تنسيق الأقسام، وبعدد صفحات القالب كحد أقصى).",
    "Sayfa düzenleyici (yalnızca temel bloklar; stil, kayıtlı bölüm veya yeni sayfa yok) ve sunulan düzen (web sayfası bloğu ve blok stili yok, en fazla şablonun sayfaları).",
  ],
  card_payments: ["الدفع في الخادم المستضاف لمنتجات ودورات لوحة التحكم.", "Paneldeki ürün ve kurslar için barındırılan API'nin ödeme adımı."],
  auto_rebuild: ["حفظ أي خطوة من الإعداد يضيف نسخة إلى قائمة البناء.", "Bir kurulum adımını kaydetmek sıraya yeni bir derleme ekler."],
  chat: ["إعداد المحادثة (الخادم المستضاف وترخيص الإضافة) وعناوين المحادثة وصفحة المحادثة في لوحة التحكم.", "Sohbet ayarı (barındırılan API ve eklentinin lisansı), sohbet adresleri ve paneldeki Sohbet sayfası."],
  loyalty: ["إعداد store.loyalty ونقاط السلة والعنوان GET /me/points (المتاجر بدون موقع) ونقاط الولاء في صفحة المنتجات.", "store.loyalty ayarı, sepetin puanları ve GET /me/points (web sitesi olmayan mağazalar), Ürünler sayfasındaki Sadakat puanları."],
  store_billing: ["إعداد store_billing وعناوين ‎/billing وترخيص الإضافة وصفحة الشراء داخل التطبيق.", "store_billing ayarı, /billing adresleri, lisansın store_billing alanı ve Uygulama içi satın alma sayfası."],
  studio_motion: ["بدونها لا تصل حركة العناصر إلى التطبيق.", "Bu olmadan sunulan düzen öğelerin hareketini içermez."],
  studio_templates: ["بدونها يُرفض حفظ الصفحة كقالب خاص في محرر Studio.", "Bu olmadan Studio düzenleyicisi sayfayı kendi şablonu olarak kaydetmeyi reddeder."],
  delivery: ["عناوين ‎/delivery و‎/me/shipments و‎/courier في الخادم المستضاف، وصفحات الشحنات والمندوبين وإعدادات التوصيل.", "Barındırılan API'nin /delivery, /me/shipments ve /courier adresleri; Gönderiler, Kuryeler ve Teslimat ayarları sayfaları."],
  courier_app: ["تطبيق المندوبين أو السائقين في صفحة النسخ، وعمليات بنائه.", "Derlemeler › kurye veya sürücü uygulaması ve derlemeleri."],
  food: ["عناوين ‎/food و‎/me/food-orders و‎/restaurant في الخادم المستضاف، وصفحتا المطاعم وطلبات الطعام.", "Barındırılan API'nin /food, /me/food-orders ve /restaurant adresleri; Restoranlar ve Yemek siparişleri sayfaları."],
  market: [
    "عناوين ‎/market و‎/vendor و‎/me/market-orders و‎/me/complaints و‎/me/wallet و‎/me/club لمشاريع السوق في الخادم المستضاف، وصفحات السوق الخاصة بها.",
    "Pazar yeri projelerinin barındırılan API'deki /market, /vendor, /me/market-orders, /me/complaints, /me/wallet ve /me/club adresleri ve Pazar yeri sayfaları.",
  ],
  rides: ["عناوين ‎/rides و‎/me/rides و‎/driver في الخادم المستضاف، وصفحات الرحلات والسائقين وأنواع السيارات.", "Barındırılan API'nin /rides, /me/rides ve /driver adresleri; Yolculuklar, Sürücüler ve Araç türleri sayfaları."],
  instructors: ["عنوانا ‎/teachers و‎/teacher في الخادم المستضاف، وصفحتا المدرسين وكشوف حساباتهم.", "Barındırılan API'nin /teachers ve /teacher adresleri; Eğitmenler ve Eğitmen hesap özetleri sayfaları."],
  school: ["عنوانا ‎/school و‎/classroom في الخادم المستضاف، وصفحات المدرسة.", "Barındırılan API'nin /school ve /classroom adresleri ve okul sayfaları."],
  travel: ["عنوانا ‎/travel و‎/me/travel في الخادم المستضاف، وصفحات الفنادق والرحلات والحجوزات.", "Barındırılan API'nin /travel ve /me/travel adresleri; Oteller, Uçuşlar ve Rezervasyonlar sayfaları."],
  car_showroom: [
    "عنوانا ‎/showroom و‎/me/showroom في الخادم المستضاف، وصفحات المعرض في لوحة التحكم: السيارات والتأجير وتجارب القيادة والسيارات المعروضة للبيع عليه والاستفسارات.",
    "Barındırılan API'nin /showroom ve /me/showroom adresleri; galerinin panel sayfaları: araçlar, kiralamalar, test sürüşleri, galeriye satılan araçlar ve sorular.",
  ],
  realty: ["عنوانا ‎/realty و‎/me/realty في الخادم المستضاف، وصفحات المكتب في لوحة التحكم توضح ذلك حتى تشملها الباقة.", "Barındırılan API'nin /realty ve /me/realty adresleri; ofisin panel sayfaları, plan içerene kadar bunu belirtir."],
  home_services: ["عنوانا ‎/home-services و‎/me/home-services في الخادم المستضاف، وصفحات الشركة في لوحة التحكم توضح ذلك حتى تشملها الباقة.", "Barındırılan API'nin /home-services ve /me/home-services adresleri; şirketin panel sayfaları, plan içerene kadar bunu belirtir."],
  university: ["عنوانا ‎/school/students/{id}/university و‎/classroom/university في الخادم المستضاف، وصفحات الجامعة.", "Barındırılan API'nin /school/students/{id}/university ve /classroom/university adresleri ve Üniversite sayfaları."],
  taxi: [
    "عناوين ‎/rides و‎/me/rides و‎/driver و‎/taxi لتطبيقات التاكسي المباشر في الخادم المستضاف، وصفحات الرحلات والسائقين وأنواع السيارات والخريطة المباشرة والخرائط.",
    "Canlı taksi uygulamalarının barındırılan API'deki /rides, /me/rides, /driver ve /taxi adresleri; Yolculuklar, Sürücüler, Araç türleri, Canlı harita ve Haritalar sayfaları.",
  ],
};
/** "Enforced: …": where the platform holds an app to the feature. */
export const enforcedText = (c: AdminContent, id: PlanFeature, english: string): string => {
  const said = ENFORCED[id];
  return said ? c.w(`Enforced: ${english}`, `يُطبق في: ${said[0]}`, `Uygulandığı yer: ${said[1]}`) : c.w(`Enforced: ${english}`, `يُطبق في: ${english}`, `Uygulandığı yer: ${english}`);
};

export const LIMIT_WORDS: Record<PlanLimitId, readonly [string, string, string]> = {
  appUsers: ["App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"],
  languages: ["App languages", "لغات التطبيق", "Uygulama dilleri"],
  sources: ["Connected platforms", "المنصات المتصلة", "Bağlı platformlar"],
  storageGb: ["Storage (GB)", "المساحة (جيجابايت)", "Depolama (GB)"],
  analyticsMonths: ["Analytics history (months)", "مدة حفظ الإحصاءات (بالأشهر)", "Analiz geçmişi (ay)"],
  pages: ["Pages in the app", "صفحات التطبيق", "Uygulamadaki sayfalar"],
};
export const SUPPORT_WORDS: Record<SupportLevel, readonly [string, string, string]> = {
  email: ["Email support", "دعم بالبريد الإلكتروني", "E-posta desteği"],
  whatsapp: ["WhatsApp support", "دعم عبر WhatsApp", "WhatsApp desteği"],
  priority: ["Priority support", "دعم بأولوية", "Öncelikli destek"],
  dedicated: ["Fastest support, with your account manager", "أسرع دعم، مع مدير حسابك", "Hesap yöneticinizle en hızlı destek"],
};

/** The limits an add-on can add to (Admin › Add-ons). */
export const ADDON_LIMIT_WORDS: Words = {
  pages: ["Pages (a Studio project's Pages per project)", "الصفحات (وفي مشاريع Studio: صفحات كل مشروع)", "Sayfalar (Studio projesinde proje başına sayfa)"],
  storageGb: ["Storage (GB)", "المساحة (جيجابايت)", "Depolama (GB)"],
  appUsers: ["App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"],
  languages: ["App languages", "لغات التطبيق", "Uygulama dilleri"],
  sources: ["Connected platforms", "المنصات المتصلة", "Bağlı platformlar"],
  teamMembers: ["Team members", "أعضاء الفريق", "Ekip üyeleri"],
};

const KIND_WORDS: Words = { service: ["Service", "خدمة", "Hizmet"], quantity: ["More of a limit", "زيادة في حد", "Daha yüksek sınır"], feature: ["Feature", "ميزة", "Özellik"] };

/** What an add-on does: "+10 · Pages", "Service · Push notifications". */
export function addonEffect(c: AdminContent, a: AddonDef, defs: PlanLimitDef[]): string {
  const kind = word(c, KIND_WORDS, a.kind);
  if (a.kind === "quantity") {
    const own = a.limit?.startsWith("x:") ? defs.find((d) => `x:${d.id}` === a.limit) : null;
    return `+${a.amount} · ${own ? limitDefName(own, c.lang) : word(c, ADDON_LIMIT_WORDS, a.limit ?? "")}`;
  }
  const feature = a.feature ? featureName(c, a.feature) : null;
  if (addonRetired(a)) {
    return c.w(
      `${kind} · ${feature}: every plan includes it, so it's never offered or renewed`,
      `${kind} · ${feature}: كل الباقات تشملها الآن، فلا تُعرض ولا تُجدد`,
      `${kind} · ${feature}: her plan bunu içerdiği için sunulmaz ve yenilenmez`,
    );
  }
  return feature ? `${kind} · ${feature}` : kind;
}

/** The names of the app types and websites on the Switches page (lib/switches.ts). */
const SWITCH_WORDS: Words = {
  "app_type:lms": ["Academy", "أكاديمية", "Akademi"],
  "app_type:store": ["Store", "متجر", "Mağaza"],
  "app_type:booking": ["Bookings", "حجوزات", "Rezervasyon"],
  "app_type:real_estate": ["Real estate", "عقارات", "Emlak"],
  "app_type:news": ["News & blog", "أخبار ومدونة", "Haber ve blog"],
  "app_type:events": ["Events & tickets", "فعاليات وتذاكر", "Etkinlikler ve biletler"],
  "app_type:donations": ["Charity & donations", "عمل خيري وتبرعات", "Hayır işleri ve bağışlar"],
  "app_type:delivery": ["Delivery & couriers", "توصيل ومندوبون", "Teslimat ve kuryeler"],
  "app_type:food": ["Food delivery", "توصيل الطعام", "Yemek siparişi"],
  "app_type:rides": ["Ride hailing", "طلب السيارات", "Araç çağırma"],
  "app_type:school": ["School", "مدرسة", "Okul"],
  "app_type:travel": ["Travel", "سفر", "Seyahat"],
  "app_type:community": ["Community", "مجتمع", "Topluluk"],
  "app_type:car_showroom": ["Car showroom", "معرض سيارات", "Oto galeri"],
  "app_type:realty": ["Real estate company", "شركة عقارية", "Gayrimenkul şirketi"],
  "app_type:home_services": ["Home services", "خدمات منزلية", "Ev hizmetleri"],
  "website:wordpress": ["WordPress site", "موقع WordPress", "WordPress sitesi"],
  "website:custom_api": ["Their own API", "واجهة API خاصة بهم", "Kendi API'leri"],
  "website:setup_requested": ["WordPress set up by our team", "موقع WordPress يجهزه فريقنا", "Ekibimizin kurduğu WordPress"],
  "website:courses": ["No website: courses in the dashboard", "بدون موقع: الدورات في لوحة التحكم", "Web sitesi yok: kurslar panelde"],
  "website:catalog": ["No website: products in the dashboard", "بدون موقع: المنتجات في لوحة التحكم", "Web sitesi yok: ürünler panelde"],
  "website:bookings": ["No website: bookings in the dashboard", "بدون موقع: الحجوزات في لوحة التحكم", "Web sitesi yok: rezervasyonlar panelde"],
  "website:listings": ["No website: listings in the dashboard", "بدون موقع: العقارات في لوحة التحكم", "Web sitesi yok: ilanlar panelde"],
  "website:articles": ["No website: articles in the dashboard", "بدون موقع: المقالات في لوحة التحكم", "Web sitesi yok: makaleler panelde"],
  "website:events": ["No website: events in the dashboard", "بدون موقع: الفعاليات في لوحة التحكم", "Web sitesi yok: etkinlikler panelde"],
  "website:campaigns": ["No website: campaigns in the dashboard", "بدون موقع: حملات التبرع في لوحة التحكم", "Web sitesi yok: kampanyalar panelde"],
  "website:deliveries": ["No website: shipments in the dashboard", "بدون موقع: الشحنات في لوحة التحكم", "Web sitesi yok: gönderiler panelde"],
  "website:restaurants": ["No website: restaurants in the dashboard", "بدون موقع: المطاعم في لوحة التحكم", "Web sitesi yok: restoranlar panelde"],
  "website:rides": ["No website: rides in the dashboard", "بدون موقع: الرحلات في لوحة التحكم", "Web sitesi yok: yolculuklar panelde"],
  "website:school": ["No website: the school in the dashboard", "بدون موقع: المدرسة في لوحة التحكم", "Web sitesi yok: okul panelde"],
  "website:travel": ["No website: hotels and flights in the dashboard", "بدون موقع: الفنادق والرحلات في لوحة التحكم", "Web sitesi yok: oteller ve uçuşlar panelde"],
  "website:community": ["No website: a community run in the dashboard", "بدون موقع: المجتمع يُدار من لوحة التحكم", "Web sitesi yok: topluluk panelden yönetilir"],
  "website:showroom": ["No website: a car showroom in the dashboard", "بدون موقع: معرض السيارات في لوحة التحكم", "Web sitesi yok: oto galeri panelde"],
  "website:realty": ["No website: a real estate company in the dashboard", "بدون موقع: الشركة العقارية في لوحة التحكم", "Web sitesi yok: gayrimenkul şirketi panelde"],
  "website:home_services": ["No website: a home services company in the dashboard", "بدون موقع: شركة خدمات منزلية في لوحة التحكم", "Web sitesi yok: ev hizmetleri şirketi panelde"],
  "website:rss": ["RSS feed", "خلاصة RSS", "RSS akışı"],
  "feature:plan_card_payments": ["Paying plans by card", "دفع الباقات بالبطاقة", "Planları kartla ödeme"],
};
/** A switch's name; a platform's own name (Shopify, Wix) stays. */
export const switchName = (c: AdminContent, key: string, label: string): string => (SWITCH_WORDS[key] ? word(c, SWITCH_WORDS, key) : key.startsWith("feature:") ? featureName(c, key.slice(8)) : label);
export const SWITCH_GROUPS: Words = { app_type: ["App types", "أنواع التطبيقات", "Uygulama türleri"], website: ["Websites and platforms", "المواقع والمنصات", "Web siteleri ve platformlar"], feature: ["Features", "المزايا", "Özellikler"] };
