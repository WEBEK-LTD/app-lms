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
 * gives a card or PayPal, pays nothing that day, and the gateway charges the
 * plan by itself when the days are over; cancelled before, it charges
 * nothing. Only where the gateway renews on its own (subscriptions.ts
 * `renewsBy`): a payment made once (for life, a bank transfer, PayPal's 6, 24
 * and 36 months) has no later charge to wait for, and is paid as before.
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

/** Whether a gateway can start this period with a trial. */
export function trialPossible(provider: PaymentAccount["provider"], period: PeriodKey): boolean {
  return renewsBy(provider, paymentMonthsOf(period));
}
