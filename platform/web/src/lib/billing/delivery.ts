import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { PlanPayment } from "../data/types";

/**
 * 291.12 A plan payment is paid, then what it paid for is given, and the
 * server can stop between the two. Marking it paid also marks it undelivered
 * (`undeliveredSince`), in the same write; the trigger that gives everything
 * it paid for clears that. One left behind is taken up by the next trigger
 * (the client's return, a webhook) or the frequent job (undelivered.ts).
 *
 * What it pays for is added once, however often that's tried and whatever
 * was paid since: the payment is marked as given (`givenAt`) in the same step
 * that adds its time to the license, the add-on, the storage packs or Yalla
 * LMS (the store's giveLicenseTime, giveAddonTime, giveStoragePacks and
 * giveYallaTime). What isn't money's worth (a note, an email's facts, a stop
 * at the gateway) is done again when it's tried again.
 */

/**
 * What a payment recorded as paid starts with (a coupon for the whole price,
 * a bank transfer, an agency's balance): nobody calls back with its token,
 * and it's undelivered until giveRecordedPayment (plan-payment.ts) gave it.
 */
export function recordedPayment(
  clientId: string,
  appId: string | null,
  now: Date,
): Pick<PlanPayment, "id" | "clientId" | "appId" | "tokenHash" | "paymentId" | "createdAt" | "paidAt" | "undeliveredSince"> & { status: "paid" } {
  return { id: newId(), clientId, appId, status: "paid", tokenHash: sha256Hex(randomToken(24)), paymentId: null, createdAt: now, paidAt: now, undeliveredSince: now };
}

/** How long a delivery may take before another trigger takes it up: a server function runs a minute at most, so one older than this stopped. */
export const DELIVERY_TRY_MS = 5 * 60_000;

/** How long after it was paid a payment is still tried on its own (undelivered.ts; a Studio Market template: lib/payments/pending.ts). Later, our team decides with the client (lib/watch/payments.ts tells it of a plan payment). */
export const DELIVER_WITHIN_DAYS = 14;

/** Takes up the delivery of a paid payment that was started and never finished; false when it's done, or another trigger is at it. */
export async function takeUpDelivery(store: DataStore, payment: Pick<PlanPayment, "id" | "undeliveredSince">, now: Date): Promise<boolean> {
  return Boolean(payment.undeliveredSince) && store.claimPlanDelivery(payment.id, now, new Date(now.getTime() - DELIVERY_TRY_MS));
}
