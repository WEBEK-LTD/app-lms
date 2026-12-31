import { chargeCurrencyFor, offerFor, type DisplayCurrency, type Offer, type YallappPrice } from "../billing/prices";
import type { PaymentProviderId } from "../data/types";
import type { PeriodMonths } from "../billing/periods";
import type { YallaBilling, YallaItem, YallaItemPrice, YallaProduct, YallaProductsSetting } from "./types";
import { perTemplate } from "./templates";
import { COMES_WITH, DEFAULT_BUNDLE, isYallaBilling, isYallaProduct, YALLA_ITEMS, YALLA_PRODUCTS } from "./types";

/**
 * 238 Yalla LMS & theme prices: a year each, set by the team in dollars
 * (Admin › Yalla LMS & theme), with the pounds charged by Yallapp's gateway
 * when the team sets them, else the dollars at the team's rate, the same
 * way as add-ons. A plan holder gets their plan's discount (Admin › Plans,
 * 0–40%) on every item; anyone without an active plan pays the list price.
 */
export const DEFAULT_YALLA_PRICES: Record<YallaItem, YallaItemPrice> = {
  yalla_lms: { usdCents: 30000, egpCents: null },
  yalla_theme: { usdCents: 30000, egpCents: null },
  // 251 Yalla Exams, seeded as the other products; the team sets its price.
  yalla_exams: { usdCents: 30000, egpCents: null },
  // 326 These come with others (COMES_WITH), and are sold on their own too. A price the team leaves empty stops that.
  yalla_seasons: { usdCents: 1900, egpCents: null },
  yalla_editor: { usdCents: 5900, egpCents: null },
  yalla_store: { usdCents: 14900, egpCents: null },
  ...perTemplate((t) => ({ usdCents: t.usdCents, egpCents: null })),
  bundle: { usdCents: 40000, egpCents: null },
};

/** 251 Each item's period until the team chooses: a year, as in 238. */
export const DEFAULT_YALLA_BILLING: YallaBilling = "year";

/** 251 The months a period gives (0: for good, as lifetime plans and add-ons). */
export const BILLING_MONTHS: Record<YallaBilling, PeriodMonths> = { year: 12, month: 1, once: 0 };

/** 251 An item's period: the team's, else a year. */
export function yallaBillingOf(setting: Pick<YallaProductsSetting, "billing"> | null | undefined, item: YallaItem): YallaBilling {
  const saved = setting?.billing?.[item];
  return isYallaBilling(saved) ? saved : DEFAULT_YALLA_BILLING;
}

/** 251 The bundle's products: the team's choice (at least two known products), else DEFAULT_BUNDLE. */
export function yallaBundleOf(setting: Pick<YallaProductsSetting, "bundle"> | null | undefined): YallaProduct[] {
  const saved = Array.isArray(setting?.bundle) ? setting.bundle.filter(isYallaProduct) : [];
  const products = YALLA_PRODUCTS.filter((p) => saved.includes(p));
  return products.length >= 2 ? products : [...DEFAULT_BUNDLE];
}

export const MAX_YALLA_SITES = 100;

/** 251 How many sites a product may be on per code: the team's whole number from 1 to MAX_YALLA_SITES, else 1. */
export function yallaSitesOf(setting: Pick<YallaProductsSetting, "sites"> | null | undefined, product: YallaProduct): number {
  const n = setting?.sites?.[product];
  return typeof n === "number" && Number.isInteger(n) && n >= 1 ? Math.min(MAX_YALLA_SITES, n) : 1;
}

export const MAX_YALLA_DISCOUNT = 40;
const MAX_USD_CENTS = 100_000_00;

/** A whole percent from 0 to 40; anything else (missing, negative, not a number) is 0, and more than 40 is 40. */
export function clampYallaDiscount(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_YALLA_DISCOUNT, Math.floor(n));
}

/** A plan's discount on Yalla LMS & theme (Admin › Plans); 0 when unset. */
export function planYallaDiscount(setting: Pick<YallaProductsSetting, "discounts"> | null | undefined, plan: string): number {
  return clampYallaDiscount(setting?.discounts?.[plan]);
}

function cleanCents(value: unknown, max: number): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= max ? value : null;
}

/** The team's prices, each item falling back to its default when unset or not a valid price; 0 is "not sold", for one that may be left empty. */
export function yallaPricesOf(setting: YallaProductsSetting | null | undefined): Record<YallaItem, YallaItemPrice> {
  const out = { ...DEFAULT_YALLA_PRICES };
  for (const item of YALLA_ITEMS) {
    const saved = setting?.prices?.[item];
    const usd = cleanCents(saved?.usdCents, MAX_USD_CENTS);
    if (usd !== null) out[item] = { usdCents: usd, egpCents: cleanCents(saved?.egpCents, MAX_USD_CENTS * 1000) };
    else if (saved?.usdCents === 0 && item !== "bundle" && COMES_WITH[item]) out[item] = { usdCents: 0, egpCents: null };
  }
  return out;
}

/** The price after a discount, to the cent (rounded down, never below a cent). */
export function discounted(cents: number, percent: number): number {
  const p = clampYallaDiscount(percent);
  return p === 0 ? cents : Math.max(1, Math.floor((cents * (100 - p)) / 100));
}

/**
 * As a Yallapp price (its dollars and its pounds), after the discount: the
 * pounds are the team's, else the dollars at `egpPerUsd`; null when there
 * are none (no pounds set and no rate), so it can't be charged in pounds.
 */
export function yallaPriceAsYallapp(price: YallaItemPrice, percent: number, egpPerUsd: number | null | undefined): YallappPrice | null {
  const usd = discounted(price.usdCents, percent);
  const egpFull = price.egpCents ?? (egpPerUsd && Number.isFinite(egpPerUsd) && egpPerUsd > 0 ? Math.round((price.usdCents * egpPerUsd) / 100) * 100 : null);
  if (egpFull === null) return null;
  return { egpCents: discounted(egpFull, percent), usdCents: usd };
}

/** What a client sees and pays for an item with Yallapp's gateway; null when it can't be charged right now. */
export function yallaItemOffer(price: YallaItemPrice, percent: number, display: DisplayCurrency, provider: PaymentProviderId, egpPerUsd: number | null | undefined): Offer | null {
  // 321 No price set: it isn't sold.
  if (price.usdCents <= 0) return null;
  // 291.13 Shown and charged in dollars (Stripe, PayPal, iyzico): sold without pounds or a rate.
  if (display === "USD" && chargeCurrencyFor(provider) === "USD") {
    const usd = { cents: discounted(price.usdCents, percent), currency: "USD" as const };
    return { shown: usd, charged: usd, line: null };
  }
  const yallapp = yallaPriceAsYallapp(price, percent, egpPerUsd);
  return yallapp ? offerFor(yallapp, display, provider, egpPerUsd) : null;
}

/** Cents as the API's amount: "400.00". */
export function amountText(cents: number): string {
  return (cents / 100).toFixed(2);
}
