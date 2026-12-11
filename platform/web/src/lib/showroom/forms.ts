import { isTimeZone } from "../analytics/zone";
import { CATALOG_CURRENCIES, parsePrice, priceInput } from "../catalog/money";
import type { CatalogCurrency, ShowroomSettings, ShowroomVehicle, ShowroomVehicleInput } from "../data/types";
import { SHOWROOM_BODIES, SHOWROOM_CONDITIONS, SHOWROOM_DEPOSIT_KINDS, SHOWROOM_DRIVES, SHOWROOM_FUELS, SHOWROOM_LISTINGS, SHOWROOM_PAYMENT_MODES, SHOWROOM_SECURITY_MODES, SHOWROOM_TRANSMISSIONS, SHOWROOM_VEHICLE_STATUSES } from "../data/types";
import { isDate } from "./pricing";
import { isClock, SHOWROOM_LIMITS } from "./settings";

/**
 * 260 The dashboard's showroom forms, checked: a car, and the showroom's
 * settings (its place and hours, test drives, cars offered, and how rentals
 * are paid). Messages are English; the dashboard translates them
 * (`showroom.known`). Every amount is the showroom's, in its currency.
 */

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };
type Form = Record<string, string>;

const str = (form: Form, name: string) => (form[name] ?? "").trim();
const on = (form: Form, name: string) => form[name] === "on";
const MAX_CENTS = 1_000_000_000_00;
const PRICE = "Enter a price, like 150 or 150.50.";

function money(form: Form, name: string, currency: string, errors: Record<string, string>, required = false): number | null {
  const text = str(form, name);
  if (!text) {
    if (required) errors[name] = PRICE;
    return null;
  }
  const cents = parsePrice(text, currency);
  if (cents === null || cents < 0 || cents > MAX_CENTS) {
    errors[name] = PRICE;
    return null;
  }
  return cents;
}

function whole(form: Form, name: string, min: number, max: number, errors: Record<string, string>, message: string): number | null {
  const text = str(form, name).replace(/[\s,]/g, "");
  if (!text) return null;
  const n = Number(text);
  if (!Number.isInteger(n) || n < min || n > max) {
    errors[name] = message;
    return null;
  }
  return n;
}

function text(form: Form, name: string, max: number, errors: Record<string, string>): string | null {
  const value = str(form, name);
  if (value.length > max) errors[name] = `Keep it under ${max} characters.`;
  return value || null;
}

function oneOf<T extends string>(form: Form, name: string, options: readonly T[], errors: Record<string, string>, message: string): T {
  const value = str(form, name);
  if ((options as readonly string[]).includes(value)) return value as T;
  errors[name] = message;
  return options[0]!;
}

const lines = (value: string) =>
  value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export interface VehicleForm {
  value: Omit<ShowroomVehicleInput, "appId" | "photos" | "position" | "sample">;
}

/** A car: what it is, its price (for sale) or rates (for rent), its features and, used, its inspection. */
export function parseVehicleForm(form: Form, currency: string, now: Date): Parsed<VehicleForm["value"]> {
  const errors: Record<string, string> = {};
  const listing = oneOf(form, "listing", SHOWROOM_LISTINGS, errors, "Choose for sale or for rent.");
  const condition = oneOf(form, "condition", SHOWROOM_CONDITIONS, errors, "Choose new or used.");
  const make = text(form, "make", 60, errors);
  if (!make) errors.make = "Enter the make, like Toyota.";
  const model = text(form, "model", 80, errors);
  if (!model) errors.model = "Enter the model, like Land Cruiser.";
  const year = whole(form, "year", 1900, now.getUTCFullYear() + 1, errors, `Enter a year from 1900 to ${now.getUTCFullYear() + 1}.`);
  if (year === null && !errors.year) errors.year = `Enter a year from 1900 to ${now.getUTCFullYear() + 1}.`;
  const mileageKm = whole(form, "mileage", 0, 5_000_000, errors, "Enter the mileage in kilometres, like 42000.") ?? 0;
  const status = oneOf(form, "status", SHOWROOM_VEHICLE_STATUSES, errors, "Choose the car's status.");
  if (listing === "rent" && (status === "sold" || status === "reserved")) errors.status = "A car for rent is available or rented.";
  if (listing === "sale" && status === "rented") errors.status = "A car for sale is available, reserved or sold.";
  const priceCents = money(form, "price", currency, errors, listing === "sale");
  const dailyCents = money(form, "daily", currency, errors, listing === "rent");
  const weeklyCents = money(form, "weekly", currency, errors);
  if (listing === "rent" && dailyCents !== null && weeklyCents !== null && weeklyCents >= dailyCents * 7) errors.weekly = "A week's rate is less than seven days at the daily rate; leave it empty otherwise.";
  if (listing === "rent" && dailyCents === 0) errors.daily = "Enter the daily rate.";
  const features = lines(str(form, "features"));
  if (features.length > SHOWROOM_LIMITS.features) errors.features = `Up to ${SHOWROOM_LIMITS.features} features.`;
  if (features.some((f) => f.length > 80)) errors.features = "Keep each feature under 80 characters.";
  let inspection: ShowroomVehicle["inspection"] = null;
  if (condition === "used" && on(form, "inspected")) {
    const score = whole(form, "inspectionScore", 0, 100, errors, "Enter a score from 0 to 100.");
    if (score === null && !errors.inspectionScore) errors.inspectionScore = "Enter a score from 0 to 100.";
    const date = str(form, "inspectionDate");
    if (date && !isDate(date)) errors.inspectionDate = "Choose a day.";
    const parts: { name: string; score: number }[] = [];
    for (const line of lines(str(form, "inspectionParts"))) {
      const m = /^(.{1,60}?)\s*[:=]\s*(\d{1,3})$/.exec(line);
      if (!m || Number(m[2]) > 100) {
        errors.inspectionParts = "Write one part a line, as Part: score (0 to 100).";
        break;
      }
      parts.push({ name: m[1]!.trim(), score: Number(m[2]) });
    }
    if (parts.length > SHOWROOM_LIMITS.inspectionParts) errors.inspectionParts = `Up to ${SHOWROOM_LIMITS.inspectionParts} parts.`;
    inspection = { score: score ?? 0, date: date || null, notes: text(form, "inspectionNotes", 500, errors), parts };
  }
  const drive = str(form, "drive");
  if (drive && !(SHOWROOM_DRIVES as readonly string[]).includes(drive)) errors.drive = "Choose the drive.";
  const value: VehicleForm["value"] = {
    listing,
    condition,
    make: make ?? "",
    model: model ?? "",
    year: year ?? now.getUTCFullYear(),
    trim: text(form, "trim", 80, errors),
    body: oneOf(form, "body", SHOWROOM_BODIES, errors, "Choose the body."),
    fuel: oneOf(form, "fuel", SHOWROOM_FUELS, errors, "Choose the fuel."),
    transmission: oneOf(form, "transmission", SHOWROOM_TRANSMISSIONS, errors, "Choose the transmission."),
    drive: drive ? (drive as ShowroomVehicle["drive"]) : null,
    mileageKm,
    colour: text(form, "colour", 40, errors),
    engine: text(form, "engine", 60, errors),
    horsepower: whole(form, "horsepower", 1, 3000, errors, "Enter the horsepower, like 300."),
    seats: whole(form, "seats", 1, 60, errors, "Enter the seats, like 5."),
    doors: whole(form, "doors", 1, 8, errors, "Enter the doors, like 4."),
    reference: text(form, "reference", 30, errors),
    vin: text(form, "vin", 40, errors),
    priceCents: listing === "sale" ? priceCents : null,
    negotiable: listing === "sale" && on(form, "negotiable"),
    dailyCents: listing === "rent" ? dailyCents : null,
    weeklyCents: listing === "rent" ? weeklyCents : null,
    description: text(form, "description", 4000, errors),
    features,
    inspection,
    warrantyMonths: whole(form, "warranty", 0, 240, errors, "Enter the warranty in months, from 0 to 240."),
    status,
    featured: on(form, "featured"),
    active: on(form, "active"),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function vehicleFormValues(v: ShowroomVehicle | null, currency: string): Record<string, string> {
  if (!v) return { listing: "sale", condition: "used", status: "available", body: "sedan", fuel: "petrol", transmission: "automatic", active: "on" };
  return {
    listing: v.listing,
    condition: v.condition,
    make: v.make,
    model: v.model,
    year: String(v.year),
    trim: v.trim ?? "",
    body: v.body,
    fuel: v.fuel,
    transmission: v.transmission,
    drive: v.drive ?? "",
    mileage: String(v.mileageKm),
    colour: v.colour ?? "",
    engine: v.engine ?? "",
    horsepower: v.horsepower === null ? "" : String(v.horsepower),
    seats: v.seats === null ? "" : String(v.seats),
    doors: v.doors === null ? "" : String(v.doors),
    reference: v.reference ?? "",
    vin: v.vin ?? "",
    price: priceInput(v.priceCents, currency),
    negotiable: v.negotiable ? "on" : "",
    daily: priceInput(v.dailyCents, currency),
    weekly: priceInput(v.weeklyCents, currency),
    description: v.description ?? "",
    features: v.features.join("\n"),
    inspected: v.inspection ? "on" : "",
    inspectionScore: v.inspection ? String(v.inspection.score) : "",
    inspectionDate: v.inspection?.date ?? "",
    inspectionNotes: v.inspection?.notes ?? "",
    inspectionParts: v.inspection ? v.inspection.parts.map((p) => `${p.name}: ${p.score}`).join("\n") : "",
    warranty: v.warrantyMonths === null ? "" : String(v.warrantyMonths),
    status: v.status,
    featured: v.featured ? "on" : "",
    active: v.active ? "on" : "",
  };
}

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The showroom's settings; what isn't on the form (samplesAdded) is kept from `saved`. */
export function parseShowroomSettingsForm(form: Form, saved: ShowroomSettings): Parsed<ShowroomSettings> {
  const errors: Record<string, string> = {};
  const currency = (CATALOG_CURRENCIES as string[]).includes(str(form, "currency")) ? (str(form, "currency") as CatalogCurrency) : null;
  if (!currency) errors.currency = "Choose a currency.";
  const cur = currency ?? saved.currency;
  const timeZone = str(form, "timeZone");
  if (!isTimeZone(timeZone)) errors.timeZone = "Choose a time zone.";
  const opens = str(form, "opens");
  const closes = str(form, "closes");
  if (!isClock(opens)) errors.opens = "Enter a time like 09:00.";
  if (!isClock(closes)) errors.closes = "Enter a time like 21:00.";
  else if (isClock(opens) && closes <= opens) errors.closes = "The showroom closes after it opens.";
  const closedDays = WEEKDAYS.filter((d) => on(form, `closed_${d}`));
  if (closedDays.length === 7) errors.closedDays = "Keep at least one day open.";
  const email = str(form, "email");
  if (email && (!EMAIL.test(email) || email.length > 191)) errors.email = "That email doesn't look right.";
  const latText = str(form, "lat");
  const lngText = str(form, "lng");
  const lat = latText ? Number(latText) : null;
  const lng = lngText ? Number(lngText) : null;
  if ((lat === null) !== (lng === null) || (lat !== null && (!Number.isFinite(lat) || Math.abs(lat) > 90)) || (lng !== null && (!Number.isFinite(lng) || Math.abs(lng) > 180))) errors.lat = "Enter both, like 24.7136 and 46.6753, or neither.";

  const testMinutes = whole(form, "testMinutes", 15, 240, errors, "Enter from 15 to 240 minutes.") ?? saved.testDrives.minutes;
  const testDaysAhead = whole(form, "testDaysAhead", 1, 90, errors, "Enter from 1 to 90 days.") ?? saved.testDrives.daysAhead;

  const rentalsOn = on(form, "rentalsOn");
  const paymentMode = oneOf(form, "paymentMode", SHOWROOM_PAYMENT_MODES, errors, "Choose how rentals are paid.");
  const depositKind = oneOf(form, "depositKind", SHOWROOM_DEPOSIT_KINDS, errors, "Choose the deposit.");
  const depositPercent = whole(form, "depositPercent", 1, 99, errors, "Enter from 1 to 99 percent.") ?? saved.rentals.depositPercent;
  const depositCents = money(form, "depositAmount", cur, errors) ?? 0;
  if (paymentMode === "deposit" && depositKind === "fixed" && depositCents <= 0 && !errors.depositAmount) errors.depositAmount = "Enter the deposit.";
  if (paymentMode === "deposit" && depositKind === "percent" && !str(form, "depositPercent")) errors.depositPercent = "Enter from 1 to 99 percent.";
  const securityMode = oneOf(form, "securityMode", SHOWROOM_SECURITY_MODES, errors, "Choose how the security deposit is paid.");
  const securityCents = money(form, "securityAmount", cur, errors) ?? 0;
  if (securityMode !== "none" && securityCents <= 0 && !errors.securityAmount) errors.securityAmount = "Enter the security deposit.";
  const minDays = whole(form, "minDays", 1, 90, errors, "Enter from 1 to 90 days.") ?? saved.rentals.minDays;
  const maxDays = whole(form, "maxDays", 1, 365, errors, "Enter from 1 to 365 days.") ?? saved.rentals.maxDays;
  if (maxDays < minDays) errors.maxDays = "The longest rental is at least the shortest.";
  const deliveryOn = on(form, "deliveryOn");
  const deliveryCents = deliveryOn ? (money(form, "delivery", cur, errors) ?? 0) : null;

  const financeOn = on(form, "financeOn");
  const months = lines(str(form, "financeMonths").replace(/,/g, "\n")).map(Number);
  if (financeOn && (!months.length || months.length > 8 || months.some((m) => !Number.isInteger(m) || m < 3 || m > 120))) errors.financeMonths = "Enter up to 8 terms from 3 to 120 months, like 24, 36, 48.";
  const rate = str(form, "financeRate");
  const ratePercent = rate ? Number(rate) : 0;
  if (rate && (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 50)) errors.financeRate = "Enter a yearly rate from 0 to 50 percent.";

  const value: ShowroomSettings = {
    ...saved,
    currency: cur,
    name: text(form, "name", 120, errors),
    address: text(form, "address", 300, errors),
    city: text(form, "city", 80, errors),
    lat: errors.lat ? null : lat,
    lng: errors.lat ? null : lng,
    phone: text(form, "phone", 30, errors),
    whatsapp: text(form, "whatsapp", 30, errors),
    email: email || null,
    timeZone,
    opens,
    closes,
    closedDays: [...closedDays],
    inquiries: on(form, "inquiries"),
    testDrives: { on: on(form, "testDrivesOn"), minutes: testMinutes, daysAhead: testDaysAhead, note: text(form, "testNote", 300, errors) },
    sellYourCar: { on: on(form, "sellOn"), note: text(form, "sellNote", 300, errors) },
    rentals: {
      on: rentalsOn,
      paymentMode,
      depositKind,
      depositPercent,
      depositCents,
      securityMode,
      securityCents: securityMode === "none" ? 0 : securityCents,
      securityReturnDays: whole(form, "securityReturnDays", 0, 60, errors, "Enter from 0 to 60 days.") ?? saved.rentals.securityReturnDays,
      minDays,
      maxDays,
      daysAhead: whole(form, "daysAhead", 1, 730, errors, "Enter from 1 to 730 days.") ?? saved.rentals.daysAhead,
      insurancePerDayCents: money(form, "insurance", cur, errors) ?? 0,
      deliveryCents,
      cancelHours: whole(form, "cancelHours", 0, 720, errors, "Enter from 0 to 720 hours.") ?? saved.rentals.cancelHours,
      terms: text(form, "terms", 4000, errors),
    },
    finance: {
      on: financeOn,
      ratePercent: errors.financeRate ? saved.finance.ratePercent : ratePercent,
      downPercent: whole(form, "financeDown", 0, 90, errors, "Enter from 0 to 90 percent.") ?? saved.finance.downPercent,
      months: errors.financeMonths || !months.length ? saved.finance.months : months,
    },
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function showroomSettingsFormValues(s: ShowroomSettings): Record<string, string> {
  const flag = (b: boolean) => (b ? "on" : "");
  return {
    currency: s.currency,
    name: s.name ?? "",
    address: s.address ?? "",
    city: s.city ?? "",
    lat: s.lat === null ? "" : String(s.lat),
    lng: s.lng === null ? "" : String(s.lng),
    phone: s.phone ?? "",
    whatsapp: s.whatsapp ?? "",
    email: s.email ?? "",
    timeZone: s.timeZone,
    opens: s.opens,
    closes: s.closes,
    ...Object.fromEntries(WEEKDAYS.map((d) => [`closed_${d}`, flag(s.closedDays.includes(d))])),
    inquiries: flag(s.inquiries),
    testDrivesOn: flag(s.testDrives.on),
    testMinutes: String(s.testDrives.minutes),
    testDaysAhead: String(s.testDrives.daysAhead),
    testNote: s.testDrives.note ?? "",
    sellOn: flag(s.sellYourCar.on),
    sellNote: s.sellYourCar.note ?? "",
    rentalsOn: flag(s.rentals.on),
    paymentMode: s.rentals.paymentMode,
    depositKind: s.rentals.depositKind,
    depositPercent: String(s.rentals.depositPercent),
    depositAmount: s.rentals.depositCents ? priceInput(s.rentals.depositCents, s.currency) : "",
    securityMode: s.rentals.securityMode,
    securityAmount: s.rentals.securityCents ? priceInput(s.rentals.securityCents, s.currency) : "",
    securityReturnDays: String(s.rentals.securityReturnDays),
    minDays: String(s.rentals.minDays),
    maxDays: String(s.rentals.maxDays),
    daysAhead: String(s.rentals.daysAhead),
    insurance: s.rentals.insurancePerDayCents ? priceInput(s.rentals.insurancePerDayCents, s.currency) : "",
    deliveryOn: flag(s.rentals.deliveryCents !== null),
    delivery: s.rentals.deliveryCents === null ? "" : priceInput(s.rentals.deliveryCents, s.currency),
    cancelHours: String(s.rentals.cancelHours),
    terms: s.rentals.terms ?? "",
    financeOn: flag(s.finance.on),
    financeRate: String(s.finance.ratePercent),
    financeDown: String(s.finance.downPercent),
    financeMonths: s.finance.months.join(", "),
  };
}
