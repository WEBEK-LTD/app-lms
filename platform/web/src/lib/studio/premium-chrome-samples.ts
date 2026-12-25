import type { IconName } from "@/components/icon-names";

/**
 * 295.10 What the drawings of the account, the notifications and the lists
 * show (components/studio/premium-chrome.tsx), by the kind of app: a school's
 * notices are its homework and who arrived, a ride app's list is its rides.
 * The account's entries are the ones the app has there (mobile/lib/modules/
 * shared/account/profile_screen.dart), in its words (mobile/lib/l10n/
 * app_*.arb); the notices are worded as the app really sends them
 * (lib/{rides,delivery,food,travel,school,showroom}/notify.ts and
 * lib/hosted/auto-notifications.ts), which tests/unit/phase295-samples.test.ts
 * holds together.
 */
type Lang = "en" | "ar" | "tr";
type Words = Record<Lang, string>;

export interface ChromeEntry {
  icon: IconName;
  label: string;
  /** The number the app shows in place of the icon among the quick entries (the shop's points). */
  value?: string;
}

export interface ChromeNote {
  icon: IconName;
  head: string;
  text: string;
}

export interface ChromeListed {
  icon: IconName;
  title: string;
  meta: string;
  status: string;
  /** Over (delivered, used), or still going. */
  done: boolean;
}

const asLang = (lang: string): Lang => (lang === "ar" || lang === "tr" ? lang : "en");

// ——— The account's own entries ———

const ENTRIES = {
  orders: { icon: "receipt_long", en: "My orders", ar: "طلباتي", tr: "Siparişlerim" },
  points: { icon: "redeem", en: "My points", ar: "نقاطي", tr: "Puanlarım", value: "340" },
  certificates: { icon: "workspace_premium", en: "My certificates", ar: "شهاداتي", tr: "Sertifikalarım" },
  wishlist: { icon: "favorite", en: "Wishlist", ar: "قائمة الرغبات", tr: "İstek listesi" },
  shipments: { icon: "package_2", en: "My shipments", ar: "شحناتي", tr: "Gönderilerim" },
  rides: { icon: "receipt_long", en: "My rides", ar: "مشاويري", tr: "Yolculuklarım" },
} as const satisfies Record<string, Words & { icon: IconName; value?: string }>;

/** The entries of its own an app's account has, by what runs it; the others have only what every app has (Notifications, Settings, help). */
const OWN: Record<string, readonly (keyof typeof ENTRIES)[]> = {
  store: ["orders", "points", "wishlist"],
  lms: ["orders", "certificates", "wishlist"],
  booking: ["orders"],
  events: ["orders"],
  food: ["orders"],
  delivery: ["shipments"],
  rides: ["rides"],
};

/** The person's own entries in the account, before what every app has there. */
export function accountEntries(app: string | null | undefined, lang: string): ChromeEntry[] {
  return (OWN[app ?? "store"] ?? []).map((key) => {
    const e: Words & { icon: IconName; value?: string } = ENTRIES[key];
    return { icon: e.icon, label: e[asLang(lang)], ...(e.value ? { value: e.value } : {}) };
  });
}

// ——— The settings ———

const ALERTS = {
  lessons: { en: "New lessons in my courses", ar: "الدروس الجديدة في دوراتي", tr: "Kurslarımdaki yeni dersler" },
  announcements: { en: "Instructor announcements", ar: "إعلانات المدرّبين", tr: "Eğitmen duyuruları" },
  reminder: { en: "Daily study reminder", ar: "تذكير يومي بالدراسة", tr: "Günlük çalışma hatırlatıcısı" },
  breaking: { en: "Breaking news", ar: "الأخبار العاجلة", tr: "Son dakika haberleri" },
  campaigns: { en: "Campaign updates", ar: "أخبار الحملات", tr: "Kampanya haberleri" },
  orders: { en: "Order updates", ar: "تحديثات الطلبات", tr: "Sipariş güncellemeleri" },
  offers: { en: "News and offers", ar: "الأخبار والعروض", tr: "Haberler ve kampanyalar" },
} as const satisfies Record<string, Words>;

/** The notifications a person turns on or off in the settings, by what runs the app; the others have only the last. */
const ALERTS_OF: Record<string, readonly (keyof typeof ALERTS)[]> = {
  store: ["orders", "offers"],
  lms: ["lessons", "announcements", "reminder"],
  news: ["breaking", "offers"],
  donations: ["campaigns", "offers"],
};

export function settingsAlerts(app: string | null | undefined, lang: string): string[] {
  return (ALERTS_OF[app ?? "store"] ?? (["offers"] as const)).map((key) => ALERTS[key][asLang(lang)]);
}

/** The phones on the registered devices' page, this one first. */
export function chromeDevices(lang: string): { icon: IconName; name: string; used: string }[] {
  const l = asLang(lang);
  return [
    { icon: "phone_iphone", name: "iPhone 16", used: { en: "today", ar: "اليوم", tr: "bugün" }[l] },
    { icon: "smartphone", name: "Galaxy S25", used: { en: "2 November", ar: "2 نوفمبر", tr: "2 Kasım" }[l] },
  ];
}

// ——— The notifications ———

type Note = { icon: IconName } & Record<Lang, readonly [head: string, text: string]>;

const WELCOME: Note = {
  icon: "waving_hand",
  en: ["Welcome", "Thanks for joining us."],
  ar: ["أهلًا بك", "شكرًا لانضمامك إلينا."],
  tr: ["Hoş geldiniz", "Aramıza katıldığınız için teşekkürler."],
};

const OFFER: Note = {
  icon: "local_offer",
  en: ["A new offer for you", "See what's new this week."],
  ar: ["عرض جديد لك", "اطّلع على الجديد هذا الأسبوع."],
  tr: ["Size yeni bir teklif", "Bu haftanın yeniliklerine bakın."],
};

/** The newest first; `{course}` is the academy's own first course. */
const NOTES: Record<string, readonly [Note, Note, Note]> = {
  store: [
    {
      icon: "local_shipping",
      en: ["Your order is on its way", "Order #1042 is with the courier."],
      ar: ["طلبك في الطريق", "الطلب رقم 1042 مع مندوب التوصيل."],
      tr: ["Siparişiniz yolda", "1042 numaralı sipariş kuryede."],
    },
    WELCOME,
    OFFER,
  ],
  lms: [
    {
      icon: "live_tv",
      en: ["Live class at 18:00", "Questions and answers in {course}. Open it in the app to join."],
      ar: ["حصة مباشرة الساعة 18:00", "أسئلة وأجوبة في {course}. افتحها في التطبيق للانضمام."],
      tr: ["Canlı ders saat 18:00", "{course}: Soru cevap. Katılmak için uygulamada açın."],
    },
    {
      icon: "schedule",
      en: ["Time to study", "A few minutes today keeps you going in {course}."],
      ar: ["حان وقت الدراسة", "دقائق قليلة اليوم تُبقيك مستمرًا في {course}."],
      tr: ["Ders zamanı", "Bugün birkaç dakika, {course} kursunda ilerlemenizi sürdürür."],
    },
    WELCOME,
  ],
  school: [
    {
      icon: "how_to_reg",
      en: ["Adam arrived at school", "Adam checked in at 7:52."],
      ar: ["وصل آدم إلى المدرسة", "سجّل آدم حضوره الساعة 7:52."],
      tr: ["Adem okula geldi", "Adem saat 7:52 itibarıyla giriş yaptı."],
    },
    {
      icon: "assignment",
      en: ["New Maths homework", "Page 42, exercises 3 and 4, due tomorrow."],
      ar: ["واجب جديد في الرياضيات", "صفحة 42، التمرينان 3 و4، يُسلَّم غدًا."],
      tr: ["Yeni Matematik ödevi", "42. sayfa, 3. ve 4. alıştırmalar, teslim yarın."],
    },
    {
      icon: "campaign",
      en: ["A trip to the museum", "Thursday morning. Please bring a packed lunch."],
      ar: ["رحلة إلى المتحف", "صباح الخميس. نرجو إحضار وجبة خفيفة."],
      tr: ["Müze gezisi", "Perşembe sabahı. Lütfen yanınızda atıştırmalık getirin."],
    },
  ],
  delivery: [
    {
      icon: "local_shipping",
      en: ["Your parcel is on the way", "S-1042 is on its way to the drop-off."],
      ar: ["الطرد في الطريق", "S-1042 في الطريق إلى مكان التسليم."],
      tr: ["Paketiniz yolda", "S-1042 teslimat adresine gidiyor."],
    },
    {
      icon: "two_wheeler",
      en: ["A courier has your shipment", "Khaled is coming to pick up S-1045."],
      ar: ["مندوب في طريقه إليك", "خالد في الطريق لاستلام S-1045."],
      tr: ["Gönderiniz bir kuryede", "Kerem, S-1045 gönderisini almaya geliyor."],
    },
    {
      icon: "check_circle",
      en: ["Delivered", "S-1031 was delivered. Thank you for sending with us."],
      ar: ["تم التسليم", "تم تسليم S-1031. شكرًا لثقتك بنا."],
      tr: ["Teslim edildi", "S-1031 teslim edildi. Bizi tercih ettiğiniz için teşekkürler."],
    },
  ],
  food: [
    {
      icon: "two_wheeler",
      en: ["Your order is on the way", "F-1042 is on its way to you."],
      ar: ["طلبك في الطريق", "F-1042 في الطريق إليك."],
      tr: ["Siparişiniz yolda", "F-1042 size doğru yolda."],
    },
    {
      icon: "restaurant",
      en: ["Enjoy your meal", "F-1031 was delivered. Rate Sahara Grill in the app."],
      ar: ["بالهنا والشفا", "تم تسليم F-1031. قيّم صحارى جريل من التطبيق."],
      tr: ["Afiyet olsun", "F-1031 teslim edildi. Sahara Grill restoranını uygulamada değerlendirin."],
    },
    OFFER,
  ],
  rides: [
    {
      icon: "location_on",
      en: ["Your driver is here", "Omar is waiting at the pickup for R-2051."],
      ar: ["وصل السائق", "عمر بانتظارك عند نقطة الانطلاق للرحلة R-2051."],
      tr: ["Sürücünüz geldi", "Ömer, R-2051 için alış noktasında bekliyor."],
    },
    {
      icon: "local_taxi",
      en: ["Your driver is on the way", "Omar accepted R-2051."],
      ar: ["السائق في الطريق إليك", "قبل عمر الرحلة R-2051."],
      tr: ["Sürücünüz yolda", "Ömer, R-2051 yolculuğunu kabul etti."],
    },
    OFFER,
  ],
  travel: [
    {
      icon: "flight",
      en: ["IST → DXB", "NT 214 is on time · Gate 12"],
      ar: ["IST → DXB", "NT 214 في موعدها · البوابة 12"],
      tr: ["IST → DXB", "NT 214 zamanında · Kapı 12"],
    },
    {
      icon: "check_circle",
      en: ["Your booking is confirmed", "T-K7Q2MD is confirmed. Your trip is in the app."],
      ar: ["تم تأكيد حجزك", "تم تأكيد الحجز T-K7Q2MD. تجد رحلتك في التطبيق."],
      tr: ["Rezervasyonunuz onaylandı", "T-K7Q2MD onaylandı. Seyahatiniz uygulamada."],
    },
    OFFER,
  ],
  booking: [
    {
      icon: "event_available",
      en: ["Your appointment is confirmed", "Consultation with Mariam, tomorrow at 17:00."],
      ar: ["تم تأكيد موعدك", "استشارة مع مريم، غدًا الساعة 17:00."],
      tr: ["Randevunuz onaylandı", "Meryem ile Danışma, yarın 17:00."],
    },
    WELCOME,
    OFFER,
  ],
  events: [
    {
      icon: "confirmation_number",
      en: ["Music night is coming up", "It starts tomorrow at 20:00. Your tickets are in the app."],
      ar: ["حفل الموسيقى قريبًا", "يبدأ غدًا الساعة 20:00. تذاكرك في التطبيق."],
      tr: ["Müzik gecesi yaklaşıyor", "Başlangıç: yarın 20:00. Biletleriniz uygulamada."],
    },
    WELCOME,
    OFFER,
  ],
  car_showroom: [
    {
      icon: "directions_car",
      en: ["Your test drive is confirmed", "BMW M4 Coupe, Saturday at 16:00. Bring your driving licence."],
      ar: ["تم تأكيد تجربة القيادة", "BMW M4 Coupe، السبت الساعة 16:00. أحضر رخصة القيادة."],
      tr: ["Test sürüşünüz onaylandı", "BMW M4 Coupe, Cumartesi 16:00. Ehliyetinizi yanınızda getirin."],
    },
    {
      icon: "key",
      en: ["Your rental is confirmed", "R-H7M3KT is confirmed. The car is waiting for you."],
      ar: ["تم تأكيد حجز الإيجار", "تم تأكيد الحجز R-H7M3KT. السيارة بانتظارك."],
      tr: ["Kiralamanız onaylandı", "R-H7M3KT onaylandı. Araç sizi bekliyor."],
    },
    WELCOME,
  ],
  real_estate: [
    {
      icon: "home_work",
      en: ["New homes this week", "See what was added in your city."],
      ar: ["بيوت جديدة هذا الأسبوع", "اطّلع على ما أُضيف في مدينتك."],
      tr: ["Bu haftanın yeni ilanları", "Şehrinizde eklenenlere bakın."],
    },
    WELCOME,
    OFFER,
  ],
  news: [
    {
      icon: "newspaper",
      en: ["Today's top stories", "Start your day with the news that matters."],
      ar: ["أهم أخبار اليوم", "ابدأ يومك بالأخبار المهمة."],
      tr: ["Günün öne çıkanları", "Güne önemli haberlerle başlayın."],
    },
    {
      icon: "article",
      en: ["This week's long read", "Ten minutes, whenever you have them."],
      ar: ["مقال الأسبوع", "عشر دقائق متى توفّرت لك."],
      tr: ["Haftanın uzun okuması", "Vaktiniz olduğunda on dakika."],
    },
    WELCOME,
  ],
  donations: [
    {
      icon: "volunteer_activism",
      en: ["Thank you for your donation", "Your receipt is in the app."],
      ar: ["شكرًا على تبرعك", "الإيصال في التطبيق."],
      tr: ["Bağışınız için teşekkürler", "Makbuzunuz uygulamada."],
    },
    {
      icon: "campaign",
      en: ["News from a campaign", "See what your help has done."],
      ar: ["جديد إحدى الحملات", "اطّلع على ما أنجزته مساهمتك."],
      tr: ["Bir kampanyadan haber", "Yardımınızın neler yaptığını görün."],
    },
    WELCOME,
  ],
  community: [
    {
      icon: "forum",
      en: ["A new reply to your post", "See what the community says."],
      ar: ["رد جديد على منشورك", "اطّلع على آراء المجتمع."],
      tr: ["Gönderinize yeni bir yanıt", "Topluluğun ne dediğine bakın."],
    },
    {
      icon: "event_available",
      en: ["An event this week", "Save your place in the app."],
      ar: ["فعالية هذا الأسبوع", "احجز مكانك من التطبيق."],
      tr: ["Bu hafta bir etkinlik", "Yerinizi uygulamadan ayırtın."],
    },
    WELCOME,
  ],
};

/** The course an academy's notices name where its own aren't known. */
const COURSE: Words = { en: "English for beginners", ar: "الإنجليزية للمبتدئين", tr: "Yeni başlayanlar için İngilizce" };

/** Three notices of this kind of app, the newest first; `course` is the academy's own. */
export function chromeNotes(app: string | null | undefined, lang: string, course?: string | null): ChromeNote[] {
  const l = asLang(lang);
  return (NOTES[app ?? "store"] ?? NOTES.store!).map((n) => ({ icon: n.icon, head: n[l][0], text: n[l][1].replace("{course}", course?.trim() || COURSE[l]) }));
}

// ——— The lists ———

type Listed = { icon: IconName; done?: true } & Record<Lang, readonly [title: string, meta: string, status: string]>;

const SHOP_ORDERS: readonly Listed[] = [
  { icon: "local_shipping", en: ["Order #1042", "2 items · Today", "Out for delivery"], ar: ["الطلب رقم 1042", "منتجان · اليوم", "خرج طلبك للتوصيل"], tr: ["Sipariş no. 1042", "2 ürün · Bugün", "Siparişiniz dağıtımda"] },
  { icon: "inventory_2", done: true, en: ["Order #1031", "1 item · Yesterday", "Completed"], ar: ["الطلب رقم 1031", "منتج واحد · أمس", "مكتمل"], tr: ["Sipariş no. 1031", "1 ürün · Dün", "Tamamlandı"] },
  { icon: "inventory_2", done: true, en: ["Order #1007", "3 items · 2 Nov", "Completed"], ar: ["الطلب رقم 1007", "3 منتجات · 2 نوفمبر", "مكتمل"], tr: ["Sipariş no. 1007", "3 ürün · 2 Kasım", "Tamamlandı"] },
];

/** An order of what isn't delivered: courses, tickets, a visit. */
const sold = (icon: IconName, one: Words, two: Words): readonly Listed[] => [
  { icon, done: true, en: ["Order #1042", `${one.en} · Today`, "Completed"], ar: ["الطلب رقم 1042", `${one.ar} · اليوم`, "مكتمل"], tr: ["Sipariş no. 1042", `${one.tr} · Bugün`, "Tamamlandı"] },
  { icon, done: true, en: ["Order #1031", `${two.en} · Yesterday`, "Completed"], ar: ["الطلب رقم 1031", `${two.ar} · أمس`, "مكتمل"], tr: ["Sipariş no. 1031", `${two.tr} · Dün`, "Tamamlandı"] },
  { icon, done: true, en: ["Order #1007", `${one.en} · 2 Nov`, "Completed"], ar: ["الطلب رقم 1007", `${one.ar} · 2 نوفمبر`, "مكتمل"], tr: ["Sipariş no. 1007", `${one.tr} · 2 Kasım`, "Tamamlandı"] },
];

/** `orders` by what runs the app; the shop's for the rest. */
const ORDERS: Record<string, readonly Listed[]> = {
  store: SHOP_ORDERS,
  lms: sold("school", { en: "1 course", ar: "دورة واحدة", tr: "1 kurs" }, { en: "2 courses", ar: "دورتان", tr: "2 kurs" }),
  booking: sold("event_available", { en: "1 appointment", ar: "موعد واحد", tr: "1 randevu" }, { en: "2 appointments", ar: "موعدان", tr: "2 randevu" }),
  events: sold("confirmation_number", { en: "1 ticket", ar: "تذكرة واحدة", tr: "1 bilet" }, { en: "2 tickets", ar: "تذكرتان", tr: "2 bilet" }),
};

/** The other lists, by the app's screen the page is around: their title in the app, and what they list. */
const LISTS: Record<string, { title: Words; rows: readonly Listed[] }> = {
  food_orders: {
    title: { en: "My orders", ar: "طلباتي", tr: "Siparişlerim" },
    rows: [
      { icon: "two_wheeler", en: ["Order F-1042", "3 dishes · Today", "On the way"], ar: ["الطلب F-1042", "3 أطباق · اليوم", "في الطريق"], tr: ["Sipariş F-1042", "3 yemek · Bugün", "Yolda"] },
      { icon: "restaurant", done: true, en: ["Order F-1031", "1 dish · Yesterday", "Delivered"], ar: ["الطلب F-1031", "طبق واحد · أمس", "تم التوصيل"], tr: ["Sipariş F-1031", "1 yemek · Dün", "Teslim edildi"] },
      { icon: "restaurant", done: true, en: ["Order F-1007", "2 dishes · 2 Nov", "Delivered"], ar: ["الطلب F-1007", "طبقان · 2 نوفمبر", "تم التوصيل"], tr: ["Sipariş F-1007", "2 yemek · 2 Kasım", "Teslim edildi"] },
    ],
  },
  market_orders: {
    title: { en: "My orders", ar: "طلباتي", tr: "Siparişlerim" },
    rows: [
      { icon: "two_wheeler", en: ["Order M-1042", "2 shops · Today", "On the way"], ar: ["الطلب M-1042", "متجران · اليوم", "في الطريق"], tr: ["Sipariş M-1042", "2 mağaza · Bugün", "Yolda"] },
      { icon: "shopping_bag", done: true, en: ["Order M-1031", "1 shop · Yesterday", "Delivered"], ar: ["الطلب M-1031", "متجر واحد · أمس", "تم التوصيل"], tr: ["Sipariş M-1031", "1 mağaza · Dün", "Teslim edildi"] },
      { icon: "shopping_bag", done: true, en: ["Order M-1007", "3 shops · 2 Nov", "Delivered"], ar: ["الطلب M-1007", "3 متاجر · 2 نوفمبر", "تم التوصيل"], tr: ["Sipariş M-1007", "3 mağaza · 2 Kasım", "Teslim edildi"] },
    ],
  },
  my_rides: {
    title: { en: "My rides", ar: "مشاويري", tr: "Yolculuklarım" },
    rows: [
      { icon: "local_taxi", en: ["City centre → Airport", "R-2051 · Today", "On the way"], ar: ["وسط المدينة ← المطار", "R-2051 · اليوم", "في الطريق"], tr: ["Şehir merkezi → Havalimanı", "R-2051 · Bugün", "Yolda"] },
      { icon: "local_taxi", done: true, en: ["Home → Work", "R-2048 · Yesterday", "Completed"], ar: ["المنزل ← العمل", "R-2048 · أمس", "انتهى"], tr: ["Ev → İş", "R-2048 · Dün", "Tamamlandı"] },
      { icon: "local_taxi", done: true, en: ["Harbour → Old town", "R-2032 · 2 Nov", "Completed"], ar: ["الميناء ← البلدة القديمة", "R-2032 · 2 نوفمبر", "انتهى"], tr: ["Liman → Eski şehir", "R-2032 · 2 Kasım", "Tamamlandı"] },
    ],
  },
  shipments: {
    title: { en: "My shipments", ar: "شحناتي", tr: "Gönderilerim" },
    rows: [
      { icon: "local_shipping", en: ["S-1042", "Garden Street → Harbour Road", "On the way"], ar: ["S-1042", "شارع الحديقة ← طريق الميناء", "في الطريق"], tr: ["S-1042", "Bahçe Sokak → Liman Caddesi", "Yolda"] },
      { icon: "package_2", done: true, en: ["S-1031", "Office → Station Square", "Delivered"], ar: ["S-1031", "المكتب ← ميدان المحطة", "تم التسليم"], tr: ["S-1031", "Ofis → İstasyon Meydanı", "Teslim edildi"] },
      { icon: "package_2", done: true, en: ["S-1007", "Home → Market Street", "Delivered"], ar: ["S-1007", "المنزل ← شارع السوق", "تم التسليم"], tr: ["S-1007", "Ev → Çarşı Caddesi", "Teslim edildi"] },
    ],
  },
  trips: {
    title: { en: "Trips", ar: "رحلاتي", tr: "Seyahatler" },
    rows: [
      { icon: "flight", en: ["Istanbul → Dubai", "T-K7Q2MD · 2 passengers", "Confirmed"], ar: ["إسطنبول ← دبي", "T-K7Q2MD · مسافران", "مؤكد"], tr: ["İstanbul → Dubai", "T-K7Q2MD · 2 yolcu", "Onaylandı"] },
      { icon: "flight", en: ["Dubai → Istanbul", "T-M4T8RC · 2 passengers", "Confirmed"], ar: ["دبي ← إسطنبول", "T-M4T8RC · مسافران", "مؤكد"], tr: ["Dubai → İstanbul", "T-M4T8RC · 2 yolcu", "Onaylandı"] },
      { icon: "flight", done: true, en: ["Istanbul → Izmir", "T-H2X9PL · 1 passenger", "Completed"], ar: ["إسطنبول ← إزمير", "T-H2X9PL · مسافر واحد", "مكتمل"], tr: ["İstanbul → İzmir", "T-H2X9PL · 1 yolcu", "Tamamlandı"] },
    ],
  },
  appointments: {
    title: { en: "Appointments", ar: "المواعيد", tr: "Randevular" },
    rows: [
      { icon: "event_available", en: ["Consultation", "Mariam · Tomorrow, 17:00", "Approved"], ar: ["استشارة", "مريم · غدًا 17:00", "تمت الموافقة"], tr: ["Danışma", "Meryem · Yarın 17:00", "Onaylandı"] },
      { icon: "event_available", done: true, en: ["Follow-up", "Mariam · 2 Nov", "Completed"], ar: ["متابعة", "مريم · 2 نوفمبر", "مكتمل"], tr: ["Kontrol", "Meryem · 2 Kasım", "Tamamlandı"] },
      { icon: "event_available", done: true, en: ["First visit", "Omar · 12 Oct", "Completed"], ar: ["الزيارة الأولى", "عمر · 12 أكتوبر", "مكتمل"], tr: ["İlk ziyaret", "Ömer · 12 Ekim", "Tamamlandı"] },
    ],
  },
  tickets: {
    title: { en: "My tickets", ar: "تذاكري", tr: "Biletlerim" },
    rows: [
      { icon: "confirmation_number", en: ["Music night", "2 tickets · Tomorrow, 20:00", "Valid"], ar: ["حفل الموسيقى", "تذكرتان · غدًا 20:00", "صالحة"], tr: ["Müzik gecesi", "2 bilet · Yarın 20:00", "Geçerli"] },
      { icon: "confirmation_number", done: true, en: ["Food festival", "1 ticket · 2 Nov", "Used"], ar: ["مهرجان الطعام", "تذكرة واحدة · 2 نوفمبر", "مستخدمة"], tr: ["Yemek festivali", "1 bilet · 2 Kasım", "Kullanıldı"] },
      { icon: "confirmation_number", done: true, en: ["Book fair", "2 tickets · 12 Oct", "Used"], ar: ["معرض الكتاب", "تذكرتان · 12 أكتوبر", "مستخدمة"], tr: ["Kitap fuarı", "2 bilet · 12 Ekim", "Kullanıldı"] },
    ],
  },
  my_donations: {
    title: { en: "My donations", ar: "تبرعاتي", tr: "Bağışlarım" },
    rows: [
      { icon: "volunteer_activism", done: true, en: ["Clean water", "D-1042 · Today", "$25"], ar: ["مياه نظيفة", "D-1042 · اليوم", "$25"], tr: ["Temiz su", "D-1042 · Bugün", "$25"] },
      { icon: "volunteer_activism", done: true, en: ["School bags", "D-1031 · Yesterday", "$10"], ar: ["حقائب مدرسية", "D-1031 · أمس", "$10"], tr: ["Okul çantaları", "D-1031 · Dün", "$10"] },
      { icon: "volunteer_activism", done: true, en: ["Winter blankets", "D-1007 · 2 Nov", "$40"], ar: ["بطانيات الشتاء", "D-1007 · 2 نوفمبر", "$40"], tr: ["Kışlık battaniyeler", "D-1007 · 2 Kasım", "$40"] },
    ],
  },
};

/** What one of the app's lists shows, by its screen; `orders` by what runs the app. */
export function chromeList(screen: string | null | undefined, app: string | null | undefined, lang: string): { title: string; rows: ChromeListed[] } {
  const l = asLang(lang);
  const own = LISTS[screen ?? ""] ?? { title: ENTRIES.orders, rows: ORDERS[app ?? "store"] ?? SHOP_ORDERS };
  return { title: own.title[l], rows: own.rows.map((r) => ({ icon: r.icon, title: r[l][0], meta: r[l][1], status: r[l][2], done: Boolean(r.done) })) };
}
