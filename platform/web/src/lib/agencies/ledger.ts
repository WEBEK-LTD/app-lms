import { PRICE_CURRENCY } from "../billing/prices";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Agency, AgencyLedgerEntry, AgencySale, PlanPayment } from "../data/types";

/**
 * 92.5 The lines of an agency's balance and what its payments do besides
 * paying: a card top-up adds its line, and 92.6 a client's plan it pays
 * starts the client's own payment to it that was waiting. Apart from
 * billing.ts and sales.ts, which pay through lib/billing/plan-payment.ts:
 * 291.12 that delivers these too, with whatever else a payment gives.
 */

/** The balance is kept in the currency the team sets prices in. */
export const BALANCE_CURRENCY = PRICE_CURRENCY;

/** A line of the balance. */
export function ledgerEntry(input: Omit<AgencyLedgerEntry, "id" | "currency" | "clientId" | "appId" | "planPaymentId"> & Partial<Pick<AgencyLedgerEntry, "clientId" | "appId" | "planPaymentId">>): AgencyLedgerEntry {
  return { id: newId(), currency: BALANCE_CURRENCY, clientId: null, appId: null, planPaymentId: null, ...input, note: input.note.trim().slice(0, 300) };
}

/** A card top-up: the pending payment on the agency's own account; its line is added once the gateway confirms it. */
export function topUpPayment(input: { agency: Agency; amountCents: number; provider: PlanPayment["paymentProvider"]; now: Date }): { payment: PlanPayment; token: string } {
  const token = randomToken(24);
  return {
    token,
    payment: {
      id: newId(),
      clientId: input.agency.clientId,
      appId: null,
      plan: null,
      months: 0,
      amountCents: input.amountCents,
      currency: BALANCE_CURRENCY,
      status: "pending",
      tokenHash: sha256Hex(token),
      paymentId: null,
      createdAt: input.now,
      paidAt: null,
      paymentProvider: input.provider,
      providerRef: null,
      purpose: "topup",
      agencyId: input.agency.id,
    },
  };
}

/** The top-up's line once its card payment is confirmed; false when it was counted already. */
export async function creditTopUp(store: DataStore, payment: PlanPayment, now: Date): Promise<boolean> {
  if (payment.purpose !== "topup" || !payment.agencyId) return false;
  return store.addAgencyLedgerEntry(
    ledgerEntry({
      agencyId: payment.agencyId,
      kind: "topup",
      amountCents: payment.amountCents,
      planPaymentId: payment.id,
      note: `Top-up by card`,
      createdBy: null,
      createdAt: now,
    }),
  );
}

/**
 * The agency paid an app's plan (by card, or from its balance on its own):
 * the oldest paid plan sale of that app still waiting for it is started with
 * it. A payment starts one sale: null when it started one already (or 291.12
 * was made for one, lib/agencies/sales.ts startAgencyPart).
 */
export async function linkAgencyPayment(store: DataStore, payment: PlanPayment, now: Date): Promise<AgencySale | null> {
  if (!payment.agencyId || payment.status !== "paid" || (payment.purpose ?? "plan") !== "plan" || !payment.appId) return null;
  const sales = await store.listAgencySales({ appId: payment.appId, limit: 50 });
  if (sales.some((s) => s.planPaymentId === payment.id)) return null;
  const waiting = sales
    .filter((s) => s.agencyId === payment.agencyId && s.kind === "plan" && s.status === "paid" && !s.planPaymentId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  for (const sale of waiting) if (await store.startAgencySale(sale.id, payment.id, now)) return { ...sale, planPaymentId: payment.id, startedAt: now };
  return null;
}
