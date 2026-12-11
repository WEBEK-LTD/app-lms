import { utcToLocal } from "../bookings/time";
import { formatCents } from "../catalog/money";
import { PAY_LINK_MINUTES, payLinkExpired } from "../catalog/settings";
import { hmacSha256, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, CatalogOrder, HostedUser, ShowroomRental, ShowroomRentalPatch, ShowroomSettings, ShowroomVehicle } from "../data/types";
import { payUrlFor } from "../delivery/payment";
import { bookedVehicle, bookedVehicleJson } from "./catalog";
import { rentalHolding } from "./holds";
import { canCancelRental, freeCheck, owedAtPickup, type RentalAsk } from "./pricing";
import { HOLD_MINUTES, securityAsked } from "./settings";
import type { ShowroomRentalPrice } from "../data/types";

/**
 * 260 Rentals: made in the car's lock (one car, one rental a day), paid in
 * the app like a shop's order (an order with one line for what is due now,
 * its productId the rental's ID, on the showroom's own payment page into
 * its own account), confirmed once paid, then picked up, returned, and the
 * security deposit given back. A rental waiting for payment holds its car
 * for HOLD_MINUTES; unpaid after that it is let go.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newRentalReference(random: (n: number) => number): string {
  let out = "R-";
  for (let i = 0; i < 6; i++) out += ALPHABET[random(ALPHABET.length)];
  return out;
}

const at = (now: Date) => now.toISOString();
const money = (cents: number, currency: string) => formatCents(cents, currency, "en");

/** A new rental waiting for the app's payment, its car held for HOLD_MINUTES. */
export function newRental(input: {
  settings: ShowroomSettings;
  vehicle: ShowroomVehicle;
  user: HostedUser;
  ask: RentalAsk;
  price: ShowroomRentalPrice;
  contact: { name: string; phone: string | null; email: string | null };
  note: string | null;
  reference: string;
  lang: string | null;
  now: Date;
}): Omit<ShowroomRental, "id"> {
  const { settings, vehicle, ask, price, now } = input;
  return {
    appId: vehicle.appId,
    vehicleId: vehicle.id,
    userId: input.user.id,
    reference: input.reference,
    status: "awaiting_payment",
    pickupDate: ask.pickupDate,
    returnDate: ask.returnDate,
    pickupTime: ask.pickupTime,
    delivery: ask.delivery ? { address: ask.delivery } : null,
    insurance: ask.insurance,
    contact: input.contact,
    note: input.note,
    vehicle: bookedVehicle(vehicle),
    currency: settings.currency,
    price,
    paidCents: 0,
    refundCents: 0,
    paymentStatus: "unpaid",
    securityStatus: price.securityMode === "none" ? "none" : "due",
    orderId: null,
    holdUntil: new Date(now.getTime() + HOLD_MINUTES * 60_000),
    cancellation: null,
    changes: [{ at: at(now), what: "Booked in the app" }],
    lang: input.lang,
    sample: false,
    createdAt: now,
    updatedAt: now,
  };
}

/** What the app still asks for now: the part due in the app less what was paid. */
export function dueNow(rental: Pick<ShowroomRental, "status" | "price" | "paidCents">): number {
  if (rental.status !== "awaiting_payment") return 0;
  return Math.max(0, rental.price.dueNowCents - rental.paidCents);
}

/** An unpaid rental whose hold ended is let go (its car is free again); returns it as it is now. */
export async function refreshRental(store: DataStore, rental: ShowroomRental, now: Date): Promise<ShowroomRental> {
  if (rental.status !== "awaiting_payment" || rentalHolding(rental, now) || rental.paidCents > 0) return rental;
  const r = await store.updateShowroomRental(
    rental.appId,
    rental.id,
    { status: "cancelled", holdUntil: null, securityStatus: rental.securityStatus === "due" ? "none" : rental.securityStatus, cancellation: { at: at(now), by: "unpaid", reason: null }, changes: [...rental.changes, { at: at(now), what: "Not paid in time" }] },
    { statuses: ["awaiting_payment"] },
    now,
  );
  return r.ok ? r.rental : ((await store.getShowroomRental(rental.appId, rental.id)) ?? rental);
}

/** The rental as the app reads it. */
export function rentalJson(rental: ShowroomRental, settings: ShowroomSettings, assetUrl: (id: string) => string, now: Date) {
  const p = rental.price;
  return {
    id: rental.id,
    reference: rental.reference,
    status: rental.status,
    vehicle: bookedVehicleJson(rental.vehicleId, rental.vehicle, assetUrl),
    pickup_date: rental.pickupDate,
    return_date: rental.returnDate,
    pickup_time: rental.pickupTime,
    delivery_address: rental.delivery?.address ?? null,
    insurance: rental.insurance,
    contact: rental.contact,
    note: rental.note,
    currency: rental.currency,
    price: priceJson(p, settings.rentals.securityReturnDays),
    paid_cents: rental.paidCents,
    refund_cents: rental.refundCents,
    due_now_cents: dueNow(rental),
    owed_at_pickup_cents: rental.status === "awaiting_payment" || rental.status === "confirmed" ? owedAtPickup(rental) : 0,
    payment_status: rental.paymentStatus,
    security_status: rental.securityStatus,
    hold_until: rental.status === "awaiting_payment" && rental.holdUntil ? rental.holdUntil.toISOString() : null,
    can_pay: dueNow(rental) > 0 && rentalHolding(rental, now),
    can_cancel: canCancelRental(rental, settings, now),
    cancellation: rental.cancellation,
    created_at: rental.createdAt.toISOString(),
  };
}

export function priceJson(p: ShowroomRentalPrice, securityReturnDays: number) {
  return {
    days: p.days,
    daily_cents: p.dailyCents,
    weeks: p.weeks,
    rent_cents: p.rentCents,
    insurance_cents: p.insuranceCents,
    delivery_cents: p.deliveryCents,
    total_cents: p.totalCents,
    payment_mode: p.paymentMode,
    pay_now_cents: p.payNowCents,
    at_pickup_cents: p.atPickupCents,
    security: p.securityMode === "none" ? null : { mode: p.securityMode, cents: p.securityCents, return_days: securityReturnDays },
    due_now_cents: p.dueNowCents,
  };
}

// Paying in the app

function payToken(secret: string, appId: string, rentalId: number, createdAt: Date, cents: number): string {
  return hmacSha256(hmacSha256(secret, `showroom-pay:${appId}`), `${rentalId}.${createdAt.getTime()}.${cents}`);
}

/**
 * The link to pay what is due now. An open order for that amount (not paid,
 * its link not expired) is reused; the hold is given the payment page's
 * time, up to HOLD_MINUTES + PAY_LINK_MINUTES after booking.
 */
export async function showroomPayLink(store: DataStore, app: App, rental: ShowroomRental, platformUrl: string, now: Date, secret: string): Promise<{ url: string; expiresAt: Date; order: CatalogOrder }> {
  const cents = dueNow(rental);
  const open = rental.orderId ? await store.getCatalogOrder(app.id, rental.orderId) : null;
  let order: CatalogOrder;
  if (open && open.status === "pending" && !open.manualPayment && !payLinkExpired(open, now) && open.totalCents === cents && open.lines[0]?.productId === rental.id) {
    order = open;
  } else {
    const name = `${rental.vehicle.make} ${rental.vehicle.model}: ${rental.reference}`;
    order = await store.createCatalogOrder({
      lang: rental.lang,
      appId: app.id,
      tokenHash: sha256Hex(payToken(secret, app.id, rental.id, now, cents)),
      userId: rental.userId,
      status: "pending",
      lines: [{ productId: rental.id, name: name.slice(0, 200), quantity: 1, unitCents: cents, imageAssetId: rental.vehicle.photo, digital: true }],
      subtotalCents: cents,
      shippingCents: 0,
      totalCents: cents,
      currency: rental.currency,
      customer: null,
      paymentId: null,
      createdAt: now,
      paidAt: null,
      updatedAt: now,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
    });
  }
  const cap = rental.createdAt.getTime() + (HOLD_MINUTES + PAY_LINK_MINUTES) * 60_000;
  const holdUntil = new Date(Math.max(rental.holdUntil?.getTime() ?? 0, Math.min(cap, now.getTime() + PAY_LINK_MINUTES * 60_000)));
  if (order.id !== rental.orderId || holdUntil.getTime() !== rental.holdUntil?.getTime()) {
    await store.updateShowroomRental(app.id, rental.id, { orderId: order.id, holdUntil }, { statuses: ["awaiting_payment"] }, now);
  }
  const token = payToken(secret, app.id, rental.id, order.createdAt, order.totalCents);
  return { url: payUrlFor(platformUrl, token), expiresAt: new Date(order.createdAt.getTime() + PAY_LINK_MINUTES * 60_000), order };
}

/** The payment state once `paid` of the rental is paid (the security deposit paid online counted apart). */
function paymentStateOf(rental: Pick<ShowroomRental, "price">, paid: number): Pick<ShowroomRental, "paymentStatus"> {
  const security = rental.price.securityMode === "online" ? rental.price.securityCents : 0;
  return { paymentStatus: paid - security >= rental.price.totalCents ? "paid" : paid > 0 ? "deposit_paid" : "unpaid" };
}

/**
 * A paid order of a showroom: its rental is paid (what the order paid is
 * added) and, once what is due now is paid, confirmed. A rental cancelled
 * meanwhile, or whose car was taken after its hold ended, keeps the payment
 * as a refund the showroom makes. Returns the rental when it changed.
 */
export async function payShowroomRental(store: DataStore, app: App, order: CatalogOrder, now: Date): Promise<ShowroomRental | null> {
  if (app.connector?.kind !== "showroom") return null;
  const id = order.lines[0]?.productId;
  const rental = id ? await store.getShowroomRental(app.id, id) : null;
  await store.updateCatalogOrder(app.id, order.id, { status: "completed", updatedAt: now });
  if (!rental) return null;
  const paid = rental.paidCents + order.totalCents;
  const changes = [...rental.changes, { at: at(now), what: `Paid ${money(order.totalCents, order.currency)} online` }];
  if (rental.status !== "awaiting_payment") {
    const refund = rental.status === "cancelled" ? { refundCents: rental.refundCents + order.totalCents, paymentStatus: "refund_due" as const } : {};
    const r = await store.updateShowroomRental(app.id, rental.id, { paidCents: paid, ...(refund.paymentStatus ? refund : paymentStateOf(rental, paid)), changes }, { statuses: [rental.status] }, now);
    return r.ok ? r.rental : null;
  }
  // Less than is due (its price changed while the link was open): still waiting for the rest, its hold kept.
  if (paid < rental.price.dueNowCents) {
    const r = await store.updateShowroomRental(app.id, rental.id, { paidCents: paid, ...paymentStateOf(rental, paid), changes }, { statuses: ["awaiting_payment"] }, now);
    return r.ok ? r.rental : null;
  }
  const confirmed: ShowroomRentalPatch = {
    paidCents: paid,
    status: "confirmed",
    holdUntil: null,
    ...paymentStateOf(rental, paid),
    securityStatus: rental.price.securityMode === "online" ? "held" : rental.securityStatus,
    changes,
  };
  // Paid after its hold ended: confirmed only when the car is still free those days.
  const check = rentalHolding(rental, now) ? undefined : (others: ShowroomRental[]) => freeCheck(rental)(others);
  const r = await store.updateShowroomRental(app.id, rental.id, confirmed, { statuses: ["awaiting_payment"], ...(check ? { check } : {}) }, now);
  if (r.ok) return r.rental;
  if (r.reason === "not_available") {
    const released = await store.updateShowroomRental(
      app.id,
      rental.id,
      { status: "cancelled", holdUntil: null, paidCents: paid, refundCents: paid, paymentStatus: "refund_due", securityStatus: "none", cancellation: { at: at(now), by: "unpaid", reason: "Paid after the hold ended; the car was taken." }, changes },
      { statuses: ["awaiting_payment"] },
      now,
    );
    return released.ok ? released.rental : null;
  }
  return null;
}

// The showroom's own steps (Dashboard › Rentals)

export type RentalStep = "mark_paid" | "picked_up" | "returned" | "security_returned" | "refunded" | "cancel";

/** Which steps the showroom can take on a rental now. */
export function rentalSteps(rental: ShowroomRental): RentalStep[] {
  const steps: RentalStep[] = [];
  if (rental.status === "awaiting_payment") steps.push("mark_paid", "cancel");
  if (rental.status === "confirmed") steps.push("picked_up", "cancel");
  if (rental.status === "picked_up") steps.push("returned");
  // A cancelled rental's security deposit goes back with its refund.
  if (rental.securityStatus === "return_due" && rental.status !== "cancelled") steps.push("security_returned");
  if (rental.paymentStatus === "refund_due") steps.push("refunded");
  return steps;
}

/** The patch and the statuses it needs, for a step; null when the step isn't one the rental can take. */
export function rentalStepPatch(rental: ShowroomRental, step: RentalStep, now: Date, reason: string | null = null): { patch: ShowroomRentalPatch; statuses: ShowroomRental["status"][]; check: boolean } | null {
  if (!rentalSteps(rental).includes(step)) return null;
  const log = (what: string) => [...rental.changes, { at: at(now), what }];
  const p = rental.price;
  const total = p.totalCents + (p.securityMode === "none" ? 0 : p.securityCents);
  switch (step) {
    // Paid another way (at the showroom, by transfer): confirmed, and what was due now counted as paid; checked when its hold ended.
    case "mark_paid": {
      const paid = Math.max(rental.paidCents, p.dueNowCents);
      return {
        patch: { status: "confirmed", holdUntil: null, paidCents: paid, ...paymentStateOf(rental, paid), securityStatus: p.securityMode === "online" ? "held" : rental.securityStatus, changes: log("Marked as paid by the showroom") },
        statuses: ["awaiting_payment"],
        check: true,
      };
    }
    // The car goes out: the rest of the total is paid at the showroom, and the security deposit taken there.
    case "picked_up":
      return {
        patch: { status: "picked_up", paidCents: Math.max(rental.paidCents, total), paymentStatus: "paid", securityStatus: p.securityMode === "none" ? "none" : "held", changes: log("Picked up; the rest paid at the showroom") },
        statuses: ["confirmed"],
        check: false,
      };
    // Back: the security deposit is owed back.
    case "returned":
      return { patch: { status: "returned", securityStatus: rental.securityStatus === "held" ? "return_due" : rental.securityStatus, changes: log("Returned") }, statuses: ["picked_up"], check: false };
    case "security_returned":
      return { patch: { securityStatus: "returned", changes: log("Security deposit given back") }, statuses: [rental.status], check: false };
    case "refunded":
      return { patch: { paymentStatus: "refunded", securityStatus: rental.securityStatus === "return_due" && rental.status === "cancelled" ? "returned" : rental.securityStatus, changes: log(`Refunded ${money(rental.refundCents, rental.currency)}`) }, statuses: [rental.status], check: false };
    case "cancel":
      return { patch: cancelPatch(rental, "showroom", reason, now), statuses: ["awaiting_payment", "confirmed"], check: false };
  }
}

/** Cancelling: everything paid (the security deposit too) is owed back. */
export function cancelPatch(rental: ShowroomRental, by: "customer" | "showroom", reason: string | null, now: Date): ShowroomRentalPatch {
  const paid = rental.paidCents;
  return {
    status: "cancelled",
    holdUntil: null,
    refundCents: paid,
    paymentStatus: paid > 0 ? "refund_due" : "unpaid",
    securityStatus: rental.securityStatus === "held" && rental.price.securityMode === "online" ? "return_due" : "none",
    cancellation: { at: at(now), by, reason },
    changes: [...rental.changes, { at: at(now), what: by === "customer" ? "Cancelled in the app" : "Cancelled by the showroom" }],
  };
}

/** The pick-up, as the showroom's clock reads it ("2026-12-17 10:00"). */
export function pickupLabel(rental: Pick<ShowroomRental, "pickupDate" | "pickupTime">): string {
  return `${rental.pickupDate} ${rental.pickupTime}`;
}

/** The rentals going out and coming back today, for the dashboard's day. */
export function todayOf(now: Date, zone: string): string {
  return utcToLocal(now, zone).date;
}

/** Whether a security deposit is asked by these settings (for the dashboard's summary). */
export { securityAsked };
