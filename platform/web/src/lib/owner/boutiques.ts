import { BOUTIQUE_LIMITS, BOUTIQUE_MENU, boutiquePatch, getBoutique, listBoutiques, loadBoutiqueStatement, newBoutiqueInput, parseBoutiqueForm } from "../catalog/boutiques";
import { centsToDecimal } from "../catalog/money";
import { catalogSettings } from "../catalog/settings";
import type { App, Restaurant } from "../data/types";
import { appPlan } from "../entitlements";
import { monthBounds } from "../market/panel-pages";
import { boutiquesOn } from "../market/plan";
import { bodyObject, intParam, invalid, notFound, OwnerError, type OwnerContext, type OwnerResult } from "./http";
import { appScope, money } from "./sales";

/**
 * 289 A store's boutiques from Yallapp Business (docs/api/owner.yaml):
 * listed with their products and staff counts, added and edited with the
 * dashboard's rules (Store › Boutiques), and each one's monthly statement.
 * Only stores (connector `catalog`); adding one needs a plan with
 * marketplaces, as in the dashboard.
 */

function assetLink(baseUrl: string, assetId: string | null): string | null {
  return assetId ? `${baseUrl}/api/v1/assets/${assetId}` : null;
}

function boutiqueJson(ctx: OwnerContext, app: App, b: Restaurant, counts: { products: number; staff: number }) {
  const currency = catalogSettings(app).currency;
  return {
    id: b.id,
    name: b.name,
    description: b.description,
    phone: b.phone,
    area: b.area ?? null,
    logo_url: assetLink(ctx.deps.baseUrl, b.logoAssetId),
    cover_url: assetLink(ctx.deps.baseUrl, b.coverAssetId),
    commission_percent: b.commissionBp / 100,
    commission_fixed: b.commissionFixed ? money(b.commissionFixed, currency) : null,
    active: b.active,
    paused: b.paused === true,
    position: b.position,
    products: counts.products,
    staff: counts.staff,
  };
}

/** The store's app, for its boutiques (`products`: a store's catalog). */
function storeScope(ctx: OwnerContext, appId: string | undefined) {
  const scope = appScope(ctx, appId, "products");
  if (scope.app.connector?.kind !== "catalog") throw new OwnerError(404, "not_available", "Your app doesn't have this.");
  return scope;
}

async function countsOf(ctx: OwnerContext, app: App) {
  const [products, staff] = await Promise.all([ctx.deps.store.listCatalogProducts(app.id), ctx.deps.store.listRestaurantStaff(app.id)]);
  return (id: number) => ({ products: products.filter((p) => p.vendorId === id).length, staff: staff.filter((s) => s.restaurantId === id).length });
}

/** The body as the dashboard's form reads it: `commission_percent` and `commission_fixed` (a decimal in the store's currency). */
function formOf(body: Record<string, unknown>, currency: string, current?: Restaurant): Record<string, unknown> {
  const pick = (key: string, fallback: unknown) => (Object.hasOwn(body, key) ? (body[key] ?? "") : fallback);
  return {
    name: pick("name", current?.name ?? ""),
    description: pick("description", current?.description ?? ""),
    phone: pick("phone", current?.phone ?? ""),
    area: pick("area", current?.area ?? ""),
    commission: pick("commission_percent", current ? current.commissionBp / 100 : ""),
    commissionFixed: pick("commission_fixed", current?.commissionFixed ? centsToDecimal(current.commissionFixed, currency) : ""),
    position: pick("position", current ? current.position : ""),
    ...(Object.hasOwn(body, "active") ? { active: body.active === true } : {}),
    ...(Object.hasOwn(body, "paused") ? { paused: body.paused === true } : {}),
  };
}

const FIELDS: Record<string, string> = { commission: "commission_percent", commissionFixed: "commission_fixed" };
const apiErrors = (errors: Record<string, string>) => Object.fromEntries(Object.entries(errors).map(([k, v]) => [FIELDS[k] ?? k, v]));

export async function listOwnerBoutiques(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = storeScope(ctx, params.app_id);
  const [boutiques, counts] = await Promise.all([listBoutiques(ctx.deps.store, app.id), countsOf(ctx, app)]);
  return { status: 200, body: { items: boutiques.map((b) => boutiqueJson(ctx, app, b, counts(b.id))) } };
}

export async function createOwnerBoutique(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app, license } = storeScope(ctx, params.app_id);
  const { store, now } = ctx.deps;
  if (!boutiquesOn(app, await appPlan(store, license, now))) throw new OwnerError(403, "feature_disabled", "Boutiques come with the marketplace plans.");
  const parsed = parseBoutiqueForm(formOf(bodyObject(ctx.req.body), catalogSettings(app).currency), catalogSettings(app).currency);
  if (!parsed.ok) throw invalid(apiErrors(parsed.errors));
  const all = await listBoutiques(store, app.id);
  if (all.length >= BOUTIQUE_LIMITS.boutiques) throw invalid(undefined, "You can have up to 200 boutiques.");
  const position = all.reduce((max, r) => Math.max(max, r.position), 0) + 1;
  const created = await store.createRestaurant(newBoutiqueInput(app.id, parsed.value, position), BOUTIQUE_MENU, now);
  return { status: 201, body: boutiqueJson(ctx, app, created, { products: 0, staff: 0 }) };
}

export async function updateOwnerBoutique(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = storeScope(ctx, params.app_id);
  const { store, now } = ctx.deps;
  const boutique = await getBoutique(store, app.id, intParam(params.vendor_id));
  if (!boutique) throw notFound();
  const parsed = parseBoutiqueForm(formOf(bodyObject(ctx.req.body), catalogSettings(app).currency, boutique), catalogSettings(app).currency, { active: boutique.active, paused: boutique.paused === true });
  if (!parsed.ok) throw invalid(apiErrors(parsed.errors));
  await store.updateRestaurant(app.id, boutique.id, boutiquePatch(parsed.value), now);
  if (!parsed.value.active && boutique.active) for (const s of await store.listRestaurantStaff(app.id, boutique.id)) await store.deleteVendorWebSessionsOfStaff(app.id, s.id);
  const counts = await countsOf(ctx, app);
  return { status: 200, body: boutiqueJson(ctx, app, (await getBoutique(store, app.id, boutique.id))!, counts(boutique.id)) };
}

export async function ownerBoutiqueStatement(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = storeScope(ctx, params.app_id);
  const { store, now } = ctx.deps;
  const boutique = await getBoutique(store, app.id, intParam(params.vendor_id));
  if (!boutique) throw notFound();
  const { from, to, month } = monthBounds(ctx.req.query.get("month"), now);
  const s = await loadBoutiqueStatement(store, app.id, boutique.id, from, to);
  const currency = catalogSettings(app).currency;
  return {
    status: 200,
    body: {
      boutique_id: boutique.id,
      month,
      orders: s.orders,
      sales: money(s.salesCents, currency),
      commission: money(s.commissionCents, currency),
      net: money(s.netCents, currency),
      items: s.rows.map((r) => ({ order_id: r.orderId, paid_at: r.paidAt.toISOString(), sales: money(r.salesCents, currency), commission: money(r.commissionCents, currency), net: money(r.netCents, currency) })),
    },
  };
}
