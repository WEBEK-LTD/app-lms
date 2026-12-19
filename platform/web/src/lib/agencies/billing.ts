import { activateClient } from "../admin/clients";
import { paymentMonthsOf, type PeriodKey } from "../billing/periods";
import { currentPlanId, lifetimeLocked, planChangeFor } from "../billing/plan-change";
import { formatAmount, loweredOffer, PRICE_CURRENCY, type Offer } from "../billing/prices";
import { newId, randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Agency, AgencyBillingSetting, AgencyLedgerEntry, App, Client, PlanPayment } from "../data/types";
import { mainPeriodOf, planFitsSection, planPayableFor, planPriceOf, type PlanInfo } from "../plans";
import { getPlans, platformSetting } from "../settings/platform";
import { agencyDiscountBp, loadAgencyTiers, wholesaleCents } from "./tiers";

/**
 * 92.5 An agency pays its clients' plans at its own price (the plan's price
 * less its tier's discount, or the one the team gave it), as the team turned
 * it on (the owner's decision, 19 December 2026: both ways are built, the
 * team chooses which to offer):
 *
 * - each app by card, on Yallapp's gateway, at that price;
 * - from a balance it tops up (by card, or by bank transfer the team
 *   records), in the pounds the team sets prices in.
 *
 * The client never sees what its agency paid: the payment carries the
 * agency, and the client's invoices, receipts and updates leave it out.
 */

/** The balance is kept in the currency the team sets prices in. */
export const BALANCE_CURRENCY = PRICE_CURRENCY;

/** The smallest card top-up, and the largest one (EGP 1,000 and EGP 1,000,000). */
export const MIN_TOPUP_CENTS = 100_000;
export const MAX_TOPUP_CENTS = 100_000_000;

/** How agencies may pay, as the team turned it on; unset: neither. */
export async function agencyBilling(store: DataStore): Promise<AgencyBillingSetting> {
  const value = (await platformSetting(store, "agencyBilling"))?.value;
  return { perApp: value?.perApp === true, balance: value?.balance === true };
}

/** The agency's discount, as it buys today. */
export async function discountFor(store: DataStore, agency: Pick<Agency, "tier" | "discountBp">): Promise<number> {
  return agencyDiscountBp(agency, await loadAgencyTiers(store));
}

/** An offer at the agency's price: the charge less its discount, the shown price in proportion. */
export function wholesaleOffer(offer: Offer, discountBp: number): Offer {
  return loweredOffer(offer, wholesaleCents(offer.charged.cents, discountBp));
}

/** What the agency has now, in the balance's currency. */
export async function agencyBalance(store: DataStore, agencyId: string): Promise<number> {
  return (await store.agencyBalances(agencyId))[BALANCE_CURRENCY] ?? 0;
}

/** Why an agency can't pay this plan for this app. */
export type AgencyPayRefusal = "off" | "paused" | "not_theirs" | "no_app" | "lifetime" | "plan" | "no_price" | "short";

/**
 * Checks the agency may pay this plan for this client's app now: the agency
 * is active, the client is under it, the app is the client's, its plan isn't
 * for life (the team changes that), and the plan fits the app.
 */
export async function checkAgencyPays(
  store: DataStore,
  input: { agency: Agency; client: Client | null; app: App | null; plan: PlanInfo | null; period: PeriodKey | null; now: Date },
): Promise<{ ok: true; price: NonNullable<ReturnType<typeof planPriceOf>>; period: PeriodKey } | { ok: false; refusal: AgencyPayRefusal }> {
  const { agency, client, app, plan, now } = input;
  if (agency.status !== "active") return { ok: false, refusal: "paused" };
  if (!client || client.agencyId !== agency.id) return { ok: false, refusal: "not_theirs" };
  if (!app || app.clientId !== client.id) return { ok: false, refusal: "no_app" };
  const license = await store.getLicenseForApp(client.id, app.id);
  if (lifetimeLocked(license)) return { ok: false, refusal: "lifetime" };
  if (!plan) return { ok: false, refusal: "plan" };
  const current = license ? currentPlanId(license, now) : null;
  if (!planFitsSection(plan.id, app.section) || !planPayableFor(plan, current)) return { ok: false, refusal: "plan" };
  const period = input.period ?? mainPeriodOf(plan);
  const price = planPriceOf(plan, period);
  if (!price) return { ok: false, refusal: "no_price" };
  return { ok: true, price, period };
}

/** A line of the balance. */
export function ledgerEntry(input: Omit<AgencyLedgerEntry, "id" | "currency" | "clientId" | "appId" | "planPaymentId"> & Partial<Pick<AgencyLedgerEntry, "clientId" | "appId" | "planPaymentId">>): AgencyLedgerEntry {
  return { id: newId(), currency: BALANCE_CURRENCY, clientId: null, appId: null, planPaymentId: null, ...input, note: input.note.trim().slice(0, 300) };
}

export type BalancePayment = { ok: true; payment: PlanPayment; activeUntil: Date } | { ok: false; refusal: AgencyPayRefusal };

/**
 * Pays a client's plan from the agency's balance, at the agency's price:
 * the paid payment and its line are saved together, only while the balance
 * covers it, then the app's plan starts or runs on as after a card payment.
 */
export async function payPlanFromBalance(deps: {
  store: DataStore;
  agency: Agency;
  client: Client | null;
  app: App | null;
  plan: PlanInfo | null;
  period: PeriodKey | null;
  /** The agency's person who paid (their email). */
  actor: string;
  encryptionKey: Buffer;
  now: Date;
}): Promise<BalancePayment> {
  const { store, agency, now } = deps;
  if (!(await agencyBilling(store)).balance) return { ok: false, refusal: "off" };
  const check = await checkAgencyPays(store, deps);
  if (!check.ok) return check;
  const client = deps.client!;
  const app = deps.app!;
  const plan = deps.plan!;
  const amount = wholesaleCents(check.price.egpCents, await discountFor(store, agency));
  const months = paymentMonthsOf(check.period);
  const payment: PlanPayment = {
    id: newId(),
    clientId: client.id,
    appId: app.id,
    plan: plan.id,
    months,
    amountCents: amount,
    currency: BALANCE_CURRENCY,
    status: "paid",
    // Nobody calls back with this token: the payment is complete.
    tokenHash: sha256Hex(randomToken(24)),
    paymentId: null,
    createdAt: now,
    paidAt: now,
    purpose: "plan",
    method: "agency_balance",
    recordedBy: deps.actor,
    agencyId: agency.id,
  };
  const label = app.appName?.trim() || client.id;
  const line = ledgerEntry({ agencyId: agency.id, kind: "charge", amountCents: -amount, clientId: client.id, appId: app.id, note: `${plan.name} for ${label}`, createdBy: deps.actor, createdAt: now });
  if (amount > 0 && !(await store.payFromAgencyBalance(line, payment))) return { ok: false, refusal: "short" };
  if (amount === 0) await store.createPlanPayment(payment);
  const plans = await getPlans(store);
  const license = await store.getLicenseForApp(client.id, app.id);
  const change = planChangeFor(license, plan, months, plans, now);
  await activateClient(
    store,
    {
      clientId: client.id,
      appId: app.id,
      plan: change.plan,
      activeUntil: change.activeUntil,
      nextPlan: change.nextPlan,
      nextPlanAt: change.nextPlanAt,
      paymentNote: `Paid ${formatAmount(amount, BALANCE_CURRENCY)} by the agency ${agency.name} from its balance (${deps.actor})`,
    },
    deps.encryptionKey,
    now,
  );
  return { ok: true, payment, activeUntil: change.activeUntil };
}

/** A card top-up: the pending payment on the agency's own account; its line is added once the gateway confirms it. */
export function topUpPayment(input: { agency: Agency; amountCents: number; provider: PlanPayment["paymentProvider"]; now: Date }): { payment: PlanPayment; token: string } {
  const token = randomToken(24);
  return {
    token,
    payment: {
      id: newId(),
      clientId: input.agency.clientId,
      appId: null,
      plan: null,
      months: 0,
      amountCents: input.amountCents,
      currency: BALANCE_CURRENCY,
      status: "pending",
      tokenHash: sha256Hex(token),
      paymentId: null,
      createdAt: input.now,
      paidAt: null,
      paymentProvider: input.provider,
      providerRef: null,
      purpose: "topup",
      agencyId: input.agency.id,
    },
  };
}

/** The top-up's line once its card payment is confirmed; false when it was counted already. */
export async function creditTopUp(store: DataStore, payment: PlanPayment, now: Date): Promise<boolean> {
  if (payment.purpose !== "topup" || !payment.agencyId) return false;
  return store.addAgencyLedgerEntry(
    ledgerEntry({
      agencyId: payment.agencyId,
      kind: "topup",
      amountCents: payment.amountCents,
      planPaymentId: payment.id,
      note: `Top-up by card`,
      createdBy: null,
      createdAt: now,
    }),
  );
}

export { clientSeesPayment } from "./seen";

/**
 * A top-up amount as typed ("5000", "5,000.50"), in piastres; null when it
 * isn't an amount between the smallest and the largest top-up.
 */
export function readTopUp(text: string): number | null {
  const value = text.trim().replace(/,/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const cents = Math.round(Number(value) * 100);
  return cents >= MIN_TOPUP_CENTS && cents <= MAX_TOPUP_CENTS ? cents : null;
}

/** A signed amount the team types for a correction ("-250", "1000"); null when it isn't one, or is 0. */
export function readAdjustment(text: string): number | null {
  const value = text.trim().replace(/,/g, "");
  if (!/^-?\d{1,9}(\.\d{1,2})?$/.test(value)) return null;
  const cents = Math.round(Number(value) * 100);
  return cents !== 0 && Math.abs(cents) <= MAX_TOPUP_CENTS ? cents : null;
}

/** A CSV field: quoted, and a text that a spreadsheet would read as a formula starts with an apostrophe. */
function csvField(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** The agency's statement as a CSV file: date, kind, what it is, amount, currency, oldest first. */
export function ledgerCsv(lines: readonly AgencyLedgerEntry[]): string {
  const rows = [...lines].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const head = ["Date", "Kind", "Description", "Amount", "Currency"].join(",");
  const body = rows.map((l) => [l.createdAt.toISOString().slice(0, 10), l.kind, csvField(l.note), (l.amountCents / 100).toFixed(2), l.currency].join(","));
  return [head, ...body].join("\r\n") + "\r\n";
}
