import type { MoneyFormat } from "../catalog/money";
import type { PaymentProviderId, PlanPayment } from "../data/types";

/**
 * 52 Yallapp's own prices: the plans clients pay Yallapp for, and any
 * add-on (anything sold with a `YallappPrice`). One place for the money
 * rules, so every page, payment and receipt agrees:
 *
 * - 291.1 The team sets each price in US dollars first (`usdCents`). The
 *   pounds (`egpCents`) are the price for paying in pounds (Kashier,
 *   Fawaterk): the team's own, or the dollars at the team's exchange rate,
 *   worked out when the price is saved (dollars-first.ts). A price saved
 *   before 291 may still have pounds only: its dollars are the pounds at
 *   the rate, rounded to whole dollars, until the team saves them.
 * - 291.2 Everyone sees dollars, Egypt included; in the browser a visitor
 *   may choose any currency, shown as "about €27" at the day's rate
 *   (visitor-currency.ts). Pages are rendered in dollars.
 * - What each gateway charges is `chargeCurrencyFor` below.
 *
 * Not for what app owners sell to their own customers: their apps keep
 * their own currency settings.
 */

/** What a visitor sees prices in. */
export type DisplayCurrency = "EGP" | "USD";

/** What Kashier and Fawaterk charge: the pounds kept with each price (291.1: dollars are set first). */
export const PRICE_CURRENCY = "EGP" as const;

export interface Money {
  cents: number;
  currency: DisplayCurrency;
}

/** A price as the team set it. */
export interface YallappPrice {
  /** 291.1 The price for paying in pounds, in piastres (EGP cents): the team's, or the dollars at the rate when saved. */
  egpCents: number;
  /** 291.1 The price, in cents, as the team set it; null only on a price saved before 291 with pounds only (then the pounds at the rate). */
  usdCents: number | null;
}

/**
 * 291.2 What a page renders prices in: dollars for every country, Egypt
 * included (the visitor's own currency is chosen in the browser,
 * components/visitor-currency.tsx). Before 291 Egypt saw pounds.
 */
export function displayCurrencyFor(): DisplayCurrency {
  return "USD";
}

/**
 * The dollar price: the team's own, or the pounds at `egpPerUsd` (pounds for
 * one dollar) rounded to whole dollars, never under $1. Null when neither
 * is set.
 */
export function usdCentsOf(price: YallappPrice, egpPerUsd: number | null | undefined): number | null {
  if (price.usdCents !== null) return price.usdCents;
  if (!egpPerUsd || !Number.isFinite(egpPerUsd) || egpPerUsd <= 0) return null;
  return Math.max(100, Math.round(price.egpCents / egpPerUsd / 100) * 100);
}

/** The price in the visitor's currency; pounds when there's no dollar price yet. */
export function shownPrice(price: YallappPrice, display: DisplayCurrency, egpPerUsd: number | null | undefined): Money {
  if (display === "USD") {
    const usd = usdCentsOf(price, egpPerUsd);
    if (usd !== null) return { cents: usd, currency: "USD" };
  }
  return { cents: price.egpCents, currency: "EGP" };
}

/**
 * What each of Yallapp's gateways charges in: Kashier and Fawaterk in
 * pounds; 291.3 Stripe and PayPal in dollars (`usdCentsOf`: Stripe shows the
 * client their own currency at checkout where its Adaptive Pricing applies);
 * iyzico (no pounds) in dollars.
 */
export function chargeCurrencyFor(provider: PaymentProviderId): DisplayCurrency {
  return provider === "kashier" || provider === "fawaterk" ? "EGP" : "USD";
}

/** What is charged with this gateway; null when it charges dollars and there's no dollar price. */
export function chargedPrice(price: YallappPrice, provider: PaymentProviderId, egpPerUsd: number | null | undefined): Money | null {
  if (chargeCurrencyFor(provider) === "EGP") return { cents: price.egpCents, currency: "EGP" };
  const usd = usdCentsOf(price, egpPerUsd);
  return usd === null ? null : { cents: usd, currency: "USD" };
}

/**
 * The shown price after a coupon lowered the charged one from `chargedFull`
 * to `chargedNow`: in the same proportion, to the cent (the charged amount
 * itself when both are in one currency).
 */
export function lowerShown(shownFull: Money, chargedFull: Money, chargedNow: number): Money {
  if (shownFull.currency === chargedFull.currency) return { cents: chargedNow, currency: shownFull.currency };
  if (chargedFull.cents <= 0) return shownFull;
  return { cents: Math.round((shownFull.cents * chargedNow) / chargedFull.cents), currency: shownFull.currency };
}

const formatters = new Map<string, Intl.NumberFormat>();

/** "EGP 1,500" or "$29"; with piastres or cents only when there are some ("EGP 1,499.50", "$23.20"); 229.4 always with them when `exact` (a receipt). */
export function formatMoney(money: Money, format: MoneyFormat = {}): string {
  const whole = !format.exact && money.cents % 100 === 0;
  const key = `${money.currency}:${whole}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: money.currency,
      // The site is English: pounds as "EGP 1,500"; "ج.م" is for Arabic pages only.
      currencyDisplay: money.currency === "EGP" ? "code" : "narrowSymbol",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(money.cents / 100);
}

/** A stored amount of Yallapp's (a plan payment, a coupon's use): "EGP 1,500" or "$29"; 229.4 in other currencies the same way ("₺4,800"), with every digit when `exact` (a receipt). */
export function formatAmount(cents: number, currency: string, format: MoneyFormat = {}): string {
  if (currency === "EGP" || currency === "USD") return formatMoney({ cents, currency }, format);
  const whole = !format.exact && cents % 100 === 0;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol", ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}) }).format(cents / 100);
  } catch {
    return `${whole ? String(cents / 100) : (cents / 100).toFixed(2)} ${currency}`;
  }
}

/**
 * The line on the payment form when the charge isn't in the shown currency:
 * "You'll be charged EGP 1,500 (about $30); your bank may convert it." Null
 * when they're the same.
 */
export function chargeLine(charged: Money, shown: Money): string | null {
  if (charged.currency === shown.currency) return null;
  return `You'll be charged ${formatMoney(charged)} (about ${formatMoney(shown)}); your bank may convert it.`;
}

/** 52 What a client sees and pays for one item: the shown price, the charge, and the line between them when they differ. */
export interface Offer {
  shown: Money;
  charged: Money;
  line: string | null;
}

/** The offer for a price with this gateway; null when the gateway can't charge it (iyzico without a dollar price). */
export function offerFor(price: YallappPrice, display: DisplayCurrency, provider: PaymentProviderId, egpPerUsd: number | null | undefined): Offer | null {
  const charged = chargedPrice(price, provider, egpPerUsd);
  if (!charged) return null;
  const shown = shownPrice(price, display, egpPerUsd);
  return { shown, charged, line: chargeLine(charged, shown) };
}

/** The offer after a coupon lowered the charge to `chargedNow`. */
export function loweredOffer(offer: Offer, chargedNow: number): Offer {
  const charged = { cents: chargedNow, currency: offer.charged.currency };
  const shown = lowerShown(offer.shown, offer.charged, chargedNow);
  return { shown, charged, line: chargeLine(charged, shown) };
}

/** 51 An offer for several months of a monthly price (a storage pack until the plan's period ends): the shown and the charged price each times `months`. */
export function timesOffer(offer: Offer, months: number): Offer {
  const charged = { cents: offer.charged.cents * months, currency: offer.charged.currency };
  const shown = { cents: offer.shown.cents * months, currency: offer.shown.currency };
  return { shown, charged, line: chargeLine(charged, shown) };
}

/**
 * 51 Items paid together (a plan and the storage packs renewed with it):
 * the charges add up (one gateway, one currency), and so do the shown
 * prices when they're all in one currency; otherwise the total shows as
 * charged.
 */
export function sumOffers(offers: Offer[]): Offer {
  const first = offers[0];
  if (!first) throw new Error("Nothing to add up");
  if (offers.some((o) => o.charged.currency !== first.charged.currency)) throw new Error("The items aren't charged in one currency");
  const charged = { cents: offers.reduce((sum, o) => sum + o.charged.cents, 0), currency: first.charged.currency };
  const shown = offers.every((o) => o.shown.currency === first.shown.currency)
    ? { cents: offers.reduce((sum, o) => sum + o.shown.cents, 0), currency: first.shown.currency }
    : charged;
  return { shown, charged, line: chargeLine(charged, shown) };
}

/** 52 The shown price, kept on a payment when it isn't in the charge's currency (the receipt shows it as "about"). */
export function shownOf(offer: Pick<Offer, "charged" | "shown">): Pick<PlanPayment, "shownCents" | "shownCurrency"> {
  return offer.shown.currency === offer.charged.currency ? { shownCents: null, shownCurrency: null } : { shownCents: offer.shown.cents, shownCurrency: offer.shown.currency };
}

/** 291.16 A rate for the team to read: "1 US dollar = 48.5 Egyptian pounds". */
export function egpRateText(egpPerUsd: number): string {
  return `1 US dollar = ${Number(egpPerUsd.toFixed(4))} Egyptian pounds`;
}

/** The team's exchange rate as typed ("50.5"): pounds for one dollar, or null for none. Undefined when it isn't a rate. */
export function readRate(text: string): number | null | undefined {
  const value = text.trim().replace(/,/g, "");
  if (!value) return null;
  if (!/^\d{1,5}(\.\d{1,4})?$/.test(value)) return undefined;
  const rate = Number(value);
  return rate > 0 && rate <= 100_000 ? rate : undefined;
}
