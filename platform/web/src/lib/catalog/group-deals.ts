import type { CatalogCurrency, CatalogOrder, CatalogProduct, CatalogVariant, StoreGroup, StoreGroupDeal } from "../data/types";
import type { RateLimitRule } from "../rate-limit";
import { centsToDecimal, formatCents, parsePrice, priceInput } from "./money";
import { optionGroupsOf } from "./options";
import { GROUP_PAY_LINK_MINUTES } from "./settings";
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

type GroupLang = "en" | "ar" | "tr";
const langOf = (lang: string | null | undefined): GroupLang => {
  const code = (lang ?? "").toLowerCase().split(/[-_]/)[0];
  return code === "ar" || code === "tr" ? code : "en";
};

/** "Group price ₺350", in English, Arabic or Turkish (any other language: English): its pill on product cards. */
export function groupPriceLabel(price: string, lang?: string | null): string {
  switch (langOf(lang)) {
    case "ar":
      return `سعر المجموعة ${price}`;
    case "tr":
      return `Grup fiyatı ${price}`;
    default:
      return `Group price ${price}`;
  }
}

/**
 * `ProductGroupDeal` in the contract: a deal on a product, with its open
 * group (its terms, how many joined, the time left); without one, the
 * deal's terms for the group the next customer starts.
 */
export function productGroupDealJson(input: { deal: StoreGroupDeal; group: StoreGroup | null; target: DealTarget; currency: CatalogCurrency; now: Date; lang: string | null }) {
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

// The dashboard's form (Store › Group deals).

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };
export type GroupDealFields = Pick<StoreGroupDeal, "productId" | "variantId" | "priceCents" | "size" | "hours" | "startsAt" | "endsAt">;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = (text: string, time: string) => {
  if (!DAY.test(text)) return null;
  const at = new Date(`${text}T${time}Z`);
  return Number.isNaN(at.getTime()) || !at.toISOString().startsWith(text) ? null : at;
};

/**
 * The form's fields: `product` (`<product id>` or `<product id>:<variant
 * id>`), `price`, `size`, `duration` with `unit` (`hours` or `days`),
 * `startsOn` and `endsOn` (YYYY-MM-DD or empty). The product and its price
 * are checked against the shop's products by the action (`checkDealTarget`).
 */
export function parseGroupDealForm(v: Record<string, string>, now: Date, currency: CatalogCurrency, options: { editing?: boolean } = {}): Parsed<GroupDealFields> {
  const errors: Record<string, string> = {};
  const chosen = /^(\d{1,15})(?::(\d{1,15}))?$/.exec((v.product ?? "").trim());
  if (!chosen) errors.product = "Choose the product.";
  const priceCents = parsePrice(v.price ?? "", currency);
  if (priceCents === null || priceCents <= 0) errors.price = "Enter the group price, like 350.";
  const size = /^\d{1,3}$/.test((v.size ?? "").trim()) ? Number(v.size) : NaN;
  if (!(size >= GROUP_LIMITS.sizeMin && size <= GROUP_LIMITS.sizeMax)) errors.size = `Enter how many people complete a group, from ${GROUP_LIMITS.sizeMin} to ${GROUP_LIMITS.sizeMax}.`;
  const amount = /^\d{1,3}$/.test((v.duration ?? "").trim()) ? Number(v.duration) : NaN;
  const hours = v.unit === "days" ? amount * 24 : amount;
  if (!(hours >= GROUP_LIMITS.hoursMin && hours <= GROUP_LIMITS.hoursMax)) errors.duration = "A group stays open from 1 hour to 14 days.";
  const endsText = (v.endsOn ?? "").trim();
  let endsAt: Date | null = null;
  if (endsText !== "") {
    endsAt = day(endsText, "23:59:59");
    if (!endsAt || (!options.editing && endsAt.getTime() <= now.getTime())) errors.endsOn = "Choose a day from today on, or leave it empty.";
  }
  const startsText = (v.startsOn ?? "").trim();
  let startsAt: Date | null = null;
  if (startsText !== "") {
    startsAt = day(startsText, "00:00:00");
    if (!startsAt) errors.startsOn = "Choose a day, or leave it empty.";
    else if (endsAt && startsAt.getTime() > endsAt.getTime()) errors.startsOn = "It must start before it ends.";
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { productId: Number(chosen![1]), variantId: chosen![2] ? Number(chosen![2]) : null, priceCents: priceCents!, size, hours, startsAt, endsAt } };
}

/** The deal's product, checked: one of the shop's it can sell this way, its variant when it has some, and the group price below its own. */
export function checkDealTarget(product: CatalogProduct | null, fields: Pick<GroupDealFields, "variantId" | "priceCents">): { ok: true } | { ok: false; field: "product" | "price"; message: string } {
  if (!product || product.addon) return { ok: false, field: "product", message: "Choose the product." };
  if (product.digital) return { ok: false, field: "product", message: "A digital product can't be a group deal." };
  if (variantsOf(product) && fields.variantId === null) return { ok: false, field: "product", message: "Choose which of its variants." };
  if (optionGroupsOf(product).some((g) => g.min > 0)) return { ok: false, field: "product", message: "A product with options customers must choose can't be a group deal." };
  const target = dealTarget({ ...product, active: true }, fields.variantId);
  if (!target) return { ok: false, field: "product", message: "Choose the product." };
  if (fields.priceCents >= target.priceCents) return { ok: false, field: "price", message: "The group price must be below the product's price." };
  return { ok: true };
}

/** A saved deal as the form shows it. */
export function groupDealFormValues(deal: StoreGroupDeal, currency: CatalogCurrency): Record<string, string> {
  const dayOf = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
  const inDays = deal.hours % 24 === 0;
  return {
    product: deal.variantId !== null ? `${deal.productId}:${deal.variantId}` : String(deal.productId),
    price: priceInput(deal.priceCents, currency),
    size: String(deal.size),
    duration: String(inDays ? deal.hours / 24 : deal.hours),
    unit: inDays ? "days" : "hours",
    startsOn: dayOf(deal.startsAt),
    endsOn: dayOf(deal.endsAt),
  };
}
