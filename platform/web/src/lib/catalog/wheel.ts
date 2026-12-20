import { randomInt } from "node:crypto";
import type { DataStore } from "../data/store";
import type { App, CatalogCoupon, CatalogCurrency, HostedUser, StoreWheel, StoreWheelFrequency, StoreWheelPrizeKind, StoreWheelSlice, StoreWheelSpin } from "../data/types";
import type { Connector, ConnectorRequest, ConnectorResult } from "../hosted/connectors/types";
import { hitRateLimit, type RateLimitRule } from "../rate-limit";
import { catalogSettings } from "./settings";
import { centsToDecimal, formatCents, parsePrice, priceInput } from "./money";
import { sliceChances, WHEEL_LIMITS } from "./wheel-limits";

/**
 * 289.15 The shop's spin wheel (Store › Spin wheel), on top of its coupons
 * (91.1). The owner sets 4 to 8 slices, each a share or an amount off (with
 * an optional minimum order) or no prize this time, with a label and a
 * weight; how often a customer may spin (once, once a day, once a week); how
 * long a won code is valid (1–90 days); and the days it is open.
 *
 * Only a signed-in customer spins (`POST /me/wheel/spin`). The server picks
 * the slice with `crypto` randomness by weight, records the spin (one row
 * per turn, so two spins at the same moment can't both pass) and, for a
 * win, makes one of the shop's coupons for it: a random code, one use, valid
 * for the wheel's days. The cart takes it as any coupon. `GET /store/wheel`
 * shows the wheel without the weights.
 */

export { sliceChances, WHEEL_LIMITS };
export const WHEEL_FREQUENCIES: readonly StoreWheelFrequency[] = ["once", "day", "week"];
export const WHEEL_PRIZE_KINDS: readonly StoreWheelPrizeKind[] = ["percent", "amount", "none"];
/** A customer spins at most this many times an hour (spins refused for the frequency count too). */
export const WHEEL_SPIN_LIMIT: RateLimitRule = { name: "store-wheel:user", limit: 10, windowSeconds: 60 * 60 };

const DAY_MS = 86_400_000;
const WAIT_MS: Record<Exclude<StoreWheelFrequency, "once">, number> = { day: DAY_MS, week: 7 * DAY_MS };
/** A won code: WIN- and ten letters and digits, none that read alike (0 O 1 I L). */
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 10;

/** A whole number from 0 up to, not including, `max`. */
export type RandomInt = (max: number) => number;

/** The server's randomness: `crypto.randomInt`. */
export const cryptoRandom: RandomInt = (max) => randomInt(max);

/** The wheel a shop starts from in the dashboard: off, four slices, a spin a day, codes for seven days. */
export function defaultWheel(appId: string, now: Date): StoreWheel {
  return {
    appId,
    enabled: false,
    slices: [
      { label: "10% off", kind: "percent", value: 10, minOrderCents: null, weight: 30 },
      { label: "No prize", kind: "none", value: 0, minOrderCents: null, weight: 40 },
      { label: "5% off", kind: "percent", value: 5, minOrderCents: null, weight: 25 },
      { label: "20% off", kind: "percent", value: 20, minOrderCents: null, weight: 5 },
    ],
    frequency: "day",
    codeDays: 7,
    startsOn: null,
    endsOn: null,
    updatedAt: now,
  };
}

/**
 * The slice the wheel stops at, by weight: a slice of weight 30 among slices
 * weighing 100 in all is picked 30 times in 100. `random(total)` is a whole
 * number from 0 to total − 1 (tests give their own).
 */
export function pickSlice(slices: readonly Pick<StoreWheelSlice, "weight">[], random: RandomInt = cryptoRandom): number {
  const weights = slices.map((s) => (Number.isInteger(s.weight) && s.weight > 0 ? s.weight : 0));
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total <= 0) throw new Error("The wheel has no slice to stop at.");
  const drawn = random(total);
  if (!Number.isInteger(drawn) || drawn < 0 || drawn >= total) throw new Error("The random number is out of range.");
  let left = drawn;
  for (const [i, weight] of weights.entries()) {
    if (left < weight) return i;
    left -= weight;
  }
  return weights.length - 1;
}

/** The first and last moment of its days (UTC, as a coupon's), or null for none. */
export function wheelWindow(wheel: Pick<StoreWheel, "startsOn" | "endsOn">): { startsAt: Date | null; endsAt: Date | null } {
  return {
    startsAt: wheel.startsOn ? new Date(`${wheel.startsOn}T00:00:00.000Z`) : null,
    endsAt: wheel.endsOn ? new Date(`${wheel.endsOn}T23:59:59.999Z`) : null,
  };
}

/** Why customers can't spin now: off, not started, ended, or its slices aren't a wheel; null: open. */
export function wheelClosed(wheel: StoreWheel | null, now: Date): "off" | "not_started" | "ended" | null {
  if (!wheel || !wheel.enabled || !wheelPlayable(wheel.slices)) return "off";
  const { startsAt, endsAt } = wheelWindow(wheel);
  if (startsAt && now.getTime() < startsAt.getTime()) return "not_started";
  if (endsAt && now.getTime() > endsAt.getTime()) return "ended";
  return null;
}

/** 4 to 8 slices with a weight each, and at least one prize. */
export function wheelPlayable(slices: readonly StoreWheelSlice[]): boolean {
  return (
    slices.length >= WHEEL_LIMITS.minSlices &&
    slices.length <= WHEEL_LIMITS.maxSlices &&
    slices.every((s) => Number.isInteger(s.weight) && s.weight >= WHEEL_LIMITS.minWeight && s.weight <= WHEEL_LIMITS.maxWeight) &&
    slices.some((s) => s.kind !== "none")
  );
}

/**
 * Whether a customer may spin now, from their last spin: never spun, yes;
 * `once`, never again; `day` and `week`, 24 hours or 7 days after it.
 * `nextAt`: when they may (null: now, or never).
 */
export function spinAllowed(frequency: StoreWheelFrequency, lastSpinAt: Date | null, now: Date): { allowed: boolean; nextAt: Date | null } {
  if (!lastSpinAt) return { allowed: true, nextAt: null };
  if (frequency === "once") return { allowed: false, nextAt: null };
  const next = new Date(lastSpinAt.getTime() + WAIT_MS[frequency]);
  return next.getTime() <= now.getTime() ? { allowed: true, nextAt: null } : { allowed: false, nextAt: next };
}

/** A new code for a win: WIN- and ten random letters and digits. */
export function newWheelCode(random: RandomInt = cryptoRandom): string {
  let out = "WIN-";
  for (let i = 0; i < CODE_LENGTH; i++) out += CODE_LETTERS[random(CODE_LETTERS.length)];
  return out;
}

/** When a code won now stops working: `codeDays` days on. */
export function wheelCodeEnds(now: Date, codeDays: number): Date {
  return new Date(now.getTime() + codeDays * DAY_MS);
}

/**
 * The coupon a winning slice makes (91.1's own fields): its share or amount
 * off and minimum order, the code, one use, valid from now for the wheel's
 * days, not shown in the app. Null for no prize.
 */
export function prizeCoupon(appId: string, prize: Pick<StoreWheelSlice, "kind" | "value" | "minOrderCents">, code: string, now: Date, codeDays: number): Omit<CatalogCoupon, "id" | "usedCount"> | null {
  if (prize.kind === "none") return null;
  return { appId, code, kind: prize.kind, value: prize.value, minOrderCents: prize.minOrderCents, endsAt: wheelCodeEnds(now, codeDays), maxUses: 1, active: true, createdAt: now, startsAt: null, public: false };
}

export type SpinOutcome =
  | { ok: true; spin: StoreWheelSpin; nextAt: Date | null }
  | { ok: false; reason: "closed" }
  | { ok: false; reason: "spun"; nextAt: Date | null };

export interface SpinDeps {
  store: DataStore;
  app: Pick<App, "id">;
  now: Date;
  /** The slice's randomness (`crypto` unless a test gives its own). */
  random?: RandomInt;
  /** The won code's (`newWheelCode` unless a test gives its own). */
  code?: () => string;
}

/**
 * A customer's spin: the wheel open, their turn by its frequency, the slice
 * picked by weight, the coupon made for a win, the spin recorded. A spin
 * at the same moment that took the turn first wins; this one's coupon is
 * removed and it answers `spun`.
 */
export async function spinWheel(deps: SpinDeps, user: Pick<HostedUser, "id">): Promise<SpinOutcome> {
  const { store, app, now } = deps;
  const wheel = await store.getStoreWheel(app.id);
  if (wheelClosed(wheel, now) || !wheel) return { ok: false, reason: "closed" };
  const [last] = await store.listStoreWheelSpins(app.id, { userId: user.id, limit: 1 });
  const turn = spinAllowed(wheel.frequency, last?.createdAt ?? null, now);
  if (!turn.allowed) return { ok: false, reason: "spun", nextAt: turn.nextAt };
  const index = pickSlice(wheel.slices, deps.random ?? cryptoRandom);
  const slice = wheel.slices[index]!;
  const prize = { label: slice.label, kind: slice.kind, value: slice.value, minOrderCents: slice.minOrderCents };
  let coupon: CatalogCoupon | null = null;
  if (slice.kind !== "none") {
    // A code another coupon of the shop has already: another one (ten letters make it all but never happen).
    for (let attempt = 0; attempt < 5 && !coupon; attempt++) {
      const input = prizeCoupon(app.id, prize, deps.code ? deps.code() : newWheelCode(deps.random ?? cryptoRandom), now, wheel.codeDays)!;
      coupon = await store.createCatalogCoupon(input);
    }
    if (!coupon) throw new Error("No free code for the wheel's prize.");
  }
  const spin = await store.addStoreWheelSpin({
    appId: app.id,
    userId: user.id,
    turn: (last?.turn ?? 0) + 1,
    sliceIndex: index,
    prize,
    couponId: coupon?.id ?? null,
    code: coupon?.code ?? null,
    expiresAt: coupon?.endsAt ?? null,
    createdAt: now,
  });
  if (!spin) {
    if (coupon) await store.deleteCatalogCoupon(app.id, coupon.id);
    return { ok: false, reason: "spun", nextAt: spinAllowed(wheel.frequency, now, now).nextAt };
  }
  return { ok: true, spin, nextAt: spinAllowed(wheel.frequency, now, now).nextAt };
}

// The hosted API (docs/api/openapi.yaml `GET /store/wheel`, `POST /me/wheel/spin`).

/** `WheelPrize`: what a slice gives, as the app shows it. */
export function wheelPrizeJson(prize: Pick<StoreWheelSlice, "kind" | "value" | "minOrderCents">, currency: string) {
  const money = (cents: number) => formatCents(cents, currency as CatalogCurrency);
  const min = prize.kind !== "none" ? prize.minOrderCents : null;
  return {
    kind: prize.kind,
    // The currency of its amounts: the hosted API adds them in the customer's (`display`).
    currency,
    percent_off: prize.kind === "percent" ? prize.value : null,
    amount_off: prize.kind === "amount" ? centsToDecimal(prize.value, currency) : null,
    amount_off_formatted: prize.kind === "amount" ? money(prize.value) : null,
    min_order: min !== null ? centsToDecimal(min, currency) : null,
    min_order_formatted: min !== null ? money(min) : null,
  };
}

/** `WheelSpin`: a customer's spin, its prize and code. */
export function wheelSpinJson(spin: StoreWheelSpin, currency: string) {
  return {
    slice_index: spin.sliceIndex,
    label: spin.prize.label,
    won: spin.code !== null,
    prize: wheelPrizeJson(spin.prize, currency),
    code: spin.code,
    expires_at: spin.expiresAt ? spin.expiresAt.toISOString() : null,
    created_at: spin.createdAt.toISOString(),
  };
}

/** `Wheel`: the wheel as the customer sees it (never the weights), and whether they can spin now. */
export function wheelJson(wheel: StoreWheel | null, now: Date, currency: string, customer: { signedIn: boolean; last: StoreWheelSpin | null }) {
  const open = wheel !== null && wheelClosed(wheel, now) === null;
  const turn = open && customer.signedIn ? spinAllowed(wheel.frequency, customer.last?.createdAt ?? null, now) : null;
  const { startsAt, endsAt } = wheel && open ? wheelWindow(wheel) : { startsAt: null, endsAt: null };
  return {
    open,
    slices: open ? wheel.slices.map((s) => ({ label: s.label, prize: wheelPrizeJson(s, currency) })) : [],
    frequency: open ? wheel.frequency : null,
    code_days: open ? wheel.codeDays : null,
    starts_at: startsAt ? startsAt.toISOString() : null,
    ends_at: endsAt ? endsAt.toISOString() : null,
    signed_in: customer.signedIn,
    can_spin: turn?.allowed ?? false,
    next_spin_at: turn?.nextAt ? turn.nextAt.toISOString() : null,
    last_spin: customer.last ? wheelSpinJson(customer.last, currency) : null,
  };
}

export interface WheelRouteDeps {
  store: DataStore;
  app: App;
  /** Tests give their own randomness and codes. */
  random?: RandomInt;
  code?: () => string;
}

/** `GET /store/wheel` and `POST /me/wheel/spin`; null for any other route. */
export async function handleWheelRoute(deps: WheelRouteDeps, request: ConnectorRequest): Promise<ConnectorResult | null> {
  const p = request.path;
  const currency = catalogSettings(deps.app).currency;
  if (request.method === "GET" && p.length === 2 && p[0] === "store" && p[1] === "wheel") {
    const wheel = await deps.store.getStoreWheel(deps.app.id);
    const [last] = request.user ? await deps.store.listStoreWheelSpins(deps.app.id, { userId: request.user.id, limit: 1 }) : [];
    return { status: 200, body: wheelJson(wheel, request.now, currency, { signedIn: request.user !== null, last: last ?? null }) };
  }
  if (request.method === "POST" && p.length === 3 && p[0] === "me" && p[1] === "wheel" && p[2] === "spin") {
    // The hosted API answers 401 itself for a `/me` route without a customer.
    if (!request.user) return { status: 401, body: { code: "unauthorized", message: "Sign in to spin the wheel." } };
    const limit = await hitRateLimit(deps.store, WHEEL_SPIN_LIMIT, `${deps.app.id}:${request.user.id}`, request.now);
    if (!limit.allowed) return { status: 429, body: { code: "rate_limited", message: "Too many spins in a short time. Please try again later.", retry_after_seconds: limit.retryAfter } };
    const outcome = await spinWheel({ store: deps.store, app: deps.app, now: request.now, random: deps.random, code: deps.code }, request.user);
    if (!outcome.ok && outcome.reason === "closed") return { status: 409, body: { code: "wheel_closed", message: "The wheel isn't open right now." } };
    if (!outcome.ok) {
      const nextAt = outcome.reason === "spun" ? outcome.nextAt : null;
      return {
        status: 409,
        body: { code: "already_spun", message: nextAt ? "You've already spun the wheel. You can spin again later." : "You've already had your spin.", details: { next_spin_at: nextAt ? nextAt.toISOString() : null } },
      };
    }
    return { status: 200, body: { ...wheelSpinJson(outcome.spin, currency), next_spin_at: outcome.nextAt ? outcome.nextAt.toISOString() : null } };
  }
  return null;
}

/** A shop's connector with the wheel's routes (Yallapp's own catalog: its prizes are the shop's coupons). */
export function withStoreWheel(inner: Connector, deps: WheelRouteDeps): Connector {
  return {
    config: () => inner.config(),
    ...(inner.taggedProducts ? { taggedProducts: (tag: string) => inner.taggedProducts!(tag) } : {}),
    async handle(request) {
      return (await handleWheelRoute(deps, request)) ?? inner.handle(request);
    },
  };
}

// The dashboard's form (Store › Spin wheel).

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };
export type WheelSetup = Omit<StoreWheel, "appId" | "updatedAt">;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const validDay = (text: string) => DAY.test(text) && !Number.isNaN(new Date(`${text}T00:00:00Z`).getTime()) && new Date(`${text}T00:00:00Z`).toISOString().startsWith(text);

/**
 * The form's fields: `enabled` ("on"), `frequency`, `codeDays`, `startsOn`
 * and `endsOn` (YYYY-MM-DD or empty), `sliceCount`, and for each slice n
 * `slice{n}Label`, `slice{n}Kind`, `slice{n}Value`, `slice{n}MinOrder` and
 * `slice{n}Weight`.
 */
export function parseWheelForm(v: Record<string, string>, now: Date, currency?: string | null): Parsed<WheelSetup> {
  const errors: Record<string, string> = {};
  const enabled = v.enabled === "on";
  const frequency = WHEEL_FREQUENCIES.find((f) => f === v.frequency);
  if (!frequency) errors.frequency = "Choose how often a customer may spin.";
  const codeDays = Number((v.codeDays ?? "").trim());
  if (!Number.isInteger(codeDays) || codeDays < WHEEL_LIMITS.minDays || codeDays > WHEEL_LIMITS.maxDays) errors.codeDays = "Enter a number of days from 1 to 90.";
  const count = Number(v.sliceCount);
  const slices: StoreWheelSlice[] = [];
  if (!Number.isInteger(count) || count < WHEEL_LIMITS.minSlices || count > WHEEL_LIMITS.maxSlices) errors.slices = "The wheel has 4 to 8 slices.";
  else {
    for (let n = 0; n < count; n++) {
      const field = (name: string) => (v[`slice${n}${name}`] ?? "").trim();
      const label = field("Label");
      if (!label) errors[`slice${n}Label`] = "Write what the slice shows.";
      else if ([...label].length > WHEEL_LIMITS.labelChars) errors[`slice${n}Label`] = "Use up to 24 characters.";
      const kind = WHEEL_PRIZE_KINDS.find((k) => k === field("Kind")) ?? "none";
      let value = 0;
      if (kind === "percent") {
        value = Number(field("Value"));
        if (!Number.isInteger(value) || value < 1 || value > 100) errors[`slice${n}Value`] = "Enter a percentage from 1 to 100.";
      } else if (kind === "amount") {
        const cents = parsePrice(field("Value"), currency);
        if (cents === null || cents <= 0) errors[`slice${n}Value`] = "Enter an amount, like 50.";
        else value = cents;
      }
      const minText = kind === "none" ? "" : field("MinOrder");
      const minOrderCents = minText === "" ? null : parsePrice(minText, currency);
      if (minText !== "" && (minOrderCents === null || minOrderCents <= 0)) errors[`slice${n}MinOrder`] = "Enter an amount, like 300, or leave it empty.";
      const weight = Number(field("Weight"));
      if (!Number.isInteger(weight) || weight < WHEEL_LIMITS.minWeight || weight > WHEEL_LIMITS.maxWeight) errors[`slice${n}Weight`] = "Enter a whole number from 1 to 1000.";
      slices.push({ label, kind, value, minOrderCents, weight });
    }
    if (!errors.slices && slices.every((s) => s.kind === "none")) errors.slices = "Give at least one slice a prize.";
  }
  const startsOn = (v.startsOn ?? "").trim() || null;
  const endsOn = (v.endsOn ?? "").trim() || null;
  if (startsOn && !validDay(startsOn)) errors.startsOn = "Choose a day, or leave it empty.";
  if (endsOn && !validDay(endsOn)) errors.endsOn = "Choose a day, or leave it empty.";
  else if (endsOn && startsOn && validDay(startsOn) && endsOn < startsOn) errors.endsOn = "The last day can't be before the first.";
  else if (endsOn && enabled && endsOn < now.toISOString().slice(0, 10)) errors.endsOn = "Choose a last day from today on, or leave it empty.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { enabled, slices, frequency: frequency!, codeDays, startsOn, endsOn } };
}

/** A saved wheel as the form shows it. */
export function wheelFormValues(wheel: StoreWheel, currency?: string | null): Record<string, string> {
  const out: Record<string, string> = {
    enabled: wheel.enabled ? "on" : "",
    frequency: wheel.frequency,
    codeDays: String(wheel.codeDays),
    startsOn: wheel.startsOn ?? "",
    endsOn: wheel.endsOn ?? "",
    sliceCount: String(wheel.slices.length),
  };
  wheel.slices.forEach((s, n) => {
    out[`slice${n}Label`] = s.label;
    out[`slice${n}Kind`] = s.kind;
    out[`slice${n}Value`] = s.kind === "percent" ? String(s.value) : s.kind === "amount" ? priceInput(s.value, currency) : "";
    out[`slice${n}MinOrder`] = s.minOrderCents !== null ? priceInput(s.minOrderCents, currency) : "";
    out[`slice${n}Weight`] = String(s.weight);
  });
  return out;
}
