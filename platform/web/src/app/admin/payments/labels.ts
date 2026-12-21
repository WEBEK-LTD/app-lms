import type { PlanPaymentStatus, YallappSubscription } from "@/lib/data/types";

export const PAYMENT_STATUS: Record<PlanPaymentStatus, string> = { pending: "Not completed", paid: "Paid", failed: "Failed" };
export const PAYMENT_TONE: Record<PlanPaymentStatus, "success" | "warn" | "danger"> = { pending: "warn", paid: "success", failed: "danger" };

/** 291.6 A subscription's state as Admin shows it: stopping counts as its own state while the paid period runs. */
export type SubscriptionState = "Renewing" | "Stopping" | "Stopped" | "Renewal failed" | "Not started";

export function subscriptionState(s: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd">): SubscriptionState {
  if (s.status === "canceled") return "Stopped";
  if (s.status === "past_due") return "Renewal failed";
  if (s.status === "incomplete") return "Not started";
  return s.cancelAtPeriodEnd ? "Stopping" : "Renewing";
}

export const SUBSCRIPTION_TONE: Record<SubscriptionState, "success" | "warn" | "danger" | "neutral"> = {
  Renewing: "success",
  Stopping: "warn",
  Stopped: "neutral",
  "Renewal failed": "danger",
  "Not started": "warn",
};
