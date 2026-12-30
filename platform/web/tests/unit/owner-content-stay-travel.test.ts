import { phoneWith, world, type Phone } from "./owner-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import type { TravelBookingInput } from "@/lib/data/types";
import { arabic, factOf, noKeys, saveSettings, sectionOf } from "./owner-content-stay-checks";
import { flightInput, hotelInput, roomInput } from "./travel-fixtures";
import { NOW } from "./helpers";

/** 315 A travel company in Yallapp Business: its hotels, rooms, reviews, flights, bookings and settings. */

const TRAVEL = { appType: "travel", connector: { kind: "travel" } } as const;
let phone: Phone;
let at: string;
beforeEach(async () => {
  phone = await phoneWith(TRAVEL);
  at = `apps/${phone.app.id}/content`;
});
const get = async (path: string, query: Record<string, string> = {}) => (await phone.call("GET", path ? `${at}/${path}` : at, { query })).body;
const act = (path: string, action: string, values: Record<string, string> = {}, parent?: string) => phone.call("POST", `${at}/${path}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) } });

const HOTEL = { name: "Nile Garden", city: "Luxor", kind: "resort", stars: "5", tax: "14", lat: "25.7", lng: "32.6", amenity_pool: "on", amenity_spa: "on", themes: "Desert, Spa", description: "Above the river.", policies: "No smoking.", phone: "+20950000000", landmark: "Near the temple" };
const ROOM = { name: "Deluxe King", nightly: "150", units: "3", sleeps: "2", sizeM2: "42", beds: "King", features: "balcony, view" };
const RATES = [
  { name: "Room only", board: "room_only", extra: "", refundable: "", days: "", payAtHotel: "", popular: "" },
  { name: "Breakfast", board: "breakfast", extra: "20", refundable: "on", days: "2", payAtHotel: "on", popular: "on" },
];

function booking(appId: string, patch: Partial<TravelBookingInput> = {}): TravelBookingInput {
  return {
    appId,
    userId: null,
    reference: "T-ABC123",
    kind: "trip",
    status: "confirmed",
    stay: { hotelId: 1, hotelName: "Nile Garden", roomId: 1, roomName: "Deluxe King", rateId: "r2", rateName: "Breakfast", board: "breakfast", checkIn: "2026-11-14", checkOut: "2026-11-16", guests: 2, rooms: 1, nights: [{ date: "2026-11-14", cents: 170_00 }, { date: "2026-11-15", cents: 170_00 }], refundable: true, freeCancelUntil: "2026-11-12", taxBp: 1400 },
    flight: { outbound: { flightId: 1, number: "SF 691", fareId: "standard", fareName: "Classic", cents: 150_00, seats: ["14A", null], seatCents: 0 }, inbound: null, travellers: 2, bags: 1, meals: 2, bagCents: 30_00, mealCents: 8_00, changeable: true, changeFeeCents: 40_00, refundable: false, refundFeeCents: 0 },
    transfer: { cents: 25_00, note: "A driver waits at the gate" },
    travellers: [{ firstName: "Layla", lastName: "Hassan" }, { firstName: "Omar", lastName: "Hassan" }],
    contact: { name: "Layla Hassan", email: "layla@mail.test", phone: "+201001234567" },
    requests: ["late_arrival"],
    note: "Anniversary",
    currency: "USD",
    lines: [{ kind: "fare", count: 2, unitCents: 150_00, cents: 300_00 }, { kind: "member", count: 1, unitCents: null, cents: -10_00 }],
    totalCents: 290_00,
    paymentMethod: "now",
    paymentStatus: "paid",
    paidCents: 290_00,
    refundCents: 0,
    orderId: null,
    holdUntil: null,
    cancellation: null,
    changes: [],
    lang: "en",
    sample: false,
    createdAt: NOW,
    updatedAt: NOW,
    ...patch,
  };
}
const book = async (patch: Partial<TravelBookingInput> = {}) => {
  const made = await world.store.createTravelBooking(booking(phone.app.id, patch), () => null, NOW);
  if (!made.ok) throw new Error(made.reason);
  return made.booking;
};

describe("315 a travel company from the phone", () => {
  it("lists what it has, and says all of it in Arabic", async () => {
    const menu = await get("");
    expect(menu.items.map((i: { id: string }) => i.id)).toEqual(["hotels", "flights", "travel-bookings", "travel-settings", "stories"]);
    expect(menu.items[0]).toMatchObject({ label: "Hotels", group: "content", can_add: true });

    phone = await phoneWith(TRAVEL, "ar");
    at = `apps/${phone.app.id}/content`;
    const id = phone.app.id;
    const hotel = await world.store.createTravelHotel(hotelInput(id), NOW);
    const room = await world.store.createTravelRoom(roomInput(id, hotel.id, { closed: ["2026-12-24"], prices: { "2026-12-20": 220_00 } }), NOW);
    const flight = await world.store.createTravelFlight(flightInput(id), NOW);
    const trip = await book({ stay: { ...booking(id).stay!, hotelId: hotel.id, roomId: room.id }, flight: { ...booking(id).flight!, outbound: { ...booking(id).flight!.outbound, flightId: flight.id } } });
    const review = (await world.store.addTravelReview({ appId: id, hotelId: hotel.id, bookingId: trip.id, userId: null, name: "ليلى", score: 9, staff: 9, clean: 8, location: 10, value: 7, trip: "family", text: "إقامة جميلة", stayed: "2026-09", hidden: false, createdAt: NOW }))!;
    arabic(await get(""));
    for (const form of ["hotels", "flights", "travel-settings"]) arabic(await get(`${form}/form`));
    arabic(await get("hotel-rooms/form", { parent: String(hotel.id) }));
    for (const list of ["hotels", "flights", "travel-bookings"]) arabic(await get(list));
    const own = /^SF 691/;
    arabic(await get(`hotels/items/${hotel.id}`));
    arabic(await get(`hotel-rooms/items/${room.id}`, { parent: String(hotel.id) }));
    arabic(await get(`hotel-reviews/items/${review.id}`, { parent: String(hotel.id) }));
    arabic(await get(`flights/items/${flight.id}`), own);
    arabic(await get(`travel-bookings/items/${trip.id}`), own);
  });

  it("adds a hotel with photos, shows it in full, changes, orders and deletes it", async () => {
    const [a, b] = [await phone.picture(), await phone.picture()];
    const made = await phone.save("hotels", HOTEL, { pictures: { photos: { added: [a, b] } } });
    expect(made.status).toBe(201);
    const id = made.body.id;
    expect((await get("hotels")).items[0]).toMatchObject({ id, title: "Nile Garden", status: { label: "Shown" } });
    const item = await get(`hotels/items/${id}`);
    noKeys(item);
    expect(item).toMatchObject({ title: "Nile Garden", can_edit: true, can_delete: true, children: [{ collection: "hotel-rooms", count: 0 }, { collection: "hotel-reviews", count: 0 }] });
    expect(item.image_urls).toHaveLength(2);
    expect(factOf(item, "Stars")).toBe("★★★★★");
    expect(factOf(item, "Taxes and fees (%)")).toBe("14");
    expect(factOf(item, "Place on the map")).toBe("25.7, 32.6");
    expect(sectionOf(item, "Amenities")!.lines.map((l) => l.title)).toEqual(["Pool", "Spa"]);
    expect(sectionOf(item, "Its rules")!.text).toBe("No smoking.");

    const [, second] = (await get("hotels/form", { item: id })).pictures.photos;
    expect((await phone.save("hotels", { name: "Nile Palace", amenity_spa: "", featured: "on" }, { item: id, pictures: { photos: { kept: [second.id] } } })).status).toBe(200);
    // What the form didn't change stays.
    expect(await world.store.getTravelHotel(phone.app.id, Number(id))).toMatchObject({ name: "Nile Palace", city: "Luxor", kind: "resort", stars: 5, taxBp: 1400, lat: 25.7, lng: 32.6, amenities: ["pool"], themes: ["Desert", "Spa"], featured: true, active: true, photos: [second.id] });

    const other = (await phone.save("hotels", { ...HOTEL, name: "Sea View" })).body.id;
    expect((await phone.call("POST", `${at}/hotels/items/${other}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await get("hotels")).items.map((i: { title: string }) => i.title)).toEqual(["Sea View", "Nile Palace"]);

    expect((await phone.call("DELETE", `${at}/hotels/items/${id}`)).status).toBe(204);
    expect(await world.store.getTravelHotel(phone.app.id, Number(id))).toBeNull();
    const refused = await phone.save("hotels", { ...HOTEL, name: "", lat: "200" });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toMatchObject({ name: "Name the hotel." });
  });

  it("keeps a hotel's rooms with their rates, closed days and prices", async () => {
    const hotel = (await phone.save("hotels", HOTEL)).body.id;
    const made = await phone.save("hotel-rooms", ROOM, { parent: hotel, rows: { rates: RATES, closed: [{ day: "2026-12-24" }, { day: "2026-12-25" }], prices: [{ from: "2026-12-20", to: "2026-12-22", price: "220" }, { from: "2026-12-31", to: "", price: "300" }] }, pictures: { photos: { added: [await phone.picture()] } } });
    expect(made.status).toBe(201);
    const id = Number(made.body.id);
    const saved = (await world.store.getTravelRoom(phone.app.id, id))!;
    expect(saved).toMatchObject({ hotelId: Number(hotel), name: "Deluxe King", nightlyCents: 150_00, units: 3, closed: ["2026-12-24", "2026-12-25"], prices: { "2026-12-20": 220_00, "2026-12-21": 220_00, "2026-12-22": 220_00, "2026-12-31": 300_00 } });
    expect(saved.rates.map((r) => [r.id, r.name, r.extraCents, r.freeCancelDays, r.payAtHotel])).toEqual([["r1", "Room only", 0, 0, false], ["r2", "Breakfast", 20_00, 2, true]]);
    expect(saved.photos).toHaveLength(1);

    const item = await get(`hotel-rooms/items/${id}`, { parent: hotel });
    noKeys(item);
    expect(sectionOf(item, "Closed days")!.lines).toHaveLength(2);
    expect(sectionOf(item, "Other nights' prices")!.lines.map((l) => l.amount)).toEqual(["$220", "$300"]);
    expect(sectionOf(item, "Rates")!.lines[1]).toMatchObject({ title: "Breakfast", amount: "$170" });

    // The form comes back as it was saved; the first rate goes and a new one comes: the one kept keeps its ID, which bookings know it by.
    const form = await get("hotel-rooms/form", { item: String(id), parent: hotel });
    expect(form.rows.prices).toEqual([{ from: "2026-12-20", to: "2026-12-22", price: "220.00" }, { from: "2026-12-31", to: "", price: "300.00" }]);
    expect(Object.keys(form.values).filter((k: string) => /rate|closed|prices/.test(k))).toEqual([]);
    expect((await phone.save("hotel-rooms", { units: "4" }, { item: String(id), parent: hotel, rows: { rates: [form.rows.rates[1], { ...RATES[0], name: "Half board", board: "half_board" }] } })).status).toBe(200);
    const after = (await world.store.getTravelRoom(phone.app.id, id))!;
    expect(after.rates.map((r) => [r.id, r.name])).toEqual([["r2", "Breakfast"], ["r1", "Half board"]]);
    expect(after).toMatchObject({ units: 4, closed: saved.closed, prices: saved.prices, photos: saved.photos });

    // The dashboard's messages, beside the line they are about.
    const wrong = await phone.save("hotel-rooms", ROOM, { parent: hotel, rows: { rates: [RATES[0]!, { ...RATES[1]!, extra: "a lot" }] } });
    expect(wrong.body.errors).toEqual({ "rates.1.extra": "Enter a price, like 150 or 150.50." });
    expect((await phone.save("hotel-rooms", ROOM, { parent: hotel, rows: { rates: [] } })).body.errors).toEqual({ rates: "Add at least one rate, like Room only." });

    // Nights taken by a booking.
    await book({ stay: { ...booking(phone.app.id).stay!, hotelId: Number(hotel), roomId: id }, flight: null, kind: "stay" });
    expect(sectionOf(await get(`hotel-rooms/items/${id}`, { parent: hotel }), "Booked nights")!.lines[0]).toMatchObject({ detail: "Layla Hassan · T-ABC123" });

    // Reached through its own hotel only.
    const other = (await phone.save("hotels", { ...HOTEL, name: "Sea View" })).body.id;
    expect((await phone.call("GET", `${at}/hotel-rooms/items/${id}`, { query: { parent: other } })).status).toBe(404);
    expect((await get("hotel-rooms", { parent: other })).items).toEqual([]);
    expect((await phone.call("GET", `${at}/hotel-rooms/form`)).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/hotel-rooms/items/${id}`, { query: { parent: hotel } })).status).toBe(204);
    expect(await world.store.getTravelRoom(phone.app.id, id)).toBeNull();
  });

  it("hides and shows a guest's review", async () => {
    const hotel = Number((await phone.save("hotels", HOTEL)).body.id);
    const r = (await world.store.addTravelReview({ appId: phone.app.id, hotelId: hotel, bookingId: 5, userId: null, name: "Mariam", score: 9, staff: 9, clean: null, location: 10, value: 7, trip: "couple", text: "Lovely pool", stayed: "2026-09", hidden: false, createdAt: NOW }))!;
    const parent = String(hotel);
    expect((await get("hotel-reviews", { parent })).items[0]).toMatchObject({ title: "9/10 · Mariam", subtitle: "Lovely pool" });
    expect(factOf(await get(`hotel-reviews/items/${r.id}`, { parent }), "Location")).toBe("10/10");
    const hidden = await act(`hotel-reviews/items/${r.id}`, "hide", {}, parent);
    expect(hidden.body.item).toMatchObject({ status: { label: "Not shown" }, actions: [{ id: "show" }] });
    expect((await world.store.listTravelReviews(phone.app.id, hotel))[0]!.hidden).toBe(true);
    expect((await act(`hotel-reviews/items/${r.id}`, "show", {}, parent)).status).toBe(200);
    expect((await world.store.listTravelReviews(phone.app.id, hotel))[0]!.hidden).toBe(false);
  });

  it("adds flights for some weeks with fares and seats, changes one, its status, and stops one that is booked", async () => {
    const FLIGHT = { number: "sf 691", carrierName: "Safra Air", carrierCode: "SF", fromCode: "CAI", fromCity: "Cairo", toCode: "LXR", toCity: "Luxor", departs: "2030-11-14T10:15", arrives: "2030-11-14T11:20", amenity_wifi: "on", fare_standard_price: "150", fare_standard_seats: "10", fare_flex_on: "", seatMap: "on", blocked: "10A, 10B", rows: "20", repeatWeeks: "2" };
    const made = await phone.save("flights", FLIGHT);
    expect(made.body).toMatchObject({ message: "Added 3 flights, a week apart." });
    const id = Number(made.body.id);
    const all = await world.store.listTravelFlights(phone.app.id);
    expect(all.map((f) => f.departs)).toEqual(["2030-11-14T10:15", "2030-11-21T10:15", "2030-11-28T10:15"]);
    expect(all[0]).toMatchObject({ number: "SF 691", minutes: 65, fares: [{ id: "standard", cents: 150_00, seats: 10 }], seatMap: { blocked: ["10A", "10B"], rows: 20 } });

    await book({ stay: null, kind: "flight", flight: { ...booking(phone.app.id).flight!, outbound: { ...booking(phone.app.id).flight!.outbound, flightId: id } } });
    const item = await get(`flights/items/${id}`);
    noKeys(item);
    expect(sectionOf(item, "Fares: Standard")!.facts).toEqual(expect.arrayContaining([expect.objectContaining({ label: "Price for one person", value: "$150" }), expect.objectContaining({ label: "Seats", value: "2 of 10 seats sold" })]));
    expect(sectionOf(item, "Travellers")!.lines[0]).toMatchObject({ title: "Layla Hassan, Omar Hassan", detail: "T-ABC123 · Classic · Seats: 14A, —" });
    expect(factOf(item, "Leaves (local time)")).toMatch(/10:15/);

    // No repeating of one that is there.
    const form = await get("flights/form", { item: String(id) });
    expect(form.fields.map((f: { name: string }) => f.name)).not.toContain("repeatWeeks");
    expect((await phone.save("flights", { aircraft: "A320" }, { item: String(id) })).status).toBe(200);
    expect(await world.store.getTravelFlight(phone.app.id, id)).toMatchObject({ aircraft: "A320", amenities: ["wifi"], number: "SF 691" });
    expect((await phone.save("flights", { fare_standard_seats: "1" }, { item: String(id) })).body.errors).toEqual({ fare_standard_seats: "2 seats are already booked at this fare." });

    const status = await act(`flights/items/${id}`, "status", { status: "delayed", delayedDeparts: "2030-11-14T12:00", gate: "B12", statusNote: "Fog" });
    expect(status.body.item.status).toEqual({ label: "Delayed", tone: "warn" });
    expect(await world.store.getTravelFlight(phone.app.id, id)).toMatchObject({ status: "delayed", gate: "B12", delayedDeparts: "2030-11-14T12:00", statusNote: "Fog", checkInOpen: false });

    // One with bookings stops being sold, one without goes.
    expect((await phone.call("DELETE", `${at}/flights/items/${id}`)).status).toBe(204);
    expect(await world.store.getTravelFlight(phone.app.id, id)).toMatchObject({ active: false });
    expect((await phone.call("DELETE", `${at}/flights/items/${all[1]!.id}`)).status).toBe(204);
    expect(await world.store.getTravelFlight(phone.app.id, all[1]!.id)).toBeNull();
    expect((await get("flights", { filter: "hidden" })).items.map((i: { id: string }) => i.id)).toEqual([String(id)]);
  });

  it("shows a booking in full, and marks it paid, cancelled and refunded", async () => {
    const hotel = await world.store.createTravelHotel(hotelInput(phone.app.id), NOW);
    const flight = await world.store.createTravelFlight(flightInput(phone.app.id), NOW);
    const base = booking(phone.app.id);
    const b = await book({ stay: { ...base.stay!, hotelId: hotel.id }, flight: { ...base.flight!, outbound: { ...base.flight!.outbound, flightId: flight.id } } });
    const list = await get("travel-bookings", { q: "layla" });
    expect(list.items[0]).toMatchObject({ title: "Layla Hassan", status: { label: "Confirmed" } });
    expect((await get("travel-bookings", { q: "nobody" })).items).toEqual([]);
    expect((await get("travel-bookings", { filter: "cancelled" })).total).toBe(0);
    const item = await get(`travel-bookings/items/${b.id}`);
    noKeys(item);
    expect(sectionOf(item, "Contact")!.facts).toEqual(expect.arrayContaining([{ label: "Phone", value: "+201001234567", kind: "phone" }, { label: "Email", value: "layla@mail.test", kind: "email" }, { label: "Reference", value: "T-ABC123", kind: "code" }]));
    expect(sectionOf(item, "Stay")!.lines).toHaveLength(2);
    expect(sectionOf(item, "Flight SF 691")!.lines).toEqual([expect.objectContaining({ title: "Layla Hassan", amount: "14A" }), expect.objectContaining({ title: "Omar Hassan", amount: "—" })]);
    expect(sectionOf(item, "Requests")!.lines[0]!.title).toBe("Late arrival");
    expect(sectionOf(item, "Note")!.text).toBe("Anniversary");
    expect(sectionOf(item, "Price")!.facts.map((f) => f.value)).toEqual(["$300", "−$10", "$290"]);
    expect(item.actions.map((a: { id: string }) => a.id)).toEqual(["cancel"]);
    expect((await act(`travel-bookings/items/${b.id}`, "paid")).status).toBe(404);

    const cancelled = await act(`travel-bookings/items/${b.id}`, "cancel");
    expect(cancelled.body.item).toMatchObject({ status: { label: "Cancelled" }, actions: [{ id: "refunded" }] });
    expect(factOf(cancelled.body.item, "Cancelled by")).toBe("Your company");
    expect((await get("travel-bookings", { filter: "refunds" })).items).toMatchObject([{ id: String(b.id), waiting: true }]);
    expect((await act(`travel-bookings/items/${b.id}`, "refunded")).body.item.actions).toEqual([]);
    expect(await world.store.getTravelBooking(phone.app.id, b.id)).toMatchObject({ status: "cancelled", paymentStatus: "refunded" });

    const atHotel = await book({ reference: "T-HOTEL1", kind: "stay", flight: null, transfer: null, paymentMethod: "at_hotel", paymentStatus: "at_hotel", paidCents: 0 });
    expect((await act(`travel-bookings/items/${atHotel.id}`, "paid")).status).toBe(200);
    expect(await world.store.getTravelBooking(phone.app.id, atHotel.id)).toMatchObject({ paymentStatus: "paid", paidCents: 290_00 });
  });

  it("saves the travel settings, and keeps what Yallapp set", async () => {
    const before = await world.store.getTravelSettings(phone.app.id);
    expect((await saveSettings(phone, "travel-settings", { currency: "EGP", transferOn: "on", transfer: "250", transferNote: "To the hotel", memberOff: "10", helpPhone: "+20100", timeZone: "Africa/Cairo" })).status).toBe(200);
    expect(await world.store.getTravelSettings(phone.app.id)).toMatchObject({ currency: "EGP", transfer: { cents: 250_00, note: "To the hotel" }, memberOffPercent: 10, payNow: true, timeZone: "Africa/Cairo", hotels: before?.hotels ?? true });
    expect((await saveSettings(phone, "travel-settings", { payNow: "", payAtHotel: "" })).body.errors).toMatchObject({ payNow: "Keep at least one way to pay." });
  });

  it("never shows or changes another app's", async () => {
    const other = "00000000-0000-4000-8000-000000000001";
    const hotel = await world.store.createTravelHotel(hotelInput(other), NOW);
    const room = await world.store.createTravelRoom(roomInput(other, hotel.id), NOW);
    const flight = await world.store.createTravelFlight(flightInput(other), NOW);
    const made = await world.store.createTravelBooking(booking(other), () => null, NOW);
    const id = made.ok ? made.booking.id : 0;
    for (const path of [`hotels/items/${hotel.id}`, `hotel-rooms/items/${room.id}`, `flights/items/${flight.id}`, `travel-bookings/items/${id}`]) expect((await phone.call("GET", `${at}/${path}`)).status, path).toBe(404);
    expect((await phone.call("GET", `${at}/hotel-rooms/form`, { query: { parent: String(hotel.id) } })).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/hotels/items/${hotel.id}`)).status).toBe(404);
    expect((await act(`travel-bookings/items/${id}`, "cancel")).status).toBe(404);
    expect(await world.store.getTravelHotel(other, hotel.id)).not.toBeNull();
  });
});
