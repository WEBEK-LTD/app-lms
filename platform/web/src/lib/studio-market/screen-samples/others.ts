import type { Samples, Say } from "./words";

/** 295.13 The kinds a designer's template can be for and none of Yallapp's is: bookings, classes, events, donations; with the names of the shared samples (lib/samples/content.ts). */
const jazz = ({ t }: Say) => t("Autumn Jazz Night", "ليلة جاز خريفية", "Sonbahar Caz Gecesi");
const nour = ({ t }: Say) => t("Nour Adel", "نور عادل", "Nour Adel");

export const OTHERS: Samples = {
  appointments: ({ w, t, date }) => [
    { kind: "tabs", items: [w("upcoming"), w("past")] },
    { kind: "card", title: t("Home deep cleaning", "تنظيف عميق للمنزل", "Detaylı Ev Temizliği"), sub: w("withStaffLower", { name: t("Ahmet Çelik", "أحمد سالم", "Ahmet Çelik") }), label: [w("appointmentStatusApproved"), "good"], facts: [["event", `${date(2)} · 10:00 – 13:00`]], buttons: [w("cancelAppointment")], quiet: true },
    { kind: "card", title: t("Plumbing repair", "إصلاح السباكة", "Tesisat Tamiri"), sub: w("withStaffLower", { name: t("Murat Doğan", "مراد حسين", "Murat Doğan") }), label: [w("appointmentStatusPending"), "warn"], facts: [["event", `${date(6)} · 16:00 – 17:00`]] },
  ],

  memberships: ({ w, t, date }) => [
    { kind: "card", title: t("Eight classes", "ثماني حصص", "Sekiz ders"), sub: w("membershipUntil", { date: date(21) }), label: [w("membershipActive"), "good"], facts: [["event", w("membershipClassesLeft", { count: 5 })]], chosen: true },
    { kind: "scan", text: w("membershipShowAtDoor"), code: "MEMBER-4826" },
    { kind: "title", text: w("membershipPlans") },
    {
      kind: "rows",
      rows: [
        { icon: "event", title: t("Eight classes", "ثماني حصص", "Sekiz ders"), sub: w("membershipPack"), end: "TRY 1,600" },
        { icon: "star", title: w("membershipUnlimited"), sub: w("membershipPerMonth"), end: "TRY 2,400" },
        { icon: "star", title: w("membershipUnlimited"), sub: w("membershipPerYear"), end: "TRY 21,000" },
      ],
    },
  ],

  tickets: (say) => {
    const { w, t, date } = say;
    return [
      {
        kind: "card",
        title: jazz(say),
        sub: `${date(9)} · 20:30`,
        label: [w("ticketStatusValid"), "good"],
        facts: [
          ["person", nour(say)],
          ["location_on", t("Main hall", "القاعة الرئيسية", "Ana salon")],
        ],
      },
      { kind: "scan", text: w("ticketShowAtDoor"), code: "JAZZ-4826" },
      { kind: "rows", rows: [{ icon: "confirmation_number", title: t("Ceramics for beginners", "الخزف للمبتدئين", "Yeni Başlayanlar için Seramik"), sub: date(-13), end: w("ticketStatusUsed"), tone: "quiet" }] },
    ];
  },

  my_donations: (say) => {
    const { w, t, date } = say;
    return [
      { kind: "card", title: t("Winter food parcels", "طرود غذائية للشتاء", "Kış Gıda Kolileri"), end: "TRY 250", sub: date(-4), label: [w("donateMonthly"), "brand"], buttons: [w("donationReceipt")], quiet: true },
      {
        kind: "rows",
        rows: [
          { icon: "volunteer_activism", title: t("Warm coats for children", "معاطف دافئة للأطفال", "Çocuklara Sıcak Mont"), sub: date(-38), end: "TRY 400" },
          { icon: "volunteer_activism", title: t("Winter food parcels", "طرود غذائية للشتاء", "Kış Gıda Kolileri"), sub: date(-34), end: "TRY 250" },
          { icon: "volunteer_activism", title: t("Clean water for families", "مياه نظيفة للأسر", "Ailelere Temiz Su"), sub: date(-81), end: "TRY 1,000" },
        ],
      },
    ];
  },
};
