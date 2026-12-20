import { localToUtc } from "../bookings/time";
import { formatCents } from "../catalog/money";
import type { DataStore } from "../data/store";
import type { App, HostedUser, ShowroomRentalInput, ShowroomSettings, ShowroomVehicle } from "../data/types";
import { bookedVehicle } from "../showroom/catalog";
import { addDays, closedOn, rentalPrice } from "../showroom/pricing";
import { todayOf } from "../showroom/rentals";
import { slotCheck } from "../showroom/requests";
import { saveShowroomPhoto, sampleCarInput, SHOWROOM_SAMPLE_CARS } from "../showroom/samples";
import { showroomSettingsOf } from "../showroom/settings";
import type { PictureDeps } from "./picture-assets";
import { DEMO_SIGN_IN, DEMO_USER_NAME } from "./constants";
import { unchanged } from "./rows";

/**
 * 278 Majd Motors, the car showroom's demo (a Studio demo, the project its
 * lead template Majd starts, lib/studio/showroom-premium.ts): a showroom in
 * Riyadh with the showroom's sample cars (lib/showroom/samples.ts: new and
 * used cars for sale, classics by appointment, two cars for rent; their
 * photos CC0 1.0 from public/showroom-photos, credited), so a project
 * started from Majd gets the cars the demo shows. Its settings: test drives
 * in the showroom's hours, Sell your car, inquiries, rentals paid in the app
 * by a 20% deposit with the rest at pick-up and a refundable security
 * deposit paid with the booking, insurance, delivery and the monthly
 * estimate. The demo number has its own day at the showroom, dated from
 * today by the daily job: a rental paid by its deposit, a test drive
 * booked, a question answered, its car offered with the showroom's offer
 * and two saved cars. The showroom, its people and its figures are
 * fictional.
 */

export const SHOWROOM_DEMO_CURRENCY = "SAR";

/** The showroom's settings: Majd Motors' hours, test drives, cars offered and rentals. */
export function showroomDemoSettings(saved: ShowroomSettings | null, app: Pick<App, "timeZone">, contact: { whatsapp: string; email: string }): ShowroomSettings {
  const base = showroomSettingsOf(saved, app);
  const riyals = (sar: number) => sar * 100;
  return {
    ...base,
    currency: SHOWROOM_DEMO_CURRENCY,
    name: "Majd Motors",
    address: "King Fahd Road, Al Olaya",
    city: "Riyadh",
    lat: 24.6995,
    lng: 46.6847,
    phone: null,
    whatsapp: contact.whatsapp,
    email: contact.email,
    timeZone: "Asia/Riyadh",
    opens: "10:00",
    closes: "22:00",
    // Friday.
    closedDays: [5],
    inquiries: true,
    testDrives: { on: true, minutes: 30, daysAhead: 14, note: "Bring your driving licence. The car waits at the showroom's door." },
    sellYourCar: { on: true, note: "Send a few photos, the mileage and what you ask: the showroom answers with an offer within a day." },
    rentals: {
      on: true,
      paymentMode: "deposit",
      depositKind: "percent",
      depositPercent: 20,
      depositCents: 0,
      securityMode: "online",
      securityCents: riyals(1_500),
      securityReturnDays: 7,
      minDays: 1,
      maxDays: 30,
      daysAhead: 60,
      insurancePerDayCents: riyals(60),
      deliveryCents: riyals(75),
      cancelHours: 24,
      terms: "A driving licence held for at least a year. The car goes back with the fuel it left with. The security deposit is given back within 7 days of the return.",
    },
    finance: { on: true, ratePercent: 3.95, downPercent: 20, months: [24, 36, 48, 60] },
    samplesAdded: true,
  };
}

/**
 * The showroom's settings and its cars, by their stock number: updated in
 * place (their photos, prices and words back to the demo's, available
 * again), the missing ones made, in English; a car no longer among them
 * leaves the app. Rentals, test drives and the rest keep pointing at the
 * same cars.
 */
export async function syncShowroomDemo(deps: PictureDeps & { contact: { whatsapp: string; email: string } }, clientId: string, app: App): Promise<void> {
  const { store, now } = deps;
  // What is already as the demo has it is left alone (a refresh in a few queries, tests/unit/demo-refresh-queries.test.ts).
  const savedSettings = await store.getShowroomSettings(app.id);
  const settings = showroomDemoSettings(savedSettings, app, deps.contact);
  if (!savedSettings || !unchanged(savedSettings, settings)) await store.saveShowroomSettings(app.id, settings, now);
  const cars = await store.listShowroomVehicles(app.id);
  const references = new Set<string>();
  for (const [i, s] of SHOWROOM_SAMPLE_CARS.entries()) {
    const photos: string[] = [];
    for (const name of s.photos) photos.push(await saveShowroomPhoto(deps, { clientId }, name, "product_image"));
    const input = sampleCarInput(s, { appId: app.id, lang: "en", position: i + 1, sample: false, photos, money: (sar) => (sar === undefined ? null : sar * 100) });
    const reference = input.reference ?? "";
    references.add(reference);
    const found = cars.find((c) => c.reference === reference);
    if (found) {
      if (!unchanged(found, input)) await store.updateShowroomVehicle(app.id, found.id, input, now);
    }
    // Seconds apart, the first the newest.
    else await store.createShowroomVehicle(input, new Date(now.getTime() - i * 60_000));
  }
  for (const car of cars) if (car.active && !references.has(car.reference ?? "")) await store.updateShowroomVehicle(app.id, car.id, { active: false }, now);
}

/** What the demo number asked and offered, found again by its words to date it from today. */
export const SHOWROOM_VISITOR = {
  rental: { car: "R-0300", days: 3, ahead: 3, time: "11:00", note: "A child seat in the back, please." },
  testDrive: { car: "D-2310", ahead: 1, time: "18:00", note: "After work, if the car can wait at the door.", reply: "See you at six: the car will be ready at the door with a full tank." },
  inquiry: {
    car: "C-1955",
    message: "Does the Gullwing come with its papers from new, and can it be seen on a Saturday evening?",
    reply: "It does: its history from 1955 and the matching numbers' certificate. Saturday evenings are fine by appointment; book a time in the app.",
  },
  offered: {
    make: "Toyota",
    model: "Land Cruiser",
    year: 2019,
    trim: "GXR",
    mileageKm: 84_000,
    colour: "Pearl white",
    askingSar: 185_000,
    offerSar: 176_000,
    notes: "One owner, serviced at the dealer, new tyres last spring.",
    reply: "Thank you: we can offer 176,000 SAR after a short inspection at the showroom. Come by any day but Friday.",
  },
  saved: ["C-1955", "D-2015"],
} as const;

/** The first day from `from` the showroom is open. */
function openFrom(settings: ShowroomSettings, from: string): string {
  let day = from;
  for (let i = 0; i < 7 && closedOn(settings, day); i++) day = addDays(day, 1);
  return day;
}

/**
 * The demo number's day at the showroom, from today: its rental (the
 * demo's own sample, moved to the coming days, never on a day a visitor
 * took the car), a test drive booked, a question answered, its car offered
 * with the showroom's offer, and two saved cars. Run again (the setup and
 * the daily job), each is moved or made once, never twice.
 */
export async function seedShowroomVisitor(store: DataStore, app: App, user: HostedUser, now: Date): Promise<void> {
  const settings = showroomSettingsOf(await store.getShowroomSettings(app.id), app);
  const cars = await store.listShowroomVehicles(app.id);
  const car = (reference: string): ShowroomVehicle | undefined => cars.find((c) => c.reference === reference && c.active);
  const contact = { name: DEMO_USER_NAME, phone: DEMO_SIGN_IN.e164, email: null };
  const today = todayOf(now, settings.timeZone);
  const v = SHOWROOM_VISITOR;

  // Its rental, paid by its deposit and the security deposit in the app.
  const rented = car(v.rental.car);
  if (rented && settings.rentals.on) {
    const pickupDate = openFrom(settings, addDays(today, v.rental.ahead));
    const returnDate = openFrom(settings, addDays(pickupDate, v.rental.days));
    const price = rentalPrice(settings, rented, { days: Math.round((Date.parse(returnDate) - Date.parse(pickupDate)) / 86_400_000), insurance: true, delivery: false });
    const paid = price.dueNowCents;
    // As it was booked and paid today: the deposit and the security deposit in the app, the rest at pick-up.
    const fresh = {
      pickupDate,
      returnDate,
      pickupTime: v.rental.time,
      price,
      paidCents: paid,
      refundCents: 0,
      status: "confirmed" as const,
      paymentStatus: price.paymentMode === "deposit" ? ("deposit_paid" as const) : ("paid" as const),
      securityStatus: price.securityMode === "online" ? ("held" as const) : ("none" as const),
      holdUntil: null,
      cancellation: null,
      changes: [
        { at: now.toISOString(), what: "Booked in the app" },
        { at: now.toISOString(), what: `Paid ${formatCents(paid, settings.currency, "en")} online` },
      ],
    };
    const free = (others: { pickupDate: string; returnDate: string; userId: number | null; sample: boolean }[]) =>
      others.some((o) => !(o.sample && o.userId === user.id) && o.pickupDate < returnDate && pickupDate < o.returnDate) ? "not_available" : null;
    const mine = (await store.listShowroomRentals({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items.find((r) => r.sample);
    if (mine) {
      await store.updateShowroomRental(app.id, mine.id, fresh, { statuses: [mine.status], check: (others) => free(others) }, now);
    } else {
      const input: ShowroomRentalInput = {
        appId: app.id,
        vehicleId: rented.id,
        userId: user.id,
        // Never one the app makes (its references have no 0 or 1).
        reference: "R-MAJD01",
        ...fresh,
        delivery: null,
        insurance: true,
        contact,
        note: v.rental.note,
        vehicle: bookedVehicle(rented),
        currency: settings.currency,
        orderId: null,
        lang: "en",
        sample: true,
        createdAt: now,
        updatedAt: now,
      };
      await store.createShowroomRental(input, (others) => free(others), now);
    }
  }

  // A test drive tomorrow evening (the next open day), confirmed with the showroom's word.
  const driven = car(v.testDrive.car);
  if (driven && settings.testDrives.on) {
    const startsAt = localToUtc(openFrom(settings, addDays(today, v.testDrive.ahead)), v.testDrive.time, settings.timeZone);
    const drives = (await store.listShowroomTestDrives({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items;
    const mine = drives.find((d) => d.note === v.testDrive.note);
    if (mine) await store.updateShowroomTestDrive(app.id, mine.id, { startsAt, status: "confirmed", reply: v.testDrive.reply }, now);
    else {
      await store.createShowroomTestDrive(
        { appId: app.id, vehicleId: driven.id, userId: user.id, status: "confirmed", startsAt, minutes: settings.testDrives.minutes, contact, note: v.testDrive.note, vehicle: bookedVehicle(driven), reply: v.testDrive.reply, lang: "en", createdAt: now, updatedAt: now },
        // Never over a visitor's own.
        slotCheck({ startsAt, minutes: settings.testDrives.minutes }),
      );
    }
  }

  // A question about the Gullwing, answered.
  const asked = car(v.inquiry.car);
  const inquiries = (await store.listShowroomInquiries({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items;
  if (asked && settings.inquiries && !inquiries.some((i) => i.message === v.inquiry.message)) {
    await store.createShowroomInquiry({ appId: app.id, vehicleId: asked.id, userId: user.id, kind: "question", status: "answered", message: v.inquiry.message, contact, vehicle: bookedVehicle(asked), reply: v.inquiry.reply, repliedAt: now.toISOString(), lang: "en", createdAt: now, updatedAt: now });
  }

  // Its own car offered, with the showroom's offer.
  const o = v.offered;
  const offered = (await store.listShowroomSellRequests({ appId: app.id, userId: user.id, page: 1, perPage: 50 })).items;
  if (settings.sellYourCar.on && !offered.some((r) => r.notes === o.notes)) {
    await store.createShowroomSellRequest({
      appId: app.id,
      userId: user.id,
      status: "offer_made",
      make: o.make,
      model: o.model,
      year: o.year,
      trim: o.trim,
      mileageKm: o.mileageKm,
      fuel: "petrol",
      transmission: "automatic",
      colour: o.colour,
      askingCents: o.askingSar * 100,
      currency: settings.currency,
      notes: o.notes,
      photos: [],
      contact,
      offerCents: o.offerSar * 100,
      reply: o.reply,
      lang: "en",
      createdAt: now,
      updatedAt: now,
    });
  }

  // Two saved cars.
  for (const reference of v.saved) {
    const saved = car(reference);
    if (saved) await store.setShowroomSaved(app.id, user.id, saved.id, true, now);
  }
}
