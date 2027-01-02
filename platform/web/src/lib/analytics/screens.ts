import type { Lang } from "@/i18n/config";
import { INNER_SCREENS, innerScreenName } from "../pages/inner-screens";

/**
 * 295.18 The screens people open in an app, named for the usage statistics
 * in the owner's language. The app reports a screen by a word made of its
 * address, never its IDs (`screenKindOf` in
 * mobile/lib/core/services/analytics.dart: "/account/orders/5" is "order"),
 * and the statistics showed that word itself: "Account orders", "Home", in
 * English on an Arabic page too. The screens Studio draws a page around have
 * their names (lib/pages/inner-screens.ts); the others are here, as the app
 * calls them. mobile/test/support/screen_kinds.json is every screen, written
 * from the app's own routes; tests/unit/phase295-screen-names.test.ts reads
 * it, so a new screen can't come without its name.
 */

type Names = Record<Lang, string>;
const t = (en: string, ar: string, tr: string): Names => ({ en, ar, tr });

const NAMES: Readonly<Record<string, Names>> = {
  // Every app: its pages, signing in and the account.
  home: t("Home", "الرئيسية", "Ana sayfa"),
  search: t("Search", "البحث", "Arama"),
  page: t("A page", "صفحة", "Bir sayfa"),
  web: t("A web page", "صفحة ويب", "Bir web sayfası"),
  web_tab: t("A web page", "صفحة ويب", "Bir web sayfası"),
  embed: t("A video in full screen", "فيديو بملء الشاشة", "Tam ekran bir video"),
  open: t("Opening a link", "فتح رابط", "Bir bağlantının açılması"),
  notifications: t("Notifications", "الإشعارات", "Bildirimler"),
  favorites: t("Favorites", "المفضلة", "Favoriler"),
  messages: t("Messages", "الرسائل", "Mesajlar"),
  conversation: t("A conversation", "محادثة", "Bir sohbet"),
  chat: t("Chat", "المحادثة", "Sohbet"),
  sign_in: t("Sign in", "تسجيل الدخول", "Giriş"),
  sign_in_code: t("The sign-in code", "رمز الدخول", "Giriş kodu"),
  sign_in_details: t("A new account's details", "بيانات حساب جديد", "Yeni hesabın bilgileri"),
  sign_in_forgot: t("Forgotten password", "نسيان كلمة المرور", "Unutulan şifre"),
  sign_in_new_password: t("A new password", "كلمة مرور جديدة", "Yeni bir şifre"),
  account: t("Account", "الحساب", "Hesap"),
  account_settings: t("Settings", "الإعدادات", "Ayarlar"),
  account_orders: t("My orders", "طلباتي", "Siparişlerim"),
  order: t("An order", "طلب", "Bir sipariş"),
  account_points: t("My points", "نقاطي", "Puanlarım"),
  account_groups: t("My groups", "مجموعاتي", "Gruplarım"),
  account_memberships: t("My memberships", "عضوياتي", "Üyeliklerim"),
  // Shops.
  shop: t("Shop", "المتجر", "Mağaza"),
  product: t("A product", "منتج", "Bir ürün"),
  product_reviews: t("A product's reviews", "مراجعات منتج", "Bir ürünün yorumları"),
  cart: t("Cart", "السلة", "Sepet"),
  wishlist: t("Wishlist", "قائمة الرغبات", "İstek listesi"),
  boutiques: t("Boutiques", "البوتيكات", "Butikler"),
  wheel: t("Spin the wheel", "أدر العجلة", "Çarkı çevirin"),
  shop_live: t("Live shopping", "التسوق المباشر", "Canlı alışveriş"),
  bouquet: t("Build your bouquet", "صمّم باقتك", "Buketini oluştur"),
  compare: t("Compare", "المقارنة", "Karşılaştırma"),
  trade_in: t("Trade-in", "استبدال جهاز قديم", "Eski cihaz takası"),
  build_pc: t("Build your PC", "ابنِ جهازك بنفسك", "Bilgisayarını topla"),
  spec_products: t("Products by a specification", "منتجات حسب مواصفة", "Bir özelliğe göre ürünler"),
  // Bookings, clinics and gyms.
  services: t("Services", "الخدمات", "Hizmetler"),
  service: t("A service", "خدمة", "Bir hizmet"),
  appointments: t("Appointments", "المواعيد", "Randevular"),
  appointment: t("An appointment", "موعد", "Bir randevu"),
  classes: t("Class timetable", "جدول الحصص", "Ders programı"),
  memberships: t("Membership", "العضوية", "Üyelik"),
  // Properties, news, events and charities.
  listing: t("A property", "عقار", "Bir ilan"),
  articles: t("All articles", "كل المقالات", "Tüm makaleler"),
  article: t("An article", "مقال", "Bir makale"),
  saved: t("Saved", "المحفوظات", "Kaydedilenler"),
  events: t("All events", "كل الفعاليات", "Tüm etkinlikler"),
  event: t("An event", "فعالية", "Bir etkinlik"),
  tickets: t("My tickets", "تذاكري", "Biletlerim"),
  ticket: t("A ticket", "تذكرة", "Bir bilet"),
  campaigns: t("All campaigns", "كل الحملات", "Tüm kampanyalar"),
  campaign: t("A campaign", "حملة", "Bir kampanya"),
  my_donations: t("My donations", "تبرعاتي", "Bağışlarım"),
  // Delivery, food and many shops.
  send: t("Send a parcel", "إرسال طرد", "Paket gönderme"),
  shipments: t("My shipments", "شحناتي", "Gönderilerim"),
  courier: t("Courier", "المندوب", "Kurye"),
  courier_job: t("A courier's job", "مهمة مندوب", "Bir kurye işi"),
  restaurants: t("Restaurants", "المطاعم", "Restoranlar"),
  food_orders: t("My orders", "طلباتي", "Siparişlerim"),
  restaurant_desk: t("The restaurant's orders", "طلبات المطعم", "Restoranın siparişleri"),
  restaurant_order: t("One of the restaurant's orders", "طلب من طلبات المطعم", "Restoranın bir siparişi"),
  market_club: t("Club", "النادي", "Kulüp"),
  market_search: t("Search", "البحث", "Arama"),
  vendor_desk: t("The store's orders", "طلبات المتجر", "İşletmenin siparişleri"),
  vendor_order: t("One of the store's orders", "طلب من طلبات المتجر", "İşletmenin bir siparişi"),
  vendor_pick: t("Picking an order", "تجهيز طلب", "Bir siparişi toplama"),
  vendor_stock: t("The store's stock", "مخزون المتجر", "İşletmenin stoku"),
  vendor_statements: t("The store's statements", "كشوف حساب المتجر", "İşletmenin hesap özetleri"),
  vendor_complaints: t("The store's complaints", "شكاوى المتجر", "İşletmenin şikâyetleri"),
  vendor_hours: t("The store's hours", "مواعيد المتجر", "İşletmenin saatleri"),
  // Rides.
  ride: t("Ride", "مشوار", "Yolculuk"),
  my_rides: t("My rides", "مشاويري", "Yolculuklarım"),
  driver: t("Driver", "السائق", "Sürücü"),
  driver_ride: t("A driver's ride", "مشوار سائق", "Bir sürücünün yolculuğu"),
  // Academies.
  courses: t("All courses", "كل الدورات", "Tüm kurslar"),
  my_courses: t("My courses", "دوراتي", "Kurslarım"),
  course_cart: t("Cart", "السلة", "Sepet"),
  teachers: t("Teachers", "المدرّسون", "Eğitmenler"),
  teacher_desk: t("Teacher", "المدرّس", "Eğitmen"),
  teacher_course: t("A teacher's course", "دورة مدرّس", "Bir eğitmenin kursu"),
  teacher_course_new: t("New course", "دورة جديدة", "Yeni kurs"),
  // Schools: the class's teachers, the staff and the bus.
  school: t("School", "المدرسة", "Okul"),
  school_bus_duty: t("Bus duty", "مهام الحافلة", "Servis görevi"),
  school_bus_duty_run: t("A bus trip", "رحلة حافلة", "Bir servis seferi"),
  classroom: t("Classroom", "الفصل", "Sınıf"),
  classroom_class: t("A class", "فصل", "Bir sınıf"),
  classroom_class_attendance: t("A class's attendance", "حضور فصل", "Bir sınıfın yoklaması"),
  classroom_class_behaviour: t("A class's behaviour", "سلوك فصل", "Bir sınıfın davranışı"),
  classroom_class_gradebook: t("A class's gradebook", "سجل درجات فصل", "Bir sınıfın not defteri"),
  classroom_class_syllabus: t("A class's syllabus", "منهج فصل", "Bir sınıfın müfredatı"),
  classroom_homework: t("A class's homework", "واجب فصل", "Bir sınıfın ödevi"),
  classroom_assessment: t("An exam or a quiz", "امتحان أو اختبار", "Bir sınav veya kısa sınav"),
  classroom_exams: t("Exams", "الامتحانات", "Sınavlar"),
  classroom_calendar: t("Calendar", "التقويم", "Takvim"),
  classroom_reports: t("Reports to the school", "التقارير إلى المدرسة", "Okula raporlar"),
  classroom_report: t("A report to the school", "تقرير إلى المدرسة", "Okula bir rapor"),
  classroom_section: t("A section", "شُعبة", "Bir şube"),
  classroom_section_attendance: t("A section's attendance", "حضور شُعبة", "Bir şubenin yoklaması"),
  classroom_advisees: t("My advisees", "طلابي في الإرشاد", "Danışmanlık öğrencilerim"),
  classroom_advisee: t("An advisee", "طالب في الإرشاد", "Bir danışmanlık öğrencisi"),
  staff: t("Staff", "الموظفون", "Personel"),
  staff_calendar: t("Staff calendar", "تقويم الموظفين", "Personel takvimi"),
  staff_leave: t("Leave requests", "طلبات الإجازة", "İzin talepleri"),
  staff_leave_new: t("Ask for leave", "طلب إجازة", "İzin isteme"),
  staff_news: t("Staff news", "أخبار الموظفين", "Personel duyuruları"),
  staff_payslips: t("My payslips", "قسائم راتبي", "Bordrolarım"),
  staff_payslip: t("A payslip", "قسيمة راتب", "Bir bordro"),
  // Travel.
  explore: t("Explore", "استكشف", "Keşfet"),
  stays: t("Stays", "الإقامات", "Konaklama"),
  flights: t("Flights", "الطيران", "Uçuşlar"),
  trips: t("Trips", "رحلاتي", "Seyahatler"),
  travel_saved: t("Saved hotels", "الفنادق المحفوظة", "Kaydedilen oteller"),
  price_alerts: t("Price alerts", "تنبيهات الأسعار", "Fiyat alarmları"),
  // Communities.
  community: t("Community", "المجتمع", "Topluluk"),
  community_groups: t("Groups", "المجموعات", "Gruplar"),
  community_questions: t("Questions", "الأسئلة", "Sorular"),
  community_question: t("A question", "سؤال", "Bir soru"),
  community_messages: t("Members' messages", "رسائل الأعضاء", "Üyelerin mesajları"),
  community_conversation: t("A conversation", "محادثة", "Bir sohbet"),
  community_me: t("Member's profile", "ملف العضو", "Üye profili"),
  // 310 Real estate companies.
  home_services: t("Services near the customer", "الخدمات القريبة من العميل", "Müşteriye yakın hizmetler"),
  service_address: t("The customer's address", "عنوان العميل", "Müşterinin adresi"),
  service_requests: t("Requests", "الطلبات", "Talepler"),
  home_service_send: t("Sending a request", "إرسال طلب", "Talep gönderme"),
  home_service_request: t("A request and its prices", "طلب وعروض أسعاره", "Talep ve fiyatları"),
  home_service_request_messages: t("A request's messages", "رسائل طلب", "Talep mesajları"),
  service_work: t("The professional's requests nearby", "الطلبات القريبة من الفني", "Ustanın yakınındaki talepler"),
  service_jobs: t("The professional's jobs", "أعمال الفني", "Ustanın işleri"),
  service_earnings: t("The professional's earnings", "أرباح الفني", "Ustanın kazancı"),
  home_service_job: t("A job and its steps", "طلب وخطواته", "Bir iş ve adımları"),
  home_service_join: t("Applying as a professional", "التقديم كفني", "Usta olarak başvurma"),
  home_service_me: t("The professional's own page", "صفحة الفني", "Ustanın kendi sayfası"),
  home_service_area: t("Where the professional works", "منطقة عمل الفني", "Ustanın çalışma bölgesi"),
  explore_homes: t("Projects and homes", "المشاريع والوحدات", "Projeler ve evler"),
  find_home: t("Search homes", "البحث عن وحدة", "Ev arama"),
  saved_homes: t("Saved homes", "الوحدات المحفوظة", "Kaydedilen evler"),
  my_home: t("My home", "منزلي", "Evim"),
  // Car showrooms.
  cars: t("Cars", "السيارات", "Arabalar"),
  rent_cars: t("Cars for rent", "سيارات للإيجار", "Kiralık arabalar"),
  saved_cars: t("Saved cars", "السيارات المحفوظة", "Kaydedilen arabalar"),
  sell_car: t("Sell your car", "بِع سيارتك", "Arabanı sat"),
  my_showroom: t("Bookings", "الحجوزات", "Rezervasyonlar"),
  showroom_cars_offered: t("Cars offered to the showroom", "سيارات معروضة على المعرض", "Galeriye sunulan arabalar"),
  showroom_inquiries: t("Inquiries", "الاستفسارات", "Sorular"),
  showroom_rentals: t("Rentals", "الإيجارات", "Kiralamalar"),
  showroom_test_drives: t("Test drives", "تجارب القيادة", "Test sürüşleri"),
};

/** The word an app reports a screen by, from its address in the app: what `screenKindOf` gives there. */
export function screenKindAt(path: string): string {
  const parts = path.split("/").filter(Boolean);
  const isId = (part: string) => part.startsWith(":") || /\d/.test(part);
  if (["page", "article", "ticket"].includes(parts[0]!)) return parts[0]!;
  if (parts[0] === "chat") return parts.length > 1 ? "chat_conversation" : "chat";
  if (parts[0] === "messages" && parts.length > 1 && isId(parts.at(-1)!)) return "conversation";
  if (parts.length === 3 && parts[0] === "account" && parts[1] === "orders" && isId(parts[2]!)) return "order";
  return parts
    .filter((part) => !isId(part))
    .map((part) => part.replaceAll("-", "_").toLowerCase())
    .join("_");
}

const INNER = new Map(INNER_SCREENS.map((s) => [screenKindAt(s.path), s.id]));

/** Whether a screen has a name (every screen of today's app does). */
export function isNamedScreen(kind: string): boolean {
  return Object.hasOwn(NAMES, kind) || INNER.has(kind);
}

/** A screen's name in the statistics; one we don't know yet (a newer app's) by its own words: "course_list" is "Course list". */
export function screenName(kind: string, lang: Lang = "en"): string {
  // An app's web tabs: "web_tab_blog" by the tab's own name.
  const known = kind.startsWith("web_tab") ? "web_tab" : kind;
  if (Object.hasOwn(NAMES, known)) return NAMES[known]![lang];
  const inner = INNER.get(kind);
  if (inner) return innerScreenName(inner, lang)!;
  const words = kind.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
