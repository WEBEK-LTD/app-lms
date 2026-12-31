import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore, TimeGiven } from "../data/store";
import type { App, Client, License, PlanPayment, User } from "../data/types";
import type { BillingDetails } from "../billing/plan-payment";
import { couponClaimLimits, CouponUsedUpError, PENDING_HOLD_MS, redemptionOf, type CouponCheck } from "../billing/coupons";
import { LIFETIME_END, periodEnd, renewingPeriodEnd } from "../billing/periods";
import { shownOf, type Offer } from "../billing/prices";
import { startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { platformSetting } from "../settings/platform";
import { couponRenewal, renewsBy } from "../billing/subscriptions";
import { paypalPlanFor } from "../billing/paypal-plans";
import { addonById, addonEnds, addonMonthsOf, addonPriceOf, billingLabel } from "./catalog";
import type { AddonBilling, AddonDef, AppAddon, PaidAddon } from "./types";

/**
 * 133 Paying for an add-on: by card on Yallapp's plan gateway (Kashier, in
 * pounds), the same way as a plan (a `plan_payments` row with purpose
 * "addon" and the add-on kept on it). Once the provider confirms it, the
 * add-on starts for the app (`applyPaidAddon`), or a running one is renewed
 * from its end. The team can also give one by hand, with no charge
 * (`grantAddon`, audited by the caller).
 */

/** When an add-on bought (or renewed) this way ends: a period from the later of today and its end; never for once; for life. */
export function addonEndFor(billing: AddonBilling, currentEnd: Date | null, now: Date): Date | null {
  if (billing === "once") return null;
  if (billing === "lifetime") return new Date(LIFETIME_END);
  return periodEnd(currentEnd, Number(billing), now);
}

/** A new add-on row for an app, as bought or given. */
export function newAppAddon(input: { client: Pick<Client, "id">; appId: string; addon: AddonDef; billing: AddonBilling; paymentId: string | null; grantedBy: string | null; now: Date }): AppAddon {
  const { addon, now } = input;
  return {
    id: newId(),
    clientId: input.client.id,
    appId: input.appId,
    addonId: addon.id,
    kind: addon.kind,
    name: addon.en.name.slice(0, 191),
    limit: addon.kind === "quantity" ? (addon.limit ?? null) : null,
    amount: addon.kind === "quantity" ? (addon.amount ?? null) : null,
    feature: addon.kind !== "quantity" ? (addon.feature ?? null) : null,
    billing: input.billing,
    activeUntil: addonEndFor(input.billing, null, now),
    status: "active",
    paymentId: input.paymentId,
    grantedBy: input.grantedBy,
    // A service is a task for the team.
    taskStatus: addon.kind === "service" ? "new" : null,
    taskNote: null,
    remindedFor: null,
    createdAt: now,
    updatedAt: now,
  };
}

/** What a payment buys, kept on it: the add-on, how it's paid, and what it does as it is now. */
export function paidAddonOf(addon: AddonDef, billing: AddonBilling, renews: Pick<AppAddon, "id"> | null): PaidAddon {
  return {
    addonId: addon.id,
    billing,
    renews: renews?.id ?? null,
    name: addon.en.name.slice(0, 120),
    kind: addon.kind,
    limit: addon.kind === "quantity" ? (addon.limit ?? null) : null,
    amount: addon.kind === "quantity" ? (addon.amount ?? null) : null,
    feature: addon.kind !== "quantity" ? (addon.feature ?? null) : null,
  };
}

/** Records the add-on's payment and starts it on the provider's page; returns the page to send the client to. */
export async function startAddonPayment(deps: {
  store: DataStore;
  account: PaymentAccount;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
  now: Date;
  client: Client;
  app: Pick<App, "id">;
  license: Pick<License, "plan">;
  user: User;
  addon: AddonDef;
  billing: AddonBilling;
  /** Renewing this add-on of the app; null: buying a new one. */
  renews: AppAddon | null;
  /** What is charged (with a coupon, its lowered price) and what the client saw. */
  offer: Pick<Offer, "charged" | "shown">;
  coupon?: Extract<CouponCheck, { ok: true }>;
  billingDetails: BillingDetails;
  ip: string;
  callbackUrls: (token: string) => { returnUrl: string; webhookUrl: string | null };
}): Promise<string> {
  const { client, user, addon, account, offer, coupon } = deps;
  if (!addonPriceOf(addon, deps.billing)) throw new Error("This add-on has no card price for this period");
  if (offer.charged.cents <= 0) throw new Error("A free payment doesn't go to the provider");
  if (coupon && offer.charged.cents !== coupon.amountCents) throw new Error("The offer isn't the coupon's price");
  const token = randomToken(24);
  const paid = paidAddonOf(addon, deps.billing, deps.renews);
  const payment: PlanPayment = {
    id: newId(),
    clientId: client.id,
    appId: deps.app.id,
    plan: deps.license.plan,
    months: addonMonthsOf(deps.billing),
    amountCents: offer.charged.cents,
    currency: offer.charged.currency,
    status: "pending",
    tokenHash: sha256Hex(token),
    paymentId: null,
    createdAt: deps.now,
    paidAt: null,
    paymentProvider: account.provider,
    providerRef: null,
    ...shownOf(offer),
    purpose: "addon",
    addon: paid,
  };
  const name = `Yallapp ${addon.en.name} (${billingLabel(deps.billing).toLowerCase()})`.slice(0, 200);
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  // 291.4 A period Stripe (291.5 or PayPal, monthly and yearly) renews on its own until stopped; one-time and lifetime are paid once.
  // 298 With a coupon this period is lowered, and the ones after it cost the full price.
  const after = couponRenewal(coupon, payment.amountCents);
  const recurring =
    addonEnds(deps.billing) && renewsBy(account.provider, payment.months)
      ? {
          months: payment.months,
          after,
          paypalPlanId:
            account.provider === "paypal"
              ? await paypalPlanFor(
                  deps.store,
                  account,
                  { item: `addon-${addon.id}`, name, months: payment.months, cents: after?.amountCents ?? payment.amountCents, firstCents: after ? payment.amountCents : null, currency: payment.currency },
                  { fetcher: deps.fetcher, urls: deps.urls, now: deps.now },
                )
              : null,
        }
      : null;
  const started = await startCheckout(
    account,
    {
      reference: `plan-${payment.id}`,
      amountCents: payment.amountCents,
      currency: payment.currency,
      ownCurrencyOnly: true,
      description: name,
      lines: [{ id: `addon-${addon.id}`, name, cents: payment.amountCents, category: addonEnds(deps.billing) ? "Subscription" : "Service", digital: true }],
      customer: {
        id: `client-${client.id}`,
        name: user.name,
        email: user.email,
        phone: client.whatsapp.startsWith("+") ? client.whatsapp : `+${client.whatsapp}`,
        city: deps.billingDetails.city,
        address: deps.billingDetails.address,
        ip: deps.ip,
      },
      returnUrl,
      webhookUrl,
      iyzico: { conversationId: `plan-${payment.id}`, basketId: payment.id, shipping: false },
      recurring,
      // 298 No longer than the coupon's use is held for it.
      pageExpiresAt: coupon ? new Date(deps.now.getTime() + PENDING_HOLD_MS) : null,
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  const recorded: PlanPayment = { ...payment, providerRef: started.providerRef.slice(0, 191) };
  if (!coupon) await deps.store.createPlanPayment(recorded);
  // 70 With a coupon, the payment is recorded only with its use, while the coupon's limits still allow one (atomic).
  else if (!(await deps.store.claimCouponRedemption(redemptionOf(coupon, payment, "pending", deps.now), couponClaimLimits(coupon.coupon, deps.now), recorded))) {
    throw new CouponUsedUpError(false);
  }
  return started.url;
}

/** 291.12 Tries at adding a payment's period while something else changes the add-on. */
const GIVE_TRIES = 5;

/**
 * A paid add-on payment: renews the add-on it names (from its end, or from
 * today when it ended) or starts a new one. 291.12 Once per payment, however
 * often it's delivered: the payment is marked as given in the same step (the
 * store's giveAddonTime), and one given before is returned as it is now.
 * `renews`: the gateway charges the next period on its own, so this one runs
 * a few days longer (lib/billing/periods.ts renewingPeriodEnd).
 */
export async function applyPaidAddon(store: DataStore, payment: PlanPayment, now: Date, options: { renews?: boolean } = {}): Promise<AppAddon> {
  const paid = payment.addon;
  const { appId } = payment;
  if (!paid || !appId) throw new Error("This payment isn't for an add-on of an app");
  const endOf = (end: Date | null) => (end && options.renews && addonEnds(paid.billing) ? renewingPeriodEnd(end, payment.months, now) : end);
  for (let attempt = 0; attempt < GIVE_TRIES; attempt += 1) {
    const read = paid.renews ? await store.getAppAddon(paid.renews) : null;
    let addon: AppAddon;
    let given: TimeGiven;
    if (read && read.appId === appId) {
      const patch = { activeUntil: endOf(addonEndFor(paid.billing, read.activeUntil, now)), status: "active" as const, paymentId: payment.id, updatedAt: now };
      addon = { ...read, ...patch };
      given = await store.giveAddonTime(payment.id, { read, patch }, now);
    } else {
      const made = newAppAddon({ client: { id: payment.clientId }, appId, addon: await boughtAddon(store, paid), billing: paid.billing, paymentId: payment.id, grantedBy: null, now });
      addon = { ...made, activeUntil: endOf(made.activeUntil) };
      given = await store.giveAddonTime(payment.id, { create: addon }, now);
    }
    if (given === "given") return addon;
    if (given === "changed") continue;
    // Given by an earlier try: its own row, or the one it renewed, whatever was paid for it since.
    const rows = await store.listAppAddons({ appId });
    const had = rows.find((a) => a.paymentId === payment.id) ?? rows.find((a) => a.id === paid.renews) ?? rows.find((a) => a.addonId === paid.addonId);
    if (!had) throw new Error("The add-on this payment paid isn't there any more");
    return had;
  }
  throw new Error("The add-on kept changing while this payment was added to it");
}

/**
 * The add-on a payment bought: its own copy on the payment (an edit since
 * doesn't change it), else the add-on as it is; without either (the team
 * removed it, before 133 kept copies), a service for the team to look at.
 */
async function boughtAddon(store: DataStore, paid: PaidAddon): Promise<AddonDef> {
  const definition = await addonFromSettings(store, paid.addonId);
  const kind = paid.kind ?? definition?.kind ?? "service";
  const base: AddonDef = definition ?? { id: paid.addonId, kind, icon: "widgets", en: { name: paid.name, description: "" }, prices: {}, rule: { family: "both", belowTop: false, plans: null }, repeatable: false, active: false, order: 0 };
  return {
    ...base,
    kind,
    en: { ...base.en, name: paid.name || base.en.name },
    ...(paid.kind ? { limit: paid.limit ?? undefined, amount: paid.amount ?? undefined, feature: paid.feature ?? undefined } : {}),
  };
}

async function addonFromSettings(store: DataStore, id: string): Promise<AddonDef | null> {
  return addonById((await platformSetting(store, "addons", { fresh: true }))?.value, id);
}

/** The team gives an app an add-on by hand, with no charge (the caller records it in the audit log). */
export async function grantAddon(store: DataStore, input: { client: Pick<Client, "id">; app: Pick<App, "id">; addon: AddonDef; billing: AddonBilling; admin: string; now: Date }): Promise<AppAddon> {
  const addon = newAppAddon({ client: input.client, appId: input.app.id, addon: input.addon, billing: input.billing, paymentId: null, grantedBy: input.admin.slice(0, 191), now: input.now });
  await store.createAppAddon(addon);
  return addon;
}
