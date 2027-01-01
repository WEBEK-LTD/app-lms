"use server";

import { redirect } from "next/navigation";
import { clientFor, requestIp, TEAM_CANT_PAY } from "@/lib/auth/session";
import { cardPlans, readBilling, startPlanPayment, activateWithFreeCoupon } from "@/lib/billing/plan-payment";
import { COUPON_CHECK_LIMIT, CouponUsedUpError, findCoupon, type CouponCheck } from "@/lib/billing/coupons";
import { sendPlanPaidMail } from "@/lib/billing/plan-mail";
import { priceView } from "@/lib/billing/display";
import { formatMoney, loweredOffer, offerFor } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { PaymentError } from "@/lib/payments/errors";
import { isYallappProvider } from "@/lib/payments/provider";
import type { YallappProviderId } from "@/lib/data/types";
import { explainPaymentError } from "@/lib/payments/explain";
import { callbackUrls } from "@/lib/payments/routes";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getPlans, platformSetting, yallappBilling, yallappPlanAccount } from "@/lib/settings/platform";
import { packOffers, renewablePacks } from "@/lib/media/packs";
import { featureOn, getSwitches } from "@/lib/switches";
import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { licensePath } from "@/lib/studio/section";
import { cancelScheduledPlan, currentPlanId, lifetimeLocked, NEXT_PLAN_PAID_ERROR, PLAN_CHANGED_ERROR, planPaymentRefusal } from "@/lib/billing/plan-change";
import { scheduleDowngradeOf } from "@/lib/billing/subscriptions";
import { licenseForCoupon, trialFor } from "@/lib/billing/trial";
import { isPeriodKey, paymentMonthsOf } from "@/lib/billing/periods";
import { isPlan, planFamily, planFitsSection, planPayableFor, planPeriodOr, planPeriods, planPriceOf } from "@/lib/plans";
import { mayUseRegularEditor, planFamilyFor, REGULAR_PLAN_CLOSED, RegularPlanClosedError } from "@/lib/regular-editor";

/**
 * The client pays the current app's plan by card: off to the provider's payment
 * page (or, with a coupon for the whole price, activated at once). The
 * payment activates or extends that app only.
 */
export async function payPlanAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  // 132.110 Our team in a client's account doesn't pay in the client's name: the admin activates or records a transfer.
  if (context.staff) return { message: TEAM_CANT_PAY };
  if (context.client.status === "suspended") return { message: "This account is suspended. Message us on WhatsApp." };
  const values: Record<string, string> = {};
  for (const name of ["plan", "period", "city", "address", "coupon", "renewStorage", "showOnSite", "gateway", "trial"]) values[name] = String(formData.get(name) ?? "").trim();
  // The form names the app it was shown for: never pay for another app because the switcher changed in another tab.
  if (String(formData.get("appId") ?? "") !== (context.app?.id ?? "")) {
    return { message: "You switched to another app in the meantime. Reload the page and check which app you're paying for.", values };
  }
  const store = await getStore();
  // 92.6 A client under an active agency pays its agency (its plan page shows how), never Yallapp.
  if (context.client.agencyId && (await store.getAgency(context.client.agencyId))?.status === "active") {
    return { message: "Your plan is paid through your agency. Choose it on this page, under your agency's prices.", values };
  }
  const plans = await getPlans(store);
  const plan = isPlan(values.plan) ? plans[values.plan] : null;
  // 133 The period the client chose, one the plan offers (its main one when none was sent).
  if (values.period && !isPeriodKey(values.period)) return { errors: { plan: "Choose how long you pay for." }, values };
  const period = plan ? (isPeriodKey(values.period) ? values.period : planPeriodOr(plan, null)) : null;
  const price = plan && period ? planPriceOf(plan, period) : null;
  if (!plan || !period) return { errors: { plan: "Choose a plan." }, values };
  if (!price) return { errors: { plan: "Choose how long you pay for." }, values };
  // 133 A lifetime plan is changed by the team.
  if (lifetimeLocked(context.license)) return { message: "Your plan is for life. Message us on WhatsApp to change it.", values };
  // 103R A Studio project is paid on a Studio plan the team offers, a regular app on a regular plan; 133 an archived plan only by the apps on it.
  const current = context.license ? currentPlanId(context.license, new Date()) : null;
  // 323 Before the first app: a regular plan, or Studio's for an account that makes Studio projects only.
  const family = await planFamilyFor(store, context);
  if (family === "studio" && planFamily(plan.id) === "regular" && !(await mayUseRegularEditor(store, context.client, context.apps))) return { errors: { plan: REGULAR_PLAN_CLOSED }, values };
  if (!planFitsSection(plan.id, family) || !planPayableFor(plan, current)) return { errors: { plan: "Choose a plan." }, values };
  // 291.12 Nor a third plan while a lower one, already paid, waits for its day.
  const refusal = planPaymentRefusal(context.license, plan, plans, new Date());
  if (refusal) return { errors: { plan: refusal }, values };
  // 11.5 Switches: card payments can be switched off, for everyone or per plan.
  if (!featureOn(await getSwitches(store), "plan_card_payments", plan.id)) {
    return { message: "Card payments aren't available for this plan. Message us on WhatsApp to pay.", values };
  }
  // 52 Yallapp's account with the gateway the team chose for its plans (Kashier unless set otherwise);
  // 291.3 the way to pay the client chose among those the team turned on (Stripe, PayPal, pounds).
  const account = await yallappPlanAccount(store, encryptionKey(), context.user, gatewayOf(values.gateway));
  if (!account) return { message: "Card payments aren't available right now. Message us on WhatsApp to pay.", values };
  const billing = readBilling(values, account.provider);
  if (!billing.ok) return { errors: billing.errors, values };
  const view = await priceView(store, context.client, { fresh: true });
  // 52 Charged in pounds through Kashier wherever the client is; shown in dollars outside Egypt.
  let offer = offerFor(price, view.display, account.provider, view.egpPerUsd);
  if (!offer || !cardPlans(plans, account.provider, view.egpPerUsd).some((p) => p.id === plan.id)) {
    return { message: "This plan can't be paid by card right now. Message us on WhatsApp to pay.", values };
  }
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, context.client.id, now)).allowed) {
    return { message: "Too many payment attempts. Try again in an hour, or message us on WhatsApp.", values };
  }
  // The price comes from the plan and the coupon here, never from the browser.
  let coupon: Extract<CouponCheck, { ok: true }> | undefined;
  if (values.coupon) {
    const check = await findCoupon(store, { code: values.coupon, plan, months: paymentMonthsOf(period), charged: offer.charged, client: context.client, license: await licenseForCoupon(store, { id: context.app?.id ?? null, clientId: context.client.id }, context.license), now });
    if (!check.ok) return { errors: { coupon: check.error }, values };
    coupon = check;
  }
  // 51 The app's storage packs renewed with the plan, when the owner left them ticked: for the plan's months, charged with it.
  // 133 Not with a lifetime payment: a pack runs month by month.
  const storagePacks =
    values.renewStorage === "on" && context.app && period !== "lifetime"
      ? renewablePacks(await store.listStoragePacks(context.app.id), packOffers((await platformSetting(store, "storagePacks", { fresh: true }))?.value), {
          provider: account.provider,
          view,
          months: paymentMonthsOf(period),
          now,
        })
      : null;
  // The coupon is for the plan only: with packs to pay, the card payment still goes ahead.
  if (coupon && coupon.amountCents === 0 && !storagePacks) {
    let outcome: Awaited<ReturnType<typeof activateWithFreeCoupon>>;
    try {
      outcome = await activateWithFreeCoupon({
        store,
        client: context.client,
        app: context.app,
        plan,
        period,
        coupon,
        charged: offer.charged,
        encryptionKey: encryptionKey(),
        now,
        showOnSite: values.showOnSite === "on",
        urls: paymentApiUrls(),
      });
    } catch (e) {
      // 70 Its last use went to another payment a moment ago.
      if (e instanceof CouponUsedUpError) return { errors: { coupon: e.message }, values };
      if (e instanceof RegularPlanClosedError) return { errors: { plan: e.message }, values };
      throw e;
    }
    // 291.12 Recorded and not given yet: the frequent job goes on with it and tells the client then.
    if (outcome) await sendPlanPaidMail(store, context.client, outcome);
    redirect(licensePath(context.app, `?payment=${outcome ? "paid" : "pending"}`));
  }
  if (coupon) offer = loweredOffer(offer, coupon.amountCents);
  // 320 The account's first plan by Stripe: some days free, then this price. Not with storage packs, which are paid today.
  const trialDays = storagePacks ? 0 : await trialFor(store, { client: context.client, period, provider: account.provider });
  // The page offered free days the account had meanwhile (another tab, another app): drawn again with the price, never charged instead.
  if (values.trial && !trialDays) {
    revalidatePath("/dashboard", "layout");
    return { message: "Your account already had its free trial, so this plan is paid now. Check the price, then press again.", values };
  }
  let url: string;
  try {
    url = await startPlanPayment({
      store,
      account,
      urls: paymentApiUrls(),
      now,
      client: context.client,
      app: context.app,
      user: context.user,
      plan,
      period,
      billing: billing.billing,
      ip: await requestIp(),
      callbackUrls: (token) => callbackUrls(appUrl(), "plan", account.provider, token),
      coupon,
      offer,
      storagePacks,
      showOnSite: values.showOnSite === "on",
      trialDays,
    });
  } catch (e) {
    if (e instanceof PaymentError) return { message: `The payment couldn't start: ${explainPaymentError(account.provider, e, { whose: "yallapp" })}`, values };
    if (e instanceof CouponUsedUpError) return { errors: { coupon: e.message }, values };
    if (e instanceof RegularPlanClosedError) return { errors: { plan: e.message }, values };
    throw e;
  }
  redirect(url);
}

export interface CouponState {
  /** The code as applied, upper case. */
  code?: string;
  error?: string;
  /** "20% off" and the price per plan with the coupon. */
  message?: string;
  /**
   * 52 In the client's currency; `charge`: the line about the charge in pounds, when the price shows in dollars. 133 By "plan:period".
   * 296 `usd`: both in US cents, for the currency the client looks at; null for a price in pounds.
   */
  prices?: Record<string, { price: string; was: string; usd: { price: number; was: number } | null; free: boolean; charge: string | null }>;
}

/** 291.3 The way to pay sent by the form (a gateway's id), or null for the default one. */
function gatewayOf(value: string | undefined): YallappProviderId | null {
  const v = (value ?? "").trim();
  return isYallappProvider(v) ? v : null;
}

/** Shows what a coupon takes off each plan the client can pay by card; the payment checks it again. */
export async function checkCouponAction(_: CouponState, formData: FormData): Promise<CouponState> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  const code = String(formData.get("coupon") ?? "").trim();
  if (!code) return { error: "Enter a coupon code." };
  const store = await getStore();
  const now = new Date();
  if (!(await hitRateLimit(store, COUPON_CHECK_LIMIT, context.client.id, now)).allowed) {
    return { error: "Too many coupon codes tried. Try again in an hour." };
  }
  // 52 The prices as the form shows them: the client's currency, lowered from the charge in pounds.
  // 291.3 With the way to pay chosen on the form: dollars on Stripe and PayPal, pounds on Kashier and Fawaterk.
  const [{ planProvider: defaultProvider }, view, chosenAccount] = await Promise.all([
    yallappBilling(store, { fresh: true }),
    priceView(store, context.client, { fresh: true }),
    yallappPlanAccount(store, encryptionKey(), context.user, gatewayOf(String(formData.get("gateway") ?? ""))),
  ]);
  const planProvider = chosenAccount?.provider ?? defaultProvider;
  // 103R The plans of the app's family the clients may see (a regular app's before the first app, 323 or Studio's when it's all the account may have).
  const family = await planFamilyFor(store, context);
  const current = context.license ? currentPlanId(context.license, now) : null;
  const all = await getPlans(store);
  const plans = cardPlans(all, planProvider, view.egpPerUsd).filter((p) => planFitsSection(p.id, family) && planPayableFor(p, current) && !planPaymentRefusal(context.license, p, all, now));
  // 320 The app's trial isn't a payment.
  const license = await licenseForCoupon(store, { id: context.app?.id ?? null, clientId: context.client.id }, context.license);
  const prices: NonNullable<CouponState["prices"]> = {};
  let firstError: string | undefined;
  // 133 Each period of each plan.
  for (const plan of plans) {
    for (const { key, price } of planPeriods(plan)) {
      const offer = offerFor(price, view.display, planProvider, view.egpPerUsd);
      if (!offer) continue;
      const check = await findCoupon(store, { code, plan, months: paymentMonthsOf(key), charged: offer.charged, client: context.client, license, now });
      if (!check.ok) {
        firstError ??= check.error;
        continue;
      }
      const lowered = loweredOffer(offer, check.amountCents);
      const usd = lowered.shown.currency === "USD" && offer.shown.currency === "USD" ? { price: lowered.shown.cents, was: offer.shown.cents } : null;
      prices[`${plan.id}:${key}`] = { price: formatMoney(lowered.shown), was: formatMoney(offer.shown), usd, free: check.amountCents === 0, charge: lowered.line };
    }
  }
  if (!Object.keys(prices).length) return { error: firstError ?? "This coupon code isn't valid." };
  const applies = plans.filter((p) => Object.keys(prices).some((k) => k.startsWith(`${p.id}:`))).map((p) => p.name);
  return {
    code: code.toUpperCase(),
    prices,
    message: `Coupon applied${applies.length < plans.length ? ` to ${applies.join(" and ")}` : ""}. The new price is what you pay.`,
  };
}

// 13.3 Plan changes without paying now

/** 291.12 What the page says (`?plan_change=`) when a change wasn't made: the next plan is paid already, the plan changed meanwhile, or it isn't possible. */
const notDone = (error: string) => (error === NEXT_PLAN_PAID_ERROR ? "paid" : error === PLAN_CHANGED_ERROR ? "changed" : "refused");

/** The form names the app it was shown for; never change another app because the switcher moved in another tab. */
async function contextFor(formData: FormData) {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  if (String(formData.get("appId") ?? "") !== (context.app?.id ?? "")) redirect(licensePath(context.app, "?plan_change=switched#change-plan"));
  return context;
}

/**
 * A lower plan from the end of the paid period: no days are lost, nothing is
 * charged now. 291.12 A plan that renews on its own stops doing it, and the
 * page says so (`?plan_change=scheduled_stopped`): the lower plan is the
 * client's to pay by that day.
 */
export async function scheduleDowngradeAction(formData: FormData): Promise<void> {
  const context = await contextFor(formData);
  const to = String(formData.get("plan") ?? "");
  if (!context.license || !isPlan(to) || context.client.status === "suspended") redirect(licensePath(context.app, "#change-plan"));
  const store = await getStore();
  if (!planFitsSection(to, await planFamilyFor(store, context))) redirect(licensePath(context.app, "?plan_change=refused#change-plan"));
  const result = await scheduleDowngradeOf({ store, now: new Date(), encryptionKey: encryptionKey(), urls: paymentApiUrls() }, context.license, to);
  if (result.ok) {
    const plans = await getPlans(store);
    await recordStaffChange(context, `Scheduled a move to the ${plans[to].name} plan when the current period ends${result.stopped ? ", and stopped the current plan's automatic renewal" : ""}`);
  }
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?plan_change=${!result.ok ? notDone(result.error) : result.stopped ? "scheduled_stopped" : "scheduled"}#change-plan`));
}

/** Keeps the current plan: drops a scheduled downgrade, 291.12 unless it's paid already. */
export async function cancelScheduledPlanAction(formData: FormData): Promise<void> {
  const context = await contextFor(formData);
  const result = context.license ? await cancelScheduledPlan(await getStore(), context.license, new Date()) : null;
  if (result?.ok) await recordStaffChange(context, "Kept the current plan (dropped a scheduled plan change)");
  revalidatePath("/dashboard", "layout");
  redirect(licensePath(context.app, `?plan_change=${result && !result.ok ? notDone(result.error) : "kept"}#change-plan`));
}

/** Closes an owner notice on the dashboard (13.2, 13.4). Only the client's own. */
export async function dismissNoticeAction(formData: FormData): Promise<void> {
  const context = await clientFor("settings");
  if (!context) redirect("/sign-in");
  const id = Number(formData.get("id"));
  if (Number.isSafeInteger(id) && id > 0) {
    const store = await getStore();
    // 60 Only a notice of an app this person may use.
    const notice = (await store.listOwnerNotices({ clientId: context.client.id, open: true, limit: 100 })).find((n) => n.id === id);
    if (notice && context.apps.some((a) => a.id === notice.appId)) await store.updateOwnerNotice(context.client.id, id, { dismissedAt: new Date() });
  }
  revalidatePath("/dashboard", "layout");
}
