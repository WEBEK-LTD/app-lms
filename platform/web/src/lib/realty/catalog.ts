import { plain } from "./import";
import { unitSize } from "./pricing";
import { paymentsState } from "./contracts";
import type { RealtyStore } from "./store";
import { REALTY_PURPOSES, type RealtyBuilding, type RealtyContract, type RealtyInstalment, type RealtyModel, type RealtyPlan, type RealtyProject, type RealtyPurpose, type RealtySettings, type RealtyUnit, type RealtyViewing } from "./types";

/**
 * 310 What the customer's app shows (docs/api/openapi.yaml, tag Realty):
 * published projects with every home of their buildings, and the properties
 * sold or rented one by one. A home put on hold, reserved or sold says so
 * without its price or whose it is; the office's notes never leave it.
 */

export interface Shown {
  projects: RealtyProject[];
  /** Of shown projects, and the properties by themselves that aren't gone. */
  units: RealtyUnit[];
  models: Map<number, RealtyModel>;
  projectOf: Map<number, RealtyProject>;
}

export async function shownRealty(store: RealtyStore, appId: string): Promise<Shown> {
  const [all, units, models] = await Promise.all([store.listProjects(appId), store.listUnits({ appId, active: true }), store.listModels(appId)]);
  const projects = all.filter((p) => p.status === "published");
  const projectOf = new Map(projects.map((p) => [p.id, p]));
  return { projects, projectOf, models: new Map(models.map((m) => [m.id, m])), units: units.filter((u) => (u.projectId === null ? u.status !== "sold" : projectOf.has(u.projectId))) };
}

export interface Ctx {
  assetUrl: (id: string) => string;
  settings: RealtySettings;
  saved: ReadonlySet<number>;
}

const status = (u: RealtyUnit) => (u.status === "held" ? "reserved" : u.status);
const priceOf = (u: RealtyUnit) => (u.status === "available" ? u.priceCents : null);
const planJson = (plan: RealtyPlan | null) => (plan ? { down_percent: plan.downPercent, years: plan.years, every_months: plan.every } : null);
const modelOf = (shown: Shown, u: RealtyUnit) => (u.modelId === null ? null : (shown.models.get(u.modelId) ?? null));
const range = (values: (number | null)[]) => {
  const list = values.filter((v): v is number => v !== null);
  return list.length ? { min: Math.min(...list), max: Math.max(...list) } : null;
};

export function projectSummaryJson(p: RealtyProject, shown: Shown, ctx: Ctx) {
  const units = shown.units.filter((u) => u.projectId === p.id);
  const free = units.filter((u) => u.status === "available");
  const sizes = units.map((u) => unitSize(u, modelOf(shown, u)));
  const cover = p.photos[0] ?? p.picture;
  return {
    id: p.id,
    name: p.name,
    city: p.city,
    cover: cover ? ctx.assetUrl(cover) : null,
    handover: p.handover,
    plan: planJson(p.plan),
    price_from_cents: range(free.map((u) => u.priceCents))?.min ?? null,
    area: range(sizes.map((s) => s.area)),
    bedrooms: range(sizes.map((s) => s.bedrooms)),
    units_total: units.length,
    units_available: free.length,
  };
}

const roomsJson = (rooms: { name: string; picture: string }[] | undefined, ctx: Ctx) => (rooms ?? []).map((r) => ({ name: r.name, picture: ctx.assetUrl(r.picture) }));

export function projectJson(p: RealtyProject, buildings: RealtyBuilding[], shown: Shown, ctx: Ctx) {
  const units = shown.units.filter((u) => u.projectId === p.id);
  const picture = p.view === "picture" && p.picture && p.bands ? { url: ctx.assetUrl(p.picture), top: p.bands.top, bottom: p.bands.bottom, left: p.bands.left, right: p.bands.right } : null;
  return {
    ...projectSummaryJson(p, shown, ctx),
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    description: p.description,
    features: p.features,
    photos: p.photos.map(ctx.assetUrl),
    video: p.video,
    picture,
    buildings: buildings.map((b) => ({ id: b.id, name: b.name, floors: b.floors })),
    models: [...shown.models.values()].filter((m) => m.projectId === p.id).map((m) => ({ id: m.id, name: m.name, area: m.area, bedrooms: m.bedrooms, bathrooms: m.bathrooms, description: m.description, photos: m.photos.map(ctx.assetUrl), floor_plan: m.floorPlan ? ctx.assetUrl(m.floorPlan) : null, rooms: roomsJson(m.rooms, ctx) })),
    units: units.map((u) => ({ id: u.id, code: u.code, building_id: u.buildingId, model_id: u.modelId, floor: u.floor, status: status(u), price_cents: priceOf(u), purpose: u.purpose, ...unitSize(u, modelOf(shown, u)) })),
  };
}

export function unitSummaryJson(u: RealtyUnit, shown: Shown, ctx: Ctx) {
  const project = u.projectId === null ? null : shown.projectOf.get(u.projectId)!;
  const model = modelOf(shown, u);
  const photo = u.photos[0] ?? model?.photos[0] ?? project?.photos[0] ?? null;
  return {
    id: u.id,
    code: u.code,
    title: u.title,
    type: u.type,
    purpose: u.purpose,
    status: status(u),
    price_cents: priceOf(u),
    ...unitSize(u, model),
    floor: u.floor,
    city: u.city ?? project?.city ?? null,
    cover: photo ? ctx.assetUrl(photo) : null,
    project: project ? { id: project.id, name: project.name } : null,
    has_tour: (u.rooms?.length || model?.rooms?.length || 0) > 0,
    saved: ctx.saved.has(u.id),
  };
}

export function unitJson(u: RealtyUnit, shown: Shown, ctx: Ctx) {
  const project = u.projectId === null ? null : shown.projectOf.get(u.projectId)!;
  const model = modelOf(shown, u);
  const own = <T,>(mine: T[] | undefined, theirs: T[] | undefined) => (mine?.length ? mine : (theirs ?? []));
  const photos = own(u.photos, model?.photos);
  return {
    ...unitSummaryJson(u, shown, ctx),
    model: model?.name ?? null,
    description: u.description ?? model?.description ?? null,
    features: own(u.features, project?.features),
    photos: (photos.length ? photos : (project?.photos ?? [])).map(ctx.assetUrl),
    floor_plan: model?.floorPlan ? ctx.assetUrl(model.floorPlan) : null,
    rooms: roomsJson(own(u.rooms, model?.rooms), ctx),
    video: u.video ?? project?.video ?? null,
    address: u.address ?? project?.address ?? null,
    lat: u.lat ?? project?.lat ?? null,
    lng: u.lng ?? project?.lng ?? null,
    handover: project?.handover ?? null,
    plan: u.purpose === "rent" ? null : planJson(project?.plan ?? null),
  };
}

export interface Search {
  q: string | null;
  purpose: RealtyPurpose | null;
  type: string | null;
  city: string | null;
  projectId: number | null;
  minCents: number | null;
  maxCents: number | null;
  bedrooms: number | null;
  areaMin: number | null;
  sort: "new" | "price_low" | "price_high" | "area";
}

export function parseSearch(query: URLSearchParams): Search | null {
  const text = (name: string) => query.get(name)?.trim().slice(0, 80) || null;
  const number = (name: string) => {
    const v = query.get(name);
    return v && /^\d{1,14}$/.test(v) ? Number(v) : null;
  };
  const purpose = text("purpose");
  const sort = text("sort") ?? "new";
  if (purpose && !(REALTY_PURPOSES as readonly string[]).includes(purpose)) return null;
  if (!["new", "price_low", "price_high", "area"].includes(sort)) return null;
  return { q: text("q"), purpose: purpose as RealtyPurpose | null, type: text("type"), city: text("city"), projectId: number("project_id"), minCents: number("min_cents"), maxCents: number("max_cents"), bedrooms: number("bedrooms"), areaMin: number("area_min"), sort: sort as Search["sort"] };
}

/** Every word asked is somewhere in the home's name, number, kind, project or place. */
export function searchUnits(shown: Shown, s: Search): RealtyUnit[] {
  const words = s.q ? plain(s.q).split(" ").filter(Boolean) : [];
  const size = new Map(shown.units.map((u) => [u.id, unitSize(u, modelOf(shown, u))]));
  const found = shown.units.filter((u) => {
    if (u.status !== "available") return false;
    const project = u.projectId === null ? null : shown.projectOf.get(u.projectId)!;
    const { area, bedrooms } = size.get(u.id)!;
    if (s.purpose && u.purpose !== s.purpose) return false;
    if (s.projectId !== null && u.projectId !== s.projectId) return false;
    if (s.type && plain(u.type ?? "") !== plain(s.type)) return false;
    if (s.city && plain(u.city ?? project?.city ?? "") !== plain(s.city)) return false;
    if ((s.minCents !== null || s.maxCents !== null) && u.priceCents === null) return false;
    if (s.minCents !== null && u.priceCents! < s.minCents) return false;
    if (s.maxCents !== null && u.priceCents! > s.maxCents) return false;
    if (s.bedrooms !== null && (bedrooms ?? 0) < s.bedrooms) return false;
    if (s.areaMin !== null && (area ?? 0) < s.areaMin) return false;
    if (words.length === 0) return true;
    const text = plain([u.code, u.title, u.type, u.city, u.address, project?.name, project?.city, project?.address].filter(Boolean).join(" "));
    return words.every((w) => text.includes(w));
  });
  const price = (u: RealtyUnit, none: number) => u.priceCents ?? none;
  const by: Record<Search["sort"], (a: RealtyUnit, b: RealtyUnit) => number> = {
    // What stands by itself first: a tower's hundred homes would hide it.
    new: (a, b) => Number(a.projectId !== null) - Number(b.projectId !== null) || b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    price_low: (a, b) => price(a, Infinity) - price(b, Infinity) || a.id - b.id,
    price_high: (a, b) => price(b, -1) - price(a, -1) || a.id - b.id,
    area: (a, b) => (size.get(b.id)!.area ?? 0) - (size.get(a.id)!.area ?? 0) || a.id - b.id,
  };
  return found.sort(by[s.sort]);
}

/** What the search offers: only what there is. */
export function filtersJson(shown: Shown) {
  const free = shown.units.filter((u) => u.status === "available");
  const words = (list: (string | null | undefined)[]) => {
    const seen = new Map<string, { name: string; count: number }>();
    for (const name of list) {
      if (!name) continue;
      const row = seen.get(plain(name)) ?? { name, count: 0 };
      row.count += 1;
      seen.set(plain(name), row);
    }
    return [...seen.values()].sort((a, b) => b.count - a.count).map((r) => r.name);
  };
  const price = range(free.map((u) => u.priceCents));
  return {
    purposes: REALTY_PURPOSES.filter((p) => free.some((u) => u.purpose === p)),
    types: words(free.map((u) => u.type)),
    cities: words(free.map((u) => u.city ?? (u.projectId === null ? null : shown.projectOf.get(u.projectId)?.city))),
    price: price ? { min_cents: price.min, max_cents: price.max } : null,
    bedrooms: range(free.map((u) => unitSize(u, modelOf(shown, u)).bedrooms))?.max ?? null,
  };
}

export const viewingJson = (v: RealtyViewing, now: Date) => ({ id: v.id, unit_id: v.unitId, project_id: v.projectId, what: v.what, at: v.at.toISOString(), status: v.status, note: v.note, can_cancel: (v.status === "requested" || v.status === "confirmed") && v.at > now });

/** A client's contract with its payments, as they read it. */
export function contractJson(c: RealtyContract, payments: RealtyInstalment[], today: string) {
  const state = paymentsState(payments, today);
  return {
    id: c.id,
    number: c.number,
    status: c.status,
    unit_id: c.unitId,
    unit: c.unit,
    project: c.project,
    place: c.place,
    area: c.area,
    client_name: c.clientName,
    price_cents: c.priceCents,
    terms: c.terms,
    signed_at: c.signedAt?.toISOString() ?? null,
    signed_name: c.signed?.name ?? null,
    paid_cents: state.paidCents,
    left_cents: state.leftCents,
    late: state.late,
    next: state.next ? { due_on: state.next.dueOn, amount_cents: state.next.amountCents } : null,
    payments: payments.map((p) => ({ seq: p.seq, due_on: p.dueOn, amount_cents: p.amountCents, paid: p.paidAt !== null, late: p.paidAt === null && p.dueOn < today })),
  };
}

export function configJson(s: RealtySettings) {
  return { currency: s.currency, area_unit: s.areaUnit, name: s.name, address: s.address, city: s.city, phone: s.phone, whatsapp: s.whatsapp, email: s.email, time_zone: s.timeZone, viewings: s.viewings.on ? { minutes: s.viewings.minutes, days_ahead: s.viewings.daysAhead } : null };
}
