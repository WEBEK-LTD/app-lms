import type { DashKey } from "@/i18n/dashboard";
import { utcToLocal } from "../bookings/time";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import { startingTerms } from "../realty/contract-flow";
import { removeLead } from "../realty/leads";
import { buildUnits, deleteProject, deleteUnit, dropContract, editContract, newContract, payCommission, payInstalment, saveLead, saveModels, savePhoto, saveProject, saveUnit, sendToClient, setProjectStatus, signOnPaper, type Done, type Office } from "../realty/office";
import { priceField } from "../realty/pricing";
import { EMPTY_PROJECT } from "../realty/settings";
import { REALTY_PROJECT_STATUSES, type RealtyContract, type RealtyLead, type RealtyProject, type RealtyUnit } from "../realty/types";
import { teamCan } from "../team/permissions";
import { bodyObject, intParam, invalid, notAllowed, notFound, rateLimited, type OwnerContext, type OwnerResult } from "./http";
import { clientOf, detail, workOf, wrong, refuse, type Work } from "./realty";
import { contractDetail } from "./realty-office";
import { mine } from "./realty-desk";
import { idFrom } from "./studio";

/**
 * 310.9 The office changed from the phone: its projects (their details,
 * models and units), its properties, its clients, and its contracts with the
 * money received. Every change is the dashboard's own (lib/realty/office.ts),
 * by the same rules and with the same words. A form is read with the values
 * the dashboard's shows, and only what is sent back is changed: what the
 * phone has no field for (a picture's storeys, 360° rooms) stays as it is.
 */

const officeOf = (ctx: OwnerContext, w: Work): Office => ({ store: w.realty, now: w.now, by: w.me, app: w.app, data: ctx.deps.store, settings: w.settings });

/** What wasn't done, said as the dashboard says it. */
function must<T>(w: Work, done: Done<T>): asserts done is { ok: true } & T {
  if (done.ok) return;
  if (done.errors) throw wrong(w, done.errors);
  throw done.reason === "gone" ? notFound() : refuse(w, done.reason);
}

/** Projects and units are Catalog & content's, as in the dashboard. */
async function keeper(ctx: OwnerContext, params: Record<string, string>): Promise<Work> {
  const w = await workOf(ctx, params);
  if (!teamCan(ctx.access, "catalog", w.app.id)) throw notAllowed();
  return w;
}

const text = (value: number | null | undefined) => value?.toString() ?? "";
const photoUrl = (ctx: OwnerContext, id: string) => `${ctx.deps.baseUrl}/api/v1/assets/${id}`;
const photos = (ctx: OwnerContext, ids: readonly string[]) => ids.map((id) => ({ id, url: photoUrl(ctx, id) }));
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);

export async function addPhoto(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const limit = await hitRateLimit(ctx.deps.store, RATE_LIMITS.realtyPhotos, ctx.user.id, w.now);
  if (!limit.allowed) throw rateLimited(limit.retryAfter);
  const { content } = bodyObject(ctx.req.body);
  const made = await savePhoto(ctx.deps.store, w.app.clientId, typeof content === "string" ? Buffer.from(content, "base64") : Buffer.alloc(0), w.now);
  must(w, made);
  return { status: 201, body: { id: made.id, url: photoUrl(ctx, made.id) } };
}

// Projects

/** The project's form, as its wizard reads it back (`projectSchema`). */
function projectForm(w: Work, p: RealtyProject | null) {
  const d = p ?? EMPTY_PROJECT;
  return {
    name: p?.name ?? "",
    city: d.city ?? "",
    address: d.address ?? "",
    lat: text(d.lat),
    lng: text(d.lng),
    handover: d.handover ?? "",
    description: d.description ?? "",
    features: d.features,
    photos: d.photos,
    video: d.video ?? "",
    view: d.view,
    picture: d.picture,
    bands: d.bands,
    plan: d.plan && { downPercent: text(d.plan.downPercent), years: text(d.plan.years), every: d.plan.every },
    price: d.price && { perMetreCents: priceField(d.price.perMetreCents, w.settings.currency), floorPercent: text(d.price.floorPercent) },
  };
}

async function projectOf(w: Work, params: Record<string, string>): Promise<RealtyProject> {
  const project = await w.realty.getProject(w.app.id, intParam(params.project_id));
  if (!project) throw notFound();
  return project;
}

async function projectBody(ctx: OwnerContext, w: Work, id: number) {
  const { realty, app } = w;
  const [p, models, buildings, units] = await Promise.all([realty.getProject(app.id, id), realty.listModels(app.id, id), realty.listBuildings(app.id, id), realty.listUnits({ appId: app.id, projectId: id })]);
  if (!p) throw notFound();
  const form = projectForm(w, p);
  // What is on a storey: read from the first building's lowest one, as the dashboard's wizard does.
  const floors = units.flatMap((u) => (u.floor === null ? [] : [u.floor]));
  const lowest = floors.length ? Math.min(...floors) : 1;
  const row = units.filter((u) => u.buildingId === buildings[0]?.id && u.floor === lowest);
  return {
    id: p.id,
    status: p.status,
    status_label: w.text.t(`realty.project_${p.status}` as DashKey),
    currency: w.settings.currency,
    area_unit: w.settings.areaUnit,
    name: form.name,
    city: form.city,
    address: form.address,
    handover: form.handover,
    description: form.description,
    features: form.features,
    photos: photos(ctx, form.photos),
    plan: form.plan && { down_percent: form.plan.downPercent, years: form.plan.years, every: form.plan.every },
    price: form.price && { per_metre: form.price.perMetreCents, floor_percent: form.price.floorPercent },
    models: models.map((m) => ({ id: m.id, name: m.name, area: text(m.area), bedrooms: text(m.bedrooms), bathrooms: text(m.bathrooms), description: m.description ?? "", photos: photos(ctx, m.photos) })),
    buildings: buildings.map((b) => ({ name: b.name, floors: b.floors })),
    first_floor: lowest === 0 ? 0 : 1,
    slots: row.map((u) => { const at = models.findIndex((m) => m.id === u.modelId); return at < 0 ? null : at; }),
    units: units.length,
    // Units a client has: they can't be made again while there are any.
    taken: units.filter((u) => u.status === "reserved" || u.status === "sold").length,
  };
}

/** What was sent, over what the project has. */
function projectInput(w: Work, p: RealtyProject | null, body: Record<string, unknown>) {
  const form: Record<string, unknown> = projectForm(w, p);
  for (const key of ["name", "city", "address", "handover", "description"]) if (body[key] !== undefined) form[key] = body[key] ?? "";
  if (body.features !== undefined) form.features = strings(body.features);
  if (body.photos !== undefined) form.photos = strings(body.photos);
  if (body.plan !== undefined) {
    const plan = body.plan === null ? null : bodyObject(body.plan);
    form.plan = plan && { downPercent: plan.down_percent ?? "", years: plan.years ?? "", every: plan.every };
  }
  if (body.price !== undefined) {
    const price = body.price === null ? null : bodyObject(body.price);
    form.price = price && { perMetreCents: String(price.per_metre ?? ""), floorPercent: price.floor_percent ?? "0" };
  }
  return form;
}

export async function getProject(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  return { status: 200, body: await projectBody(ctx, w, (await projectOf(w, params)).id) };
}

export async function addProject(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const made = await saveProject(officeOf(ctx, w), null, projectInput(w, null, bodyObject(ctx.req.body)));
  must(w, made);
  return { status: 201, body: await projectBody(ctx, w, made.id) };
}

export async function editProject(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const p = await projectOf(w, params);
  must(w, await saveProject(officeOf(ctx, w), p.id, projectInput(w, p, bodyObject(ctx.req.body))));
  return { status: 200, body: await projectBody(ctx, w, p.id) };
}

export async function removeProject(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  must(w, await deleteProject(officeOf(ctx, w), (await projectOf(w, params)).id));
  return { status: 204 };
}

export async function showProject(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const p = await projectOf(w, params);
  const status = REALTY_PROJECT_STATUSES.find((s) => s === bodyObject(ctx.req.body).status);
  if (!status) throw invalid({ status: "The request isn't valid." });
  must(w, await setProjectStatus(officeOf(ctx, w), p.id, status));
  return { status: 200, body: await projectBody(ctx, w, p.id) };
}

/** Every model of the project, in order; one left out is deleted. Its floor plan and 360° rooms stay. */
export async function editModels(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const p = await projectOf(w, params);
  const { models } = bodyObject(ctx.req.body);
  if (!Array.isArray(models)) throw invalid({ models: "The request isn't valid." });
  const had = new Map((await w.realty.listModels(w.app.id, p.id)).map((m) => [m.id, m]));
  const input = models.map((raw) => {
    const m = bodyObject(raw);
    const old = had.get(idFrom(m.id) ?? 0);
    return { id: old?.id ?? null, name: m.name ?? "", area: m.area ?? "", bedrooms: m.bedrooms ?? "", bathrooms: m.bathrooms ?? "", description: m.description ?? old?.description ?? "", photos: m.photos === undefined ? (old?.photos ?? []) : strings(m.photos), floorPlan: old?.floorPlan ?? null, rooms: old?.rooms ?? [] };
  });
  must(w, await saveModels(officeOf(ctx, w), p.id, input));
  return { status: 200, body: await projectBody(ctx, w, p.id) };
}

/** Makes the project's units, in place of the ones it has (409 while a client has one). */
export async function makeUnits(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const p = await projectOf(w, params);
  const body = bodyObject(ctx.req.body);
  must(w, await buildUnits(officeOf(ctx, w), p.id, { buildings: body.buildings, slots: body.slots, firstFloor: body.first_floor, purpose: body.purpose ?? "sale" }));
  return { status: 200, body: await projectBody(ctx, w, p.id) };
}

// Units and properties

function unitForm(w: Work, u: RealtyUnit | null) {
  return {
    code: u?.code ?? "",
    title: u?.title ?? "",
    type: u?.type ?? "",
    purpose: u?.purpose ?? "sale",
    price: priceField(u?.priceCents, w.settings.currency),
    area: text(u?.area),
    bedrooms: text(u?.bedrooms),
    bathrooms: text(u?.bathrooms),
    floor: text(u?.floor),
    city: u?.city ?? "",
    address: u?.address ?? "",
    lat: text(u?.lat),
    lng: text(u?.lng),
    description: u?.description ?? "",
    features: u?.features ?? [],
    photos: u?.photos ?? [],
    rooms: u?.rooms ?? [],
    video: u?.video ?? "",
    note: u?.note ?? "",
    active: u?.active ?? true,
    held: u?.status === "held",
  };
}

const UNIT_TEXTS = ["code", "title", "type", "purpose", "price", "area", "bedrooms", "bathrooms", "floor", "city", "address", "description", "note"] as const;

function unitBody(ctx: OwnerContext, w: Work, u: RealtyUnit) {
  const form = unitForm(w, u);
  return {
    id: u.id,
    project_id: u.projectId,
    status: u.status,
    currency: w.settings.currency,
    area_unit: w.settings.areaUnit,
    ...Object.fromEntries(UNIT_TEXTS.map((k) => [k, form[k]])),
    features: form.features,
    photos: photos(ctx, form.photos),
    active: form.active,
    held: form.held,
  };
}

function unitInput(w: Work, u: RealtyUnit | null, body: Record<string, unknown>) {
  const form: Record<string, unknown> = unitForm(w, u);
  for (const key of UNIT_TEXTS) if (body[key] !== undefined) form[key] = body[key] ?? "";
  // A price is read as text, however it was sent.
  form.price = String(form.price);
  if (body.features !== undefined) form.features = strings(body.features);
  if (body.photos !== undefined) form.photos = strings(body.photos);
  for (const key of ["active", "held"]) if (typeof body[key] === "boolean") form[key] = body[key];
  return form;
}

async function unitOf(w: Work, params: Record<string, string>): Promise<RealtyUnit> {
  const unit = await w.realty.getUnit(w.app.id, intParam(params.unit_id));
  if (!unit) throw notFound();
  return unit;
}

export async function getUnit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  return { status: 200, body: unitBody(ctx, w, await unitOf(w, params)) };
}

export async function addUnit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const body = bodyObject(ctx.req.body);
  const projectId = body.project_id == null ? null : (idFrom(body.project_id) ?? 0);
  const made = await saveUnit(officeOf(ctx, w), { id: null, projectId }, unitInput(w, null, body));
  must(w, made);
  return { status: 201, body: unitBody(ctx, w, (await w.realty.getUnit(w.app.id, made.id))!) };
}

export async function editUnit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  const u = await unitOf(w, params);
  must(w, await saveUnit(officeOf(ctx, w), { id: u.id, projectId: u.projectId }, unitInput(w, u, bodyObject(ctx.req.body))));
  return { status: 200, body: unitBody(ctx, w, (await w.realty.getUnit(w.app.id, u.id))!) };
}

export async function removeUnit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await keeper(ctx, params);
  must(w, await deleteUnit(officeOf(ctx, w), (await unitOf(w, params)).id));
  return { status: 204 };
}

// Clients

function wishForm(w: Work, l: RealtyLead) {
  const price = (cents: number | null) => priceField(cents, w.settings.currency);
  return { purpose: l.wish.purpose ?? "", budgetMin: price(l.wish.budgetMinCents), budgetMax: price(l.wish.budgetMaxCents), bedrooms: text(l.wish.bedrooms), areaMin: text(l.wish.areaMin), city: l.wish.city ?? "", projectIds: l.wish.projectIds, note: l.wish.note ?? "" };
}

export async function clientForm(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const l = await clientOf(w, params);
  const wish = wishForm(w, l);
  return {
    status: 200,
    body: {
      name: l.name,
      phone: l.phone ?? "",
      email: l.email ?? "",
      source: l.source,
      currency: w.settings.currency,
      area_unit: w.settings.areaUnit,
      wish: { purpose: wish.purpose, budget_min: wish.budgetMin, budget_max: wish.budgetMax, bedrooms: wish.bedrooms, area_min: wish.areaMin, city: wish.city, note: wish.note },
      can_delete: w.all,
    },
  };
}

export async function editClient(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const l = await clientOf(w, params);
  const body = bodyObject(ctx.req.body);
  const sent = body.wish === undefined ? {} : bodyObject(body.wish);
  const wish: Record<string, unknown> = wishForm(w, l);
  for (const [key, name] of [["purpose", "purpose"], ["budgetMin", "budget_min"], ["budgetMax", "budget_max"], ["bedrooms", "bedrooms"], ["areaMin", "area_min"], ["city", "city"], ["note", "note"]] as const) if (sent[name] !== undefined) wish[key] = sent[name] === null ? "" : String(sent[name]);
  const person = { name: body.name ?? l.name, phone: body.phone === undefined ? (l.phone ?? "") : (body.phone ?? ""), email: body.email === undefined ? (l.email ?? "") : (body.email ?? ""), source: body.source ?? l.source };
  must(w, await saveLead(officeOf(ctx, w), l.id, person, wish));
  return detail(ctx, w, l.id);
}

/** With their history. Only for whoever sees every client. */
export async function deleteClient(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const l = await clientOf(w, params);
  if (!w.all) throw notAllowed();
  await removeLead(officeOf(ctx, w), w.app.id, l.id);
  return { status: 204 };
}

// Contracts

function termsForm(w: Work, c: Pick<RealtyContract, "priceCents" | "downCents" | "years" | "every" | "startsOn" | "commissionPercent" | "terms">) {
  const price = (cents: number) => priceField(cents, w.settings.currency);
  return { currency: w.settings.currency, price: price(c.priceCents), down: price(c.downCents), years: text(c.years), every: c.every, starts_on: c.startsOn, commission_percent: text(c.commissionPercent), terms: c.terms ?? "" };
}

function termsInput(w: Work, body: Record<string, unknown>, base: ReturnType<typeof termsForm>) {
  const v = (key: keyof typeof base) => (body[key] === undefined ? base[key] : (body[key] ?? ""));
  return { price: String(v("price")), down: String(v("down")), years: v("years"), every: v("every"), startsOn: v("starts_on"), commissionPercent: v("commission_percent"), terms: v("terms") };
}

/** What a new contract of the client's unit starts with. */
async function starting(w: Work, l: RealtyLead) {
  const unit = l.unitId === null ? null : await w.realty.getUnit(w.app.id, l.unitId);
  if (!unit) throw refuse(w, "contractUnit");
  const project = unit.projectId === null ? null : await w.realty.getProject(w.app.id, unit.projectId);
  return { unit, form: termsForm(w, startingTerms(unit, project, w.settings, utcToLocal(w.now, w.settings.timeZone).date)) };
}

export async function contractStart(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  return { status: 200, body: (await starting(w, await clientOf(w, params))).form };
}

export async function writeContract(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const l = await clientOf(w, params);
  const { unit, form } = await starting(w, l);
  const made = await newContract(officeOf(ctx, w), l, unit.id, termsInput(w, bodyObject(ctx.req.body), form));
  must(w, made);
  return { status: 201, body: await contractDetail(w, made.id) };
}

async function contractOf(w: Work, params: Record<string, string>): Promise<RealtyContract> {
  const c = await w.realty.getContract(w.app.id, intParam(params.contract_id));
  if (!c || !mine(w, c)) throw notFound();
  return c;
}

export async function contractForm(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  return { status: 200, body: termsForm(w, await contractOf(w, params)) };
}

/** Not signed yet; one that was sent is a draft again, to be sent again. */
export async function rewriteContract(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const c = await contractOf(w, params);
  must(w, await editContract(officeOf(ctx, w), c, termsInput(w, bodyObject(ctx.req.body), termsForm(w, c))));
  return { status: 200, body: await contractDetail(w, c.id) };
}

/** `do`: send, sign (on paper), cancel, commission_paid or commission_unpaid. */
export async function stepContract(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const c = await contractOf(w, params);
  const body = bodyObject(ctx.req.body);
  const office = officeOf(ctx, w);
  switch (body.do) {
    case "send": {
      const l = c.leadId === null ? null : await w.realty.getLead(w.app.id, c.leadId);
      if (!l || !mine(w, l)) throw notFound();
      must(w, await sendToClient(office, c, l));
      break;
    }
    case "sign":
      must(w, await signOnPaper(office, c, typeof body.name === "string" ? body.name : ""));
      break;
    case "cancel":
      // One already signed is taken back by the office alone.
      if (c.status === "signed" && !w.all) throw notAllowed();
      must(w, await dropContract(office, c));
      break;
    case "commission_paid":
    case "commission_unpaid":
      if (!w.all) throw notAllowed();
      must(w, await payCommission(office, c, body.do === "commission_paid"));
      break;
    default:
      throw invalid({ do: "The request isn't valid." });
  }
  return { status: 200, body: await contractDetail(w, c.id) };
}

/** A payment received, or not after all: the office's alone. */
export async function markPayment(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const c = await contractOf(w, params);
  if (!w.all) throw notAllowed();
  const { paid } = bodyObject(ctx.req.body);
  if (typeof paid !== "boolean") throw invalid({ paid: "The request isn't valid." });
  const done = await payInstalment(officeOf(ctx, w), c, intParam(params.payment_id), paid);
  // Marked so already, from another phone: as it is now.
  if (!done.ok && !(await w.realty.listInstalments({ appId: w.app.id, contractId: c.id })).some((p) => p.id === Number(params.payment_id) && (p.paidAt !== null) === paid)) must(w, done);
  return { status: 200, body: await contractDetail(w, c.id) };
}

