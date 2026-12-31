import { newId, sha256Hex } from "../crypto/tokens";
import { decrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import type { Coupon, License, OwnerNotice, PlanPayment, StoragePack, YallappSubscription, YallappSubscriptionStatus } from "../data/types";
import { addonById } from "../addons/catalog";
import { addonRunning } from "../addons/rules";
import type { AddonBilling, AppAddon, PaidAddon } from "../addons/types";
import { appLabel } from "../app/label";
import type { Plan } from "../plans";
import { PaymentError } from "../payments/errors";
import { PaypalError, type PaypalKeys } from "../payments/paypal";
import { PROVIDER_NAME, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { StripeError, THIN_EVENT_REFUSED, thinStripeEvent, verifyStripeSignature } from "../payments/stripe";
import { keepCardOfNextPayment } from "../payments/stripe-card";
import {
  cancelStripeSubscription,
  getStripeInvoice,
  getStripeSubscription,
  listPaidStripeInvoices,
  resumeStripeSubscription,
  startStripePlanNow,
  stopStripeSubscription,
  stripeRecurringOf,
  type StripeInvoice,
  type StripeSubscription,
} from "../payments/stripe-subscriptions";
import {
  cancelPaypalSubscription,
  getPaypalSubscription,
  listPaypalPayments,
  paypalTook,
  paypalIntervalOf,
  verifyPaypalWebhook,
  YALLAPP_PAYPAL_EVENTS,
  type PaypalSubscription,
  type PaypalWebhookHeaders,
} from "../payments/paypal-subscriptions";
import { platformSetting, settingContext, yallappAccountFor } from "../settings/platform";
import { finishCardChange } from "./change-card";
import { takeUpDelivery } from "./delivery";
import { isLifetimeEnd, LIFETIME_MONTHS, PERIOD_MONTHS, periodMonthsBetween, RENEWAL_GRACE_DAYS, type PeriodMonths } from "./periods";
import { currentPlanId, downgradeRefusal, lifetimeLocked, scheduledPlan, scheduleDowngrade, type ScheduleResult } from "./plan-change";
import { formatAmount } from "./prices";
import type { DeliveredPlanPayment } from "./plan-payment";
import { appTrial, moveTrialEnd } from "./trial";

/**
 * 291.4 Yallapp's plans and add-ons renewed on their own. A period paid
 * through Stripe (1 to 36 months) or PayPal (291.5: 1 or 12 months) starts a
 * subscription at the gateway; when its first payment is confirmed (the
 * usual way: read back from the gateway) it is kept here
 * (`yallapp_subscriptions`). Each later period the gateway charges is a
 * plan payment of its own, a copy of the first one, that extends the
 * license or the add-on once:
 *
 * - Stripe: each invoice paid for a new period, read back from Stripe; its
 *   token is made from the invoice's ID, so a webhook sent twice, or the same
 *   invoice read by two triggers at once, records and extends one period.
 * - PayPal: the subscription read back, and 291.12 the payments PayPal lists
 *   for it: each one taken after the first is one renewal, its token made
 *   from the payment's ID (PayPal's count of cycles also goes up for a period
 *   it gave up charging).
 *
 * Webhooks (Stripe's signed with the endpoint's secret, PayPal's verified by
 * PayPal itself) only say what to read, and an hourly check asks about each
 * subscription past the end of what was paid. The client stops renewing on
 * the dashboard (Stripe: at the end of the paid period; PayPal: cancelled, the
 * paid period still runs), 298 takes a Stripe stop back while that period runs
 * (renewAgain), and changes the card on Stripe's page (change-card.ts).
 * Pounds (Kashier, Fawaterk) and iyzico stay paid by hand each period.
 *
 * 298 A coupon lowers the first period only: each one after it is charged in
 * full, which the client reads before paying, and in an email 7 days before
 * the first full charge.
 *
 * 320 A free trial (trial.ts) is a first payment of nothing: the plan's price
 * is read from Stripe, the first period it charges is a renewal like any
 * other, and a second trial of the same account is ended at once.
 *
 * 291.12 What was charged is kept first and given after (`undeliveredSince`,
 * delivery.ts), in the periods' order: a renewal waits for the first payment.
 * The end kept here only moves with a payment that was seen, so one that
 * wasn't is still asked about.
 *
 * 291.12 A renewal also stops when nobody uses what it pays for: the app or
 * the account deleted, the app moved to another account, the account
 * suspended, the plan replaced by a later payment or going down, an add-on
 * paid again. One the gateway doesn't stop when asked is asked again until it
 * does (`stopAskedAt`), and one the keys saved now don't know (another
 * account's, or the test and real ones mixed up) stays asked to stop until
 * its own keys are back or our team says it's stopped there.
 */

export interface SubscriptionDeps {
  store: DataStore;
  /** Yallapp's Stripe or PayPal account. */
  account: PaymentAccount;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
  now: Date;
  encryptionKey: Buffer;
  /** Delivers a paid renewal (lib/billing/plan-payment.ts deliverPaidPlanPayment). */
  deliver: (payment: PlanPayment) => Promise<DeliveredPlanPayment>;
  /** After a renewal is delivered: the client's email and phone (tests: stand-ins). */
  renewed?: (payment: PlanPayment, outcome: DeliveredPlanPayment) => Promise<void>;
  /** A renewal failed: the client's email with the link to pay (once per failure). */
  failed?: (subscription: YallappSubscription) => Promise<void>;
  /** The first period: settles its payment as the return from the gateway does (lib/payments/settle.ts settlePlanRecord). The webhooks have it. */
  settleFirst?: (payment: PlanPayment, providerRef: string | null) => Promise<{ status: string }>;
}

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** What is written on a subscription that was charged again, or that stopped. */
const FAILURE_OVER = { failedAt: null, failedRef: null, payUrl: null };
const STOPPED = { cancelAtPeriodEnd: true, stopAskedAt: null };

/**
 * 291.4 Whether the gateway renews a payment of these months on its own:
 * Stripe every 1, 6, 12, 24 or 36 months; PayPal every month or year. Never
 * lifetime or an agency's payment. 298 One lowered by a coupon renews too, at
 * the full price (couponRenewal).
 */
export function renewsBy(provider: PaymentAccount["provider"], months: number, options: { agency?: boolean } = {}): boolean {
  if (options.agency || months === LIFETIME_MONTHS) return false;
  if (provider === "stripe") return stripeRecurringOf(months) !== null;
  if (provider === "paypal") return paypalIntervalOf(months) !== null;
  return false;
}

/**
 * 298 A payment lowered by a coupon, renewed: the coupon is for the period
 * paid now, and each one after it costs `amountCents`. Null without a coupon,
 * and for one that takes the whole price (nothing is paid by card for it).
 */
export function couponRenewal(coupon: { coupon: Pick<Coupon, "code">; amountCents: number; discountCents: number } | undefined, paidCents: number): { amountCents: number; coupon: string } | null {
  return coupon && coupon.amountCents > 0 ? { amountCents: paidCents + coupon.discountCents, coupon: coupon.coupon.code } : null;
}

/** 298 What each renewal of a first payment costs: what was paid, and what its coupon took off it. */
async function renewalCents(store: DataStore, payment: PlanPayment): Promise<number> {
  const used = (await store.listCouponRedemptions({ clientId: payment.clientId, deleted: "with" })).find((r) => r.paymentId === payment.id);
  return payment.amountCents + (used?.discountCents ?? 0);
}

/** 320 The renewals a subscription was charged for (its first payment isn't one). */
async function renewalsOf(store: DataStore, subscription: Pick<YallappSubscription, "id" | "clientId">): Promise<PlanPayment[]> {
  return (await store.listPlanPayments({ clientId: subscription.clientId, status: "paid", deleted: "with", limit: 500 })).filter((p) => p.renewalOf === subscription.id);
}

/** 320 Whether a subscription is in its free trial: it started with one, and nothing was charged for it yet. */
export async function inTrial(store: DataStore, subscription: Pick<YallappSubscription, "id" | "clientId" | "firstPaymentId">): Promise<boolean> {
  return Boolean((await paymentOf(store, subscription.firstPaymentId))?.trialDays) && (await renewalsOf(store, subscription)).length === 0;
}

/**
 * 320.8 The app of a trial that isn't going to be charged stops when it
 * should (trial.ts): cancelled, at the trial's end and not some hours past it;
 * its first charge declined, now; brought back before its end, it waits for
 * the charge again. `unseen`: Stripe is in a period we saw nobody pay
 * (unseenPeriod), so an active one may be charged already: its end stays until
 * that is known. Nothing for any other subscription (a second trial's of the
 * same app included), nor once the trial was charged, the app stopped or has
 * another plan.
 */
async function endTrial(deps: Pick<SubscriptionDeps, "store" | "now">, subscription: YallappSubscription, unseen = false): Promise<void> {
  const { store, now } = deps;
  if (subscription.purpose !== "plan" || (unseen && subscription.status === "active")) return;
  const first = await paymentOf(store, subscription.firstPaymentId);
  if (!first?.trialDays) return;
  const sooner = (at: Date, end: Date) => (at.getTime() < end.getTime() ? at : null);
  await moveTrialEnd(
    store,
    { id: subscription.appId ?? first.appId, clientId: subscription.clientId },
    (trial, end) => {
      if (trial.payment.id !== first.id || end.getTime() <= now.getTime()) return null;
      // A card declined for something asked before the trial's end ends nothing.
      if (subscription.status === "past_due") return (subscription.currentPeriodEnd ?? trial.ends).getTime() <= now.getTime() ? sooner(now, end) : null;
      if (!stillRenews(subscription)) return sooner(trial.ends, end);
      return end.getTime() === trial.ends.getTime() ? trial.until : null;
    },
    now,
  );
}

/** What the next period of a subscription costs: its price, 320 less the coupon a trial was started with, for the first one charged. */
export async function nextChargeOf(store: DataStore, subscription: Pick<YallappSubscription, "id" | "clientId" | "firstPaymentId" | "amountCents">): Promise<number> {
  if (!(await inTrial(store, subscription))) return subscription.amountCents;
  const used = (await store.listCouponRedemptions({ clientId: subscription.clientId, deleted: "with" })).find((r) => r.paymentId === subscription.firstPaymentId);
  return Math.max(0, subscription.amountCents - (used?.discountCents ?? 0));
}

const stripeStatus = (status: string): YallappSubscriptionStatus =>
  status === "active" || status === "trialing" ? "active" : status === "past_due" || status === "unpaid" || status === "paused" ? "past_due" : status === "incomplete" ? "incomplete" : "canceled";

const paypalStatus = (status: string): YallappSubscriptionStatus =>
  status === "ACTIVE" ? "active" : status === "SUSPENDED" ? "past_due" : status === "CANCELLED" || status === "EXPIRED" ? "canceled" : "incomplete";

/** The token of a renewal's payment: made from the gateway's own reference for that period, so it is recorded once. */
export function renewalToken(provider: YallappSubscription["provider"], periodRef: string): string {
  return sha256Hex(`renewal:${provider}:${periodRef}`);
}

/** A subscription read where nothing is given: a renewal there would be a mistake of ours. */
const givesNothing = async (): Promise<never> => Promise.reject(new Error("No renewal is given here"));

/**
 * A first period paid: the subscription kept, with what each renewal
 * charges and renews (the payment, and for an add-on its own row, known once
 * it's given). Null for a payment that isn't a plan or an add-on. Kept
 * before: as it is now. 291.12 Without an end: readNewSubscription reads it,
 * or the hourly check finds what was charged since. 320 A free trial paid
 * nothing: its price, and its end while it runs, are Stripe's (`read`).
 * `toStop`: it isn't to renew, whatever happens next (secondTrial).
 */
export async function recordSubscription(
  deps: Pick<SubscriptionDeps, "store" | "account" | "now">,
  input: { payment: PlanPayment; subscription: { id: string; customer: string | null }; appAddonId?: string | null; read?: StripeSubscription | null; toStop?: boolean },
): Promise<YallappSubscription | null> {
  const { payment } = input;
  const { account } = deps;
  if ((account.provider !== "stripe" && account.provider !== "paypal") || (payment.purpose !== "addon" && (payment.purpose ?? "plan") !== "plan")) return null;
  const trial = payment.trialDays ? (input.read ?? null) : null;
  if (payment.trialDays && !trial?.price) throw new Error("Stripe doesn't say what this trial's plan costs");
  const subscription: YallappSubscription = {
    id: newId(),
    clientId: payment.clientId,
    appId: payment.appId,
    provider: account.provider,
    providerRef: input.subscription.id.slice(0, 191),
    customerRef: input.subscription.customer?.slice(0, 191) ?? null,
    firstPaymentId: payment.id,
    purpose: payment.purpose === "addon" ? "addon" : "plan",
    plan: payment.plan,
    appAddonId: input.appAddonId ?? payment.addon?.renews ?? null,
    months: payment.months,
    amountCents: trial?.price?.cents ?? (await renewalCents(deps.store, payment)),
    currency: (trial?.price?.currency as PlanPayment["currency"] | undefined) ?? payment.currency,
    status: "active",
    cancelAtPeriodEnd: false,
    ...(input.toStop ? { stopAskedAt: deps.now } : {}),
    currentPeriodEnd: trial?.status === "trialing" ? trial.currentPeriodEnd : null,
    failedAt: null,
    failedRef: null,
    payUrl: null,
    sandbox: account.keys.sandbox,
    createdAt: payment.paidAt ?? deps.now,
    updatedAt: deps.now,
  };
  if (await deps.store.createYallappSubscription(subscription)) return subscription;
  return deps.store.getYallappSubscriptionByRef(account.provider, subscription.providerRef);
}

/**
 * 291.4 The end of a new subscription's first period, and its state, as the
 * gateway has them. 291.12 Not for one paid more than a day ago: periods may
 * have been charged since, so its end stays unknown and the hourly check
 * looks for them. Nor when the gateway doesn't answer now: the same check
 * asks again.
 */
export async function readNewSubscription(
  deps: Pick<SubscriptionDeps, "store" | "account" | "fetcher" | "urls" | "now" | "encryptionKey">,
  subscription: YallappSubscription,
  payment: Pick<PlanPayment, "createdAt">,
): Promise<void> {
  if (subscription.currentPeriodEnd || deps.now.getTime() - payment.createdAt.getTime() > DAY_MS) return;
  try {
    await syncSubscription({ ...deps, deliver: givesNothing }, subscription, { renew: false, first: true });
  } catch (e) {
    if (!(e instanceof PaymentError)) throw e;
  }
}

/**
 * What stopping renewals at the gateway needs: Yallapp's Stripe and PayPal
 * accounts are read from the settings with the encryption key (missing:
 * a subscription to stop can't be, and is reported as not stopped).
 */
export interface RenewalStopDeps {
  store: DataStore;
  now: Date;
  encryptionKey?: Buffer;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
}

/** What a stop did: the ones stopped (or found stopped at the gateway), and the ones still renewing with why; 291.12 `unknown`: the keys saved now don't know it. */
export interface RenewalsStopped {
  stopped: YallappSubscription[];
  failed: { subscription: YallappSubscription; error: string; unknown?: boolean }[];
}

/** 291.12 A subscription the keys saved now don't know: another account's, or the other mode's. It may still charge the client there. */
class UnknownRenewal extends Error {}

/** A subscription the gateway still charges at the end of its period (a failed one keeps trying). */
export function stillRenews(subscription: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd">): boolean {
  return (subscription.status === "active" || subscription.status === "past_due") && !subscription.cancelAtPeriodEnd;
}

/**
 * Stops each of these that still renews (stopRenewing: Stripe at the end of
 * the paid period, PayPal at once). One the gateway won't stop is read back:
 * already stopped there, it counts as stopped. Never throws: what failed is
 * logged and returned, and stays renewing here. 291.12 All are marked as
 * asked to stop before the gateway is, so the frequent job goes on with what
 * wasn't stopped, or wasn't reached, until it is (stopLeftRenewals).
 */
export async function stopRenewals(deps: RenewalStopDeps, subscriptions: YallappSubscription[], why: string): Promise<RenewalsStopped> {
  const { store, now } = deps;
  const done: RenewalsStopped = { stopped: [], failed: [] };
  const renewing = subscriptions.filter(stillRenews);
  const accounts = new Map<YallappSubscription["provider"], Promise<PaymentAccount | null>>();
  try {
    for (const { id } of renewing) await store.updateYallappSubscription(id, { stopAskedAt: now });
  } catch (error) {
    console.error(`[billing] renewals not marked to stop (${why})`, error instanceof Error ? error.message : String(error));
  }
  for (const subscription of renewing) {
    const { provider } = subscription;
    try {
      if (!deps.encryptionKey) throw new Error(`Yallapp's ${PROVIDER_NAME[provider]} account can't be read here`);
      const account = accounts.get(provider) ?? yallappAccountFor(store, provider, deps.encryptionKey);
      accounts.set(provider, account);
      done.stopped.push(await stopOne({ ...deps, encryptionKey: deps.encryptionKey }, await account, { ...subscription, stopAskedAt: now }));
      await reminderOver(store, subscription, now);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[billing] renewal not stopped (${why})`, subscription.id, message);
      done.failed.push({ subscription, error: message, ...(error instanceof UnknownRenewal ? { unknown: true } : {}) });
    }
  }
  return done;
}

/** 298 The dashboard's notice of a renewal to come (remindRenewalsSoon), taken away once it's stopped, was charged or couldn't be. Never throws. */
async function reminderOver(store: DataStore, subscription: Pick<YallappSubscription, "id" | "clientId" | "appId">, now: Date): Promise<void> {
  if (!subscription.appId) return;
  try {
    const open = await store.listOwnerNotices({ clientId: subscription.clientId, appId: subscription.appId, open: true });
    for (const notice of open) if (notice.dedupeKey.startsWith(reminderOf(subscription.id))) await store.updateOwnerNotice(subscription.clientId, notice.id, { resolvedAt: now });
  } catch (error) {
    console.error("[billing] renewal notice not taken away", subscription.id, error instanceof Error ? error.message : String(error));
  }
}

/** One of them, in the account saved now; throws while it isn't stopped there. */
async function stopOne(deps: RenewalStopDeps & { encryptionKey: Buffer }, account: PaymentAccount | null, subscription: YallappSubscription): Promise<YallappSubscription> {
  const gateway = PROVIDER_NAME[subscription.provider];
  if (!account || !knownBy(account, subscription)) {
    // Test keys' own charges nobody: without them there's nothing to stop.
    if (subscription.sandbox) return closeRenewal(deps, subscription);
    throw new UnknownRenewal(account ? `The ${gateway} keys saved now are test keys` : `Yallapp has no ${gateway} account now`);
  }
  try {
    return await stopRenewing({ ...deps, account }, subscription);
  } catch (error) {
    // Already stopped there (its answer to a stop can be an error then), or never known: what it says now is kept.
    const sub: SubscriptionDeps = { ...deps, account, deliver: givesNothing };
    const read = await syncSubscription(sub, subscription, { renew: "record" }).catch(() => undefined);
    if (read === null) {
      if (subscription.sandbox) return closeRenewal(deps, subscription);
      throw new UnknownRenewal(`The ${gateway} keys saved now don't know this subscription`);
    }
    if (!read || stillRenews(read)) throw error;
    await deps.store.updateYallappSubscription(subscription.id, { stopAskedAt: null });
    return { ...read, stopAskedAt: null };
  }
}

/** Whether these keys are of the subscription's own mode: test keys know only what test keys started. */
const knownBy = (account: PaymentAccount, subscription: YallappSubscription) => account.keys.sandbox === Boolean(subscription.sandbox);

/** Closed here: nothing renews it any more. */
async function closeRenewal(deps: Pick<RenewalStopDeps, "store" | "now">, subscription: YallappSubscription): Promise<YallappSubscription> {
  const over: Partial<YallappSubscription> = { status: "canceled", cancelAtPeriodEnd: true, stopAskedAt: null, updatedAt: deps.now };
  await deps.store.updateYallappSubscription(subscription.id, over);
  await endTrial(deps, { ...subscription, ...over });
  return { ...subscription, ...over };
}

/**
 * 291.12 Our team says a renewal is stopped, having stopped it in Stripe's
 * or PayPal's own dashboard: asked there once more ("stopped"), and one the
 * keys saved now don't know is closed on their word ("closed"), or it would
 * be asked about for ever. "unreachable": the gateway didn't answer, or it
 * still renews there.
 */
export async function closeStoppedRenewal(deps: RenewalStopDeps, subscription: YallappSubscription): Promise<"stopped" | "closed" | "unreachable"> {
  const [failed] = (await stopRenewals(deps, [subscription], "our team says it's stopped")).failed;
  if (!failed) return "stopped";
  if (!failed.unknown) return "unreachable";
  await closeRenewal(deps, subscription);
  await reminderOver(deps.store, subscription, deps.now);
  return "closed";
}

/** 291 Every renewal of an app (its plan and add-ons), when the app is deleted. */
export async function stopAppRenewals(deps: RenewalStopDeps, appId: string): Promise<RenewalsStopped> {
  return stopRenewals(deps, await deps.store.listYallappSubscriptions({ appId, limit: 100 }), `app ${appId} deleted`);
}

/** 291 Every renewal of an account (each app's plan and add-ons), when the account is deleted, 291.12 or suspended by our team. */
export async function stopClientRenewals(deps: RenewalStopDeps, clientId: string, why: "deleted" | "suspended" = "deleted"): Promise<RenewalsStopped> {
  return stopRenewals(deps, await deps.store.listYallappSubscriptions({ clientId, limit: 500 }), `account ${clientId} ${why}`);
}

/** 291.12 The renewals of one of an app's add-ons, when our team ends or removes it. */
export async function stopAddonRenewals(deps: RenewalStopDeps, addon: Pick<AppAddon, "id" | "clientId" | "appId">, why: string): Promise<RenewalsStopped> {
  const theirs = (await deps.store.listYallappSubscriptions({ appId: addon.appId, limit: 100 })).filter((s) => s.clientId === addon.clientId && s.appAddonId === addon.id);
  return stopRenewals(deps, theirs, why);
}

/** 291.12 How long a stop the gateway didn't take waits before it's asked again. */
export const STOP_AGAIN_MS = 15 * 60_000;

/** 291.12 What one of the frequent job's loops may use: a gateway that doesn't answer takes 20 seconds a call, and the other parts wait for it. */
interface LoopTime {
  budgetMs?: number;
  clock?: () => Date;
}

/** Whether another one is started: always the first, then while the time lasts. The rest wait for the next run. */
function timeLeft({ budgetMs, clock = () => new Date() }: LoopTime): () => boolean {
  const started = clock().getTime();
  let first = true;
  return () => {
    const goesOn = first || budgetMs === undefined || clock().getTime() - started < budgetMs;
    first = false;
    return goesOn;
  };
}

/**
 * 291 The frequent job: renewals left going though they were to stop.
 * 291.12 Any the gateway didn't stop when it was asked (an app deleted, moved
 * or suspended, a plan or add-on paid another way), and the ones nobody asked
 * yet of an app or account that is deleted, moved or suspended. Tried again
 * until they stop, one after the other while the run's time lasts. Never
 * throws.
 */
export async function stopLeftRenewals(deps: RenewalStopDeps & LoopTime, limit = 50): Promise<{ stopped: number; failed: number }> {
  const done = { stopped: 0, failed: 0 };
  const goesOn = timeLeft(deps);
  const stop = async (subscriptions: YallappSubscription[], why: string) => {
    for (const subscription of subscriptions) {
      if (!goesOn()) return;
      const r = await stopRenewals(deps, [subscription], why);
      done.stopped += r.stopped.length;
      done.failed += r.failed.length;
    }
  };
  const neverAsked = (subscriptions: YallappSubscription[]) => subscriptions.filter((s) => !s.stopAskedAt);
  const { store } = deps;
  try {
    await stop(await store.listYallappSubscriptionsToStop({ askedBefore: new Date(deps.now.getTime() - STOP_AGAIN_MS), limit }), "left renewing");
    for (const deletion of await store.listAppDeletions({ statuses: ["waiting"], limit })) {
      await stop(neverAsked(await store.listYallappSubscriptions({ appId: deletion.appId, limit: 100 })), `app ${deletion.appId} deleted`);
    }
    for (const request of await store.listAccountDeletionRequests(["pending"], limit)) {
      await stop(neverAsked(await store.listYallappSubscriptions({ clientId: request.clientId, limit: 500 })), `account ${request.clientId} deleted`);
    }
  } catch (error) {
    console.error("[billing] renewals to stop", error instanceof Error ? error.message : String(error));
  }
  return done;
}

// 291 What a payment replaces.

type Placed = Pick<PlanPayment, "id" | "paidAt" | "createdAt">;

/** 291.12 Whether one was paid before the other: when, then by ID, so of two at once one still comes first. A subscription stands where its first payment does. */
function paidBefore(one: Placed, other: Placed): boolean {
  const [a, b] = [one, other].map((p) => (p.paidAt ?? p.createdAt).getTime()) as [number, number];
  return a === b ? one.id < other.id : a < b;
}
const startOf = (s: YallappSubscription): Placed => ({ id: s.firstPaymentId, paidAt: s.createdAt, createdAt: s.createdAt });

/** What the client paid for an app (or before the account's first one), renewals aside. */
async function paidByHand(store: DataStore, clientId: string, appId: string | null): Promise<PlanPayment[]> {
  const paid = await store.listPlanPayments({ clientId, ...(appId ? { appId } : {}), status: "paid", deleted: "with", limit: 500 });
  return paid.filter((p) => p.appId === appId && !p.renewalOf);
}

/** The subscriptions that renew an app's plan (or the plan paid before the account's first app), and the one a payment started: its app is written once it's given. */
async function planRenewals(store: DataStore, clientId: string, appId: string | null, paymentId?: string): Promise<YallappSubscription[]> {
  const theirs = await store.listYallappSubscriptions({ clientId, limit: 500 });
  return theirs.filter((s) => s.purpose === "plan" && (s.appId === appId || s.firstPaymentId === paymentId));
}

/**
 * 291 A plan our team gives an app by hand: the app's plan subscriptions
 * stop renewing (their paid period still runs), so the client isn't charged
 * for it as well. Add-ons renew on their own.
 */
export async function stopReplacedPlanRenewals(deps: RenewalStopDeps, input: { clientId: string; appId: string | null }): Promise<RenewalsStopped> {
  return stopRenewals(deps, await planRenewals(deps.store, input.clientId, input.appId), "a plan given by our team");
}

/**
 * 291 After a plan payment was delivered, however it was paid (Stripe or
 * PayPal, pounds, a coupon, an agency, a bank transfer): the app's plan
 * subscriptions paid before it stop renewing, so the plan isn't charged
 * twice. 291.12 And its own one does when a later payment was there first
 * (two gateways' webhooks can come in any order): the last one paid renews.
 * A renewal stops nothing. Never throws.
 */
export async function afterPlanPaid(deps: RenewalStopDeps, payment: Placed & Pick<PlanPayment, "clientId" | "renewalOf">, appId: string | null): Promise<void> {
  if (payment.renewalOf) return;
  await stopReplaced(deps, payment, async () => {
    const [renewing, paid] = await Promise.all([planRenewals(deps.store, payment.clientId, appId, payment.id), paidByHand(deps.store, payment.clientId, appId)]);
    const replaced = paid.some((p) => (p.purpose ?? "plan") === "plan" && paidBefore(payment, p));
    return renewing.filter((s) => (s.firstPaymentId === payment.id ? replaced : paidBefore(startOf(s), payment)));
  });
}

/**
 * 291.12 After an add-on was paid (its first period, or again by hand while
 * it renewed on its own): the subscriptions paid before it for the same
 * add-on stop, as with a plan. An add-on an app has once is the same one
 * whatever row it's on (bought anew after it ended, or twice at once); one an
 * app can have several times, or that isn't sold any more, only on its own
 * row. A renewal stops nothing. Never throws.
 */
export async function stopReplacedAddonRenewals(
  deps: RenewalStopDeps,
  payment: Placed & Pick<PlanPayment, "clientId" | "appId" | "renewalOf">,
  addon: Pick<AppAddon, "id" | "addonId">,
): Promise<void> {
  const { appId } = payment;
  if (payment.renewalOf || !appId) return;
  await stopReplaced(deps, payment, async () => {
    const [subscriptions, paid, sold] = await Promise.all([
      deps.store.listYallappSubscriptions({ appId, limit: 100 }),
      paidByHand(deps.store, payment.clientId, appId),
      platformSetting(deps.store, "addons", { fresh: true }),
    ]);
    const once = addonById(sold?.value, addon.addonId)?.repeatable === false;
    const same = (bought: PaidAddon | null | undefined, row: string | null) => row === addon.id || bought?.renews === addon.id || (once && bought?.addonId === addon.addonId);
    const boughtBy = new Map(paid.map((p) => [p.id, p.addon]));
    // The row a payment started is on the subscription it started.
    const rowOf = new Map(subscriptions.map((s) => [s.firstPaymentId, s.appAddonId]));
    const replaced = paid.some((p) => p.purpose === "addon" && same(p.addon, rowOf.get(p.id) ?? null) && paidBefore(payment, p));
    return subscriptions
      .filter((s) => s.clientId === payment.clientId && s.purpose === "addon")
      .filter((s) => (s.firstPaymentId === payment.id ? replaced : same(boughtBy.get(s.firstPaymentId), s.appAddonId) && paidBefore(startOf(s), payment)));
  });
}

/** Stops what a payment replaces. The payment is given whatever happens here: a stop that fails is asked again, one that couldn't be looked for is logged. */
async function stopReplaced(deps: RenewalStopDeps, payment: Pick<PlanPayment, "id">, find: () => Promise<YallappSubscription[]>): Promise<void> {
  try {
    await stopRenewals(deps, await find(), "paid again");
  } catch (error) {
    console.error("[billing] earlier subscriptions not stopped", payment.id, error instanceof Error ? error.message : String(error));
  }
}

/**
 * 291.12 A downgrade without paying now (plan-change.ts scheduleDowngrade) of
 * a plan that may renew on its own. Its renewal stops first: it would charge
 * the higher plan again and drop the change. `stopped`: it did renew, so the
 * client is told to pay the new plan when the time comes. One the gateway
 * didn't stop now is asked again by the frequent job, until it does.
 */
export async function scheduleDowngradeOf(deps: RenewalStopDeps, license: License, to: Plan): Promise<ScheduleResult & { stopped?: boolean }> {
  const refusal = await downgradeRefusal(deps.store, license, to, deps.now);
  if (refusal) return { ok: false, error: refusal };
  const renewing = license.appId ? (await planRenewals(deps.store, license.clientId, license.appId)).filter(stillRenews) : [];
  await stopRenewals(deps, renewing, "a lower plan scheduled");
  // 320.8 A trial stopped ends at its own end now, which is the day the lower plan waits for. Any other plan is as it was read, or it changed meanwhile.
  const app = { id: license.appId ?? null, clientId: license.clientId };
  const kept = renewing.length && (await appTrial(deps.store, app)) ? await deps.store.getLicenseForApp(app.clientId, app.id) : null;
  return { ...(await scheduleDowngrade(deps.store, kept ?? license, to, deps.now)), stopped: renewing.length > 0 };
}

/** The first payment of a subscription, as the gateway's reference names it ("plan-<id>"). */
async function firstPaymentOf(store: DataStore, reference: string | null): Promise<PlanPayment | null> {
  const match = reference ? /^plan-([0-9a-f-]{36})$/i.exec(reference) : null;
  return match ? paymentOf(store, match[1]!) : null;
}

/** 291.11 A payment, whatever our team deleted from its lists: what the gateway charges is always given. */
async function paymentOf(store: DataStore, id: string): Promise<PlanPayment | null> {
  return (await store.listPlanPayments({ id, deleted: "with", limit: 1 }))[0] ?? null;
}

/** A period the gateway charged, as it names it. */
interface ChargedPeriod {
  ref: string;
  amountCents: number;
  currency: PlanPayment["currency"];
  /** 291.12 How long it is, when the gateway says so. */
  months?: PeriodMonths | null;
}

/** 291.12 One recorded: `fresh` by this trigger, which gives it; one of before is given by the trigger that takes it up. */
interface RecordedPeriod {
  payment: PlanPayment;
  fresh: boolean;
}

/**
 * 291.12 A period the gateway charged, kept once as a payment that is paid
 * and not given yet, in one write: whatever happens next, it's given. The
 * failure before it, if any, is over. Null when the subscription's first
 * payment, which it copies, isn't there.
 */
async function recordRenewal(deps: Pick<SubscriptionDeps, "store" | "now">, subscription: YallappSubscription, period: ChargedPeriod): Promise<RecordedPeriod | null> {
  const { store, now } = deps;
  const first = await paymentOf(store, subscription.firstPaymentId);
  if (!first) return null;
  // Changed at Stripe by our team (a monthly plan made yearly): what was charged is what is given.
  const months = period.months ?? subscription.months;
  // 320 A trial's first charge is the plan's first payment: the website's card may show it, as the client agreed when the trial started.
  const paidFirst = Boolean(first.trialDays && first.showOnSite) && !(await store.listPlanPayments({ clientId: first.clientId, status: "paid", deleted: "with", limit: 1000 })).some((p) => p.renewalOf === subscription.id);
  const payment: PlanPayment = {
    ...first,
    id: newId(),
    appId: subscription.appId ?? first.appId,
    months,
    amountCents: period.amountCents,
    currency: period.currency,
    status: "paid",
    tokenHash: renewalToken(subscription.provider, period.ref),
    paymentId: period.ref.slice(0, 64),
    createdAt: now,
    paidAt: now,
    paymentProvider: subscription.provider,
    providerRef: period.ref.slice(0, 191),
    providerCheckedAt: null,
    // Charged in the subscription's own currency: nothing else was shown.
    shownCents: null,
    shownCurrency: null,
    showOnSite: paidFirst ? first.showOnSite : null,
    method: null,
    // An add-on's renewal extends the add-on its first period started.
    addon: first.addon ? { ...first.addon, billing: String(months) as AddonBilling, renews: subscription.appAddonId ?? first.addon.renews } : first.addon,
    renewalOf: subscription.id,
    deletedAt: null,
    deletedBy: null,
    undeliveredSince: now,
    givenAt: null,
    // 320 Charged: the trial is over.
    trialDays: null,
  };
  if (!(await store.createRenewalPayment(payment))) {
    const kept = await store.getPlanPaymentByToken(payment.tokenHash);
    return kept && { payment: kept, fresh: false };
  }
  const over = (await store.getYallappSubscription(subscription.id))?.status === "canceled";
  await store.updateYallappSubscription(subscription.id, {
    ...(over ? {} : { status: "active" as const }),
    ...(months !== subscription.months ? { months, amountCents: period.amountCents, currency: period.currency } : {}),
    ...FAILURE_OVER,
    updatedAt: now,
  });
  await reminderOver(store, subscription, now);
  return { payment, fresh: true };
}

/** Gives a recorded period; null when it was given before, or another trigger is at it. Throws when it can't be given: it stays marked as undelivered for the next trigger or the frequent job. */
async function giveRenewal(deps: SubscriptionDeps, subscription: YallappSubscription, { payment, fresh }: RecordedPeriod): Promise<DeliveredPlanPayment | null> {
  if (!fresh && !(await takeUpDelivery(deps.store, payment, deps.now))) return null;
  return deliverRenewal(deps, subscription, payment);
}

/**
 * One renewal period, once: recorded, then given (the license or the add-on
 * extended). "already" when that period was given before (a webhook sent
 * twice, two triggers at once).
 */
export async function renewOnce(
  deps: SubscriptionDeps,
  subscription: YallappSubscription,
  period: ChargedPeriod,
): Promise<{ kind: "renewed"; payment: PlanPayment; outcome: DeliveredPlanPayment } | { kind: "already" } | { kind: "no_first_payment" }> {
  const recorded = await recordRenewal(deps, subscription, period);
  if (!recorded) return { kind: "no_first_payment" };
  const outcome = await giveRenewal(deps, subscription, recorded);
  return outcome ? { kind: "renewed", payment: recorded.payment, outcome } : { kind: "already" };
}

/**
 * 291.12 Gives what a paid renewal pays for, to the app and add-on its
 * subscription renews now, then clears its mark and tells the client. Throws
 * when it can't be given, as while the first period isn't: they are given in
 * their order, for a renewal extends what the first one started.
 */
export async function deliverRenewal(deps: Pick<SubscriptionDeps, "store" | "now" | "deliver" | "renewed">, subscription: YallappSubscription, paid: PlanPayment): Promise<DeliveredPlanPayment> {
  const { store, now } = deps;
  if ((await paymentOf(store, subscription.firstPaymentId))?.undeliveredSince) throw new Error("This subscription's first payment isn't given yet");
  const { id, appId, appAddonId, failedAt, status } = (await store.getYallappSubscription(subscription.id)) ?? subscription;
  const payment: PlanPayment = { ...paid, appId: appId ?? paid.appId, addon: paid.addon ? { ...paid.addon, renews: appAddonId ?? paid.addon.renews } : paid.addon };
  const outcome = await deps.deliver(payment);
  // The failure it was charged after, when the server stopped before noting that it's over.
  if (failedAt && paid.paidAt && failedAt.getTime() <= paid.paidAt.getTime()) await store.updateYallappSubscription(id, { ...(status === "canceled" ? {} : { status: "active" as const }), ...FAILURE_OVER, updatedAt: now });
  // The add-on was removed meanwhile: the next period extends the new one.
  if (outcome.kind === "addon_paid" && outcome.addon.id !== appAddonId) await store.updateYallappSubscription(id, { appAddonId: outcome.addon.id, updatedAt: now });
  await store.finishPlanDelivery(paid.id);
  await deps.renewed?.(payment, outcome).catch((error: unknown) => console.error("[billing] renewal notice failed", paid.id, error instanceof Error ? error.message : String(error)));
  return outcome;
}

interface SyncOptions {
  /** PayPal: each payment taken since the first one is recorded and given (as without it), 291.12 only recorded ("record": the frequent job gives it), or not looked for (false). */
  renew?: boolean | "record";
  /** Counts the periods given. */
  renewed?: { count: number };
  /** 291.12 Its first period was just paid: the end the gateway names is that period's. */
  first?: boolean;
}

/**
 * The subscription read back from its gateway: its state, its stop and the
 * end of its paid period kept; with PayPal, each payment taken since the
 * first is renewed once. Null when the gateway has none.
 *
 * 291.12 The end kept is the end of what was paid, never the next period's
 * the gateway already names (Stripe from the period's first minute, an hour
 * before it charges it): until its payment is seen, the subscription stays
 * due and the hourly check keeps asking.
 */
export async function syncSubscription(deps: SubscriptionDeps, subscription: YallappSubscription, options: SyncOptions = {}): Promise<YallappSubscription | null> {
  const { account } = deps;
  if (account.provider === "stripe" && subscription.provider === "stripe") {
    const read = await getStripeSubscription(account.keys, subscription.providerRef, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
    return read && keepStripeState(deps, subscription, read, options.first);
  }
  if (account.provider !== "paypal" || subscription.provider !== "paypal") return null;
  const read = await getPaypalSubscription(account.keys, subscription.providerRef, { fetcher: deps.fetcher, baseUrl: deps.urls?.paypal });
  if (!read) return null;
  // Every period is kept before any is given, so one that can't be given doesn't hide the next.
  const recorded = options.renew === false ? [] : await recordPaypalPeriods(deps, account.keys, subscription, read);
  const failing = paypalFailing(read);
  const status = failing ? "past_due" : paypalStatus(read.status);
  const patch: Partial<YallappSubscription> = {
    status,
    // A cancelled PayPal subscription charges nothing more: the paid period runs to its end.
    ...(status === "canceled" ? STOPPED : {}),
    currentPeriodEnd: !failing && read.nextBillingAt && paypalPaidUp(subscription, read) ? read.nextBillingAt : subscription.currentPeriodEnd,
    // Charged again, or put back by our team at PayPal: the failure is over.
    ...(status === "active" ? FAILURE_OVER : {}),
    updatedAt: deps.now,
  };
  await deps.store.updateYallappSubscription(subscription.id, patch);
  const next = { ...subscription, ...patch };
  // 291.6 A payment PayPal couldn't take: the client is emailed once for the period, however often PayPal tries it, with our page to pay it.
  if (failing) await noteFailure(deps, next, `unpaid:${read.lastPaymentAt?.toISOString() ?? "first"}`, null);
  // Cancelled at PayPal itself.
  else if (stillRenews(subscription) && !stillRenews(next)) await reminderOver(deps.store, subscription, deps.now);
  if (options.renew !== "record") {
    for (const period of recorded) if ((await giveRenewal(deps, next, period)) && options.renewed) options.renewed.count++;
  }
  return (await deps.store.getYallappSubscription(subscription.id)) ?? next;
}

/** 291.12 Whether PayPal couldn't take the last payment due: it tries again (still active there), or gave up (suspended). */
function paypalFailing(read: PaypalSubscription): boolean {
  if (read.status === "SUSPENDED") return true;
  return read.status === "ACTIVE" && read.lastFailedAt !== null && (read.lastPaymentAt === null || read.lastFailedAt.getTime() > read.lastPaymentAt.getTime());
}

/** 291.12 Whether the period after the end kept here was paid: PayPal's last payment is of that day or later (a charge can come some hours before the time PayPal named). */
function paypalPaidUp(subscription: YallappSubscription, read: PaypalSubscription): boolean {
  if (!subscription.currentPeriodEnd) return true;
  return read.lastPaymentAt !== null && read.lastPaymentAt.getTime() > subscription.currentPeriodEnd.getTime() - 3 * DAY_MS;
}

/** 291.12 How far back a subscription's payments are read at PayPal: a few periods, so a renewal missed for weeks is still found. */
const paypalLookBackDays = (months: number) => 31 * months + 70;

/**
 * 291.12 The periods PayPal charged since the first one, each recorded once
 * by its payment's ID. The first period's payment is the earliest one listed,
 * when it isn't later than the day we settled it. A payment given back in
 * full renews nothing. When the last payment PayPal says it took isn't in its
 * list yet, this throws once the others are recorded: PayPal sends its
 * webhook again, and the hourly check (or the next try of a stop) asks again.
 */
async function recordPaypalPeriods(deps: SubscriptionDeps, keys: PaypalKeys, subscription: YallappSubscription, read: PaypalSubscription): Promise<RecordedPeriod[]> {
  const first = await paymentOf(deps.store, subscription.firstPaymentId);
  if (!first) return [];
  const firstBy = (first.paidAt ?? first.createdAt).getTime() + DAY_MS;
  const last = read.lastPaymentAt?.getTime() ?? null;
  // Nothing taken since the day the client started it. (Not since we settled it: that can be the day of the second payment, whose webhook was the first to reach us.)
  if (last !== null && last <= first.createdAt.getTime() + DAY_MS) return [];
  const from = new Date(Math.max(first.createdAt.getTime() - DAY_MS, deps.now.getTime() - paypalLookBackDays(subscription.months) * DAY_MS));
  const payments = await listPaypalPayments(keys, subscription.providerRef, { from, to: deps.now }, { fetcher: deps.fetcher, baseUrl: deps.urls?.paypal });
  const taken = payments.filter(paypalTook);
  const recorded: RecordedPeriod[] = [];
  for (const p of taken.filter((p, i) => p.status !== "REFUNDED" && !(i === 0 && p.at.getTime() <= firstBy))) {
    const one = await recordRenewal(deps, subscription, { ref: p.id, amountCents: p.amountCents ?? subscription.amountCents, currency: (p.currency as PlanPayment["currency"] | null) ?? subscription.currency });
    if (one) recorded.push(one);
  }
  if (last !== null && !payments.some((p) => Math.abs(p.at.getTime() - last) <= DAY_MS)) throw new PaypalError("PayPal's list doesn't show the subscription's last payment yet.");
  return recorded;
}

/**
 * 291.12 Whether Stripe is in a period nobody was seen paying: it names the
 * next one from its first minute, and charges it about an hour later even
 * when it's asked to stop at the period's end (that is then the end of the
 * new one).
 */
function unseenPeriod(subscription: YallappSubscription, read: StripeSubscription): boolean {
  return read.currentPeriodEnd !== null && (!subscription.currentPeriodEnd || read.currentPeriodEnd.getTime() > subscription.currentPeriodEnd.getTime() + HOUR_MS);
}

async function keepStripeState(deps: Pick<SubscriptionDeps, "store" | "now">, subscription: YallappSubscription, read: StripeSubscription, first = false): Promise<YallappSubscription> {
  const status = stripeStatus(read.status);
  // A stop we asked for isn't one yet while that period may still be charged: stopRenewing ends it, or finds it paid.
  const stopped = status === "canceled" || (read.cancelAtPeriodEnd && !(subscription.stopAskedAt && unseenPeriod(subscription, read)));
  const patch: Partial<YallappSubscription> = {
    status,
    ...(stopped ? STOPPED : { cancelAtPeriodEnd: false }),
    // Moved by the paid invoice of each period (stripeInvoicePaid).
    currentPeriodEnd: subscription.currentPeriodEnd ?? (first ? read.currentPeriodEnd : null),
    customerRef: read.customer ?? subscription.customerRef,
    ...(status === "active" ? FAILURE_OVER : {}),
    updatedAt: deps.now,
  };
  await deps.store.updateYallappSubscription(subscription.id, patch);
  const kept = { ...subscription, ...patch };
  // Stopped on Stripe's own page, or by Stripe.
  if (stillRenews(subscription) && !stillRenews(kept)) await reminderOver(deps.store, subscription, deps.now);
  await endTrial(deps, kept, unseenPeriod(subscription, read));
  return kept;
}

/** A failed renewal kept on the subscription; the client emailed once per failure (`ref`). */
async function noteFailure(deps: SubscriptionDeps, subscription: YallappSubscription, ref: string, payUrl: string | null): Promise<void> {
  const failedRef = ref.slice(0, 191);
  const kept = (await deps.store.getYallappSubscription(subscription.id)) ?? subscription;
  const again = kept.failedRef === failedRef;
  // One the gateway gave up on meanwhile stays over: what it couldn't take can still be paid.
  const failure = { ...(kept.status === "canceled" ? {} : { status: "past_due" as const }), failedAt: again ? kept.failedAt : deps.now, failedRef, payUrl: payUrl?.slice(0, 1000) ?? null, updatedAt: deps.now };
  await deps.store.updateYallappSubscription(subscription.id, failure);
  if (!again) await reminderOver(deps.store, subscription, deps.now);
  if (!again) await deps.failed?.({ ...kept, ...failure }).catch((error: unknown) => console.error("[billing] renewal failure email failed", subscription.id, error instanceof Error ? error.message : String(error)));
}

/**
 * 291.4 A Stripe invoice paid: read back with our key; when it renews one
 * of our subscriptions, one period is recorded and the license or add-on
 * extended, once. 291.12 Only an invoice for a new period renews (Stripe
 * bills other things to a subscription too: a change made in its dashboard, a
 * single charge). The first period's settles its payment, when the session's
 * own webhook and the client's return were lost.
 */
export async function stripeInvoicePaid(deps: SubscriptionDeps, invoiceId: string): Promise<"renewed" | "already" | "first" | "ignored"> {
  if (deps.account.provider !== "stripe") return "ignored";
  const invoice = await getStripeInvoice(deps.account.keys, invoiceId, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
  return invoice ? takeStripeInvoice(deps, invoice) : "ignored";
}

/** An invoice as Stripe has it: what it paid is recorded, the end of what was paid moved to its period's, then it's given. */
async function takeStripeInvoice(deps: SubscriptionDeps, invoice: StripeInvoice): Promise<"renewed" | "already" | "first" | "ignored"> {
  const { store } = deps;
  if (!invoice.paid || !invoice.subscription || invoice.amountPaidCents === null || !invoice.currency) return "ignored";
  const starts = invoice.billingReason === "subscription_create";
  const changed = invoice.billingReason === "subscription_update";
  if (!starts && !changed && invoice.billingReason !== "subscription_cycle") return "ignored";
  const subscription = (await store.getYallappSubscriptionByRef("stripe", invoice.subscription)) ?? (changed ? null : await recoverSubscription(deps, invoice.subscription));
  if (!subscription) return starts ? "first" : "ignored";
  if (changed && !(await endsTrial(store, subscription, invoice))) return "ignored";
  const recorded = starts
    ? null
    : await recordRenewal(deps, subscription, {
        ref: invoice.id,
        amountCents: invoice.amountPaidCents,
        currency: invoice.currency as PlanPayment["currency"],
        months: invoice.periodStart && invoice.periodEnd ? periodMonthsBetween(invoice.periodStart, invoice.periodEnd) : null,
      });
  // An older invoice read again doesn't take the end back. 320 A plan started before its trial was over runs from that day.
  if (invoice.periodEnd && (changed || !subscription.currentPeriodEnd || invoice.periodEnd.getTime() > subscription.currentPeriodEnd.getTime())) {
    await store.updateYallappSubscription(subscription.id, { currentPeriodEnd: invoice.periodEnd, updatedAt: deps.now });
  }
  if (starts) return "first";
  return recorded && (await giveRenewal(deps, subscription, recorded)) ? "renewed" : "already";
}

/**
 * 320 Whether an invoice for a change made to a subscription is its trial
 * ended early (startPlanNow): the first whole period it was ever charged for.
 * Stripe bills any other change (one made in its dashboard) the same way, and
 * those renew nothing.
 */
async function endsTrial(store: DataStore, subscription: YallappSubscription, invoice: StripeInvoice): Promise<boolean> {
  if (!invoice.amountPaidCents || !invoice.periodStart || !invoice.periodEnd || periodMonthsBetween(invoice.periodStart, invoice.periodEnd) === null) return false;
  if (!(await paymentOf(store, subscription.firstPaymentId))?.trialDays) return false;
  const token = renewalToken("stripe", invoice.id);
  return (await renewalsOf(store, subscription)).every((p) => p.tokenHash === token);
}

/**
 * A subscription the gateway has and we don't, read back from it: when its
 * reference names a payment of ours, 291.12 that payment is settled now if it
 * wasn't (the client's return and the webhooks before were lost), and the
 * subscription kept; one a later payment replaced meanwhile stops. Null when
 * it isn't ours, or its first payment isn't paid or given yet: whoever gives
 * it keeps it.
 */
async function recoverSubscription(deps: SubscriptionDeps, subscriptionId: string): Promise<YallappSubscription | null> {
  const { account, store } = deps;
  if (account.provider !== "stripe" && account.provider !== "paypal") return null;
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.[account.provider] };
  let read: { id: string; reference: string | null; customer: string | null } | null = null;
  let stripe: StripeSubscription | null = null;
  if (account.provider === "stripe") read = stripe = await getStripeSubscription(account.keys, subscriptionId, request);
  else {
    const paypal = await getPaypalSubscription(account.keys, subscriptionId, request);
    read = paypal ? { id: paypal.id, reference: paypal.reference, customer: null } : null;
  }
  let payment = await firstPaymentOf(store, read?.reference ?? null);
  if (!read || !payment || payment.paymentProvider !== account.provider || (account.provider === "paypal" && payment.providerRef !== read.id)) return null;
  if (deps.settleFirst && (payment.status === "pending" || payment.undeliveredSince)) {
    await deps.settleFirst(payment, payment.providerRef ?? null);
    const kept = await store.getYallappSubscriptionByRef(account.provider, read.id);
    if (kept) return kept;
    payment = (await paymentOf(store, payment.id)) ?? payment;
  }
  if (payment.status !== "paid" || payment.undeliveredSince) return null;
  const { id, appId, addon: bought } = payment;
  const addon = payment.purpose === "addon" && appId ? (await store.listAppAddons({ appId })).find((a) => a.paymentId === id || a.id === bought?.renews) : undefined;
  const kept = await recordSubscription(deps, { payment, subscription: { id: read.id, customer: read.customer }, appAddonId: addon?.id, read: stripe });
  if (kept?.purpose === "plan") await afterPlanPaid(deps, payment, appId);
  if (kept && addon) await stopReplacedAddonRenewals(deps, payment, addon);
  return kept && ((await store.getYallappSubscription(kept.id)) ?? kept);
}

/**
 * 291.6 A Stripe renewal that failed: kept on the subscription, and the
 * client emailed Stripe's page to pay it (once per invoice). 291.12 The card
 * they pay it with there is the one the next periods are charged to.
 */
export async function stripeInvoiceFailed(deps: SubscriptionDeps, invoiceId: string): Promise<"noted" | "ignored"> {
  if (deps.account.provider !== "stripe") return "ignored";
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe };
  const invoice = await getStripeInvoice(deps.account.keys, invoiceId, request);
  // Its first period is paid on Checkout's page, which says so itself.
  // 320 Nor one Stripe took back, as when a trial couldn't be ended early: there is nothing to pay.
  if (!invoice || invoice.paid || invoice.status === "void" || !invoice.subscription || invoice.billingReason === "subscription_create") return "ignored";
  const subscription = await deps.store.getYallappSubscriptionByRef("stripe", invoice.subscription);
  if (!subscription) return "ignored";
  // 320.8 A trial's first charge: the app stops before the client is told so.
  if (invoice.billingReason === "subscription_cycle") await endTrial(deps, { ...subscription, status: "past_due" });
  await noteFailure(deps, subscription, invoice.id, invoice.hostedUrl);
  await keepCardOfNextPayment(deps.account.keys, subscription.providerRef, request).catch((error: unknown) => console.error("[billing] the next payment's card isn't kept", subscription.id, error instanceof Error ? error.message : String(error)));
  return "noted";
}

/**
 * 291.6 Stops renewing: Stripe at the end of the paid period, PayPal at
 * once (it charges nothing more). Either way the license or add-on runs to
 * the end of what was paid. 291.12 At Stripe one ends at once when its
 * current period wasn't paid: Stripe would go on trying the card for a
 * failed one, or charge the one that just began. PayPal's payments are read
 * once more, for nobody asks about a cancelled one later. 320 One whose
 * first payment was turned down (a second trial) also ends at once: nothing
 * runs with it. Throws while it isn't stopped, or it can't be told.
 */
export async function stopRenewing(deps: Pick<SubscriptionDeps, "store" | "account" | "fetcher" | "urls" | "now"> & { encryptionKey?: Buffer }, subscription: YallappSubscription): Promise<YallappSubscription> {
  const { account } = deps;
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.[account.provider] };
  const patch: Partial<YallappSubscription> = { ...STOPPED, updatedAt: deps.now };
  let unseen = false;
  if (account.provider === "stripe" && subscription.provider === "stripe") {
    const { keys } = account;
    let read = await stopStripeSubscription(keys, subscription.providerRef, request);
    const { currentPeriodEnd: end } = read;
    unseen = unseenPeriod(subscription, read);
    const refused = (await paymentOf(deps.store, subscription.firstPaymentId))?.status === "failed";
    const unpaid =
      refused ||
      stripeStatus(read.status) === "past_due" ||
      (end !== null && unseen && !(await listPaidStripeInvoices(keys, subscription.providerRef, request)).some((i) => i.periodEnd !== null && i.periodEnd.getTime() >= end.getTime() - HOUR_MS));
    if (unpaid) read = await cancelStripeSubscription(keys, subscription.providerRef, request);
    patch.status = stripeStatus(read.status);
    if (refused) patch.currentPeriodEnd = null;
  } else if (account.provider === "paypal" && subscription.provider === "paypal") {
    await cancelPaypalSubscription(account.keys, subscription.providerRef, "Stopped from the Yallapp dashboard", request);
    await syncSubscription({ ...deps, encryptionKey: deps.encryptionKey!, deliver: givesNothing }, subscription, { renew: "record" });
    patch.status = "canceled";
  } else {
    throw new Error("The account isn't this subscription's gateway");
  }
  await deps.store.updateYallappSubscription(subscription.id, patch);
  await endTrial(deps, { ...subscription, ...patch }, unseen);
  return (await deps.store.getYallappSubscription(subscription.id)) ?? { ...subscription, ...patch };
}

/**
 * 320 A trial finished at Stripe by an account that had a plan or a trial
 * before it (two tabs at once, or a page left open): nothing starts, and its
 * subscription ends before it charges anything. Kept as one to stop first,
 * so when Stripe doesn't end it now the frequent job goes on asking, and our
 * team is told if it still isn't by then (lib/watch/payments.ts). The coupon
 * it was started with is free again.
 */
export async function secondTrial(
  deps: Pick<SubscriptionDeps, "store" | "account" | "fetcher" | "urls" | "now" | "encryptionKey">,
  input: { payment: PlanPayment; subscription: { id: string; customer: string | null }; read: StripeSubscription | null },
): Promise<void> {
  const { store, now } = deps;
  const kept = await recordSubscription(deps, { ...input, toStop: true });
  await store.failPlanPayment(input.payment.id);
  await store.settleCouponRedemption(input.payment.id, "failed", now);
  if (kept) await stopRenewals(deps, [kept], "a second trial");
}

/**
 * 320 The client starts the plan before its trial is over: Stripe charges
 * its first period now, and that invoice renews it as the one at the trial's
 * end would have (once: whichever of this, its webhook or the hourly check
 * reads it first). "declined": the card wasn't charged and the trial goes on.
 * "over": it isn't in its trial any more, or was cancelled. "pending": Stripe
 * was asked and its answer, or what it charged, isn't known yet; its webhook
 * or the hourly check says it.
 */
export async function startPlanNow(deps: SubscriptionDeps, subscription: YallappSubscription): Promise<"started" | "declined" | "over" | "pending"> {
  const { account, store, now } = deps;
  if (account.provider !== "stripe" || subscription.provider !== "stripe" || !knownBy(account, subscription)) return "over";
  if (!stillRenews(subscription) || subscription.stopAskedAt || !(await inTrial(store, subscription))) return "over";
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe };
  const read = await getStripeSubscription(account.keys, subscription.providerRef, request);
  if (!read) return "over";
  if (read.status === "trialing" && read.cancelAtPeriodEnd) return "over";
  let invoice: string | null = null;
  if (read.status === "trialing") {
    try {
      // Pressed twice within the minute: Stripe does it once.
      ({ invoice } = await startStripePlanNow(account.keys, subscription.providerRef, `${read.reference ?? subscription.id}-start-${Math.floor(now.getTime() / 60_000)}`, request));
    } catch (error) {
      if (!(error instanceof StripeError)) throw error;
      console.error("[billing] trial not ended early", subscription.id, error.message);
      return error.declined ? "declined" : "pending";
    }
  }
  try {
    // Without the invoice's name (or once Stripe had ended the trial already): the ones paid since.
    if (invoice) await stripeInvoicePaid(deps, invoice);
    else for (const paid of (await listPaidStripeInvoices(account.keys, subscription.providerRef, request)).reverse()) await takeStripeInvoice(deps, paid);
  } catch (error) {
    console.error("[billing] the plan started and isn't given yet", subscription.id, error instanceof Error ? error.message : String(error));
    return "pending";
  }
  return (await renewalsOf(store, subscription)).some((p) => !p.undeliveredSince) ? "started" : "pending";
}

/** What afterStop reads of an app and its account (`appId` null: what an account paid before its first app), each once however many of the app's renewals are asked about. */
export function stopFacts(store: DataStore, clientId: string, appId: string | null) {
  const once = <T>(read: () => Promise<T>) => {
    let kept: Promise<T> | null = null;
    return () => (kept ??= read());
  };
  const client = once(() => store.getClientById(clientId));
  return {
    license: once(() => store.getLicenseForApp(clientId, appId)),
    paid: once(() => paidByHand(store, clientId, appId)),
    addons: once(async () => (appId ? store.listAppAddons({ appId }) : [])),
    sold: once(async () => (await platformSetting(store, "addons", { fresh: true }))?.value),
    /** Whether Yallapp may charge this account for this app on its own: not a suspended one, an active agency's (92.6 it is paid, not Yallapp), one about to be deleted, nor for an app that moved to another account. */
    charged: once(async () => {
      const [account, app] = [await client(), appId ? await store.getAppById(appId) : null];
      if (!account || account.status === "suspended") return false;
      if (appId && (!app || app.clientId !== clientId || app.movedAt || app.deletedAt)) return false;
      if (account.agencyId && (await store.getAgency(account.agencyId))?.status === "active") return false;
      return !(await store.getOpenAccountDeletionRequest(clientId));
    }),
  };
}

/**
 * 298 What a client can do about a renewal that was stopped, while what they
 * paid for runs. "again": take the stop back (renewAgain): Stripe's, before
 * the end of the period that runs, for what the app has now; not while a
 * lower plan waits for its day (a renewal would take its place). "anew":
 * pay for it again; PayPal never opens a cancelled one again. "replaced":
 * nothing, as it was paid by hand since.
 */
export async function afterStop(store: DataStore, subscription: YallappSubscription, now: Date, facts?: ReturnType<typeof stopFacts>): Promise<"again" | "anew" | "replaced"> {
  const app = facts ?? stopFacts(store, subscription.clientId, subscription.appId);
  const [license, paid] = [await app.license(), await app.paid()];
  const since = paid.filter((p) => p.id !== subscription.firstPaymentId && paidBefore(startOf(subscription), p));
  const open =
    subscription.provider === "stripe" &&
    subscription.status === "active" &&
    subscription.cancelAtPeriodEnd &&
    !subscription.stopAskedAt &&
    subscription.currentPeriodEnd !== null &&
    subscription.currentPeriodEnd.getTime() > now.getTime() &&
    license !== null &&
    license.expiresAt.getTime() > now.getTime() &&
    (await app.charged());
  if (subscription.purpose === "plan") {
    if (since.some((p) => (p.purpose ?? "plan") === "plan")) return "replaced";
    return open && !lifetimeLocked(license) && currentPlanId(license, now) === subscription.plan && !scheduledPlan(license, now) ? "again" : "anew";
  }
  const addon = (await app.addons()).find((a) => a.id === subscription.appAddonId);
  if (!addon) return "anew";
  const once = addonById(await app.sold(), addon.addonId)?.repeatable === false;
  if (since.some((p) => p.purpose === "addon" && (p.addon?.renews === addon.id || (once && p.addon?.addonId === addon.addonId)))) return "replaced";
  return open && addonRunning(addon, now) && addon.activeUntil !== null && !isLifetimeEnd(addon.activeUntil) ? "again" : "anew";
}

/**
 * 298 Takes a stop back at Stripe, asked by the client: the subscription
 * renews again from the end of the period that runs, at its price and on its
 * card, and nothing is charged now. "over" when it can't be (afterStop, or
 * Stripe says it ended; something paid while Stripe was asked takes its place,
 * and it is stopped again). "unreachable" when Stripe didn't confirm it: it
 * may have done it all the same, which its webhook says, or the check after
 * the period's end.
 */
export async function renewAgain(deps: RenewalStopDeps, subscription: YallappSubscription): Promise<"renews" | "over" | "unreachable"> {
  const { store, now } = deps;
  if (!deps.encryptionKey || (await afterStop(store, subscription, now)) !== "again") return "over";
  const account = await yallappAccountFor(store, "stripe", deps.encryptionKey);
  if (account?.provider !== "stripe" || !knownBy(account, subscription)) return "over";
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe };
  let read: StripeSubscription | null;
  try {
    read = await resumeStripeSubscription(account.keys, subscription.providerRef, request).catch((error: unknown) => {
      if (!(error instanceof PaymentError)) throw error;
      console.error("[billing] renewal not started again", subscription.id, error.message);
      // It may be over there, or done with its answer lost: what Stripe says now is what counts.
      return getStripeSubscription(account.keys, subscription.providerRef, request);
    });
  } catch (error) {
    if (!(error instanceof PaymentError)) throw error;
    return "unreachable";
  }
  if (!read) return "over";
  const kept = await keepStripeState(deps, subscription, read);
  if (kept.status === "canceled") return "over";
  if (kept.status !== "active" || kept.cancelAtPeriodEnd) return "unreachable";
  // A payment settled meanwhile saw this one stopped, and left it alone: only one of the two may renew.
  if ((await afterStop(store, { ...kept, cancelAtPeriodEnd: true }, now)) === "again") return "renews";
  await stopRenewals(deps, [kept], "paid another way while it was brought back");
  return "over";
}

// 291.4 The webhooks of Yallapp's own Stripe and PayPal accounts.

export interface WebhookAnswer {
  status: number;
  body: Record<string, unknown>;
}

export type YallappWebhookDeps = Omit<SubscriptionDeps, "account" | "settleFirst"> &
  Required<Pick<SubscriptionDeps, "settleFirst">> & {
    /** 291.12 What else is sold through the same Stripe account, by the session's own reference (lib/payments/settle.ts settleOtherPurchase); null when it isn't ours. */
    settleOther?: (reference: string, sessionId: string) => Promise<{ status: string } | null>;
  };

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

/**
 * 291.4 One webhook from Yallapp's Stripe account (POST /api/pay/stripe/yallapp):
 * its signature checked on the raw body with the endpoint's signing secret
 * the team saved, then what it names read back from Stripe. 400 for a
 * missing secret or a bad signature (Stripe shows it and retries), 291.12 503
 * for a payment that couldn't be settled now (Stripe sends it again), 200
 * once taken in.
 */
export async function handleYallappStripeWebhook(deps: YallappWebhookDeps, body: Uint8Array, signature: string | null): Promise<WebhookAnswer> {
  const saved = (await platformSetting(deps.store, "stripe", { fresh: true }))?.value;
  if (!saved) return { status: 404, body: { error: "not_found" } };
  if (!saved.webhookSecretEncrypted) return { status: 400, body: { error: "no_signing_secret" } };
  let secret: string;
  try {
    secret = decrypt(saved.webhookSecretEncrypted, deps.encryptionKey, settingContext("stripe"));
  } catch {
    return { status: 500, body: { error: "unreadable_secret" } };
  }
  if (!verifyStripeSignature(body, signature, secret, { now: deps.now }).ok) return { status: 400, body: { error: "invalid_signature" } };
  let event: Record<string, unknown> | null = null;
  try {
    event = record(JSON.parse(Buffer.from(body).toString("utf8")));
  } catch {
    event = null;
  }
  if (!event) return { status: 400, body: { error: "invalid_body" } };
  // 291.15 An endpoint added with Stripe's Thin payloads: refused, so Stripe shows why (Admin › Settings › Payments says to choose Snapshot).
  if (thinStripeEvent(event)) return { status: 400, body: THIN_EVENT_REFUSED };
  const type = text(event.type);
  // An event of the other mode (a test endpoint with live keys): what it names can't be read with these keys.
  if (typeof event.livemode === "boolean" && event.livemode === saved.sandbox) return { status: 200, body: { received: true, ignored: "other_mode" } };
  const object = record(record(event.data)?.object);
  const objectId = text(object?.id);
  const account = await yallappAccountFor(deps.store, "stripe", deps.encryptionKey);
  if (!account || !type || !objectId) return { status: 200, body: { received: true } };
  const sub: SubscriptionDeps = { ...deps, account };
  if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
    // 291.12 The page that takes another card: the client may never come back to ours.
    if (text(object?.mode) === "setup") return { status: 200, body: { received: true, card: await finishCardChange(sub, objectId) } };
    const reference = text(object?.client_reference_id) ?? text(record(object?.metadata)?.reference);
    if (!reference) return { status: 200, body: { received: true } };
    // The first period (or a single payment) of ours, 291.12 also one paid some days later (a bank payment), or a template or course: settled as the client's return settles it.
    const payment = await firstPaymentOf(deps.store, reference);
    const settled = payment ? (payment.paymentProvider === "stripe" ? await deps.settleFirst(payment, objectId) : null) : await deps.settleOther?.(reference, objectId);
    if (!settled) return { status: 200, body: { received: true } };
    // 320 A free trial's session asks for nothing.
    if (settled.status === "pending" && (object?.payment_status === "paid" || (payment?.trialDays && object?.payment_status === "no_payment_required"))) return { status: 503, body: { error: "not_settled_yet" } };
    return { status: 200, body: { received: true, settled: true } };
  }
  if (type === "invoice.paid") return { status: 200, body: { received: true, renewal: await stripeInvoicePaid(sub, objectId) } };
  if (type === "invoice.payment_failed") return { status: 200, body: { received: true, failure: await stripeInvoiceFailed(sub, objectId) } };
  if (type === "customer.subscription.updated" || type === "customer.subscription.deleted") {
    const kept = await deps.store.getYallappSubscriptionByRef("stripe", objectId);
    if (kept) await syncSubscription(sub, kept, { renew: false });
    return { status: 200, body: { received: true, synced: Boolean(kept) } };
  }
  return { status: 200, body: { received: true } };
}

/**
 * 291.5 One webhook from Yallapp's PayPal app (POST /api/pay/paypal/yallapp):
 * verified by PayPal (verify-webhook-signature, with the webhook's ID the
 * team saved), then the subscription it names read back from PayPal. One not
 * kept yet is recovered first: its first period settled as the client's
 * return settles it, 291.12 or kept now when only its record was lost. An
 * event we don't read asks PayPal nothing.
 */
export async function handleYallappPaypalWebhook(deps: YallappWebhookDeps, body: string, headers: PaypalWebhookHeaders): Promise<WebhookAnswer> {
  const saved = (await platformSetting(deps.store, "paypal", { fresh: true }))?.value;
  const account = saved ? await yallappAccountFor(deps.store, "paypal", deps.encryptionKey) : null;
  if (!saved || !account || account.provider !== "paypal") return { status: 404, body: { error: "not_found" } };
  if (!saved.webhookId) return { status: 400, body: { error: "no_webhook_id" } };
  let event: Record<string, unknown> | null = null;
  try {
    event = record(JSON.parse(body));
  } catch {
    event = null;
  }
  if (!event) return { status: 400, body: { error: "invalid_body" } };
  const type = text(event.event_type);
  if (!type || !(YALLAPP_PAYPAL_EVENTS as readonly string[]).includes(type)) return { status: 200, body: { received: true } };
  let verified: boolean;
  try {
    verified = await verifyPaypalWebhook(account.keys, { webhookId: saved.webhookId, headers, body }, { fetcher: deps.fetcher, baseUrl: deps.urls?.paypal });
  } catch (e) {
    // PayPal couldn't say: it sends the webhook again.
    if (e instanceof PaymentError) return { status: 503, body: { error: "unverified" } };
    throw e;
  }
  if (!verified) return { status: 400, body: { error: "invalid_signature" } };
  const resource = record(event.resource);
  const subscriptionId = text(type === "PAYMENT.SALE.COMPLETED" ? resource?.billing_agreement_id : resource?.id);
  if (!subscriptionId) return { status: 200, body: { received: true } };
  const sub: SubscriptionDeps = { ...deps, account };
  const kept = (await deps.store.getYallappSubscriptionByRef("paypal", subscriptionId)) ?? (await recoverSubscription(sub, subscriptionId));
  if (!kept) return { status: 200, body: { received: true } };
  await syncSubscription(sub, kept);
  return { status: 200, body: { received: true, synced: true } };
}

/** How often a subscription past its period's end is asked about, when no webhook came. */
export const CHECK_DUE_EVERY_MS = 60 * 60_000;

/**
 * 291.4 The hourly check (the frequent job): subscriptions whose paid
 * period ended an hour ago or more, still renewing, are read back from their
 * gateway (Stripe: its latest paid invoices too), so a renewal whose webhook
 * was lost, or never set up, still extends what it paid for, once. Each is
 * asked about at most once an hour. 291.12 One the keys saved now don't know
 * is over when it was started with test keys; a real one waits for its own
 * keys, and our team is told (lib/watch/payments.ts). One after the other
 * while the run's time lasts. Never throws for one subscription.
 */
export async function checkDueSubscriptions(
  deps: {
    store: DataStore;
    now: Date;
    limit: number;
    /** The calls for a subscription, with Yallapp's account of its gateway (lib/billing/subscription-env.ts); null when that account is gone. */
    depsFor: (subscription: YallappSubscription) => Promise<SubscriptionDeps | null>;
  } & LoopTime,
): Promise<{ checked: number; renewed: number; failed: number }> {
  const { store, now } = deps;
  const before = new Date(now.getTime() - CHECK_DUE_EVERY_MS);
  const due = await store.listYallappSubscriptionsDue({ endedBefore: before, checkedBefore: before, limit: deps.limit });
  const renewed = { count: 0 };
  const goesOn = timeLeft(deps);
  let checked = 0;
  let failed = 0;
  for (const subscription of due) {
    if (!goesOn()) break;
    checked++;
    try {
      // 291.12 Noted first: one that can't be asked about now waits its hour like the others, and doesn't keep them waiting.
      await store.updateYallappSubscription(subscription.id, { updatedAt: now });
      const sub = await deps.depsFor(subscription);
      const known = sub !== null && knownBy(sub.account, subscription) && (await checkDue(sub, subscription, renewed));
      if (!known && subscription.sandbox) await closeRenewal(deps, subscription);
    } catch (error) {
      failed++;
      console.error("[billing] subscription check", subscription.id, error instanceof Error ? error.message : String(error));
    }
  }
  return { checked, renewed: renewed.count, failed };
}

/** One of them, read at its gateway; false when the gateway has none. */
async function checkDue(deps: SubscriptionDeps, subscription: YallappSubscription, renewed: { count: number }): Promise<boolean> {
  const { account, store } = deps;
  if (account.provider !== "stripe" || subscription.provider !== "stripe") return (await syncSubscription(deps, subscription, { renewed })) !== null;
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe };
  const read = await getStripeSubscription(account.keys, subscription.providerRef, request);
  if (!read) return false;
  // Oldest first, so the periods are extended in their order; the state last, with the end those invoices moved.
  for (const invoice of (await listPaidStripeInvoices(account.keys, subscription.providerRef, request)).reverse()) if ((await takeStripeInvoice(deps, invoice)) === "renewed") renewed.count++;
  const kept = await keepStripeState(deps, (await store.getYallappSubscription(subscription.id)) ?? subscription, read);
  // 320.8 A trial whose first charge was declined, and no webhook said so: its app stopped just now, so the client is asked to pay.
  if (kept.status === "past_due" && !kept.failedRef && read.latestInvoice && (await inTrial(store, kept))) await stripeInvoiceFailed(deps, read.latestInvoice);
  return true;
}

/** 291.6 The subscriptions an app's page shows: the ones still renewing or stopped with time left, newest first. */
export function shownSubscriptions(subscriptions: YallappSubscription[], now: Date): YallappSubscription[] {
  return subscriptions.filter((s) => s.status !== "incomplete" && (s.status !== "canceled" || (s.currentPeriodEnd !== null && s.currentPeriodEnd.getTime() > now.getTime())));
}

/**
 * 291.12 Whether an app's plan ends a few days past the period that was
 * paid, as one that renews on its own does (periods.ts renewingPeriodEnd),
 * stopped since or not: those days cost nothing, and aren't charged for
 * anything that runs until the plan's end (media/packs.ts packPrice).
 */
export async function planHasGraceDays(store: DataStore, license: Pick<License, "clientId" | "appId" | "expiresAt">): Promise<boolean> {
  return (await planRenewals(store, license.clientId, license.appId ?? null)).some((s) => {
    const past = s.currentPeriodEnd ? license.expiresAt.getTime() - s.currentPeriodEnd.getTime() : 0;
    return past > 0 && past <= (RENEWAL_GRACE_DAYS + 1) * DAY_MS;
  });
}

/**
 * 291.12 Whether the app's plan renews on its own with this storage pack in
 * its price: taken off by our team, it's charged and given again with the
 * next period, until that renewal stops.
 */
export async function packRenewsWithPlan(store: DataStore, pack: Pick<StoragePack, "id" | "clientId" | "appId" | "paymentId">): Promise<boolean> {
  const renewing = (await planRenewals(store, pack.clientId, pack.appId)).filter(stillRenews);
  if (!renewing.length) return false;
  // One taken off before comes back as a new pack, made by a renewal.
  const madeBy = pack.paymentId ? await paymentOf(store, pack.paymentId) : null;
  const firsts = await Promise.all(renewing.map((s) => paymentOf(store, s.firstPaymentId)));
  return renewing.some((s, i) => firsts[i]?.storagePacks?.some((line) => line.packId === pack.id || madeBy?.renewalOf === s.id));
}

/** 291.12 Whether one of the app's add-ons of this kind renews on its own: the client goes on paying for it beside one our team gives. */
export async function addonRenews(store: DataStore, app: { id: string; clientId: string }, addonId: string): Promise<boolean> {
  const renewing = (await store.listYallappSubscriptions({ clientId: app.clientId, appId: app.id, limit: 100 })).filter((s) => s.purpose === "addon" && s.appAddonId && stillRenews(s));
  if (!renewing.length) return false;
  const theirs = new Set((await store.listAppAddons({ appId: app.id })).filter((a) => a.addonId === addonId).map((a) => a.id));
  return renewing.some((s) => theirs.has(s.appAddonId!));
}

/** 291 Renewals of a year or more are told 7 days before they are charged; monthly and 6-monthly ones aren't, 298 but for the first one after a coupon's price. */
export const REMINDED_RENEWAL_MONTHS = [12, 24, 36];
const SHORT_RENEWAL_MONTHS = PERIOD_MONTHS.filter((m) => m !== LIFETIME_MONTHS && !REMINDED_RENEWAL_MONTHS.includes(m));
export const RENEWAL_REMINDER_DAYS = 7;

/** A subscription's reminders, one per period: the start of their notices' dedupe keys. */
const reminderOf = (subscriptionId: string) => `renewal_soon:${subscriptionId}:`;

/** The day a renewal is charged, as the notice and the email write it ("29 Dec 2026"). */
export function renewalDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * 291 The frequent job: 7 days before Stripe or PayPal renews a plan or
 * add-on paid for 12, 24 or 36 months, 298 or for less with a coupon the
 * first time it's charged in full, a dashboard notice and an email
 * (`mail`, in the client's language) with the amount, the day and the plan
 * page where it is stopped or the card changed. Once per renewal: the
 * notice's key is the subscription and its period's end, so a stopped one
 * (left out) or a second run sends nothing. One paid before the account's
 * first app has no dashboard to show a notice on: its email alone. Never
 * throws for one subscription.
 */
export async function remindRenewalsSoon(deps: {
  store: DataStore;
  now: Date;
  baseUrl: string;
  limit?: number;
  mail: (subscription: YallappSubscription, notice: OwnerNotice | null) => Promise<void>;
}): Promise<{ reminded: number }> {
  const { store, now } = deps;
  const within = { from: now, to: new Date(now.getTime() + RENEWAL_REMINDER_DAYS * 86_400_000), limit: deps.limit ?? 50 };
  const soon = [
    // 320 A trial has its own reminder (remindTrialsEnding).
    ...(await store.listYallappSubscriptionsRenewing({ ...within, months: REMINDED_RENEWAL_MONTHS, trial: false })),
    ...(await store.listYallappSubscriptionsRenewing({ ...within, months: SHORT_RENEWAL_MONTHS, raised: true, trial: false })),
  ];
  let reminded = 0;
  for (const subscription of soon) {
    try {
      if (!subscription.currentPeriodEnd) continue;
      const dedupeKey = `${reminderOf(subscription.id)}${subscription.currentPeriodEnd.toISOString()}`.slice(0, 100);
      if (!subscription.appId) {
        // Its mark is kept for three days (lib/owner/prime-jobs.ts), so it is looked for in the first two of the seven.
        const first = subscription.currentPeriodEnd.getTime() - now.getTime() > (RENEWAL_REMINDER_DAYS - 2) * DAY_MS;
        if (!first || !(await store.claimPrimeSend(dedupeKey, now))) continue;
        reminded++;
        await deps.mail(subscription, null);
        continue;
      }
      const [app, client] = await Promise.all([store.getAppById(subscription.appId), store.getClientById(subscription.clientId)]);
      if (!app || !client || app.demo) continue;
      const day = renewalDate(subscription.currentPeriodEnd);
      const notice = await store.createOwnerNotice({
        clientId: client.id,
        appId: app.id,
        kind: "renewal_soon",
        dedupeKey,
        title: `${appLabel(app)} renews on its own on ${day}`,
        body: `${formatAmount(subscription.amountCents, subscription.currency)} will be charged through ${subscription.provider === "stripe" ? "Stripe" : "PayPal"} on ${day}. To cancel it or change the card, do it before then.`,
        linkUrl: renewalsUrl(deps.baseUrl, app.id, subscription.purpose),
        linkLabel: "See the subscription",
        tone: "info",
        createdAt: now,
        emailedAt: null,
        dismissedAt: null,
        resolvedAt: null,
      });
      // Told already for this period.
      if (!notice) continue;
      reminded++;
      try {
        await deps.mail(subscription, notice);
        await store.updateOwnerNotice(client.id, notice.id, { emailedAt: now });
      } catch (error) {
        // The dashboard notice stays; the email isn't tried again.
        console.error("[billing] renewal reminder email failed", subscription.id, error instanceof Error ? error.message : String(error));
      }
    } catch (error) {
      console.error("[billing] renewal reminder", subscription.id, error instanceof Error ? error.message : String(error));
    }
  }
  return { reminded };
}

/** 320 A trial's first charge is told this many days before it. */
export const TRIAL_REMINDER_DAYS = 2;

/**
 * 320 The frequent job: two days before a free trial is over, the amount
 * Stripe will charge and the day, with the page where it's cancelled: a
 * dashboard notice and an email (`mail`), once. Not for a cancelled one, nor
 * for a trial that lasts no longer than that: the email it started with has
 * just said it. Its notice goes away as a renewal's does. Never throws for
 * one of them.
 */
export async function remindTrialsEnding(deps: { store: DataStore; now: Date; baseUrl: string; limit?: number; mail: (subscription: YallappSubscription) => Promise<void> }): Promise<{ reminded: number }> {
  const { store, now } = deps;
  const ending = await store.listYallappSubscriptionsRenewing({ from: now, to: new Date(now.getTime() + TRIAL_REMINDER_DAYS * DAY_MS), months: [...PERIOD_MONTHS], trial: true, limit: deps.limit ?? 50 });
  let reminded = 0;
  for (const subscription of ending) {
    try {
      if (!subscription.currentPeriodEnd || subscription.stopAskedAt) continue;
      if (((await paymentOf(store, subscription.firstPaymentId))?.trialDays ?? 0) <= TRIAL_REMINDER_DAYS) continue;
      const dedupeKey = `${reminderOf(subscription.id)}trial`;
      if (!subscription.appId) {
        // Its mark is kept for three days, longer than the time it's looked for.
        if (!(await store.claimPrimeSend(dedupeKey, now))) continue;
        reminded++;
        await deps.mail(subscription);
        continue;
      }
      const [app, client] = await Promise.all([store.getAppById(subscription.appId), store.getClientById(subscription.clientId)]);
      if (!app || !client || app.demo) continue;
      const day = renewalDate(subscription.currentPeriodEnd);
      const notice = await store.createOwnerNotice({
        clientId: client.id,
        appId: app.id,
        kind: "renewal_soon",
        dedupeKey,
        title: `${appLabel(app)}'s free trial ends on ${day}`,
        body: `${formatAmount(await nextChargeOf(store, subscription), subscription.currency)} will be charged through Stripe on ${day}, and the plan goes on. Cancel before then and pay nothing.`,
        linkUrl: renewalsUrl(deps.baseUrl, app.id, "plan"),
        linkLabel: "See the subscription",
        tone: "info",
        createdAt: now,
        emailedAt: null,
        dismissedAt: null,
        resolvedAt: null,
      });
      if (!notice) continue;
      reminded++;
      await deps.mail(subscription);
      await store.updateOwnerNotice(client.id, notice.id, { emailedAt: now });
    } catch (error) {
      console.error("[billing] trial reminder", subscription.id, error instanceof Error ? error.message : String(error));
    }
  }
  return { reminded };
}

/** The dashboard's Plan page at what renews, for one app (through /dashboard/open, which picks the app): 298 the plan's own subscription at its top, or an add-on's in the list. */
export function renewalsUrl(baseUrl: string, appId: string | null, purpose: YallappSubscription["purpose"]): string {
  return `${baseUrl.replace(/\/+$/, "")}/dashboard/open?${new URLSearchParams({ ...(appId ? { app: appId } : {}), to: purpose === "plan" ? "subscription" : "renewals" }).toString()}`;
}
