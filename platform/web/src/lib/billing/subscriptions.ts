import { newId, sha256Hex } from "../crypto/tokens";
import { decrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import type { OwnerNotice, PlanPayment, YallappSubscription, YallappSubscriptionStatus } from "../data/types";
import { appLabel } from "../app/label";
import { PaymentError } from "../payments/errors";
import type { PaymentAccount, ProviderUrls } from "../payments/provider";
import { verifyStripeSignature } from "../payments/stripe";
import { getStripeInvoice, getStripeSubscription, listPaidStripeInvoices, stopStripeSubscription, stripeBillingPortal, stripeRecurringOf, type StripeSubscription } from "../payments/stripe-subscriptions";
import { cancelPaypalSubscription, getPaypalSubscription, paypalIntervalOf, verifyPaypalWebhook, type PaypalWebhookHeaders } from "../payments/paypal-subscriptions";
import { platformSetting, settingContext, yallappAccountFor } from "../settings/platform";
import { LIFETIME_MONTHS } from "./periods";
import { formatAmount } from "./prices";
import type { DeliveredPlanPayment } from "./plan-payment";

/**
 * 291.4 Yallapp's plans and add-ons renewed on their own. A period paid
 * through Stripe (1 to 36 months) or PayPal (291.5: 1 or 12 months) starts a
 * subscription at the gateway; when its first payment is confirmed (the
 * usual way: read back from the gateway) it is kept here
 * (`yallapp_subscriptions`). Each later period the gateway charges is a
 * plan payment of its own, a copy of the first one, that extends the
 * license or the add-on once:
 *
 * - Stripe: each paid invoice, read back from Stripe by its ID; its token is
 *   made from the invoice's ID, so a webhook sent twice, or the same invoice
 *   read by two triggers at once, records and extends one period.
 * - PayPal: the subscription read back, its regular cycles paid counted;
 *   cycle N (N ≥ 2) is one renewal, its token made from the subscription and N.
 *
 * Webhooks (Stripe's signed with the endpoint's secret, PayPal's verified by
 * PayPal itself) only say what to read. The client stops renewing on the
 * dashboard (Stripe: at the end of the paid period; PayPal: cancelled, the
 * paid period still runs), and changes the card on Stripe's own billing page.
 * Pounds (Kashier, Fawaterk) and iyzico stay paid by hand each period.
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
}

/**
 * 291.4 Whether the gateway renews a payment of these months on its own:
 * Stripe every 1, 6, 12, 24 or 36 months; PayPal every month or year. Never
 * lifetime, a coupon's price (it is for one period) or an agency's payment.
 */
export function renewsBy(provider: PaymentAccount["provider"], months: number, options: { coupon?: boolean; agency?: boolean } = {}): boolean {
  if (options.coupon || options.agency || months === LIFETIME_MONTHS) return false;
  if (provider === "stripe") return stripeRecurringOf(months) !== null;
  if (provider === "paypal") return paypalIntervalOf(months) !== null;
  return false;
}

const stripeStatus = (status: string): YallappSubscriptionStatus =>
  status === "active" || status === "trialing" ? "active" : status === "past_due" || status === "unpaid" || status === "paused" ? "past_due" : status === "incomplete" ? "incomplete" : "canceled";

const paypalStatus = (status: string): YallappSubscriptionStatus =>
  status === "ACTIVE" ? "active" : status === "SUSPENDED" ? "past_due" : status === "CANCELLED" || status === "EXPIRED" ? "canceled" : "incomplete";

/** The token of a renewal's payment: made from the gateway's own reference for that period, so it is recorded once. */
export function renewalToken(provider: YallappSubscription["provider"], periodRef: string): string {
  return sha256Hex(`renewal:${provider}:${periodRef}`);
}

/**
 * The first period paid: the subscription kept, with what each renewal
 * charges and renews (the payment, and for an add-on its own row). Its
 * state is read from the gateway at once when it can be. Null for a payment
 * that isn't a plan or an add-on.
 */
export async function recordSubscription(
  deps: Pick<SubscriptionDeps, "store" | "account" | "fetcher" | "urls" | "now" | "encryptionKey">,
  input: { payment: PlanPayment; subscription: { id: string; customer: string | null }; appAddonId: string | null; appId: string | null },
): Promise<YallappSubscription | null> {
  const { payment } = input;
  const provider = deps.account.provider;
  if ((provider !== "stripe" && provider !== "paypal") || (payment.purpose !== "addon" && (payment.purpose ?? "plan") !== "plan")) return null;
  const subscription: YallappSubscription = {
    id: newId(),
    clientId: payment.clientId,
    appId: input.appId,
    provider,
    providerRef: input.subscription.id.slice(0, 191),
    customerRef: input.subscription.customer?.slice(0, 191) ?? null,
    firstPaymentId: payment.id,
    purpose: payment.purpose === "addon" ? "addon" : "plan",
    plan: payment.plan,
    appAddonId: input.appAddonId,
    months: payment.months,
    amountCents: payment.amountCents,
    currency: payment.currency,
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: null,
    failedAt: null,
    failedRef: null,
    payUrl: null,
    createdAt: deps.now,
    updatedAt: deps.now,
  };
  if (!(await deps.store.createYallappSubscription(subscription))) return deps.store.getYallappSubscriptionByRef(provider, subscription.providerRef);
  // A new plan subscription for the app: an earlier one stops renewing (its paid period still runs).
  if (subscription.purpose === "plan" && subscription.appId) await stopEarlierPlanSubscriptions(deps, subscription);
  try {
    return (await syncSubscription({ ...deps, deliver: async () => Promise.reject(new Error("No renewal at the first period")) }, subscription, { renew: false })) ?? subscription;
  } catch (e) {
    if (e instanceof PaymentError) return subscription;
    throw e;
  }
}

/** The app's other plan subscriptions that still renew: stopped at the end of their paid period. Never fails the new one. */
async function stopEarlierPlanSubscriptions(deps: RenewalStopDeps, keep: YallappSubscription): Promise<void> {
  await stopReplacedPlanRenewals(deps, { clientId: keep.clientId, appId: keep.appId, keepSubscriptionId: keep.id, keepPaymentId: keep.firstPaymentId });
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

/** What a stop did: the ones stopped (or found stopped at the gateway), and the ones still renewing with why. */
export interface RenewalsStopped {
  stopped: YallappSubscription[];
  failed: { subscription: YallappSubscription; error: string }[];
}

/** A subscription the gateway still charges at the end of its period (a failed one keeps trying). */
export function stillRenews(subscription: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd">): boolean {
  return (subscription.status === "active" || subscription.status === "past_due") && !subscription.cancelAtPeriodEnd;
}

/**
 * Stops each of these that still renews (stopRenewing: Stripe at the end of
 * the paid period, PayPal at once). One the gateway won't stop is read back:
 * already stopped or gone there, it counts as stopped. Never throws: what
 * failed is logged and returned, and stays renewing here, so it is tried again.
 */
export async function stopRenewals(deps: RenewalStopDeps, subscriptions: YallappSubscription[], why: string): Promise<RenewalsStopped> {
  const done: RenewalsStopped = { stopped: [], failed: [] };
  const accounts = new Map<YallappSubscription["provider"], PaymentAccount | null>();
  for (const subscription of subscriptions.filter(stillRenews)) {
    try {
      if (!accounts.has(subscription.provider)) {
        accounts.set(subscription.provider, deps.encryptionKey ? await yallappAccountFor(deps.store, subscription.provider, deps.encryptionKey).catch(() => null) : null);
      }
      const account = accounts.get(subscription.provider);
      if (!account) throw new Error(`Yallapp's ${subscription.provider === "stripe" ? "Stripe" : "PayPal"} account isn't set up here`);
      try {
        done.stopped.push(await stopRenewing({ ...deps, account }, subscription));
      } catch (error) {
        // Already stopped or gone at the gateway (its answer to a stop can be an error then): what it says now is kept.
        const sub: SubscriptionDeps = { ...deps, encryptionKey: deps.encryptionKey!, account, deliver: async () => Promise.reject(new Error("No renewal while stopping")) };
        const read = await syncSubscription(sub, subscription, { renew: false }).catch(() => undefined);
        if (read === null) {
          const gone: Partial<YallappSubscription> = { status: "canceled", cancelAtPeriodEnd: true, updatedAt: deps.now };
          await deps.store.updateYallappSubscription(subscription.id, gone);
          done.stopped.push({ ...subscription, ...gone });
        } else if (read && !stillRenews(read)) done.stopped.push(read);
        else throw error;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[billing] renewal not stopped (${why})`, subscription.id, message);
      done.failed.push({ subscription, error: message });
    }
  }
  return done;
}

/** 291 Every renewal of an app (its plan and add-ons), when the app is deleted. */
export async function stopAppRenewals(deps: RenewalStopDeps, appId: string): Promise<RenewalsStopped> {
  return stopRenewals(deps, await deps.store.listYallappSubscriptions({ appId, limit: 100 }), `app ${appId} deleted`);
}

/** 291 Every renewal of an account (each app's plan and add-ons), when the account is deleted. */
export async function stopClientRenewals(deps: RenewalStopDeps, clientId: string): Promise<RenewalsStopped> {
  return stopRenewals(deps, await deps.store.listYallappSubscriptions({ clientId, limit: 500 }), `account ${clientId} deleted`);
}

/**
 * 291 The frequent job: renewals a deletion couldn't stop at the gateway
 * (an app deleted and waiting to be purged, an account whose deletion was
 * asked) are tried again until they stop. Never throws.
 */
export async function stopDeletedRenewals(deps: RenewalStopDeps, limit = 50): Promise<{ stopped: number; failed: number }> {
  const done = { stopped: 0, failed: 0 };
  const add = (r: RenewalsStopped) => {
    done.stopped += r.stopped.length;
    done.failed += r.failed.length;
  };
  try {
    for (const deletion of await deps.store.listAppDeletions({ statuses: ["waiting"], limit })) add(await stopAppRenewals(deps, deletion.appId));
    for (const request of await deps.store.listAccountDeletionRequests(["pending"], limit)) add(await stopClientRenewals(deps, request.clientId));
  } catch (error) {
    console.error("[billing] renewals of deleted apps", error instanceof Error ? error.message : String(error));
  }
  return done;
}

/**
 * 291 A new plan payment for an app, however it was paid (Stripe or PayPal,
 * pounds, a coupon, an agency, a bank transfer, our team): the app's earlier
 * plan subscriptions stop renewing (their paid period still runs), so the
 * plan isn't charged twice. Add-ons renew on their own. The subscription the
 * payment started or renews, if any, is kept. Without an app, nothing to stop.
 */
export async function stopReplacedPlanRenewals(
  deps: RenewalStopDeps,
  input: { clientId: string; appId: string | null; keepSubscriptionId?: string | null; keepPaymentId?: string | null },
): Promise<RenewalsStopped> {
  if (!input.appId) return { stopped: [], failed: [] };
  const replaced = (await deps.store.listYallappSubscriptions({ appId: input.appId, limit: 50 })).filter(
    (s) => s.clientId === input.clientId && s.purpose === "plan" && s.id !== input.keepSubscriptionId && s.firstPaymentId !== input.keepPaymentId,
  );
  return stopRenewals(deps, replaced, "a new plan payment");
}

/**
 * 291 After a plan payment was delivered: the plan subscriptions it replaces
 * stop renewing. A renewal (paid by its own subscription) stops nothing.
 * Never throws.
 */
export async function afterPlanPaid(deps: RenewalStopDeps, payment: Pick<PlanPayment, "id" | "clientId" | "renewalOf">, appId: string | null): Promise<void> {
  if (payment.renewalOf) return;
  await stopReplacedPlanRenewals(deps, { clientId: payment.clientId, appId, keepPaymentId: payment.id }).catch((error: unknown) =>
    console.error("[billing] earlier subscriptions not stopped", payment.id, error instanceof Error ? error.message : String(error)),
  );
}

/** The first payment of a subscription, as the gateway's reference names it ("plan-<id>"). */
async function firstPaymentOf(store: DataStore, reference: string | null): Promise<PlanPayment | null> {
  const match = reference ? /^plan-([0-9a-f-]{36})$/i.exec(reference) : null;
  if (!match) return null;
  return (await store.listPlanPayments({ id: match[1], deleted: "with", limit: 1 }))[0] ?? null;
}

/**
 * One renewal period, once: the first payment's copy recorded as paid with
 * the gateway's reference for the period, then delivered (the license or
 * the add-on extended). "already" when that period was recorded and paid
 * before (a webhook sent twice, two triggers at once).
 */
export async function renewOnce(
  deps: SubscriptionDeps,
  subscription: YallappSubscription,
  period: { ref: string; paymentId: string; amountCents: number; currency: string },
): Promise<{ kind: "renewed"; payment: PlanPayment; outcome: DeliveredPlanPayment } | { kind: "already" } | { kind: "no_first_payment" }> {
  // 291.11 Whatever our team deleted from its lists: what the gateway charges is always delivered.
  const first = (await deps.store.listPlanPayments({ id: subscription.firstPaymentId, deleted: "with", limit: 1 }))[0];
  if (!first) return { kind: "no_first_payment" };
  const tokenHash = renewalToken(subscription.provider, period.ref);
  const fresh: PlanPayment = {
    ...first,
    id: newId(),
    appId: subscription.appId ?? first.appId,
    amountCents: period.amountCents,
    currency: period.currency,
    status: "pending",
    tokenHash,
    paymentId: null,
    createdAt: deps.now,
    paidAt: null,
    paymentProvider: subscription.provider,
    providerRef: period.ref.slice(0, 191),
    providerCheckedAt: null,
    // Charged in the subscription's own currency: nothing else was shown.
    shownCents: null,
    shownCurrency: null,
    showOnSite: null,
    method: null,
    // An add-on's renewal extends the add-on its first period started.
    addon: first.addon ? { ...first.addon, renews: subscription.appAddonId ?? first.addon.renews } : first.addon,
    renewalOf: subscription.id,
    deletedAt: null,
    deletedBy: null,
  };
  // Recorded once per period; one recorded by a trigger that stopped before delivering is delivered now.
  const payment = (await deps.store.createRenewalPayment(fresh)) ? fresh : await deps.store.getPlanPaymentByToken(tokenHash);
  if (!payment || payment.status !== "pending") return { kind: "already" };
  if (!(await deps.store.payPlanPayment(payment.id, period.paymentId.slice(0, 64), deps.now))) return { kind: "already" };
  const paid: PlanPayment = { ...payment, status: "paid", paymentId: period.paymentId.slice(0, 64), paidAt: deps.now };
  const outcome = await deps.deliver(paid);
  await deps.store.updateYallappSubscription(subscription.id, { status: "active", failedAt: null, failedRef: null, payUrl: null, updatedAt: deps.now });
  await deps.renewed?.(paid, outcome).catch((error: unknown) => console.error("[billing] renewal notice failed", paid.id, error instanceof Error ? error.message : String(error)));
  return { kind: "renewed", payment: paid, outcome };
}

/**
 * The subscription read back from its gateway: its state, its stop and the
 * end of its paid period kept; with PayPal (`renew`), each cycle paid since
 * the last one recorded is renewed once. Null when the gateway has none.
 */
export async function syncSubscription(deps: SubscriptionDeps, subscription: YallappSubscription, options: { renew?: boolean; /** Counts the periods renewed. */ renewed?: { count: number } } = {}): Promise<YallappSubscription | null> {
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.[deps.account.provider] };
  if (deps.account.provider === "stripe" && subscription.provider === "stripe") {
    const read = await getStripeSubscription(deps.account.keys, subscription.providerRef, request);
    if (!read) return null;
    return keepStripeState(deps, subscription, read);
  }
  if (deps.account.provider !== "paypal" || subscription.provider !== "paypal") return null;
  const read = await getPaypalSubscription(deps.account.keys, subscription.providerRef, request);
  if (!read) return null;
  if (options.renew !== false && read.cyclesCompleted >= 2) {
    // Cycle 1 was the first payment; each later one is a renewal, recorded once by its number.
    for (let cycle = 2; cycle <= read.cyclesCompleted; cycle++) {
      const ref = `${subscription.providerRef}:${cycle}`;
      const done = await renewOnce(deps, subscription, { ref, paymentId: ref, amountCents: subscription.amountCents, currency: subscription.currency });
      if (done.kind === "renewed" && options.renewed) options.renewed.count++;
    }
  }
  const status = paypalStatus(read.status);
  const patch: Partial<YallappSubscription> = {
    status,
    // A cancelled PayPal subscription charges nothing more: the paid period runs to its end.
    cancelAtPeriodEnd: status === "canceled" ? true : subscription.cancelAtPeriodEnd,
    currentPeriodEnd: read.nextBillingAt ?? subscription.currentPeriodEnd,
    updatedAt: deps.now,
  };
  await deps.store.updateYallappSubscription(subscription.id, patch);
  const next = { ...subscription, ...patch };
  // 291.6 Suspended after failed payments: the client is emailed once per suspension, with PayPal's page for their automatic payments.
  if (status === "past_due" && subscription.status !== "past_due") {
    await noteFailure(deps, next, `suspended:${read.cyclesCompleted}`, paypalAutopayUrl(deps.account.keys.sandbox));
    return (await deps.store.getYallappSubscription(subscription.id)) ?? next;
  }
  return next;
}

async function keepStripeState(deps: SubscriptionDeps, subscription: YallappSubscription, read: StripeSubscription): Promise<YallappSubscription> {
  const patch: Partial<YallappSubscription> = {
    status: stripeStatus(read.status),
    cancelAtPeriodEnd: read.cancelAtPeriodEnd || read.status === "canceled",
    currentPeriodEnd: read.currentPeriodEnd ?? subscription.currentPeriodEnd,
    customerRef: read.customer ?? subscription.customerRef,
    updatedAt: deps.now,
  };
  await deps.store.updateYallappSubscription(subscription.id, patch);
  return { ...subscription, ...patch };
}

/** PayPal's page where a payer manages their automatic payments (and pays one that failed). */
export function paypalAutopayUrl(sandbox: boolean): string {
  return `https://www.${sandbox ? "sandbox." : ""}paypal.com/myaccount/autopay/`;
}

/** A failed renewal kept on the subscription; the client emailed once per failure (`ref`). */
async function noteFailure(deps: SubscriptionDeps, subscription: YallappSubscription, ref: string, payUrl: string | null): Promise<void> {
  const again = subscription.failedRef === ref;
  const next: YallappSubscription = { ...subscription, status: "past_due", failedAt: again ? subscription.failedAt : deps.now, failedRef: ref.slice(0, 191), payUrl: payUrl?.slice(0, 1000) ?? null, updatedAt: deps.now };
  await deps.store.updateYallappSubscription(subscription.id, { status: next.status, failedAt: next.failedAt, failedRef: next.failedRef, payUrl: next.payUrl, updatedAt: deps.now });
  if (!again) await deps.failed?.(next).catch((error: unknown) => console.error("[billing] renewal failure email failed", subscription.id, error instanceof Error ? error.message : String(error)));
}

/**
 * 291.4 A Stripe invoice paid: read back with our key; when it renews one
 * of our subscriptions (not its first period, which Checkout paid), one
 * period is recorded and the license or add-on extended, once.
 */
export async function stripeInvoicePaid(deps: SubscriptionDeps, invoiceId: string): Promise<"renewed" | "already" | "first" | "ignored"> {
  if (deps.account.provider !== "stripe") return "ignored";
  const invoice = await getStripeInvoice(deps.account.keys, invoiceId, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
  if (!invoice?.paid || !invoice.subscription || invoice.amountPaidCents === null || !invoice.currency) return "ignored";
  if (invoice.billingReason === "subscription_create") return "first";
  const subscription = (await deps.store.getYallappSubscriptionByRef("stripe", invoice.subscription)) ?? (await recoverStripeSubscription(deps, invoice.subscription));
  if (!subscription) return "ignored";
  const first = (await deps.store.listPlanPayments({ id: subscription.firstPaymentId, deleted: "with", limit: 1 }))[0];
  if (invoice.billingReason === "subscription_create" || first?.paymentId === invoice.id) return "first";
  const done = await renewOnce(deps, subscription, { ref: invoice.id, paymentId: invoice.id, amountCents: invoice.amountPaidCents, currency: invoice.currency });
  // The end of the period it paid for.
  if (invoice.periodEnd) await deps.store.updateYallappSubscription(subscription.id, { currentPeriodEnd: invoice.periodEnd, updatedAt: deps.now });
  return done.kind === "renewed" ? "renewed" : "already";
}

/**
 * A renewal of a Stripe subscription not kept here (its first period's
 * record failed): kept now from what Stripe says, when its reference names a
 * paid payment of ours.
 */
async function recoverStripeSubscription(deps: SubscriptionDeps, subscriptionId: string): Promise<YallappSubscription | null> {
  if (deps.account.provider !== "stripe") return null;
  const read = await getStripeSubscription(deps.account.keys, subscriptionId, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
  const payment = await firstPaymentOf(deps.store, read?.reference ?? null);
  if (!read || !payment || payment.status !== "paid" || payment.paymentProvider !== "stripe") return null;
  const addon = payment.purpose === "addon" && payment.appId ? (await deps.store.listAppAddons({ appId: payment.appId })).find((a) => a.paymentId === payment.id || a.id === payment.addon?.renews) : null;
  return recordSubscription(deps, { payment, subscription: { id: read.id, customer: read.customer }, appAddonId: addon?.id ?? null, appId: payment.appId });
}

/** 291.6 A Stripe renewal that failed: kept on the subscription, and the client emailed Stripe's page to pay it (once per invoice). */
export async function stripeInvoiceFailed(deps: SubscriptionDeps, invoiceId: string): Promise<"noted" | "ignored"> {
  if (deps.account.provider !== "stripe") return "ignored";
  const invoice = await getStripeInvoice(deps.account.keys, invoiceId, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
  if (!invoice || invoice.paid || !invoice.subscription) return "ignored";
  const subscription = await deps.store.getYallappSubscriptionByRef("stripe", invoice.subscription);
  // Its first period is paid on Checkout's page, which says so itself.
  if (!subscription || invoice.billingReason === "subscription_create") return "ignored";
  await noteFailure(deps, subscription, invoice.id, invoice.hostedUrl);
  return "noted";
}

/**
 * 291.6 Stops renewing: Stripe at the end of the paid period, PayPal at
 * once (it charges nothing more). Either way the license or add-on runs to
 * the end of what was paid.
 */
export async function stopRenewing(deps: Pick<SubscriptionDeps, "store" | "account" | "fetcher" | "urls" | "now">, subscription: YallappSubscription): Promise<YallappSubscription> {
  const request = { fetcher: deps.fetcher, baseUrl: deps.urls?.[deps.account.provider] };
  let patch: Partial<YallappSubscription>;
  if (deps.account.provider === "stripe" && subscription.provider === "stripe") {
    const read = await stopStripeSubscription(deps.account.keys, subscription.providerRef, request);
    patch = { status: stripeStatus(read.status), cancelAtPeriodEnd: true, currentPeriodEnd: read.currentPeriodEnd ?? subscription.currentPeriodEnd, updatedAt: deps.now };
  } else if (deps.account.provider === "paypal" && subscription.provider === "paypal") {
    await cancelPaypalSubscription(deps.account.keys, subscription.providerRef, "Stopped from the Yallapp dashboard", request);
    patch = { status: "canceled", cancelAtPeriodEnd: true, updatedAt: deps.now };
  } else {
    throw new Error("The account isn't this subscription's gateway");
  }
  await deps.store.updateYallappSubscription(subscription.id, patch);
  return { ...subscription, ...patch };
}

/** 291.6 Stripe's own billing page for the subscription's customer, to change the card; null for PayPal or without a customer. */
export async function changeCardUrl(deps: Pick<SubscriptionDeps, "account" | "fetcher" | "urls">, subscription: YallappSubscription, returnUrl: string): Promise<string | null> {
  if (deps.account.provider !== "stripe" || subscription.provider !== "stripe" || !subscription.customerRef) return null;
  return stripeBillingPortal(deps.account.keys, { customer: subscription.customerRef, returnUrl }, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe });
}

// 291.4 The webhooks of Yallapp's own Stripe and PayPal accounts.

export interface WebhookAnswer {
  status: number;
  body: Record<string, unknown>;
}

export interface YallappWebhookDeps extends Omit<SubscriptionDeps, "account"> {
  /** The first period: settles its payment as the return from the gateway does (lib/payments/settle.ts settlePlanRecord). */
  settleFirst: (payment: PlanPayment, providerRef: string | null) => Promise<unknown>;
}

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
const text = (value: unknown): string | null => (typeof value === "string" && value !== "" ? value : null);

/**
 * 291.4 One webhook from Yallapp's Stripe account (POST /api/pay/stripe/yallapp):
 * its signature checked on the raw body with the endpoint's signing secret
 * the team saved, then what it names read back from Stripe. 400 for a
 * missing secret or a bad signature (Stripe shows it and retries), 200 once
 * taken in.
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
  const type = text(event.type);
  // An event of the other mode (a test endpoint with live keys): what it names can't be read with these keys.
  if (typeof event.livemode === "boolean" && event.livemode === saved.sandbox) return { status: 200, body: { received: true, ignored: "other_mode" } };
  const object = record(record(event.data)?.object);
  const objectId = text(object?.id);
  const account = await yallappAccountFor(deps.store, "stripe", deps.encryptionKey);
  if (!account || !type || !objectId) return { status: 200, body: { received: true } };
  const sub: SubscriptionDeps = { ...deps, account };
  if (type === "checkout.session.completed") {
    // The first period (or a single payment) of ours: settled as the client's return settles it.
    const payment = await firstPaymentOf(deps.store, text(object?.client_reference_id) ?? text(record(object?.metadata)?.reference));
    if (!payment || payment.paymentProvider !== "stripe") return { status: 200, body: { received: true } };
    await deps.settleFirst(payment, objectId);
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
 * team saved), then the subscription it names read back from PayPal. A paid
 * cycle of a subscription not kept yet is its first period: settled as the
 * client's return settles it.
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
  let verified: boolean;
  try {
    verified = await verifyPaypalWebhook(account.keys, { webhookId: saved.webhookId, headers, event }, { fetcher: deps.fetcher, baseUrl: deps.urls?.paypal });
  } catch (e) {
    // PayPal couldn't say: it sends the webhook again.
    if (e instanceof PaymentError) return { status: 503, body: { error: "unverified" } };
    throw e;
  }
  if (!verified) return { status: 400, body: { error: "invalid_signature" } };
  const type = text(event.event_type);
  const resource = record(event.resource);
  const subscriptionId = type === "PAYMENT.SALE.COMPLETED" ? text(resource?.billing_agreement_id) : type?.startsWith("BILLING.SUBSCRIPTION.") ? text(resource?.id) : null;
  if (!subscriptionId) return { status: 200, body: { received: true } };
  const sub: SubscriptionDeps = { ...deps, account };
  let kept = await deps.store.getYallappSubscriptionByRef("paypal", subscriptionId);
  if (!kept) {
    // Not kept yet: its first period, settled now (it keeps the subscription once paid).
    const payment = await firstPaymentOf(deps.store, text(resource?.custom_id) ?? text(resource?.custom));
    if (payment && payment.paymentProvider === "paypal" && payment.providerRef === subscriptionId) await deps.settleFirst(payment, subscriptionId);
    kept = await deps.store.getYallappSubscriptionByRef("paypal", subscriptionId);
    if (!kept) return { status: 200, body: { received: true } };
  }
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
 * asked about at most once an hour. Never throws for one subscription.
 */
export async function checkDueSubscriptions(deps: {
  store: DataStore;
  now: Date;
  limit: number;
  /** The calls for a subscription, with Yallapp's account of its gateway (lib/billing/subscription-env.ts); null when that account is gone. */
  depsFor: (subscription: YallappSubscription) => Promise<SubscriptionDeps | null>;
}): Promise<{ checked: number; renewed: number; failed: number }> {
  const due = await deps.store.listYallappSubscriptionsDue({ endedBefore: new Date(deps.now.getTime() - CHECK_DUE_EVERY_MS), checkedBefore: new Date(deps.now.getTime() - CHECK_DUE_EVERY_MS), limit: deps.limit });
  let renewed = 0;
  let failed = 0;
  for (const subscription of due) {
    try {
      const sub = await deps.depsFor(subscription);
      if (!sub) continue;
      if (subscription.provider === "stripe" && sub.account.provider === "stripe") {
        const invoices = await listPaidStripeInvoices(sub.account.keys, subscription.providerRef, { fetcher: sub.fetcher, baseUrl: sub.urls?.stripe });
        // Oldest first, so the periods are extended in their order.
        for (const id of [...invoices].reverse()) if ((await stripeInvoicePaid(sub, id)) === "renewed") renewed++;
        await syncSubscription(sub, subscription, { renew: false });
      } else {
        const count = { count: 0 };
        await syncSubscription(sub, subscription, { renewed: count });
        renewed += count.count;
      }
      // Asked about now, whatever the gateway said.
      await deps.store.updateYallappSubscription(subscription.id, { updatedAt: deps.now });
    } catch (error) {
      failed++;
      console.error("[billing] subscription check", subscription.id, error instanceof Error ? error.message : String(error));
    }
  }
  return { checked: due.length, renewed, failed };
}

/** 291.6 The subscriptions an app's page shows: the ones still renewing or stopped with time left, newest first. */
export function shownSubscriptions(subscriptions: YallappSubscription[], now: Date): YallappSubscription[] {
  return subscriptions.filter((s) => s.status !== "incomplete" && (s.status !== "canceled" || (s.currentPeriodEnd !== null && s.currentPeriodEnd.getTime() > now.getTime())));
}

/** 291 Renewals of a year or more are told 7 days before they are charged; monthly and 6-monthly ones aren't. */
export const REMINDED_RENEWAL_MONTHS = [12, 24, 36];
export const RENEWAL_REMINDER_DAYS = 7;

/** The day a renewal is charged, as the notice and the email write it ("29 Dec 2026"). */
export function renewalDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * 291 The frequent job: 7 days before Stripe or PayPal renews a plan or
 * add-on paid for 12, 24 or 36 months, a dashboard notice and an email
 * (`mail`, in the client's language) with the amount, the day and the plan
 * page where it is stopped or the card changed. Once per renewal: the
 * notice's key is the subscription and its period's end, so a stopped one
 * (left out) or a second run sends nothing. Never throws for one subscription.
 */
export async function remindRenewalsSoon(deps: {
  store: DataStore;
  now: Date;
  baseUrl: string;
  limit?: number;
  mail: (subscription: YallappSubscription, notice: OwnerNotice) => Promise<void>;
}): Promise<{ reminded: number }> {
  const { store, now } = deps;
  const soon = await store.listYallappSubscriptionsRenewing({ from: now, to: new Date(now.getTime() + RENEWAL_REMINDER_DAYS * 86_400_000), months: REMINDED_RENEWAL_MONTHS, limit: deps.limit ?? 50 });
  let reminded = 0;
  for (const subscription of soon) {
    try {
      if (!subscription.appId || !subscription.currentPeriodEnd) continue;
      const [app, client] = await Promise.all([store.getAppById(subscription.appId), store.getClientById(subscription.clientId)]);
      if (!app || !client || app.demo) continue;
      const day = renewalDate(subscription.currentPeriodEnd);
      const notice = await store.createOwnerNotice({
        clientId: client.id,
        appId: app.id,
        kind: "renewal_soon",
        dedupeKey: `renewal_soon:${subscription.id}:${subscription.currentPeriodEnd.toISOString()}`.slice(0, 100),
        title: `${appLabel(app)} renews on its own on ${day}`,
        body: `${formatAmount(subscription.amountCents, subscription.currency)} will be charged through ${subscription.provider === "stripe" ? "Stripe" : "PayPal"} on ${day}. To stop the renewal or change the card, do it before then.`,
        linkUrl: renewalsUrl(deps.baseUrl, app.id),
        linkLabel: "See your renewals",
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

/** The dashboard's Plan page at its renewals, for one app (through /dashboard/open, which picks the app). */
export function renewalsUrl(baseUrl: string, appId: string | null): string {
  return `${baseUrl.replace(/\/+$/, "")}/dashboard/open?${new URLSearchParams({ ...(appId ? { app: appId } : {}), to: "renewals" }).toString()}`;
}
