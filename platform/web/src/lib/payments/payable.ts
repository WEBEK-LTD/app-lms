import type { PaymentProviderId } from "../data/types";

/** How long a payment can still be paid, by provider. */
export const PAYABLE_HOURS: Record<PaymentProviderId, number> = { iyzico: 3, kashier: 48, fawaterk: 7 * 24, stripe: 24, paypal: 72 };

/** Whether a payment left pending can still be paid: its provider takes nothing for it after that. */
export function canStillBePaid(payment: { status: string; createdAt: Date; paymentProvider?: PaymentProviderId | null }, now: Date): boolean {
  return payment.status === "pending" && now.getTime() - payment.createdAt.getTime() < PAYABLE_HOURS[payment.paymentProvider ?? "iyzico"] * 3_600_000;
}
