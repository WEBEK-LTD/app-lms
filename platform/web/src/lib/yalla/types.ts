/**
 * 238 Yalla LMS & theme, sold on their own: the WordPress plugin (Yalla LMS)
 * and the Yalla theme, each a yearly licence, or both as a bundle. An
 * account that buys one gets one standalone `YLMS-` code, bound to one
 * WordPress site on its first activation. Plan holders also get them with
 * their app's `YLMS-` code (the app's licence key by another name) when the
 * plan includes them (Business) or an add-on gives Yalla LMS.
 */

/** What the licence API is asked about (`product` in /licenses/{activate,check,deactivate}). */
export type YallaProduct = "yalla_lms" | "yalla_theme";
export const YALLA_PRODUCTS: readonly YallaProduct[] = ["yalla_lms", "yalla_theme"];

/** What can be bought: one product, or both. */
export type YallaItem = YallaProduct | "bundle";
export const YALLA_ITEMS: readonly YallaItem[] = ["yalla_lms", "yalla_theme", "bundle"];

export function isYallaProduct(value: unknown): value is YallaProduct {
  return value === "yalla_lms" || value === "yalla_theme";
}

export function isYallaItem(value: unknown): value is YallaItem {
  return value === "bundle" || isYallaProduct(value);
}

/** What each item is called on receipts, in emails and in the admin (names, not translated). */
export const YALLA_ITEM_NAMES: Record<YallaItem, string> = {
  yalla_lms: "Yalla LMS",
  yalla_theme: "Yalla theme",
  bundle: "Yalla LMS and the Yalla theme",
};

/** The products an item gives. */
export function productsOfItem(item: YallaItem): YallaProduct[] {
  return item === "bundle" ? ["yalla_lms", "yalla_theme"] : [item];
}

export type YallaCodeStatus = "active" | "suspended";

/** An account's standalone code (one per account): stored hashed and encrypted, like licence keys. */
export interface YallaCode {
  id: string;
  clientId: string;
  /** hashYallaCode(code). */
  codeHash: string;
  /** encrypt(code, encryptionKey, yallaCodeContext(id)). */
  codeEncrypted: string;
  codeLast4: string;
  /** The WordPress site it is bound to (normalized), from its first activation; null: none yet, or released. */
  siteUrl: string | null;
  siteBoundAt: Date | null;
  /** When the owner released its site, newest first (the last few): at most RELEASES_PER_WINDOW in RELEASE_WINDOW_DAYS. */
  releases: Date[];
  /** Suspended by the team: every check answers as if it owned nothing. */
  status: YallaCodeStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type YallaCodePatch = Partial<Pick<YallaCode, "siteUrl" | "siteBoundAt" | "releases" | "status" | "updatedAt">>;

export type YallaEntitlementSource = "purchase" | "grant";

/** How long an account has one product: one row per account and product. */
export interface YallaEntitlement {
  id: string;
  clientId: string;
  product: YallaProduct;
  activeUntil: Date;
  /** How the latest year was bought. */
  boughtAs: "single" | "bundle";
  /** "grant": the team gave the latest year. */
  source: YallaEntitlementSource;
  /** False once the owner cancelled: it runs to its end, and isn't offered for renewal reminders. */
  renew: boolean;
  lastPaymentId: string | null;
  /** The team member who granted the latest year. */
  grantedBy: string | null;
  /** The end the owner was last reminded of (once per end). */
  remindedFor: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/** What a Yalla LMS & theme payment buys, kept on the payment (`plan_payments.yalla`) until it is paid. */
export interface PaidYalla {
  item: YallaItem;
  /** The list price in dollars, before the plan discount. */
  listUsdCents: number;
  /** The plan discount applied (0–40). */
  discountPercent: number;
}

/** One item's list price (Admin › Yalla LMS & theme): dollars, and the pounds charged (null: the dollars at the team's rate). */
export interface YallaItemPrice {
  usdCents: number;
  egpCents: number | null;
}

/** The team's prices and each plan's discount; unset: DEFAULT_YALLA_PRICES and no discount. */
export interface YallaProductsSetting {
  prices: Record<YallaItem, YallaItemPrice>;
  /**
   * The discount each plan gives its holders on every item (Admin › Plans),
   * 0–40%, clamped on save and on read; a plan without one: 0. Kept here,
   * not on the plan's edit, which each plan form saves whole.
   */
  discounts?: Partial<Record<string, number>>;
}
