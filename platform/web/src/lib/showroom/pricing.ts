import { localToUtc, utcToLocal } from "../bookings/time";
import type { ShowroomRental, ShowroomRentalPrice, ShowroomSettings, ShowroomVehicle } from "../data/types";
import { addDays, daysBetween, isDate } from "../travel/pricing";
import { daysOverlap } from "./holds";
import { isClock, securityAsked } from "./settings";

/**
 * 260 A rental's price and its money: the days, whole weeks at the weekly
 * price, insurance and delivery, then what is paid in the app now (all of
 * it, or the deposit: a percent of the total rounded to the currency's
 * smallest unit, or a fixed amount never more than the total), what is left
 * for the pick-up, and the refundable security deposit (paid now, taken at
 * the showroom, or none). Every amount is in minor units.
 */

export { addDays, daysBetween, isDate };

/** The rent for `days` days: whole weeks at the weekly price where it is cheaper than seven days, the days left at the daily price. */
export function rentFor(vehicle: Pick<ShowroomVehicle, "dailyCents" | "weeklyCents">, days: number): { weeks: number; rentCents: number } {
  const daily = vehicle.dailyCents ?? 0;
  const weekly = vehicle.weeklyCents;
  if (weekly !== null && weekly > 0 && weekly < daily * 7 && days >= 7) {
    const weeks = Math.floor(days / 7);
    return { weeks, rentCents: weeks * weekly + (days - weeks * 7) * daily };
  }
  return { weeks: 0, rentCents: days * daily };
}

/** The deposit paid in the app for a rental of `totalCents`: a percent (rounded half up to the smallest unit) or a fixed amount, at most the total and at least one unit. */
export function depositFor(rentals: Pick<ShowroomSettings["rentals"], "depositKind" | "depositPercent" | "depositCents">, totalCents: number): number {
  if (totalCents <= 0) return 0;
  const raw = rentals.depositKind === "fixed" ? rentals.depositCents : Math.round((totalCents * rentals.depositPercent) / 100);
  return Math.min(totalCents, Math.max(1, raw));
}

/** The price of a rental of `days` days, with insurance and delivery when asked, and what is paid when. */
export function rentalPrice(
  settings: Pick<ShowroomSettings, "rentals">,
  vehicle: Pick<ShowroomVehicle, "dailyCents" | "weeklyCents">,
  ask: { days: number; insurance: boolean; delivery: boolean },
): ShowroomRentalPrice {
  const r = settings.rentals;
  const { weeks, rentCents } = rentFor(vehicle, ask.days);
  const insuranceCents = ask.insurance && r.insurancePerDayCents > 0 ? r.insurancePerDayCents * ask.days : 0;
  const deliveryCents = ask.delivery && r.deliveryCents !== null ? r.deliveryCents : 0;
  const totalCents = rentCents + insuranceCents + deliveryCents;
  const payNowCents = r.paymentMode === "deposit" ? depositFor(r, totalCents) : totalCents;
  const securityMode = securityAsked(r) ? r.securityMode : "none";
  const securityCents = securityMode === "none" ? 0 : r.securityCents;
  return {
    days: ask.days,
    dailyCents: vehicle.dailyCents ?? 0,
    weeks,
    rentCents,
    insuranceCents,
    deliveryCents,
    totalCents,
    paymentMode: r.paymentMode,
    payNowCents,
    atPickupCents: totalCents - payNowCents,
    securityMode,
    securityCents,
    dueNowCents: payNowCents + (securityMode === "online" ? securityCents : 0),
  };
}

/** A refusal the API answers with. */
export interface Refusal {
  status: number;
  code: string;
  message: string;
}

export const isRefusal = (value: unknown): value is Refusal => Boolean(value && typeof value === "object" && "code" in value && "status" in value && "message" in value);

/** What a rental asks: its days and pick-up time, checked against the showroom's rules and hours. */
export interface RentalAsk {
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  days: number;
  insurance: boolean;
  delivery: string | null;
}

/** Reads and checks `pickup_date`, `return_date`, `pickup_time`, `insurance` and `delivery_address` against the rules and the open days. */
export function readRentalAsk(body: unknown, settings: ShowroomSettings, now: Date): RentalAsk | Refusal {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const bad = (message: string): Refusal => ({ status: 400, code: "invalid_request", message });
  const r = settings.rentals;
  if (!isDate(b.pickup_date) || !isDate(b.return_date)) return bad("Choose the pick-up and return days.");
  const pickupTime = b.pickup_time === undefined || b.pickup_time === null ? settings.opens : b.pickup_time;
  if (!isClock(pickupTime)) return bad("Choose a pick-up time like 10:00.");
  const days = daysBetween(b.pickup_date, b.return_date);
  if (days < 1) return bad("The return day comes after the pick-up day.");
  const local = utcToLocal(now, settings.timeZone);
  if (b.pickup_date < local.date || (b.pickup_date === local.date && pickupTime <= local.time)) return bad("Choose a pick-up time that hasn't passed.");
  if (b.pickup_date > addDays(local.date, r.daysAhead)) return { status: 409, code: "too_far", message: `Rentals can start up to ${r.daysAhead} days ahead.` };
  if (days < r.minDays) return { status: 409, code: "too_short", message: `Rent it for at least ${r.minDays} days.` };
  if (days > r.maxDays) return { status: 409, code: "too_long", message: `Rent it for at most ${r.maxDays} days.` };
  if (pickupTime < settings.opens || pickupTime >= settings.closes) return { status: 409, code: "closed", message: `Pick it up between ${settings.opens} and ${settings.closes}.` };
  if (closedOn(settings, b.pickup_date) || closedOn(settings, b.return_date)) return { status: 409, code: "closed", message: "The showroom is closed that day. Please choose another day." };
  const insurance = b.insurance === true;
  if (insurance && r.insurancePerDayCents <= 0) return { status: 409, code: "not_offered", message: "Insurance isn't offered with this rental." };
  let delivery: string | null = null;
  if (b.delivery_address !== undefined && b.delivery_address !== null && b.delivery_address !== "") {
    if (r.deliveryCents === null) return { status: 409, code: "not_offered", message: "The showroom doesn't bring cars. Please pick it up at the showroom." };
    if (typeof b.delivery_address !== "string" || b.delivery_address.trim().length < 5 || b.delivery_address.length > 300) return bad("Write the address to bring the car to (5 to 300 characters).");
    delivery = b.delivery_address.trim();
  }
  return { pickupDate: b.pickup_date, returnDate: b.return_date, pickupTime, days, insurance, delivery };
}

/** Whether the showroom is closed on a day (its weekday). */
export function closedOn(settings: Pick<ShowroomSettings, "closedDays">, date: string): boolean {
  return settings.closedDays.includes(new Date(`${date}T00:00:00Z`).getUTCDay());
}

/** Refuses a rental when one of the others holds the car on any of its days. */
export function freeCheck(ask: Pick<ShowroomRental, "pickupDate" | "returnDate">) {
  return (others: readonly Pick<ShowroomRental, "pickupDate" | "returnDate">[]): string | null => (others.some((o) => daysOverlap(o.pickupDate, o.returnDate, ask.pickupDate, ask.returnDate)) ? "not_available" : null);
}

/** The car's taken days in `[from, to)` as ranges (the return day is free again), for the app's calendar. */
export function busyRanges(rentals: readonly Pick<ShowroomRental, "pickupDate" | "returnDate">[], from: string, to: string): { from: string; to: string }[] {
  const ranges = rentals
    .filter((r) => daysOverlap(r.pickupDate, r.returnDate, from, to))
    .map((r) => ({ from: r.pickupDate < from ? from : r.pickupDate, to: r.returnDate > to ? to : r.returnDate }))
    .sort((a, b) => a.from.localeCompare(b.from));
  const merged: { from: string; to: string }[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.from <= last.to) last.to = range.to > last.to ? range.to : last.to;
    else merged.push({ ...range });
  }
  return merged;
}

/** Whether the customer may still cancel in the app: before the pick-up, and at least `cancelHours` before it. */
export function canCancelRental(rental: Pick<ShowroomRental, "status" | "pickupDate" | "pickupTime">, settings: Pick<ShowroomSettings, "rentals" | "timeZone">, now: Date): boolean {
  if (rental.status !== "awaiting_payment" && rental.status !== "confirmed") return false;
  if (rental.status === "awaiting_payment") return true;
  const pickup = localToUtc(rental.pickupDate, rental.pickupTime, settings.timeZone).getTime();
  return now.getTime() <= pickup - settings.rentals.cancelHours * 3_600_000;
}

/** What is still owed to the showroom at pick-up: the rest of the total, and the security deposit when it is taken there. */
export function owedAtPickup(rental: Pick<ShowroomRental, "price" | "paidCents">): number {
  const security = rental.price.securityMode === "online" ? rental.price.securityCents : 0;
  const rentalPaid = Math.max(0, rental.paidCents - security);
  return Math.max(0, rental.price.totalCents - rentalPaid) + (rental.price.securityMode === "showroom" ? rental.price.securityCents : 0);
}

/** A monthly instalment estimate (not a finance offer): the price less the down payment over `months` at the yearly rate. */
export function monthlyEstimate(priceCents: number, downPercent: number, ratePercent: number, months: number): number {
  const principal = priceCents - Math.round((priceCents * downPercent) / 100);
  if (principal <= 0 || months <= 0) return 0;
  const monthly = ratePercent / 100 / 12;
  if (monthly === 0) return Math.round(principal / months);
  return Math.round((principal * monthly) / (1 - (1 + monthly) ** -months));
}
