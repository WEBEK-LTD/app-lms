import type { DataStore } from "../data/store";
import type { App, SiteOrder, SiteOrderGroup, SiteOrderInput, SiteOrderLine } from "../data/types";
import { siteApp, type Fail } from "../license/chat";
import { parseSiteInfo } from "../license/service";
import { currencyDecimals, isCurrencyCode } from "../market/currency";

/**
 * 272 POST /api/v1/store/site-orders (docs/api/platform.yaml, sendSiteOrders):
 * the Yallapp plugin sends the site's WooCommerce orders as they are placed
 * and change (from WP-Cron, never during the checkout), and once the orders of
 * the last 30 days (`backfill`). Signed in as every site call is: the license
 * key and the site it is active on (`SiteInfo`). One row per app and
 * WooCommerce order: a delivery again, or an older one, changes nothing.
 *
 * The first time an order is a real one (paid, on hold or being handled), the
 * owner's phones hear of it ("New order", lib/owner/push.ts
 * `pushNewSiteOrder`), once. Orders from the backfill, and orders placed more
 * than 2 days before Yallapp first heard of them, are never pushed.
 */

/** Orders in one delivery. */
export const SITE_ORDERS_MAX = 50;
/** Lines kept per order. */
export const SITE_ORDER_LINES_MAX = 50;
/** An order Yallapp first hears of later than this after it was placed isn't "new". */
export const NEW_SITE_ORDER_MS = 2 * 86_400_000;

/**
 * WooCommerce's statuses in Yallapp Business's tabs. Waiting for its payment,
 * failed and drafts aren't orders yet (as unpaid checkouts aren't, for the
 * app's own); a status of another plugin (shipped, out for delivery…) is one
 * being handled.
 */
const GROUPS: Record<string, SiteOrderGroup | null> = {
  processing: "processing",
  "on-hold": "processing",
  completed: "completed",
  cancelled: "cancelled",
  refunded: "refunded",
  pending: null,
  failed: null,
  "checkout-draft": null,
  draft: null,
  "auto-draft": null,
  trash: null,
};

export function siteOrderGroup(status: string): SiteOrderGroup | null {
  return status in GROUPS ? GROUPS[status]! : "processing";
}

const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/** One line of text, at most `max` characters; null when empty. */
function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  // Tags out until none is left (nested pieces like "<scr<script>ipt>" make a new one), then no angle brackets at all.
  let stripped = value;
  let previous;
  do {
    previous = stripped;
    stripped = stripped.replace(/<[^>]*>/g, "");
  } while (stripped !== previous);
  const clean = stripped
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return clean ? clean.slice(0, max) : null;
}

/** "150.00" (or a number) in the currency's minor units, rounded to them; null when it isn't an amount. */
export function minorOf(value: unknown, currency: string): number | null {
  const raw = typeof value === "number" ? String(value) : typeof value === "string" ? value.trim() : "";
  if (!/^-?\d{1,13}(\.\d{1,8})?$/.test(raw)) return null;
  const minor = Math.round(Number(raw) * 10 ** currencyDecimals(currency));
  return Number.isSafeInteger(minor) ? minor : null;
}

function date(value: unknown): Date | null {
  if (typeof value !== "string" || value.length > 40) return null;
  const at = new Date(value);
  return Number.isNaN(at.getTime()) ? null : at;
}

/** The order's page in WordPress's admin: only on the site's own address (`academy.com/learn` → academy.com). */
function editUrl(value: unknown, siteUrl: string): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const url = new URL(value);
    const host = (h: string) => h.toLowerCase().replace(/^www\./, "");
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return host(url.hostname) === host(siteUrl.split("/")[0]!.split(":")[0]!) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** One order of the delivery, checked; null when it can't be read. */
export function parseSiteOrder(value: unknown, appId: string, siteUrl: string, now: Date): (SiteOrderInput & { backfill: boolean }) | null {
  const o = record(value);
  const wooId = typeof o.id === "number" && Number.isSafeInteger(o.id) && o.id > 0 ? o.id : null;
  const status = typeof o.status === "string" && /^[a-z0-9_-]{1,40}$/.test(o.status.replace(/^wc-/, "")) ? o.status.replace(/^wc-/, "") : null;
  const currency = typeof o.currency === "string" && isCurrencyCode(o.currency) ? o.currency : null;
  const placedAt = date(o.created_at);
  if (!wooId || !status || !currency || !placedAt) return null;
  const total = minorOf(o.total, currency);
  if (total === null) return null;
  const amount = (key: string) => Math.max(0, minorOf(o[key], currency) ?? 0);
  const lines: SiteOrderLine[] = [];
  for (const raw of Array.isArray(o.lines) ? o.lines.slice(0, SITE_ORDER_LINES_MAX) : []) {
    const line = record(raw);
    const name = text(line.name, 200);
    const quantity = typeof line.quantity === "number" && Number.isFinite(line.quantity) ? Math.max(0, Math.round(line.quantity)) : 0;
    if (name && quantity > 0) lines.push({ name, quantity: Math.min(quantity, 1_000_000), totalMinor: minorOf(line.total, currency) ?? 0 });
  }
  const c = record(o.customer);
  const customer = { name: text(c.name, 120), phone: text(c.phone, 40), email: text(c.email, 191) };
  const s = record(o.shipping);
  const shipping = { city: text(s.city, 80), address: text(s.address, 300) };
  return {
    appId,
    wooId,
    number: text(typeof o.number === "number" ? String(o.number) : o.number, 40) ?? String(wooId),
    status,
    statusLabel: text(o.status_label, 80),
    group: siteOrderGroup(status),
    currency,
    totalMinor: total,
    subtotalMinor: amount("subtotal"),
    shippingMinor: amount("shipping_total"),
    discountMinor: amount("discount_total"),
    taxMinor: amount("tax_total"),
    refundedMinor: amount("refunded_total"),
    lines,
    customer: customer.name || customer.phone || customer.email ? customer : null,
    shipping: shipping.city || shipping.address ? shipping : null,
    paymentMethod: text(o.payment_method, 120),
    viaApp: o.via_app === true,
    editUrl: editUrl(o.edit_url, siteUrl),
    placedAt,
    paidAt: date(o.paid_at),
    // A site that doesn't say when it changed: now (the latest delivery wins).
    siteUpdatedAt: date(o.modified_at) ?? now,
    backfill: o.backfill === true,
  };
}

export interface SiteOrdersDeps {
  now: Date;
  /** The owner's "New order" push (pushOwnerSafely around pushNewSiteOrder on the server); never fails. */
  notify?: (app: App, order: SiteOrder) => Promise<void>;
}

export async function receiveSiteOrders(store: DataStore, body: unknown, deps: SiteOrdersDeps): Promise<{ status: 200; body: { saved: number; skipped: number } } | Fail> {
  const site = parseSiteInfo(body);
  if (!site.ok) return { status: 400, body: { code: "invalid_request", message: site.result.body.message } };
  const orders = record(body).orders;
  if (!Array.isArray(orders) || orders.length > SITE_ORDERS_MAX) return { status: 400, body: { code: "invalid_request", message: `orders is a list of at most ${SITE_ORDERS_MAX} orders.` } };
  const found = await siteApp(store, site.value, deps.now);
  if (!found.ok) return found.result;
  const { app } = found;
  let saved = 0;
  let skipped = 0;
  for (const raw of orders) {
    const parsed = parseSiteOrder(raw, app.id, site.value.siteUrl, deps.now);
    if (!parsed) {
      skipped += 1;
      continue;
    }
    const { backfill, ...input } = parsed;
    const result = await store.saveSiteOrder(input, deps.now);
    saved += 1;
    const order = result.order;
    if (order.notifiedAt) continue;
    // 272 Old news never rings: the backfill, and an order Yallapp first hears of days after it was placed.
    const old = backfill || (result.created && deps.now.getTime() - order.placedAt.getTime() > NEW_SITE_ORDER_MS);
    if (old) {
      await store.markSiteOrderNotified(app.id, order.id, deps.now);
      continue;
    }
    if (order.group === null || app.demo) continue;
    // Once, whatever the number of deliveries at the same time.
    if (await store.markSiteOrderNotified(app.id, order.id, deps.now)) await deps.notify?.(app, order).catch(() => undefined);
  }
  return { status: 200, body: { saved, skipped } };
}
