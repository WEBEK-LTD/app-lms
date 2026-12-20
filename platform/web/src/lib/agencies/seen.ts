import type { PlanPayment } from "../data/types";

/**
 * 92.5 Whether the client sees this payment: never one its agency made for
 * it (the agency bills the client itself); an agency's own top-up is the
 * agency's to see. Kept apart, without imports, for the client's pages.
 */
export function clientSeesPayment(payment: Pick<PlanPayment, "agencyId" | "purpose">): boolean {
  return !payment.agencyId || payment.purpose === "topup";
}
