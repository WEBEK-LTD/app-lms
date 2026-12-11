import type { ShowroomRental, ShowroomTestDrive } from "../data/types";

/**
 * 260 Which rentals hold a car now: confirmed and picked-up ones, and ones
 * waiting for the app's payment until their hold ends. Both stores use it,
 * so the memory store and MariaDB agree on what is free.
 */
export function rentalHolding(rental: Pick<ShowroomRental, "status" | "holdUntil">, now: Date): boolean {
  if (rental.status === "confirmed" || rental.status === "picked_up") return true;
  return rental.status === "awaiting_payment" && rental.holdUntil !== null && rental.holdUntil.getTime() > now.getTime();
}

/** Whether `[aFrom, aTo)` and `[bFrom, bTo)` (YYYY-MM-DD) share a day: a car returned on a day may go out again that day. */
export const daysOverlap = (aFrom: string, aTo: string, bFrom: string, bTo: string): boolean => aFrom < bTo && bFrom < aTo;

/** Whether the rental holds the car on a day of `[from, to)` now. */
export function rentalHoldsOn(rental: ShowroomRental, vehicleId: number, from: string, to: string, now: Date): boolean {
  return rental.vehicleId === vehicleId && rentalHolding(rental, now) && daysOverlap(rental.pickupDate, rental.returnDate, from, to);
}

/** Test drives that keep the car busy at their time. */
export const testDriveHolding = (drive: Pick<ShowroomTestDrive, "status">): boolean => drive.status === "requested" || drive.status === "confirmed";

/** Whether two test drives' times meet. */
export function testDrivesMeet(a: Pick<ShowroomTestDrive, "startsAt" | "minutes">, b: Pick<ShowroomTestDrive, "startsAt" | "minutes">): boolean {
  const aStart = a.startsAt.getTime();
  const bStart = b.startsAt.getTime();
  return aStart < bStart + b.minutes * 60_000 && bStart < aStart + a.minutes * 60_000;
}

/** The UTC day around a test drive's start, which the stores read the car's other test drives in (a day either side covers any time zone). */
export function testDriveWindow(startsAt: Date): { from: Date; to: Date } {
  return { from: new Date(startsAt.getTime() - 36 * 3_600_000), to: new Date(startsAt.getTime() + 36 * 3_600_000) };
}
