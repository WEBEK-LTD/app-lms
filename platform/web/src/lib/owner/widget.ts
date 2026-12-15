import { addDays, dayOf } from "../analytics/days";
import { appZone } from "../analytics/zone";
import { appAreas } from "../app/areas";
import { localToUtc } from "../bookings/time";
import { ORDER_STATUS_LABELS, orderNumber } from "../catalog/settings";
import type { App, CatalogOrder, CatalogOrderStatus, SiteOrder, SiteOrderGroup } from "../data/types";
import { currencyDecimals } from "../market/currency";
import { minorToCents } from "../money/currencies";
import { teamCan } from "../team/permissions";
import { authenticateRequest } from "./auth";
import { type OwnerContext, type OwnerDeps, type OwnerRequest, type OwnerResult } from "./http";
import { firstName } from "./live-activity";
import { inMoneyLang } from "./money-lang";
import { mainCurrency, saleEvents } from "./prime";
import { appScope, minorMoney, money, today } from "./sales";
import { sellsOnSite } from "./site-orders";
import { createWidgetToken, widgetKey } from "./tokens";

/**
 * 214 The home-screen widgets (Android's AppWidgets, iOS's WidgetKit): the
 * shop's day at a glance, read with the widget's own token (lib/owner/tokens.ts
 * `yw1.`), never the app's.
 *
 *   POST /me/widget-token     (the app, signed in) → { token, expires_at }
 *   GET  /widget?app_id=…     (the widgets) → the apps to choose from, and the
 *                              chosen one's sales today, orders today and new
 *                              orders waiting; the first app when none is chosen.
 *
 * 275 One call for every widget: the same figures with the website's
 * WooCommerce orders (272) counted in, the latest orders (`recent`, the app's
 * own and the website's) and the last 7 days' sales (`week`). Additive: the
 * fields of 214 keep their meaning for the widgets already on phones.
 */

/** What counts as new orders waiting on the widget. */
const WAITING = new Set(["orders_in_progress", "food_orders_new", "shipments_waiting", "rides_searching"]);

/** 275 Orders in `recent`. */
export const WIDGET_RECENT = 6;
/** 275 Days in `week`, today the last. */
export const WIDGET_DAYS = 7;
/** 275 Website orders read for the week (a busy shop's week, as Prime reads its sales). */
const SITE_READ_MAX = 2000;

/** 275 The website's orders that are sales: paid, on hold or being handled, done, or refunded in part (never waiting for payment, failed or a draft: those have no group). */
const SITE_SOLD: SiteOrderGroup[] = ["processing", "completed", "refunded"];
/** The app's own orders as its Orders tab lists them by default. */
const LISTED: CatalogOrderStatus[] = ["processing", "completed", "cancelled", "refunded"];

export async function widgetToken(ctx: OwnerContext): Promise<OwnerResult> {
  const { token, expiresAt } = createWidgetToken(ctx.device.id, widgetKey(ctx.deps.signingSecret), ctx.deps.now);
  return { status: 200, body: { token, expires_at: expiresAt.toISOString() } };
}

/** The apps the widget may show: those whose orders or sales the person sees (275 a WooCommerce website's orders too). */
function widgetApps(ctx: OwnerContext) {
  return ctx.apps.filter((a) => {
    const areas = appAreas(a);
    const sells = areas.orders || areas.foodOrders || areas.market || areas.rides || areas.shipments || areas.donations || areas.appointments || sellsOnSite(ctx, a);
    return sells && teamCan(ctx.access, "orders", a.id);
  });
}

export async function widgetBody(deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult> {
  const ctx = await authenticateRequest(deps, req, true);
  // Amounts as the person reads them (Latin digits in every language).
  return inMoneyLang(ctx.lang, () => widgetFor(ctx, deps, req));
}

type Money = { amount_cents: number; currency: string; formatted: string };

/** A website order's amount in cents of its currency (as every sale on the widget). */
const siteCents = (order: Pick<SiteOrder, "totalMinor" | "refundedMinor" | "currency">) =>
  minorToCents(Math.max(0, order.totalMinor - order.refundedMinor), currencyDecimals(order.currency));

async function widgetFor(ctx: OwnerContext, deps: OwnerDeps, req: OwnerRequest): Promise<OwnerResult> {
  const apps = widgetApps(ctx);
  const wanted = req.query.get("app_id");
  const app = apps.find((a) => a.id === wanted) ?? apps[0];
  const list = apps.map((a) => ({ id: a.id, name: a.appName?.trim() || ctx.k("Untitled app") }));
  if (!app) return { status: 200, body: { apps: list, app: null, updated_at: deps.now.toISOString() } };
  const day = (await today(ctx, { app_id: app.id })).body as {
    date: string;
    sales: Money[];
    counts: Record<string, number | null>;
    needs_you: { kind: string; count: number }[];
  };
  const { areas } = appScope(ctx, app.id);
  const { store } = deps;
  const zone = await appZone(store, app);
  const dayStart = localToUtc(day.date, "00:00", zone);
  const weekStart = localToUtc(addDays(day.date, -(WIDGET_DAYS - 1)), "00:00", zone);
  const end = localToUtc(addDays(day.date, 1), "00:00", zone);

  // 275 The website's orders, for those who see the app's orders (the widget's apps already are).
  const site = sellsOnSite(ctx, app);
  const [siteWeek, siteWaiting, siteRecent] = site
    ? await Promise.all([
        store.listSiteOrders({ appId: app.id, groups: SITE_SOLD, placedFrom: weekStart, placedBefore: end, offset: 0, limit: SITE_READ_MAX }),
        store.listSiteOrders({ appId: app.id, groups: ["processing"], offset: 0, limit: 1 }),
        store.listSiteOrders({ appId: app.id, groups: ["processing", "completed", "cancelled", "refunded"], offset: 0, limit: WIDGET_RECENT }),
      ])
    : [null, null, null];
  const siteToday = (siteWeek?.items ?? []).filter((o) => o.placedAt.getTime() >= dayStart.getTime());

  // What the app sells itself over the week (as `sales` counts today: orders, food, rides, a marketplace, a delivery company).
  const own = await saleEvents(store, app, { orders: areas.orders, foodOrders: areas.foodOrders, rides: areas.rides, market: areas.market, shipments: areas.shipments, appointments: false, donations: false }, weekStart, end);

  // The shop's currency: its own sales' today (214's rule), else this week's, else its catalog's; a website-only shop: its orders'.
  const ownToday = [...day.sales].sort((a, b) => b.amount_cents - a.amount_cents)[0] ?? null;
  const siteCurrency = mostCommon([...(siteWeek?.items ?? []), ...(siteRecent?.items ?? [])].map((o) => o.currency));
  const currency = ownToday?.currency ?? mainCurrency(own) ?? (areas.orders ? (app.catalogSettings?.currency ?? null) : null) ?? siteCurrency;
  // Never converted: a website order in another currency is counted, its amount left out.
  const otherCurrencies = (siteWeek?.items ?? []).some((o) => o.currency !== currency);

  const siteTodayCents = siteToday.filter((o) => o.currency === currency).reduce((sum, o) => sum + siteCents(o), 0);
  const ownTodayCents = currency ? (day.sales.find((s) => s.currency === currency)?.amount_cents ?? 0) : 0;
  const soldToday = (currency && day.sales.some((s) => s.currency === currency)) || siteToday.some((o) => o.currency === currency);
  const sales = currency && soldToday ? money(ownTodayCents + siteTodayCents, currency) : null;

  const orders = (day.counts.orders ?? 0) + (day.counts.donations ?? 0) + (day.counts.appointments ?? 0) + siteToday.length;
  const waiting = day.needs_you.filter((n) => WAITING.has(n.kind)).reduce((sum, n) => sum + n.count, 0) + (siteWaiting?.total ?? 0);

  return {
    status: 200,
    body: {
      apps: list,
      app: {
        id: app.id,
        name: list.find((a) => a.id === app.id)!.name,
        date: day.date,
        sales: sales ? { amount_cents: sales.amount_cents, currency: sales.currency, formatted: sales.formatted } : null,
        orders,
        waiting,
        website: site ? { orders: siteToday.length, waiting: siteWaiting?.total ?? 0 } : null,
        other_currencies: otherCurrencies,
        recent: await recentOrders(ctx, app, areas.orders, siteRecent?.items ?? []),
        week: weekJson(day.date, zone, currency, own, siteWeek?.items ?? []),
      },
      updated_at: deps.now.toISOString(),
    },
  };
}

/** 275 `recent`: the latest orders of the app's Orders tab and its website's, newest first. */
async function recentOrders(ctx: OwnerContext, app: App, ownOrders: boolean, siteOrders: SiteOrder[]) {
  const own = ownOrders ? (await ctx.deps.store.listCatalogOrders({ appId: app.id, statuses: LISTED, awaitingManual: true, offset: 0, limit: WIDGET_RECENT })).items : [];
  const rows = [...own.map((o) => ownRow(ctx, o)), ...siteOrders.map((o) => siteRow(ctx, o))];
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, WIDGET_RECENT);
}

/** The currency most of these are in (ties: alphabetical), or null with none. */
function mostCommon(currencies: string[]): string | null {
  const counts = new Map<string, number>();
  for (const c of currencies) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0]?.[0] ?? null;
}

const nameOf = (name: string | null | undefined) => (name?.trim() ? firstName(name) : null);

function ownRow(ctx: OwnerContext, order: CatalogOrder) {
  return {
    id: order.id,
    source: "app" as const,
    number: orderNumber(order),
    customer: nameOf(order.customer?.name),
    total: money(order.totalCents, order.currency) as Money,
    status: order.status,
    status_label: ctx.k(ORDER_STATUS_LABELS[order.status]),
    waiting: order.status === "processing",
    created_at: order.createdAt.toISOString(),
  };
}

function siteRow(ctx: OwnerContext, order: SiteOrder) {
  const group = order.group ?? "processing";
  return {
    id: order.id,
    source: "website" as const,
    number: order.number,
    customer: nameOf(order.customer?.name),
    total: minorMoney(order.totalMinor, order.currency) as Money,
    status: group,
    // WooCommerce's own name of it, in the site's language (as the Orders tab shows it).
    status_label: order.statusLabel ?? ctx.k(ORDER_STATUS_LABELS[group]),
    waiting: group === "processing",
    created_at: order.placedAt.toISOString(),
  };
}

/** 275 `week`: each of the last 7 days' sales in the shop's currency (oldest first, today last), and their total. */
function weekJson(date: string, zone: string, currency: string | null, own: { at: Date; cents: number; currency: string }[], site: SiteOrder[]) {
  const days = Array.from({ length: WIDGET_DAYS }, (_, i) => ({ date: addDays(date, i - (WIDGET_DAYS - 1)), amount_cents: 0 }));
  const add = (at: Date, cents: number) => {
    const row = days.find((d) => d.date === dayOf(at, zone));
    if (row) row.amount_cents += cents;
  };
  if (currency) {
    for (const e of own) if (e.currency === currency) add(e.at, e.cents);
    for (const o of site) if (o.currency === currency) add(o.placedAt, siteCents(o));
  }
  const total = days.reduce((sum, d) => sum + d.amount_cents, 0);
  return { currency, total: currency ? money(total, currency) : null, days };
}
