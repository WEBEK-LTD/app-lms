import type { DataStore } from "../data/store";
import type { PlanPayment } from "../data/types";
import { triggerFor } from "../payments/pending";
import { settlePlanRecord } from "../payments/settle";
import { DELIVER_WITHIN_DAYS, DELIVERY_TRY_MS, takeUpDelivery } from "./delivery";
import { deliverRenewal, type SubscriptionDeps } from "./subscriptions";

/**
 * 291.12 Payments taken whose delivery stopped half way (delivery.ts),
 * finished by the frequent job when nothing else did: the client doesn't
 * come back to the page, and a gateway doesn't send its webhook again once
 * it was answered. A renewal is given as its webhook gives it, anything
 * else through the same settle function as the client's return, so its
 * emails follow, once. One that can't be given yet is tried again, less and
 * less often, for 14 days; our team is told of it meanwhile (lib/watch).
 */

const DAY_MS = 86_400_000;

/** Read in one run, to find the ones whose next try is due (there are rarely any at all). */
const LOOK_AT = 200;

export interface UndeliveredDeps {
  store: DataStore;
  now: Date;
  /** Payments tried in one run, at most. */
  limit?: number;
  /** Takes up no other one after this long. */
  budgetMs?: number;
  clock?: () => Date;
  /** Gives a paid renewal and tells its client (subscription-env.ts renewalDelivery). */
  renewal: Pick<SubscriptionDeps, "deliver" | "renewed">;
  /** How any other payment is settled (tests: a stand-in). */
  settle?: typeof settlePlanRecord;
}

/** Tried, and of those: given now, and still not given. The others were taken up by another trigger meanwhile. */
export interface UndeliveredReport {
  tried: number;
  delivered: number;
  failed: number;
}

/** Whether a payment's next try is due: five minutes after the last one, then a tenth of the time since it was paid (a day after it, every two hours and a half). */
export function deliveryDue(payment: Pick<PlanPayment, "paidAt" | "undeliveredSince">, now: Date): boolean {
  if (!payment.undeliveredSince || !payment.paidAt) return false;
  return now.getTime() - payment.undeliveredSince.getTime() > Math.max(DELIVERY_TRY_MS, (now.getTime() - payment.paidAt.getTime()) / 10);
}

type Tried = "delivered" | "taken" | "failed";

/** One run: what was paid and not given yet, as many as the limit and the budget allow. Never throws for one payment. */
export async function finishUndelivered(deps: UndeliveredDeps): Promise<UndeliveredReport> {
  const { store, now } = deps;
  const clock = deps.clock ?? (() => new Date());
  const started = clock().getTime();
  const report: UndeliveredReport = { tried: 0, delivered: 0, failed: 0 };
  const left = await store.listUndeliveredPlanPayments({ paidAfter: new Date(now.getTime() - DELIVER_WITHIN_DAYS * DAY_MS), startedBefore: new Date(now.getTime() - DELIVERY_TRY_MS), limit: LOOK_AT });
  for (const payment of left.filter((p) => deliveryDue(p, now)).slice(0, deps.limit ?? 10)) {
    if (report.tried > 0 && deps.budgetMs !== undefined && clock().getTime() - started >= deps.budgetMs) break;
    report.tried++;
    let tried: Tried = "failed";
    try {
      tried = payment.renewalOf ? await finishRenewal(deps, payment, payment.renewalOf) : await finishPayment(deps, payment);
    } catch (error) {
      console.error("[billing] undelivered payment", payment.id, error instanceof Error ? error.message : String(error));
    }
    if (tried === "delivered") report.delivered++;
    if (tried !== "failed") continue;
    report.failed++;
    // One nobody could even take up (its client gone, the gateway's keys unreadable) waits for its next try like the others.
    await takeUpDelivery(store, payment, now).catch(() => false);
  }
  return report;
}

/** A renewal: given, its subscription renewing again and the client told. Its subscription's row gone, it was paid all the same. */
async function finishRenewal(deps: UndeliveredDeps, payment: PlanPayment, subscriptionId: string): Promise<Tried> {
  const { store, now, renewal } = deps;
  const subscription = await store.getYallappSubscription(subscriptionId);
  if (!(await takeUpDelivery(store, payment, now))) return "taken";
  if (subscription) {
    await deliverRenewal({ store, now, ...renewal }, subscription, payment);
    return "delivered";
  }
  const outcome = await renewal.deliver(payment);
  await store.finishPlanDelivery(payment.id);
  await renewal.renewed?.(payment, outcome).catch((error: unknown) => console.error("[billing] renewal notice failed", payment.id, error instanceof Error ? error.message : String(error)));
  return "delivered";
}

/** A payment made on the gateway's page: settled again, as if the client came back. */
async function finishPayment(deps: UndeliveredDeps, payment: PlanPayment): Promise<Tried> {
  const settled = await (deps.settle ?? settlePlanRecord)(deps.store, payment, triggerFor({ kind: "plan", record: payment }));
  return settled.status === "paid" ? "delivered" : settled.status === "already_paid" ? "taken" : "failed";
}
