import type { CatalogCurrency, CatalogProduct, StoreGroupDeal } from "../data/types";
import { dealTarget, GROUP_LIMITS } from "./group-deals";
import { parsePrice, priceInput } from "./money";
import { optionGroupsOf } from "./options";
import { variantsOf } from "./variants";

/**
 * 289.16 The dashboard's form for a group deal (Store › Group deals): its
 * fields read and checked, a saved deal as the form shows it. What it says
 * goes to the owner, in the dashboard's language (src/i18n/dashboard/groups.ts
 * `known`), never to the app.
 */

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
