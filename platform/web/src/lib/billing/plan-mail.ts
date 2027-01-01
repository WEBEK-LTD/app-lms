import "server-only";
import { formatDate } from "@/components/ui";
import { activationEmail, appLabel, usesPlugin } from "../app/label";
import type { DataStore } from "../data/store";
import { emailLangOf, sendTemplate } from "../email/send";
import { getDashT } from "@/i18n/dashboard";
import type { Lang } from "@/i18n/config";
import { appUrl } from "../env";
import { getPlans } from "../settings/platform";
import type { PlanPaymentOutcome } from "./plan-payment";
import { formatAmount } from "./prices";
import { nextChargeOf, renewalDate, renewalsUrl } from "./subscriptions";
import { planTrial } from "./trial";
import { PROVIDER_NAME } from "../payments/provider";
import { planReceiptPdf, receiptAttachment } from "../receipts/service";
import type { Client, PlanPayment, User, YallappSubscription } from "../data/types";
import { isLifetimeEnd, periodOfMonths } from "./periods";
import { notifyWebsiteOwed } from "../occasions/websites";
import { neededOncePaid } from "../contracts/auto";
import { afterPaidForContract } from "../contracts/auto-env";

/** 133 A plan payment's period, in the email's language: "6 months", "Lifetime". */
const EMAIL_PERIOD = { "1": "addons.email.p1", "6": "addons.email.p6", "12": "addons.email.p12", "24": "addons.email.p24", "36": "addons.email.p36", lifetime: "addons.email.lifetime" } as const;

/** The period a trial's first charge pays for, in the email's language: "1 year". */
function chargedPeriod(months: number, lang: Lang): string {
  const key = periodOfMonths(months);
  return key ? getDashT(lang)(EMAIL_PERIOD[key]) : "";
}

/** What both of a free trial's emails say: the app, the plan, the day it ends and what is charged then. Null when its subscription isn't known. */
async function trialValues(store: DataStore, subscription: YallappSubscription, client: Client, user: User) {
  const lang = emailLangOf(user);
  if (!subscription.plan || !subscription.currentPeriodEnd) return null;
  return {
    name: user.name,
    app_name: appLabel(subscription.appId ? await store.getAppById(subscription.appId) : null),
    plan: (await getPlans(store))[subscription.plan].name,
    end_date: renewalDate(subscription.currentPeriodEnd),
    amount: formatAmount(await nextChargeOf(store, subscription), subscription.currency),
    period: chargedPeriod(subscription.months, lang),
    plan_url: renewalsUrl(appUrl(), subscription.appId, "plan"),
  };
}

/** 320 An account's free trial started: until when it's free, what is charged then and where it's cancelled. No receipt: nothing was paid. Never fails the trial. */
export async function sendTrialStartedMail(store: DataStore, client: Client, outcome: Extract<PlanPaymentOutcome, { kind: "paid" }>): Promise<void> {
  const [user, subscriptions] = await Promise.all([store.getUserById(client.userId), store.listYallappSubscriptions({ clientId: client.id, limit: 50 })]);
  const subscription = subscriptions.find((s) => s.firstPaymentId === outcome.payment.id);
  // One stopped already (our team gave the app a plan meanwhile) charges nothing, so there's nothing to tell.
  if (!user || !subscription || subscription.cancelAtPeriodEnd || subscription.stopAskedAt || subscription.status !== "active") return;
  const values = await trialValues(store, subscription, client, user);
  if (!values) return;
  const lang = emailLangOf(user);
  const t = getDashT(lang);
  const { app } = outcome.activation;
  await sendTemplate(
    "trial_started",
    user.email,
    {
      ...values,
      hold_line: (await planTrial(store)).publishing ? "" : `${t("emails.trialHold")}\n\n`,
      key_line: usesPlugin(app) ? `${t("emails.licenseKey", { key: outcome.activation.licenseKey })}\n\n` : "",
      dashboard_url: `${appUrl()}/dashboard`,
    },
    { lang },
  ).catch((error: unknown) => console.error("[mail] trial email failed", error));
}

/** 320 Two days before a free trial ends (subscriptions.ts remindTrialsEnding). */
export async function sendTrialEndingMail(store: DataStore, subscription: YallappSubscription): Promise<void> {
  const client = await store.getClientById(subscription.clientId);
  const user = client ? await store.getUserById(client.userId) : null;
  const values = client && user ? await trialValues(store, subscription, client, user) : null;
  if (user && values) await sendTemplate("trial_ending", user.email, values, { lang: emailLangOf(user) });
}

/** 52 "Paid: EGP 1,500 (about $30) by card through Kashier." and the receipt, for the activation and renewal emails; 56 in the email's language. */
export function paymentLine(payment: PlanPayment, base: string, lang: Lang = "en"): string {
  const t = getDashT(lang);
  // 133 Which period a plan was paid for, when it isn't a month or a year (those read as before).
  const key = payment.purpose === "plan" || !payment.purpose ? periodOfMonths(payment.months) : null;
  const period = key && key !== "1" && key !== "12" ? `${t("addons.email.periodLine", { period: t(EMAIL_PERIOD[key]) })}\n` : "";
  const receipt = `${period}${t("emails.receipt", { url: `${base}/dashboard/license/receipts/${payment.id}` })}\n\n`;
  if (payment.amountCents === 0) return `${t("emails.paidCoupon")}\n${receipt}`;
  const amount = formatAmount(payment.amountCents, payment.currency);
  // 95.2 A bank transfer the team recorded.
  if (payment.method === "bank_transfer") return `${t("emails.paidBank", { amount })}\n${receipt}`;
  const provider = PROVIDER_NAME[payment.paymentProvider ?? "iyzico"];
  const paid =
    payment.shownCents && payment.shownCurrency && payment.shownCurrency !== payment.currency
      ? t("emails.paidAbout", { amount, shown: formatAmount(payment.shownCents, payment.shownCurrency), provider })
      : t("emails.paid", { amount, provider });
  return `${paid}\n${receipt}`;
}

/** After an app's plan is paid (by card, free with a coupon, or 95.2 by a bank transfer the team recorded): the activation or renewal email, naming the app. Never fails the payment. */
export async function sendPlanPaidMail(store: DataStore, client: Client, outcome: Extract<PlanPaymentOutcome, { kind: "paid" }>): Promise<void> {
  const user = await store.getUserById(client.userId);
  if (!user) return;
  // 238 A plan payment always names its plan; a Yalla LMS & theme purchase never comes here.
  if (!outcome.payment.plan) return;
  const plan = (await getPlans(store))[outcome.payment.plan].name;
  const lang0 = emailLangOf(user);
  // 133 A lifetime plan has no last day.
  const until = isLifetimeEnd(outcome.activeUntil) ? getDashT(lang0)("addons.email.forLife") : formatDate(outcome.activeUntil);
  const dashboard = `${appUrl()}/dashboard`;
  const appName = appLabel(outcome.activation.app);
  const lang = emailLangOf(user);
  const payment_line = paymentLine(outcome.payment, appUrl(), lang);
  // 71 The receipt as a PDF, in the client's language; without it if it can't be made.
  const attachments = await receiptAttachment(() => planReceiptPdf(store, outcome.payment, lang));
  await (
    outcome.activation.created
      ? sendTemplate(
          activationEmail(outcome.activation.app),
          user.email,
          {
            name: user.name,
            app_name: appName,
            plan,
            active_until: until,
            license_key: outcome.activation.licenseKey,
            dashboard_url: dashboard,
            payment_line,
          },
          { lang, attachments },
        )
      : sendTemplate("plan_renewed", user.email, { name: user.name, app_name: appName, plan, active_until: until, dashboard_url: dashboard, payment_line }, { lang, attachments })
  ).catch((error: unknown) => console.error("[mail] payment email failed", error));
  // 253 A New Year code on it: the team is told a website is owed (Admin › Occasions lists them).
  await notifyWebsiteOwed(store, client, outcome.payment).catch((error: unknown) => console.error("[occasions] website owed notice failed", error));
  // 254 The account's automatic contract: made at the first paid plan, a new version when its services change (never fails the payment).
  // 317.13 One marked "Not needed" (a free or a test account) that pays for the first time is a customer now.
  await neededOncePaid(store, client.id, outcome.payment, new Date()).catch((error: unknown) => console.error("[contracts] back to needed failed", error));
  await afterPaidForContract(store, client.id);
}
