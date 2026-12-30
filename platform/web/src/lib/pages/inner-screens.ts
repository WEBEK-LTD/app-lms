import type { AppType, AppVertical } from "../data/types";

/**
 * 120.4 The app's screens opened from the tabs that a Studio page can be
 * drawn around too (`StudioPage.screen`), besides the ones a tab or a button
 * opens (`SCREENS`): a shipment, a restaurant's menu, the cart and the
 * checkout, an order, a ride on its way, a course and its lessons, the
 * school's parts, the account's pages. Each is at its address in the app
 * (mobile/lib/core/routing/inner_screens.dart has the same list;
 * tests/unit/inner-screens.test.ts compares the two). A screen with a title
 * of its own gets a page with that title in its header in the demos; one
 * whose top is its own (a cover, a map, the screen's name of what it
 * shows) gets a page with nothing over it, for the owner to add to.
 */

export interface InnerScreen {
  id: string;
  /** Where it is in the app (go_router's pattern). */
  path: string;
  /** The app types and kinds that have it; missing, every app. */
  types?: readonly AppType[];
  verticals?: readonly AppVertical[];
  /** Its fixed title, in English, Arabic and Turkish; null when its top is its own. */
  title: { en: string; ar: string; tr: string } | null;
}

const t = (en: string, ar: string, tr: string) => ({ en, ar, tr });
const LMS = ["lms"] as const;
const SCHOOL = ["school"] as const;
const TRAVEL = ["travel"] as const;
const SHOWROOM = ["car_showroom"] as const;
const REALTY = ["realty"] as const;

export const INNER_SCREENS: readonly InnerScreen[] = [
  // Every app's account.
  { id: "edit_profile", path: "/account/edit", title: t("Edit profile", "تعديل الملف الشخصي", "Profili düzenle") },
  { id: "devices", path: "/account/settings/devices", title: t("Devices", "الأجهزة", "Cihazlar") },
  { id: "change_password", path: "/account/settings/password", title: null },
  { id: "chat_conversation", path: "/chat/:id", title: null },
  // 104 Delivery.
  { id: "shipment", path: "/shipment/:id", types: ["delivery"], title: null },
  // 105.1 Food delivery, and 115 the marketplace (a food app with its market).
  { id: "restaurant_menu", path: "/restaurant/:id", types: ["food"], title: null },
  { id: "food_order", path: "/food-order/:id", types: ["food"], title: null },
  { id: "food_cart", path: "/food-cart", types: ["food"], title: t("Your cart", "سلتك", "Sepetiniz") },
  { id: "market_vendor", path: "/market/:id", verticals: ["marketplace"], title: null },
  { id: "market_list", path: "/market-list", verticals: ["marketplace"], title: null },
  { id: "market_checkout", path: "/market-checkout", verticals: ["marketplace"], title: t("Checkout", "إتمام الطلب", "Ödeme") },
  { id: "market_orders", path: "/market-orders", verticals: ["marketplace"], title: t("My orders", "طلباتي", "Siparişlerim") },
  { id: "market_order", path: "/market-order/:id", verticals: ["marketplace"], title: null },
  { id: "market_wallet", path: "/market-wallet", verticals: ["marketplace"], title: t("Wallet", "المحفظة", "Cüzdan") },
  { id: "market_complain", path: "/market-complain/:id", verticals: ["marketplace"], title: t("Report a problem", "الإبلاغ عن مشكلة", "Sorun bildir") },
  { id: "market_complaint", path: "/market-complaint/:id", verticals: ["marketplace"], title: null },
  // 105.2 Rides, and 105.9 taxis.
  { id: "ride_follow", path: "/ride/:id", types: ["rides"], title: null },
  // Academies, and 105.3 those with many teachers.
  { id: "course", path: "/course/:id", types: LMS, title: null },
  { id: "bundle", path: "/bundle/:id", types: LMS, title: null },
  { id: "lesson", path: "/lesson/:id", types: LMS, title: null },
  { id: "quiz", path: "/quiz/:id", types: LMS, title: null },
  { id: "assignment", path: "/assignment/:id", types: LMS, title: null },
  { id: "live", path: "/live/:id", types: LMS, title: null },
  { id: "question", path: "/question/:id", types: LMS, title: null },
  { id: "learning_paths", path: "/learning-paths", types: LMS, title: t("Learning paths", "مسارات التعلم", "Öğrenme yolları") },
  { id: "learning_path", path: "/learning-path/:id", types: LMS, title: null },
  { id: "leaderboard", path: "/course/:id/leaderboard", types: LMS, title: t("Leaderboard", "لوحة المتصدرين", "Liderlik tablosu") },
  { id: "course_notes", path: "/course/:id/notes", types: LMS, title: t("My notes", "ملاحظاتي", "Notlarım") },
  { id: "lesson_discussion", path: "/lesson/:id/discussion", types: LMS, title: t("Discussion", "النقاش", "Tartışma") },
  { id: "teacher_profile", path: "/teachers/:id", types: LMS, verticals: ["instructors"], title: null },
  { id: "teach_apply", path: "/teach-apply", types: LMS, verticals: ["instructors"], title: t("Teach with us", "درّس معنا", "Bizimle öğretin") },
  { id: "certificates", path: "/account/certificates", types: LMS, title: t("Certificates", "الشهادات", "Sertifikalar") },
  { id: "quiz_results", path: "/account/quiz-results", types: LMS, title: t("Quiz results", "نتائج الاختبارات", "Sınav sonuçları") },
  { id: "live_classes", path: "/account/live-classes", types: LMS, title: t("Live classes", "الحصص المباشرة", "Canlı dersler") },
  { id: "achievements", path: "/account/achievements", types: LMS, title: t("Achievements", "الإنجازات", "Başarılar") },
  { id: "downloads", path: "/account/downloads", types: LMS, title: t("Downloads", "التنزيلات", "İndirilenler") },
  // 105.4 Schools: a student's school and a parent's.
  { id: "parent", path: "/parent", types: SCHOOL, title: null },
  { id: "parent_slips", path: "/parent/slips", types: SCHOOL, title: t("Permission slips", "أذونات الخروج", "İzin formları") },
  { id: "parent_excuses", path: "/parent/excuses", types: SCHOOL, title: t("Absence notes", "أعذار الغياب", "Devamsızlık mazeretleri") },
  { id: "parent_excuse_new", path: "/parent/excuses/new", types: SCHOOL, title: t("New absence note", "عذر غياب جديد", "Yeni mazeret") },
  { id: "parent_pickup", path: "/parent/pickup", types: SCHOOL, title: t("Pickup", "الاستلام من المدرسة", "Okuldan alma") },
  { id: "school_checkin", path: "/school/checkin", types: SCHOOL, title: t("Check-in", "تسجيل الحضور", "Giriş kaydı") },
  { id: "school_timetable", path: "/school/timetable", types: SCHOOL, title: t("Timetable", "الجدول", "Ders programı") },
  { id: "school_homework", path: "/school/homework", types: SCHOOL, title: t("Homework", "الواجبات", "Ödevler") },
  { id: "school_grades", path: "/school/grades", types: SCHOOL, title: t("Grades", "الدرجات", "Notlar") },
  { id: "school_attendance", path: "/school/attendance", types: SCHOOL, title: t("Attendance", "الحضور", "Devam") },
  { id: "school_fees", path: "/school/fees", types: SCHOOL, title: t("Fees", "المصروفات", "Ücretler") },
  { id: "school_news", path: "/school/news", types: SCHOOL, title: t("News", "الأخبار", "Haberler") },
  { id: "school_report_card", path: "/school/report-card", types: SCHOOL, title: t("Report card", "الشهادة", "Karne") },
  { id: "school_messages", path: "/school/messages", types: SCHOOL, title: t("Messages", "الرسائل", "Mesajlar") },
  { id: "school_bus", path: "/school/bus", types: SCHOOL, title: t("School bus", "باص المدرسة", "Okul servisi") },
  { id: "school_library", path: "/school/library", types: SCHOOL, title: t("Library", "المكتبة", "Kütüphane") },
  { id: "school_library_loans", path: "/school/library-loans", types: SCHOOL, title: t("My loans", "كتبي المستعارة", "Ödünç aldıklarım") },
  { id: "school_library_book", path: "/school/library/book/:id", types: SCHOOL, title: null },
  { id: "school_calendar", path: "/school/calendar", types: SCHOOL, title: t("Calendar", "التقويم", "Takvim") },
  { id: "school_exams", path: "/school/exams", types: SCHOOL, title: t("Exams", "الامتحانات", "Sınavlar") },
  { id: "school_behaviour", path: "/school/behaviour", types: SCHOOL, title: t("Behaviour", "السلوك", "Davranış") },
  { id: "school_reports", path: "/school/reports", types: SCHOOL, title: t("Reports", "التقارير", "Raporlar") },
  { id: "uni_registration", path: "/school/uni-registration", types: SCHOOL, title: t("Registration", "تسجيل المقررات", "Ders kaydı") },
  { id: "uni_timetable", path: "/school/uni-timetable", types: SCHOOL, title: t("Timetable", "الجدول", "Ders programı") },
  { id: "uni_results", path: "/school/uni-results", types: SCHOOL, title: t("Results", "النتائج", "Sonuçlar") },
  { id: "uni_transcript", path: "/school/uni-transcript", types: SCHOOL, title: t("Transcript", "كشف الدرجات", "Transkript") },
  { id: "uni_plan", path: "/school/uni-plan", types: SCHOOL, title: t("Study plan", "الخطة الدراسية", "Ders planı") },
  // 126 Travel: the hotels, the flights, booking and the trip (each screen's top is its own).
  { id: "travel_hotel", path: "/travel/hotel/:id", types: TRAVEL, title: null },
  { id: "hotel_results", path: "/travel/hotels", types: TRAVEL, title: null },
  { id: "hotel_map", path: "/travel/hotel-map", types: TRAVEL, title: null },
  { id: "hotel_rooms", path: "/travel/hotel/:id/rooms", types: TRAVEL, title: null },
  { id: "hotel_checkout", path: "/travel/checkout", types: TRAVEL, title: null },
  { id: "flight_results", path: "/travel/flights", types: TRAVEL, title: null },
  { id: "flight_fares", path: "/travel/fares", types: TRAVEL, title: null },
  { id: "price_calendar", path: "/travel/calendar", types: TRAVEL, title: null },
  { id: "seat_map", path: "/travel/seats", types: TRAVEL, title: null },
  { id: "flight_extras", path: "/travel/extras", types: TRAVEL, title: null },
  { id: "trip_bundle", path: "/travel/bundle", types: TRAVEL, title: null },
  { id: "trip_checkout", path: "/travel/book", types: TRAVEL, title: null },
  { id: "travel_trip", path: "/travel/trip/:id", types: TRAVEL, title: null },
  { id: "boarding_pass", path: "/travel/trip/:id/passes", types: TRAVEL, title: null },
  { id: "manage_booking", path: "/travel/trip/:id/manage", types: TRAVEL, title: null },
  { id: "review_stay", path: "/travel/trip/:id/review", types: TRAVEL, title: null },
  // 260 A car showroom: a car's page, booking its test drive and renting it (each screen's top is its own).
  { id: "showroom_car", path: "/showroom/car/:id", types: SHOWROOM, title: null },
  { id: "showroom_test_drive", path: "/showroom/car/:id/test-drive", types: SHOWROOM, title: null },
  { id: "showroom_rental", path: "/showroom/car/:id/rent", types: SHOWROOM, title: null },
  // 310 A real estate company: a project, a home, its rooms all around, booking a visit, homes side by side and a contract (each screen's top is its own).
  { id: "realty_project", path: "/realty/project/:id", types: REALTY, title: null },
  { id: "realty_unit", path: "/realty/home/:id", types: REALTY, title: null },
  { id: "realty_tour", path: "/realty/home/:id/tour", types: REALTY, title: null },
  { id: "realty_visit", path: "/realty/visit", types: REALTY, title: null },
  { id: "realty_compare", path: "/realty/compare", types: REALTY, title: null },
  { id: "realty_contract", path: "/realty/contract/:id", types: REALTY, title: null },
];

export const INNER_SCREEN_IDS = INNER_SCREENS.map((s) => s.id);

/** The names of the screens whose top is their own: in the editor, and 295.7 in the reader's language on a template's page (lib/studio-market/catalog.ts `pageName`). */
const NAMES: Record<string, { en: string; ar: string; tr: string }> = {
  change_password: t("Change password", "تغيير كلمة المرور", "Şifreyi değiştir"),
  chat_conversation: t("A conversation", "محادثة", "Bir sohbet"),
  shipment: t("A shipment", "شحنة", "Bir gönderi"),
  restaurant_menu: t("A restaurant's menu", "قائمة مطعم", "Bir restoranın menüsü"),
  food_order: t("An order", "طلب", "Bir sipariş"),
  market_vendor: t("A place's page", "صفحة مكان", "Bir yerin sayfası"),
  market_list: t("A list of places", "قائمة أماكن", "Bir yer listesi"),
  market_order: t("An order", "طلب", "Bir sipariş"),
  market_complaint: t("A complaint", "شكوى", "Bir şikâyet"),
  ride_follow: t("A ride on its way", "رحلة في الطريق", "Yoldaki bir yolculuk"),
  course: t("A course", "دورة", "Bir kurs"),
  bundle: t("A bundle", "باقة", "Bir paket"),
  lesson: t("A lesson", "درس", "Bir ders"),
  quiz: t("A quiz", "اختبار", "Bir sınav"),
  assignment: t("An assignment", "واجب", "Bir ödev"),
  live: t("A live session", "حصة مباشرة", "Bir canlı ders"),
  question: t("A question", "سؤال", "Bir soru"),
  learning_path: t("A learning path", "مسار تعلم", "Bir öğrenme yolu"),
  teacher_profile: t("A teacher's page", "صفحة معلم", "Bir öğretmenin sayfası"),
  parent: t("Parent", "وليّ الأمر", "Veli"),
  school_library_book: t("A library book", "كتاب من المكتبة", "Kütüphaneden bir kitap"),
  travel_hotel: t("A hotel's page", "صفحة فندق", "Bir otelin sayfası"),
  hotel_results: t("Hotels found", "نتائج الفنادق", "Bulunan oteller"),
  hotel_map: t("Hotels on the map", "الفنادق على الخريطة", "Haritadaki oteller"),
  hotel_rooms: t("A hotel's rooms", "غرف فندق", "Bir otelin odaları"),
  hotel_checkout: t("Booking a stay", "حجز إقامة", "Konaklama rezervasyonu"),
  flight_results: t("Flights found", "نتائج الرحلات الجوية", "Bulunan uçuşlar"),
  flight_fares: t("A flight's fares", "أسعار رحلة جوية", "Bir uçuşun ücretleri"),
  price_calendar: t("Prices by date", "الأسعار حسب التاريخ", "Tarihe göre fiyatlar"),
  seat_map: t("Choosing seats", "اختيار المقاعد", "Koltuk seçimi"),
  flight_extras: t("Bags and meals", "الأمتعة والوجبات", "Bagaj ve yemek"),
  trip_bundle: t("Stay + Flight", "إقامة + رحلة جوية", "Konaklama + Uçuş"),
  trip_checkout: t("Booking a trip", "حجز رحلة", "Seyahat rezervasyonu"),
  travel_trip: t("A trip", "رحلة", "Bir seyahat"),
  boarding_pass: t("Boarding passes", "بطاقات الصعود", "Biniş kartları"),
  manage_booking: t("Changing a booking", "تغيير حجز", "Rezervasyon değişikliği"),
  review_stay: t("Reviewing a stay", "تقييم إقامة", "Konaklama değerlendirmesi"),
  showroom_car: t("A car's page", "صفحة سيارة", "Bir aracın sayfası"),
  showroom_test_drive: t("Booking a test drive", "حجز تجربة قيادة", "Test sürüşü randevusu"),
  showroom_rental: t("Renting a car", "استئجار سيارة", "Araç kiralama"),
  realty_project: t("A project's page", "صفحة مشروع", "Bir projenin sayfası"),
  realty_unit: t("A home's page", "صفحة وحدة", "Bir evin sayfası"),
  realty_tour: t("Inside a home (360°)", "داخل الوحدة (360°)", "Evin içi (360°)"),
  realty_visit: t("Booking a visit", "حجز معاينة", "Ziyaret randevusu"),
  realty_compare: t("Comparing homes", "مقارنة الوحدات", "Evleri karşılaştırma"),
  realty_contract: t("A contract", "عقد", "Sözleşme"),
};

/** A screen's name in the editor and in messages (English), or in Arabic or Turkish. */
export function innerScreenName(id: string, lang: "en" | "ar" | "tr" = "en"): string | undefined {
  const s = innerScreen(id);
  return s ? ((s.title ?? NAMES[id])?.[lang] ?? id) : undefined;
}

/** The inner screens this app has. */
export function innerScreensFor(app: { appType: string; vertical?: string | null }): InnerScreen[] {
  return INNER_SCREENS.filter((s) => {
    if (!s.types && !s.verticals) return true;
    const byType = s.types ? (s.types as readonly string[]).includes(app.appType) : false;
    const byVertical = s.verticals && app.vertical ? (s.verticals as readonly string[]).includes(app.vertical) : false;
    // A screen of a kind (a marketplace's) only there; one of a type in every app of it.
    if (s.verticals && !s.types) return byVertical;
    if (s.verticals && s.types) return byType && byVertical;
    return byType;
  });
}

export function innerScreen(id: string): InnerScreen | undefined {
  return INNER_SCREENS.find((s) => s.id === id);
}

/**
 * 120.4 The titles of the screens a tab or a button opens that aren't a
 * demo's tabs, for their pages in the demos; staff screens (a courier's, a
 * driver's, a teacher's desk) have none, and so no page.
 */
export const OWN_SCREEN_TITLES: Partial<Record<string, { en: string; ar: string; tr: string }>> = {
  settings: t("Settings", "الإعدادات", "Ayarlar"),
  notifications: t("Notifications", "الإشعارات", "Bildirimler"),
  orders: t("My orders", "طلباتي", "Siparişlerim"),
  search: t("Search", "البحث", "Ara"),
  favorites: t("Wishlist", "المفضلة", "Favoriler"),
  messages: t("Messages", "الرسائل", "Mesajlar"),
  cart: t("Your cart", "سلتك", "Sepetiniz"),
  teachers: t("Teachers", "المعلمون", "Öğretmenler"),
  courses: t("Courses", "الدورات", "Kurslar"),
  my_courses: t("My courses", "دوراتي", "Kurslarım"),
  restaurants: t("Restaurants", "المطاعم", "Restoranlar"),
  food_orders: t("My orders", "طلباتي", "Siparişlerim"),
  club: t("Club", "النادي", "Kulüp"),
  send_parcel: t("Send a parcel", "إرسال طرد", "Kargo gönder"),
  shipments: t("My shipments", "شحناتي", "Gönderilerim"),
  ride: t("Ride", "رحلة", "Yolculuk"),
  my_rides: t("My rides", "رحلاتي", "Yolculuklarım"),
  school: t("School", "المدرسة", "Okul"),
};
