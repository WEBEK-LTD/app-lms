import { openOwnPayment, openOwnPaymentInput, sealOwnPayment, type OwnPaymentInput } from "../catalog/settings";
import { CATALOG_CURRENCIES, parsePrice } from "../catalog/money";
import { isPeriodKey, periodLabel, PERIOD_KEYS, type PeriodKey } from "../billing/periods";
import { currentPlanId, lifetimeLocked } from "../billing/plan-change";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Agency, AgencySale, AgencySales, App, Client, License, PlanPayment, User } from "../data/types";
import { PaymentError } from "../payments/errors";
import { confirmCheckout, providerTakes, startCheckout, type PaymentAccount, type ProviderUrls } from "../payments/provider";
import { isPlan, planFitsSection, planPayableFor, planPriceOf, type Plan, type PlanInfo } from "../plans";
import { getPlans } from "../settings/platform";
import { payPlanFromBalance, type AgencyPayRefusal } from "./billing";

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
export interface AgencyOffer {
  plan: PlanInfo;
  period: PeriodKey;
  cents: number;
}

/**
 * What the client can buy for this app: each plan and period the agency
 * priced that fits the app (its family, an archived plan only by its apps)
 * and that Yallapp prices too (the agency's part is that price less its
 * discount). Nothing while the app's plan is for life: the team changes it.
 */
export function agencyOffers(sales: AgencySales | null, plans: Record<Plan, PlanInfo>, app: Pick<App, "section"> | null, license: License | null, now: Date): AgencyOffer[] {
  if (!sales || lifetimeLocked(license)) return [];
  const current = license ? currentPlanId(license, now) : null;
  const offers: AgencyOffer[] = [];
  for (const plan of Object.values(plans)) {
    if (!planFitsSection(plan.id, app?.section) || !planPayableFor(plan, current)) continue;
    for (const period of PERIOD_KEYS) {
      const cents = agencyPrice(sales, plan.id, period);
      if (cents && planPriceOf(plan, period)) offers.push({ plan, period, cents });
    }
  }
  return offers;
}

export type ReadPrices = { ok: true; prices: AgencySales["prices"] } | { ok: false; errors: Record<string, string> };

/**
 * The agency's prices from its form, one field per plan and period
 * (`price:<plan>:<period>`): empty leaves it out; anything else is a price
 * above zero in its currency.
 */
export function readAgencyPrices(field: (name: string) => string, plans: Record<Plan, PlanInfo>, currency: string): ReadPrices {
  const prices: AgencySales["prices"] = {};
  const errors: Record<string, string> = {};
  for (const plan of Object.values(plans)) {
    for (const period of PERIOD_KEYS) {
      const name = `price:${plan.id}:${period}`;
      const text = field(name).trim();
      if (!text) continue;
      const cents = parsePrice(text, currency);
      if (cents === null || cents <= 0 || cents > MAX_PRICE_CENTS) {
        errors[name] = "Enter a price above zero, or leave it empty.";
        continue;
      }
      (prices[plan.id] ??= {})[period] = cents;
    }
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, prices };
}

/** Whether a currency code is one an agency can price in. */
export function isSalesCurrency(value: string): boolean {
  return CATALOG_CURRENCIES.includes(value);
}

export type SaleRefusal = Exclude<AgencyPayRefusal, "short" | "off"> | "not_set_up" | "no_method" | "currency" | "waiting";

/** What the client chose, checked against the agency, the app and the agency's prices. */
async function checkSale(
  store: DataStore,
  input: { agency: Agency | null; client: Client; app: App | null; plan: string; period: string; now: Date },
): Promise<{ ok: true; agency: Agency; sales: AgencySales; app: App; plan: PlanInfo; period: PeriodKey; cents: number } | { ok: false; refusal: SaleRefusal }> {
  const { agency, client, app, now } = input;
  if (!agency || agency.status !== "active") return { ok: false, refusal: "paused" };
  if (client.agencyId !== agency.id) return { ok: false, refusal: "not_theirs" };
  if (!app || app.clientId !== client.id) return { ok: false, refusal: "no_app" };
  const sales = salesOf(agency);
  if (!sales) return { ok: false, refusal: "not_set_up" };
  const license = await store.getLicenseForApp(client.id, app.id);
  if (lifetimeLocked(license)) return { ok: false, refusal: "lifetime" };
  if (!isPlan(input.plan) || !isPeriodKey(input.period)) return { ok: false, refusal: "plan" };
  const offer = agencyOffers(sales, await getPlans(store), app, license, now).find((o) => o.plan.id === input.plan && o.period === input.period);
  if (!offer) return { ok: false, refusal: "no_price" };
  return { ok: true, agency, sales, app, plan: offer.plan, period: offer.period, cents: offer.cents };
}

/** A sale's shell, pending, for the app's plan at the agency's price. */
function newSale(input: { agency: Agency; client: Client; app: App; plan: PlanInfo; period: PeriodKey; cents: number; currency: string; method: AgencySale["method"]; tokenHash: string | null; now: Date }): AgencySale {
  return {
    id: newId(),
    agencyId: input.agency.id,
    clientId: input.client.id,
    appId: input.app.id,
    plan: input.plan.id,
    period: input.period,
    amountCents: input.cents,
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

export type StartedSale = { ok: true; kind: "bank"; sale: AgencySale } | { ok: true; kind: "card"; sale: AgencySale; url: string } | { ok: false; refusal: SaleRefusal };

/**
 * The client pays its agency for its app's plan: by transfer (a pending
 * sale the agency confirms; one at a time per app) or on the agency's
 * gateway (off to its page, the sale recorded once the gateway started it).
 */
export async function startAgencySale(deps: {
  store: DataStore;
  agency: Agency | null;
  client: Client;
  app: App | null;
  user: Pick<User, "name" | "email">;
  plan: string;
  period: string;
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
  const { agency, sales, app, plan, period, cents } = check;
  const methods = saleMethods(sales);
  // A transfer already waiting for the agency: one at a time, so it isn't paid twice.
  const open = await deps.store.listAgencySales({ appId: app.id, limit: 20 });
  if (open.some((s) => s.agencyId === agency.id && s.method === "bank" && s.status === "pending")) return { ok: false, refusal: "waiting" };
  if (deps.method === "bank") {
    if (!methods.bank) return { ok: false, refusal: "no_method" };
    const sale = newSale({ agency, client: deps.client, app, plan, period, cents, currency: sales.currency, method: "bank", tokenHash: null, now: deps.now });
    await deps.store.createAgencySale(sale);
    return { ok: true, kind: "bank", sale };
  }
  const account = methods.card ? agencyAccount(agency, deps.encryptionKey) : null;
  if (!account || !isAgencyGateway(account.provider)) return { ok: false, refusal: "no_method" };
  if (!providerTakes(account.provider, sales.currency)) return { ok: false, refusal: "currency" };
  const token = randomToken(24);
  const sale = newSale({ agency, client: deps.client, app, plan, period, cents, currency: sales.currency, method: account.provider, tokenHash: sha256Hex(token), now: deps.now });
  const name = `${plan.name} (${periodLabel(period).toLowerCase()})`;
  const { returnUrl, webhookUrl } = deps.callbackUrls(token);
  const started = await startCheckout(
    account,
    {
      reference: `asale-${sale.id}`,
      amountCents: cents,
      currency: sales.currency,
      description: name,
      lines: [{ id: `plan-${plan.id}`, name, cents, category: "Subscription", digital: true }],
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

/** Whether the agency's part was paid: the plan started, or why it waits. */
export type AgencyPart = { started: true; payment: PlanPayment | null } | { started: false; refusal: AgencyPayRefusal };

/**
 * A paid sale's plan: started at once from the agency's balance when the
 * team offers balances and it covers the agency's price; otherwise it waits
 * for the agency to pay that app's plan (linkAgencyPayment).
 */
export async function startAgencyPart(deps: { store: DataStore; sale: AgencySale; actor: string; encryptionKey: Buffer; now: Date }): Promise<AgencyPart> {
  const { store, sale, now } = deps;
  if (sale.planPaymentId) return { started: true, payment: null };
  if (sale.status !== "paid") return { started: false, refusal: "plan" };
  const [agency, client, app, plans] = await Promise.all([store.getAgency(sale.agencyId), store.getClientById(sale.clientId), sale.appId ? store.getAppById(sale.appId) : null, getPlans(store)]);
  if (!agency) return { started: false, refusal: "paused" };
  const paid = await payPlanFromBalance({
    store,
    agency,
    client,
    app,
    plan: plans[sale.plan] ?? null,
    period: isPeriodKey(sale.period) ? sale.period : null,
    actor: deps.actor,
    encryptionKey: deps.encryptionKey,
    now,
  });
  if (!paid.ok) return { started: false, refusal: paid.refusal };
  await store.startAgencySale(sale.id, paid.payment.id, now);
  return { started: true, payment: paid.payment };
}

/**
 * The agency paid an app's plan (by card, or from its balance on its own):
 * the oldest paid sale of that app still waiting for it is started with it.
 */
export async function linkAgencyPayment(store: DataStore, payment: PlanPayment, now: Date): Promise<AgencySale | null> {
  if (!payment.agencyId || payment.status !== "paid" || (payment.purpose ?? "plan") !== "plan" || !payment.appId) return null;
  const waiting = (await store.listAgencySales({ appId: payment.appId, limit: 50 }))
    .filter((s) => s.agencyId === payment.agencyId && s.status === "paid" && !s.planPaymentId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  for (const sale of waiting) if (await store.startAgencySale(sale.id, payment.id, now)) return { ...sale, planPaymentId: payment.id, startedAt: now };
  return null;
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
  await startAgencyPart({ store, sale: { ...sale, status: "paid", paymentId: result.paymentId, paidAt: deps.now }, actor: `${sale.method} payment`, encryptionKey: deps.encryptionKey, now: deps.now });
  return "paid";
}

/** The agency confirms a transfer it received (with its reference, if it has one); the agency's part follows. */
export async function confirmAgencyTransfer(deps: {
  store: DataStore;
  agency: Agency;
  saleId: string;
  reference: string;
  actor: string;
  encryptionKey: Buffer;
  now: Date;
}): Promise<{ ok: true; part: AgencyPart } | { ok: false }> {
  const sale = await deps.store.getAgencySale(deps.saleId);
  if (!sale || sale.agencyId !== deps.agency.id || sale.method !== "bank") return { ok: false };
  const reference = deps.reference.trim().slice(0, 100) || null;
  if (!(await deps.store.settleAgencySale(sale.id, { status: "paid", paymentId: reference, confirmedBy: deps.actor }, deps.now))) return { ok: false };
  const part = await startAgencyPart({ store: deps.store, sale: { ...sale, status: "paid", paymentId: reference, confirmedBy: deps.actor, paidAt: deps.now }, actor: deps.actor, encryptionKey: deps.encryptionKey, now: deps.now });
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
