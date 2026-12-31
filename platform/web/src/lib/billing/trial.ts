import type { DataStore } from "../data/store";
import type { App, Client, License, PlanPayment, PlanTrialSetting } from "../data/types";
import type { PaymentAccount } from "../payments/provider";
import { daysUntil } from "../license/status";
import { platformSetting } from "../settings/platform";
import type { PeriodKey } from "./periods";
import { paymentMonthsOf } from "./periods";
import { trialTime, type TrialTime } from "./plan-change";
import { renewsBy } from "./subscriptions";

/**
 * 320 A free trial on an account's first plan payment, once (the owner, 30
 * December 2026: "7 days, applied at the first payment only"): the client
 * gives a card, pays nothing that day, and Stripe charges the plan by itself
 * when the days are over; cancelled before, it charges nothing. Stripe only
 * (Yallapp takes no other for now), and only a period it renews: a plan for
 * life is paid once, so it has no later charge to wait for and is paid as
 * before.
 *
 * The trial is a payment of its own, paid with nothing (`trialDays`), as a
 * coupon for the whole price is; its subscription (subscriptions.ts) keeps
 * the plan's price, and the first period Stripe charges is a renewal of it.
 * Until then nothing goes to the stores (`trialHolds`), unless our team
 * opened that.
 */
export const DEFAULT_TRIAL: PlanTrialSetting = { days: 7, publishing: false };

/**
 * The longest trial the team can set: the first charge then falls inside the
 * month Stripe keeps a coupon's lowered price for, from the day the
 * subscription starts (payments/stripe.ts), and the shortest month has 28 days.
 */
export const MAX_TRIAL_DAYS = 27;

/**
 * 320.8 The longest an app goes on past its trial while Stripe has said
 * nothing (the owner: an app nobody paid for stops when the days are over,
 * until it is paid). Not the three days a renewing plan runs past its period
 * (periods.ts): those are for a client who paid before. Stripe makes the
 * first invoice when the trial ends and charges it about an hour later, so
 * without any an app whose charge goes through would stop and come back; half
 * a day leaves the hourly check (subscriptions.ts checkDueSubscriptions) its
 * turns when the webhooks don't come. Cancelled or declined, the app stops
 * sooner (endTrial).
 */
export const TRIAL_CHARGE_HOURS = 12;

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

/**
 * Whether the account can still have its trial: no plan or trial of its own
 * before (one our team deleted since, recorded from a bank transfer, covered
 * by a coupon or given by hand counts), and not an active agency's client,
 * whose agency pays. Asked again, with the account locked, when the trial's
 * payment turns paid (the store's startPlanTrial).
 */
async function neverHadPlan(store: DataStore, client: Pick<Client, "id" | "agencyId">): Promise<boolean> {
  if (client.agencyId && (await store.getAgency(client.agencyId))?.status === "active") return false;
  if ((await store.listLicensesByClient(client.id)).length > 0) return false;
  const paid = await store.listPlanPayments({ clientId: client.id, status: "paid", deleted: "with", limit: 500 });
  if (paid.some((p) => (p.purpose ?? "plan") === "plan")) return false;
  // One given by hand to an app deleted since: its license went with the app.
  return (await store.listAuditEntries({ clientId: client.id, action: "client.activate", offset: 0, limit: 1 })).total === 0;
}

/** The days this account's first plan starts with at this gateway, whichever plan and period it is (trialPossible says which); 0: none. */
export async function trialOffered(store: DataStore, client: Pick<Client, "id" | "agencyId">, provider: PaymentAccount["provider"], options: { fresh?: boolean } = {}): Promise<number> {
  if (provider !== "stripe") return 0;
  const { days } = await planTrial(store, options);
  return days > 0 && (await neverHadPlan(store, client)) ? days : 0;
}

/** The days this plan payment starts with, or 0: the account's first, by Stripe, for a period that renews, paid by the client. */
export async function trialFor(
  store: DataStore,
  input: { client: Pick<Client, "id" | "agencyId">; period: PeriodKey; provider: PaymentAccount["provider"]; /** 92.5 Its agency pays it. */ agency?: boolean },
): Promise<number> {
  if (input.agency || !trialPossible(input.provider, input.period)) return 0;
  return trialOffered(store, input.client, input.provider, { fresh: true });
}

/** The trial an app's plan is in: its payment, and when it's over. */
export interface AppTrial extends TrialTime {
  payment: PlanPayment;
}

/**
 * The trial this app's plan still is, or null: it had one, and nothing was
 * paid for the app since (its first charge, or a plan paid another way), nor
 * did our team give it a longer plan. `id` null: the plan an account chose
 * before its first app.
 */
export async function appTrial(store: DataStore, app: { id: string | null; clientId: string }): Promise<AppTrial | null> {
  const paid = await store.listPlanPayments({ ...(app.id ? { appId: app.id } : { clientId: app.clientId }), status: "paid", deleted: "with", limit: 500 });
  const plans = paid.filter((p) => p.appId === app.id && (p.purpose ?? "plan") === "plan");
  const payment = plans.find((p) => p.trialDays);
  const time = payment && trialTime(payment);
  if (!time || plans.some((p) => !p.trialDays)) return null;
  const license = await store.getLicenseForApp(app.clientId, app.id);
  return license && license.expiresAt.getTime() > time.until.getTime() ? null : { payment, ...time };
}

/**
 * Whether the app stopped because its free trial is over and nothing was ever
 * paid for it: the trial is its only paid plan payment and its license has
 * ended. False for any other plan that ended, one our team gave after the
 * trial included, so what the app says ("choose a plan") fits only this one.
 */
export async function trialOver(store: DataStore, app: { id: string | null; clientId: string }, license: Pick<License, "expiresAt"> | null, now: Date): Promise<boolean> {
  return license !== null && license.expiresAt.getTime() <= now.getTime() && (await appTrial(store, app)) !== null;
}

/**
 * 320.8 Moves the end of the app's license while it has nothing but its
 * trial, to what `endOf` says from the trial's time and the end it has now.
 * Null, or the same end: it stays. An app that was paid for, or that our team
 * gave longer, keeps its end whatever is asked.
 */
export async function moveTrialEnd(store: DataStore, app: { id: string | null; clientId: string }, endOf: (trial: AppTrial, end: Date) => Date | null, now: Date): Promise<void> {
  // Changed between reading and writing (a payment given that moment): read again.
  for (let tries = 0; tries < 3; tries++) {
    const trial = await appTrial(store, app);
    const license = trial ? await store.getLicenseForApp(app.clientId, app.id) : null;
    const end = trial && license ? endOf(trial, license.expiresAt) : null;
    if (!license || !end || end.getTime() === license.expiresAt.getTime()) return;
    // A lower plan that waits for this one's end waits for the same day.
    const next = license.nextPlanAt?.getTime() === license.expiresAt.getTime() ? { nextPlanAt: end } : {};
    if (await store.changeLicense(license, { expiresAt: end, ...next }, now)) return;
  }
}

/** The whole days left of a trial: 0 on the day it ends. */
export function trialDaysLeft(trial: TrialTime, now: Date): number {
  return trial.ends.toISOString().slice(0, 10) === now.toISOString().slice(0, 10) ? 0 : Math.max(0, daysUntil(trial.ends, now));
}

/** The app's license for a coupon "for a first payment only": none while the app only had its trial, which paid nothing. */
export async function licenseForCoupon<L>(store: DataStore, app: { id: string | null; clientId: string }, license: L | null): Promise<L | null> {
  return license && (await appTrial(store, app)) ? null : license;
}

/**
 * Whether the app's trial holds what a plan opens beyond Yallapp: sending the
 * app to the stores and the requests to publish it, the files to publish, and
 * the licence codes and downloads its plan includes. Each place that opens
 * one of them asks this, on the server. Never for an app whose plan was paid
 * or given, nor when our team opened publishing during trials.
 */
export async function trialHolds(store: DataStore, app: Pick<App, "id" | "clientId"> | { id: null; clientId: string }): Promise<boolean> {
  return (await appTrial(store, app)) !== null && !(await planTrial(store)).publishing;
}
