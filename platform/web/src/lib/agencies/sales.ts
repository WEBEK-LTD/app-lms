import { openOwnPayment, openOwnPaymentInput, sealOwnPayment, type OwnPaymentInput } from "../catalog/settings";
import { CATALOG_CURRENCIES, parsePrice } from "../catalog/money";
import { recordedPayment } from "../billing/delivery";
import { isPeriodKey, periodLabel, PERIOD_KEYS, type PeriodKey } from "../billing/periods";
import { currentPlanId, lifetimeLocked } from "../billing/plan-change";
import { giveRecordedPayment, type DeliveryDeps } from "../billing/plan-payment";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Agency, AgencySale, AgencySaleKind, AgencySales, App, Client, License, PlanPayment, User } from "../data/types";
import { PaymentError } from "../payments/errors";
import { confirmCheckout, providerTakes, startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { planFitsSection, planPayableFor, planPriceOf, type Plan, type PlanInfo } from "../plans";
import { getPlans, platformSetting, yallappBilling } from "../settings/platform";
import { addonBillings, addonById, addonMonthsOf, addonPriceOf, addonsOf, addonText, billingLabel, isAddonBilling } from "../addons/catalog";
import { paidAddonOf } from "../addons/payment";
import { addonRefusal, addonRenewable, addonRetired } from "../addons/rules";
import type { AddonBilling, AddonDef } from "../addons/types";
import { isLifetimeEnd } from "../billing/periods";
import { appPlanFrom } from "../entitlements";
import { cannotBuy, monthsLeft, offerName, packOffers } from "../media/packs";
import { isStudioProject } from "../studio/section";
import { accountYalla } from "../yalla/access";
import { yallaCatalog } from "../yalla/catalog";
import { BILLING_MONTHS, yallaPriceAsYallapp } from "../yalla/prices";
import { COMES_WITH, holdingOf, isYallaItem, productsOfItem, yallaItemName, type YallaItem } from "../yalla/types";
import { agencyBilling, discountFor, payPlanFromBalance, type AgencyPayRefusal } from "./billing";
import { BALANCE_CURRENCY, ledgerEntry } from "./ledger";
import { wholesaleCents } from "./tiers";

/**
 * 92.6 An agency sells Yallapp's plans to its clients at its own prices,
 * and they pay the agency, never Yallapp (the owner's decision, 19 December
 * 2026: agencies collect from their clients themselves):
 *
 * - by bank transfer: the client says they sent it, the agency confirms it;
 * - on the agency's own gateway (Stripe, PayPal or Kashier), into its own
 *   account, with its keys (encrypted like an app's, under its own context).
 *
 * The client's plan starts once the agency's part is paid to Yallapp: at
 * once from its balance when the team offers balances and it covers the
 * price; otherwise the sale waits on the agency's panel until it pays that
 * app's plan (per app by card, or after a top-up).
 */

export const agencyPaymentContext = (agencyId: string) => `agency:payment:${agencyId}`;

/** The gateways an agency can take its clients' payments with. */
export const AGENCY_GATEWAYS = ["stripe", "paypal", "kashier"] as const;
export type AgencyGateway = (typeof AGENCY_GATEWAYS)[number];

export function isAgencyGateway(value: unknown): value is AgencyGateway {
  return typeof value === "string" && (AGENCY_GATEWAYS as readonly string[]).includes(value);
}

/** The largest price an agency can set (100 million in its currency). */
const MAX_PRICE_CENTS = 10_000_000_000;

/** How the agency sells, when it set it up. */
export function salesOf(agency: Pick<Agency, "sales">): AgencySales | null {
  return agency.sales ?? null;
}

/** The agency's price for a plan and period, in its currency's cents; null: not offered. */
export function agencyPrice(sales: AgencySales | null, plan: Plan, period: PeriodKey): number | null {
  const cents = sales?.prices[plan]?.[period];
  return typeof cents === "number" && Number.isInteger(cents) && cents > 0 ? cents : null;
}

/** The ways its clients can pay it: by transfer, by card, both, or neither. */
export function saleMethods(sales: AgencySales | null): { bank: boolean; card: AgencyGateway | null } {
  const gateway = sales?.gateway?.provider;
  return { bank: Boolean(sales?.bank?.trim()), card: isAgencyGateway(gateway) ? gateway : null };
}

/** The agency's own gateway with its keys decrypted (server only); null without one. */
export function agencyAccount(agency: Pick<Agency, "id" | "sales">, key: Buffer): PaymentAccount | null {
  return openOwnPayment(agency.sales?.gateway ?? null, agencyPaymentContext(agency.id), key);
}

/** Everything saved for the agency's gateway, decrypted: what empty fields keep on its form. */
export function agencyGatewayInput(agency: Pick<Agency, "id" | "sales">, key: Buffer): OwnPaymentInput | null {
  return openOwnPaymentInput(agency.sales?.gateway ?? null, agencyPaymentContext(agency.id), key);
}

/** The agency's gateway keys sealed under its own context. */
export function sealAgencyGateway(agencyId: string, input: OwnPaymentInput & { provider: AgencyGateway }, key: Buffer): NonNullable<AgencySales["gateway"]> {
  return sealOwnPayment(agencyPaymentContext(agencyId), input, key) as NonNullable<AgencySales["gateway"]>;
}

/** A plan and period a client of this app can buy from its agency, at the agency's price. */
export interface AgencyPlanOffer {
  plan: PlanInfo;
  period: PeriodKey;
  cents: number;
}

/**
 * The plans the client can buy for this app: each plan and period the
 * agency priced that fits the app (its family, an archived plan only by its
 * apps) and that Yallapp prices too (the agency's part is that price less
 * its discount). Nothing while the app's plan is for life: the team changes it.
 */
export function agencyPlanOffers(sales: AgencySales | null, plans: Record<Plan, PlanInfo>, app: Pick<App, "section"> | null, license: License | null, now: Date): AgencyPlanOffer[] {
  if (!sales || lifetimeLocked(license)) return [];
  const current = license ? currentPlanId(license, now) : null;
  const offers: AgencyPlanOffer[] = [];
  for (const plan of Object.values(plans)) {
    if (!planFitsSection(plan.id, app?.section) || !planPayableFor(plan, current)) continue;
    for (const period of PERIOD_KEYS) {
      const cents = agencyPrice(sales, plan.id, period);
      if (cents && planPriceOf(plan, period)) offers.push({ plan, period, cents });
    }
  }
  return offers;
}

/**
 * 92.6b The extras an agency prices for its clients, as Yallapp sells
 * them (the owner's decision, 19 December 2026: the agency sells add-ons,
 * storage and Yalla LMS too, at its own prices; its part is Yallapp's price
 * less its discount, paid from its balance):
 *
 * - `addon:<id>:<billing>`: an add-on, for one of the ways it's paid;
 * - `storage:<offer>`: a storage pack, a month's price (the client pays
 *   the months left in the app's plan);
 * - `yalla:<item>`: Yalla LMS, the theme or both, for the item's period.
 */
export const extraKey = {
  addon: (id: string, billing: AddonBilling) => `addon:${id}:${billing}`,
  storage: (offer: string) => `storage:${offer}`,
  yalla: (item: YallaItem) => `yalla:${item}`,
};

function extraPrice(sales: AgencySales | null, key: string): number | null {
  const cents = sales?.extras?.[key];
  return typeof cents === "number" && Number.isInteger(cents) && cents > 0 ? cents : null;
}

/** An extra the agency can price, with what it costs the agency (in the balance's pounds). */
export interface AgencyExtra {
  key: string;
  kind: Exclude<AgencySaleKind, "plan">;
  /** Its English name (an add-on's own names are on `addon`). */
  name: string;
  addon: AddonDef | null;
  /** An add-on's billing, "month" for a storage pack, a Yalla item's billing. */
  period: string;
  /** The agency's part: Yallapp's price less its discount (a storage pack: a month's); null when Yallapp can't charge it now. */
  cost: number | null;
}

/** Everything Yallapp sells besides plans, for the agency's prices form. */
export async function agencyExtras(store: DataStore, discountBp: number): Promise<AgencyExtra[]> {
  const [addons, packs, catalog, view] = await Promise.all([platformSetting(store, "addons"), platformSetting(store, "storagePacks"), yallaCatalog(store), yallappBilling(store)]);
  const out: AgencyExtra[] = [];
  for (const addon of addonsOf(addons?.value)) {
    if (!addon.active || addonRetired(addon)) continue;
    for (const { billing, price } of addonBillings(addon)) {
      out.push({ key: extraKey.addon(addon.id, billing), kind: "addon", name: addon.en.name, addon, period: billing, cost: wholesaleCents(price.egpCents, discountBp) });
    }
  }
  for (const offer of packOffers(packs?.value)) {
    if (offer.price) out.push({ key: extraKey.storage(offer.id), kind: "storage", name: offerName(offer), addon: null, period: "month", cost: wholesaleCents(offer.price.egpCents, discountBp) });
  }
  for (const item of catalog.items) {
    const price = yallaPriceAsYallapp(catalog.prices[item], 0, view.egpPerUsd);
    out.push({ key: extraKey.yalla(item), kind: "yalla", name: yallaItemName(item, catalog.bundle), addon: null, period: catalog.billing[item], cost: price ? wholesaleCents(price.egpCents, discountBp) : null });
  }
  return out;
}

/** Something the client can buy from its agency now, at the agency's price. */
export interface AgencyOffer {
  /** What the client chose: `plan:<id>:<period>`, or an extra's key. */
  key: string;
  kind: AgencySaleKind;
  plan: PlanInfo | null;
  /** As on the sale: a plan's period, an add-on's billing, a storage pack's months, a Yalla item's billing. */
  period: string;
  /** The add-on, the storage offer or the Yalla item. */
  item: string | null;
  /** The app's add-on it renews. */
  renews: string | null;
  /** Its English name (an add-on's own names are on `addon`). */
  name: string;
  addon: AddonDef | null;
  /** The client's price, in the agency's currency. */
  cents: number;
}

const planKey = (plan: Plan, period: PeriodKey) => `plan:${plan}:${period}`;

/**
 * What the client can buy from its agency for this app: its plans, and the
 * extras the agency priced that the app (or, for Yalla LMS, the account)
 * can have now, by the rules Yallapp sells them by.
 */
export async function agencyOffersFor(
  store: DataStore,
  input: { agency: Agency; client: Client; app: App | null; license: License | null; now: Date },
): Promise<AgencyOffer[]> {
  const { agency, client, app, license, now } = input;
  const sales = salesOf(agency);
  if (!sales) return [];
  const plans = await getPlans(store);
  const out: AgencyOffer[] = agencyPlanOffers(sales, plans, app, license, now).map((o) => ({
    key: planKey(o.plan.id, o.period),
    kind: "plan",
    plan: o.plan,
    period: o.period,
    item: null,
    renews: null,
    name: o.plan.name,
    addon: null,
    cents: o.cents,
  }));
  const keys = Object.keys(sales.extras ?? {});
  const has = (prefix: string) => keys.some((k) => k.startsWith(prefix));
  const extra = (o: Omit<AgencyOffer, "cents" | "plan">) => {
    const cents = extraPrice(sales, o.key);
    if (cents) out.push({ ...o, plan: null, cents });
  };
  if (app && license && has("addon:")) {
    const setting = (await platformSetting(store, "addons"))?.value;
    const [plan, owned] = await Promise.all([appPlanFrom(store, plans, license, now), store.listAppAddons({ appId: app.id })]);
    for (const addon of addonsOf(setting)) {
      const refusal = addonRefusal(addon, { plans, plan, family: isStudioProject(app) ? "studio" : "regular", owned, setting, now });
      // One it has already is renewed, for one of its periods.
      const renews = refusal === "owned" ? (owned.find((o) => o.addonId === addon.id && addonRenewable(o)) ?? null) : null;
      if (refusal && !renews) continue;
      for (const { billing } of addonBillings(addon)) {
        if (renews && billing === "once") continue;
        extra({ key: extraKey.addon(addon.id, billing), kind: "addon", period: billing, item: addon.id, renews: renews?.id ?? null, name: addon.en.name, addon });
      }
    }
  }
  if (app && license && !cannotBuy(license, now) && !isLifetimeEnd(license.expiresAt) && has("storage:")) {
    const months = monthsLeft(license.expiresAt, now);
    for (const offer of packOffers((await platformSetting(store, "storagePacks"))?.value)) {
      if (!offer.price) continue;
      const monthly = extraPrice(sales, extraKey.storage(offer.id));
      if (monthly) out.push({ key: extraKey.storage(offer.id), kind: "storage", plan: null, period: String(months), item: offer.id, renews: null, name: offerName(offer), addon: null, cents: monthly * months });
    }
  }
  if (has("yalla:")) {
    const [catalog, account] = await Promise.all([yallaCatalog(store), accountYalla(store, client, now)]);
    for (const item of catalog.items) {
      const products = productsOfItem(item, catalog.bundle);
      // What a plan includes isn't sold; nor what the account has for good.
      if (products.some((p) => holdingOf(account.included, p))) continue;
      // 321 It comes with what the account has already.
      if (item !== "bundle" && COMES_WITH[item] && !account.owned[item] && holdingOf(account.owned, item)) continue;
      if (catalog.billing[item] === "once" && products.every((p) => account.owned[p] && isLifetimeEnd(account.owned[p]!.activeUntil))) continue;
      extra({ key: extraKey.yalla(item), kind: "yalla", period: catalog.billing[item], item, renews: null, name: yallaItemName(item, catalog.bundle), addon: null });
    }
  }
  return out;
}

export type ReadPrices = { ok: true; prices: AgencySales["prices"]; extras: Record<string, number> } | { ok: false; errors: Record<string, string> };

/**
 * The agency's prices from its form, one field per plan and period
 * (`price:<plan>:<period>`) and per extra (`extra:<key>`): empty leaves it
 * out; anything else is a price above zero in its currency.
 */
export function readAgencyPrices(field: (name: string) => string, plans: Record<Plan, PlanInfo>, extras: readonly Pick<AgencyExtra, "key">[], currency: string): ReadPrices {
  const prices: AgencySales["prices"] = {};
  const chosen: Record<string, number> = {};
  const errors: Record<string, string> = {};
  const read = (name: string): number | null => {
    const text = field(name).trim();
    if (!text) return null;
    const cents = parsePrice(text, currency);
    if (cents === null || cents <= 0 || cents > MAX_PRICE_CENTS) {
      errors[name] = "Enter a price above zero, or leave it empty.";
      return null;
    }
    return cents;
  };
  for (const plan of Object.values(plans)) {
    for (const period of PERIOD_KEYS) {
      const cents = read(`price:${plan.id}:${period}`);
      if (cents) (prices[plan.id] ??= {})[period] = cents;
    }
  }
  for (const { key } of extras) {
    const cents = read(`extra:${key}`);
    if (cents) chosen[key] = cents;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, prices, extras: chosen };
}

/** Whether a currency code is one an agency can price in. */
export function isSalesCurrency(value: string): boolean {
  return CATALOG_CURRENCIES.includes(value);
}

export type SaleRefusal = Exclude<AgencyPayRefusal, "short" | "off"> | "not_set_up" | "no_method" | "currency" | "waiting";

/** What the client chose, checked against the agency, the app and what the agency sells it now. */
async function checkSale(
  store: DataStore,
  input: { agency: Agency | null; client: Client; app: App | null; choice: string; now: Date },
): Promise<{ ok: true; agency: Agency; sales: AgencySales; app: App; offer: AgencyOffer } | { ok: false; refusal: SaleRefusal }> {
  const { agency, client, app, now } = input;
  if (!agency || agency.status !== "active") return { ok: false, refusal: "paused" };
  if (client.agencyId !== agency.id) return { ok: false, refusal: "not_theirs" };
  if (!app || app.clientId !== client.id) return { ok: false, refusal: "no_app" };
  const sales = salesOf(agency);
  if (!sales) return { ok: false, refusal: "not_set_up" };
  const license = await store.getLicenseForApp(client.id, app.id);
  if (input.choice.startsWith("plan:") && lifetimeLocked(license)) return { ok: false, refusal: "lifetime" };
  const offer = (await agencyOffersFor(store, { agency, client, app, license, now })).find((o) => o.key === input.choice);
  if (!offer) return { ok: false, refusal: "no_price" };
  return { ok: true, agency, sales, app, offer };
}

/** A sale's shell, pending, for what the client chose at the agency's price. */
function newSale(input: { agency: Agency; client: Client; app: App; offer: AgencyOffer; currency: string; method: AgencySale["method"]; tokenHash: string | null; now: Date }): AgencySale {
  const { offer } = input;
  return {
    id: newId(),
    agencyId: input.agency.id,
    clientId: input.client.id,
    // Yalla LMS is the account's, not an app's.
    appId: offer.kind === "yalla" ? null : input.app.id,
    kind: offer.kind,
    plan: offer.plan?.id ?? null,
    item: offer.item,
    period: offer.period,
    renews: offer.renews,
    amountCents: offer.cents,
    currency: input.currency,
    method: input.method,
    status: "pending",
    tokenHash: input.tokenHash,
    providerRef: null,
    paymentId: null,
    confirmedBy: null,
    planPaymentId: null,
    createdAt: input.now,
    paidAt: null,
    startedAt: null,
  };
}

/** What is bought, in English, with its period: the gateway's page and the agency's lists. */
export function saleName(kind: AgencySaleKind, name: string, period: string): string {
  if (kind === "plan") return `${name} (${isPeriodKey(period) ? periodLabel(period).toLowerCase() : period})`;
  if (kind === "addon") return `${name} (${isAddonBilling(period) ? billingLabel(period).toLowerCase() : period})`;
  if (kind === "storage") return `Storage ${name} (${period} ${period === "1" ? "month" : "months"})`;
  return `${name} (${period === "once" ? "for good" : `1 ${period}`})`;
}

/** What each sale is for, by its id, for the agency's lists and the client's page: an add-on in the reader's language. */
export async function saleTitles(store: DataStore, sales: readonly AgencySale[], lang: string): Promise<Map<string, string>> {
  const kinds = new Set(sales.map((s) => s.kind));
  const [plans, addons, packs] = await Promise.all([
    getPlans(store),
    kinds.has("addon") ? platformSetting(store, "addons") : null,
    kinds.has("storage") ? platformSetting(store, "storagePacks") : null,
  ]);
  const offers = packOffers(packs?.value);
  const out = new Map<string, string>();
  for (const sale of sales) {
    let name: string = sale.item ?? sale.plan ?? "";
    if (sale.kind === "plan") name = (sale.plan && plans[sale.plan]?.name) || name;
    else if (sale.kind === "addon") {
      const addon = addonById(addons?.value, sale.item ?? "");
      if (addon) name = addonText(addon, lang).name;
    } else if (sale.kind === "storage") {
      const offer = offers.find((o) => o.id === sale.item);
      if (offer) name = offerName(offer);
    } else if (isYallaItem(sale.item)) name = yallaItemName(sale.item);
    out.set(sale.id, name);
  }
  return out;
}

export type StartedSale = { ok: true; kind: "bank"; sale: AgencySale } | { ok: true; kind: "card"; sale: AgencySale; url: string } | { ok: false; refusal: SaleRefusal };

/**
 * The client pays its agency for what it chose: by transfer (a pending
 * sale the agency confirms; one at a time per client) or on the agency's
 * gateway (off to its page, the sale recorded once the gateway started it).
 */
export async function startAgencySale(deps: {
  store: DataStore;
  agency: Agency | null;
  client: Client;
  app: App | null;
  user: Pick<User, "name" | "email">;
  /** `plan:<id>:<period>`, or an extra's key. */
  choice: string;
  method: "bank" | "card";
  ip: string;
  /** Where the gateway sends the client back, and posts its webhook. */
  callbackUrls: (token: string) => { returnUrl: string; webhookUrl: string | null };
  encryptionKey: Buffer;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
  now: Date;
}): Promise<StartedSale> {
  const check = await checkSale(deps.store, deps);
  if (!check.ok) return check;
  const { agency, sales, app, offer } = check;
  const methods = saleMethods(sales);
  // A transfer already waiting for the agency: one at a time, so it isn't paid twice.
  const open = await deps.store.listAgencySales({ clientId: deps.client.id, limit: 50 });
  if (open.some((s) => s.agencyId === agency.id && s.method === "bank" && s.status === "pending")) return { ok: false, refusal: "waiting" };
  if (deps.method === "bank") {
    if (!methods.bank) return { ok: false, refusal: "no_method" };
    const sale = newSale({ agency, client: deps.client, app, offer, currency: sales.currency, method: "bank", tokenHash: null, now: deps.now });
    await deps.store.createAgencySale(sale);
    return { ok: true, kind: "bank", sale };
  }
  const account = methods.card ? agencyAccount(agency, deps.encryptionKey) : null;
  if (!account || !isAgencyGateway(account.provider)) return { ok: false, refusal: "no_method" };
  if (!providerTakes(account.provider, sales.currency)) return { ok: false, refusal: "currency" };
  const token = randomToken(24);
  const sale = newSale({ agency, client: deps.client, app, offer, currency: sales.currency, method: account.provider, tokenHash: sha256Hex(token), now: deps.now });
  const name = saleName(offer.kind, offer.name, offer.period).slice(0, 200);
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  const started = await startCheckout(
    account,
    {
      reference: `asale-${sale.id}`,
      amountCents: offer.cents,
      currency: sales.currency,
      description: name,
      lines: [{ id: `${offer.kind}-${offer.item ?? offer.plan?.id}`, name, cents: offer.cents, category: offer.kind === "addon" && offer.period === "once" ? "Service" : "Subscription", digital: true }],
      customer: {
        id: `client-${deps.client.id}`,
        name: deps.user.name,
        email: deps.user.email,
        phone: deps.client.whatsapp ? (deps.client.whatsapp.startsWith("+") ? deps.client.whatsapp : `+${deps.client.whatsapp}`) : null,
        city: "-",
        address: null,
        ip: deps.ip,
      },
      returnUrl,
      webhookUrl,
      iyzico: { conversationId: `asale-${sale.id}`, basketId: sale.id, shipping: false },
    },
    { fetcher: deps.fetcher, urls: deps.urls },
  );
  const recorded: AgencySale = { ...sale, providerRef: started.providerRef.slice(0, 191) };
  await deps.store.createAgencySale(recorded);
  return { ok: true, kind: "card", sale: recorded, url: started.url };
}

/** Whether the agency's part was paid: what the client bought started, or why it waits. */
export type AgencyPart = { started: true; payment: PlanPayment | null } | { started: false; refusal: AgencyPayRefusal };

/**
 * A paid sale's part: a plan from the agency's balance when the team offers
 * balances and it covers the agency's price (otherwise it waits for the
 * agency to pay that app's plan: ledger.ts linkAgencyPayment); an extra from
 * its balance only (payExtraFromBalance). 291.12 The part is paid and the
 * sale started in one step: two triggers at once pay it once.
 */
export async function startAgencyPart(deps: DeliveryDeps & { sale: AgencySale; actor: string }): Promise<AgencyPart> {
  const { sale, actor, ...delivery } = deps;
  const { store } = deps;
  if (sale.planPaymentId) return { started: true, payment: null };
  if (sale.status !== "paid") return { started: false, refusal: "plan" };
  const [agency, client, app, plans] = await Promise.all([store.getAgency(sale.agencyId), store.getClientById(sale.clientId), sale.appId ? store.getAppById(sale.appId) : null, getPlans(store)]);
  if (!agency) return { started: false, refusal: "paused" };
  const paid =
    sale.kind !== "plan"
      ? await payExtraFromBalance({ ...delivery, agency, client, app, sale, actor })
      : await payPlanFromBalance({ ...delivery, agency, client, app, plan: (sale.plan && plans[sale.plan]) || null, period: isPeriodKey(sale.period) ? sale.period : null, actor, saleId: sale.id });
  if (paid.ok) return { started: true, payment: paid.payment };
  // Started by another trigger meanwhile: nothing was taken for this one.
  if (paid.refusal === "short" && (await store.getAgencySale(sale.id))?.planPaymentId) return { started: true, payment: null };
  return { started: false, refusal: paid.refusal };
}

/** What an extra costs the agency now, and what its payment carries, read again from Yallapp's catalog. */
async function extraPart(
  store: DataStore,
  input: { sale: AgencySale; client: Client; app: App | null; license: License | null; discountBp: number; now: Date },
): Promise<{ ok: true; cost: number; months: PlanPayment["months"]; note: string; fields: Pick<PlanPayment, "addon" | "storagePacks" | "yalla"> } | { ok: false; refusal: AgencyPayRefusal }> {
  const { sale, client, app, license, discountBp, now } = input;
  if (sale.kind === "addon") {
    if (!app || !license) return { ok: false, refusal: "no_app" };
    const addon = addonById((await platformSetting(store, "addons", { fresh: true }))?.value, sale.item ?? "");
    const price = addon && isAddonBilling(sale.period) ? addonPriceOf(addon, sale.period) : null;
    if (!addon || !price || !isAddonBilling(sale.period)) return { ok: false, refusal: "no_price" };
    const renews = sale.renews ? ((await store.getAppAddon(sale.renews)) ?? null) : null;
    return {
      ok: true,
      cost: wholesaleCents(price.egpCents, discountBp),
      months: addonMonthsOf(sale.period),
      note: `Add-on ${addon.en.name}`,
      fields: { addon: paidAddonOf(addon, sale.period, renews && renews.appId === app.id ? renews : null) },
    };
  }
  if (sale.kind === "storage") {
    if (!app || !license) return { ok: false, refusal: "no_app" };
    if (cannotBuy(license, now)) return { ok: false, refusal: "plan" };
    const offer = packOffers((await platformSetting(store, "storagePacks", { fresh: true }))?.value).find((o) => o.id === sale.item);
    const months = Number(sale.period);
    if (!offer?.price || !Number.isInteger(months) || months < 1) return { ok: false, refusal: "no_price" };
    const cost = wholesaleCents(offer.price.egpCents * months, discountBp);
    return { ok: true, cost, months: 1, note: `Storage ${offerName(offer)}`, fields: { storagePacks: [{ offer: offer.id, gb: offer.gb, cents: cost, packId: null }] } };
  }
  const [catalog, account, view] = await Promise.all([yallaCatalog(store, { fresh: true }), accountYalla(store, client, now), yallappBilling(store, { fresh: true })]);
  const item = sale.item;
  if (!isYallaItem(item) || !catalog.items.includes(item)) return { ok: false, refusal: "no_price" };
  const percent = account.activePlan ? account.discounts[item] : 0;
  const price = yallaPriceAsYallapp(catalog.prices[item], percent, view.egpPerUsd);
  if (!price) return { ok: false, refusal: "no_price" };
  const products = productsOfItem(item, catalog.bundle);
  return {
    ok: true,
    cost: wholesaleCents(price.egpCents, discountBp),
    months: BILLING_MONTHS[catalog.billing[item]],
    note: yallaItemName(item, catalog.bundle),
    fields: { yalla: { item, listUsdCents: catalog.prices[item].usdCents, discountPercent: percent, billing: catalog.billing[item], products } },
  };
}

/**
 * 92.6b The agency's part of an extra its client paid it for: Yallapp's
 * price less the agency's discount, from its balance (the payment and its
 * line saved together, only while the balance covers it, 291.12 and the
 * sale started with them); then the add-on, the storage pack or Yalla LMS
 * starts as after a card payment.
 */
export async function payExtraFromBalance(
  deps: DeliveryDeps & { agency: Agency; client: Client | null; app: App | null; sale: AgencySale; actor: string },
): Promise<{ ok: true; payment: PlanPayment } | { ok: false; refusal: AgencyPayRefusal }> {
  const { store, agency, client, sale, now } = deps;
  if (sale.kind === "plan") return { ok: false, refusal: "plan" };
  if (!(await agencyBilling(store)).balance) return { ok: false, refusal: "off" };
  if (agency.status !== "active") return { ok: false, refusal: "paused" };
  if (!client || client.agencyId !== agency.id || sale.clientId !== client.id || sale.agencyId !== agency.id) return { ok: false, refusal: "not_theirs" };
  const app = sale.appId ? deps.app : null;
  if (sale.appId && (!app || app.id !== sale.appId || app.clientId !== client.id)) return { ok: false, refusal: "no_app" };
  const license = app ? await store.getLicenseForApp(client.id, app.id) : null;
  const part = await extraPart(store, { sale, client, app, license, discountBp: await discountFor(store, agency), now });
  if (!part.ok) return part;
  const payment: PlanPayment = {
    ...recordedPayment(client.id, app?.id ?? null, now),
    plan: license?.plan ?? null,
    months: part.months,
    amountCents: part.cost,
    currency: BALANCE_CURRENCY,
    purpose: sale.kind,
    method: "agency_balance",
    recordedBy: deps.actor,
    agencyId: agency.id,
    ...part.fields,
  };
  const label = app?.appName?.trim() || client.id;
  const line = part.cost > 0 ? ledgerEntry({ agencyId: agency.id, kind: "charge", amountCents: -part.cost, clientId: client.id, appId: app?.id ?? null, note: `${part.note} for ${label}`, createdBy: deps.actor, createdAt: now }) : null;
  if (!(await store.payFromAgencyBalance(line, payment, sale.id))) return { ok: false, refusal: "short" };
  await giveRecordedPayment(deps, payment);
  return { ok: true, payment };
}

export type SaleSettled = "paid" | "already_paid" | "pending" | "failed" | "rejected" | "not_found";

/**
 * The gateway sent the client back, or posted its webhook: the payment is
 * read back from the agency's own gateway (nothing in the address is
 * trusted), the sale turns paid once, and the agency's part follows.
 */
export async function settleAgencySale(deps: {
  store: DataStore;
  sale: AgencySale;
  provider: string;
  providerRef?: string | null;
  verify?: (account: PaymentAccount) => boolean;
  encryptionKey: Buffer;
  fetcher?: typeof fetch;
  urls?: ProviderUrls;
  now: Date;
}): Promise<SaleSettled> {
  const { store, sale } = deps;
  if (sale.status === "paid") return "already_paid";
  if (sale.status !== "pending" || sale.method === "bank" || sale.method !== deps.provider) return "failed";
  const agency = await store.getAgency(sale.agencyId);
  const account = agency ? agencyAccount(agency, deps.encryptionKey) : null;
  if (!account || account.provider !== sale.method) return "failed";
  if (deps.verify && !deps.verify(account)) return "rejected";
  let result;
  try {
    result = await confirmCheckout(
      account,
      { reference: `asale-${sale.id}`, amountCents: sale.amountCents, currency: sale.currency, providerRef: deps.providerRef ?? sale.providerRef ?? null },
      { fetcher: deps.fetcher, urls: deps.urls },
    );
  } catch (e) {
    if (e instanceof PaymentError) return "pending";
    throw e;
  }
  if (!result.paid) return "pending";
  if (!(await store.settleAgencySale(sale.id, { status: "paid", paymentId: result.paymentId.slice(0, 100) }, deps.now))) return "already_paid";
  await startAgencyPart({ store, sale: { ...sale, status: "paid", paymentId: result.paymentId, paidAt: deps.now }, actor: `${sale.method} payment`, encryptionKey: deps.encryptionKey, fetcher: deps.fetcher, urls: deps.urls, now: deps.now });
  return "paid";
}

/** The agency confirms a transfer it received (with its reference, if it has one); the agency's part follows. */
export async function confirmAgencyTransfer(deps: DeliveryDeps & { agency: Agency; saleId: string; reference: string; actor: string }): Promise<{ ok: true; part: AgencyPart } | { ok: false }> {
  const { agency, saleId, reference: typed, ...rest } = deps;
  const sale = await deps.store.getAgencySale(saleId);
  if (!sale || sale.agencyId !== agency.id || sale.method !== "bank") return { ok: false };
  const reference = typed.trim().slice(0, 100) || null;
  if (!(await deps.store.settleAgencySale(sale.id, { status: "paid", paymentId: reference, confirmedBy: deps.actor }, deps.now))) return { ok: false };
  const part = await startAgencyPart({ ...rest, sale: { ...sale, status: "paid", paymentId: reference, confirmedBy: deps.actor, paidAt: deps.now } });
  return { ok: true, part };
}

/** A pending sale the agency (or the client, for its own transfer) cancels. */
export async function cancelAgencySale(store: DataStore, sale: AgencySale | null, by: { agencyId?: string; clientId?: string }, now: Date): Promise<boolean> {
  if (!sale || sale.status !== "pending") return false;
  if (by.agencyId ? sale.agencyId !== by.agencyId : sale.clientId !== by.clientId) return false;
  return store.settleAgencySale(sale.id, { status: "cancelled" }, now);
}

/** Where a sale stands, as the client and the agency read it. */
export type SaleState = "pending" | "waiting" | "started" | "cancelled" | "failed";

export function saleState(sale: Pick<AgencySale, "status" | "planPaymentId">): SaleState {
  if (sale.status === "paid") return sale.planPaymentId ? "started" : "waiting";
  return sale.status;
}
