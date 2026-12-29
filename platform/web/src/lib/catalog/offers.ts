import { everyLang } from "../i18n/every-lang";
import type { CatalogCurrency, OrderOffer, StoreOffer, StoreOfferScope, StoreOfferTerms } from "../data/types";
import { customerLang } from "../i18n/customer-lang";
import { centsStep } from "../money/currencies";
import { centsToDecimal, formatCents } from "./money";

/**
 * 289.14 "Buy X, get Y" offers of a shop without a website (Yallapp's own
 * catalog), as the owner sets them in Dashboard › Store › Offers: buy 2 to
 * 10 units, get 1 to 10 more free or 1–100% off; on chosen products, one
 * category (with its sub-categories) or every product; from a day, until a
 * day, turned on or off.
 *
 * They apply by themselves in the cart, no code typed. Within an offer, the
 * cheapest qualifying units are the ones discounted: with `n` of its units
 * in the cart, `floor(n / (buy + get))` times `get` of the cheapest are,
 * and that many groups of the cheapest units count towards it. When several
 * offers could apply, the one that saves the most on the units still free
 * takes its units first, then the next on what is left: a unit counts
 * towards one offer at most and is never discounted twice. Each discounted
 * unit's saving is rounded to its currency's smallest amount (a whole yen).
 *
 * Offers come off the subtotal before a coupon, which takes its share of
 * what is left. The order keeps each one's terms, what it took off and
 * from which lines (`CatalogOrder.offers`, each line's `offerCents`), so the
 * total, refunds, a boutique's part and the payment providers' lines stay
 * right. Pure: no store, no clock but the one given.
 */

export const OFFER_LIMITS = { buyMin: 2, buyMax: 10, getMin: 1, getMax: 10, products: 100, offers: 50 } as const;

export const OFFER_SCOPES: readonly StoreOfferScope[] = ["products", "category", "all"];

/** Whether an offer is on at `now`: turned on, started and not ended. */
export function offerOn(offer: Pick<StoreOffer, "active" | "startsAt" | "endsAt">, now: Date): boolean {
  if (!offer.active) return false;
  if (offer.startsAt && offer.startsAt.getTime() > now.getTime()) return false;
  return !(offer.endsAt && offer.endsAt.getTime() <= now.getTime());
}

/** A product as the offers see it: its ID, its categories with their main ones, and whether it is a gift add-on. */
export interface OfferProduct {
  id: number;
  categoryIds: readonly number[];
  addon?: boolean;
}

/**
 * Whether an offer covers a product: one of its products; a product of its
 * category (`categoryIds` holds a product's categories and their main
 * ones); any product but a gift add-on for the whole shop.
 */
export function offerCovers(offer: Pick<StoreOffer, "scope" | "productIds" | "categoryId">, product: OfferProduct): boolean {
  switch (offer.scope) {
    case "products":
      return offer.productIds.includes(product.id);
    case "category":
      return offer.categoryId !== null && product.categoryIds.includes(offer.categoryId);
    case "all":
      return !product.addon;
  }
}

/** A product's categories and the main category of each (208 sub-categories), for `OfferProduct.categoryIds`. */
export function withMainCategories(categoryIds: readonly number[], parents: ReadonlyMap<number, number | null>): number[] {
  const out = new Set<number>(categoryIds);
  for (const id of categoryIds) {
    const parent = parents.get(id);
    if (parent != null) out.add(parent);
  }
  return [...out];
}

/** What one unit costing `unitCents` saves at `percent` off: all of it when free, else rounded to the currency's smallest amount. */
export function unitSaving(unitCents: number, percent: number, currency: CatalogCurrency): number {
  if (unitCents <= 0 || percent <= 0) return 0;
  if (percent >= 100) return unitCents;
  const step = centsStep(currency);
  const off = Math.round((unitCents * percent) / 100 / step) * step;
  return Math.max(0, Math.min(unitCents, off));
}

/** One cart line as the offers see it: its product and what one of its units costs now (its sale and options in). */
export interface OfferLine {
  product: OfferProduct;
  unitCents: number;
  quantity: number;
}

/** An offer the cart applied: what it took off, and from which lines (their index), how many units of each and what it took off each. */
export interface AppliedOffer {
  offer: StoreOffer;
  cents: number;
  lines: { line: number; units: number; cents: number }[];
}

export interface OffersResult {
  /** In the order they were applied (the biggest saving first). */
  applied: AppliedOffer[];
  totalCents: number;
  /** What the offers took off each line, by its index. */
  lineCents: number[];
}

type Unit = { line: number; cents: number; seq: number };

/** What an offer would do with the units still free: its groups' units (to take) and those it discounts with what each saves. */
function tryOffer(offer: StoreOffer, free: readonly Unit[], lines: readonly OfferLine[], currency: CatalogCurrency) {
  const size = offer.buy + offer.get;
  const covered = free.filter((u) => offerCovers(offer, lines[u.line]!.product));
  const groups = Math.floor(covered.length / size);
  if (groups === 0) return null;
  // The cheapest first; the same price, the line first in the cart first, so a quote is the same every time.
  const cheapest = [...covered].sort((a, b) => a.cents - b.cents || a.line - b.line || a.seq - b.seq);
  const discounted = cheapest.slice(0, groups * offer.get).map((u) => ({ unit: u, cents: unitSaving(u.cents, offer.percent, currency) }));
  const cents = discounted.reduce((sum, d) => sum + d.cents, 0);
  return cents > 0 ? { taken: cheapest.slice(0, groups * size), discounted, cents } : null;
}

/**
 * The offers on at `now` applied to the cart's `lines` (those the customer
 * can buy: a line not available is left out by the caller with quantity 0).
 */
export function applyOffers(offers: readonly StoreOffer[], lines: readonly OfferLine[], currency: CatalogCurrency, now: Date): OffersResult {
  const lineCents = lines.map(() => 0);
  let free: Unit[] = [];
  let seq = 0;
  lines.forEach((l, line) => {
    if (l.unitCents <= 0) return;
    for (let i = 0; i < l.quantity; i++) free.push({ line, cents: l.unitCents, seq: seq++ });
  });
  let left = offers.filter((o) => offerOn(o, now) && o.buy >= 1 && o.get >= 1);
  const applied: AppliedOffer[] = [];
  while (left.length > 0 && free.length > 0) {
    let best: { offer: StoreOffer; result: NonNullable<ReturnType<typeof tryOffer>> } | null = null;
    for (const offer of left) {
      const result = tryOffer(offer, free, lines, currency);
      // The biggest saving; the same, the oldest offer.
      if (result && (!best || result.cents > best.result.cents || (result.cents === best.result.cents && offer.id < best.offer.id))) best = { offer, result };
    }
    if (!best) break;
    const taken = new Set(best.result.taken.map((u) => u.seq));
    free = free.filter((u) => !taken.has(u.seq));
    left = left.filter((o) => o.id !== best!.offer.id);
    const byLine = new Map<number, { units: number; cents: number }>();
    for (const d of best.result.discounted) {
      const at = byLine.get(d.unit.line) ?? { units: 0, cents: 0 };
      byLine.set(d.unit.line, { units: at.units + 1, cents: at.cents + d.cents });
      lineCents[d.unit.line]! += d.cents;
    }
    applied.push({
      offer: best.offer,
      cents: best.result.cents,
      lines: [...byLine].sort((a, b) => a[0] - b[0]).map(([line, at]) => ({ line, ...at })),
    });
  }
  return { applied, totalCents: applied.reduce((sum, a) => sum + a.cents, 0), lineCents };
}

/** An applied offer as the order keeps it. */
export function orderOfferOf(a: AppliedOffer): OrderOffer {
  return { offerId: a.offer.id, buy: a.offer.buy, get: a.offer.get, percent: a.offer.percent, cents: a.cents, lines: a.lines.map((l) => ({ ...l })) };
}

/** What an order's offers took off, in all. */
export function orderOffersCents(order: { offers?: readonly Pick<OrderOffer, "cents">[] | null }): number {
  return (order.offers ?? []).reduce((sum, o) => sum + o.cents, 0);
}

/** A line's total after its offers (what the customer pays for it before a coupon). */
export function lineAfterOffers(line: { unitCents: number; quantity: number; offerCents?: number }): number {
  return line.unitCents * line.quantity - (line.offerCents ?? 0);
}

/**
 * The order's lines as a payment provider takes them, adding up to what is
 * charged for the products: each line less its offers, then the coupon's
 * and the points' `discountCents` spread over them (`spreadDiscount`). A
 * line its offers made free keeps one cent, taken from the others.
 */
export function providerLineCents(lines: readonly { unitCents: number; quantity: number; offerCents?: number }[], discountCents: number, spread: (lineCents: number[], discountCents: number) => number[]): number[] {
  // Only a line its offers emptied is raised to a cent; any other line goes on as it is.
  const after = lines.map((l) => ((l.offerCents ?? 0) > 0 ? Math.max(1, lineAfterOffers(l)) : lineAfterOffers(l)));
  const short = lines.reduce((sum, l, i) => sum + (after[i]! - lineAfterOffers(l)), 0);
  const out = spread(after, discountCents + short);
  if (!lines.some((l) => (l.offerCents ?? 0) > 0)) return out;
  // A one-cent line last can't give its share: the rest comes from the lines with most left, so the lines still add up.
  const total = after.reduce((a, b) => a + b, 0);
  let extra = out.reduce((a, b) => a + b, 0) - (total - Math.min(discountCents + short, Math.max(0, total - after.length)));
  const order = out.map((_, i) => i).sort((a, b) => out[b]! - out[a]! || a - b);
  for (const i of order) {
    if (extra <= 0) break;
    const taken = Math.min(extra, out[i]! - 1);
    out[i] = out[i]! - taken;
    extra -= taken;
  }
  return out;
}

// The badge

/** How much of what is bought an offer gives back: `get` of `buy + get` units at `percent` off; the better offer for a product's badge. */
function offerShare(o: StoreOfferTerms): number {
  return (o.get * o.percent) / (o.buy + o.get);
}

/** The offer on now that gives most on a product, for its badge; null for none. The same share: the fewest to buy, then the oldest. */
export function bestOfferFor(offers: readonly StoreOffer[], product: OfferProduct, now: Date): StoreOffer | null {
  let best: StoreOffer | null = null;
  for (const o of offers) {
    if (!offerOn(o, now) || !offerCovers(o, product)) continue;
    if (!best || offerShare(o) > offerShare(best) || (offerShare(o) === offerShare(best) && (o.buy < best.buy || (o.buy === best.buy && o.id < best.id)))) best = o;
  }
  return best;
}

const OFFER_WORDS = everyLang({
  en: (o: { buy: number; get: number; percent: number }) => (o.percent >= 100 ? `Buy ${o.buy}, get ${o.get} free` : `Buy ${o.buy}, get ${o.get} at ${o.percent}% off`),
  ar: (o) => (o.percent >= 100 ? `اشترِ ${o.buy} واحصل على ${o.get} مجانًا` : `اشترِ ${o.buy} واحصل على ${o.get} بخصم ${o.percent}%`),
  tr: (o) => (o.percent >= 100 ? `${o.buy} alana ${o.get} bedava` : `${o.buy} alana ${o.get} %${o.percent} indirimli`),
  fr: (o) => (o.percent >= 100 ? `${o.buy} achetés = ${o.get} offert${o.get > 1 ? "s" : ""}` : `${o.buy} achetés, ${o.get} à -${o.percent} %`),
});

/** "Buy 2, get 1 free", "Buy 3, get 1 at 50% off", in the customer's language (English for one Yallapp hasn't). Latin digits. */
export function offerLabel(o: StoreOfferTerms, lang?: string | null): string {
  return OFFER_WORDS[customerLang(lang)](o);
}

/** `ProductOffer` in the contract: a product's badge. */
export function productOfferJson(o: StoreOffer, lang?: string | null) {
  return { id: o.id, buy: o.buy, get: o.get, percent: o.percent, label: offerLabel(o, lang), ends_at: o.endsAt ? o.endsAt.toISOString() : null };
}

/** `CartOffer` in the contract: an offer the cart applied, what it saves and the lines it touched (their index in `lines`). */
export function cartOfferJson(a: { offer: StoreOfferTerms & { id: number }; cents: number; lines: readonly { line: number; units: number; cents: number }[] }, lineIds: readonly { product_id: number; variation_id: number | null }[], currency: CatalogCurrency, lang?: string | null) {
  return {
    id: a.offer.id,
    buy: a.offer.buy,
    get: a.offer.get,
    percent: a.offer.percent,
    label: offerLabel(a.offer, lang),
    saving: formatCents(a.cents, currency),
    saving_amount: centsToDecimal(a.cents, currency),
    currency,
    lines: a.lines.map((l) => ({
      line: l.line,
      product_id: lineIds[l.line]?.product_id ?? 0,
      variation_id: lineIds[l.line]?.variation_id ?? null,
      units: l.units,
      saving: formatCents(l.cents, currency),
      saving_amount: centsToDecimal(l.cents, currency),
      currency,
    })),
  };
}

// The dashboard's form

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

export type OfferFields = Pick<StoreOffer, "buy" | "get" | "percent" | "scope" | "productIds" | "categoryId" | "startsAt" | "endsAt">;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Dashboard › Store › Offers' form: buy and get, free or a share off, what
 * it applies to (`productIds` comma-separated, `categoryId`), and its start
 * and end days (UTC, as a coupon's). `editing` an existing one: its end may
 * already have passed (it is then off by its dates).
 */
export function parseOfferForm(v: Record<string, string>, now: Date, options: { editing?: boolean } = {}): Parsed<OfferFields> {
  const errors: Record<string, string> = {};
  const int = (key: string) => {
    const text = (v[key] ?? "").trim();
    return /^\d{1,3}$/.test(text) ? Number(text) : NaN;
  };
  const buy = int("buy");
  if (!(buy >= OFFER_LIMITS.buyMin && buy <= OFFER_LIMITS.buyMax)) errors.buy = `Enter how many to buy, from ${OFFER_LIMITS.buyMin} to ${OFFER_LIMITS.buyMax}.`;
  const get = int("get");
  if (!(get >= OFFER_LIMITS.getMin && get <= OFFER_LIMITS.getMax)) errors.get = `Enter how many they get, from ${OFFER_LIMITS.getMin} to ${OFFER_LIMITS.getMax}.`;
  let percent = 100;
  if (v.kind === "percent") {
    percent = int("percent");
    if (!(percent >= 1 && percent <= 100)) errors.percent = "Enter a percentage from 1 to 100.";
  }
  const scope: StoreOfferScope = v.scope === "products" || v.scope === "category" ? v.scope : "all";
  const productIds =
    scope === "products"
      ? [
          ...new Set(
            (v.productIds ?? "")
              .split(/[\s,]+/)
              .map((x) => Number(x))
              .filter((x) => Number.isSafeInteger(x) && x > 0),
          ),
        ].slice(0, OFFER_LIMITS.products)
      : [];
  if (scope === "products" && productIds.length === 0) errors.productIds = "Choose the products it applies to.";
  const categoryText = (v.categoryId ?? "").trim();
  const categoryId = scope === "category" && /^\d{1,15}$/.test(categoryText) && Number(categoryText) > 0 ? Number(categoryText) : null;
  if (scope === "category" && categoryId === null) errors.categoryId = "Choose the category it applies to.";
  const endsText = (v.endsOn ?? "").trim();
  let endsAt: Date | null = null;
  if (endsText !== "") {
    endsAt = DAY.test(endsText) ? new Date(`${endsText}T23:59:59Z`) : null;
    if (!endsAt || Number.isNaN(endsAt.getTime()) || (!options.editing && endsAt.getTime() <= now.getTime())) errors.endsOn = "Choose a day from today on, or leave it empty.";
  }
  const startsText = (v.startsOn ?? "").trim();
  let startsAt: Date | null = null;
  if (startsText !== "") {
    startsAt = DAY.test(startsText) ? new Date(`${startsText}T00:00:00Z`) : null;
    if (!startsAt || Number.isNaN(startsAt.getTime())) errors.startsOn = "Choose a day, or leave it empty.";
    else if (endsAt && startsAt.getTime() > endsAt.getTime()) errors.startsOn = "It must start before it ends.";
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { buy, get, percent, scope, productIds, categoryId, startsAt, endsAt } };
}

/** A saved offer as the form shows it. */
export function offerFormValues(o: StoreOffer): Record<string, string> {
  const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
  return {
    buy: String(o.buy),
    get: String(o.get),
    kind: o.percent >= 100 ? "free" : "percent",
    percent: o.percent >= 100 ? "" : String(o.percent),
    scope: o.scope,
    productIds: o.productIds.join(","),
    categoryId: o.categoryId !== null ? String(o.categoryId) : "",
    startsOn: day(o.startsAt),
    endsOn: day(o.endsAt),
  };
}
