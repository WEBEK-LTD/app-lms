import type { Samples, Say } from "./words";

/** 295.13 What someone has with a market, a showroom, a taxi or a courier, as the demos have it (lib/demo/marketplace.ts, showroom.ts; the canvas's own ride and parcel, components/studio/tracking.tsx). */
const place = ({ t }: Say) => t("Road 9, Maadi", "الطريق 9، المعادي", "Road 9, Maadi");
const karim = ({ t }: Say) => t("Karim Adel", "كريم عادل", "Karim Adel");
const grill = ({ t }: Say) => t("Bab El Sharq Grill", "باب الشرق جريل", "Bab El Sharq Grill");

export const MARKET: Samples = {
  club: ({ w, t, date }) => [
    { kind: "figure", label: w("marketClubMember"), value: t("Zad Club", "نادي زاد", "Zad Club"), sub: `${w("marketClubActiveUntil", { date: date(18) })} · ${w("marketClubSaved", { amount: "E£210" })}` },
    {
      kind: "card",
      title: t("Zad Club", "نادي زاد", "Zad Club"),
      end: `E£49 ${w("marketClubPerMonth")}`,
      text: t("Free delivery on orders over E£150.", "توصيل مجاني للطلبات فوق E£150.", "E£150 üzeri siparişlerde ücretsiz teslimat."),
      facts: [["check", t("Members' offers first", "العروض للأعضاء أولًا", "Teklifler önce üyelere")]],
      chosen: true,
    },
    {
      kind: "card",
      title: t("Zad Club yearly", "نادي زاد السنوي", "Zad Club yıllık"),
      end: `E£490 ${w("marketClubPerYear")}`,
      facts: [
        ["check", t("Members' offers first", "العروض للأعضاء أولًا", "Teklifler önce üyelere")],
        ["check", t("Two months free", "شهران مجانًا", "İki ay ücretsiz")],
      ],
      buttons: [w("marketClubJoinWith", { price: "E£490" })],
    },
    { kind: "text", icon: "info", text: w("marketClubNoRenew") },
  ],

  market_wallet: ({ w, t, date }) => [
    { kind: "figure", label: w("marketWalletBalance"), value: "E£145", sub: w("marketWalletNote") },
    {
      kind: "rows",
      rows: [
        { icon: "undo", title: t("Refund for M-1042", "استرداد الطلب M-1042", "M-1042 iadesi"), sub: date(-2), end: "+E£95", tone: "good" },
        { icon: "shopping_bag", title: t("Used on M-1038", "استُخدم في الطلب M-1038", "M-1038 siparişinde kullanıldı"), sub: date(-9), end: "−E£40" },
        { icon: "redeem", title: t("Credit from support", "رصيد من الدعم", "Destekten kredi"), sub: date(-16), end: "+E£90", tone: "good" },
      ],
    },
  ],

  market_complain: (say) => {
    const { w, t } = say;
    return [
      { kind: "rows", rows: [{ icon: "receipt_long", title: grill(say), sub: "M-1042 · E£285" }] },
      { kind: "title", text: w("marketWhatHappened") },
      {
        kind: "rows",
        rows: [
          { choice: true, title: w("marketReasonQuality") },
          { choice: false, title: w("marketReasonMissingItems") },
          { choice: false, title: w("marketReasonWrongItems") },
          { choice: false, title: w("marketReasonLate") },
        ],
      },
      { kind: "field", label: w("marketTellUs"), value: t("The kofta was cold and dry when I picked it up.", "كانت الكفتة باردة وجافة عندما استلمتها.", "Köfteyi aldığımda soğuk ve kuruydu."), tall: true },
      { kind: "buttons", items: [{ text: w("marketSendComplaint") }] },
    ];
  },

  market_complaint: (say) => {
    const { w, t } = say;
    return [
      { kind: "card", title: w("marketComplaintTitle", { reference: "C-107" }), sub: `M-1042 · ${grill(say)}`, label: [w("marketComplaintInReview"), "warn"], facts: [["info", w("marketReasonQuality")]] },
      {
        kind: "chat",
        lines: [
          { who: w("marketYou"), mine: true, text: t("The kofta was cold and dry when I picked it up.", "كانت الكفتة باردة وجافة عندما استلمتها.", "Köfteyi aldığımda soğuk ve kuruydu.") },
          { who: w("marketSupport"), text: t("Sorry about that. We've asked the restaurant what happened and will come back to you today.", "نعتذر عن ذلك. سألنا المطعم عمّا حدث وسنعود إليك اليوم.", "Bunun için üzgünüz. Restorana ne olduğunu sorduk, bugün size döneceğiz.") },
          { who: w("marketYou"), mine: true, text: t("Thank you.", "شكرًا لكم.", "Teşekkürler.") },
        ],
        write: w("marketWriteToSupport"),
      },
    ];
  },
};

export const SHOWROOM: Samples = {
  my_showroom: ({ w, date }) => [
    { kind: "tabs", look: "chips", items: [w("showroomRentals"), w("showroomTestDrives"), w("showroomCarsOffered"), w("showroomInquiries")] },
    { kind: "card", title: "Mercedes-Benz E 300", sub: w("showroomDayToDay", { from: date(3), to: date(6) }), label: [w("showroomConfirmed"), "good"], facts: [["schedule", "11:00"], ["payments", w("showroomDepositPaid")]] },
    { kind: "card", title: "BMW M4 Coupe", sub: w("showroomDayToDay", { from: date(-24), to: date(-22) }), label: [w("showroomCompleted"), "brand"] },
    { kind: "buttons", items: [{ text: w("showroomSeeCarsForRent"), icon: "directions_car", quiet: true }] },
  ],

  showroom_sell: ({ w }) => [
    { kind: "text", text: w("showroomSellIntro") },
    { kind: "title", text: w("showroomYourCar") },
    { kind: "field", label: w("showroomMake"), value: "Toyota" },
    { kind: "field", label: w("showroomModel"), value: "Land Cruiser" },
    { kind: "field", label: w("showroomYear"), value: "2019" },
    { kind: "field", label: w("showroomMileageKm"), value: "84,000" },
    { kind: "field", label: w("showroomAskingOptional", { currency: "SAR" }), value: "185,000" },
    { kind: "buttons", items: [{ text: w("showroomSendOffer") }] },
  ],

  messages: ({ t }) => [
    {
      kind: "rows",
      rows: [
        { person: true, title: t("Khalid Al Harbi", "خالد الحربي", "Khalid Al Harbi"), sub: t("See you at six: the car will be at the door.", "نراك في السادسة: السيارة ستكون عند الباب.", "Saat altıda görüşürüz: araba kapıda olacak."), end: "10:24", unread: 1 },
        { person: true, title: t("Sara Al Otaibi", "سارة العتيبي", "Sara Al Otaibi"), sub: t("The child seat is in the back, as you asked.", "مقعد الطفل في الخلف كما طلبت.", "İstediğiniz gibi çocuk koltuğu arkada."), end: "09:05" },
        { person: true, title: t("Majed Al Qahtani", "ماجد القحطاني", "Majed Al Qahtani"), sub: t("We can offer SAR 176,000 after a short inspection.", "يمكننا عرض SAR 176,000 بعد فحص قصير.", "Kısa bir incelemeden sonra SAR 176,000 önerebiliriz."), end: t("Mon", "الاثنين", "Pzt") },
      ],
    },
  ],
};

export const REALTY: Samples = {
  my_realty: ({ w, t, date }) => [
    { kind: "title", text: t("Rawda Tower, home 701", "برج الروضة، وحدة 701", "Ravza Kule, 701 numara"), end: w("realtyContract", { number: "C-0007" }) },
    { kind: "bar", value: 0.35 },
    { kind: "stats", items: [{ value: "SAR 696,000", label: w("realtyPaid") }, { value: "SAR 1,293,000", label: w("realtyLeft") }] },
    { kind: "text", text: w("realtyNextPayment", { amount: "SAR 58,000", date: date(12) }), icon: "event" },
    { kind: "title", text: w("realtyVisits") },
    { kind: "card", title: t("Waha Villas, villa 3", "فلل الواحة، فيلا 3", "Vaha Villaları, 3 numara"), sub: date(3), label: [w("realtyVisitConfirmed"), "good"], facts: [["schedule", "11:00"]] },
  ],

  realty_contract: ({ w, t, date }) => [
    { kind: "heading", text: t("Rawda Tower, home 701", "برج الروضة، وحدة 701", "Ravza Kule, 701 numara"), sub: w("realtyContract", { number: "C-0007" }) },
    {
      kind: "rows",
      rows: [
        { icon: "check_circle", title: w("realtyDown"), sub: date(-90), end: "SAR 198,900" },
        { icon: "check_circle", title: w("realtyInstalmentN", { n: "1" }), sub: date(-1), end: "SAR 55,900" },
        { icon: "schedule", title: w("realtyInstalmentN", { n: "2" }), sub: date(90), end: "SAR 55,900" },
      ],
    },
    { kind: "title", text: w("realtyTerms") },
    { kind: "text", text: t("The buyer receives the home on the handover date above.", "يستلم المشتري الوحدة في موعد التسليم المذكور أعلاه.", "Alıcı evi yukarıdaki teslim tarihinde alır.") },
    { kind: "buttons", items: [{ text: w("realtySign") }] },
  ],
};

export const RIDES: Samples = {
  ride_follow: (say) => {
    const { w, t } = say;
    return [
      { kind: "map", icon: "directions_car" },
      { kind: "heading", text: w("taxiArrivingIn", { minutes: 3 }), sub: w("rideHeading", { reference: "R-2051" }) },
      { kind: "rows", rows: [{ person: true, title: t("Hany", "هاني", "Hany"), sub: `${t("White sedan", "سيدان بيضاء", "Beyaz sedan")} · TX 4821`, end: "★ 4.9" }] },
      { kind: "code", label: w("ridePin"), value: "7305", sub: w("ridePinHint") },
      {
        kind: "steps",
        steps: [
          { title: place(say), sub: w("ridePickup"), state: "now" },
          { title: t("Cairo Festival City", "كايرو فستيفال سيتي", "Cairo Festival City"), sub: w("rideDropoff") },
        ],
      },
      { kind: "buttons", items: [{ text: w("rideShare"), icon: "share", quiet: true }, { text: w("rideSos"), icon: "call", quiet: true, bad: true }] },
    ];
  },
};

export const DELIVERY: Samples = {
  shipment: (say) => {
    const { w, t } = say;
    return [
      { kind: "map", icon: "delivery_dining" },
      { kind: "heading", text: w("shipmentOnTheWay"), sub: w("shipmentHeading", { reference: "S-1042" }) },
      { kind: "rows", rows: [{ person: true, title: karim(say), sub: w("shipmentCourier"), end: "★ 4.8" }] },
      {
        kind: "steps",
        steps: [
          { title: w("shipmentAssigned"), sub: "10:05", state: "done" },
          { title: w("shipmentPickedUp"), sub: "10:20", state: "done" },
          { title: w("shipmentOnTheWay"), sub: "10:24", state: "now" },
          { title: w("shipmentDelivered") },
        ],
      },
      {
        kind: "rows",
        rows: [
          { icon: "home_pin", title: place(say), sub: w("sendDropoff") },
          { icon: "person", title: t("Mariam Fathy", "مريم فتحي", "Mariam Fathy"), sub: w("sendRecipient") },
          { icon: "package_2", title: w("parcelSmall"), sub: w("sendParcelSection") },
        ],
      },
    ];
  },
};

/** Messages in any other app: its team. */
/** 331 A home services company: what a customer asked for, and a professional's requests nearby. */
export const HOME_SERVICES: Samples = {
  hs_orders: ({ w, t, date }) => [
    { kind: "card", person: true, title: t("A leak", "تسريب ماء", "Su kaçağı"), sub: w("hsOnTheWay", { name: t("Hassan Abdullah", "حسن عبد الله", "Hasan Aydın") }), end: "E£250", label: [t("Plumbing", "سباكة", "Tesisat"), "good"], facts: [["schedule", "12:40"]] },
    {
      kind: "rows",
      rows: [
        { icon: "bolt", title: t("Fit a light", "تركيب إضاءة", "Aydınlatma takma"), sub: w("hsWarrantyUntil", { date: date(12) }), end: "E£180" },
        { icon: "format_paint", title: t("A room", "غرفة", "Bir oda"), sub: w("hsWarrantyOver"), end: "E£900" },
      ],
    },
  ],
  hs_work: ({ w, t }) => [
    { kind: "card", person: true, title: t("A blocked drain", "انسداد", "Tıkanıklık"), sub: t("Salma Karim", "سلمى كريم", "Selma Kerim"), end: t("0.6 km", "0.6 كم", "0,6 km"), label: [w("hsAskedForYou"), "good"], buttons: [w("hsSendPrice")] },
    { kind: "card", person: true, title: t("Water heater", "سخّان", "Şofben"), sub: t("Adam Hussein", "آدم حسين", "Adem Hüseyin"), end: t("1.4 km", "1.4 كم", "1,4 km"), buttons: [w("hsSendPrice")] },
  ],
  messages: ({ t }) => [
    { kind: "rows", rows: [{ person: true, title: t("Hassan Abdullah", "حسن عبد الله", "Hasan Aydın"), sub: t("I'm ten minutes away.", "سأصل بعد عشر دقائق.", "On dakikaya oradayım."), end: "12:31", unread: 1 }] },
  ],
};

export const COMMON: Samples = {
  messages: ({ t }) => [
    { kind: "rows", rows: [{ icon: "support_agent", title: t("Support", "الدعم", "Destek"), sub: t("Hello! How can we help you?", "مرحبًا! كيف يمكننا مساعدتك؟", "Merhaba! Nasıl yardımcı olabiliriz?"), end: "09:30", unread: 1 }] },
  ],
};
