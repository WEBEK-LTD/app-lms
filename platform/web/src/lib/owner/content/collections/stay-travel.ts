import { deleteTravelFlightAction, deleteTravelHotelAction, deleteTravelRoomAction, moveTravelHotelAction, saveFlightStatusAction, saveTravelFlightAction, saveTravelHotelAction, saveTravelRoomAction, saveTravelSettingsAction, setTravelReviewHiddenAction, travelBookingAction } from "@/app/actions/travel";
import { LANG_INFO } from "@/i18n/config";
import { CATALOG_CURRENCIES } from "../../../catalog/money";
import type { App, TravelBooking, TravelBookingStatus, TravelFare, TravelFlight, TravelFlightStatus, TravelPaymentStatus, TravelReview, TravelRoom } from "../../../data/types";
import { TRAVEL_AMENITIES, TRAVEL_BOARDS, TRAVEL_FARE_IDS, TRAVEL_FLIGHT_AMENITIES, TRAVEL_FLIGHT_STATUSES, TRAVEL_HOTEL_KINDS } from "../../../data/types";
import { zoneOptions } from "../../../time/zones";
import { flightFormValues, hotelFormValues, priceLines, roomFormValues, travelSettingsFormValues } from "../../../travel/forms";
import { dueCents, today } from "../../../travel/pricing";
import { TRAVEL_LIMITS, travelSettingsOf } from "../../../travel/settings";
import { count, day, dayTime, fact, field, idOf, joined, options, person, pictures, price, removedPhotos, saves, section } from "../build";
import type { Collection, Content, Field, Tone } from "../types";
import { samplesIn, samplesOut } from "./papers";

/** 315 Travel (126): the hotels with their rooms and reviews, the flights, the bookings and the settings, as Dashboard › Hotels, Flights, Bookings and Travel settings have them. */

const has = (app: App) => app.connector?.kind === "travel";
const settingsOf = async (c: Content) => travelSettingsOf(await c.store.getTravelSettings(c.app.id), c.app);
const t = (c: Content, key: string) => c.tk(`travel.${key}`);
const o = (c: Content, prefix: string, values: readonly string[]) => options(c, `travel.${prefix}`, values);
const yes = (label: string, on: boolean) => on && fact(label, "✓");
const hiddenOr = (c: Content, active: boolean) => ({ label: active ? c.t("phoneStay.shown") : c.t("travel.hidden"), tone: active ? ("good" as Tone) : ("neutral" as Tone) });
/** A flight's wall time is the airport's own: shown as it is, never moved to another zone. */
const wall = (c: Content, at: string | null) => (at ? dayTime(c, `${at}:00Z`) : null);
const dates = (c: Content, from: string, until: string) => `${day(c, from)} – ${day(c, until)}`;
const names = (b: TravelBooking) => b.travellers.map((p) => `${p.firstName} ${p.lastName}`);

// Hotels

const hotels: Collection = {
  id: "hotels",
  icon: "bed",
  group: "content",
  permission: "settings",
  has,
  label: (c) => c.t("travel.hotels"),
  addLabel: (c) => c.t("travel.addHotel"),
  empty: (c) => `${c.t("travel.noHotels")}. ${c.t("travel.addHotelHint")}`,
  head: (c) => samplesIn(c, "hotels"),
  filters: (c) => [
    { value: "featured", label: c.t("travel.featured") },
    { value: "hidden", label: c.t("travel.hidden") },
  ],
  list: async (c) => {
    const [all, rooms] = await Promise.all([c.store.listTravelHotels(c.app.id), c.store.listTravelRooms(c.app.id)]);
    return all.map((h) => ({
      id: String(h.id),
      title: h.name,
      subtitle: joined(c, [t(c, `hk_${h.kind}`), [h.area, h.city].filter(Boolean).join(", "), "★".repeat(h.stars)]),
      image: c.asset(h.photos[0]),
      status: hiddenOr(c, h.active),
      meta: [c.t("travel.roomsCount", { count: rooms.filter((r) => r.hotelId === h.id).length }), h.featured && c.t("travel.featured"), h.sample && c.t("samples.badge")],
      filters: [...(h.featured ? ["featured"] : []), ...(h.active ? [] : ["hidden"])],
      words: [h.country, h.address, h.landmark, ...h.themes],
    }));
  },
  detail: async (c, id) => {
    const h = idOf(id) ? await c.store.getTravelHotel(c.app.id, idOf(id)!) : null;
    if (!h) return null;
    const [rooms, reviews, settings] = await Promise.all([c.store.listTravelRooms(c.app.id, h.id), c.store.listTravelReviews(c.app.id, h.id), settingsOf(c)]);
    return {
      title: h.name,
      subtitle: [h.area, h.city, h.country].filter(Boolean).join(", "),
      images: h.photos.map(c.asset),
      status: hiddenOr(c, h.active),
      sections: [
        { title: null, text: settings.hotels ? null : c.t("travel.hotelsOff") },
        {
          title: c.t("travel.details"),
          facts: [
            fact(c.t("travel.kind"), t(c, `hk_${h.kind}`)),
            fact(c.t("travel.stars"), "★".repeat(h.stars)),
            fact(c.t("travel.badge"), h.badge),
            yes(c.t("travel.featuredLabel"), h.featured),
          ],
        },
        { title: c.t("travel.description"), text: h.description },
        {
          title: c.t("phoneStay.place"),
          facts: [
            fact(c.t("travel.city"), h.city),
            fact(c.t("travel.country"), h.country),
            fact(c.t("travel.area"), h.area),
            fact(c.t("travel.landmark"), h.landmark),
            fact(c.t("travel.address"), h.address, "map"),
            h.lat !== null && h.lng !== null && fact(c.t("phoneStay.onMap"), `${h.lat}, ${h.lng}`, "map"),
            fact(c.t("travel.phone"), h.phone, "phone"),
          ],
        },
        { title: c.t("travel.amenities"), lines: h.amenities.map((a) => ({ title: t(c, `am_${a}`) })) },
        { title: c.t("travel.themes"), lines: h.themes.map((title) => ({ title })) },
        {
          title: c.t("travel.policies"),
          text: h.policies,
          facts: [fact(c.t("travel.checkIn"), h.checkInTime), fact(c.t("travel.checkOut"), h.checkOutTime), fact(c.t("travel.tax"), h.taxBp / 100), yes(c.t("travel.payAtHotel"), h.payAtHotel)],
        },
      ],
      children: [
        { collection: "hotel-rooms", label: c.t("travel.rooms"), count: rooms.length },
        { collection: "hotel-reviews", label: c.t("travel.reviews"), count: reviews.length },
      ],
      deleteText: c.t("travel.deleteHotel", { name: h.name }),
    };
  },
  form: async (c, id) => {
    const h = id === null ? null : idOf(id) ? await c.store.getTravelHotel(c.app.id, idOf(id)!) : null;
    if (id !== null && !h) return null;
    return {
      values: hotelFormValues(h),
      pictures: { photos: pictures(c, h?.photos) },
      fields: [
        ...section(c.t("travel.photos"), [field.pictures("photos", c.t("travel.photos"), TRAVEL_LIMITS.photos, { hint: c.t("phoneStay.photosHint") })]),
        ...section(c.t("travel.details"), [
          field.text("name", c.t("travel.name"), { required: true, max: 120 }),
          field.select("kind", c.t("travel.kind"), o(c, "hk_", TRAVEL_HOTEL_KINDS)),
          field.select("stars", c.t("travel.stars"), [0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }))),
          field.text("badge", c.t("travel.badge"), { max: 30, hint: c.t("travel.badgeHint") }),
          field.long("description", c.t("travel.description"), { max: 2000 }),
        ]),
        ...section(c.t("phoneStay.place"), [
          field.text("city", c.t("travel.city"), { required: true, max: 80, hint: c.t("travel.cityHint") }),
          field.text("country", c.t("travel.country"), { max: 80 }),
          field.text("area", c.t("travel.area"), { max: 80 }),
          field.text("landmark", c.t("travel.landmark"), { max: 120, hint: c.t("travel.landmarkHint") }),
          field.text("address", c.t("travel.address"), { max: 200 }),
          field.place("", c.t("phoneStay.onMap"), { hint: c.t("travel.mapHint") }),
          field.phone("phone", c.t("travel.phone"), { max: 30 }),
        ]),
        ...section(c.t("travel.amenities"), [
          field.checks("amenities", c.t("travel.amenities"), TRAVEL_AMENITIES.map((a) => ({ value: `amenity_${a}`, label: t(c, `am_${a}`) }))),
          field.text("themes", c.t("travel.themes"), { hint: c.t("travel.themesHint") }),
        ]),
        ...section(c.t("travel.policies"), [
          field.time("checkInTime", c.t("travel.checkIn")),
          field.time("checkOutTime", c.t("travel.checkOut")),
          field.decimal("tax", c.t("travel.tax"), { hint: c.t("travel.taxHint") }),
          field.long("policies", c.t("travel.policies"), { max: 1000 }),
          field.switch("payAtHotel", c.t("travel.payAtHotel")),
          field.switch("featured", c.t("travel.featuredLabel")),
          field.switch("active", c.t("travel.shown")),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveTravelHotelAction),
    data: async (c, sent, id, data) => {
      const h = idOf(id) ? await c.store.getTravelHotel(c.app.id, idOf(id)!) : null;
      removedPhotos(sent, data, h?.photos ?? []);
    },
  },
  remove: { action: deleteTravelHotelAction },
  move: { action: moveTravelHotelAction },
  acts: samplesOut("hotels"),
};

/** The hotel a room or a review is reached through, when it is this app's. */
const hotelOf = async (c: Content) => (idOf(c.parent) ? c.store.getTravelHotel(c.app.id, idOf(c.parent)!) : null);

/** A room of this app, and of the hotel it was reached through. */
async function roomOf(c: Content, id: string | null): Promise<TravelRoom | null> {
  const room = idOf(id) ? await c.store.getTravelRoom(c.app.id, idOf(id)!) : null;
  return room && (c.parent === null || String(room.hotelId) === c.parent) ? room : null;
}

/** "2026-12-20 to 2026-12-31 = 220" lines as a first night, a last one and a price. */
const priceRows = (prices: Record<string, number>) =>
  priceLines(prices)
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [, from = "", to = "", amount = ""] = /^(\S+)(?: to (\S+))? = (.+)$/.exec(line) ?? [];
      return { from, to, price: amount };
    });

const rooms: Collection = {
  id: "hotel-rooms",
  icon: "bed",
  group: "content",
  permission: "settings",
  parent: "hotels",
  has,
  label: (c) => c.t("travel.rooms"),
  addLabel: (c) => c.t("travel.addRoom"),
  empty: (c) => c.t("travel.noRooms"),
  list: async (c) => {
    const hotel = await hotelOf(c);
    if (!hotel) return [];
    const [all, { currency }] = await Promise.all([c.store.listTravelRooms(c.app.id, hotel.id), settingsOf(c)]);
    return all.map((r) => ({
      id: String(r.id),
      title: r.name,
      subtitle: c.t("travel.roomLine", { price: price(c, r.nightlyCents, currency)!, units: r.units, sleeps: r.sleeps }),
      image: c.asset(r.photos[0]),
      status: hiddenOr(c, r.active),
      meta: [...r.rates.map((x) => x.name), r.sample && c.t("samples.badge")],
      words: [r.beds, ...r.features],
    }));
  },
  detail: async (c, id) => {
    const r = await roomOf(c, id);
    if (!r) return null;
    const [hotel, { currency, timeZone }] = await Promise.all([c.store.getTravelHotel(c.app.id, r.hotelId), settingsOf(c)]);
    const booked = (await c.store.listTravelHolds(c.app.id, { roomId: r.id, from: today(c.now, timeZone) }, c.now)).filter((b) => b.stay);
    const money = (cents: number) => price(c, cents, currency)!;
    return {
      title: r.name,
      subtitle: hotel?.name,
      images: r.photos.map(c.asset),
      status: hiddenOr(c, r.active),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("travel.nightly", { currency }), money(r.nightlyCents)),
            fact(c.t("travel.units"), r.units),
            fact(c.t("travel.sleeps"), r.sleeps),
            fact(c.t("travel.size"), r.sizeM2),
            fact(c.t("travel.beds"), r.beds),
          ],
        },
        { title: c.t("travel.description"), text: r.description },
        { title: c.t("travel.features"), lines: r.features.map((title) => ({ title })) },
        {
          title: c.t("travel.rates"),
          lines: r.rates.map((x) => ({
            title: x.name,
            detail: joined(c, [
              t(c, `board_${x.board}`),
              x.refundable && `${c.t("travel.refundable")} (${c.t("travel.freeDays")}: ${x.freeCancelDays})`,
              x.payAtHotel && `${c.t("phoneStay.pay")}: ${c.t("travel.ratePayAtHotel")}`,
              x.popular && c.t("travel.popular"),
            ]),
            amount: money(r.nightlyCents + x.extraCents),
          })),
        },
        {
          title: c.t("phoneStay.openDays"),
          facts: [fact(c.t("travel.openFrom"), day(c, r.openFrom)), fact(c.t("travel.openUntil"), day(c, r.openUntil)), fact(c.t("travel.minNights"), r.minNights)],
        },
        { title: c.t("travel.closed"), lines: r.closed.map((d) => ({ title: day(c, d)! })) },
        { title: c.t("travel.prices"), lines: priceRows(r.prices).map((p) => ({ title: p.to ? dates(c, p.from, p.to) : day(c, p.from)!, amount: money(r.prices[p.from]!) })) },
        {
          title: c.t("phoneStay.bookedNights"),
          lines: booked.map((b) => ({ title: dates(c, b.stay!.checkIn, b.stay!.checkOut), detail: joined(c, [b.contact.name, b.reference]), amount: `× ${count(c, b.stay!.rooms)}` })),
        },
      ],
      deleteText: c.t("travel.deleteRoom", { name: r.name }),
    };
  },
  form: async (c, id) => {
    const r = id === null ? null : await roomOf(c, id);
    if (id !== null ? !r : !(await hotelOf(c))) return null;
    const { currency } = await settingsOf(c);
    const all = roomFormValues(r);
    const rates = Array.from({ length: TRAVEL_LIMITS.ratesPerRoom }, (_, i) => i).filter((i) => all[`rate${i}_name`]);
    return {
      // The closed days, the nights' prices and the rates are lines of their own here.
      values: Object.fromEntries(Object.entries(all).filter(([name]) => !/^(rate\d|closed$|prices$)/.test(name))),
      rows: {
        closed: (r?.closed ?? []).map((date) => ({ day: date })),
        prices: priceRows(r?.prices ?? {}),
        rates: rates.map((i) => Object.fromEntries(["id", "name", "board", "extra", "days", "refundable", "payAtHotel", "popular"].map((part) => [part, all[`rate${i}_${part}`] ?? ""]))),
      },
      pictures: { photos: pictures(c, r?.photos) },
      fields: [
        ...section(c.t("travel.photos"), [field.pictures("photos", c.t("travel.photos"), TRAVEL_LIMITS.photos, { hint: c.t("phoneStay.photosHint") })]),
        ...section(c.t("phoneStay.room"), [
          field.text("name", c.t("travel.roomName"), { required: true, max: 100 }),
          field.money("nightly", c.t("phoneStay.night"), { required: true, unit: currency }),
          field.whole("units", c.t("travel.units")),
          field.whole("sleeps", c.t("travel.sleeps")),
          field.whole("sizeM2", c.t("travel.size")),
          field.text("beds", c.t("travel.beds"), { max: 60 }),
          field.text("features", c.t("travel.features"), { hint: c.t("travel.featuresHint") }),
          field.long("description", c.t("travel.description"), { max: 600 }),
          field.switch("active", c.t("travel.shown")),
        ]),
        ...section(c.t("travel.rates"), [
          field.rows(
            "rates",
            c.t("travel.rates"),
            [
              field.text("name", c.t("travel.rateName"), { required: true, max: 60 }),
              field.select("board", c.t("travel.board"), o(c, "board_", TRAVEL_BOARDS)),
              field.money("extra", c.t("travel.extra"), { unit: currency }),
              field.switch("refundable", c.t("travel.refundable")),
              field.whole("days", c.t("travel.freeDays"), { when: { field: "refundable", is: ["on"] } }),
              field.switch("payAtHotel", c.t("travel.payAtHotel")),
              field.switch("popular", c.t("travel.popular")),
            ],
            TRAVEL_LIMITS.ratesPerRoom,
            { required: true, hint: c.t("travel.ratesHint") },
          ),
        ]),
        ...section(c.t("phoneStay.openDays"), [
          field.date("openFrom", c.t("travel.openFrom")),
          field.date("openUntil", c.t("travel.openUntil")),
          field.whole("minNights", c.t("travel.minNights")),
          field.rows("closed", c.t("travel.closed"), [field.date("day", c.t("phoneStay.day"), { required: true })], Math.max(TRAVEL_LIMITS.priceDays, r?.closed.length ?? 0)),
          field.rows(
            "prices",
            c.t("travel.prices"),
            [field.date("from", c.t("phoneStay.firstNight"), { required: true }), field.date("to", c.t("phoneStay.lastNight"), { hint: c.t("phoneStay.lastNightHint") }), field.money("price", c.t("phoneStay.night"), { required: true, unit: currency })],
            TRAVEL_LIMITS.priceDays,
          ),
        ]),
      ],
    };
  },
  save: {
    // A rate's error goes beside its line ("rate1_name" is `rates.1.name` here).
    action: async (data) => {
      const state = await saveTravelRoomAction({}, data);
      if (!state.errors) return state;
      const none = !data.has("rate0_id");
      return { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [none ? name.replace(/^rate0_name$/, "rates") : name.replace(/^rate(\d+)_/, "rates.$1."), text])) };
    },
    data: async (c, sent, id, data) => {
      const r = id === null ? null : await roomOf(c, id);
      data.set("hotelId", r ? String(r.hotelId) : (c.parent ?? ""));
      data.set("closed", (sent.rows.closed ?? []).map((x) => x.day).join("\n"));
      data.set("prices", (sent.rows.prices ?? []).map((x) => `${x.from}${x.to ? ` to ${x.to}` : ""} = ${x.price}`).join("\n"));
      // Bookings know a rate by its ID: a new one takes an ID none has.
      const taken = new Set((sent.rows.rates ?? []).map((x) => x.id).filter(Boolean));
      (sent.rows.rates ?? []).forEach((x, i) => {
        let rate = x.id ?? "";
        for (let n = 1; !rate; n++) if (!taken.has(`r${n}`)) taken.add((rate = `r${n}`));
        data.set(`rate${i}_id`, rate);
        for (const part of ["name", "board", "extra", "days", "refundable", "payAtHotel", "popular"]) data.set(`rate${i}_${part}`, x[part] ?? "");
      });
      removedPhotos(sent, data, r?.photos ?? []);
    },
  },
  remove: { action: deleteTravelRoomAction },
};

async function reviewOf(c: Content, id: string): Promise<TravelReview | null> {
  if (!idOf(id)) return null;
  const hotel = await hotelOf(c);
  if (c.parent !== null && !hotel) return null;
  return (await c.store.listTravelReviews(c.app.id, hotel?.id)).find((r) => String(r.id) === id) ?? null;
}

const reviews: Collection = {
  id: "hotel-reviews",
  icon: "star",
  group: "content",
  permission: "settings",
  parent: "hotels",
  has,
  label: (c) => c.t("travel.reviews"),
  empty: (c) => c.t("travel.noReviews"),
  filters: (c) => [{ value: "hidden", label: c.t("travel.hidden") }],
  list: async (c) => {
    const hotel = await hotelOf(c);
    if (!hotel) return [];
    return (await c.store.listTravelReviews(c.app.id, hotel.id)).map((r) => ({
      id: String(r.id),
      title: joined(c, [`${r.score}/10`, r.name]),
      subtitle: r.text,
      status: hiddenOr(c, !r.hidden),
      meta: [r.stayed, r.trip && c.tk(`phoneStay.trip_${r.trip}`)],
      filters: r.hidden ? ["hidden"] : [],
    }));
  },
  detail: async (c, id) => {
    const r = await reviewOf(c, id);
    if (!r) return null;
    const [hotel, booking] = await Promise.all([c.store.getTravelHotel(c.app.id, r.hotelId), c.store.getTravelBooking(c.app.id, r.bookingId)]);
    const score = (label: string, n: number | null) => fact(label, n === null ? null : `${n}/10`);
    return {
      title: joined(c, [`${r.score}/10`, r.name]),
      subtitle: hotel?.name,
      status: hiddenOr(c, !r.hidden),
      sections: [
        { title: null, text: r.text },
        {
          title: c.t("phoneStay.scores"),
          facts: [
            score(c.t("phoneStay.score"), r.score),
            score(c.t("phoneStay.scoreStaff"), r.staff),
            score(c.t("phoneStay.scoreClean"), r.clean),
            score(c.t("phoneStay.scoreLocation"), r.location),
            score(c.t("phoneStay.scoreValue"), r.value),
          ],
        },
        {
          title: c.t("travel.stay"),
          facts: [
            fact(c.t("phoneStay.stayedIn"), r.stayed),
            r.trip && fact(c.t("phoneStay.tripKind"), c.tk(`phoneStay.trip_${r.trip}`)),
            fact(c.t("travel.reference"), booking?.reference, "code"),
            fact(c.t("phoneStay.writtenOn"), day(c, r.createdAt)),
          ],
        },
      ],
      actions: [r.hidden ? { id: "show", label: c.t("travel.show"), tone: "primary" as const } : { id: "hide", label: c.t("travel.hide") }],
    };
  },
  acts: {
    show: { action: setTravelReviewHiddenAction, data: (_c, _id, _v, data) => data.set("hidden", "false") },
    hide: { action: setTravelReviewHiddenAction, data: (_c, _id, _v, data) => data.set("hidden", "true") },
  },
};

// Flights

const FLIGHT: Record<TravelFlightStatus, Tone> = { scheduled: "neutral", on_time: "good", delayed: "warn", boarding: "info", departed: "info", landed: "neutral", cancelled: "bad" };
const soldOf = (holds: readonly TravelBooking[], id: number, fare?: string) =>
  holds.reduce((sum, b) => sum + (b.flight && [b.flight.outbound, b.flight.inbound].some((l) => l?.flightId === id && (!fare || l.fareId === fare)) ? b.flight.travellers : 0), 0);
const flightName = (f: TravelFlight) => `${f.number} · ${f.from.code} → ${f.to.code}`;

const flights: Collection = {
  id: "flights",
  icon: "flight",
  group: "content",
  permission: "settings",
  has,
  label: (c) => c.t("travel.flights"),
  addLabel: (c) => c.t("travel.addFlight"),
  empty: (c) => c.t("travel.noFlights"),
  head: (c) => samplesIn(c, "flights"),
  filters: (c) => [
    { value: "upcoming", label: c.t("travel.upcoming") },
    { value: "past", label: c.t("travel.past") },
    { value: "hidden", label: c.t("travel.hidden") },
  ],
  list: async (c) => {
    const [all, settings] = await Promise.all([c.store.listTravelFlights(c.app.id), settingsOf(c)]);
    const from = today(c.now, settings.timeZone);
    const ahead = (f: TravelFlight) => f.departs.slice(0, 10) >= from;
    // The seats sold of the coming ones; a flown one says it on its page.
    const coming = all.filter(ahead).map((f) => f.id);
    const holds = coming.length ? await c.store.listTravelHolds(c.app.id, { flightIds: coming }, c.now) : [];
    // The coming ones first, the next at the top; then the flown ones, the last at the top.
    return [...all.filter(ahead), ...all.filter((f) => !ahead(f)).reverse()].map((f) => ({
      id: String(f.id),
      title: flightName(f),
      subtitle: joined(c, [wall(c, f.departs), f.carrier.name]),
      status: { label: t(c, `fs_${f.status}`), tone: FLIGHT[f.status] },
      meta: [
        f.fares.length > 0 && price(c, Math.min(...f.fares.map((x) => x.cents)), settings.currency),
        ahead(f) && c.t("travel.sold", { sold: soldOf(holds, f.id), seats: f.fares.reduce((sum, x) => sum + x.seats, 0) }),
        !f.active && c.t("travel.hidden"),
        f.sample && c.t("samples.badge"),
      ],
      filters: [ahead(f) ? "upcoming" : "past", ...(f.active ? [] : ["hidden"])],
      words: [f.from.city, f.to.city, f.from.airport, f.to.airport, f.departs.slice(0, 10)],
    }));
  },
  detail: async (c, id) => {
    const f = idOf(id) ? await c.store.getTravelFlight(c.app.id, idOf(id)!) : null;
    if (!f) return null;
    const [settings, holds] = await Promise.all([settingsOf(c), c.store.listTravelHolds(c.app.id, { flightIds: [f.id] }, c.now)]);
    const money = (cents: number) => price(c, cents, settings.currency)!;
    const allowed = (on: boolean, cents: number) => (!on ? c.t("common.no") : cents ? money(cents) : "✓");
    const side = (key: "from" | "to") => ({
      title: c.t(`travel.${key}`),
      facts: [
        fact(c.t("travel.code"), f[key].code, "code"),
        fact(c.t("travel.city"), f[key].city),
        fact(c.t("travel.airportName"), f[key].airport),
        fact(c.t("travel.terminal"), f[key].terminal),
        fact(c.t(key === "from" ? "travel.departs" : "travel.arrives"), wall(c, key === "from" ? f.departs : f.arrives)),
      ],
    });
    const fare = (x: TravelFare) => ({
      title: `${c.t("travel.fares")}: ${x.name}`,
      facts: [
        fact(c.t("phoneStay.farePrice"), money(x.cents)),
        fact(c.t("travel.seats"), c.t("travel.sold", { sold: soldOf(holds, f.id, x.id), seats: x.seats })),
        fact(c.t("travel.cabin"), x.cabinKg),
        fact(c.t("travel.bags"), x.bags),
        x.bags > 0 && fact(c.t("travel.bagKg"), x.bagKg),
        fact(c.t("travel.change"), allowed(x.changeable, x.changeFeeCents)),
        fact(c.t("travel.refund"), allowed(x.refundable, x.refundFeeCents)),
        fact(c.t("phoneStay.seatChoice"), c.t(x.seat === "fee" ? "travel.seatFee" : x.seat === "any" ? "travel.seatAny" : "travel.seatStandard")),
        yes(c.t("travel.priority"), x.priority),
      ],
    });
    const m = f.seatMap;
    return {
      title: flightName(f),
      subtitle: joined(c, [wall(c, f.departs), f.carrier.name]),
      status: { label: t(c, `fs_${f.status}`), tone: FLIGHT[f.status] },
      sections: [
        { title: null, text: settings.flights ? null : c.t("travel.flightsOff") },
        {
          title: c.t("travel.status"),
          facts: [
            fact(c.t("travel.gate"), f.gate),
            fact(c.t("travel.boardsAt"), f.boardsAt),
            fact(c.t("travel.delayedDeparts"), wall(c, f.delayedDeparts)),
            fact(c.t("travel.statusNote"), f.statusNote),
            yes(c.t("travel.checkInOpen"), f.checkInOpen),
            fact(c.t("travel.shown"), f.active ? "✓" : c.t("common.no")),
          ],
        },
        side("from"),
        side("to"),
        {
          title: c.t("phoneStay.flight"),
          facts: [
            fact(c.t("travel.number"), f.number, "code"),
            fact(c.t("travel.carrier"), `${f.carrier.name} (${f.carrier.code})`),
            fact(c.t("phoneStay.duration"), c.t("phoneStay.hoursMinutes", { hours: Math.floor(f.minutes / 60), minutes: f.minutes % 60 })),
            fact(c.t("travel.stops"), f.stops),
            fact(c.t("travel.via"), f.via),
            fact(c.t("travel.aircraft"), f.aircraft),
            fact(c.t("travel.onBoard"), joined(c, f.amenities.map((a) => t(c, `fa_${a}`)))),
          ],
        },
        ...f.fares.map(fare),
        {
          title: c.t("travel.seatMap"),
          facts: m
            ? [
                fact(c.t("travel.layout"), m.layout),
                fact(c.t("travel.firstRow"), m.firstRow),
                fact(c.t("travel.rowsCount"), m.rows),
                fact(c.t("travel.extraRows"), m.extraRows.join(", ")),
                m.extraCents > 0 && fact(c.t("travel.extraPrice"), money(m.extraCents)),
                m.seatCents > 0 && fact(c.t("travel.seatPrice"), money(m.seatCents)),
                fact(c.t("travel.blocked"), m.blocked.join(", ")),
              ]
            : [],
        },
        {
          title: c.t("travel.travellers"),
          lines: holds.map((b) => {
            const leg = b.flight!.outbound.flightId === f.id ? b.flight!.outbound : b.flight!.inbound!;
            return { title: names(b).join(", ") || b.contact.name, detail: joined(c, [b.reference, leg.fareName, c.t("travel.seatsOf", { seats: leg.seats.map((s) => s ?? "—").join(", ") })]), amount: `× ${count(c, b.flight!.travellers)}` };
          }),
        },
      ],
      actions: [
        {
          id: "status",
          label: c.t("travel.updateStatus"),
          tone: "primary",
          fields: [
            field.select("status", c.t("travel.status"), o(c, "fs_", TRAVEL_FLIGHT_STATUSES)),
            field.datetime("delayedDeparts", c.t("travel.delayedDeparts"), { when: { field: "status", is: ["delayed"] } }),
            field.text("gate", c.t("travel.gate"), { max: 8 }),
            field.time("boardsAt", c.t("travel.boardsAt")),
            field.text("statusNote", c.t("travel.statusNote"), { max: 140, hint: c.t("travel.statusNoteHint") }),
            field.switch("checkInOpen", c.t("travel.checkInOpen"), { hint: c.t("travel.checkInHint") }),
          ],
          values: { status: f.status, gate: f.gate ?? "", boardsAt: f.boardsAt ?? "", delayedDeparts: f.delayedDeparts ?? "", statusNote: f.statusNote ?? "", checkInOpen: f.checkInOpen ? "on" : "" },
        },
      ],
      deleteText: c.t("travel.deleteFlight", { number: f.number, date: day(c, f.departs.slice(0, 10))! }),
    };
  },
  form: async (c, id) => {
    const f = id === null ? null : idOf(id) ? await c.store.getTravelFlight(c.app.id, idOf(id)!) : null;
    if (id !== null && !f) return null;
    const { currency } = await settingsOf(c);
    const side = (key: "from" | "to") =>
      section(c.t(`travel.${key}`), [
        field.text(`${key}Code`, c.t("travel.code"), { required: true, max: 3 }),
        field.text(`${key}City`, c.t("travel.city"), { required: true }),
        field.text(`${key}Airport`, c.t("travel.airportName"), { max: 80 }),
        field.text(`${key}Terminal`, c.t("travel.terminal"), { max: 10 }),
      ]);
    const fare = (x: string): Field[] => {
      const when = { field: `fare_${x}_on`, is: ["on"] };
      return section(`${c.t("travel.fares")}: ${t(c, `fare_${x}`)}`, [
        field.switch(`fare_${x}_on`, `${t(c, `fare_${x}`)} · ${c.t("travel.fareOn")}`),
        field.text(`fare_${x}_name`, c.t("travel.fareName"), { when }),
        field.money(`fare_${x}_price`, c.t("phoneStay.farePrice"), { when, required: true, unit: currency }),
        field.whole(`fare_${x}_seats`, c.t("travel.seats"), { when }),
        field.select(`fare_${x}_seat`, c.t("phoneStay.seatChoice"), [
          { value: "fee", label: c.t("travel.seatFee") },
          { value: "standard", label: c.t("travel.seatStandard") },
          { value: "any", label: c.t("travel.seatAny") },
        ], { when }),
        field.whole(`fare_${x}_cabin`, c.t("travel.cabin"), { when }),
        field.whole(`fare_${x}_bags`, c.t("travel.bags"), { when }),
        field.whole(`fare_${x}_bagKg`, c.t("travel.bagKg"), { when }),
        field.switch(`fare_${x}_change`, c.t("travel.change"), { when }),
        field.money(`fare_${x}_changeFee`, c.t("travel.changeFee"), { when, unit: currency }),
        field.switch(`fare_${x}_refund`, c.t("travel.refund"), { when }),
        field.money(`fare_${x}_refundFee`, c.t("travel.refundFee"), { when, unit: currency }),
        field.switch(`fare_${x}_priority`, c.t("travel.priority"), { when }),
      ]);
    };
    const map = { field: "seatMap", is: ["on"] };
    return {
      values: flightFormValues(f),
      fields: [
        ...section(c.t("phoneStay.flight"), [
          field.text("number", c.t("travel.number"), { required: true, max: 12 }),
          field.text("carrierName", c.t("travel.carrier"), { required: true, max: 60 }),
          field.text("carrierCode", c.t("travel.carrierCode"), { required: true, max: 3 }),
          field.colour("carrierColor", c.t("travel.carrierColor")),
        ]),
        ...side("from"),
        ...side("to"),
        ...section(c.t("phoneStay.times"), [
          field.datetime("departs", c.t("travel.departs"), { required: true }),
          field.datetime("arrives", c.t("travel.arrives"), { required: true }),
          field.text("shift", c.t("travel.shift"), { hint: c.t("travel.shiftHint") }),
          field.whole("stops", c.t("travel.stops")),
          field.text("via", c.t("travel.via"), { when: { field: "stops", is: ["1", "2", "3"] } }),
          field.text("aircraft", c.t("travel.aircraft"), { max: 60 }),
          field.checks("amenities", c.t("travel.onBoard"), TRAVEL_FLIGHT_AMENITIES.map((a) => ({ value: `amenity_${a}`, label: t(c, `fa_${a}`) }))),
        ]),
        ...TRAVEL_FARE_IDS.flatMap(fare),
        ...section(c.t("travel.seatMap"), [
          field.switch("seatMap", c.t("travel.seatMapOn")),
          field.text("layout", c.t("travel.layout"), { when: map, hint: c.t("travel.layoutHint") }),
          field.whole("firstRow", c.t("travel.firstRow"), { when: map }),
          field.whole("rows", c.t("travel.rowsCount"), { when: map }),
          field.text("extraRows", c.t("travel.extraRows"), { when: map }),
          field.money("extraPrice", c.t("travel.extraPrice"), { when: map, unit: currency }),
          field.money("seatPrice", c.t("travel.seatPrice"), { when: map, unit: currency }),
          field.text("blocked", c.t("travel.blocked"), { when: map }),
        ]),
        ...section(c.t("travel.shown"), [
          field.switch("checkInOpen", c.t("travel.checkInOpen"), { hint: c.t("travel.checkInHint") }),
          field.switch("active", c.t("travel.shown")),
          f === null && field.whole("repeatWeeks", c.t("travel.repeatWeeks"), { hint: c.t("travel.addFlightHint") }),
        ]),
      ],
    };
  },
  save: { action: saves(saveTravelFlightAction) },
  remove: { action: deleteTravelFlightAction },
  acts: { ...samplesOut("flights"), status: { action: saves(saveFlightStatusAction) } },
};

// Bookings

const BOOKING: Record<TravelBookingStatus, Tone> = { awaiting_payment: "warn", confirmed: "good", cancelled: "neutral", completed: "info" };
const PAY: Record<TravelPaymentStatus, string> = { unpaid: "pay_unpaid", paid: "pay_paid", at_hotel: "pay_at_hotel", refund_due: "pay_refund_due", refunded: "pay_refunded" };
const BOOKING_FILTERS: { value: string; key: string; statuses?: TravelBookingStatus[] }[] = [
  { value: "confirmed", key: "filterConfirmed", statuses: ["confirmed"] },
  { value: "awaiting", key: "filterAwaiting", statuses: ["awaiting_payment"] },
  { value: "completed", key: "filterCompleted", statuses: ["completed"] },
  { value: "cancelled", key: "filterCancelled", statuses: ["cancelled"] },
  { value: "refunds", key: "filterRefunds" },
];

const bookings: Collection = {
  id: "travel-bookings",
  icon: "luggage",
  group: "requests",
  permission: "orders",
  has,
  label: (c) => c.t("travel.bookings"),
  empty: (c) => c.t("travel.noBookingsText"),
  filters: (c) => BOOKING_FILTERS.map((f) => ({ value: f.value, label: t(c, f.key) })),
  searches: true,
  pages: async (c, q) => {
    const statuses = BOOKING_FILTERS.find((f) => f.value === q.filter)?.statuses;
    const query = { appId: c.app.id, ...(statuses ? { statuses } : {}), ...(q.search ? { search: q.search } : {}) };
    // As the dashboard: what is to refund is picked out of the last thousand.
    const refunds = q.filter === "refunds";
    const found = await c.store.listTravelBookings({ ...query, page: refunds ? 1 : q.page, perPage: refunds ? 1000 : q.perPage });
    const due = refunds ? found.items.filter((b) => b.paymentStatus === "refund_due") : null;
    return {
      total: due ? due.length : found.total,
      rows: (due ? due.slice((q.page - 1) * q.perPage, q.page * q.perPage) : found.items).map((b) => ({
        id: String(b.id),
        title: b.contact.name,
        subtitle: joined(c, [b.reference, b.stay?.hotelName, b.flight && [b.flight.outbound.number, b.flight.inbound?.number].filter(Boolean).join(", ")]),
        status: { label: t(c, `status_${b.status}`), tone: BOOKING[b.status] },
        meta: [t(c, `kind_${b.kind}`), b.stay && dates(c, b.stay.checkIn, b.stay.checkOut), price(c, b.totalCents, b.currency), t(c, PAY[b.paymentStatus]), day(c, b.createdAt)],
        waiting: b.paymentStatus === "refund_due",
      })),
    };
  },
  detail: async (c, id) => {
    const b = idOf(id) ? await c.store.getTravelBooking(c.app.id, idOf(id)!) : null;
    if (!b) return null;
    const { timeZone } = await settingsOf(c);
    const money = (cents: number) => price(c, cents, b.currency)!;
    const legs = [b.flight?.outbound, b.flight?.inbound].filter((l) => !!l);
    const [flown, hotel] = await Promise.all([Promise.all(legs.map((l) => c.store.getTravelFlight(c.app.id, l.flightId))), b.stay ? c.store.getTravelHotel(c.app.id, b.stay.hotelId) : null]);
    const due = dueCents(b);
    const s = b.stay;
    const f = b.flight;
    return {
      title: b.contact.name,
      subtitle: joined(c, [c.t("travel.booking", { reference: b.reference }), t(c, `kind_${b.kind}`), day(c, b.createdAt)]),
      images: [c.asset(hotel?.photos[0])],
      status: { label: t(c, `status_${b.status}`), tone: BOOKING[b.status] },
      sections: [
        {
          title: c.t("travel.contact"),
          facts: [...person(c, b.contact, c.k("Name")), fact(c.t("travel.reference"), b.reference, "code"), fact(c.t("phoneStay.bookedOn"), dayTime(c, b.createdAt, timeZone))],
        },
        ...(s
          ? [
              {
                title: c.t("travel.stay"),
                facts: [
                  fact(c.t("travel.details"), s.hotelName),
                  fact(c.t("phoneStay.room"), `${s.roomName} × ${s.rooms}`),
                  fact(c.t("travel.rateName"), joined(c, [s.rateName, t(c, `board_${s.board}`)])),
                  fact(c.t("travel.checkIn"), joined(c, [day(c, s.checkIn), hotel?.checkInTime])),
                  fact(c.t("travel.checkOut"), joined(c, [day(c, s.checkOut), hotel?.checkOutTime])),
                  fact(c.t("phoneStay.length"), joined(c, [c.t("travel.nights", { count: s.nights.length }), c.t("travel.guests", { count: s.guests })])),
                  fact(c.t("travel.refundable"), s.freeCancelUntil ? c.t("phoneStay.untilDay", { date: day(c, s.freeCancelUntil)! }) : c.t("common.no")),
                ],
                lines: s.nights.map((n) => ({ title: day(c, n.date)!, amount: money(n.cents) })),
              },
            ]
          : []),
        ...legs.map((l, i) => {
          const x = flown[i];
          return {
            title: `${c.t("phoneStay.flight")} ${l.number}`,
            facts: [
              x && fact(c.t("travel.from"), `${x.from.code} · ${[x.from.city, x.from.airport, x.from.terminal].filter(Boolean).join(", ")}`),
              x && fact(c.t("travel.to"), `${x.to.code} · ${[x.to.city, x.to.airport, x.to.terminal].filter(Boolean).join(", ")}`),
              x && fact(c.t("travel.departs"), wall(c, x.delayedDeparts ?? x.departs)),
              x && fact(c.t("travel.arrives"), wall(c, x.arrives)),
              x && fact(c.t("travel.status"), t(c, `fs_${x.status}`)),
              x && fact(c.t("travel.gate"), x.gate),
              fact(c.t("travel.fares"), joined(c, [l.fareName, money(l.cents)])),
            ],
            lines: l.seats.map((seat, n) => ({ title: names(b)[n] ?? String(n + 1), amount: seat ?? "—" })),
          };
        }),
        ...(f
          ? [
              {
                title: c.t("travel.fares"),
                facts: [
                  f.bags > 0 && fact(c.t("travel.bags"), count(c, f.bags)),
                  f.meals > 0 && fact(c.t("phoneStay.meals"), count(c, f.meals)),
                  fact(c.t("travel.change"), !f.changeable ? c.t("common.no") : f.changeFeeCents ? money(f.changeFeeCents) : "✓"),
                  fact(c.t("travel.refund"), !f.refundable ? c.t("common.no") : f.refundFeeCents ? money(f.refundFeeCents) : "✓"),
                ],
              },
            ]
          : []),
        { title: c.t("travel.transfer"), facts: b.transfer ? [fact(c.t("travel.transfer"), money(b.transfer.cents)), fact(c.t("travel.transferNote"), b.transfer.note)] : [] },
        { title: c.t("travel.travellers"), lines: names(b).map((title) => ({ title })) },
        { title: c.t("travel.requests"), lines: b.requests.map((r) => ({ title: t(c, `rq_${r}`) })) },
        { title: c.t("travel.note"), text: b.note },
        {
          title: c.t("travel.lines"),
          facts: [...b.lines.map((l) => fact(c.t(`travel.line_${l.kind}`, { count: l.count }), l.cents < 0 ? `−${money(-l.cents)}` : money(l.cents))), fact(c.t("travel.total"), money(b.totalCents))],
        },
        {
          title: c.t("travel.payment"),
          facts: [
            fact(c.t("travel.status"), t(c, PAY[b.paymentStatus])),
            fact(c.t("phoneStay.pay"), c.t(b.paymentMethod === "at_hotel" ? "travel.ratePayAtHotel" : "phoneStay.payNow")),
            fact(c.t("travel.paid"), money(b.paidCents)),
            due > 0 && fact(c.t("travel.due"), money(due)),
            b.refundCents > 0 && fact(c.t("travel.refundDue"), money(b.refundCents)),
            b.status === "awaiting_payment" && b.holdUntil && fact(c.t("phoneStay.heldUntil"), dayTime(c, b.holdUntil, timeZone)),
          ],
        },
        {
          title: c.t("travel.status_cancelled"),
          facts: b.cancellation ? [fact(c.t("phoneStay.when"), dayTime(c, b.cancellation.at, timeZone)), fact(c.t("phoneStay.cancelledBy"), c.tk(`phoneStay.by_${b.cancellation.by}`)), fact(c.t("phoneStay.reason"), b.cancellation.reason)] : [],
        },
        { title: c.t("travel.history"), lines: b.changes.map((h) => ({ title: h.what, detail: dayTime(c, h.at, timeZone) })) },
      ],
      actions: [
        ...(b.status === "awaiting_payment" || (b.paymentMethod === "at_hotel" && b.paymentStatus === "at_hotel") ? [{ id: "paid", label: c.t("travel.markPaid"), tone: "primary" as const }] : []),
        ...(b.paymentStatus === "refund_due" ? [{ id: "refunded", label: c.t("travel.markRefunded"), tone: "primary" as const }] : []),
        ...(b.status === "confirmed" || b.status === "awaiting_payment" ? [{ id: "cancel", label: c.t("travel.cancelBooking"), tone: "danger" as const, confirm: c.t("travel.cancelConfirm", { reference: b.reference }) }] : []),
      ],
    };
  },
  acts: Object.fromEntries(["paid", "refunded", "cancel"].map((op) => [op, { action: travelBookingAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("op", op) }])),
};

// Settings

const settings: Collection = {
  id: "travel-settings",
  icon: "settings",
  group: "settings",
  permission: "settings",
  has,
  single: true,
  label: (c) => c.t("travel.settings"),
  form: async (c) => {
    const s = await settingsOf(c);
    const transfer = { field: "transferOn", is: ["on"] };
    return {
      values: travelSettingsFormValues(s),
      fields: [
        ...section(c.t("travel.payment"), [
          field.select("currency", c.t("travel.currency"), CATALOG_CURRENCIES.map((v) => ({ value: v, label: v }))),
          field.switch("payNow", c.t("travel.payNow"), { hint: c.t("travel.payNowHint") }),
          field.switch("payAtHotel", c.t("travel.payAtHotelSetting")),
        ]),
        ...section(c.t("travel.lines"), [
          field.whole("memberOff", c.t("travel.memberOff"), { unit: "%" }),
          field.whole("bundleOff", c.t("travel.bundleOff"), { unit: "%" }),
          field.money("bag", c.t("travel.bag"), { unit: s.currency }),
          field.money("meal", c.t("travel.meal"), { unit: s.currency }),
        ]),
        ...section(c.t("travel.transfer"), [
          field.switch("transferOn", c.t("travel.transferOn")),
          field.money("transfer", c.t("travel.transferPrice"), { unit: s.currency, required: true, when: transfer }),
          field.text("transferNote", c.t("travel.transferNote"), { max: 80, when: transfer }),
        ]),
        ...section(c.t("travel.help"), [field.phone("helpPhone", c.t("travel.helpPhone"), { max: 30 }), field.email("helpEmail", c.t("travel.helpEmail")), field.phone("helpWhatsapp", c.t("travel.helpWhatsapp"), { max: 30 })]),
        ...section(c.t("phoneStay.look"), [
          field.text("displayFont", c.t("travel.displayFont"), { hint: c.t("travel.displayFontHint") }),
          field.select("timeZone", c.t("travel.timeZone"), zoneOptions(LANG_INFO[c.lang].intl, s.timeZone, c.now).map((z) => ({ value: z.value, label: z.label })), { hint: c.t("travel.timeZoneHint") }),
        ]),
      ],
    };
  },
  save: { action: saves(saveTravelSettingsAction) },
};

export const TRAVEL: Collection[] = [hotels, rooms, reviews, flights, bookings, settings];
