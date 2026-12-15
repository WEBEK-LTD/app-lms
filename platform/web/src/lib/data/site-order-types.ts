/**
 * 272 An order of the app's WordPress site (WooCommerce), as the Yallapp
 * plugin sends it (docs/api/platform.yaml, sendSiteOrders): placed on the
 * website, or in the app through the site's checkout. Read-only in Yallapp:
 * the shop handles it in WordPress (`editUrl`).
 */

/** 272 Where a website order is listed in Yallapp Business's tabs; null: not an order to list (waiting for its payment, failed, a draft). */
export type SiteOrderGroup = "processing" | "completed" | "cancelled" | "refunded";

export interface SiteOrderLine {
  name: string;
  quantity: number;
  /** The line's total, in the currency's minor units. */
  totalMinor: number;
}

export interface SiteOrder {
  id: number;
  appId: string;
  /** WooCommerce's order ID (unique per app). */
  wooId: number;
  number: string;
  /** WooCommerce's status without `wc-` (processing, on-hold, completed, a plugin's own…). */
  status: string;
  /** The status's name on the site, in the site's language. */
  statusLabel: string | null;
  group: SiteOrderGroup | null;
  currency: string;
  /** Amounts in the currency's minor units (lib/market/currency.ts). */
  totalMinor: number;
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  taxMinor: number;
  refundedMinor: number;
  lines: SiteOrderLine[];
  customer: { name: string | null; phone: string | null; email: string | null } | null;
  shipping: { city: string | null; address: string | null } | null;
  /** WooCommerce's payment method title ("Cash on delivery"). */
  paymentMethod: string | null;
  /** Placed in the app (through the site's checkout, or paid in the app). */
  viaApp: boolean;
  /** The order's page in WordPress's admin. */
  editUrl: string | null;
  placedAt: Date;
  paidAt: Date | null;
  /** When the site last changed it: an older delivery never overwrites a newer one. */
  siteUpdatedAt: Date;
  /** When Yallapp first heard of it, and last saved it. */
  createdAt: Date;
  updatedAt: Date;
  /** When the owner's "new order" push went (or was skipped: an order from the backfill or an old one); null: not yet. */
  notifiedAt: Date | null;
}

/** 272 What the plugin's delivery saves. */
export type SiteOrderInput = Omit<SiteOrder, "id" | "createdAt" | "updatedAt" | "notifiedAt">;
