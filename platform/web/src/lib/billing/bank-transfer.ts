import type { App, CatalogCurrency, Client, PlanPayment } from "../data/types";
import type { Plan } from "../plans";
import { recordedPayment } from "./delivery";
import type { PeriodMonths } from "./periods";
import { giveRecordedPayment, type DeliveryDeps, type PlanPaymentOutcome } from "./plan-payment";

/**
 * 95.2 A client paid an app's plan into Yallapp's bank account: once the
 * money has arrived, the team records it in Admin › Invoices. It is an
 * invoice like a card payment's (paid, with its PDF), and it activates the
 * app or extends its license the same way: an upgrade starts now with the
 * old plan's days credited, a downgrade when the paid period ends.
 */

export const BANK_REFERENCE_MAX = 100;

export interface BankTransferInput {
  client: Client;
  /** The app whose plan it pays; null before the account's first app (creating that app takes it, as with a card payment). */
  app: Pick<App, "id"> | null;
  plan: Plan;
  /** 133 1, 6, 12, 24 or 36 months, or 0 for life. */
  months: PeriodMonths;
  amountCents: number;
  currency: CatalogCurrency;
  /** The bank's reference for the transfer. */
  reference: string;
  /** The admin who records it. */
  recordedBy: string;
}

/**
 * Records it and gives what it paid. 291.12 `outcome` is null when the plan
 * couldn't be given now: the payment is recorded (never record it again) and
 * the frequent job goes on with it.
 */
export async function recordBankTransfer(deps: DeliveryDeps, input: BankTransferInput): Promise<{ payment: PlanPayment; outcome: Extract<PlanPaymentOutcome, { kind: "paid" }> | null }> {
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) throw new Error("A bank transfer has an amount");
  const payment: PlanPayment = {
    ...recordedPayment(input.client.id, input.app?.id ?? null, deps.now),
    plan: input.plan,
    months: input.months,
    amountCents: input.amountCents,
    currency: input.currency,
    method: "bank_transfer",
    bankReference: input.reference.trim().slice(0, BANK_REFERENCE_MAX) || null,
    recordedBy: input.recordedBy,
  };
  await deps.store.createPlanPayment(payment);
  const outcome = await giveRecordedPayment(deps, payment);
  return { payment, outcome: outcome?.kind === "paid" ? outcome : null };
}
