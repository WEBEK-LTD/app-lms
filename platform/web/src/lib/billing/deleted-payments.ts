import type { DataStore } from "../data/store";
import type { CatalogOrder, PlanPayment } from "../data/types";
import { paidMilestones } from "../milestones/record";

/**
 * 291.11 Our team deletes payments from Admin › Payments and Admin ›
 * Invoices (an invoice is its paid payment): the ones ticked, or all. A
 * deleted one leaves every list, the client's Plan page, the overview's
 * money, the website's activity card, its coupon's uses and Admin ›
 * Product's "paid" steps. The app keeps its plan.
 *
 * Its row stays, marked (PlanPayment.deletedAt), so it can be brought back
 * and no money goes wrong meanwhile: what a gateway charged is never
 * recorded twice, a subscription it started still renews, and one the
 * client was still paying is delivered and back in the lists once paid.
 *
 * A shop's sale through Yallapp's account is only taken off Yallapp's list
 * and totals: the order is the shop's, and stays as it is.
 */

/** The most ticked at once (a page shows fewer). */
export const PAYMENTS_AT_ONCE = 500;

/** The ids of ticked rows as the form sent them: plan payments' UUIDs, once each. */
export function tickedPayments(values: unknown[]): string[] {
  return [...new Set(values.filter((v): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v)))].slice(0, PAYMENTS_AT_ONCE);
}

/** The same for shop sales: their orders' numbers. */
export function tickedSales(values: unknown[]): number[] {
  return [...new Set(values.map(Number).filter((n) => Number.isSafeInteger(n) && n > 0))].slice(0, PAYMENTS_AT_ONCE);
}

/** Deletes these payments, or every one (`invoices`: every paid one; what wasn't completed stays, and 320 a free trial, which has no invoice). Returns the ones deleted now. */
export async function deletePayments(store: DataStore, what: { ids: string[] } | { all: "payments" | "invoices" }, by: string, now: Date): Promise<PlanPayment[]> {
  const done = await store.setPlanPaymentsDeleted({
    ...("ids" in what ? { ids: what.ids } : what.all === "invoices" ? { status: "paid" as const, trial: false } : {}),
    deleted: { at: now, by },
  });
  await recountPaid(store, done);
  return done;
}

/** Brings these deleted payments back as they were, or every one. */
export async function restorePayments(store: DataStore, what: { ids: string[] } | { all: true }): Promise<PlanPayment[]> {
  const done = await store.setPlanPaymentsDeleted({ ...("ids" in what ? { ids: what.ids } : {}), deleted: null });
  await recountPaid(store, done);
  return done;
}

export async function deleteSales(store: DataStore, what: { ids: number[] } | { all: true }, now: Date): Promise<CatalogOrder[]> {
  return store.setMarketplaceSalesDeleted({ ...("ids" in what ? { ids: what.ids } : {}), at: now });
}

export async function restoreSales(store: DataStore, what: { ids: number[] } | { all: true }): Promise<CatalogOrder[]> {
  return store.setMarketplaceSalesDeleted({ ...("ids" in what ? { ids: what.ids } : {}), at: null });
}

/** These accounts' "paid" and "renewed" milestones again, from the payments left. Never fails what called it: the payments are already changed. */
async function recountPaid(store: DataStore, changed: PlanPayment[]): Promise<void> {
  const clientIds = [...new Set(changed.map((p) => p.clientId))];
  if (clientIds.length === 0) return;
  try {
    const left = await store.listPlanPayments({ ...(clientIds.length === 1 ? { clientId: clientIds[0] } : {}), status: "paid", limit: 100_000 });
    await store.deleteClientMilestones(clientIds, ["paid", "renewed"]);
    await store.addClientMilestones(clientIds.flatMap((id) => paidMilestones(id, left.filter((p) => p.clientId === id))));
  } catch (error) {
    console.error("[billing] milestones after deleted payments", error instanceof Error ? error.message : String(error));
  }
}
