import { couponPrice } from "@/lib/billing/coupons";
import { formatMoney, loweredOffer, offerFor, type Money } from "@/lib/billing/prices";
import type { PeriodKey } from "@/lib/billing/periods";
import type { OccasionRecord, PaymentProviderId } from "@/lib/data/types";
import { formatNumber, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { lifetimeTeamPriced, newOccasion } from "@/lib/occasions";
import { mainPeriodOf, planPriceOf, type PlanInfo, type PriceView } from "@/lib/plans";
import { providerTakes } from "@/lib/payments/provider";
import type { ShownChoices } from "./new-year-types";
import { dayText } from "./offer";

/**
 * 253 What New Year's page shows, worked out from the saved occasion and
 * the plan without reading anything: the two choices (a year and lifetime)
 * of its one plan, each at the price the payment form charges (the plan's
 * price with Yallapp's gateway, the code's percentage off the charged
 * amount, the shown price lowered in the same proportion), and where each
 * choice's button goes.
 */

/** The two choices, in the page's order. */
export const BUNDLE_CHOICES = ["12", "lifetime"] as const satisfies readonly PeriodKey[];
export type BundleChoice = (typeof BUNDLE_CHOICES)[number];

/**
 * The occasion the page shows when the team hasn't saved one: New Year
 * 2027 with lib/occasions' defaults (20% a year with NEWYEAR20, 40% for
 * life with NEWYEAR40), turned off, so the page says it isn't on and no
 * code is shown until the team turns it on in Admin › Occasions.
 */
export const FALLBACK_NEW_YEAR: OccasionRecord = { ...newOccasion("new_year", 2026, "new-year-2027-default", "site", new Date("2026-12-01T00:00:00Z")), active: false };

/**
 * The plan's price for a choice as the team set it: its main period's, or
 * another period the team switched on and typed a price for. A period left
 * to its suggested price isn't offered here (the owner: the lifetime choice
 * shows only once the team has switched it on and priced it in Admin ›
 * Plans); null too for "On request".
 */
export function teamPricedPeriod(plan: PlanInfo, key: BundleChoice) {
  // The lifetime price: the same rule as the server's (lib/occasions `lifetimeTeamPriced`).
  if (key === "lifetime" && !lifetimeTeamPriced(plan)) return null;
  if (key !== mainPeriodOf(plan)) {
    const own = plan.periods?.[key];
    if (!own?.on || !own.egpCents) return null;
  }
  return planPriceOf(plan, key);
}

export interface BundlePrice {
  key: BundleChoice;
  percent: number;
  code: string;
  /** The usual price and the price with the code, in the visitor's currency. */
  full: Money;
  offer: Money;
  /** What the card is charged with the code (the gateway's currency). */
  chargedWithCode: number;
}

/** A choice's price with its code, as the payment form charges it; null when the plan can't be paid for it by card. */
export function bundlePrice(plan: PlanInfo, key: BundleChoice, percent: number, code: string, view: PriceView, provider: PaymentProviderId): BundlePrice | null {
  const price = teamPricedPeriod(plan, key);
  if (!price) return null;
  const offer = offerFor(price, view.display, provider, view.egpPerUsd);
  if (!offer || !providerTakes(provider, offer.charged.currency)) return null;
  const withCode = couponPrice({ kind: "percent", percent }, offer.charged);
  if (!withCode || withCode.discountCents === 0) return null;
  return { key, percent, code, full: offer.shown, offer: loweredOffer(offer, withCode.amountCents).shown, chargedWithCode: withCode.amountCents };
}

/** Both choices of the occasion's plan that can be bought, a year first. */
export function bundlePrices(plan: PlanInfo | null, occasion: OccasionRecord, view: PriceView, provider: PaymentProviderId): BundlePrice[] {
  if (!plan) return [];
  const yearly = bundlePrice(plan, "12", occasion.percent, occasion.couponCode, view, provider);
  const lifetime =
    occasion.lifetimeCouponCode && typeof occasion.lifetimePercent === "number"
      ? bundlePrice(plan, "lifetime", occasion.lifetimePercent, occasion.lifetimeCouponCode, view, provider)
      : null;
  return [yearly, lifetime].filter((p): p is BundlePrice => p !== null);
}

/** 299.8 What the page's words speak of: both choices, or the only one shown (a year, the offer's first, while none has a price). */
export function shownChoices(prices: readonly Pick<BundlePrice, "key">[]): ShownChoices {
  return prices.length > 1 ? "both" : (prices[0]?.key ?? "12");
}

/** "EGP 2,400" saved: the difference between the two shown prices. */
export function bundleSaved(price: BundlePrice): string {
  return formatMoney({ cents: price.full.cents - price.offer.cents, currency: price.full.currency });
}

/**
 * Where a choice's button goes once signed in: the Studio project's Plan
 * page with the plan, the period and the code, which the payment form
 * applies at once (the server checks it again when paying). Without a
 * Studio project, Studio's own page asks for one first.
 */
export function bundleCheckoutPath(plan: string, key: BundleChoice, code: string): string {
  return `/studio/project/license?plan=${encodeURIComponent(plan)}&period=${key}&coupon=${encodeURIComponent(code)}#renew`;
}

/**
 * 253 The offer's one plan on the pricing page: its card, at its yearly
 * price (the owner: never all the plans). Null without a plan offered, and
 * no link is shown then.
 */
export function planPricingPath(lang: Lang, planId: string | null): string | null {
  return planId ? `${localePath(lang, "/pricing")}?period=12#plan-${encodeURIComponent(planId)}` : null;
}

/** 253 The website's pages at most (webek.org's Premium Design plan, the owner's figure): one value for every language. */
export const WEBSITE_PAGES = 12;

/**
 * The placeholders of the page's words: `{plan}` after "Yallapp Studio" (293
 * a plan the team named "Studio App Business" isn't "Yallapp Studio Studio
 * App Business"), `{planName}` for its whole name.
 */
export function newYearValues(lang: Lang, occasion: OccasionRecord, planName: string): Record<string, string> {
  return {
    plan: planName.replace(/^(?:Yallapp )?Studio (?=\S)/i, ""),
    planName,
    yearly: formatNumber(lang, occasion.percent),
    lifetime: formatNumber(lang, occasion.lifetimePercent ?? 0),
    codeYearly: occasion.couponCode,
    codeLifetime: occasion.lifetimeCouponCode ?? "",
    end: dayText(lang, occasion.endsOn),
    from: dayText(lang, occasion.startsOn),
    year: occasion.endsOn.slice(0, 4),
    pages: formatNumber(lang, WEBSITE_PAGES),
  };
}

/**
 * 253 What the bundle's partners' parts cost on their own, in US cents, for
 * one year, as listed on their sites in December 2026 (the owner's
 * figures for the savings): WABEK's Business plan $1,908 a year
 * (waabek.com/pricing, $199 a month or $1,908 a year), webek.org's Premium
 * Design $300 a year (webek.org, $25.00 a month on the annual cycle).
 */
export const PARTNER_YEAR_USD_CENTS = { otp: 190_800, website: 30_000 } as const;

/** A partner's dollars in the page's currency: as they are, or in pounds at the day's rate; null without a rate. */
export function usdIn(cents: number, view: PriceView): Money | null {
  if (view.display === "USD") return { cents, currency: "USD" };
  if (!view.egpPerUsd) return null;
  return { cents: Math.round(cents * view.egpPerUsd), currency: "EGP" };
}

export interface BundleSavings {
  key: BundleChoice;
  discount: Money;
  /** In the page's currency, else in dollars when pounds have no rate. */
  otp: Money;
  website: Money;
  /** The sum, when the three are in one currency. */
  total: Money | null;
  /** The dollars were changed into pounds. */
  converted: boolean;
}

/** 253 What a choice saves: its code's discount, a year of WABEK Business and a year of the website. */
export function bundleSavings(price: BundlePrice, view: PriceView): BundleSavings {
  const discount: Money = { cents: price.full.cents - price.offer.cents, currency: price.full.currency };
  const asShown = (cents: number): Money => (price.full.currency === "USD" ? { cents, currency: "USD" } : (usdIn(cents, { ...view, display: price.full.currency }) ?? { cents, currency: "USD" }));
  const otp = asShown(PARTNER_YEAR_USD_CENTS.otp);
  const website = asShown(PARTNER_YEAR_USD_CENTS.website);
  const same = otp.currency === discount.currency && website.currency === discount.currency;
  return {
    key: price.key,
    discount,
    otp,
    website,
    total: same ? { cents: discount.cents + otp.cents + website.cents, currency: discount.currency } : null,
    converted: discount.currency === "EGP" && otp.currency === "EGP",
  };
}
