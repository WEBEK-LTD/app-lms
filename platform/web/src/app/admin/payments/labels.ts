import { DELIVER_WITHIN_DAYS, DELIVERY_TRY_MS } from "@/lib/billing/delivery";
import type { PlanPayment, PlanPaymentStatus, YallappSubscription } from "@/lib/data/types";
import { PROVIDER_NAME } from "@/lib/payments/provider";

export const PAYMENT_STATUS: Record<PlanPaymentStatus, string> = { pending: "Not completed", paid: "Paid", failed: "Failed" };
export const PAYMENT_TONE: Record<PlanPaymentStatus, "success" | "warn" | "danger"> = { pending: "warn", paid: "success", failed: "danger" };

/** 291.12 The badge of a payment that was taken and what it paid for isn't given yet. */
export const NOT_DELIVERED = "Paid, not delivered yet";

/**
 * 291.12 What happens next with a paid payment that isn't delivered; null for
 * any other. The first minutes are the delivery itself. Counted from the day
 * it was paid: each try moves `undeliveredSince` to its own time.
 */
export function deliveryNote(payment: Pick<PlanPayment, "status" | "paidAt" | "undeliveredSince">, now: Date): string | null {
  if (payment.status !== "paid" || !payment.undeliveredSince) return null;
  const age = now.getTime() - (payment.paidAt ?? payment.undeliveredSince).getTime();
  if (age <= DELIVERY_TRY_MS) return null;
  return age <= DELIVER_WITHIN_DAYS * 86_400_000 ? `Tried again on its own, for ${DELIVER_WITHIN_DAYS} days.` : "No longer tried on its own: give it on the client's page.";
}

/** 291.6 A subscription's state as Admin shows it: stopping counts as its own state while the paid period runs. 291.12 "Asked to stop": the gateway didn't stop it yet. */
export type SubscriptionState = "Renewing" | "Asked to stop" | "Stopping" | "Stopped" | "Renewal failed" | "Not started";

export function subscriptionState(s: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd" | "stopAskedAt">): SubscriptionState {
  if (s.status === "canceled") return "Stopped";
  if (s.status === "incomplete") return "Not started";
  // A failed one too: the gateway would try to charge it again.
  if (s.stopAskedAt && !s.cancelAtPeriodEnd) return "Asked to stop";
  if (s.status === "past_due") return "Renewal failed";
  return s.cancelAtPeriodEnd ? "Stopping" : "Renewing";
}

export const SUBSCRIPTION_TONE: Record<SubscriptionState, "success" | "warn" | "danger" | "neutral"> = {
  Renewing: "success",
  "Asked to stop": "warn",
  Stopping: "warn",
  Stopped: "neutral",
  "Renewal failed": "danger",
  "Not started": "warn",
};

/** 291.12 What one of a renewal's two buttons did (app/actions/admin-payments.ts). "over": it wasn't renewing any more. */
export const RENEWAL_ANSWERS = ["stopped", "asked", "closed", "unreachable", "over"] as const;
export type RenewalAnswer = (typeof RENEWAL_ANSWERS)[number];

/** The same in words, on the client's page. */
export function renewalAnswer(answer: RenewalAnswer, s: Pick<YallappSubscription, "provider" | "providerRef" | "sandbox">): { tone: "success" | "warn" | "danger"; text: string } {
  const gateway = PROVIDER_NAME[s.provider];
  if (answer === "stopped") {
    return {
      tone: "success",
      text: s.sandbox ? `${s.providerRef} is closed. It was started with test keys, so nobody was charged by it.` : `Stopped. ${gateway} won't charge ${s.providerRef} again, and what the client paid for runs to its end.`,
    };
  }
  if (answer === "asked") {
    return {
      tone: "warn",
      text: `${gateway} didn't stop ${s.providerRef} yet, so it still renews. It's asked again on its own every 15 minutes until it stops. If you stop it in ${gateway}'s own dashboard, press “It's stopped” here after.`,
    };
  }
  if (answer === "closed") {
    return {
      tone: "warn",
      text: `Closed here on your word, and not asked again: the ${gateway} keys saved now don't know ${s.providerRef}. Check in ${gateway}'s own dashboard that it really is stopped there, because it can't be asked from here. If it isn't, the client is still charged.`,
    };
  }
  if (answer === "unreachable") return { tone: "danger", text: `${gateway} didn't answer, so nothing changed. Try again in a few minutes.` };
  return { tone: "success", text: `${s.providerRef} had already stopped: there was nothing to do.` };
}
