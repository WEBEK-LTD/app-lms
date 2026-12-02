import type { DisplayCurrency } from "../billing/prices";
import type { AccountYalla } from "./access";
import { amountText, discounted, yallaPriceAsYallapp } from "./prices";
import { productsOfItem, YALLA_ITEMS, type YallaItem, type YallaItemPrice } from "./types";

/** 238 One item of the offer, as GET /plugin/yalla-lms/offer and the dashboard show it. */
export interface YallaOfferItem {
  item: YallaItem;
  /** Bought and running (a bundle: both). */
  owned: boolean;
  /** Included by the account's plan or an add-on (a bundle: both). */
  included: boolean;
  /** The list price and the price after the plan's discount, in `currency`; null when it can't be priced in it (pounds without a rate). */
  listCents: number | null;
  finalCents: number | null;
  /** The plan's discount (0 without one, or without an active plan). */
  discountPercent: number;
}

export interface YallaOffer {
  currency: DisplayCurrency;
  items: YallaOfferItem[];
}

/** The price of an item in a currency: the dollars, or the pounds charged (the team's, else the dollars at the rate). */
function centsIn(price: YallaItemPrice, percent: number, currency: DisplayCurrency, egpPerUsd: number | null | undefined): number | null {
  if (currency === "USD") return discounted(price.usdCents, percent);
  return yallaPriceAsYallapp(price, percent, egpPerUsd)?.egpCents ?? null;
}

/**
 * The three items for an account (null: a visitor, list prices only). The
 * plan's discount applies to every item while the account has an active
 * plan; without one, everything is at its list price.
 */
export function yallaOffer(account: Pick<AccountYalla, "owned" | "included" | "discountPercent" | "activePlan"> | null, prices: Record<YallaItem, YallaItemPrice>, currency: DisplayCurrency, egpPerUsd: number | null | undefined): YallaOffer {
  const percent = account?.activePlan ? account.discountPercent : 0;
  return {
    currency,
    items: YALLA_ITEMS.map((item) => {
      const products = productsOfItem(item);
      return {
        item,
        owned: account ? products.every((p) => account.owned[p] !== undefined) : false,
        included: account ? products.every((p) => account.included[p] !== undefined) : false,
        listCents: centsIn(prices[item], 0, currency, egpPerUsd),
        finalCents: centsIn(prices[item], percent, currency, egpPerUsd),
        discountPercent: percent,
      };
    }),
  };
}

/** The offer as the API answers it (`currency` and `items`, amounts like "400.00"). */
export function yallaOfferBody(offer: YallaOffer, buyUrl: (item: YallaItem) => string) {
  return {
    currency: offer.currency,
    items: offer.items.map((i) => ({
      product: i.item,
      owned: i.owned,
      included: i.included,
      price: { amount: i.listCents === null ? null : amountText(i.listCents), currency: offer.currency, billing: "year" as const },
      discount: i.discountPercent > 0 ? { percent: i.discountPercent } : null,
      final: { amount: i.finalCents === null ? null : amountText(i.finalCents), currency: offer.currency },
      buy_url: buyUrl(i.item),
    })),
  };
}
