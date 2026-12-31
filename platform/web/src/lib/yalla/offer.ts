import type { DisplayCurrency } from "../billing/prices";
import type { AccountYalla } from "./access";
import { amountText, discounted, yallaPriceAsYallapp } from "./prices";
import { COMES_WITH, DEFAULT_BUNDLE, holdingOf, productsOfItem, type YallaBilling, type YallaItem, type YallaItemPrice, type YallaProduct, YALLA_PRODUCTS } from "./types";

/** 238 One item of the offer, as GET /plugin/yalla-lms/offer and the dashboard show it. */
export interface YallaOfferItem {
  item: YallaItem;
  /** Bought and running (a bundle: all of its products). */
  owned: boolean;
  /** Included by the account's plan or an add-on (a bundle: all of its products). */
  included: boolean;
  /** The list price and the price after the plan's discount, in `currency`; null when it can't be priced in it (pounds without a rate). */
  listCents: number | null;
  finalCents: number | null;
  /** The plan's discount on this item (0 without one, or without an active plan). */
  discountPercent: number;
  /** 251 What the price pays for: a year, a month, or once. */
  billing: YallaBilling;
}

export interface YallaOffer {
  currency: DisplayCurrency;
  items: YallaOfferItem[];
}

/** 251 What the offer is made of besides the prices: the items on sale, each one's period, and the bundle's products. */
export interface YallaOfferOptions {
  items?: readonly YallaItem[];
  billing?: Partial<Record<YallaItem, YallaBilling>>;
  bundle?: readonly YallaProduct[];
}

/** 238's items, the offer's until 251's Yalla Exams has a published release. */
export const ITEMS_238: readonly YallaItem[] = ["yalla_lms", "yalla_theme", "bundle"];

/**
 * 251 The items on sale: Yalla LMS and the theme (sold since 238), Yalla
 * Exams once it has a published release (nothing to download before), and
 * the bundle when every product it gives is on sale. The order is 238's,
 * with Yalla Exams before the bundle. 321 A product that comes with others
 * needs a release and a price (`priced`; the team may leave it empty):
 * without both it only comes with them.
 */
export function yallaItemsOnSale(released: readonly YallaProduct[], bundle: readonly YallaProduct[] = DEFAULT_BUNDLE, priced: readonly YallaProduct[] = []): YallaItem[] {
  const has = (p: YallaProduct) => (p !== "yalla_exams" && !COMES_WITH[p]) || released.includes(p);
  const products: YallaItem[] = YALLA_PRODUCTS.filter((p) => has(p) && (!COMES_WITH[p] || priced.includes(p)));
  return bundle.every(has) ? [...products, "bundle"] : products;
}

/** The price of an item in a currency: the dollars, or the pounds charged (the team's, else the dollars at the rate). */
function centsIn(price: YallaItemPrice, percent: number, currency: DisplayCurrency, egpPerUsd: number | null | undefined): number | null {
  if (currency === "USD") return discounted(price.usdCents, percent);
  return yallaPriceAsYallapp(price, percent, egpPerUsd)?.egpCents ?? null;
}

type OfferAccount = Pick<AccountYalla, "owned" | "included" | "discountPercent" | "activePlan"> & Partial<Pick<AccountYalla, "discounts">>;

/**
 * The items for an account (null: a visitor, list prices only). Each
 * item's discount (251 the plan's rule for it) applies while the account
 * has an active plan; without one, everything is at its list price.
 */
export function yallaOffer(account: OfferAccount | null, prices: Record<YallaItem, YallaItemPrice>, currency: DisplayCurrency, egpPerUsd: number | null | undefined, options: YallaOfferOptions = {}): YallaOffer {
  const bundle = options.bundle ?? DEFAULT_BUNDLE;
  return {
    currency,
    items: (options.items ?? ITEMS_238).map((item) => {
      const products = productsOfItem(item, bundle);
      const percent = account?.activePlan ? (account.discounts?.[item] ?? account.discountPercent) : 0;
      return {
        item,
        owned: account ? products.every((p) => holdingOf(account.owned, p) !== undefined) : false,
        included: account ? products.every((p) => holdingOf(account.included, p) !== undefined) : false,
        listCents: centsIn(prices[item], 0, currency, egpPerUsd),
        finalCents: centsIn(prices[item], percent, currency, egpPerUsd),
        discountPercent: percent,
        billing: options.billing?.[item] ?? "year",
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
      price: { amount: i.listCents === null ? null : amountText(i.listCents), currency: offer.currency, billing: i.billing },
      discount: i.discountPercent > 0 ? { percent: i.discountPercent } : null,
      final: { amount: i.finalCents === null ? null : amountText(i.finalCents), currency: offer.currency },
      buy_url: buyUrl(i.item),
    })),
  };
}
