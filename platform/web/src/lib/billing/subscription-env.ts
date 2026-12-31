import "server-only";
import { getDashT } from "@/i18n/dashboard";
import { afterAddonPaid } from "../addons/notify";
import { appLabel } from "../app/label";
import { getStore } from "../data";
import type { DataStore } from "../data/store";
import type { PlanPayment, YallappSubscription } from "../data/types";
import { emailLangOf, sendTemplate } from "../email/send";
import { appUrl, encryptionKey, paymentApiUrls } from "../env";
import { refreshSitesSoon } from "../license/refresh-soon";
import { pushPlanPayment } from "../owner/push";
import { pushOwnerSafely } from "../owner/push-env";
import { settleOtherPurchase, settlePlanRecord } from "../payments/settle";
import { getPlans, yallappAccountFor } from "../settings/platform";
import { isLifetimeEnd } from "./periods";
import { sendPlanPaidMail } from "./plan-mail";
import { deliverPaidPlanPayment, type DeliveredPlanPayment } from "./plan-payment";
import { formatAmount } from "./prices";
import { nextChargeOf, renewalDate, renewalsUrl, type SubscriptionDeps, type YallappWebhookDeps } from "./subscriptions";
import { trialOver } from "./trial";

/**
 * 291.4 What the subscriptions need on the server: delivering a renewal as
 * a card payment is delivered, the client's email and phone after it (the
 * renewal email with its receipt, or the add-on's), and 291.6 the email
 * when a renewal fails, with the link to pay it: Stripe's page for the
 * invoice, or our own Plan page where there is none (PayPal).
 */

/** A renewal delivered: the client's email and phone, and the app's WordPress site told at once. Never fails the renewal. */
async function renewedNotice(store: DataStore, payment: PlanPayment, outcome: DeliveredPlanPayment): Promise<void> {
  const client = await store.getClientById(payment.clientId);
  if (!client) return;
  const app = payment.appId ? await store.getAppById(payment.appId) : null;
  if (outcome.kind === "paid") {
    await pushOwnerSafely((d) => pushPlanPayment(d, client.id, app, formatAmount(payment.amountCents, payment.currency), payment.id));
    await sendPlanPaidMail(store, client, outcome);
  }
  if (outcome.kind === "addon_paid" && app) await afterAddonPaid(store, client, app, outcome.payment, outcome.addon);
  refreshSitesSoon([payment.appId]);
}

/** What renews, in the email's language: "The Pro plan", or the add-on's name. */
async function itemOf(store: DataStore, subscription: YallappSubscription, lang: Parameters<typeof getDashT>[0]): Promise<string> {
  if (subscription.purpose === "plan" && subscription.plan) return getDashT(lang)("license.subscriptionPlan", { plan: (await getPlans(store))[subscription.plan].name });
  const first = (await store.listPlanPayments({ id: subscription.firstPaymentId, deleted: "with", limit: 1 }))[0];
  return first?.addon?.name ?? "";
}

/** 291.6 A failed renewal: the client's email with Stripe's page to pay it, or our Plan page when the gateway has none (PayPal). 320.8 The first charge after a free trial has its own: the app stopped. */
export async function sendRenewalFailedMail(store: DataStore, subscription: YallappSubscription): Promise<void> {
  const client = await store.getClientById(subscription.clientId);
  const user = client ? await store.getUserById(client.userId) : null;
  if (!client || !user) return;
  const app = subscription.appId ? await store.getAppById(subscription.appId) : null;
  const lang = emailLangOf(user);
  const planUrl = renewalsUrl(appUrl(), subscription.appId, subscription.purpose);
  const its = { id: subscription.appId, clientId: client.id };
  const stopped = subscription.purpose === "plan" && (await trialOver(store, its, await store.getLicenseForApp(client.id, its.id), subscription.failedAt ?? new Date()));
  await sendTemplate(
    stopped ? "trial_unpaid" : "renewal_failed",
    user.email,
    {
      name: user.name,
      app_name: app ? appLabel(app) : "Yallapp",
      item: await itemOf(store, subscription, lang),
      // 320 The first charge after a free trial is less the coupon it was started with.
      amount: formatAmount(await nextChargeOf(store, subscription), subscription.currency),
      pay_url: subscription.payUrl ?? planUrl,
      plan_url: planUrl,
    },
    { lang },
  );
}

/** 291 A renewal of 12, 24 or 36 months in 7 days, 298 or the first one at the full price after a coupon's: the client's email with the day, the amount and the page to stop it or change the card. */
export async function sendRenewalSoonMail(store: DataStore, subscription: YallappSubscription): Promise<void> {
  const client = await store.getClientById(subscription.clientId);
  const user = client ? await store.getUserById(client.userId) : null;
  if (!client || !user || !subscription.currentPeriodEnd) return;
  const app = subscription.appId ? await store.getAppById(subscription.appId) : null;
  const lang = emailLangOf(user);
  await sendTemplate(
    "renewal_soon",
    user.email,
    {
      name: user.name,
      app_name: app ? appLabel(app) : "Yallapp",
      item: await itemOf(store, subscription, lang),
      amount: formatAmount(subscription.amountCents, subscription.currency),
      renew_date: renewalDate(subscription.currentPeriodEnd),
      provider: subscription.provider === "stripe" ? "Stripe" : "PayPal",
      plan_url: renewalsUrl(appUrl(), subscription.appId, subscription.purpose),
    },
    { lang },
  );
}

/** 298 A subscription cancelled on the dashboard: the client's email, to keep, that nothing more is charged and until when what they paid for runs. */
export async function sendSubscriptionCancelledMail(store: DataStore, subscription: YallappSubscription, until: Date | null): Promise<void> {
  const client = await store.getClientById(subscription.clientId);
  const user = client ? await store.getUserById(client.userId) : null;
  if (!client || !user) return;
  const app = subscription.appId ? await store.getAppById(subscription.appId) : null;
  const lang = emailLangOf(user);
  await sendTemplate(
    "subscription_cancelled",
    user.email,
    {
      name: user.name,
      app_name: app ? appLabel(app) : "Yallapp",
      item: await itemOf(store, subscription, lang),
      provider: subscription.provider === "stripe" ? "Stripe" : "PayPal",
      until_line: until && !isLifetimeEnd(until) ? `${getDashT(lang)("addons.email.runsUntil", { date: renewalDate(until) })}\n\n` : "",
      plan_url: renewalsUrl(appUrl(), subscription.appId, subscription.purpose),
    },
    { lang },
  );
}

/** Giving a paid renewal and telling its client: no gateway is asked, so 291.12 the frequent job finishes one left half way with it (undelivered.ts). */
export function renewalDelivery(store: DataStore, now: Date): Required<Pick<SubscriptionDeps, "deliver" | "renewed">> {
  const key = encryptionKey();
  return {
    deliver: (payment) => deliverPaidPlanPayment({ store, now, encryptionKey: key, urls: paymentApiUrls() }, payment),
    renewed: (payment, outcome) => renewedNotice(store, payment, outcome),
  };
}

/** The parts every subscription call shares, without the gateway's account. */
function baseDeps(store: DataStore): Omit<SubscriptionDeps, "account"> {
  const now = new Date();
  return {
    store,
    urls: paymentApiUrls(),
    now,
    encryptionKey: encryptionKey(),
    ...renewalDelivery(store, now),
    failed: (subscription) => sendRenewalFailedMail(store, subscription),
  };
}

/** The webhooks' needs (lib/billing/subscriptions.ts handleYallappStripeWebhook and handleYallappPaypalWebhook). */
export async function yallappWebhookDeps(): Promise<YallappWebhookDeps> {
  const store = await getStore();
  return {
    ...baseDeps(store),
    settleFirst: (payment, providerRef) => settlePlanRecord(store, payment, { provider: payment.paymentProvider ?? "stripe", providerRef }),
    // 291.12 A Studio Market template or a Community course, which its own reference names.
    settleOther: (reference, sessionId) => settleOtherPurchase(store, reference, { provider: "stripe", providerRef: sessionId }),
  };
}

/** A subscription's calls with Yallapp's account of its gateway; null when that account is gone. */
export async function subscriptionDeps(store: DataStore, subscription: Pick<YallappSubscription, "provider">): Promise<SubscriptionDeps | null> {
  const account = await yallappAccountFor(store, subscription.provider, encryptionKey()).catch(() => null);
  return account ? { ...baseDeps(store), account } : null;
}
