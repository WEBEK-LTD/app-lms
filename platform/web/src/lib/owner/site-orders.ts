import { ORDER_STATUS_LABELS } from "../catalog/settings";
import type { App, SiteOrder, SiteOrderGroup } from "../data/types";
import { allowedAreas, teamCan } from "../team/permissions";
import { notAllowed, notAvailable, notFound, intParam, iso, type OwnerContext, type OwnerResult } from "./http";
import { appScope, minorMoney, ownerAreas } from "./sales";

/**
 * 272 The website's WooCommerce orders in Yallapp Business (lib/site-orders):
 * listed with the app's own orders when the app asks for them
 * (`include=website` on `GET /apps/{app_id}/orders`, which only versions that
 * know them send), each marked `source: website`, read-only: no next statuses,
 * stages, shipping or refunds, and a link to the order in WordPress.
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

/** `Order` (docs/api/owner.yaml) of a website order: the app's own orders' shape, read-only, with `website`. */
export function siteOrderJson(ctx: Pick<OwnerContext, "k">, order: SiteOrder) {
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
    lines: order.lines.map((l) => ({ name: l.name, quantity: l.quantity, unit: money(Math.round(l.totalMinor / Math.max(1, l.quantity))), total: money(l.totalMinor), options: [] })),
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
    next_statuses: [],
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
  return { status: 200, body: siteOrderJson(ctx, order) };
}
