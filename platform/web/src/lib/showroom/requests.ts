import { localToUtc, utcToLocal } from "../bookings/time";
import { parsePrice } from "../catalog/money";
import type { ShowroomFuel, ShowroomInquiry, ShowroomInquiryKind, ShowroomSellRequest, ShowroomSettings, ShowroomTestDrive, ShowroomTransmission } from "../data/types";
import { SHOWROOM_FUELS, SHOWROOM_INQUIRY_KINDS, SHOWROOM_TRANSMISSIONS } from "../data/types";
import { bookedVehicleJson } from "./catalog";
import { testDriveHolding, testDrivesMeet } from "./holds";
import { addDays, closedOn, isDate, type Refusal } from "./pricing";
import { isClock, SHOWROOM_LIMITS } from "./settings";

/**
 * 260 What the app sends besides rentals: test drives on a car for sale
 * (a slot in the showroom's hours, one customer at a time per car), a car
 * offered to the showroom ("Sell your car", with photos sent through
 * `/showroom/uploads`), and inquiries about a car or the showroom.
 */

/** How long before a test drive's slot it can still be asked. */
export const TEST_DRIVE_NOTICE_MINUTES = 60;

const minutesOf = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5));
const clockOf = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** The test-drive slots of a day in the showroom's hours, each free or taken; none on a closed day, beyond the days ahead, or already past. */
export function testDriveSlots(settings: ShowroomSettings, date: string, others: readonly ShowroomTestDrive[], now: Date): { time: string; starts_at: string; free: boolean }[] {
  const t = settings.testDrives;
  const local = utcToLocal(now, settings.timeZone);
  if (!t.on || closedOn(settings, date) || date < local.date || date > addDays(local.date, t.daysAhead)) return [];
  const slots: { time: string; starts_at: string; free: boolean }[] = [];
  const earliest = now.getTime() + TEST_DRIVE_NOTICE_MINUTES * 60_000;
  for (let m = minutesOf(settings.opens); m + t.minutes <= minutesOf(settings.closes); m += t.minutes) {
    const time = clockOf(m);
    const startsAt = localToUtc(date, time, settings.timeZone);
    if (startsAt.getTime() < earliest) continue;
    const free = !others.some((o) => testDriveHolding(o) && testDrivesMeet(o, { startsAt, minutes: t.minutes }));
    slots.push({ time, starts_at: startsAt.toISOString(), free });
  }
  return slots;
}

export interface Contact {
  name: string;
  phone: string | null;
  email: string | null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The contact sent (`name`, `phone`, `email`), the signed-in person's where left out; a phone or an email is needed. */
export function readContact(body: Record<string, unknown>, user: { name: string | null; phone: string | null; email: string | null }): Contact | Refusal {
  const bad = (message: string): Refusal => ({ status: 400, code: "invalid_request", message });
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(body.name) || (user.name ?? "").trim();
  if (!name || name.length > 120) return bad("Write your name (up to 120 characters).");
  const phone = str(body.phone) || user.phone || null;
  if (phone && !/^\+?[0-9 ()-]{6,24}$/.test(phone)) return bad("Write a phone number like +966 55 012 3456.");
  const email = str(body.email) || user.email || null;
  if (email && (!EMAIL.test(email) || email.length > 191)) return bad("Write a valid email address.");
  if (!phone && !email) return bad("Give a phone number or an email so the showroom can reach you.");
  return { name, phone, email };
}

const note = (v: unknown, max: number): string | null | Refusal => {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v !== "string" || v.trim().length > max) return { status: 400, code: "invalid_request", message: `Keep the note to ${max} characters.` };
  return v.trim() || null;
};

/** The test drive asked: `date` and `time` in the showroom's hours, a slot of the day. */
export function readTestDriveAsk(body: Record<string, unknown>, settings: ShowroomSettings, now: Date): { startsAt: Date; note: string | null } | Refusal {
  if (!isDate(body.date) || !isClock(body.time)) return { status: 400, code: "invalid_request", message: "Choose the day and the time." };
  const slot = testDriveSlots(settings, body.date, [], now).find((s) => s.time === body.time);
  if (!slot) return { status: 409, code: "slot_unavailable", message: "That time isn't open for test drives. Please choose another." };
  const n = note(body.note, 500);
  if (n && typeof n === "object") return n;
  return { startsAt: new Date(slot.starts_at), note: n };
}

/** Refuses a test drive whose time meets another one of the car's. */
export const slotCheck = (ask: { startsAt: Date; minutes: number }) => (others: readonly ShowroomTestDrive[]) => (others.some((o) => testDriveHolding(o) && testDrivesMeet(o, ask)) ? "slot_taken" : null);

export function testDriveJson(d: ShowroomTestDrive, settings: ShowroomSettings, assetUrl: (id: string) => string, now: Date) {
  const local = utcToLocal(d.startsAt, settings.timeZone);
  return {
    id: d.id,
    status: d.status,
    vehicle: bookedVehicleJson(d.vehicleId, d.vehicle, assetUrl),
    starts_at: d.startsAt.toISOString(),
    date: local.date,
    time: local.time,
    minutes: d.minutes,
    contact: d.contact,
    note: d.note,
    reply: d.reply,
    can_cancel: testDriveHolding(d) && d.startsAt.getTime() > now.getTime(),
    created_at: d.createdAt.toISOString(),
  };
}

/** A car offered to the showroom, from the app's form. */
export function readSellAsk(body: Record<string, unknown>, currency: string, now: Date): Omit<ShowroomSellRequest, "id" | "appId" | "userId" | "status" | "contact" | "offerCents" | "reply" | "lang" | "createdAt" | "updatedAt" | "currency" | "photos"> | Refusal {
  const bad = (message: string): Refusal => ({ status: 400, code: "invalid_request", message });
  const str = (v: unknown, max: number) => (typeof v === "string" && v.trim().length <= max ? v.trim() : null);
  const make = str(body.make, 60);
  if (!make) return bad("Write the car's make.");
  const model = str(body.model, 60);
  if (!model) return bad("Write the car's model.");
  const year = body.year;
  if (typeof year !== "number" || !Number.isInteger(year) || year < 1900 || year > now.getUTCFullYear() + 1) return bad("Write the year it was made.");
  const mileage = body.mileage_km;
  if (typeof mileage !== "number" || !Number.isInteger(mileage) || mileage < 0 || mileage > 5_000_000) return bad("Write how many kilometres it has done.");
  const fuel = body.fuel === undefined || body.fuel === null ? null : (SHOWROOM_FUELS as readonly string[]).includes(body.fuel as string) ? (body.fuel as ShowroomFuel) : undefined;
  if (fuel === undefined) return bad("Unknown fuel.");
  const transmission = body.transmission === undefined || body.transmission === null ? null : (SHOWROOM_TRANSMISSIONS as readonly string[]).includes(body.transmission as string) ? (body.transmission as ShowroomTransmission) : undefined;
  if (transmission === undefined) return bad("Unknown transmission.");
  let askingCents: number | null = null;
  if (body.asking_cents !== undefined && body.asking_cents !== null) {
    if (typeof body.asking_cents !== "number" || !Number.isSafeInteger(body.asking_cents) || body.asking_cents <= 0) return bad("Write the price you ask, or leave it out for an offer.");
    askingCents = body.asking_cents;
  } else if (typeof body.asking_price === "string" && body.asking_price.trim()) {
    askingCents = parsePrice(body.asking_price, currency);
    if (!askingCents) return bad("Write the price you ask, or leave it out for an offer.");
  }
  const notes = note(body.notes, 2000);
  if (notes && typeof notes === "object") return notes;
  return { make, model, year, trim: str(body.trim, 60) || null, mileageKm: mileage, fuel, transmission, colour: str(body.colour, 40) || null, askingCents, notes };
}

/** The photo IDs sent with a car offered (finished uploads only, at most SHOWROOM_LIMITS.sellPhotos). */
export function readPhotoIds(body: Record<string, unknown>): string[] | Refusal {
  const raw = body.photo_ids;
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.some((id) => typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id))) return { status: 400, code: "invalid_request", message: "Send photo_ids as the uploads' ids." };
  if (raw.length > SHOWROOM_LIMITS.sellPhotos) return { status: 400, code: "invalid_request", message: `Send up to ${SHOWROOM_LIMITS.sellPhotos} photos.` };
  return [...new Set(raw as string[])];
}

export function sellJson(r: ShowroomSellRequest, photoUrl: (id: string) => string) {
  return {
    id: r.id,
    status: r.status,
    make: r.make,
    model: r.model,
    year: r.year,
    trim: r.trim,
    mileage_km: r.mileageKm,
    fuel: r.fuel,
    transmission: r.transmission,
    colour: r.colour,
    asking_cents: r.askingCents,
    currency: r.currency,
    notes: r.notes,
    photos: r.photos.map(photoUrl),
    contact: r.contact,
    offer_cents: r.offerCents,
    reply: r.reply,
    created_at: r.createdAt.toISOString(),
  };
}

/** An inquiry from the app: its kind and message. */
export function readInquiryAsk(body: Record<string, unknown>): { kind: ShowroomInquiryKind; message: string; vehicleId: number | null } | Refusal {
  const kind = body.kind === undefined ? "question" : body.kind;
  if (!(SHOWROOM_INQUIRY_KINDS as readonly unknown[]).includes(kind)) return { status: 400, code: "invalid_request", message: "Unknown kind: choose question, quote or call_back." };
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (kind === "question" && !message) return { status: 400, code: "invalid_request", message: "Write your question." };
  if (message.length > 2000) return { status: 400, code: "invalid_request", message: "Keep the message to 2000 characters." };
  const id = body.vehicle_id;
  if (id !== undefined && id !== null && !(typeof id === "number" && Number.isSafeInteger(id) && id > 0)) return { status: 400, code: "invalid_request", message: "Unknown car." };
  return { kind: kind as ShowroomInquiryKind, message, vehicleId: typeof id === "number" ? id : null };
}

export function inquiryJson(i: ShowroomInquiry, assetUrl: (id: string) => string) {
  return {
    id: i.id,
    kind: i.kind,
    status: i.status,
    vehicle: i.vehicle ? bookedVehicleJson(i.vehicleId, i.vehicle, assetUrl) : null,
    message: i.message,
    contact: i.contact,
    reply: i.reply,
    replied_at: i.repliedAt,
    created_at: i.createdAt.toISOString(),
  };
}
