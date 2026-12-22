import { activateClient, type ActivationOutcome } from "../admin/clients";
import { applyPaidYalla, type YallaApplied } from "../yalla/payment";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, Client, PlanPayment, StoragePack, User } from "../data/types";
import { applyPaidPacks } from "../media/packs";
import { noteMilestones } from "../milestones/record";
import { PaymentError } from "../payments/errors";
import { confirmCheckout, PROVIDER_NAME, providerTakes, startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { mainPeriodOf, planPriceOf, type Plan, type PlanInfo } from "../plans";
import { paymentMonthsOf, periodLabel, type PeriodKey } from "./periods";
import { applyPaidAddon } from "../addons/payment";
import type { AppAddon } from "../addons/types";
import { getPlans } from "../settings/platform";
import { couponClaimLimits, CouponUsedUpError, redemptionOf, type CouponCheck } from "./coupons";
import { BUNDLE_ONE_USE_ERROR } from "../occasions";
import { planChangeFor, type PlanChange } from "./plan-change";
import type { StorageRenewal } from "../media/packs";
import { chargedPrice, formatAmount, shownOf, sumOffers, type Money, type Offer } from "./prices";
import { creditTopUp, topUpPayment } from "../agencies/billing";
import { afterPlanPaid, recordSubscription, renewsBy } from "./subscriptions";
import { paypalPlanFor } from "./paypal-plans";
import type { Agency } from "../data/types";

/**
 * Clients pay an app's Yallapp plan by card on the provider's page (37
 * iyzico, Kashier, Fawaterk, Stripe or PayPal, as the team chose), into Yallapp's own
 * merchant account. Each payment is for one app (the dashboard's current
 * app): a confirmed payment activates that app, or extends its license from
 * its current end date (or from today when it ended). Other apps of the
 * account are unchanged.
 *
 * 52 The plan's price is in Egyptian pounds and Kashier charges it in
 * pounds, wherever the client is; outside Egypt the client saw dollars,
 * kept on the payment for the receipt (lib/billing/prices.ts).
 */

export interface BillingDetails {
  city: string;
  address: string;
}

/**
 * Plans with a price (not "On request"), the ones clients can pay online;
 * 52 with a gateway, only those it can charge (iyzico charges dollars, so
 * it needs a dollar price: by hand or at the rate).
 */
export function cardPlans(plans: Record<Plan, PlanInfo>, provider?: PaymentAccount["provider"], egpPerUsd: number | null = null): PlanInfo[] {
  return Object.values(plans).filter((p) => {
    const price = planPriceOf(p);
    if (!price) return false;
    if (!provider) return true;
    const charged = chargedPrice(price, provider, egpPerUsd);
    return charged !== null && providerTakes(provider, charged.currency);
  });
}

export function readBilling(input: Record<string, unknown>): { ok: true; billing: BillingDetails } | { ok: false; errors: Record<string, string> } {
  const text = (name: string, max: number) => (typeof input[name] === "string" ? (input[name] as string).trim().slice(0, max) : "");
  const errors: Record<string, string> = {};
  const city = text("city", 60);
  const address = text("address", 300);
  if (city.length < 2) errors.city = "Enter your city.";
  if (address.length < 8) errors.address = "Enter your billing address.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, billing: { city, address } };
}

export { extendedUntil } from "./plan-change";

interface Deps {
  store: DataStore;
  /** 37 Yallapp's account: for a new payment the chosen provider's, for a started one the provider it started with. */
  account: PaymentAccount;
  fetcher?: typeof fetch;
  /** The providers' addresses in tests. */
  urls?: ProviderUrls;
  now: Date;
}

/** Records the payment and starts it on the provider's page; returns the page to send the client to. */
export async function startPlanPayment(
  deps: Deps & {
    client: Client;
    /** The app whose plan is paid; null before the account's first app (creating it takes the payment). */
    app?: Pick<App, "id"> | null;
    user: User;
    plan: PlanInfo;
    /** 133 The period paid for (one the plan offers); its main one without. */
    period?: PeriodKey;
    billing: BillingDetails;
    ip: string;
    /** Where the provider sends the client back, and posts its webhook (lib/payments/routes.ts). */
    callbackUrls: (token: string) => { returnUrl: string; webhookUrl: string | null };
    /** 11.6: a coupon checked for this client and plan (checkCoupon); `offer` is already its lowered price. */
    coupon?: Extract<CouponCheck, { ok: true }>;
    /** 52 What is charged for the plan (pounds with Kashier), and what the client saw (dollars outside Egypt); with a coupon, its lowered price. */
    offer: Pick<Offer, "charged" | "shown">;
    /** 51 Storage packs renewed with the plan (lib/media/packs.ts › renewablePacks), added to the price; the coupon is for the plan only. */
    storagePacks?: StorageRenewal | null;
    /** The client ticked "Show my first name and plan on Yallapp's website" (off by default). */
    showOnSite?: boolean;
    /** 92.5 Its agency pays it, at the agency's price (`offer`): `user` and `payer` are the agency's person and account. */
    agency?: { id: string; payer: Client } | null;
  },
): Promise<string> {
  const { client, user, plan, coupon, account, offer } = deps;
  const period = deps.period ?? mainPeriodOf(plan);
  if (!planPriceOf(plan, period)) throw new Error("This plan has no card price for this period");
  if (coupon && offer.charged.cents !== coupon.amountCents) throw new Error("The offer isn't the coupon's price");
  const packs = deps.storagePacks?.lines ?? [];
  // 51 The packs' charges (and shown prices) add to the plan's.
  const total = deps.storagePacks ? sumOffers([{ ...offer, line: null }, deps.storagePacks.offer]) : offer;
  if (total.charged.cents <= 0) throw new Error("A free payment doesn't go to the provider");
  const token = randomToken(24);
  const payment: PlanPayment = {
    id: newId(),
    clientId: client.id,
    appId: deps.app?.id ?? null,
    plan: plan.id,
    months: paymentMonthsOf(period),
    amountCents: total.charged.cents,
    currency: total.charged.currency,
    status: "pending",
    tokenHash: sha256Hex(token),
    paymentId: null,
    createdAt: deps.now,
    paidAt: null,
    paymentProvider: account.provider,
    providerRef: null,
    ...shownOf(total),
    purpose: "plan",
    storagePacks: packs.length ? packs : null,
    // The website's live activity card: only with the client's consent.
    showOnSite: deps.showOnSite === true ? true : null,
    // 92.5 Its agency's payment: never on the website's live activity card.
    ...(deps.agency ? { agencyId: deps.agency.id, showOnSite: null } : {}),
  };
  const payer = deps.agency?.payer ?? client;
  const name = `Yallapp ${plan.name} (${periodLabel(period).toLowerCase()})`;
  const planCents = offer.charged.cents;
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  // 291.4 Renewed by Stripe (291.5 or PayPal, monthly and yearly) each period until stopped; a coupon's price or an agency's payment is for one period.
  const recurring = renewsBy(account.provider, payment.months, { coupon: Boolean(coupon), agency: Boolean(deps.agency) })
    ? {
        months: payment.months,
        paypalPlanId:
          account.provider === "paypal"
            ? await paypalPlanFor(deps.store, account, { item: `plan-${plan.id}`, name, months: payment.months, cents: payment.amountCents, currency: payment.currency }, { fetcher: deps.fetcher, urls: deps.urls, now: deps.now })
            : null,
      }
    : null;
  // 37 The payment is recorded once the provider has started it, with the provider's reference to read it back.
  const started = await startCheckout(
    account,
    {
      reference: `plan-${payment.id}`,
      amountCents: payment.amountCents,
      currency: payment.currency,
      description: name,
      lines: [
        { id: `plan-${plan.id}`, name, cents: planCents, category: "Subscription", digital: true },
        // 51 Each storage pack renewed with the plan.
        ...packs.map((p) => ({ id: `storage-${p.offer}`, name: `Yallapp storage +${p.gb} GB`, cents: p.cents, category: "Subscription", digital: true })),
      ].filter((line) => line.cents > 0),
      customer: {
        id: `client-${payer.id}`,
        name: user.name,
        email: user.email,
        phone: payer.whatsapp.startsWith("+") ? payer.whatsapp : `+${payer.whatsapp}`,
        city: deps.billing.city,
        address: deps.billing.address,
        ip: deps.ip,
      },
      returnUrl,
      webhookUrl,
      iyzico: { conversationId: `plan-${payment.id}`, basketId: payment.id, shipping: false },
      recurring,
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  const recorded: PlanPayment = { ...payment, providerRef: started.providerRef.slice(0, 191) };
  if (!coupon) await deps.store.createPlanPayment(recorded);
  // 70 With a coupon, the payment is recorded only with its use, while the coupon's limits still allow one (atomic).
  // 253 A New Year code with its other code: one of them per account, claimed under the same locks.
  else if (!(await deps.store.claimCouponRedemption(redemptionOf(coupon, payment, "pending", deps.now), couponClaimLimits(coupon.coupon, deps.now, coupon.oneOfCoupons), recorded))) {
    throw new CouponUsedUpError(false, coupon.oneOfCoupons ? BUNDLE_ONE_USE_ERROR : undefined);
  }
  return started.url;
}

export type PlanPaymentOutcome =
  | { kind: "paid"; activation: ActivationOutcome; activeUntil: Date; payment: PlanPayment; change: PlanChange }
  /** 51 Storage packs bought: they run until the plan's period ends. */
  | { kind: "storage_paid"; payment: PlanPayment; packs: StoragePack[] }
  /** 133 An add-on bought or renewed. */
  | { kind: "addon_paid"; payment: PlanPayment; addon: AppAddon }
  /** 238 Yalla LMS, the theme or both bought or renewed for the account. */
  | ({ kind: "yalla_paid"; payment: PlanPayment } & YallaApplied)
  /** 92.5 An agency's balance topped up by card. */
  | { kind: "topup_paid"; payment: PlanPayment }
  | { kind: "already_paid" }
  /** 37 Kashier or Fawaterk haven't confirmed it (yet): it stays pending, and their webhook may still confirm it. */
  | { kind: "pending" }
  | { kind: "failed" };

/**
 * Reads the payment back from the provider after its callback, redirect or
 * webhook, then activates or extends the license. The trigger proves
 * nothing by itself: only the provider's answer to our own authenticated
 * request does, for this payment's reference, amount and currency. The
 * payment turns paid once (payPlanPayment only changes a pending one), so
 * a webhook and a redirect arriving together activate the plan once.
 */
export async function completePlanPayment(
  deps: Deps & {
    payment: PlanPayment;
    /** iyzico: the token its callback posted. */
    iyzicoToken?: string;
    /** 37 Kashier's session or Fawaterk's invoice named by a webhook; the one kept on the payment otherwise. */
    providerRef?: string | null;
    encryptionKey: Buffer;
  },
): Promise<PlanPaymentOutcome> {
  const { payment, account } = deps;
  if (payment.status !== "pending") return payment.status === "paid" ? { kind: "already_paid" } : { kind: "failed" };
  const provider = payment.paymentProvider ?? "iyzico";
  if (account.provider !== provider) return { kind: "failed" };
  let result;
  try {
    result = await confirmCheckout(
      account,
      {
        reference: `plan-${payment.id}`,
        amountCents: payment.amountCents,
        currency: payment.currency,
        providerRef: deps.providerRef ?? payment.providerRef ?? null,
        ...(deps.iyzicoToken ? { iyzico: { token: deps.iyzicoToken, conversationId: `plan-${payment.id}`, basketId: payment.id } } : {}),
      },
      { fetcher: deps.fetcher, urls: deps.urls },
    );
  } catch (e) {
    if (e instanceof PaymentError) return { kind: provider === "iyzico" ? "failed" : "pending" };
    throw e;
  }
  if (!result.paid) {
    // iyzico's answer to its callback is final. Kashier's and Fawaterk's payment may still complete (their webhook tells us).
    if (provider !== "iyzico") return { kind: "pending" };
    await deps.store.failPlanPayment(payment.id);
    await deps.store.settleCouponRedemption(payment.id, "failed", deps.now);
    return { kind: "failed" };
  }
  if (!(await deps.store.payPlanPayment(payment.id, result.paymentId, deps.now))) return { kind: "already_paid" };
  await deps.store.settleCouponRedemption(payment.id, "redeemed", deps.now);
  const paid: PlanPayment = { ...payment, status: "paid", paymentId: result.paymentId, paidAt: deps.now };
  const outcome = await deliverPaidPlanPayment(deps, paid);
  // 291.4 The first period of a subscription the gateway renews: kept, so each renewal extends what it paid for.
  if (result.subscription && (outcome.kind === "paid" || outcome.kind === "addon_paid")) {
    await recordSubscription(
      { store: deps.store, account, fetcher: deps.fetcher, urls: deps.urls, now: deps.now, encryptionKey: deps.encryptionKey },
      { payment: paid, subscription: result.subscription, appAddonId: outcome.kind === "addon_paid" ? outcome.addon.id : null, appId: outcome.kind === "paid" ? (outcome.activation.app?.id ?? paid.appId) : paid.appId },
    ).catch((error: unknown) => console.error("[billing] subscription not recorded", paid.id, error instanceof Error ? error.message : String(error)));
  }
  return outcome;
}

/** What a paid plan payment delivers. */
export type DeliveredPlanPayment = Exclude<PlanPaymentOutcome, { kind: "already_paid" | "pending" | "failed" }>;

/**
 * A payment just marked paid (291.4 or a subscription's renewal, paid by the
 * gateway on its own): activates or extends the license, or starts or renews
 * what it bought. Called once per payment, after payPlanPayment turned it paid.
 */
export async function deliverPaidPlanPayment(
  deps: { store: DataStore; now: Date; encryptionKey: Buffer; /** The gateways' calls, to stop a plan subscription this payment replaces. */ fetcher?: typeof fetch; urls?: ProviderUrls },
  paid: PlanPayment,
): Promise<DeliveredPlanPayment> {
  const payment = paid;
  const provider = payment.paymentProvider ?? "iyzico";
  // The payment's app: the one it was started for (or the account's first app, which took it).
  const license = await deps.store.getLicenseForApp(payment.clientId, payment.appId);
  // 92.5 An agency's top-up: its balance's line, once.
  if (payment.purpose === "topup") {
    await creditTopUp(deps.store, paid, deps.now);
    return { kind: "topup_paid", payment: paid };
  }
  if (payment.purpose === "storage") {
    // 51 Packs run until the plan's period ends (today, if the plan ended meanwhile: the team sees the payment).
    const packs = await applyPaidPacks(deps.store, paid, license?.expiresAt ?? deps.now, deps.now);
    return { kind: "storage_paid", payment: paid, packs };
  }
  // 238 Yalla LMS & theme: a year of each product it buys, for the account.
  if (payment.purpose === "yalla") {
    const applied = await applyPaidYalla(deps.store, paid, deps.now, deps.encryptionKey);
    return { kind: "yalla_paid", payment: paid, ...applied };
  }
  // 133 An add-on runs for its own period from today (or from its end, when it's renewed).
  if (payment.purpose === "addon") {
    const addon = await applyPaidAddon(deps.store, paid, deps.now);
    return { kind: "addon_paid", payment: paid, addon };
  }
  // 13.3 An upgrade starts now with the old plan's days credited; a downgrade starts when the paid period ends.
  if (!payment.plan) throw new Error(`Plan payment ${payment.id} has no plan`);
  const plans = await getPlans(deps.store);
  const change = planChangeFor(license, plans[payment.plan], payment.months, plans, deps.now);
  const activation = await activateClient(
    deps.store,
    {
      clientId: payment.clientId,
      appId: payment.appId,
      plan: change.plan,
      activeUntil: change.activeUntil,
      nextPlan: change.nextPlan,
      nextPlanAt: change.nextPlanAt,
      paymentNote: `Paid ${formatAmount(payment.amountCents, payment.currency)} by card (${PROVIDER_NAME[provider]} ${payment.paymentId})${payment.renewalOf ? ", renewed on its own" : ""}${noteFor(change, plans)}`,
    },
    deps.encryptionKey,
    deps.now,
  );
  // 51 Storage packs renewed with the plan run until its new end.
  await applyPaidPacks(deps.store, paid, change.activeUntil, deps.now);
  // 291 Paid another way than the app's plan subscription (or a new one): that one stops renewing. A renewal stops nothing.
  await afterPlanPaid(deps, paid, activation.app?.id ?? payment.appId);
  // 78 The first payment, or a renewal.
  await noteMilestones(deps.store, payment.clientId, deps.now);
  return { kind: "paid", activation, activeUntil: change.activeUntil, payment: paid, change };
}

function noteFor(change: PlanChange, plans: Record<Plan, PlanInfo>): string {
  if (change.kind === "upgrade") return `, upgrade to ${plans[change.plan].name}${change.creditDays ? ` with ${change.creditDays} days credited` : ""}`;
  if (change.kind === "downgrade" && change.nextPlan) return `, moves to ${plans[change.nextPlan].name} when the current period ends`;
  return "";
}

// 11.6 Coupons: 133 `redemptionOf` is in ./coupons, for add-on payments too.

/**
 * A coupon that takes the whole price: no card payment. The payment is
 * recorded as paid with an amount of 0, and the client is activated or their
 * license extended as after a card payment.
 */
export async function activateWithFreeCoupon(deps: {
  store: DataStore;
  client: Client;
  /** The app whose plan is paid; null before the account's first app. */
  app?: Pick<App, "id"> | null;
  plan: PlanInfo;
  /** 133 The period paid for; the plan's main one without. */
  period?: PeriodKey;
  coupon: Extract<CouponCheck, { ok: true }>;
  /** 52 The full charge the coupon took (its currency is the payment's). */
  charged: Money;
  encryptionKey: Buffer;
  now: Date;
  /** The client ticked "Show my first name and plan on Yallapp's website" (off by default). */
  showOnSite?: boolean;
  /** The gateways' calls, to stop a plan subscription this payment replaces. */
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
}): Promise<Extract<PlanPaymentOutcome, { kind: "paid" }>> {
  const { store, client, plan, coupon, now, charged } = deps;
  if (coupon.amountCents !== 0) throw new Error("This coupon doesn't take the whole price");
  const payment: PlanPayment = {
    id: newId(),
    clientId: client.id,
    appId: deps.app?.id ?? null,
    plan: plan.id,
    months: paymentMonthsOf(deps.period ?? mainPeriodOf(plan)),
    amountCents: 0,
    currency: charged.currency,
    status: "paid",
    // Nobody calls back with this token: the payment is complete.
    tokenHash: sha256Hex(randomToken(24)),
    paymentId: null,
    createdAt: now,
    paidAt: now,
    showOnSite: deps.showOnSite === true ? true : null,
  };
  // 70 Recorded only with its use, while the coupon's limits still allow one (atomic): nothing is activated otherwise.
  if (!(await store.claimCouponRedemption(redemptionOf(coupon, payment, "redeemed", now), couponClaimLimits(coupon.coupon, now, coupon.oneOfCoupons), payment))) {
    throw new CouponUsedUpError(false, coupon.oneOfCoupons ? BUNDLE_ONE_USE_ERROR : undefined);
  }
  const license = await store.getLicenseForApp(client.id, payment.appId);
  const plans = await getPlans(store);
  const change = planChangeFor(license, plan, payment.months, plans, now);
  const activation = await activateClient(
    store,
    {
      clientId: client.id,
      appId: payment.appId,
      plan: change.plan,
      activeUntil: change.activeUntil,
      nextPlan: change.nextPlan,
      nextPlanAt: change.nextPlanAt,
      paymentNote: `Free with coupon ${coupon.coupon.code} (${formatAmount(coupon.fullCents, charged.currency)} off)${noteFor(change, plans)}`,
    },
    deps.encryptionKey,
    now,
  );
  // 291 The app's plan subscription, if any, stops renewing: this period is the coupon's.
  await afterPlanPaid(deps, payment, activation.app?.id ?? payment.appId);
  return { kind: "paid", activation, activeUntil: change.activeUntil, payment, change };
}

/**
 * 92.5 An agency tops up its balance by card, on Yallapp's gateway (one
 * that charges pounds): the pending payment on the agency's own account,
 * and the gateway's page to send its person to.
 */
export async function startTopUpPayment(
  deps: Deps & {
    agency: Agency;
    payer: Client;
    user: User;
    amountCents: number;
    billing: BillingDetails;
    ip: string;
    callbackUrls: (token: string) => { returnUrl: string; webhookUrl: string | null };
  },
): Promise<string> {
  const { account, payer, user } = deps;
  if (!providerTakes(account.provider, "EGP")) throw new Error("This gateway doesn't charge pounds");
  const { payment, token } = topUpPayment({ agency: deps.agency, amountCents: deps.amountCents, provider: account.provider, now: deps.now });
  const name = "Yallapp agency balance";
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  const started = await startCheckout(
    account,
    {
      reference: `plan-${payment.id}`,
      amountCents: payment.amountCents,
      currency: payment.currency,
      description: name,
      lines: [{ id: "agency-topup", name, cents: payment.amountCents, category: "Subscription", digital: true }],
      customer: {
        id: `client-${payer.id}`,
        name: user.name,
        email: user.email,
        phone: payer.whatsapp.startsWith("+") ? payer.whatsapp : `+${payer.whatsapp}`,
        city: deps.billing.city,
        address: deps.billing.address,
        ip: deps.ip,
      },
      returnUrl,
      webhookUrl,
      iyzico: { conversationId: `plan-${payment.id}`, basketId: payment.id, shipping: false },
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  await deps.store.createPlanPayment({ ...payment, providerRef: started.providerRef.slice(0, 191) });
  return started.url;
}
