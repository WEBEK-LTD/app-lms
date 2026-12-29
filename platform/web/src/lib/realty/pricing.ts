import { priceInput } from "../catalog/money";
import { currencyDigits } from "../money/currencies";
import type { CatalogCurrency } from "../data/types";
import type { RealtyModelData, RealtyPlan, RealtyUnitData } from "./types";

/** 309 A unit's price from its area: the metre's price, more for each storey above the first. In whole units of money. */
export function unitPrice(area: number, perMetreCents: number, floorPercent: number, floor: number): number {
  const raise = 1 + (floorPercent / 100) * Math.max(0, floor - 1);
  return Math.round((area * perMetreCents * raise) / 100) * 100;
}

export interface RealtySchedule {
  downCents: number;
  /** How many instalments; 0 when it is all paid at once. */
  count: number;
  /** Each one, but the last, which takes what rounding left. */
  eachCents: number;
  lastCents: number;
  every: RealtyPlan["every"];
}

/** A price in instalments: the down payment, then equal ones. No interest; the parts always add up to the price. */
export function schedule(priceCents: number, plan: RealtyPlan): RealtySchedule {
  const count = plan.downPercent >= 100 ? 0 : Math.floor((plan.years * 12) / plan.every);
  if (count === 0) return { downCents: priceCents, count: 0, eachCents: 0, lastCents: 0, every: plan.every };
  const downCents = Math.round((priceCents * plan.downPercent) / 10_000) * 100;
  const rest = priceCents - downCents;
  const eachCents = Math.floor(rest / count / 100) * 100;
  return { downCents, count, eachCents, lastCents: rest - eachCents * (count - 1), every: plan.every };
}

const localeOf = (lang: string) => (lang === "ar" ? "ar-EG-u-nu-latn" : lang);

/** "5,400,000 EGP", and in Arabic with the currency's own name ("ج.م."): whole units, as prices of homes are said. `short`: "5.4 million". */
export function realtyMoney(cents: number, currency: CatalogCurrency, lang: string, short = false): string {
  const locale = localeOf(lang);
  const amount = cents / 100;
  const whole = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "symbol", minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2 });
  if (!short || amount < 1_000_000) return whole.format(amount);
  const sign = whole.formatToParts(0).find((p) => p.type === "currency")?.value ?? currency;
  return `${new Intl.NumberFormat(locale, { notation: "compact", compactDisplay: "long", maximumFractionDigits: 2 }).format(amount)} ${sign}`;
}

type Sized = Pick<RealtyUnitData, "area" | "bedrooms" | "bathrooms">;

/** A unit's own size and rooms, or its model's. */
export function unitSize(unit: Sized, model: Pick<RealtyModelData, "area" | "bedrooms" | "bathrooms"> | null | undefined): Sized {
  return { area: unit.area ?? model?.area ?? null, bedrooms: unit.bedrooms ?? model?.bedrooms ?? null, bathrooms: unit.bathrooms ?? model?.bathrooms ?? null };
}

/** A price as its field shows it: "24,500,000", easy to read and read back the same. A currency with three digits after its point keeps them plain, as "250,000" would read as 250 there. */
export function priceField(cents: number | null | undefined, currency: CatalogCurrency): string {
  const plain = priceInput(cents, currency);
  if (currencyDigits(currency) > 2) return plain;
  const [whole, part] = plain.split(".");
  return whole!.replace(/\B(?=(\d{3})+$)/g, ",") + (part && Number(part) > 0 ? `.${part}` : "");
}
