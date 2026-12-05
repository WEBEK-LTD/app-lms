import type { Coupon, OccasionPlans, OccasionRecord, OccasionTemplate, OccasionWebsiteStatus } from "../data/types";
import { LIFETIME_MONTHS, type PeriodMonths } from "../billing/periods";
import { mainPeriodOf, PLANS, REGULAR_PLANS, STUDIO_PLANS, type Plan, type PlanInfo, type StudioPlan } from "../plans";

/**
 * 124 Occasions (Admin › Occasions): an offer for a season, such as Black
 * Friday, with its own page on the website, its coupon and its email. The
 * team sets its days, its discount, its code and its plans, extends it, or
 * runs it again the next year; each occasion's page and words are a
 * template of the site's (site/occasions), one per kind of occasion.
 *
 * The offer is a coupon (lib/billing/coupons.ts): saving an occasion
 * creates or updates the coupon with its code, so the discount is worked
 * out by the server like any coupon's, once per account, on the payment it
 * is used for. The days are whole days in Istanbul's time.
 */

export type { OccasionPlans, OccasionRecord, OccasionTemplate, OccasionWebsiteStatus };

export interface OccasionTemplateInfo {
  slug: string;
  name: string;
  code: string;
  percent: number;
  /** Its usual first day: `month` and `firstDay` of the year chosen. */
  month: number;
  firstDay: number;
  /** Its usual last day: `lastDay` of `endMonth` (the same month without it), `endYearOffset` years on (0 without it). */
  lastDay: number;
  endMonth?: number;
  endYearOffset?: number;
  /** 253 Starts on the day it is made when that day is within its usual days ("from when the team turns it on"). */
  startsToday?: boolean;
  /** 253 A bundle on one plan: a second code for its lifetime price, and the yearly code for 12 months only. */
  lifetime?: { code: string; percent: number };
}

/** The kinds of occasion with a page of their own, and the address and defaults of each. */
export const OCCASION_TEMPLATES: Record<OccasionTemplate, OccasionTemplateInfo> = {
  black_friday: { slug: "black-friday", name: "Black Friday", code: "BLACKFRIDAY50", percent: 50, month: 11, firstDay: 1, lastDay: 30 },
  /**
   * 253 New Year: the owner's bundle on Yallapp Studio's plan the team
   * named Business, 20% off its yearly price (NEWYEAR20) and 40% off its
   * lifetime price (NEWYEAR40), to the end of 1 January in Istanbul, with
   * a website built with webek.org for each buyer.
   */
  new_year: {
    slug: "new-year",
    name: "New Year",
    code: "NEWYEAR20",
    percent: 20,
    month: 12,
    firstDay: 1,
    lastDay: 1,
    endMonth: 1,
    endYearOffset: 1,
    startsToday: true,
    lifetime: { code: "NEWYEAR40", percent: 40 },
  },
};

/** 253 Whether the occasion is a bundle on one plan with a yearly and a lifetime code (New Year). */
export function isBundleOccasion(o: Pick<OccasionRecord, "template">): boolean {
  return Boolean(OCCASION_TEMPLATES[o.template]?.lifetime);
}

/** 253 The billing periods a bundle's codes are for: 12 months with the first code, lifetime (0) with the second. */
export const BUNDLE_YEARLY_MONTHS: PeriodMonths = 12;
export const BUNDLE_LIFETIME_MONTHS: PeriodMonths = LIFETIME_MONTHS;

/** 253 Where the team is with a buyer's website, in the admin's words. */
export const WEBSITE_STATUSES: readonly OccasionWebsiteStatus[] = ["to_start", "in_progress", "delivered"];
export const WEBSITE_STATUS_LABELS: Record<OccasionWebsiteStatus, string> = { to_start: "To start", in_progress: "In progress", delivered: "Delivered" };

export function isWebsiteStatus(value: unknown): value is OccasionWebsiteStatus {
  return typeof value === "string" && (WEBSITE_STATUSES as readonly string[]).includes(value);
}

/**
 * 253 Yallapp Studio's plan the team named "Business" (Admin › Plans ›
 * Yallapp Studio), by its saved name in any case; null when no Studio plan
 * has that name. The Studio plans' names are the team's, so this is only
 * the default: the occasion keeps the plan it was saved with.
 */
export function studioBusinessPlan(plans: Partial<Record<Plan, { name: string }>>): StudioPlan | null {
  return STUDIO_PLANS.find((id) => plans[id]?.name.trim().toLowerCase() === "business") ?? null;
}

export const OCCASION_TEMPLATE_IDS = Object.keys(OCCASION_TEMPLATES) as OccasionTemplate[];

export function isOccasionTemplate(value: unknown): value is OccasionTemplate {
  return typeof value === "string" && (OCCASION_TEMPLATE_IDS as string[]).includes(value);
}

/** Istanbul keeps UTC+3 all year. */
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
export const OCCASION_DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** A day (`2026-11-01`) is real when it reads back the same. */
export function isOccasionDay(day: string): boolean {
  if (!OCCASION_DAY.test(day)) return false;
  const d = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === day;
}

/** The moment the day starts in Istanbul. */
export function istanbulDayStart(day: string): Date {
  return new Date(new Date(`${day}T00:00:00Z`).getTime() - ISTANBUL_OFFSET_MS);
}

/** The day it is in Istanbul at that moment. */
export function istanbulDay(at: Date): string {
  return new Date(at.getTime() + ISTANBUL_OFFSET_MS).toISOString().slice(0, 10);
}

/** When the occasion starts and ends: from the start of its first day to the end of its last, in Istanbul. */
export function occasionWindow(o: Pick<OccasionRecord, "startsOn" | "endsOn">): { start: Date; end: Date } {
  return { start: istanbulDayStart(o.startsOn), end: new Date(istanbulDayStart(o.endsOn).getTime() + DAY_MS - 1) };
}

export type OccasionState = "upcoming" | "live" | "ended" | "off";

/** Whether the offer is on now: turned off, not started, on, or over. */
export function occasionState(o: OccasionRecord, now: Date): OccasionState {
  if (!o.active) return "off";
  const { start, end } = occasionWindow(o);
  if (now < start) return "upcoming";
  if (now > end) return "ended";
  return "live";
}

/** The whole days left, today included (1 on the last day); 0 when it isn't on. */
export function occasionDaysLeft(o: OccasionRecord, now: Date): number {
  if (occasionState(o, now) !== "live") return 0;
  return Math.round((istanbulDayStart(o.endsOn).getTime() - istanbulDayStart(istanbulDay(now)).getTime()) / DAY_MS) + 1;
}

/** The plans an occasion's coupon is for; null for every plan. */
export function occasionPlanList(plans: OccasionPlans): Plan[] | null {
  if (plans === "regular") return [...REGULAR_PLANS];
  if (plans === "studio") return [...STUDIO_PLANS];
  return null;
}

/** Whether a plan is in the offer (253 a bundle's: its one plan only). */
export function occasionCoversPlan(o: Pick<OccasionRecord, "plans" | "plan">, plan: Plan): boolean {
  if (o.plan !== undefined) return o.plan === plan;
  const list = occasionPlanList(o.plans);
  return list === null ? (PLANS as readonly string[]).includes(plan) : list.includes(plan);
}

/** A day a year later; 29 February becomes 28 February. */
export function dayNextYear(day: string): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const next = `${y + 1}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return isOccasionDay(next) ? next : `${y + 1}-${String(m).padStart(2, "0")}-${String(d - 1).padStart(2, "0")}`;
}

/** "Run it again next year": the same occasion on the same days a year on, turned on. */
export function occasionNextYear(o: OccasionRecord): Pick<OccasionRecord, "startsOn" | "endsOn" | "active"> {
  return { startsOn: dayNextYear(o.startsOn), endsOn: dayNextYear(o.endsOn), active: true };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The usual days of an occasion of the kind that starts in the year given. */
export function occasionUsualDays(template: OccasionTemplate, year: number): { startsOn: string; endsOn: string } {
  const t = OCCASION_TEMPLATES[template];
  return {
    startsOn: `${year}-${pad(t.month)}-${pad(t.firstDay)}`,
    endsOn: `${year + (t.endYearOffset ?? 0)}-${pad(t.endMonth ?? t.month)}-${pad(t.lastDay)}`,
  };
}

/**
 * A new occasion of the kind, on its usual days of the year given; 253 one
 * that starts when the team turns it on starts today when today is within
 * them. Its name has the year it ends in ("New Year 2027"). A bundle (New
 * Year) is for `plan`, Studio Business (`studioBusinessPlan`).
 */
export function newOccasion(template: OccasionTemplate, year: number, id: string, by: string, now: Date, plan: Plan | null = null): OccasionRecord {
  const t = OCCASION_TEMPLATES[template];
  const usual = occasionUsualDays(template, year);
  const today = istanbulDay(now);
  const startsOn = t.startsToday && today > usual.startsOn && today <= usual.endsOn ? today : usual.startsOn;
  const base: OccasionRecord = {
    id,
    template,
    name: `${t.name} ${usual.endsOn.slice(0, 4)}`,
    startsOn,
    endsOn: usual.endsOn,
    percent: t.percent,
    couponCode: t.code,
    plans: "all",
    active: true,
    couponId: null,
    updatedAt: now.toISOString(),
    updatedBy: by,
  };
  if (!t.lifetime) return base;
  return { ...base, plans: "studio", plan, lifetimePercent: t.lifetime.percent, lifetimeCouponCode: t.lifetime.code, lifetimeCouponId: null, websites: {} };
}

/** What an occasion's form must hold. Messages are the admin's (English). */
export function occasionErrors(
  o: Pick<OccasionRecord, "name" | "startsOn" | "endsOn" | "percent" | "couponCode" | "plans"> & Partial<Pick<OccasionRecord, "template" | "plan" | "lifetimePercent" | "lifetimeCouponCode">>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!o.name.trim() || o.name.length > 80) errors.name = "Give the occasion a name of up to 80 characters.";
  if (!isOccasionDay(o.startsOn)) errors.startsOn = "Choose the first day.";
  if (!isOccasionDay(o.endsOn)) errors.endsOn = "Choose the last day.";
  else if (isOccasionDay(o.startsOn) && o.endsOn < o.startsOn) errors.endsOn = "The last day comes on or after the first.";
  else if (isOccasionDay(o.startsOn) && istanbulDayStart(o.endsOn).getTime() - istanbulDayStart(o.startsOn).getTime() > 92 * DAY_MS) errors.endsOn = "An occasion lasts up to three months.";
  if (!Number.isInteger(o.percent) || o.percent < 1 || o.percent > 90) errors.percent = "Enter a whole percentage from 1 to 90.";
  if (!/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(o.couponCode)) errors.couponCode = "Use 3 to 40 capital letters, digits, - or _.";
  if (!["all", "regular", "studio"].includes(o.plans)) errors.plans = "Choose the plans.";
  // 253 A bundle: one Studio plan, and its lifetime price's own percentage and code.
  if (o.template && isBundleOccasion({ template: o.template })) {
    if (!o.plan || !(STUDIO_PLANS as readonly string[]).includes(o.plan)) errors.plan = "Choose the Yallapp Studio plan the offer is for.";
    const lp = o.lifetimePercent;
    if (typeof lp !== "number" || !Number.isInteger(lp) || lp < 1 || lp > 90) errors.lifetimePercent = "Enter a whole percentage from 1 to 90.";
    const lc = o.lifetimeCouponCode ?? "";
    if (!/^[A-Z0-9][A-Z0-9_-]{2,39}$/.test(lc)) errors.lifetimeCouponCode = "Use 3 to 40 capital letters, digits, - or _.";
    else if (lc === o.couponCode) errors.lifetimeCouponCode = "Use a code of its own, not the yearly price's.";
  }
  return errors;
}

/**
 * The coupon of an occasion: its code, its percentage off every billing
 * period of its plans, from its first day to its last, once per account
 * and on any payment (a new app's or a renewal's), on while the occasion is.
 */
export type OccasionCouponSettings = Pick<Coupon, "code" | "note" | "discount" | "plans" | "periods" | "validFrom" | "validUntil" | "maxRedemptions" | "maxPerClient" | "firstPaymentOnly" | "active">;

/**
 * 253 A bundle's (New Year's) first code is for its one plan's yearly price
 * only (12 months), and for no plan at all while it has none; Black
 * Friday's is for every period of its plans.
 */
export function occasionCoupon(o: OccasionRecord): OccasionCouponSettings {
  const { start, end } = occasionWindow(o);
  const bundle = isBundleOccasion(o);
  return {
    code: o.couponCode,
    note: `Occasion: ${o.name}${bundle ? ", the yearly price" : ""} (Admin › Occasions). Changes there replace this coupon's settings.`,
    discount: { kind: "percent", percent: o.percent },
    plans: bundle ? (o.plan ? [o.plan] : []) : occasionPlanList(o.plans),
    periods: bundle ? [BUNDLE_YEARLY_MONTHS] : null,
    validFrom: start,
    validUntil: end,
    maxRedemptions: null,
    maxPerClient: 1,
    firstPaymentOnly: false,
    active: o.active,
  };
}

/**
 * 253 A bundle's second code: its one plan's lifetime price only (0
 * months), with its own percentage, on the same days, once per account.
 * Null for an occasion without one (Black Friday).
 */
export function occasionLifetimeCoupon(o: OccasionRecord): OccasionCouponSettings | null {
  if (!isBundleOccasion(o) || !o.lifetimeCouponCode || typeof o.lifetimePercent !== "number") return null;
  return {
    ...occasionCoupon(o),
    code: o.lifetimeCouponCode,
    note: `Occasion: ${o.name}, the lifetime price (Admin › Occasions). Changes there replace this coupon's settings.`,
    discount: { kind: "percent", percent: o.lifetimePercent },
    periods: [BUNDLE_LIFETIME_MONTHS],
  };
}

/** 253 The coupons an occasion has made: its code's, and a bundle's lifetime code's. */
export function occasionCouponIds(o: Pick<OccasionRecord, "couponId" | "lifetimeCouponId">): string[] {
  return [o.couponId, o.lifetimeCouponId].filter((id): id is string => Boolean(id));
}

/** The occasion whose page is at that address, the newest first when the team kept several years. */
export function occasionForSlug(items: readonly OccasionRecord[], slug: string): OccasionRecord | null {
  const template = OCCASION_TEMPLATE_IDS.find((t) => OCCASION_TEMPLATES[t].slug === slug);
  if (!template) return null;
  return [...items].filter((o) => o.template === template).sort((a, b) => b.startsOn.localeCompare(a.startsOn))[0] ?? null;
}

/** The occasion of a kind the page shows: the one on now, else the next one, else the last one. */
export function currentOccasion(items: readonly OccasionRecord[], template: OccasionTemplate, now: Date): OccasionRecord | null {
  const mine = items.filter((o) => o.template === template && o.active);
  const live = mine.find((o) => occasionState(o, now) === "live");
  if (live) return live;
  const next = mine.filter((o) => occasionState(o, now) === "upcoming").sort((a, b) => a.startsOn.localeCompare(b.startsOn))[0];
  if (next) return next;
  return [...items].filter((o) => o.template === template).sort((a, b) => b.endsOn.localeCompare(a.endsOn))[0] ?? null;
}

/**
 * 253 The owner's rules for a bundle's (New Year's) codes, checked on the
 * server with every use (lib/billing/coupons.ts `findCoupon`): one offer
 * use per account, whichever of the two codes (`siblingId` is the other),
 * and the lifetime code only on a lifetime price the team set itself.
 * Null for a coupon no bundle occasion made.
 */
export function bundleCouponRule(items: readonly OccasionRecord[], couponId: string): { occasion: OccasionRecord; lifetime: boolean; siblingId: string | null } | null {
  const occasion = items.find((o) => isBundleOccasion(o) && (o.couponId === couponId || o.lifetimeCouponId === couponId));
  if (!occasion) return null;
  const lifetime = occasion.lifetimeCouponId === couponId;
  return { occasion, lifetime, siblingId: (lifetime ? occasion.couponId : occasion.lifetimeCouponId) ?? null };
}

/**
 * 253 Whether the team set the plan's lifetime price itself (Admin › Plans):
 * its main period, or switched on with a price in pounds. A lifetime period
 * left to its suggested price isn't (the page hides it, the code refuses it).
 */
export function lifetimeTeamPriced(plan: Pick<PlanInfo, "billingMonths" | "periods" | "onRequest" | "priceCents">): boolean {
  if (plan.onRequest || plan.priceCents === null || plan.priceCents <= 0) return false;
  if (mainPeriodOf(plan) === "lifetime") return true;
  const own = plan.periods?.lifetime;
  return Boolean(own?.on && own.egpCents);
}

/** 253 The refusals' words (English; the dashboard translates them, i18n/dashboard/license.ts). */
export const BUNDLE_ONE_USE_ERROR = "This offer is once per account, and you've already used its other code.";
export const BUNDLE_LIFETIME_PRICE_ERROR = "This coupon doesn't apply to this plan's lifetime price.";
