import type { DataStore } from "../data/store";
import type { PlanTrialSetting } from "../data/types";
import type { PaymentAccount } from "../payments/provider";
import { platformSetting } from "../settings/platform";
import type { PeriodKey } from "./periods";
import { paymentMonthsOf } from "./periods";
import { renewsBy } from "./subscriptions";

/**
 * 320 A free trial on an account's first plan payment, once (the owner, 30
 * December 2026: "7 days, applied at the first payment only"): the client
 * gives a card, pays nothing that day, and Stripe charges the plan by itself
 * when the days are over; cancelled before, it charges nothing. Stripe only
 * (Yallapp takes no other for now), and only a period it renews: a plan for
 * life is paid once, so it has no later charge to wait for and is paid as
 * before.
 */
export const DEFAULT_TRIAL: PlanTrialSetting = { days: 7, publishing: false };

/** The longest trial the team can set. */
export const MAX_TRIAL_DAYS = 30;

/** The trial as the team set it: whole days between 0 (none) and the most allowed. */
export async function planTrial(store: DataStore, options: { fresh?: boolean } = {}): Promise<PlanTrialSetting> {
  const saved = (await platformSetting(store, "planTrial", options))?.value;
  if (!saved) return DEFAULT_TRIAL;
  const days = Number.isInteger(saved.days) ? Math.min(MAX_TRIAL_DAYS, Math.max(0, saved.days)) : DEFAULT_TRIAL.days;
  return { days, publishing: saved.publishing === true };
}

/** Whether this period can start with a trial: one Stripe renews on its own. */
export function trialPossible(provider: PaymentAccount["provider"], period: PeriodKey): boolean {
  return provider === "stripe" && renewsBy(provider, paymentMonthsOf(period));
}
