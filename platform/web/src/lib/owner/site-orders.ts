import { ORDER_STATUS_LABELS } from "../catalog/settings";
import type { SiteDetailKind, SiteLineProduct } from "../data/site-order-types";
import type { App, SiteOrder, SiteOrderGroup } from "../data/types";
import { pinnedFetch } from "../net/safe-fetch";
import { changeSiteOrderStatus, isSiteOrderTarget, nextSiteStatuses } from "../site-orders/status";
import { recordSiteOrderStatus } from "../team/activity";
import { allowedAreas, teamCan } from "../team/permissions";
import { bodyObject, invalid, notAllowed, notAvailable, notFound, intParam, iso, OwnerError, type OwnerContext, type OwnerResult } from "./http";
import { printOrder } from "./order-print";
import { appScope, minorMoney, ownerAreas } from "./sales";
import { sitePictureReader } from "./site-pictures";

/**
 * 272 The website's WooCommerce orders in Yallapp Business (lib/site-orders):
 * listed with the app's own orders when the app asks for them
 * (`include=website` on `GET /apps/{app_id}/orders`, which only versions that
 * know them send), each marked `source: website`: no stages, shipping or
 * refunds, and a link to the order in WordPress. 272.8 Their `next_statuses`
 * (processing, on-hold, completed, cancelled) when the site's plugin changes
 * them (`POST /apps/{app_id}/site-orders/{order_id}/status`). 306 Their lines'
 * products in full, when the site's plugin sends them (0.4.63 or later).
 */

/** The groups of the statuses a list asks for (the app's own: `pending` is with `processing`, as the In progress tab lists them). */
export function siteGroupsOf(wanted: string[]): SiteOrderGroup[] {
  const all: SiteOrderGroup[] = ["processing", "completed", "cancelled", "refunded"];
  if (!wanted.length) return all;
  return all.filter((g) => wanted.includes(g) || (g === "processing" && wanted.includes("pending")));
}

/** What the person may list on this app: its own orders (the Orders area) and its website's (272), each with the orders permission. */
export function orderSources(ctx: OwnerContext, appId: string | undefined, website: boolean): { app: App; own: boolean; site: boolean } {
  if (!website) {
    const { app } = appScope(ctx, appId, "orders");
    return { app, own: true, site: false };
  }
  const { app } = appScope(ctx, appId);
  const has = ownerAreas(ctx, app);
  const site = sellsOnSite(ctx, app);
  if (!has.orders && !site) throw notAvailable();
  if (!teamCan(ctx.access, "orders", app.id)) throw notAllowed();
  return { app, own: allowedAreas(has, ctx.access, app.id).orders, site };
}

/** 272 Whether the app lists its website's WooCommerce orders (a WordPress app whose site runs WooCommerce). */
export function sellsOnSite(ctx: Pick<OwnerContext, "siteShops">, app: Pick<App, "id">): boolean {
  return ctx.siteShops?.includes(app.id) ?? false;
}

/** 272.8 Whether the app's website orders change status from Yallapp Business: its site's plugin does it (0.4.61 or later). */
export function changesSiteOrders(ctx: Pick<OwnerContext, "siteShops" | "siteStatusShops">, app: Pick<App, "id">): boolean {
  return sellsOnSite(ctx, app) && (ctx.siteStatusShops?.includes(app.id) ?? false);
}

/** 306 The details Yallapp names itself, as it does the app's own products' (line-product.ts); any other keeps the shop's name for it. */
const DETAIL_LABELS = { category: "owner.productCategory", brand: "owner.productBrand", weight: "owner.productWeight", size: "owner.productSize" } as const satisfies Record<SiteDetailKind, string>;

/** 306 `OrderLine.product` of a website line. */
function siteProductJson(ctx: Pick<OwnerContext, "t">, product: SiteLineProduct) {
  return {
    id: product.id,
    url: product.url,
    sku: product.sku,
    images: product.imageUrl ? [product.imageUrl] : [],
    description: product.description,
    details: [
      ...(product.sku ? [{ label: ctx.t("owner.productSku"), value: product.sku }] : []),
      ...product.details.map((d) => ({ label: d.kind ? ctx.t(DETAIL_LABELS[d.kind]) : d.label, value: d.value })),
    ],
    info: [],
  };
}

/** `Order` (docs/api/owner.yaml) of a website order: the app's own orders' shape, with `website`; 272.8 its next statuses when its site changes them; 306 `full`: its own page, each product with all the site says of it. */
export function siteOrderJson(ctx: Pick<OwnerContext, "k" | "t" | "siteShops" | "siteStatusShops">, order: SiteOrder, full = false) {
  const money = (minor: number) => minorMoney(minor, order.currency);
  const group = order.group ?? "processing";
  const c = order.customer;
  const s = order.shipping;
  const name = c?.name ?? c?.email ?? c?.phone ?? null;
  return {
    id: order.id,
    source: "website" as const,
    number: order.number,
    status: group,
    status_label: order.statusLabel ?? ctx.k(ORDER_STATUS_LABELS[group]),
    kitchen: null,
    total: money(order.totalMinor),
    refunded: order.refundedMinor ? money(order.refundedMinor) : null,
    lines: order.lines.map((l) => ({
      name: l.name,
      quantity: l.quantity,
      unit: money(Math.round(l.totalMinor / Math.max(1, l.quantity))),
      total: money(l.totalMinor),
      options: l.choices ?? [],
      // 306 An order from an older plugin says nothing of its products.
      ...(l.product !== undefined ? { image_url: l.product?.imageUrl ?? null, ...(full ? { product: l.product && siteProductJson(ctx, l.product) } : {}) } : {}),
    })),
    customer: c || s ? { name: name ?? "", phone: c?.phone ?? null, email: c?.email ?? null, city: s?.city ?? null, address: s?.address ?? null } : null,
    deliver_to: s ? { person: "customer" as const, name, phone: c?.phone ?? null, address: s.address, city: s.city, country: null, lat: null, lng: null, notes: null } : null,
    amounts: {
      subtotal: money(order.subtotalMinor),
      discount: order.discountMinor ? { code: null, amount: money(order.discountMinor) } : null,
      points: null,
      shipping: order.shippingMinor ? money(order.shippingMinor) : null,
      tax: order.taxMinor ? { label: ctx.k("Tax"), included: false, amount: money(order.taxMinor) } : null,
      total: money(order.totalMinor),
    },
    created_at: order.placedAt.toISOString(),
    paid_at: iso(order.paidAt),
    delivery: null,
    shippable: false,
    shipment: null,
    next_statuses: changesSiteOrders(ctx, { id: order.appId }) ? nextSiteStatuses(order) : [],
    stage: null,
    stage_history: [],
    next_stages: [],
    refund_due: null,
    cancel_refund: null,
    pay_outside: null,
    website: {
      status: order.status,
      payment_method: order.paymentMethod,
      via_app: order.viaApp,
      edit_url: order.editUrl,
    },
  };
}

/** `GET /apps/{app_id}/site-orders/{order_id}`: one website order. */
export async function getSiteOrder(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app, site } = orderSources(ctx, params.app_id, true);
  const order = site ? await ctx.deps.store.getSiteOrder(app.id, intParam(params.order_id)) : null;
  // Waiting for its payment, failed or a draft: not an order in the lists, nor here.
  if (!order || order.group === null) throw notFound();
  return { status: 200, body: siteOrderJson(ctx, order, true) };
}

/** 306 A website order on paper: the same sheet as the app's own orders. */
export async function printSiteOrder(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app, site } = orderSources(ctx, params.app_id, true);
  const order = site ? await ctx.deps.store.getSiteOrder(app.id, intParam(params.order_id)) : null;
  if (!order || order.group === null) throw notFound();
  const { site: reach } = ctx.deps;
  return printOrder(ctx, app, siteOrderJson(ctx, order, true), order.lines.map((l) => l.product?.imageUrl ?? null), sitePictureReader(pinnedFetch(reach?.fetcher, reach?.resolve)));
}

/** 272.8 Why the website didn't change it, in the person's words (`known`, i18n/dashboard/owner.ts). */
const SITE_UNREACHABLE = "Your website couldn't be reached. Try again, or change the order in WordPress.";
const SITE_OUTDATED = "Update the Yallapp plugin on your website to change its orders from here.";
const SITE_ORDER_GONE = "This order isn't on your website any more.";
const SITE_FAILED = "Your website couldn't change the order. Try again, or change it in WordPress.";

/**
 * 272.8 `POST /apps/{app_id}/site-orders/{order_id}/status`: one of the
 * website order's `next_statuses`, changed on the site by its plugin (as in
 * wp-admin: WooCommerce's emails go to the customer as they would there),
 * then saved here and kept on the Team page. When the site doesn't do it,
 * nothing changes here and the answer says why.
 */
export async function changeSiteOrder(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app, site } = orderSources(ctx, params.app_id, true);
  const order = site ? await ctx.deps.store.getSiteOrder(app.id, intParam(params.order_id)) : null;
  if (!order || order.group === null) throw notFound();
  const to = bodyObject(ctx.req.body).status;
  if (!isSiteOrderTarget(to)) throw invalid({ status: "The request isn't valid." });
  if (!changesSiteOrders(ctx, app)) throw new OwnerError(409, "plugin_outdated", SITE_OUTDATED);
  if (!nextSiteStatuses(order).includes(to)) throw new OwnerError(409, "invalid_status", "This order can't move to that status.");
  const license = ctx.licenses.find((l) => l.appId === app.id);
  const activation = license ? await ctx.deps.store.getActivation(license.id) : null;
  if (!activation) throw new OwnerError(502, "site_unreachable", SITE_UNREACHABLE);
  const { deps } = ctx;
  const done = await changeSiteOrderStatus(
    { store: deps.store, key: deps.encryptionKey, now: deps.now, site: deps.site, siteUrl: activation.siteUrl },
    app,
    order,
    to,
    ctx.user.name?.trim() || ctx.user.email,
  );
  if (!done.ok) {
    console.warn("[site-orders] the website didn't change the order's status", app.id, order.id, done.answer.code);
    if (done.reason === "outdated") throw new OwnerError(409, "plugin_outdated", SITE_OUTDATED);
    if (done.reason === "gone") throw new OwnerError(404, "order_not_found", SITE_ORDER_GONE);
    if (done.reason === "invalid_status") throw new OwnerError(409, "invalid_status", "This order can't move to that status.");
    throw new OwnerError(502, done.reason === "unreachable" ? "site_unreachable" : "site_error", done.reason === "unreachable" ? SITE_UNREACHABLE : SITE_FAILED);
  }
  // 60 Who moved it, on the dashboard's Team page.
  if (done.changed) await recordSiteOrderStatus(deps.store, { clientId: ctx.client.id, appId: app.id, actor: ctx.user, orderId: order.id, number: order.number, to }, deps.now);
  return { status: 200, body: siteOrderJson(ctx, done.order, true) };
}
