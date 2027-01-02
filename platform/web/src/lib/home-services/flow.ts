import type { HomeServicesStore } from "./store";
import { HS_BUSY, HS_LIMITS, type HsOffer, type HsOrder, type HsOrderInput, type HsOrderPatch, type HsOrderStatus, type HsPayment, type HsPicture, type HsPro, type HsService, type HsSettings } from "./types";

/**
 * 331 A request's life: asked for, priced by professionals near it, given to
 * one of them, done, paid, rated, and repaired again under its warranty.
 * Each step is taken only from where the order is (the store's own lock), so
 * two people pressing at once never both win.
 */

export interface HsDeps {
  store: HomeServicesStore;
  now: Date;
}

/** The steps a professional takes, and from where. */
export const PRO_STEPS: Partial<Record<HsOrderStatus, readonly HsOrderStatus[]>> = {
  on_the_way: ["chosen"],
  arrived: ["chosen", "on_the_way"],
  working: ["chosen", "on_the_way", "arrived"],
  done: ["working"],
};
/** The customer may cancel until the work starts. */
export const CUSTOMER_CANCELS: readonly HsOrderStatus[] = ["open", "chosen", "on_the_way", "arrived"];
/** A professional may leave the job until they arrive. */
export const PRO_CANCELS: readonly HsOrderStatus[] = ["chosen", "on_the_way"];

const minutesAfter = (at: Date, minutes: number) => new Date(at.getTime() + minutes * 60_000);
const daysAfter = (at: Date, days: number) => minutesAfter(at, days * 1440);
const step = (order: Pick<HsOrder, "steps">, status: HsOrderStatus, now: Date) => [...order.steps, { status, at: now.toISOString() }];

/** The company's part of a price. */
export const shareOf = (cents: number, settings: Pick<HsSettings, "commissionPercent">, pro: Pick<HsPro, "commissionPercent">) => Math.round((cents * (pro.commissionPercent ?? settings.commissionPercent)) / 100);

export interface Ask {
  appId: string;
  userId: number;
  customerName: string;
  customerPhone: string | null;
  service: HsService;
  problem: string;
  note: string | null;
  photos: HsPicture[];
  address: string;
  details: string | null;
  lat: number;
  lng: number;
  at: Date | null;
  wantedProId: number | null;
  payment: HsPayment;
  lang: string | null;
}

/** A new request; "many" when they have as many open as they may. */
export async function askFor({ store, now }: HsDeps, ask: Ask, settings: HsSettings): Promise<HsOrder | "many"> {
  const open = await store.listOrders({ appId: ask.appId, userId: ask.userId, statuses: ["open"], limit: HS_LIMITS.openPerCustomer });
  if (open.total >= HS_LIMITS.openPerCustomer) return "many";
  const { service, ...rest } = ask;
  return store.createOrder(newOrder({ ...rest, serviceId: service.id, expiresAt: minutesAfter(now, settings.offers.minutes) }, now), now);
}

function newOrder(given: Omit<Ask, "service"> & { serviceId: number; expiresAt: Date } & Partial<HsOrderInput>, now: Date): HsOrderInput {
  return {
    status: "open",
    proId: null,
    cents: null,
    paidAt: null,
    doneAt: null,
    warrantyUntil: null,
    warrantyOf: null,
    stars: null,
    sample: false,
    passed: [],
    warrantyDays: 0,
    commissionCents: 0,
    review: null,
    cancelledBy: null,
    ...given,
    steps: [{ status: given.status ?? "open", at: now.toISOString() }],
  };
}

/** A professional sees a request when it is open, of their services and within reach, until they pass on it. */
export function mayOffer(pro: HsPro, order: HsOrder, reach: (order: HsOrder) => boolean, now: Date): boolean {
  return pro.status === "active" && order.status === "open" && order.expiresAt > now && order.userId !== pro.userId && pro.services.includes(order.serviceId) && !order.passed.includes(pro.id) && reach(order);
}

export async function offerFor({ store, now }: HsDeps, order: HsOrder, pro: HsPro, offer: { cents: number; minutes: number; warrantyDays: number; note: string | null }, settings: HsSettings): Promise<HsOffer | null> {
  return order.expiresAt > now ? store.saveOffer({ appId: order.appId, orderId: order.id, proId: pro.id, ...offer }, settings.offers.most, now) : null;
}

export async function passOn({ store, now }: HsDeps, order: HsOrder, pro: HsPro): Promise<void> {
  await store.withdrawOffer(order.appId, order.id, pro.id, now);
  if (!order.passed.includes(pro.id)) await store.moveOrder(order.appId, order.id, ["open"], { passed: [...order.passed, pro.id] }, now);
}

/** The customer takes a price: the job is that professional's, at it. */
export async function choose({ store, now }: HsDeps, order: HsOrder, offer: HsOffer, pro: HsPro, settings: HsSettings): Promise<HsOrder | null> {
  return store.chooseOffer(
    order.appId,
    order.id,
    offer.id,
    (o, f) => ({ status: "chosen", proId: f.proId, cents: f.cents, warrantyDays: f.warrantyDays, commissionCents: shareOf(f.cents, settings, pro), steps: step(o, "chosen", now) }),
    now,
  );
}

/** The professional moves the job on. Done moves the money: a cash job they collected owes the company its part; a card job is theirs once it is paid. */
export async function moveOn({ store, now }: HsDeps, order: HsOrder, to: HsOrderStatus): Promise<HsOrder | null> {
  const from = PRO_STEPS[to];
  if (!from?.includes(order.status)) return null;
  const steps = step(order, to, now);
  if (to !== "done") return store.moveOrder(order.appId, order.id, from, { status: to, steps }, now);
  const cash = order.payment === "cash";
  const free = (order.cents ?? 0) === 0;
  const patch: HsOrderPatch = { status: "done", steps, doneAt: now, paidAt: cash || free ? now : null, warrantyUntil: order.warrantyDays > 0 ? daysAfter(now, order.warrantyDays) : null };
  const done = await store.finishOrder(order.appId, order.id, patch, cash ? -order.commissionCents : 0, now);
  if (done && order.proId !== null) await store.updatePro(order.appId, order.proId, { liveLat: null, liveLng: null, liveAt: null });
  return done;
}

/** A card job paid: what is the professional's goes to them, once. */
export async function paid({ store, now }: HsDeps, order: HsOrder): Promise<HsOrder | null> {
  if (order.status !== "done" || order.payment !== "card" || order.paidAt || order.proId === null || order.cents === null) return null;
  // Asked again under the lock: a second payment of the same job changes nothing.
  const fresh = await store.getOrder(order.appId, order.id);
  if (!fresh || fresh.paidAt) return null;
  const next = await store.moveOrder(order.appId, order.id, ["done"], { paidAt: now }, now);
  if (next) await store.addMoney({ appId: order.appId, proId: order.proId, orderId: order.id, kind: "job", cents: order.cents - order.commissionCents, note: null, at: now });
  return next;
}

export async function cancel({ store, now }: HsDeps, order: HsOrder, by: "customer" | "pro" | "company"): Promise<HsOrder | null> {
  const from = by === "customer" ? CUSTOMER_CANCELS : by === "pro" ? PRO_CANCELS : (["open", ...HS_BUSY] as const);
  const next = await store.moveOrder(order.appId, order.id, from, { status: "cancelled", cancelledBy: by, steps: step(order, "cancelled", now) }, now);
  if (next && next.proId !== null) await store.updatePro(order.appId, next.proId, { liveLat: null, liveLng: null, liveAt: null });
  return next;
}

/** A request nobody chose a price for in time. */
export async function expire({ store, now }: HsDeps, order: HsOrder): Promise<HsOrder | null> {
  return order.expiresAt <= now ? store.moveOrder(order.appId, order.id, ["open"], { status: "expired", steps: step(order, "expired", now) }, now) : null;
}

export const underWarranty = (order: HsOrder, now: Date) => order.status === "done" && order.warrantyUntil !== null && order.warrantyUntil > now;

/** The same fault again under its warranty: a new free job for the same professional. Null without one, or while another is under way. */
export async function askWarranty({ store, now }: HsDeps, order: HsOrder, note: string | null, photos: HsPicture[]): Promise<HsOrder | null> {
  if (!underWarranty(order, now) || order.proId === null || order.userId === null) return null;
  const theirs = await store.listOrders({ appId: order.appId, userId: order.userId, proId: order.proId, statuses: [...HS_BUSY], limit: 50 });
  if (theirs.items.some((o) => o.warrantyOf === order.id)) return null;
  const { appId, userId, customerName, customerPhone, serviceId, problem, address, details, lat, lng, lang } = order;
  return store.createOrder(
    newOrder(
      { appId, userId, customerName, customerPhone, serviceId, problem, address, details, lat, lng, lang, note, photos, at: null, wantedProId: order.proId, payment: "cash", expiresAt: now, status: "chosen", proId: order.proId, cents: 0, warrantyOf: order.id },
      now,
    ),
    now,
  );
}
