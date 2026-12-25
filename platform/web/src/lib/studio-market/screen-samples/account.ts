import type { SampleRow, SampleTone } from "../../studio/screen-sample";
import type { Samples, Say } from "./words";

/** 295.13 What every app has of a person's (their account, orders, settings) in its own plain look, and a community's screens: in a designer's template that chose no other look for them (lib/studio/screen-drawing.ts). */
const nour = ({ t }: Say) => t("Nour Adel", "نور عادل", "Nour Adel");
const place = ({ t }: Say) => t("Road 9, Maadi", "الطريق 9، المعادي", "Road 9, Maadi");
const grill = ({ t }: Say) => t("Bab El Sharq Grill", "باب الشرق جريل", "Bab El Sharq Grill");

/** An order, a ride or a parcel on its list. */
const line = (icon: SampleRow["icon"], title: string, sub: string, end: string, tone?: SampleTone): SampleRow => ({ icon, title, sub, end, ...(tone ? { tone } : {}) });

export const ACCOUNT: Samples = {
  account: (say) => {
    const { w } = say;
    return [
      { kind: "rows", rows: [{ person: true, title: nour(say), sub: "nour@example.com" }] },
      {
        kind: "rows",
        rows: [
          { icon: "edit", title: w("editProfile") },
          { icon: "receipt_long", title: w("tabOrders") },
          { icon: "favorite", title: w("tabFavorites") },
          { icon: "notifications", title: w("notifications"), unread: 2 },
          { icon: "settings", title: w("settings") },
          { icon: "shield", title: w("privacyPolicy") },
        ],
      },
      { kind: "buttons", items: [{ text: w("signOut"), icon: "logout", quiet: true }] },
    ];
  },

  edit_profile: (say) => {
    const { w } = say;
    return [
      { kind: "rows", rows: [{ person: true, title: nour(say), sub: "nour@example.com" }] },
      { kind: "field", label: w("fullName"), value: nour(say) },
      { kind: "field", label: w("email"), value: "nour@example.com" },
      { kind: "buttons", items: [{ text: w("save") }] },
    ];
  },

  settings: ({ w, t }) => [
    {
      kind: "rows",
      rows: [
        { icon: "language", title: w("language"), end: t("English", "العربية", "Türkçe") },
        { icon: "dark_mode", title: w("appearance"), end: w("themeLight"), night: w("themeDark") },
        { icon: "notifications", title: w("notifications") },
        { icon: "lock", title: w("changePassword") },
        { icon: "devices", title: w("registeredDevices") },
        { icon: "shield", title: w("privacyPolicy") },
      ],
    },
    { kind: "buttons", items: [{ text: w("deleteAccount"), quiet: true, bad: true }] },
  ],

  notifications: ({ t }) => [
    {
      kind: "rows",
      rows: [
        { icon: "package_2", title: t("Your order is on its way", "طلبك في الطريق إليك", "Siparişiniz yolda"), sub: t("It arrives today before six.", "يصل اليوم قبل السادسة.", "Bugün altıdan önce geliyor."), end: "11:20", unread: 1 },
        { icon: "sell", title: t("20% off until Sunday", "خصم 20% حتى الأحد", "Pazara kadar %20 indirim"), sub: t("On everything you saved.", "على كل ما حفظته.", "Kaydettiğiniz her şeyde."), end: "09:00", unread: 1 },
        { icon: "star", title: t("How was it?", "كيف كانت تجربتك؟", "Nasıldı?"), sub: t("Rate your last order in a tap.", "قيّم طلبك الأخير بلمسة.", "Son siparişinizi tek dokunuşla puanlayın."), end: t("Mon", "الاثنين", "Pzt") },
      ],
    },
  ],

  devices: ({ w, t }) => [
    { kind: "text", text: w("deviceNoLimit") },
    {
      kind: "rows",
      rows: [
        { icon: "smartphone", title: w("thisDevice", { device: "iPhone 16" }), sub: t("Cairo", "القاهرة", "Kahire") },
        { icon: "smartphone", title: "Galaxy A55", sub: t("Cairo", "القاهرة", "Kahire"), end: t("Mon", "الاثنين", "Pzt") },
      ],
    },
  ],

  change_password: ({ w }) => [
    { kind: "field", label: w("currentPassword"), value: "••••••••" },
    { kind: "field", label: w("newPassword"), value: "••••••••••" },
    { kind: "field", label: w("confirmPassword"), value: "••••••••••" },
    { kind: "buttons", items: [{ text: w("save") }] },
  ],

  orders: ({ w, t, date }) => {
    const order = (number: number, days: number, end: string, tone?: SampleTone) => line("shopping_bag", w("orderNumber", { number }), date(days), end, tone);
    return [
      {
        kind: "rows",
        rows: [
          order(1042, -1, w("shipmentOnTheWay"), "brand"),
          order(1038, -9, w("shipmentDelivered"), "good"),
          order(1031, -23, w("shipmentDelivered"), "good"),
          order(1024, -40, w("shipmentDelivered"), "good"),
        ],
      },
      { kind: "text", icon: "info", text: t("Open an order to follow it or buy it again.", "افتح الطلب لتتبعه أو لشرائه مرة أخرى.", "Takip etmek ya da yeniden almak için siparişi açın.") },
    ];
  },

  food_orders: (say) => {
    const { w, t, date } = say;
    return [
      { kind: "rows", rows: [line("restaurant", grill(say), "F-1042 · E£285", w("marketStatusOnTheWay"), "brand")] },
      { kind: "title", text: w("past") },
      {
        kind: "rows",
        rows: [
          line("restaurant", t("Pizza Marina", "بيتزا مارينا", "Pizza Marina"), `F-1038 · ${date(-6)}`, "E£210"),
          line("restaurant", grill(say), `F-1031 · ${date(-15)}`, "E£340"),
        ],
      },
    ];
  },

  market_orders: (say) => {
    const { w, t, date } = say;
    return [
      { kind: "rows", rows: [line("restaurant", grill(say), "M-1042 · E£285", w("marketStatusAccepted"), "brand")] },
      { kind: "title", text: w("past") },
      {
        kind: "rows",
        rows: [
          line("storefront", t("Green Basket", "السلة الخضراء", "Yeşil Sepet"), `M-1038 · ${date(-4)}`, "E£420"),
          line("healing", t("Shifa Pharmacy", "صيدلية الشفاء", "Şifa Eczanesi"), `M-1029 · ${date(-12)}`, "E£130"),
        ],
      },
    ];
  },

  shipments: (say) => {
    const { w, date } = say;
    const parcel = (reference: string, sub: string, end: string, tone: SampleTone) => line("package_2", w("shipmentHeading", { reference }), sub, end, tone);
    return [{ kind: "rows", rows: [parcel("S-1042", place(say), w("shipmentOnTheWay"), "brand"), parcel("S-1038", date(-5), w("shipmentDelivered"), "good"), parcel("S-1027", date(-18), w("shipmentDelivered"), "good")] }];
  },

  my_rides: (say) => {
    const { t, date } = say;
    const festival = t("Cairo Festival City", "كايرو فستيفال سيتي", "Cairo Festival City");
    return [
      {
        kind: "rows",
        rows: [line("directions_car", festival, `R-2051 · ${date(0)}`, "E£95"), line("directions_car", place(say), `R-2044 · ${date(-3)}`, "E£90"), line("directions_car", t("Cairo Airport, terminal 3", "مطار القاهرة، مبنى 3", "Kahire Havalimanı, 3. terminal"), `R-2037 · ${date(-11)}`, "E£180")],
      },
    ];
  },

  trips: ({ w, t, date }) => [
    { kind: "tabs", items: [w("upcoming"), w("past")] },
    { kind: "card", title: "Safra Bay Resort", sub: `${date(12)} – ${date(16)}`, facts: [["bed", t("Sea view room, two guests", "غرفة مطلة على البحر، ضيفان", "Deniz manzaralı oda, iki misafir")]], end: "$640" },
    { kind: "card", title: "SFR 251 · CAI → IST", sub: `${date(12)} · 06:30 – 09:40`, facts: [["airline_seat_recline_normal", "12A, 12B"]], end: "$316" },
  ],

  courier: (say) => {
    const { w, date } = say;
    return [
      { kind: "rows", rows: [{ icon: "delivery_dining", title: w("courierOnDuty"), sub: w("courierDeliveredToday", { count: 6 }) }] },
      { kind: "tabs", items: [w("courierMyJobs"), w("courierWaiting"), w("courierDone")] },
      { kind: "card", title: w("shipmentHeading", { reference: "S-1042" }), sub: place(say), label: [w("shipmentOnTheWay"), "brand"], facts: [["payments", "E£60"]] },
      { kind: "rows", rows: [line("package_2", w("shipmentHeading", { reference: "S-1043" }), date(0), w("shipmentAssigned"), "brand")] },
    ];
  },

  driver: (say) => {
    const { w, t } = say;
    return [
      { kind: "rows", rows: [{ icon: "directions_car", title: w("driverOnline"), sub: w("driverToday", { rides: 7, earned: "E£610" }) }] },
      {
        kind: "card",
        title: w("driverOffer"),
        end: "E£95",
        sub: w("driverPickupKm", { km: "1.2" }),
        facts: [
          ["home_pin", place(say)],
          ["location_on", t("Cairo Festival City", "كايرو فستيفال سيتي", "Cairo Festival City")],
        ],
        buttons: [w("driverAccept"), w("driverDecline")],
        chosen: true,
      },
      { kind: "tabs", items: [w("driverCurrent"), w("driverDone"), w("driverEarnings")] },
    ];
  },

  community_feed: (say) => {
    const { w, t } = say;
    return [
      { kind: "card", person: true, title: t("Layla Mansour", "ليلى منصور", "Layla Mansour"), sub: "10:12", text: t("Finished my first watercolour today. Any advice on drying it flat?", "أنهيت لوحتي المائية الأولى اليوم. هل من نصيحة لتجف مستوية؟", "Bugün ilk sulu boyamı bitirdim. Düz kuruması için öneriniz var mı?"), facts: [["forum", w("communityComments", { count: 8 })]] },
      { kind: "card", person: true, title: t("Kerem Aslan", "كرم أصلان", "Kerem Aslan"), sub: "09:40", text: t("The Saturday walk starts at nine, from the old bridge.", "تبدأ جولة السبت في التاسعة من الجسر القديم.", "Cumartesi yürüyüşü dokuzda, eski köprüden başlıyor."), facts: [["forum", w("communityComments", { count: 3 })]] },
    ];
  },

  community_questions: ({ w, t }) => {
    const asked = (title: string, count: number): SampleRow => ({ icon: "help", title, sub: w("communityAnswers", { count }) });
    return [
      {
        kind: "rows",
        rows: [
          { ...asked(t("Which paper suits watercolour?", "ما الورق المناسب للألوان المائية؟", "Sulu boya için hangi kâğıt uygun?"), 5), end: w("communityAccepted"), tone: "good" },
          asked(t("How do you clean your brushes?", "كيف تنظفون الفرش؟", "Fırçalarınızı nasıl temizliyorsunuz?"), 3),
          asked(t("Where do you buy frames?", "من أين تشترون الإطارات؟", "Çerçeveleri nereden alıyorsunuz?"), 1),
        ],
      },
    ];
  },

  community_groups: ({ w, t }) => {
    const group = (title: string, count: number, joined: boolean): SampleRow => ({ icon: "groups", title, sub: w("communityMembers", { count }), end: w(joined ? "communityJoined" : "communityJoin"), tone: joined ? "good" : "brand" });
    return [{ kind: "rows", rows: [group(t("Weekend painters", "رسامو عطلة الأسبوع", "Hafta sonu ressamları"), 214, true), group(t("City walks", "جولات في المدينة", "Şehir yürüyüşleri"), 126, false), group(t("Beginners' corner", "ركن المبتدئين", "Yeni başlayanlar"), 340, false)] }];
  },

  community_messages: ({ t }) => [
    {
      kind: "rows",
      rows: [
        { person: true, title: t("Layla Mansour", "ليلى منصور", "Layla Mansour"), sub: t("Thank you, it worked!", "شكرًا، نجحت الطريقة!", "Teşekkürler, işe yaradı!"), end: "10:31", unread: 2 },
        { person: true, title: t("Kerem Aslan", "كرم أصلان", "Kerem Aslan"), sub: t("See you on Saturday.", "نلتقي يوم السبت.", "Cumartesi görüşürüz."), end: "09:52" },
      ],
    },
  ],

  community_profile: (say) => {
    const { w, t } = say;
    return [
      { kind: "rows", rows: [{ person: true, title: nour(say), sub: t("Learning to paint, one Sunday at a time.", "أتعلم الرسم كل يوم أحد.", "Her pazar biraz resim öğreniyorum.") }] },
      { kind: "stats", items: [{ value: "12", label: t("Posts", "منشورات", "Gönderi") }, { value: "2", label: w("communityTabGroups") }, { value: "7", label: t("Answers", "إجابات", "Cevap") }] },
      { kind: "rows", rows: [{ icon: "settings", title: w("communityAccount") }] },
    ];
  },
};
