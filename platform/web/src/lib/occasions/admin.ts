import { recordAudit } from "../admin/audit";
import { normalizeCouponCode } from "../billing/coupons";
import { newId } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { OccasionPlans, OccasionRecord, OccasionTemplate, OccasionWebsiteStatus, User } from "../data/types";
import { isPlan } from "../plans";
import { clearPlatformSettingsCache } from "../settings/platform";
import {
  isBundleOccasion,
  isOccasionTemplate,
  isWebsiteStatus,
  istanbulDay,
  occasionCoupon,
  occasionDaysLeft,
  occasionErrors,
  occasionLifetimeCoupon,
  occasionNextYear,
  occasionState,
  occasionUsualDays,
  WEBSITE_STATUS_LABELS,
  type OccasionCouponSettings,
} from "./index";
import { occasionsOf } from "./store";

/**
 * 124 Admin › Occasions: saving an occasion stores every occasion in the
 * platform setting `occasions` and creates or updates its coupon (Admin ›
 * Coupons) from it, so the discount is the coupon's. A coupon belongs to
 * one occasion at a time (its `couponId`); "Run it again next year" hands
 * it to next year's occasion, and deleting an occasion turns its coupon
 * off, since a used coupon's uses must stay.
 */

/** The fields of the occasion's form (252 a bundle's plan and lifetime code too). */
export type OccasionFields = Pick<OccasionRecord, "name" | "startsOn" | "endsOn" | "percent" | "couponCode" | "plans" | "active"> &
  Partial<Pick<OccasionRecord, "plan" | "lifetimePercent" | "lifetimeCouponCode">>;

export type OccasionActor = Pick<User, "id" | "email">;

export type OccasionResult = { ok: true; occasion: OccasionRecord } | { ok: false; errors: Record<string, string>; message?: string };

export const OCCASION_PLANS_LABELS: Record<OccasionPlans, string> = {
  all: "All plans",
  regular: "Regular apps' plans",
  studio: "Yallapp Studio's plans",
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "1–30 November 2026", "20 November – 2 December 2026", "28 December 2026 – 3 January 2027". */
export function occasionDaysText(o: Pick<OccasionRecord, "startsOn" | "endsOn">): string {
  const [y1, m1, d1] = o.startsOn.split("-").map(Number) as [number, number, number];
  const [y2, m2, d2] = o.endsOn.split("-").map(Number) as [number, number, number];
  const month = (m: number) => MONTHS[m - 1] ?? "";
  if (y1 === y2 && m1 === m2) return d1 === d2 ? `${d1} ${month(m1)} ${y1}` : `${d1}–${d2} ${month(m1)} ${y1}`;
  if (y1 === y2) return `${d1} ${month(m1)} – ${d2} ${month(m2)} ${y1}`;
  return `${d1} ${month(m1)} ${y1} – ${d2} ${month(m2)} ${y2}`;
}

/** For the admin's list: "Upcoming", "On now, 19 days left", "Ended" or "Off". */
export function occasionStateLabel(o: OccasionRecord, now: Date): { label: string; tone: "success" | "warn" | "neutral" } {
  const state = occasionState(o, now);
  if (state === "live") {
    const left = occasionDaysLeft(o, now);
    return { label: `On now, ${left} ${left === 1 ? "day" : "days"} left`, tone: "success" };
  }
  if (state === "upcoming") return { label: "Upcoming", tone: "warn" };
  return { label: state === "ended" ? "Ended" : "Off", tone: "neutral" };
}

const wholeNumber = (text: string | undefined) => {
  const t = (text ?? "").trim();
  return /^\d+$/.test(t) ? Number(t) : Number.NaN;
};

/** The form's values, read; occasionErrors checks them. 252 A bundle's form sends its plan and lifetime code (`bundle`). */
export function readOccasionForm(values: Record<string, string>): OccasionFields {
  const fields: OccasionFields = {
    name: (values.name ?? "").trim(),
    startsOn: (values.startsOn ?? "").trim(),
    endsOn: (values.endsOn ?? "").trim(),
    percent: wholeNumber(values.percent),
    couponCode: normalizeCouponCode(values.couponCode ?? ""),
    plans: (values.plans ?? "") as OccasionPlans,
    active: values.active === "on",
  };
  if (values.bundle !== "on") return fields;
  return {
    ...fields,
    plans: "studio",
    plan: isPlan(values.plan) ? values.plan : null,
    lifetimePercent: wholeNumber(values.lifetimePercent),
    lifetimeCouponCode: normalizeCouponCode(values.lifetimeCouponCode ?? ""),
  };
}

/** occasionErrors, and no two occasions of a kind on the same days. */
export function occasionErrorsAmong(items: readonly OccasionRecord[], o: OccasionRecord): Record<string, string> {
  const errors = occasionErrors(o);
  // 252 A code belongs to one occasion's coupon at a time.
  const codes = (x: OccasionRecord) => [x.couponCode, x.lifetimeCouponCode].filter(Boolean);
  for (const [field, code] of [["couponCode", o.couponCode], ["lifetimeCouponCode", o.lifetimeCouponCode]] as const) {
    if (!code || errors[field]) continue;
    const other = items.find((x) => x.id !== o.id && codes(x).includes(code));
    if (other) errors[field] = `${code} is the coupon of ${other.name}. Choose another code.`;
  }
  if (errors.startsOn || errors.endsOn) return errors;
  const overlap = items.find((x) => x.id !== o.id && x.template === o.template && x.startsOn <= o.endsOn && o.startsOn <= x.endsOn);
  if (overlap) errors.startsOn = `These days overlap ${overlap.name} (${occasionDaysText(overlap)}). Two occasions of a kind can't be on the same days.`;
  return errors;
}

/**
 * Creates or updates one of the occasion's coupons: its own coupon when it
 * has one; else the coupon with its code, taken over unless another
 * occasion has it; else a new coupon. Returns the coupon's id, or the
 * form's error on `field` (252 a bundle's lifetime code has its own).
 */
async function syncOneCoupon(
  store: DataStore,
  items: readonly OccasionRecord[],
  o: OccasionRecord,
  input: { settings: OccasionCouponSettings; couponId: string | null | undefined; field: "couponCode" | "lifetimeCouponCode" },
  by: OccasionActor,
  now: Date,
): Promise<{ ok: true; couponId: string } | { ok: false; errors: Record<string, string> }> {
  const { settings, field } = input;
  const code = settings.code;
  const ownerOf = (couponId: string) => items.find((x) => x.id !== o.id && (x.couponId === couponId || x.lifetimeCouponId === couponId));
  const taken = async (): Promise<Record<string, string>> => {
    const other = await store.getCouponByCode(code);
    const owner = other ? ownerOf(other.id) : undefined;
    return {
      [field]: owner ? `${code} is the coupon of ${owner.name}. Choose another code.` : `Another coupon has the code ${code} (Admin › Coupons). Choose another code.`,
    };
  };

  const own = input.couponId ? await store.getCoupon(input.couponId) : null;
  if (own) {
    if (!(await store.updateCoupon(own.id, settings, now))) return { ok: false, errors: await taken() };
    return { ok: true, couponId: own.id };
  }
  const byCode = await store.getCouponByCode(code);
  if (byCode) {
    if (ownerOf(byCode.id)) return { ok: false, errors: await taken() };
    if (!(await store.updateCoupon(byCode.id, settings, now))) return { ok: false, errors: await taken() };
    return { ok: true, couponId: byCode.id };
  }
  const id = newId();
  if (!(await store.createCoupon({ id, ...settings, createdAt: now, updatedAt: now, createdBy: by.email }))) return { ok: false, errors: await taken() };
  return { ok: true, couponId: id };
}

/** The occasion's coupons, created or updated: its code's, and 252 a bundle's lifetime code's. Returns the occasion with their ids. */
async function syncCoupons(
  store: DataStore,
  items: readonly OccasionRecord[],
  o: OccasionRecord,
  by: OccasionActor,
  now: Date,
): Promise<{ ok: true; occasion: OccasionRecord } | { ok: false; errors: Record<string, string> }> {
  const main = await syncOneCoupon(store, items, o, { settings: occasionCoupon(o), couponId: o.couponId, field: "couponCode" }, by, now);
  if (!main.ok) return main;
  const lifetime = occasionLifetimeCoupon(o);
  if (!lifetime) return { ok: true, occasion: { ...o, couponId: main.couponId } };
  const second = await syncOneCoupon(store, items, o, { settings: lifetime, couponId: o.lifetimeCouponId, field: "lifetimeCouponCode" }, by, now);
  if (!second.ok) return second;
  return { ok: true, occasion: { ...o, couponId: main.couponId, lifetimeCouponId: second.couponId } };
}

async function saveOccasions(store: DataStore, items: OccasionRecord[], by: OccasionActor, now: Date): Promise<void> {
  await store.setPlatformSetting("occasions", { items }, by.email, now);
  clearPlatformSettingsCache();
}

function summaryOf(o: OccasionRecord): string {
  const lifetime = isBundleOccasion(o) ? ` (yearly), ${o.lifetimePercent}% off with ${o.lifetimeCouponCode} (lifetime), on ${o.plan ?? "no plan"}` : "";
  return `${o.name}: ${o.percent}% off with ${o.couponCode}${lifetime}, ${occasionDaysText(o)}${o.active ? "" : " (off)"}`;
}

/** A new occasion of a kind, with its coupon. */
export async function createOccasion(store: DataStore, input: { template: unknown; fields: OccasionFields }, by: OccasionActor, now: Date): Promise<OccasionResult> {
  if (!isOccasionTemplate(input.template)) return { ok: false, errors: { template: "Choose the kind of occasion." } };
  const items = await occasionsOf(store, { fresh: true });
  const bundle = isBundleOccasion({ template: input.template });
  const draft: OccasionRecord = {
    id: newId(),
    template: input.template,
    ...input.fields,
    ...(bundle ? { plans: "studio" as const, plan: input.fields.plan ?? null, lifetimeCouponId: null, websites: {} } : {}),
    couponId: null,
    updatedAt: now.toISOString(),
    updatedBy: by.email,
  };
  const errors = occasionErrorsAmong(items, draft);
  if (Object.keys(errors).length) return { ok: false, errors };
  const synced = await syncCoupons(store, items, draft, by, now);
  if (!synced.ok) return synced;
  const occasion = synced.occasion;
  await saveOccasions(store, [...items, occasion], by, now);
  await recordAudit({ actor: by, action: "occasion.create", target: { type: "occasion", id: occasion.id }, summary: `Created the occasion ${summaryOf(occasion)}`, after: occasion }, { store, now });
  return { ok: true, occasion };
}

/** Saves an occasion's form (extending it is a later last day; turning it off turns its coupon off). */
export async function updateOccasion(store: DataStore, id: string, fields: OccasionFields, by: OccasionActor, now: Date): Promise<OccasionResult> {
  const items = await occasionsOf(store, { fresh: true });
  const saved = items.find((o) => o.id === id);
  if (!saved) return { ok: false, errors: {}, message: "This occasion no longer exists." };
  const draft: OccasionRecord = { ...saved, ...fields, ...(isBundleOccasion(saved) ? { plans: "studio" as const } : {}), updatedAt: now.toISOString(), updatedBy: by.email };
  const errors = occasionErrorsAmong(items, draft);
  if (Object.keys(errors).length) return { ok: false, errors };
  const synced = await syncCoupons(store, items, draft, by, now);
  if (!synced.ok) return synced;
  const occasion = synced.occasion;
  await saveOccasions(store, items.map((o) => (o.id === id ? occasion : o)), by, now);
  await recordAudit({ actor: by, action: "occasion.update", target: { type: "occasion", id }, summary: `Saved the occasion ${summaryOf(occasion)}`, before: saved, after: occasion }, { store, now });
  return { ok: true, occasion };
}

/** "Black Friday 2026" becomes "Black Friday 2027"; a name without the year gets it. */
function nameNextYear(name: string, year: number): string {
  return name.includes(String(year)) ? name.replace(String(year), String(year + 1)) : `${name} ${year + 1}`;
}

/**
 * "Run it again next year": a new occasion on the same days a year on,
 * copying this one, which stays as the record of its year. Its coupon
 * moves to the new one (same code, next year's days), so it is refused
 * while this one is still on or yet to come: the code keeps working to
 * its last day.
 */
export async function runOccasionNextYear(store: DataStore, id: string, by: OccasionActor, now: Date): Promise<OccasionResult> {
  const items = await occasionsOf(store, { fresh: true });
  const saved = items.find((o) => o.id === id);
  if (!saved) return { ok: false, errors: {}, message: "This occasion no longer exists." };
  const state = occasionState(saved, now);
  if (state === "live" || state === "upcoming") {
    return {
      ok: false,
      errors: {},
      message: `${saved.name} is ${state === "live" ? "on now" : "still to come"}. Run it again once it has ended (or after turning it off): next year's gets a coupon ${saved.couponCode} of its own, and this one's is kept, off, as ${saved.couponCode.slice(0, 34)}-${saved.startsOn.slice(0, 4)}.`,
    };
  }
  const year = Number(saved.startsOn.slice(0, 4));
  const draft: OccasionRecord = {
    ...saved,
    ...occasionNextYear(saved),
    id: newId(),
    // 252 New Year is named for the year it ends in ("New Year 2027").
    name: nameNextYear(saved.name, saved.name.includes(saved.endsOn.slice(0, 4)) ? Number(saved.endsOn.slice(0, 4)) : year),
    updatedAt: now.toISOString(),
    updatedBy: by.email,
  };
  // Next year's gets a coupon of its own with the same code, so an account that used it this year may use it again;
  // this year's coupon keeps its uses under the code with the year (BLACKFRIDAY50-2026), turned off.
  const archived = `${saved.couponCode.slice(0, 34)}-${year}`;
  // 252 A bundle's lifetime code is kept the same way.
  const archivedLifetime = saved.lifetimeCouponCode ? `${saved.lifetimeCouponCode.slice(0, 34)}-${year}` : undefined;
  const others = items.map((o) => (o.id === id ? { ...o, couponCode: archived, ...(archivedLifetime ? { lifetimeCouponCode: archivedLifetime } : {}) } : o));
  const fresh: OccasionRecord = { ...draft, couponId: null, ...(isBundleOccasion(saved) ? { lifetimeCouponId: null, websites: {} } : {}) };
  const errors = occasionErrorsAmong(others, fresh);
  if (Object.keys(errors).length) return { ok: false, errors, message: Object.values(errors)[0] };
  const olds = [
    { coupon: saved.couponId ? await store.getCoupon(saved.couponId) : null, code: archived },
    { coupon: saved.lifetimeCouponId ? await store.getCoupon(saved.lifetimeCouponId) : null, code: archivedLifetime },
  ].filter((x): x is { coupon: NonNullable<typeof x.coupon>; code: string } => Boolean(x.coupon && x.code && x.coupon.code !== x.code));
  const renamed: typeof olds = [];
  const putBack = async () => {
    for (const x of renamed) await store.updateCoupon(x.coupon.id, { code: x.coupon.code, active: x.coupon.active }, now);
  };
  for (const x of olds) {
    if (!(await store.updateCoupon(x.coupon.id, { code: x.code, active: false }, now))) {
      await putBack();
      const message = `Another coupon has the code ${x.code} (Admin › Coupons), which this year's coupon is kept under. Rename that one first.`;
      return { ok: false, errors: { couponCode: message }, message };
    }
    renamed.push(x);
  }
  const synced = await syncCoupons(store, others, fresh, by, now);
  if (!synced.ok) {
    await putBack();
    return { ...synced, message: Object.values(synced.errors)[0] };
  }
  const occasion = synced.occasion;
  await saveOccasions(store, [...others, occasion], by, now);
  await recordAudit(
    { actor: by, action: "occasion.next_year", target: { type: "occasion", id: occasion.id }, summary: `Ran ${saved.name} again as ${summaryOf(occasion)}`, after: occasion },
    { store, now },
  );
  return { ok: true, occasion };
}

/** Deletes an occasion; its coupon is turned off, not deleted (its uses stay). */
export async function deleteOccasion(store: DataStore, id: string, by: OccasionActor, now: Date): Promise<{ ok: boolean }> {
  const items = await occasionsOf(store, { fresh: true });
  const saved = items.find((o) => o.id === id);
  if (!saved) return { ok: false };
  for (const couponId of [saved.couponId, saved.lifetimeCouponId]) {
    if (couponId && (await store.getCoupon(couponId))) await store.updateCoupon(couponId, { active: false }, now);
  }
  await saveOccasions(store, items.filter((o) => o.id !== id), by, now);
  await recordAudit({ actor: by, action: "occasion.delete", target: { type: "occasion", id }, summary: `Deleted the occasion ${saved.name}; its coupon ${saved.couponCode} is off`, before: saved }, { store, now });
  return { ok: true };
}

/**
 * The year a new occasion of the kind starts in by default: this year's,
 * unless its days are over (in Istanbul); 252 one that ends the next year
 * (New Year) is last year's while it is still on (1 January).
 */
export function defaultOccasionYear(template: OccasionTemplate, now: Date): number {
  const today = istanbulDay(now);
  const year = Number(today.slice(0, 4));
  if (today <= occasionUsualDays(template, year - 1).endsOn) return year - 1;
  return today > occasionUsualDays(template, year).endsOn ? year + 1 : year;
}

/**
 * 252 Sets where the team is with the website a bundle's buyer is owed
 * (by the plan payment the code was used on). Only a payment made with one
 * of the occasion's codes can have one.
 */
export async function setOccasionWebsiteStatus(
  store: DataStore,
  input: { id: string; paymentId: string; status: unknown },
  by: OccasionActor,
  now: Date,
): Promise<{ ok: true; status: OccasionWebsiteStatus } | { ok: false; message: string }> {
  if (!isWebsiteStatus(input.status)) return { ok: false, message: "Choose where the website is." };
  const items = await occasionsOf(store, { fresh: true });
  const saved = items.find((o) => o.id === input.id);
  if (!saved || !isBundleOccasion(saved)) return { ok: false, message: "This occasion no longer exists." };
  const ids = [saved.couponId, saved.lifetimeCouponId].filter((x): x is string => Boolean(x));
  const uses = (await Promise.all(ids.map((couponId) => store.listCouponRedemptions({ couponId })))).flat();
  if (!uses.some((r) => r.paymentId === input.paymentId && r.status === "redeemed")) return { ok: false, message: "No payment with this offer's codes has that number." };
  const before = saved.websites?.[input.paymentId] ?? "to_start";
  const occasion: OccasionRecord = { ...saved, websites: { ...(saved.websites ?? {}), [input.paymentId]: input.status }, updatedAt: now.toISOString(), updatedBy: by.email };
  await saveOccasions(store, items.map((o) => (o.id === saved.id ? occasion : o)), by, now);
  await recordAudit(
    {
      actor: by,
      action: "occasion.website",
      target: { type: "occasion", id: saved.id },
      summary: `${saved.name}: the website for payment ${input.paymentId} is now ${WEBSITE_STATUS_LABELS[input.status]} (was ${WEBSITE_STATUS_LABELS[before]})`,
    },
    { store, now },
  );
  return { ok: true, status: input.status };
}
