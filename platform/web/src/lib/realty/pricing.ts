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

type Sized = Pick<RealtyUnitData, "area" | "bedrooms" | "bathrooms">;

/** A unit's own size and rooms, or its model's. */
export function unitSize(unit: Sized, model: Pick<RealtyModelData, "area" | "bedrooms" | "bathrooms"> | null | undefined): Sized {
  return { area: unit.area ?? model?.area ?? null, bedrooms: unit.bedrooms ?? model?.bedrooms ?? null, bathrooms: unit.bathrooms ?? model?.bathrooms ?? null };
}
