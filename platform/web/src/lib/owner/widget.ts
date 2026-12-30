import { addDays, dayOf } from "../analytics/days";
import { zoneOf } from "../analytics/zone";
import { appAreas } from "../app/areas";
import { localToUtc } from "../bookings/time";
import { ORDER_STATUS_LABELS, orderNumber } from "../catalog/settings";
import type { App, CatalogOrder, CatalogOrderStatus, FoodOrder, MarketOrder, Ride, Shipment, SiteOrder, SiteOrderGroup } from "../data/types";
import { FOOD_ORDER_STATUSES, MARKET_ORDER_STATUSES, SHIPMENT_STATUSES } from "../data/types";
import { shipmentReference } from "../delivery/service";
import { foodOrderReference } from "../food/service";
import { currencyDecimals } from "../market/currency";
import { marketOrderReference } from "../market/json";
import { minorToCents } from "../money/currencies";
import { convertCents, currentRates, RATES_ATTRIBUTION, rateBetween, type Rates } from "../money/rates";
import { rideReference } from "../rides/service";
import { teamCan } from "../team/permissions";
import { authenticateRequest } from "./auth";
import { FOOD_STATUS_KEY, RIDE_STATUS_KEY, SHIPMENT_STATUS_KEY } from "./engines";
import { type OwnerContext, type OwnerDeps, type OwnerRequest, type OwnerResult } from "./http";
import { firstName } from "./live-activity";
import { ORDER_STATUS_KEY as MARKET_STATUS_KEY } from "./market";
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
 *
 * 275.8 `recent` has the Studio's orders too (food, a marketplace's, a
 * delivery company's shipments, rides), each with its `source` for the
 * screen it opens. 275.9 With `rates=1` (the widgets that show the rates'
 * source), a website order in another currency is converted into the shop's
 * at the platform's daily rates with the team's overrides (lib/money/rates.ts),
 * its amounts then marked "≈" as the platform marks converted money, and
 * `converted` carries the source's words ("Rates By Exchange Rate API",
 * shown under them, as its terms ask). Without a rate (or without `rates=1`)
 * it stays left out of the amounts, as before.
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
/** 275.8 The Studio's orders in `recent`: every one but those waiting for their card payment (as Today counts them). */
const FOOD_LISTED = FOOD_ORDER_STATUSES.filter((s) => s !== "awaiting_payment");
const MARKET_LISTED = MARKET_ORDER_STATUSES.filter((s) => s !== "awaiting_payment");
const SHIPMENT_LISTED = SHIPMENT_STATUSES.filter((s) => s !== "awaiting_payment");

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
  const ctx = await authenticateRequest(deps, req, "widget");
  // Amounts as the person reads them (Latin digits in every language).
  return inMoneyLang(ctx.lang, () => widgetFor(ctx, deps, req));
}

type Money = { amount_cents: number; currency: string; formatted: string };

/** A website order's amount in cents of its currency (as every sale on the widget). */
const siteCents = (order: Pick<SiteOrder, "totalMinor" | "refundedMinor" | "currency">) =>
  minorToCents(Math.max(0, order.totalMinor - order.refundedMinor), currencyDecimals(order.currency));

/** The figures; `recentMax`: 315 the watch lists more of the latest orders. */
export async function widgetFor(ctx: OwnerContext, deps: OwnerDeps, req: OwnerRequest, recentMax = WIDGET_RECENT): Promise<OwnerResult> {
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
  const zone = zoneOf(app, ctx.client);
  const dayStart = localToUtc(day.date, "00:00", zone);
  const weekStart = localToUtc(addDays(day.date, -(WIDGET_DAYS - 1)), "00:00", zone);
  const end = localToUtc(addDays(day.date, 1), "00:00", zone);

  // 275 The website's orders, for those who see the app's orders (the widget's apps already are).
  const site = sellsOnSite(ctx, app);
  const [siteWeek, siteWaiting, siteRecent] = site
    ? await Promise.all([
        store.listSiteOrders({ appId: app.id, groups: SITE_SOLD, placedFrom: weekStart, placedBefore: end, offset: 0, limit: SITE_READ_MAX }),
        store.listSiteOrders({ appId: app.id, groups: ["processing"], offset: 0, limit: 1 }),
        store.listSiteOrders({ appId: app.id, groups: ["processing", "completed", "cancelled", "refunded"], offset: 0, limit: recentMax }),
      ])
    : [null, null, null];
  const siteToday = (siteWeek?.items ?? []).filter((o) => o.placedAt.getTime() >= dayStart.getTime());

  // What the app sells itself over the week (as `sales` counts today: orders, food, rides, a marketplace, a delivery company).
  const own = await saleEvents(store, app, { orders: areas.orders, foodOrders: areas.foodOrders, rides: areas.rides, market: areas.market, shipments: areas.shipments, appointments: false, donations: false }, weekStart, end);

  // The shop's currency: its own sales' today (214's rule), else this week's, else its catalog's; a website-only shop: its orders'.
  const ownToday = [...day.sales].sort((a, b) => b.amount_cents - a.amount_cents)[0] ?? null;
  const siteCurrency = mostCommon([...(siteWeek?.items ?? []), ...(siteRecent?.items ?? [])].map((o) => o.currency));
  const currency = ownToday?.currency ?? mainCurrency(own) ?? (areas.orders ? (app.catalogSettings?.currency ?? null) : null) ?? siteCurrency;
  // 275.9 A website order in another currency: converted at the day's rates when the widget shows their source (`rates=1`); else, or without a rate, counted with its amount left out.
  const rates = site && currency && req.query.get("rates") === "1" && (siteWeek?.items ?? []).some((o) => o.currency !== currency) ? await currentRates(store) : null;
  const inShop = (o: SiteOrder) => shopCents(o, currency, rates);
  const foreign = (o: SiteOrder) => o.currency !== currency && inShop(o) !== null;
  const otherCurrencies = (siteWeek?.items ?? []).some((o) => inShop(o) === null);
  const convertedToday = siteToday.some(foreign);
  const convertedWeek = (siteWeek?.items ?? []).some(foreign);

  const siteTodayCents = siteToday.reduce((sum, o) => sum + (inShop(o) ?? 0), 0);
  const ownTodayCents = currency ? (day.sales.find((s) => s.currency === currency)?.amount_cents ?? 0) : 0;
  const soldToday = (currency && day.sales.some((s) => s.currency === currency)) || siteToday.some((o) => inShop(o) !== null);
  const sales = currency && soldToday ? approx(money(ownTodayCents + siteTodayCents, currency), convertedToday) : null;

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
        converted: rates && (convertedToday || convertedWeek) ? { sales: convertedToday, week: convertedWeek, attribution: RATES_ATTRIBUTION.text, rates_date: rates.date } : null,
        recent: await recentOrders(ctx, app, areas, siteRecent?.items ?? [], recentMax),
        week: weekJson(day.date, zone, currency, own, siteWeek?.items ?? [], inShop, convertedWeek),
      },
      updated_at: deps.now.toISOString(),
    },
  };
}

/** 275.9 A website order's amount in cents of the shop's currency: converted at `rates` when given; null when left out (no currency, or no rate). */
function shopCents(order: SiteOrder, currency: string | null, rates: Rates | null): number | null {
  if (!currency) return null;
  if (order.currency === currency) return siteCents(order);
  const rate = rates ? rateBetween(rates, order.currency, currency) : null;
  return rate === null ? null : convertCents(siteCents(order), rate, currency);
}

/** 275.9 Converted money as the platform shows it: "≈ ₺400". */
function approx(m: Money, converted: boolean): Money {
  return converted ? { ...m, formatted: `≈ ${m.formatted}` } : m;
}

type Areas = ReturnType<typeof appScope>["areas"];
/** 275.8 Where a row of `recent` comes from: the screen it opens in the app. */
type RecentSource = "app" | "website" | "food" | "market" | "delivery" | "ride";
interface RecentRow {
  id: number;
  source: RecentSource;
  number: string;
  customer: string | null;
  total: Money;
  status: string;
  status_label: string;
  waiting: boolean;
  created_at: string;
}

/**
 * 275 `recent`: the latest orders of the app's Orders tab and its website's,
 * 275.8 with the Studio's (food, a marketplace's, shipments, rides) for those
 * who see them, newest first.
 */
async function recentOrders(ctx: OwnerContext, app: App, areas: Areas, siteOrders: SiteOrder[], max: number): Promise<RecentRow[]> {
  const { store } = ctx.deps;
  const newest = { order: "newest" as const, offset: 0, limit: max };
  const [own, food, market, shipments, rides] = await Promise.all([
    areas.orders ? store.listCatalogOrders({ appId: app.id, statuses: LISTED, awaitingManual: true, offset: 0, limit: max }) : null,
    areas.foodOrders ? store.listFoodOrders({ appId: app.id, statuses: [...FOOD_LISTED], ...newest }) : null,
    areas.market ? store.listMarketOrders({ appId: app.id, statuses: [...MARKET_LISTED], ...newest }) : null,
    // A food company's courier jobs are left out below (their food orders are there).
    areas.shipments ? store.listShipments({ appId: app.id, statuses: [...SHIPMENT_LISTED], ...newest, limit: max * 3 }) : null,
    areas.rides ? store.listRides({ appId: app.id, ...newest }) : null,
  ]);
  const rows: RecentRow[] = [
    ...(own?.items ?? []).map((o) => ownRow(ctx, o)),
    ...siteOrders.map((o) => siteRow(ctx, o)),
    ...(food?.items ?? []).map((o) => foodRow(ctx, o)),
    ...(market?.items ?? []).map((o) => marketRow(ctx, o)),
    ...(shipments?.items ?? []).filter((s) => !s.foodOrderId).map((s) => shipmentRow(ctx, s)),
    ...(rides?.items ?? []).map((r) => rideRow(ctx, r)),
  ];
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id).slice(0, max);
}

/** The currency most of these are in (ties: alphabetical), or null with none. */
function mostCommon(currencies: string[]): string | null {
  const counts = new Map<string, number>();
  for (const c of currencies) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0]?.[0] ?? null;
}

const nameOf = (name: string | null | undefined) => (name?.trim() ? firstName(name) : null);

function ownRow(ctx: OwnerContext, order: CatalogOrder): RecentRow {
  return {
    id: order.id,
    source: "app",
    number: orderNumber(order),
    customer: nameOf(order.customer?.name),
    total: money(order.totalCents, order.currency) as Money,
    status: order.status,
    status_label: ctx.k(ORDER_STATUS_LABELS[order.status]),
    waiting: order.status === "processing",
    created_at: order.createdAt.toISOString(),
  };
}

function siteRow(ctx: OwnerContext, order: SiteOrder): RecentRow {
  const group = order.group ?? "processing";
  return {
    id: order.id,
    source: "website",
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

/** 275.8 A food order: as the Studio's Food orders list it (waiting while placed, as Today counts it). */
function foodRow(ctx: OwnerContext, order: FoodOrder): RecentRow {
  return {
    id: order.id,
    source: "food",
    number: foodOrderReference(order),
    customer: nameOf(order.customerName),
    total: money(order.totalCents, order.currency) as Money,
    status: order.status,
    status_label: ctx.t(FOOD_STATUS_KEY(order.status)),
    waiting: order.status === "placed",
    created_at: order.createdAt.toISOString(),
  };
}

/** 275.8 A marketplace's order (Today's Waiting has none of them: its places answer them). */
function marketRow(ctx: OwnerContext, order: MarketOrder): RecentRow {
  return {
    id: order.id,
    source: "market",
    number: marketOrderReference(order),
    customer: nameOf(order.customerName),
    total: minorMoney(order.money.total, order.currency) as Money,
    status: order.status,
    status_label: ctx.t(MARKET_STATUS_KEY(order.status)),
    waiting: false,
    created_at: order.createdAt.toISOString(),
  };
}

/** 275.8 A shipment (a delivery company's): its sender, waiting for a courier while pending. */
function shipmentRow(ctx: OwnerContext, s: Shipment): RecentRow {
  return {
    id: s.id,
    source: "delivery",
    number: shipmentReference(s),
    customer: nameOf(s.senderName),
    total: money(s.priceCents, s.currency) as Money,
    status: s.status,
    status_label: ctx.t(SHIPMENT_STATUS_KEY(s.status)),
    waiting: s.status === "pending",
    created_at: s.createdAt.toISOString(),
  };
}

/** 275.8 A ride: its fare (the quote until it's done), waiting while it looks for a driver. */
function rideRow(ctx: OwnerContext, ride: Ride): RecentRow {
  return {
    id: ride.id,
    source: "ride",
    number: rideReference(ride),
    customer: nameOf(ride.riderName),
    total: money(ride.finalCents ?? ride.quotedCents, ride.currency) as Money,
    status: ride.status,
    status_label: ctx.t(RIDE_STATUS_KEY(ride.status)),
    waiting: ride.status === "searching",
    created_at: ride.createdAt.toISOString(),
  };
}

/** 275 `week`: each of the last 7 days' sales in the shop's currency (oldest first, today last), and their total (275.9 "≈" when it has converted money). */
function weekJson(
  date: string,
  zone: string,
  currency: string | null,
  own: { at: Date; cents: number; currency: string }[],
  site: SiteOrder[],
  inShop: (o: SiteOrder) => number | null,
  converted: boolean,
) {
  const days = Array.from({ length: WIDGET_DAYS }, (_, i) => ({ date: addDays(date, i - (WIDGET_DAYS - 1)), amount_cents: 0 }));
  const add = (at: Date, cents: number) => {
    const row = days.find((d) => d.date === dayOf(at, zone));
    if (row) row.amount_cents += cents;
  };
  if (currency) {
    for (const e of own) if (e.currency === currency) add(e.at, e.cents);
    for (const o of site) {
      const cents = inShop(o);
      if (cents !== null) add(o.placedAt, cents);
    }
  }
  const total = days.reduce((sum, d) => sum + d.amount_cents, 0);
  return { currency, total: currency ? approx(money(total, currency) as Money, converted) : null, days };
}
