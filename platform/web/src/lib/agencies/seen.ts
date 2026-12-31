import type { PlanPayment } from "../data/types";

/**
 * 92.5 Whether the client sees this payment: never one its agency made for
 * it (the agency bills the client itself); an agency's own top-up is the
 * agency's to see. 320 Nor the free trial a plan started with: nothing was
 * paid, so it's no payment of theirs and has no receipt. Kept apart, without
 * imports, for the client's pages.
 */
export function clientSeesPayment(payment: Pick<PlanPayment, "agencyId" | "purpose" | "trialDays">): boolean {
  return !payment.trialDays && (!payment.agencyId || payment.purpose === "topup");
}
