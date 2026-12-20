import type { CatalogCurrency, CatalogOrder, CatalogProduct, CatalogVariant, StoreGroup, StoreGroupDeal } from "../data/types";
import type { RateLimitRule } from "../rate-limit";
import { centsToDecimal, formatCents } from "./money";
import { optionGroupsOf } from "./options";
import { GROUP_PAY_LINK_MINUTES } from "./settings";
import { groupPriceLabel } from "./group-words";
import { productNameIn, wordIn } from "./product-langs";
import { variantMax, variantPrices, variantsOf } from "./variants";

/**
 * 289.16 Group buying in a shop without a website (Store › Group deals):
 * the owner puts one product, or one variant of it, at a group price, for a
 * group of 2 to 50 customers who join within 1 hour to 14 days, from a day
 * until a day, and turns it off and on. One group of a deal is open at a
 * time; when it completes or fails, the next customer starts a new one.
 *
 * Joining is free (quantity 1–5, once per group, leaving while it's open).
 * Nothing is charged until the group is complete: then each member gets an
 * order at the group price, waiting for its payment for 24 hours on the
 * shop's payment page (lib/catalog/groups.ts). The group price is final:
 * no "Buy X, get Y" offer, coupon or points on top; shipping as usual.
 *
 * This file is what the products, the payment page and the dashboard need
 * (no store, no clock but the one given); the joining, the orders and the
 * notifications are in groups.ts.
 */

export const GROUP_LIMITS = { sizeMin: 2, sizeMax: 50, hoursMin: 1, hoursMax: 14 * 24, quantityMax: 5, deals: 100 } as const;

/** How long a complete group's members have to pay their orders (lib/catalog/settings.ts `payLinkExpired`). */
export const GROUP_PAY_HOURS = GROUP_PAY_LINK_MINUTES / 60;

/** Joins and leaves of one customer: plenty for changing their mind, never a flood. */
export const GROUP_JOIN_LIMIT: RateLimitRule = { name: "store-group:user", limit: 20, windowSeconds: 60 * 60 };

const HOUR_MS = 3_600_000;

/** A deal customers can join now: on, and within its days. */
export function dealOn(deal: Pick<StoreGroupDeal, "active" | "startsAt" | "endsAt">, now: Date): boolean {
  if (!deal.active) return false;
  if (deal.startsAt && deal.startsAt.getTime() > now.getTime()) return false;
  return !(deal.endsAt && deal.endsAt.getTime() <= now.getTime());
}

/** When a group opened now ends: its hours, and never after the deal's last day. */
export function groupEndsAt(deal: Pick<StoreGroupDeal, "hours" | "endsAt">, now: Date): Date {
  const end = now.getTime() + deal.hours * HOUR_MS;
  return new Date(deal.endsAt ? Math.min(end, deal.endsAt.getTime()) : end);
}

/** An open group whose time hasn't ended (one whose time ended fails on the next join or the frequent job). */
export function groupOpen(group: Pick<StoreGroup, "status" | "endsAt"> | null | undefined, now: Date): boolean {
  return group?.status === "open" && group.endsAt.getTime() > now.getTime();
}

/** The product's or variant's price now (its sale price when it has one), and how many are left (null: not counted). */
export interface DealTarget {
  product: CatalogProduct;
  variant: CatalogVariant | null;
  priceCents: number;
  stock: number | null;
}

/**
 * What a deal (or a group's terms) is on, while it can be sold: the product
 * on, shipped (a digital product isn't sold in the iPhone app) and not a
 * gift add-on, without choices the customer must make (its options), and its
 * variant on when it has variants. Null otherwise.
 */
export function dealTarget(product: CatalogProduct | null | undefined, variantId: number | null): DealTarget | null {
  if (!product || !product.active || product.addon || product.digital) return null;
  if (optionGroupsOf(product).some((g) => g.min > 0)) return null;
  const variants = variantsOf(product);
  if (variants) {
    const variant = variantId === null ? undefined : variants.items.find((v) => v.id === variantId);
    if (!variant || !variant.active) return null;
    return { product, variant, priceCents: variantPrices(product, variant).now, stock: variantMax(product, variant) };
  }
  if (variantId !== null) return null;
  const sale = product.salePriceCents;
  return { product, variant: null, priceCents: sale !== null && sale < product.priceCents ? sale : product.priceCents, stock: product.stock };
}

/** The variant's values in the app's language ("Red, L"). */
export function dealVariantName(target: Pick<DealTarget, "product" | "variant">, lang: string | null | undefined): string | null {
  return target.variant ? target.variant.values.map((v) => wordIn(target.product, lang, v)).join(", ") : null;
}

/** The order's line name: the product's own, with its variant ("Tee - Red, L"), as a checkout names it. */
export function dealLineName(target: Pick<DealTarget, "product" | "variant">): string {
  return target.variant ? `${target.product.name} - ${target.variant.values.join(", ")}` : target.product.name;
}

/** "Group price ₺350": its pill on product cards (group-words.ts, which the canvas draws in the browser). */
export { groupPriceLabel };

/**
 * `ProductGroupDeal` in the contract: a deal on a product, with its open
 * group (its terms, how many joined, the time left); without one, the
 * deal's terms for the group the next customer starts.
 */
export function productGroupDealJson(input: { deal: StoreGroupDeal; group: StoreGroup | null; target: DealTarget; currency: CatalogCurrency; now: Date; lang: string | null; needsPlace: boolean }) {
  const { deal, target, currency, now, lang } = input;
  const open = groupOpen(input.group, now) ? input.group! : null;
  const priceCents = open?.priceCents ?? deal.priceCents;
  const size = open?.size ?? deal.size;
  const members = open?.memberCount ?? 0;
  const price = formatCents(priceCents, currency);
  return {
    id: deal.id,
    product_id: target.product.id,
    variation_id: target.variant?.id ?? null,
    variation_name: dealVariantName(target, lang),
    price,
    price_amount: centsToDecimal(priceCents, currency),
    regular_price: formatCents(target.priceCents, currency),
    regular_price_amount: centsToDecimal(target.priceCents, currency),
    currency,
    percent_off: target.priceCents > 0 ? Math.max(0, Math.round((1 - priceCents / target.priceCents) * 100)) : 0,
    label: groupPriceLabel(price, lang),
    size,
    members,
    places_left: Math.max(0, size - members),
    group_id: open?.id ?? null,
    ends_at: open ? open.endsAt.toISOString() : null,
    seconds_left: open ? Math.max(0, Math.floor((open.endsAt.getTime() - now.getTime()) / 1000)) : null,
    hours: deal.hours,
    deal_ends_at: deal.endsAt ? deal.endsAt.toISOString() : null,
    max_quantity: Math.max(1, Math.min(GROUP_LIMITS.quantityMax, target.stock ?? GROUP_LIMITS.quantityMax)),
    // Joining takes where it goes (`place`), as the checkout does: the product ships, and the shop delivers to some places only or prices by place.
    needs_place: input.needsPlace,
  };
}

/**
 * Whether a deal shows on its product now: on, its product sold with stock
 * left, and its price below the product's own now (a deal that saves
 * nothing isn't shown).
 */
export function dealShown(deal: StoreGroupDeal, target: DealTarget | null, now: Date): target is DealTarget {
  return dealOn(deal, now) && target !== null && (target.stock === null || target.stock > 0) && deal.priceCents < target.priceCents;
}

/** The product's name in the app's language, for a group's card. */
export const dealProductName = (target: Pick<DealTarget, "product">, lang: string | null | undefined): string => productNameIn(target.product, lang);

// The payment page (app/actions/pay.ts): a group order's payment.

/** A group order's pay link lasts 24 hours (`GROUP_PAY_HOURS`); null for an ordinary order. */
export function groupPayBy(order: Pick<CatalogOrder, "createdAt"> & Partial<Pick<CatalogOrder, "groupBuy">>): Date | null {
  return order.groupBuy ? new Date(order.createdAt.getTime() + GROUP_PAY_HOURS * HOUR_MS) : null;
}

/** Whether the group order's product can still be paid for: sold, with its quantity in stock. */
export function groupOrderInStock(order: Pick<CatalogOrder, "lines">, product: CatalogProduct | null): boolean {
  const line = order.lines[0];
  if (!line) return false;
  const target = dealTarget(product, line.variantId ?? null);
  return target !== null && (target.stock === null || target.stock >= line.quantity);
}
