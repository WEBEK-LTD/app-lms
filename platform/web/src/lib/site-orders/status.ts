import type { App, SiteOrder, SiteOrderInput } from "../data/types";
import { callSignedSite, type WooAnswer, type WooSiteDeps } from "../selling/woo-paid-orders";
import { compareVersions } from "../semver";
import { parseSiteOrder, siteOrderGroup } from "./receive";

/**
 * 272.8 The owner (or a team member with Orders) moves one of the website's
 * WooCommerce orders to processing, on hold, completed or cancelled from
 * Yallapp Business: Yallapp asks the site's plugin
 * (`POST /wp-json/yallapp/v1/store/site-orders/status`, openapi.yaml
 * setSiteOrderStatus), signed with the license key as the app's own paid
 * orders are (lib/selling/woo-paid-orders.ts), over its own prefix. The
 * plugin moves it through WooCommerce's `update_status()`, as wp-admin does
 * (its hooks and emails), and answers the order as it now is; Yallapp saves
 * that. Nothing is saved when the site doesn't do it. Never refunds.
 */

export const SITE_ORDER_STATUS_PATH = "/wp-json/yallapp/v1/store/site-orders/status";
export const SITE_ORDER_STATUS_PREFIX = "yallapp-site-order-status:";

/** The first plugin that changes a website order's status. */
export const SITE_ORDER_STATUS_PLUGIN_VERSION = "0.4.61";

/** What a website order may be moved to from Yallapp Business (WooCommerce's statuses). */
export const SITE_ORDER_TARGETS = ["processing", "on-hold", "completed", "cancelled"] as const;
export type SiteOrderTarget = (typeof SITE_ORDER_TARGETS)[number];

/** 272.8 Whether a site's plugin version changes a website order's status; an unknown version doesn't. */
export function siteOrderStatusSupported(version: string | null | undefined): boolean {
  return typeof version === "string" && /^\d+\.\d+\.\d+/.test(version) && compareVersions(version, SITE_ORDER_STATUS_PLUGIN_VERSION) >= 0;
}

export function isSiteOrderTarget(value: unknown): value is SiteOrderTarget {
  return typeof value === "string" && (SITE_ORDER_TARGETS as readonly string[]).includes(value);
}

/**
 * The statuses a website order may move to now (`Order.next_statuses`): the
 * four, but not the one it has. A refunded order (its money went back) and
 * what isn't a listed order (waiting for its payment, failed, a draft) never
 * move from here.
 */
export function nextSiteStatuses(order: Pick<SiteOrder, "status" | "group">): SiteOrderTarget[] {
  if (order.group === null || order.group === "refunded" || order.status === "refunded") return [];
  return SITE_ORDER_TARGETS.filter((s) => s !== order.status);
}

/** Why the site didn't change it, for the Owner API's answer. */
export type SiteStatusFailure = { ok: false; reason: "unreachable" | "outdated" | "gone" | "invalid_status" | "failed"; answer: WooAnswer & { ok: false } };

export interface SiteStatusDeps extends WooSiteDeps {
  /** The site's address the license is active on (an order's `edit_url` is kept only there). */
  siteUrl: string;
}

/** Moves the order on the site, then saves what the site answered; the row is left as it was when the site didn't do it. */
export async function changeSiteOrderStatus(
  deps: SiteStatusDeps,
  app: App,
  order: SiteOrder,
  to: SiteOrderTarget,
  by: string,
): Promise<{ ok: true; order: SiteOrder; changed: boolean } | SiteStatusFailure> {
  const answer = await callSignedSite(deps, app, SITE_ORDER_STATUS_PATH, SITE_ORDER_STATUS_PREFIX, { order_id: order.wooId, status: to, by: by.trim().slice(0, 80) });
  if (!answer.ok) {
    const reason =
      answer.code === "unreachable"
        ? "unreachable"
        : answer.code === "plugin_outdated"
          ? "outdated"
          : answer.code === "order_not_found"
            ? "gone"
            : answer.code === "invalid_status"
              ? "invalid_status"
              : "failed";
    return { ok: false, reason, answer };
  }
  // The order as the site has it now; when its record can't be read, the status the site answered (else the one asked for).
  const parsed = parseSiteOrder(answer.body.order, app.id, deps.siteUrl, deps.now);
  const status = typeof answer.body.status === "string" && /^[a-z0-9_-]{1,40}$/.test(answer.body.status) ? answer.body.status : to;
  // Newer than what Yallapp has, whatever the site's clock says, so the change is saved.
  const after = (at: Date) => new Date(Math.max(at.getTime(), order.siteUpdatedAt.getTime() + 1));
  let input: SiteOrderInput;
  if (parsed && parsed.wooId === order.wooId) {
    const { backfill, ...fields } = parsed;
    void backfill;
    input = { ...fields, siteUpdatedAt: after(fields.siteUpdatedAt) };
  } else {
    const { id, createdAt, updatedAt, notifiedAt, ...fields } = order;
    void [id, createdAt, updatedAt, notifiedAt];
    input = { ...fields, status, statusLabel: null, group: siteOrderGroup(status), siteUpdatedAt: after(deps.now) };
  }
  const saved = await deps.store.saveSiteOrder(input, deps.now);
  return { ok: true, order: saved.order, changed: answer.body.changed !== false };
}
