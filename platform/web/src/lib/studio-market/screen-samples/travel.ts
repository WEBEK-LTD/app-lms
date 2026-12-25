import type { SampleBlock, ScreenSample } from "../../studio/screen-sample";
import type { Samples, Say } from "./words";

/** 295.13 A traveller's screens, on the demo's flight from Cairo to Istanbul: its fares, seats and times (lib/travel/samples.ts). */
const FLIGHT = "SFR 251";
const ROUTE = "CAI → IST";

const fare = ({ w }: Say, name: string, price: string, { bags, changes, seat }: { bags: number; changes: string; seat: string }, best = false): SampleBlock => ({
  kind: "card",
  title: name,
  end: price,
  ...(best ? { label: [w("travelBestValue"), "brand"], chosen: true } : {}),
  facts: [
    ["luggage", bags ? w("travelBagsKg", { count: bags, kg: 23 }) : w("travelNoCheckedBag")],
    ["edit", changes],
    ["airline_seat_recline_normal", seat],
  ],
});

/** A price for each day, dearer at the week's end, the same every time. */
function prices(first: number, days: number, sundayFirst: boolean): number[] {
  return Array.from({ length: days }, (_, i) => {
    const column = (first + i) % 7;
    const late = sundayFirst ? column >= 5 : column === 4 || column === 5;
    return 118 + ((i * 37 + 11) % 9) * 5 + (late ? 34 : 0);
  });
}

export const TRAVEL: Samples = {
  messages: ({ t }): ScreenSample => [
    {
      kind: "rows",
      rows: [
        { icon: "hotel", title: "Safra Bay Resort", sub: t("Your room is ready from 14:00.", "غرفتكم جاهزة من الساعة 14:00.", "Odanız saat 14:00'ten itibaren hazır."), end: "09:12", unread: 1 },
        { icon: "support_agent", title: "Safra", sub: t(`${FLIGHT} leaves on time, from gate B7.`, `تقلع الرحلة ${FLIGHT} في موعدها من البوابة B7.`, `${FLIGHT} zamanında, B7 kapısından kalkıyor.`), end: "08:40" },
        { icon: "hotel", title: "Safra Old Town House", sub: t("Thank you for staying with us.", "شكرًا لإقامتكم معنا.", "Bizde kaldığınız için teşekkürler."), end: t("Mon", "الاثنين", "Pzt") },
        { icon: "hotel", title: "Safra Skyline Hotel", sub: t("Late check-out is fine: until 15:00.", "لا مانع من المغادرة المتأخرة حتى الساعة 15:00.", "Geç çıkış uygun: 15:00'e kadar."), end: t("Sun", "الأحد", "Paz") },
      ],
    },
  ],

  flight_fares: (say) => {
    const { w } = say;
    return [
      { kind: "about" },
      { kind: "title", text: w("travelChooseFare"), end: w("travelPerPerson") },
      fare(say, "Light", "$141", { bags: 0, changes: w("travelNoChanges"), seat: w("travelSeatAtFee") }),
      fare(say, "Classic", "$158", { bags: 1, changes: w("travelChangeFor", { fee: "$40" }), seat: w("travelStandardSeat") }, true),
      fare(say, "Flex", "$195", { bags: 2, changes: w("travelFreeChanges"), seat: w("travelAnySeat") }),
      { kind: "buttons", items: [{ text: w("travelContinue") }] },
    ];
  },

  price_calendar: (say) => {
    const { w, lang, month } = say;
    const shown = month();
    const all = prices(shown.first, shown.days, lang !== "tr");
    const least = Math.min(...all);
    return [
      { kind: "about" },
      { kind: "tabs", items: [w("travelCalendar"), w("travelPriceGraph")] },
      { kind: "month", ...shown, prices: all.map((p) => `$${p}`), best: all.indexOf(least) + 1 },
      { kind: "rows", rows: [{ icon: "sell", title: w("travelLowest"), end: `$${least}`, tone: "good" }, { icon: "monitoring", title: w("travelAverage"), end: `$${Math.round(all.reduce((a, b) => a + b, 0) / all.length)}` }] },
      { kind: "buttons", items: [{ text: w("travelShowFlights") }] },
    ];
  },

  seat_map: ({ w }) => [
    { kind: "heading", text: w("travelSeatsOn", { route: ROUTE }), sub: FLIGHT },
    {
      kind: "seats",
      letters: "ABC DEF",
      rows: [
        [10, "ftt fft"],
        [11, "tff tft"],
        [12, "yff fft"],
        [13, "tft ttf"],
        [14, "fft tff"],
        [15, "ttf fft"],
        [16, "ftf tft"],
        [17, "tff fff"],
      ],
      extra: [12],
      legend: [w("travelFree"), w("travelExtraLegroom", { price: "$24" }), w("travelTaken")],
    },
    { kind: "text", icon: "info", text: w("travelSeatsNext") },
    { kind: "buttons", items: [{ text: w("travelContinue") }] },
  ],

  flight_extras: ({ w }) => [
    { kind: "about" },
    { kind: "text", text: w("travelBagsMealsText") },
    {
      kind: "rows",
      rows: [
        { icon: "luggage", title: w("travelExtraBags"), sub: `${w("travelExtraBagsText", { legs: 1 })} · $35`, count: 1 },
        { icon: "restaurant", title: w("travelMeals"), sub: `${w("travelMealsText", { legs: 1 })} · $12`, count: 2 },
      ],
    },
    { kind: "rows", rows: [{ title: w("travelTotal"), end: "$59" }] },
    { kind: "buttons", items: [{ text: w("travelContinue") }] },
  ],

  boarding_pass: ({ w, t }) => [
    {
      kind: "pass",
      from: ["CAI", t("Cairo", "القاهرة", "Kahire"), "06:30"],
      to: ["IST", t("Istanbul", "إسطنبول", "İstanbul"), "09:40"],
      facts: [
        [w("travelPassenger"), t("Omar Nasser", "عمر ناصر", "Omar Nasser")],
        [w("travelClass"), "Classic"],
        [w("travelSeat"), "12A"],
        [w("travelGate"), "B7"],
        [w("travelBoards"), "05:50"],
        [w("travelGroup"), "2"],
      ],
      code: `${FLIGHT} · 12A`,
    },
    { kind: "text", icon: "download_for_offline", text: w("travelWorksOffline") },
  ],

  manage_booking: ({ w }) => [
    { kind: "about" },
    {
      kind: "rows",
      rows: [
        { icon: "airline_seat_recline_normal", title: w("travelChangeSeatOn", { number: FLIGHT }), sub: w("travelSeatsOf", { seats: "12A, 12B" }) },
        { icon: "event", title: w("travelChangeDates") },
        { icon: "luggage", title: w("travelBagsMeals"), sub: w("travelBagsMealsText") },
      ],
    },
    { kind: "rows", rows: [{ title: w("travelTotal"), sub: w("travelPaid", { amount: "$316" }), end: "$316" }] },
    { kind: "text", icon: "info", text: w("travelCancelRefund", { amount: "$196" }) },
    { kind: "buttons", items: [{ text: w("travelCancelBooking"), quiet: true, bad: true }] },
  ],
};
