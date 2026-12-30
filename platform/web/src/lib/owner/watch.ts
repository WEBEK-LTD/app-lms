import { FULFILMENT_LABELS } from "../catalog/fulfilment";
import { contractDueAt, contractWaiting } from "../contracts/in-app";
import type { FulfilmentStatus } from "../data/types";
import { requireActive } from "./account";
import { authenticateRequest } from "./auth";
import { getFoodOrder, getRide, getShipment, stepFoodOrder } from "./engines";
import { notFound, OwnerError, type OwnerContext, type OwnerDeps, type OwnerRequest, type OwnerResult } from "./http";
import { getMarketOrder } from "./market";
import { inMoneyLang } from "./money-lang";
import { changeOrder, getOrder } from "./sales";
import { changeSiteOrder, getSiteOrder } from "./site-orders";
import { createWatchToken, watchKey } from "./tokens";
import { widgetFor } from "./widget";

/**
 * 315 Yallapp Business on the watch (Apple Watch, Wear OS), with a token of
 * its own (lib/owner/tokens.ts `yh1.`) that opens only these paths:
 *
 *   POST /me/watch-token                       (the phone, signed in) → { token, expires_at }
 *   GET  /watch?app_id=…                       the widgets' figures, with more of the latest orders
 *   GET  /watch/orders/{source}/{id}?app_id=…  one of them: its lines, who and where, what can be done
 *   POST /watch/orders/{source}/{id}?app_id=…  its next step: { action, minutes? }
 *
 * The orders are read and moved by the phone's own handlers, so the same
 * permissions, checks and messages to the customer apply. Cancelling,
 * refunds and giving a courier need choices a wrist has no room for: they
 * stay on the phone. An owner whose contract is past its week does it
 * first, as on the phone (315.8).
 */

/** The latest orders on the watch. */
export const WATCH_RECENT = 20;

export async function watchToken(ctx: OwnerContext): Promise<OwnerResult> {
  const { token, expiresAt } = createWatchToken(ctx.device.id, watchKey(ctx.deps.signingSecret), ctx.deps.now);
  return { status: 200, body: { token, expires_at: expiresAt.toISOString() } };
}

export async function handleWatch(deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult> {
  const [, orders, source, id, ...rest] = req.path;
  const one = orders === "orders" && source !== undefined && id !== undefined && rest.length === 0;
  if (orders !== undefined && !one) throw new OwnerError(404, "not_found", "Not found.");
  if (req.method !== "GET" && !(one && req.method === "POST")) throw new OwnerError(405, "method_not_allowed", "The request isn't valid.");
  const ctx = await authenticateRequest(deps, req, "watch");
  requireActive(ctx);
  await requireContract(ctx);
  return inMoneyLang(ctx.lang, () => {
    if (!one) return widgetFor(ctx, deps, req, WATCH_RECENT);
    const appId = req.query.get("app_id") ?? "";
    if (!ctx.apps.some((a) => a.id === appId)) throw notFound();
    return watchOrder(ctx, appId, source, id);
  });
}

/** 315.8 The contract's week is over: the watch waits for it as the phone does (the account's owner only). */
async function requireContract(ctx: OwnerContext): Promise<void> {
  if (ctx.client.userId !== ctx.user.id) return;
  const { store, now, signingSecret, baseUrl } = ctx.deps;
  const waiting = await contractWaiting({ store, now, secret: signingSecret, baseUrl, mail: async () => undefined }, ctx.client.id, ctx.user);
  const due = waiting && contractDueAt(waiting.contract);
  if (due && due.getTime() <= now.getTime()) throw new OwnerError(403, "contract_required", "Agree to the contract in Yallapp Business on your phone first.");
}

interface Action {
  id: string;
  label: string;
  /** Accepting a food order: how long it takes to make, one of these. */
  minutes?: number[];
}

type Json = Record<string, unknown>;
const text = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const join = (parts: unknown[]) => parts.map(text).filter(Boolean).join(", ") || null;
const lineJson = (l: Json) => ({ quantity: l.quantity as number, name: l.name as string, note: join((l.options as unknown[] | undefined) ?? []), total: ((l.total as Json | null)?.formatted as string | undefined) ?? null });

/** An order's next steps as the phone names them: never cancelling or refunding. */
function statusActions(ctx: OwnerContext, body: Json, kitchen: boolean): Action[] {
  const next = (body.next_statuses as string[]).filter((s) => s !== "cancelled" && s !== "refunded");
  const labelOf = (to: string): string => {
    if (kitchen && to in FULFILMENT_LABELS) return ctx.k(FULFILMENT_LABELS[to as FulfilmentStatus]);
    if (to === "completed") return ctx.t("orders.markCompleted");
    if (to === "on-hold") return ctx.t("owner.watchHold");
    return ctx.t(body.source === "website" ? "owner.watchProcessing" : "orders.markPaid");
  };
  return next.map((s) => ({ id: s, label: labelOf(s) }));
}

interface Source {
  /** The parameter of the phone's own handlers. */
  param: string;
  read: (ctx: OwnerContext, params: Record<string, string>) => Promise<OwnerResult>;
  act?: (ctx: OwnerContext, params: Record<string, string>) => Promise<OwnerResult>;
  /** The phone's body for an action. */
  body?: (action: string, minutes: unknown) => Json;
  show: (ctx: OwnerContext, o: Json) => { lines: unknown[]; customer: string | null; phone: string | null; address: string | null; note: string | null; total: unknown; payment: string | null; actions: Action[] };
}

const lines = (o: Json) => ((o.lines as Json[] | undefined) ?? []).map(lineJson);

const SOURCES: Record<string, Source> = {
  app: {
    param: "order_id",
    read: getOrder,
    act: changeOrder,
    body: (action) => ({ status: action }),
    show: (ctx, o) => {
      const customer = o.customer as Json | null;
      const to = o.deliver_to as Json | null;
      const waits = o.pay_outside as Json | null;
      return { lines: lines(o), customer: text(to?.name) ?? text(customer?.name), phone: text(to?.phone) ?? text(customer?.phone), address: to ? join([to.address, to.city]) : null, note: text(to?.notes), total: o.total, payment: text(waits?.name), actions: statusActions(ctx, o, o.kitchen !== null) };
    },
  },
  website: {
    param: "order_id",
    read: getSiteOrder,
    act: changeSiteOrder,
    body: (action) => ({ status: action }),
    show: (ctx, o) => {
      const to = o.deliver_to as Json | null;
      const customer = o.customer as Json | null;
      return { lines: lines(o), customer: text(to?.name) ?? text(customer?.name), phone: text(to?.phone) ?? text(customer?.phone), address: to ? join([to.address, to.city]) : null, note: null, total: o.total, payment: text((o.website as Json | null)?.payment_method), actions: statusActions(ctx, o, false) };
    },
  },
  food: {
    param: "food_order_id",
    read: getFoodOrder,
    act: stepFoodOrder,
    body: (action, minutes) => ({ step: action, ...(action === "accept" ? { prep_minutes: minutes } : {}) }),
    show: (ctx, o) => {
      const to = o.customer as Json;
      const steps = o.steps as string[];
      const actions: Action[] = [];
      if (steps.includes("accept")) actions.push({ id: "accept", label: ctx.t("food.accept"), minutes: o.prep_choices as number[] });
      if (steps.includes("ready")) actions.push({ id: "ready", label: ctx.t("food.markReady") });
      return { lines: lines(o), customer: text(to.name), phone: text(to.phone), address: text(to.address), note: text(to.note), total: o.total, payment: text((o.payment as Json).label), actions };
    },
  },
  market: {
    param: "market_order_id",
    read: getMarketOrder,
    show: (_ctx, o) => {
      const to = o.customer as Json;
      return { lines: lines(o), customer: text(to.name), phone: text(to.phone), address: text(to.address), note: text(to.note), total: o.total, payment: null, actions: [] };
    },
  },
  delivery: {
    param: "shipment_id",
    read: getShipment,
    show: (_ctx, o) => {
      const from = o.pickup as Json;
      const to = o.dropoff as Json;
      const recipient = o.recipient as Json;
      return { lines: [], customer: text(recipient.name), phone: text(recipient.phone), address: [text(from.address), text(to.address)].filter(Boolean).join(" → ") || null, note: text(o.note), total: o.price, payment: text((o.payment as Json).label), actions: [] };
    },
  },
  ride: {
    param: "ride_id",
    read: getRide,
    show: (_ctx, o) => {
      const rider = o.rider as Json;
      return { lines: [], customer: text(rider.name), phone: text(rider.phone), address: [text((o.pickup as Json).address), text((o.dropoff as Json).address)].filter(Boolean).join(" → ") || null, note: text(o.notes), total: o.final ?? o.quoted, payment: text(o.payment_label), actions: [] };
    },
  },
};

async function watchOrder(ctx: OwnerContext, appId: string, source: string, id: string): Promise<OwnerResult> {
  const kind = Object.hasOwn(SOURCES, source) ? SOURCES[source] : undefined;
  if (!kind) throw notFound();
  const params = { app_id: appId, [kind.param]: id };
  let order = (await kind.read(ctx, params)).body as Json;
  if (ctx.req.method === "POST") {
    const sent = (ctx.req.body && typeof ctx.req.body === "object" ? ctx.req.body : {}) as Json;
    const action = kind.show(ctx, order).actions.find((a) => a.id === sent.action);
    if (!action || !kind.act || !kind.body) throw new OwnerError(409, "invalid_status", "This order can't move to that status.");
    order = (await kind.act({ ...ctx, req: { ...ctx.req, body: kind.body(action.id, sent.minutes) } }, params)).body as Json;
  }
  const shown = kind.show(ctx, order);
  const kitchen = order.kitchen as Json | null | undefined;
  return {
    status: 200,
    body: {
      id: order.id,
      source,
      number: text(order.number) ?? text(order.reference),
      status_label: text(kitchen?.step_label) ?? order.status_label,
      created_at: order.created_at ?? null,
      ...shown,
    },
  };
}
