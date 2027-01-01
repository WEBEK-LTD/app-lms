import { perTemplate, TEMPLATE_PRODUCTS, THEME_TEMPLATES, type YallaTemplate } from "./templates";

/**
 * 238 Yalla LMS & theme, sold on their own: the WordPress plugin (Yalla LMS)
 * and the Yalla theme, each a yearly licence, or both as a bundle. An
 * account that buys one gets one standalone `YLMS-` code, bound to one
 * WordPress site on its first activation. Plan holders also get them with
 * their app's `YLMS-` code (the app's licence key by another name) when the
 * plan includes them (Business) or an add-on gives Yalla LMS.
 */

/** What the licence API is asked about (`product` in /licenses/{activate,check,deactivate}); 251 Yalla Exams and 321 Yalla Seasons too. */
export type YallaProduct = "yalla_lms" | "yalla_theme" | "yalla_exams" | "yalla_seasons" | "yalla_editor" | "yalla_store" | YallaTemplate;
export const YALLA_PRODUCTS: readonly YallaProduct[] = ["yalla_lms", "yalla_theme", "yalla_exams", "yalla_seasons", "yalla_editor", "yalla_store", ...TEMPLATE_PRODUCTS];

/** What can be bought: one product, or the bundle (251 its products are the team's choice, DEFAULT_BUNDLE until then). */
export type YallaItem = YallaProduct | "bundle";
export const YALLA_ITEMS: readonly YallaItem[] = [...YALLA_PRODUCTS, "bundle"];

/** 251 What the bundle gives until the team chooses (Admin › Yalla LMS & theme): Yalla LMS and the theme, as in 238. */
export const DEFAULT_BUNDLE: readonly YallaProduct[] = ["yalla_lms", "yalla_theme"];

export function isYallaProduct(value: unknown): value is YallaProduct {
  return (YALLA_PRODUCTS as readonly unknown[]).includes(value);
}

/**
 * 321 Products that come with others: Yalla Seasons with any of them, Yalla
 * Editor with the Yalla theme (which has it inside; the plugin is for its
 * holder's other theme). They are sold alone too, once released, unless the
 * team leaves their price empty. Yalla Store and the templates are here with
 * nothing to come with: they wait for a release the same way.
 */
export const COMES_WITH: Partial<Record<YallaProduct, readonly YallaProduct[]>> = {
  yalla_seasons: ["yalla_lms", "yalla_theme", "yalla_exams", "yalla_editor", "yalla_store", ...THEME_TEMPLATES],
  yalla_editor: ["yalla_theme", "yalla_menswear"],
  // Yalla Menswear is a theme on Yalla Store, which is inside it.
  yalla_store: ["yalla_menswear"],
  ...perTemplate(() => []),
};

/** 321 Whether a product comes with one of these. */
export function comesWith(product: YallaItem, products: readonly YallaProduct[]): boolean {
  return product !== "bundle" && (COMES_WITH[product] ?? []).some((p) => products.includes(p));
}

/**
 * 321 What an account has of a product (`holdings`: bought, or included by
 * its plan): for one that comes with others, the holding that runs longest,
 * its own or one of theirs. Every other product: its own holding.
 */
export function holdingOf<T extends { until: Date } | { activeUntil: Date }>(holdings: Partial<Record<YallaProduct, T>>, product: YallaProduct): T | undefined {
  const others = COMES_WITH[product];
  if (!others) return holdings[product];
  const end = (h: T) => ("until" in h ? h.until : h.activeUntil).getTime();
  return [product, ...others].map((p) => holdings[p]).reduce<T | undefined>((best, h) => (h && (!best || end(h) > end(best)) ? h : best), undefined);
}

export function isYallaItem(value: unknown): value is YallaItem {
  return value === "bundle" || isYallaProduct(value);
}

/** What each item is called on receipts, in emails and in the admin (names, not translated). */
export const YALLA_ITEM_NAMES: Record<YallaItem, string> = {
  yalla_lms: "Yalla LMS",
  yalla_theme: "Yalla theme",
  yalla_exams: "Yalla Exams",
  yalla_seasons: "Yalla Seasons",
  yalla_editor: "Yalla Editor",
  yalla_store: "Yalla Store",
  ...perTemplate((t) => t.name),
  bundle: "Yalla LMS and the Yalla theme",
};

/** 251 An item's name, the bundle named by what it gives ("Yalla LMS and the Yalla theme" for the default one). */
export function yallaItemName(item: YallaItem, bundle: readonly YallaProduct[] = DEFAULT_BUNDLE): string {
  if (item !== "bundle") return YALLA_ITEM_NAMES[item];
  const names = YALLA_PRODUCTS.filter((p) => bundle.includes(p)).map((p) => (p === "yalla_theme" ? "the Yalla theme" : YALLA_ITEM_NAMES[p]));
  if (names.length < 2) return names[0] ?? YALLA_ITEM_NAMES.bundle;
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** The products an item gives (251 the bundle: the team's choice, else DEFAULT_BUNDLE). */
export function productsOfItem(item: YallaItem, bundle: readonly YallaProduct[] = DEFAULT_BUNDLE): YallaProduct[] {
  return item === "bundle" ? YALLA_PRODUCTS.filter((p) => bundle.includes(p)) : [item];
}

/** 251 "revoked": the team took the code back for good (it answers as an unknown code). */
export type YallaCodeStatus = "active" | "suspended" | "revoked";

/** An account's standalone code (one per account): stored hashed and encrypted, like licence keys. */
export interface YallaCode {
  id: string;
  clientId: string;
  /** hashYallaCode(code). */
  codeHash: string;
  /** encrypt(code, encryptionKey, yallaCodeContext(id)). */
  codeEncrypted: string;
  codeLast4: string;
  /**
   * The WordPress site it is bound to (normalized), from its first activation; null: none yet, or released.
   * 251 The sites are kept in `yalla_code_sites` (several per code when the team allows it); this is the
   * first of them, kept in step so an earlier build still reads the code's site.
   */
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

/**
 * 251 One site a code is used on, for one product: a site holds each product
 * activated (or checked) there. The team sets how many sites a product may
 * be on per code (Admin › Yalla LMS & theme, default 1).
 */
export interface YallaCodeSite {
  codeId: string;
  product: YallaProduct;
  /** Normalized, as the licence API keeps sites. */
  siteUrl: string;
  boundAt: Date;
}

/** 251 Binding a site for a product: bound now, already there, or no room (no new site, or no room for the product). */
export type YallaSiteBind = "bound" | "already" | "no_site_room" | "no_product_room";

/** 251 A download from Dashboard › Plugins & themes, kept for the team. */
export interface YallaDownload {
  id: string;
  clientId: string;
  /** Who clicked (the owner or a team member); null when unknown. */
  userId: string | null;
  product: YallaProduct;
  releaseId: string;
  version: string;
  createdAt: Date;
}

/** 251 A one-time grant from the connect page (/connect/yalla-lms, /connect/yalla-exams), exchanged once for the code by POST /licenses/claim. */
export interface YallaGrant {
  id: string;
  /** sha256 of the grant the site was sent back with. */
  tokenHash: string;
  clientId: string;
  product: YallaProduct;
  siteUrl: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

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
  /** 251 The period it pays for (missing: a year, as every 238 payment). */
  billing?: YallaBilling;
  /** 251 The products it gives, as the bundle was when it was bought (missing: productsOfItem with DEFAULT_BUNDLE). */
  products?: YallaProduct[];
}

/** 251 What an item's price pays for: a year (238's, the default), a month, or once for good. */
export type YallaBilling = "year" | "month" | "once";
export const YALLA_BILLINGS: readonly YallaBilling[] = ["year", "month", "once"];

export function isYallaBilling(value: unknown): value is YallaBilling {
  return value === "year" || value === "month" || value === "once";
}

/**
 * 251 What a plan gives its holders on an item (Admin › Yalla LMS & theme ›
 * Plans): it's included (free), a discount (0–40%), or nothing.
 */
export type YallaRule = { kind: "included" } | { kind: "discount"; percent: number } | { kind: "none" };

/** One item's list price (Admin › Yalla LMS & theme): dollars, and the pounds charged (null: the dollars at the team's rate). */
export interface YallaItemPrice {
  usdCents: number;
  egpCents: number | null;
}

/** The team's prices and each plan's discount; unset: DEFAULT_YALLA_PRICES and no discount. */
export interface YallaProductsSetting {
  /** 251 An item not saved yet (Yalla Exams in a 238 setting) takes its default. */
  prices: Partial<Record<YallaItem, YallaItemPrice>>;
  /**
   * The discount each plan gives its holders on every item (Admin › Plans),
   * 0–40%, clamped on save and on read; a plan without one: 0. Kept here,
   * not on the plan's edit, which each plan form saves whole.
   */
  discounts?: Partial<Record<string, number>>;
  /** 251 Each item's period (missing: a year). */
  billing?: Partial<Record<YallaItem, YallaBilling>>;
  /**
   * 251 What each plan gives on each item. A plan or item without a saved
   * rule follows 238: included when the plan's features include the product
   * (the bundle: all of its products), else the plan's discount.
   */
  rules?: Partial<Record<string, Partial<Record<YallaItem, YallaRule>>>>;
  /** 251 What the bundle gives (missing: DEFAULT_BUNDLE). */
  bundle?: YallaProduct[];
  /** 251 How many sites each product may be on per code (missing: 1). */
  sites?: Partial<Record<YallaProduct, number>>;
}
