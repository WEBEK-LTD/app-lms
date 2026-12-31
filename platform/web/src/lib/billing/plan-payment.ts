import { givePlanPeriod, type ActivationOutcome } from "../admin/clients";
import { applyPaidYalla, type YallaApplied } from "../yalla/payment";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, Client, License, PlanPayment, StoragePack, User } from "../data/types";
import { givePaidStorage, paidPacks } from "../media/packs";
import { noteMilestones } from "../milestones/record";
import { PaymentError } from "../payments/errors";
import { confirmCheckout, needsBillingAddress, PROVIDER_NAME, providerTakes, startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { getStripeSubscription, type StripeSubscription } from "../payments/stripe-subscriptions";
import { mainPeriodOf, planFitsSection, planPriceOf, type Plan, type PlanInfo } from "../plans";
import { paymentMonthsOf, periodLabel, type PeriodKey } from "./periods";
import { applyPaidAddon } from "../addons/payment";
import type { AppAddon } from "../addons/types";
import { getPlans } from "../settings/platform";
import { couponClaimLimits, CouponUsedUpError, PENDING_HOLD_MS, redemptionOf, type CouponCheck } from "./coupons";
import { BUNDLE_ONE_USE_ERROR } from "../occasions";
import { currentPlanId, paidPeriods, planChangeFor, trialChangeFor, trialTime, type PlanChange } from "./plan-change";
import type { StorageRenewal } from "../media/packs";
import { chargedPrice, formatAmount, shownOf, sumOffers, type Money, type Offer } from "./prices";
import { creditTopUp, linkAgencyPayment, topUpPayment } from "../agencies/ledger";
import { recordedPayment, takeUpDelivery } from "./delivery";
import { afterPlanPaid, couponRenewal, readNewSubscription, recordSubscription, renewsBy, secondTrial, stopReplacedAddonRenewals, stopReplacedPlanRenewals } from "./subscriptions";
import { planTrial } from "./trial";
import { paypalPlanFor } from "./paypal-plans";
import { requirePlanOpen } from "../regular-editor";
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

/**
 * The city and billing address typed before the payment page. 296 Asked for
 * only when the gateway needs them (needsBillingAddress): every other one
 * takes the buyer straight to its page.
 */
export function readBilling(input: Record<string, unknown>, provider: PaymentAccount["provider"]): { ok: true; billing: BillingDetails } | { ok: false; errors: Record<string, string> } {
  const text = (name: string, max: number) => (typeof input[name] === "string" ? (input[name] as string).trim().slice(0, max) : "");
  const errors: Record<string, string> = {};
  const city = text("city", 60);
  const address = text("address", 300);
  if (needsBillingAddress(provider)) {
    if (city.length < 2) errors.city = "Enter your city.";
    if (address.length < 8) errors.address = "Enter your billing address.";
  }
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
    /** 320 The free days it starts with (trial.ts trialFor): the card is taken now, and the price above is charged when they're over. */
    trialDays?: number;
  },
): Promise<string> {
  const { client, user, plan, coupon, account, offer } = deps;
  const period = deps.period ?? mainPeriodOf(plan);
  if (!planPriceOf(plan, period)) throw new Error("This plan has no card price for this period");
  if (coupon && offer.charged.cents !== coupon.amountCents) throw new Error("The offer isn't the coupon's price");
  // 323 No regular plan is sold to an account that gets Yallapp Studio only.
  await requirePlanOpen(deps.store, client, [], plan.id);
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
  // 291.4 Renewed by Stripe (291.5 or PayPal, monthly and yearly) each period until stopped; an agency's payment is for one period.
  // 298 With a coupon this period is lowered, and the ones after it cost the full price; one that takes the whole plan renews nothing.
  const after = couponRenewal(coupon, payment.amountCents);
  const recurring =
    renewsBy(account.provider, payment.months, { agency: Boolean(deps.agency) }) && (after || !coupon)
      ? {
          months: payment.months,
          after,
          trialDays: deps.trialDays || null,
          paypalPlanId:
            account.provider === "paypal"
              ? await paypalPlanFor(
                  deps.store,
                  account,
                  { item: `plan-${plan.id}`, name, months: payment.months, cents: after?.amountCents ?? payment.amountCents, firstCents: after ? payment.amountCents : null, currency: payment.currency },
                  { fetcher: deps.fetcher, urls: deps.urls, now: deps.now },
                )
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
      ownCurrencyOnly: true,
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
      // 298 A coupon's use is held for an hour: its page can't be paid after that, when the coupon may be on another one.
      pageExpiresAt: coupon ? new Date(deps.now.getTime() + PENDING_HOLD_MS) : null,
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  // 320 A free trial's payment is of nothing: what is charged later is a renewal's.
  const trial = started.trial && deps.trialDays ? { amountCents: 0, trialDays: deps.trialDays, shownCents: null, shownCurrency: null } : {};
  const recorded: PlanPayment = { ...payment, ...trial, providerRef: started.providerRef.slice(0, 191) };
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
  /** 320 A free trial the account can't have (it had a plan or a trial before): nothing was charged, nor will be. */
  | { kind: "trial_used" }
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
 *
 * 291.12 Paid and delivered are two steps, and the server can stop between
 * them: until everything the payment paid for was given (and the
 * subscription that renews it kept), it stays marked as undelivered, and a
 * later trigger or the frequent job (lib/billing/undelivered.ts) finishes
 * what was left. "pending" then: the client was charged, and nothing is told
 * to them as done before it is.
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
  if (payment.status === "paid") return finishPlanPayment(deps);
  // 320 A trial is only turned down as a second one (below); its client can come back after the webhook did it.
  if (payment.status !== "pending") return { kind: payment.trialDays ? "trial_used" : "failed" };
  const provider = payment.paymentProvider ?? "iyzico";
  if (account.provider !== provider) return { kind: "failed" };
  let result;
  try {
    result = await confirmPlanPayment(deps);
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
  if (payment.trialDays) {
    // 320 One for an account, whichever of its tabs is done first.
    const started = await deps.store.startPlanTrial(payment.id, result.paymentId, deps.now);
    if (started === "used") return endSecondTrial(deps, result.subscription ?? null);
    if (started === "settled") return { kind: "already_paid" };
  } else if (!(await deps.store.payPlanPayment(payment.id, result.paymentId, deps.now))) return { kind: "already_paid" };
  return deliverConfirmed(deps, { ...payment, status: "paid", paymentId: result.paymentId, paidAt: deps.now, undeliveredSince: deps.now }, result.subscription ?? null);
}

type CompleteDeps = Parameters<typeof completePlanPayment>[0];

/** 320 The trial of an account that had one: its subscription ends (subscriptions.ts secondTrial). "pending" while Stripe can't be asked about it: the next trigger goes on. */
async function endSecondTrial(deps: CompleteDeps, subscription: SubscriptionRef | null): Promise<PlanPaymentOutcome> {
  try {
    if (subscription) await secondTrial(deps, { payment: deps.payment, subscription, read: await readTrial(deps, deps.account, subscription) });
    else await deps.store.failPlanPayment(deps.payment.id);
  } catch (e) {
    if (e instanceof PaymentError) return { kind: "pending" };
    throw e;
  }
  return { kind: "trial_used" };
}

/** 320 A trial's subscription as Stripe has it: what the plan costs and when it's charged. */
async function readTrial(deps: Pick<Deps, "fetcher" | "urls">, account: PaymentAccount | null, subscription: SubscriptionRef): Promise<StripeSubscription> {
  const read = account?.provider === "stripe" ? await getStripeSubscription(account.keys, subscription.id, { fetcher: deps.fetcher, baseUrl: deps.urls?.stripe }) : null;
  if (!read) throw new PaymentError("Stripe has no subscription for this trial.");
  return read;
}

/** The provider's own word on a plan payment. */
function confirmPlanPayment(deps: CompleteDeps) {
  const { payment, account } = deps;
  return confirmCheckout(
    account,
    {
      reference: `plan-${payment.id}`,
      amountCents: payment.amountCents,
      currency: payment.currency,
      providerRef: deps.providerRef ?? payment.providerRef ?? null,
      ...(deps.iyzicoToken ? { iyzico: { token: deps.iyzicoToken, conversationId: `plan-${payment.id}`, basketId: payment.id } } : {}),
      between: { from: new Date(payment.createdAt.getTime() - 86_400_000), to: deps.now },
      trial: Boolean(payment.trialDays),
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
}

/**
 * 291.12 A payment confirmed before whose delivery stopped half way, taken
 * up by one trigger. One that may renew on its own is read back again from
 * Stripe or PayPal, which name its subscription; until they answer (or if
 * they no longer call it paid) it waits, and our team is told (lib/watch).
 * Without the gateway's account (taken out of the settings since), what was
 * paid is given all the same.
 */
export async function finishPlanPayment(deps: Omit<CompleteDeps, "account"> & { account: PaymentAccount | null }): Promise<PlanPaymentOutcome> {
  const { payment, account } = deps;
  if ((account && account.provider !== (payment.paymentProvider ?? "iyzico")) || !(await takeUpDelivery(deps.store, payment, deps.now))) return { kind: "already_paid" };
  let subscription: SubscriptionRef | null = null;
  if (account && renewsBy(account.provider, payment.months)) {
    try {
      const result = await confirmPlanPayment({ ...deps, account });
      if (!result.paid) return { kind: "pending" };
      subscription = result.subscription ?? null;
    } catch (e) {
      if (e instanceof PaymentError) return { kind: "pending" };
      throw e;
    }
  }
  return deliverConfirmed(deps, payment, subscription);
}

type SubscriptionRef = { id: string; customer: string | null };

/**
 * Everything a confirmed payment gives: its coupon counted, 291.4 the
 * subscription that renews it kept (first, so nothing it charges later is
 * missed: its renewals wait for this payment, subscriptions.ts), and what it
 * bought. "pending" when something failed: the rest is given at the next try.
 */
async function deliverConfirmed(deps: DeliveryDeps & { account: PaymentAccount | null }, paid: PlanPayment, subscription: SubscriptionRef | null): Promise<PlanPaymentOutcome> {
  const { store, account } = deps;
  try {
    await store.settleCouponRedemption(paid.id, "redeemed", deps.now);
    const read = account && subscription && paid.trialDays ? await readTrial(deps, account, subscription) : null;
    const kept = account && subscription ? await recordSubscription({ store, account, now: deps.now }, { payment: paid, subscription, read }) : null;
    const outcome = await deliverPaidPlanPayment(deps, paid, { renews: subscription !== null });
    if (account && kept) {
      // What each renewal extends, known now: the app the plan went to, or the add-on's own row.
      const appId = (outcome.kind === "paid" ? outcome.activation.app?.id : null) ?? paid.appId ?? kept.appId;
      const appAddonId = outcome.kind === "addon_paid" ? outcome.addon.id : null;
      if (appId !== kept.appId || appAddonId !== kept.appAddonId) await store.updateYallappSubscription(kept.id, { appId, appAddonId, updatedAt: deps.now });
      await readNewSubscription({ ...deps, account }, (await store.getYallappSubscription(kept.id)) ?? kept, paid);
    }
    await store.finishPlanDelivery(paid.id);
    return outcome;
  } catch (error) {
    console.error("[billing] paid, not delivered yet", paid.id, error instanceof Error ? error.message : String(error));
    return { kind: "pending" };
  }
}

/**
 * 291.12 A payment recorded as paid, with no gateway to read it back from (a
 * coupon for the whole price, a bank transfer, an agency's balance): gives
 * what it paid for. Null when something failed: it stays marked as
 * undelivered and the frequent job goes on with it (undelivered.ts), so it
 * is never paid or recorded a second time for that.
 */
export async function giveRecordedPayment(deps: DeliveryDeps, paid: PlanPayment): Promise<DeliveredPlanPayment | null> {
  const outcome = await deliverConfirmed({ ...deps, account: null }, paid, null);
  return outcome.kind === "pending" || outcome.kind === "already_paid" || outcome.kind === "failed" ? null : outcome;
}

/** What a paid plan payment delivers. */
export type DeliveredPlanPayment = Exclude<PlanPaymentOutcome, { kind: "already_paid" | "pending" | "failed" }>;

/** What giving a paid payment needs: the gateways' calls are for the subscriptions it replaces, stopped there. */
export interface DeliveryDeps {
  store: DataStore;
  now: Date;
  encryptionKey: Buffer;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
}

/**
 * 291.12 The app a plan payment pays, as it is now. A payment made before
 * the account's first app is for that app once it's made (creating it writes
 * the payment's row), or for the only one the account has; null while there
 * is none (the license waits for it).
 */
async function appOfPayment(store: DataStore, payment: Pick<PlanPayment, "clientId" | "appId" | "tokenHash" | "plan">): Promise<App | null> {
  const apps = await store.listAppsByClient(payment.clientId);
  const appId = payment.appId ?? (await store.getPlanPaymentByToken(payment.tokenHash))?.appId ?? null;
  if (appId) {
    const app = apps.find((a) => a.id === appId);
    if (!app) throw new Error("The app this payment pays isn't in the account any more");
    return app;
  }
  // 103R.3 A Studio project is on Studio's own plans: a regular plan is for the regular app, 323 a Studio one paid before the first project for that project.
  const fits = apps.filter((a) => planFitsSection(payment.plan ?? "starter", a.section));
  if (fits.length > 1) throw new Error("The account has several apps: our team chooses which one this payment pays");
  return fits[0] ?? null;
}

/** How a plan was paid, as our team reads it in the client's payment notes. */
async function paidNote(store: DataStore, payment: PlanPayment): Promise<string> {
  const amount = formatAmount(payment.amountCents, payment.currency);
  if (payment.trialDays) return `Free trial of ${payment.trialDays} ${payment.trialDays === 1 ? "day" : "days"}, nothing paid yet (${PROVIDER_NAME[payment.paymentProvider ?? "stripe"]} ${payment.paymentId})`;
  if (payment.method === "bank_transfer") return `Paid ${amount} by bank transfer${payment.bankReference ? ` (${payment.bankReference})` : ""}, recorded by ${payment.recordedBy ?? "our team"}`;
  if (payment.method === "agency_balance") {
    const agency = payment.agencyId ? await store.getAgency(payment.agencyId) : null;
    return `Paid ${amount} by the agency${agency ? ` ${agency.name}` : ""} from its balance (${payment.recordedBy ?? "its team"})`;
  }
  if (payment.amountCents === 0 && !payment.paymentId) {
    const used = (await store.listCouponRedemptions({ clientId: payment.clientId, deleted: "with" })).find((r) => r.paymentId === payment.id);
    return used ? `Free with coupon ${used.code} (${formatAmount(used.fullCents, used.currency)} off)` : "Free with a coupon";
  }
  return `Paid ${amount} by card (${PROVIDER_NAME[payment.paymentProvider ?? "iyzico"]} ${payment.paymentId})`;
}

/**
 * A payment marked paid (291.4 or a subscription's renewal, paid by the
 * gateway on its own): activates or extends the license, or starts or renews
 * what it bought. 291.12 Safe to call again for a payment whose delivery
 * stopped half way: what it gave already isn't given twice.
 */
export async function deliverPaidPlanPayment(
  deps: DeliveryDeps,
  paid: PlanPayment,
  /** 291.12 Stripe or PayPal charges the next period on its own (a renewal always): the plan or add-on runs a few days past this one. */
  options: { renews?: boolean } = {},
): Promise<DeliveredPlanPayment> {
  const { store, now } = deps;
  const payment = paid;
  const renews = options.renews === true || Boolean(payment.renewalOf);
  // 92.5 An agency's top-up: its balance's line, once.
  if (payment.purpose === "topup") {
    await creditTopUp(store, paid, now);
    return { kind: "topup_paid", payment: paid };
  }
  if (payment.purpose === "storage") {
    // 51 Packs run until the plan's period ends (today, if the plan ended meanwhile: the team sees the payment).
    const license = await store.getLicenseForApp(payment.clientId, payment.appId);
    if (!license) throw new Error("The app this storage was paid for has no plan in the account any more");
    return { kind: "storage_paid", payment: paid, packs: await givePaidStorage(store, paid, license.expiresAt, now) };
  }
  // 238 Yalla LMS & theme: a year of each product it buys, for the account.
  if (payment.purpose === "yalla") {
    const applied = await applyPaidYalla(store, paid, now, deps.encryptionKey);
    return { kind: "yalla_paid", payment: paid, ...applied };
  }
  // 133 An add-on runs for its own period from today (or from its end, when it's renewed).
  if (payment.purpose === "addon") {
    const addon = await applyPaidAddon(store, paid, now, { renews });
    // 291.12 Paid again while it renews on its own: the earlier renewal stops, so it isn't charged twice.
    await stopReplacedAddonRenewals(deps, paid, addon);
    return { kind: "addon_paid", payment: paid, addon };
  }
  // 13.3 An upgrade starts now with the old plan's days credited; a downgrade starts when the paid period ends.
  if (!payment.plan) throw new Error(`Plan payment ${payment.id} has no plan`);
  const plans = await getPlans(store);
  const plan = plans[payment.plan];
  const how = await paidNote(store, payment);
  const trial = trialTime(payment);
  const { change: added, ...activation } = await givePlanPeriod(
    store,
    {
      payment,
      app: () => appOfPayment(store, payment),
      // 291.12 With what the days left were paid with: an upgrade credits what they cost. 320 A trial gives its own days.
      changeFor: async (license, app) =>
        trial
          ? trialChangeFor(license, plan, trial, now)
          : planChangeFor(license, plan, payment.months, plans, now, { renews, charged: Boolean(payment.renewalOf), history: license ? await paidPeriods(store, payment.clientId, app?.id ?? null) : [] }),
      // 51 Storage packs renewed with the plan run until its new end.
      packs: async (app, until) => (app && payment.storagePacks?.length ? paidPacks(await store.listStoragePacks(app.id), { ...payment, appId: app.id }, until, now).changes : []),
      note: (change) => `${how}${change ? `${payment.renewalOf ? ", renewed on its own" : ""}${noteFor(change, plans)}` : ""}`,
      keepSuspended: Boolean(payment.renewalOf),
      opensStores: (app) => opensStores(store, payment, app),
    },
    deps.encryptionKey,
    now,
  );
  const appId = activation.app?.id ?? null;
  // 291 Paid another way than the app's plan subscription (or a new one): that one stops renewing. A renewal stops nothing.
  await afterPlanPaid(deps, paid, appId);
  // 320 Our team gave the app a plan while this trial waited to be given: that one runs, and the trial's isn't charged.
  if (trial && activation.license.expiresAt.getTime() > trial.until.getTime()) await stopReplacedPlanRenewals(deps, { clientId: payment.clientId, appId });
  // 92.6 A plan its agency paid starts the client's payment to the agency that waited for it.
  await linkAgencyPayment(store, { ...paid, appId }, now);
  // 78 The first payment, or a renewal.
  await noteMilestones(store, payment.clientId, now);
  return { kind: "paid", activation, activeUntil: activation.license.expiresAt, payment: { ...paid, appId }, change: added ?? changeAdded(activation.license, now) };
}

/**
 * 320 Whether a plan payment opens publishing to the stores for an app whose
 * trial held it: the first one paid for it. A trial itself opens it only when
 * our team lets trials publish. Null for any other payment: its plan opens it
 * when the app had none running.
 */
async function opensStores(store: DataStore, payment: PlanPayment, app: App | null): Promise<boolean | null> {
  if (payment.trialDays) return (await planTrial(store)).publishing ? null : false;
  if (!app) return null;
  const plans = (await store.listPlanPayments({ appId: app.id, status: "paid", deleted: "with", limit: 500 })).filter((p) => (p.purpose ?? "plan") === "plan");
  return plans.some((p) => p.trialDays) && plans.every((p) => p.trialDays || p.id === payment.id) ? true : null;
}

/** 291.12 The license as an earlier try of the same payment left it: nothing is added again. */
function changeAdded(license: License, now: Date): PlanChange {
  return { kind: "renew", plan: currentPlanId(license, now), activeUntil: license.expiresAt, nextPlan: license.nextPlan ?? null, nextPlanAt: license.nextPlanAt ?? null, creditDays: 0 };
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
 * license extended as after a card payment. 291.12 Null when it was recorded
 * and couldn't be given now: the frequent job goes on with it.
 */
export async function activateWithFreeCoupon(
  deps: DeliveryDeps & {
    client: Client;
    /** The app whose plan is paid; null before the account's first app. */
    app?: Pick<App, "id"> | null;
    plan: PlanInfo;
    /** 133 The period paid for; the plan's main one without. */
    period?: PeriodKey;
    coupon: Extract<CouponCheck, { ok: true }>;
    /** 52 The full charge the coupon took (its currency is the payment's). */
    charged: Money;
    /** The client ticked "Show my first name and plan on Yallapp's website" (off by default). */
    showOnSite?: boolean;
  },
): Promise<Extract<PlanPaymentOutcome, { kind: "paid" }> | null> {
  const { store, client, plan, coupon, now, charged } = deps;
  if (coupon.amountCents !== 0) throw new Error("This coupon doesn't take the whole price");
  // 323 Nor given for free with a coupon.
  await requirePlanOpen(store, client, [], plan.id);
  const payment: PlanPayment = {
    ...recordedPayment(client.id, deps.app?.id ?? null, now),
    plan: plan.id,
    months: paymentMonthsOf(deps.period ?? mainPeriodOf(plan)),
    amountCents: 0,
    currency: charged.currency,
    showOnSite: deps.showOnSite === true ? true : null,
  };
  // 70 Recorded only with its use, while the coupon's limits still allow one (atomic): nothing is activated otherwise.
  if (!(await store.claimCouponRedemption(redemptionOf(coupon, payment, "redeemed", now), couponClaimLimits(coupon.coupon, now, coupon.oneOfCoupons), payment))) {
    throw new CouponUsedUpError(false, coupon.oneOfCoupons ? BUNDLE_ONE_USE_ERROR : undefined);
  }
  const outcome = await giveRecordedPayment(deps, payment);
  return outcome?.kind === "paid" ? outcome : null;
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
      ownCurrencyOnly: true,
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
