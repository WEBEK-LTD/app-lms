import type { DataStore } from "../data/store";
import type { App, CatalogOrder, CatalogOrderLine, CatalogProduct, CatalogVendorPart, CatalogVendorPartStatus, Restaurant, RestaurantInput, VendorRole } from "../data/types";
import { EMPTY_MENU } from "../food/menu";
import { parsePrice } from "./money";

/**
 * 289 Boutiques: vendors selling inside a store (Yallapp's own catalog), so
 * a clothes app can be a marketplace. A boutique is a `restaurants` row of
 * kind "boutique" (its staff, the vendors' web panel sign-in, the owner's
 * commission, paused and active come with it); its products are the
 * store's `catalog_products` with its `vendorId`. An order with boutique
 * lines is still ONE order and ONE payment, to the app owner's account;
 * each boutique's part of it (`CatalogOrder.vendorParts`) keeps its lines'
 * subtotal, the owner's commission and where the boutique is with it.
 * Yallapp takes nothing; settling with the boutiques is outside the app.
 */

export const BOUTIQUE_LIMITS = { boutiques: 200, staff: 20, maxCommissionBp: 5000 } as const;

export const PART_STATUSES: readonly CatalogVendorPartStatus[] = ["new", "preparing", "shipped", "delivered", "cancelled"];

/** The order statuses a boutique sees and counts: paid ones. */
const PAID: CatalogOrder["status"][] = ["processing", "completed", "cancelled", "refunded"];

export function isBoutique(v: Pick<Restaurant, "kind"> | null | undefined): boolean {
  return v?.kind === "boutique";
}

/** Shown to customers and taking orders: on (active) and not paused. */
export function boutiqueOpen(v: Pick<Restaurant, "active" | "paused">): boolean {
  return v.active && v.paused !== true;
}

/** The app's boutiques, in the owner's order. */
export async function listBoutiques(store: DataStore, appId: string): Promise<Restaurant[]> {
  return (await store.listRestaurants(appId)).filter(isBoutique).sort((a, b) => a.position - b.position || a.id - b.id);
}

/** One of the app's boutiques; null for another app's, a missing one or a marketplace's restaurant. */
export async function getBoutique(store: DataStore, appId: string, id: number): Promise<Restaurant | null> {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const v = await store.getRestaurant(appId, id);
  return v && v.appId === appId && isBoutique(v) ? v : null;
}

// Money

/** The owner's commission on a part: round(subtotal × commissionBp / 10000) + commissionFixed, never more than the subtotal. */
export function partCommission(subtotalCents: number, vendor: Pick<Restaurant, "commissionBp" | "commissionFixed">): number {
  const cents = Math.round((subtotalCents * Math.max(0, vendor.commissionBp)) / 10_000) + Math.max(0, vendor.commissionFixed ?? 0);
  return Math.max(0, Math.min(subtotalCents, cents));
}

/** Each boutique's part of an order's lines (289.14 after their offers), in the order its first line comes; null when no line is a boutique's. */
export function vendorPartsOf(lines: readonly CatalogOrderLine[], vendors: ReadonlyMap<number, Pick<Restaurant, "id" | "name" | "commissionBp" | "commissionFixed">>, now: Date): CatalogVendorPart[] | null {
  const subtotals = new Map<number, number>();
  for (const line of lines) {
    if (line.vendorId == null || !vendors.has(line.vendorId)) continue;
    // 289.14 Less what "Buy X, get Y" offers took off its lines: what the customer pays for them.
    subtotals.set(line.vendorId, (subtotals.get(line.vendorId) ?? 0) + line.unitCents * line.quantity - (line.offerCents ?? 0));
  }
  if (subtotals.size === 0) return null;
  return [...subtotals].map(([vendorId, subtotalCents]) => {
    const v = vendors.get(vendorId)!;
    return { vendorId, name: v.name, subtotalCents, commissionCents: partCommission(subtotalCents, v), status: "new", updatedAt: now };
  });
}

// Statuses

/** Where a part is as the boutique sees it: cancelled with its order. */
export function partStatusOf(order: Pick<CatalogOrder, "status">, part: Pick<CatalogVendorPart, "status">): CatalogVendorPartStatus {
  return order.status === "cancelled" || order.status === "refunded" || order.status === "failed" ? "cancelled" : part.status;
}

const NEXT: Record<CatalogVendorPartStatus, CatalogVendorPartStatus[]> = {
  new: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

/** The steps a boutique may take from a status: new → preparing → shipped → delivered, or cancel before it ships. */
export function nextPartStatuses(status: CatalogVendorPartStatus): CatalogVendorPartStatus[] {
  return NEXT[status];
}

export function canMovePart(from: CatalogVendorPartStatus, to: CatalogVendorPartStatus): boolean {
  return NEXT[from].includes(to);
}

export type MovePartResult = { ok: true; order: CatalogOrder } | { ok: false; error: "not_found" | "not_allowed" };

/**
 * A boutique moves its own part of a paid order in progress. The order must
 * be the app's, paid and not cancelled, and have a part of this boutique
 * (a part of another boutique, or none, is "not found", as a missing order).
 */
export async function movePart(store: DataStore, appId: string, orderId: number, vendorId: number, to: CatalogVendorPartStatus, now: Date): Promise<MovePartResult> {
  const order = Number.isSafeInteger(orderId) && orderId > 0 ? await store.getCatalogOrder(appId, orderId) : null;
  const part = order && order.appId === appId && order.paidAt ? order.vendorParts?.find((p) => p.vendorId === vendorId) : undefined;
  if (!order || !part) return { ok: false, error: "not_found" };
  if (order.status !== "processing" && order.status !== "completed") return { ok: false, error: "not_allowed" };
  if (!PART_STATUSES.includes(to) || !canMovePart(part.status, to)) return { ok: false, error: "not_allowed" };
  // 289.6 Cancelling puts its lines back in stock, once; the money stays with the owner to refund by hand from the order.
  if (to === "cancelled") {
    const cancelled = await store.cancelCatalogVendorPart(appId, order.id, vendorId, now);
    return cancelled ? { ok: true, order: cancelled } : { ok: false, error: "not_allowed" };
  }
  const vendorParts = order.vendorParts!.map((p) => (p.vendorId === vendorId ? { ...p, status: to, updatedAt: now } : p));
  await store.updateCatalogOrder(appId, order.id, { vendorParts, updatedAt: now });
  return { ok: true, order: { ...order, vendorParts, updatedAt: now } };
}

// Orders

/**
 * The app's paid orders with boutique lines, newest first: read a page of
 * 500 at a time, down to `since` (orders made before it are left out;
 * null: up to `max` orders read).
 */
export async function boutiqueOrders(store: DataStore, appId: string, input: { vendorId?: number; since?: Date | null; max?: number } = {}): Promise<CatalogOrder[]> {
  const out: CatalogOrder[] = [];
  const max = input.max ?? 5000;
  for (let offset = 0; offset < max; offset += 500) {
    const page = await store.listCatalogOrders({ appId, statuses: PAID, offset, limit: 500 });
    for (const o of page.items) {
      if (!o.paidAt || !o.vendorParts?.length) continue;
      if (input.vendorId !== undefined && !o.vendorParts.some((p) => p.vendorId === input.vendorId)) continue;
      out.push(o);
    }
    const last = page.items[page.items.length - 1];
    if (page.items.length < 500 || (input.since && last && last.createdAt < input.since)) break;
  }
  return out;
}

/** A boutique's view of an order: its own lines only, the customer's first name and city, its part. */
export interface BoutiqueOrderView {
  id: number;
  number: string;
  paidAt: Date;
  orderStatus: CatalogOrder["status"];
  customer: { firstName: string; city: string };
  /** 289.14 `totalCents` after the line's offers, `offerCents` what they took off it (0: none). */
  lines: { productId: number; name: string; quantity: number; unitCents: number; totalCents: number; offerCents: number; imageAssetId: string | null }[];
  part: CatalogVendorPart;
  status: CatalogVendorPartStatus;
  next: CatalogVendorPartStatus[];
  currency: string;
}

export function boutiqueOrderView(order: CatalogOrder, vendorId: number, number: string): BoutiqueOrderView | null {
  const part = order.vendorParts?.find((p) => p.vendorId === vendorId);
  if (!part || !order.paidAt) return null;
  const status = partStatusOf(order, part);
  return {
    id: order.id,
    number,
    paidAt: order.paidAt,
    orderStatus: order.status,
    customer: { firstName: (order.customer?.name ?? "").trim().split(/\s+/)[0] ?? "", city: order.customer?.city ?? "" },
    lines: order.lines
      .filter((l) => l.vendorId === vendorId)
      .map((l) => ({ productId: l.productId, name: l.name, quantity: l.quantity, unitCents: l.unitCents, totalCents: l.unitCents * l.quantity - (l.offerCents ?? 0), offerCents: l.offerCents ?? 0, imageAssetId: l.imageAssetId })),
    part,
    status,
    next: order.status === "processing" || order.status === "completed" ? nextPartStatuses(status) : [],
    currency: order.currency,
  };
}

// Statements

export interface BoutiqueStatement {
  from: Date;
  to: Date;
  orders: number;
  salesCents: number;
  commissionCents: number;
  /** What the owner owes the boutique: its sales less the commission. */
  netCents: number;
  rows: { orderId: number; paidAt: Date; salesCents: number; commissionCents: number; netCents: number }[];
}

/**
 * A boutique's month (or any [from, to)): its parts of the orders paid in
 * it, the order not cancelled nor refunded and the part not cancelled; the
 * commission each part kept when ordered.
 */
export function boutiqueStatement(orders: readonly CatalogOrder[], vendorId: number, from: Date, to: Date): BoutiqueStatement {
  const rows: BoutiqueStatement["rows"] = [];
  for (const o of orders) {
    if (!o.paidAt || o.paidAt < from || o.paidAt >= to) continue;
    if (o.status !== "processing" && o.status !== "completed") continue;
    const part = o.vendorParts?.find((p) => p.vendorId === vendorId);
    if (!part || part.status === "cancelled") continue;
    rows.push({ orderId: o.id, paidAt: o.paidAt, salesCents: part.subtotalCents, commissionCents: part.commissionCents, netCents: part.subtotalCents - part.commissionCents });
  }
  rows.sort((a, b) => a.paidAt.getTime() - b.paidAt.getTime() || a.orderId - b.orderId);
  const sum = (key: "salesCents" | "commissionCents" | "netCents") => rows.reduce((n, r) => n + r[key], 0);
  return { from, to, orders: rows.length, salesCents: sum("salesCents"), commissionCents: sum("commissionCents"), netCents: sum("netCents"), rows };
}

/** A boutique's statement for [from, to), read from the store (orders made from 90 days before `from`: a bank transfer may be paid late). */
export async function loadBoutiqueStatement(store: DataStore, appId: string, vendorId: number, from: Date, to: Date): Promise<BoutiqueStatement> {
  const orders = await boutiqueOrders(store, appId, { vendorId, since: new Date(from.getTime() - 90 * 86_400_000) });
  return boutiqueStatement(orders, vendorId, from, to);
}

/** The last 12 months ("2026-12", newest first), for the statement's month picker. */
export function statementMonths(now: Date, count = 12): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

// The owner's form

export interface BoutiqueFields {
  name: string;
  description: string | null;
  phone: string | null;
  area: string | null;
  commissionBp: number;
  commissionFixed: number | null;
  active: boolean;
  paused: boolean;
  position: number | null;
}

export type BoutiqueParsed = { ok: true; value: BoutiqueFields } | { ok: false; errors: Record<string, string> };

const text = (form: Record<string, unknown>, key: string, max: number) => (typeof form[key] === "string" ? (form[key] as string).trim().slice(0, max) : typeof form[key] === "number" ? String(form[key]) : "");
const flag = (form: Record<string, unknown>, key: string, fallback: boolean) => {
  const v = form[key];
  if (v === undefined) return fallback;
  return v === true || v === "on" || v === "true" || v === "1";
};

/**
 * A boutique's details from the dashboard's form or the Owner API's body:
 * name (required), description, phone, area, the owner's commission (a
 * percentage up to 50, and a fixed amount per order in the store's
 * currency), shown (active), paused and its place in the list. Missing
 * flags keep `current`'s.
 */
export function parseBoutiqueForm(form: Record<string, unknown>, currency: string, current?: Pick<BoutiqueFields, "active" | "paused"> | null): BoutiqueParsed {
  const errors: Record<string, string> = {};
  const name = text(form, "name", 80);
  if (!name) errors.name = "Enter the boutique's name.";
  const percentText = text(form, "commission", 12).replaceAll(",", ".").replaceAll("%", "");
  const percent = Number(percentText || "0");
  const commissionBp = Math.round(percent * 100);
  if (!Number.isFinite(percent) || percent < 0 || commissionBp > BOUTIQUE_LIMITS.maxCommissionBp) errors.commission = "Enter your share from 0 to 50%.";
  const fixedText = text(form, "commissionFixed", 20);
  const commissionFixed = fixedText ? parsePrice(fixedText, currency) : null;
  if (fixedText && commissionFixed === null) errors.commissionFixed = "Enter an amount like 10 or 10.50.";
  const phone = text(form, "phone", 24);
  if (phone && !/^\+?[\d\s()-]{6,24}$/.test(phone)) errors.phone = "Enter a phone number, or leave it empty.";
  const positionText = text(form, "position", 6);
  const position = positionText ? Number(positionText) : null;
  if (position !== null && (!Number.isInteger(position) || position < 0 || position > 10_000)) errors.position = "Enter a whole number from 0.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name,
      description: text(form, "description", 500) || null,
      phone: phone ? phone.replace(/[\s()-]/g, "") : null,
      area: text(form, "area", 80) || null,
      commissionBp: Number.isFinite(commissionBp) ? commissionBp : 0,
      commissionFixed,
      active: flag(form, "active", current?.active ?? true),
      paused: flag(form, "paused", current?.paused ?? false),
      position,
    },
  };
}

/** A new boutique's row: the food-only columns get neutral values (no cuisines, hours, preparation time or menu). */
export function newBoutiqueInput(appId: string, fields: BoutiqueFields, position: number, pictures: { logoAssetId: string | null; coverAssetId: string | null } = { logoAssetId: null, coverAssetId: null }): RestaurantInput {
  return {
    appId,
    kind: "boutique",
    name: fields.name,
    description: fields.description,
    logoAssetId: pictures.logoAssetId,
    coverAssetId: pictures.coverAssetId,
    cuisines: [],
    address: { address: fields.area ?? "", details: null, lat: null, lng: null },
    phone: fields.phone,
    hours: [],
    prepMinutes: 0,
    minOrderCents: 0,
    maxKm: null,
    commissionBp: fields.commissionBp,
    commissionFixed: fields.commissionFixed,
    active: fields.active,
    paused: fields.paused,
    area: fields.area,
    position: fields.position ?? position,
  };
}

/** The new menu a boutique is created with (it has none). */
export const BOUTIQUE_MENU = EMPTY_MENU;

/** The patch an edit saves. */
export function boutiquePatch(fields: BoutiqueFields): Partial<Restaurant> {
  return {
    name: fields.name,
    description: fields.description,
    phone: fields.phone,
    area: fields.area,
    commissionBp: fields.commissionBp,
    commissionFixed: fields.commissionFixed,
    active: fields.active,
    paused: fields.paused,
    ...(fields.position !== null ? { position: fields.position } : {}),
  };
}

// Staff

export const BOUTIQUE_ROLES: readonly VendorRole[] = ["owner", "manager", "orders"];

/** A staff member from the owner: name, email (their panel sign-in) and role (owner, manager or orders). */
export function parseBoutiqueStaff(form: Record<string, unknown>): { ok: true; value: { name: string; email: string; role: VendorRole } } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = text(form, "name", 80);
  const email = text(form, "email", 191).toLowerCase();
  const roleText = text(form, "role", 16) || "manager";
  if (!name) errors.name = "Enter their name.";
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(email)) errors.email = "Enter their email.";
  if (!BOUTIQUE_ROLES.includes(roleText as VendorRole)) errors.role = "Choose their role.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { name, email, role: roleText as VendorRole } };
}

// The hosted API

/** `Vendor` in the hosted API (docs/api/openapi.yaml). */
export function vendorJson(v: Restaurant, productCount: number, assetUrl: (id: string) => string) {
  return {
    id: v.id,
    name: v.name,
    description: v.description,
    logo: v.logoAssetId ? assetUrl(v.logoAssetId) : null,
    cover: v.coverAssetId ? assetUrl(v.coverAssetId) : null,
    area: v.area ?? null,
    rating: v.ratingCount > 0 ? Math.round((v.ratingSum / v.ratingCount) * 10) / 10 : null,
    ratingCount: v.ratingCount,
    productCount,
  };
}

/** A product's `vendor` in the hosted API: its boutique's ID, name and logo; null for the store's own. */
export function productVendorJson(p: Pick<CatalogProduct, "vendorId">, vendors: ReadonlyMap<number, Restaurant>, assetUrl: (id: string) => string) {
  const v = p.vendorId != null ? vendors.get(p.vendorId) : undefined;
  return v ? { id: v.id, name: v.name, logo: v.logoAssetId ? assetUrl(v.logoAssetId) : null } : null;
}

/** Whether a product may be sold now: the store's own, or its boutique's while the boutique is open. */
export function productOnSale(p: Pick<CatalogProduct, "vendorId">, vendors: ReadonlyMap<number, Restaurant>, on: boolean): boolean {
  if (p.vendorId == null) return true;
  const v = vendors.get(p.vendorId);
  return on && v !== undefined && boutiqueOpen(v);
}

/** The app's boutiques by ID (none when the plan doesn't have them). */
export async function boutiqueMap(store: DataStore, app: Pick<App, "id">, on: boolean): Promise<Map<number, Restaurant>> {
  return on ? new Map((await listBoutiques(store, app.id)).map((v) => [v.id, v])) : new Map();
}
