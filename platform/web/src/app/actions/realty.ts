"use server";

import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { getBlobStore } from "@/lib/blobs";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import { callingCodeOf, countryOfCurrency } from "@/lib/hosted/country-code";
import { imageType } from "@/lib/images";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { maySee, realtyAction, realtyPeople, settingsOf, type RealtyDesk } from "@/lib/realty/access";
import { errorsOf, layoutSchema, leadSchema, modelSchema, projectSchema, settingsSchema, unitSchema, wishSchema, type RealtyErrors } from "@/lib/realty/forms";
import { mergeRows, readLeadRows, readPhone, readUnitRows, type ImportError, type ImportFailure } from "@/lib/realty/import";
import { addLead, assignLead, chooseUnit, logContact, moveLead, removeLead, type Contact, type Deps, type LeadResult } from "@/lib/realty/leads";
import { readSheet } from "@/lib/realty/sheet";
import { getRealtyStore } from "@/lib/realty/store/server";
import { REALTY_CALL_RESULTS, REALTY_LIMITS, REALTY_PROJECT_STATUSES, REALTY_STAGES, type RealtyLead, type RealtyModel, type RealtyProjectStatus, type RealtySettings, type RealtyStage } from "@/lib/realty/types";
import { EMPTY_UNIT, planUnits } from "@/lib/realty/units";
import { z } from "zod";

/**
 * 310 The real estate company's pages: Clients, Projects, Properties and
 * Office settings. Every action checks the person's permission, and that the
 * client is theirs when they see only their own (lib/realty/access.ts).
 */

/** `reason`: one of the words of `realty.why_…` (i18n/dashboard/realty.ts). */
export type RealtyReply<T = object> = ({ ok: true } & T) | { ok: false; reason: string; errors?: RealtyErrors };

const PICTURE_MAX_BYTES = 5 * 1024 * 1024;
const FILE_MAX_BYTES = 5 * 1024 * 1024;

function refresh() {
  for (const path of ["/dashboard/realty", "/studio/project/realty"]) revalidatePath(path, "layout");
}
const no = (reason: string, errors?: RealtyErrors) => ({ ok: false as const, reason, ...(errors ? { errors } : {}) });
const isId = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
const codeOf = (settings: RealtySettings) => (callingCodeOf(countryOfCurrency(settings.currency)) ?? "").replace("+", "");

/** Whether every picture named is this account's own. */
async function ownPictures(desk: RealtyDesk, ids: (string | null)[]): Promise<boolean> {
  const store = await getStore();
  const found = await Promise.all([...new Set(ids.filter((id): id is string => !!id))].map((id) => store.getAsset(id)));
  return found.every((asset) => asset?.clientId === desk.context.client.id);
}

/** One picture (the browser makes a large one smaller first). */
export async function uploadRealtyPhotoAction(formData: FormData): Promise<RealtyReply<{ id: string }>> {
  const { context } = await realtyAction("catalog");
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0) return no("photo");
  if (file.size > PICTURE_MAX_BYTES) return no("photoBig");
  const data = Buffer.from(await file.arrayBuffer());
  const type = imageType(data);
  if (!type) return no("photo");
  const id = newId();
  const blobKey = `assets/${context.client.id}/${id}.${type.extension}`;
  await getBlobStore().put(blobKey, data, type.contentType);
  await (await getStore()).createAsset({ id, clientId: context.client.id, kind: "product_image", blobKey, contentType: type.contentType, size: data.length, createdAt: new Date() });
  return { ok: true, id };
}

// Projects

export async function saveRealtyProjectAction(id: number | null, input: unknown): Promise<RealtyReply<{ id: number }>> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const settings = await settingsOf(desk.app);
  const parsed = projectSchema(settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (!(await ownPictures(desk, [...parsed.data.photos, parsed.data.picture]))) return no("photo");
  const now = new Date();
  if (id !== null) {
    if (!isId(id) || !(await store.getProject(desk.app.id, id))) return no("gone");
    await store.updateProject(desk.app.id, id, { ...parsed.data, sample: false }, now);
    refresh();
    return { ok: true, id };
  }
  const all = await store.listProjects(desk.app.id);
  if (all.length >= REALTY_LIMITS.projects) return no("many");
  const made = await store.createProject({ ...parsed.data, appId: desk.app.id, status: "draft", sample: false, position: all.reduce((n, p) => Math.max(n, p.position), 0) + 1 }, now);
  await recordStaffChange(desk.context, `Added the project "${made.name}"`);
  refresh();
  return { ok: true, id: made.id };
}

/** The wizard's models, as one list: what isn't in it any more is deleted. */
export async function saveRealtyModelsAction(projectId: number, input: unknown): Promise<RealtyReply<{ models: RealtyModel[] }>> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const app = desk.app.id;
  if (!isId(projectId) || !(await store.getProject(app, projectId))) return no("gone");
  const parsed = z.array(modelSchema).max(REALTY_LIMITS.models, "long").safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (!(await ownPictures(desk, parsed.data.flatMap((m) => [...m.photos, m.floorPlan, ...m.rooms.map((r) => r.picture)])))) return no("photo");
  const had = new Map((await store.listModels(app, projectId)).map((m) => [m.id, m]));
  for (const [position, { id, ...model }] of parsed.data.entries()) {
    if (id !== null && had.has(id)) {
      await store.updateModel(app, id, { ...model, position });
      had.delete(id);
    } else await store.createModel({ ...model, appId: app, projectId, position });
  }
  for (const id of had.keys()) await store.deleteModel(app, id);
  refresh();
  return { ok: true, models: await store.listModels(app, projectId) };
}

/** Makes the project's units from its buildings, what is on a storey and its prices, in place of the ones it has. */
export async function buildRealtyUnitsAction(projectId: number, input: unknown): Promise<RealtyReply<{ count: number }>> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const app = desk.app.id;
  const project = isId(projectId) ? await store.getProject(app, projectId) : null;
  if (!project) return no("gone");
  const parsed = layoutSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const models = await store.listModels(app, projectId);
  const { buildings, slots, firstFloor, purpose } = parsed.data;
  const plan = planUnits({ buildings, slots: slots.map((at) => (at === null ? null : (models[at] ?? null))), firstFloor, purpose, perMetreCents: project.price?.perMetreCents ?? 0, floorPercent: project.price?.floorPercent ?? 0 });
  if (!plan) return no("many");
  const made = await store.replaceUnits(app, projectId, plan.buildings, plan.units, new Date());
  if (!made.ok) return no("unitsTaken");
  await recordStaffChange(desk.context, `Made ${made.count} units of "${project.name}"`);
  refresh();
  return { ok: true, count: made.count };
}

export async function setRealtyProjectStatusAction(id: number, status: RealtyProjectStatus): Promise<RealtyReply> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const project = isId(id) ? await store.getProject(desk.app.id, id) : null;
  if (!project || !REALTY_PROJECT_STATUSES.includes(status)) return no("gone");
  await store.updateProject(desk.app.id, id, { status }, new Date());
  await recordStaffChange(desk.context, `Set the project "${project.name}" to ${status}`);
  refresh();
  return { ok: true };
}

export async function deleteRealtyProjectAction(id: number): Promise<RealtyReply> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const project = isId(id) ? await store.getProject(desk.app.id, id) : null;
  if (!project) return no("gone");
  if ((await store.countUnits(desk.app.id)).some((c) => c.projectId === id && c.status === "reserved")) return no("unitsReserved");
  await store.deleteProject(desk.app.id, id);
  await recordStaffChange(desk.context, `Deleted the project "${project.name}"`);
  refresh();
  return { ok: true };
}

// Units and properties

export async function saveRealtyUnitAction(where: { id: number | null; projectId: number | null }, input: unknown): Promise<RealtyReply<{ id: number }>> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const app = desk.app.id;
  const settings = await settingsOf(desk.app);
  const parsed = unitSchema(settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const { price, held, ...unit } = parsed.data;
  if (!(await ownPictures(desk, [...unit.photos, ...unit.rooms.map((r) => r.picture)]))) return no("photo");
  const now = new Date();
  const row = { ...EMPTY_UNIT, ...unit, priceCents: price };
  if (where.id !== null) {
    const old = isId(where.id) ? await store.getUnit(app, where.id) : null;
    if (!old) return no("gone");
    if (!(await store.updateUnit(app, old.id, { ...row, sample: false }, now))) return no("check", { code: "taken" });
    if (old.status === "available" || old.status === "held") await store.moveUnit(app, old.id, { statuses: ["available", "held"], leadId: null }, { status: held ? "held" : "available", leadId: null }, now);
    refresh();
    return { ok: true, id: old.id };
  }
  const { projectId } = where;
  if (projectId !== null && (!isId(projectId) || !(await store.getProject(app, projectId)))) return no("gone");
  const siblings = await store.listUnits({ appId: app, projectId });
  if (siblings.length >= (projectId === null ? REALTY_LIMITS.properties : REALTY_LIMITS.units)) return no("many");
  const made = await store.createUnit({ ...row, appId: app, projectId, buildingId: null, modelId: null, status: held ? "held" : "available", leadId: null, sample: false, position: siblings.length }, now);
  if (!made) return no("check", { code: "taken" });
  refresh();
  return { ok: true, id: made.id };
}

export async function deleteRealtyUnitAction(id: number): Promise<RealtyReply> {
  const desk = await realtyAction("catalog");
  if (!isId(id) || !(await (await getRealtyStore()).deleteUnit(desk.app.id, id))) return no("unitTaken");
  refresh();
  return { ok: true };
}

export interface ImportReport {
  created: number;
  updated: number;
  errors: ImportError[];
}

async function rowsOf(formData: FormData): Promise<string[][] | null> {
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0 || file.size > FILE_MAX_BYTES) return null;
  return readSheet(new Uint8Array(await file.arrayBuffer()), REALTY_LIMITS.units + 50);
}
const WHY: Record<ImportFailure, string> = { headings: "fileHeadings", empty: "fileEmpty", many: "fileMany" };

/** A project's units, or (without one) the properties outside projects, from the office's own file. `save` false only reads it. */
export async function importRealtyUnitsAction(projectId: number, save: boolean, formData: FormData): Promise<RealtyReply<ImportReport>> {
  const desk = await realtyAction("catalog");
  const store = await getRealtyStore();
  const app = desk.app.id;
  if (!isId(projectId) || !(await store.getProject(app, projectId))) return no("gone");
  const rows = await rowsOf(formData);
  if (!rows) return no("file");
  const read = readUnitRows(rows, (await settingsOf(desk.app)).currency);
  if (!read.ok) return no(WHY[read.reason]);
  const [units, buildings, models] = await Promise.all([store.listUnits({ appId: app, projectId }), store.listBuildings(app, projectId), store.listModels(app, projectId)]);
  const had = new Set(units.map((u) => u.code.toLowerCase()));
  const updated = read.rows.filter((r) => had.has(r.code.toLowerCase())).length;
  if (units.length + read.rows.length - updated > REALTY_LIMITS.units) return no("many");
  const errors = read.errors.slice(0, 200);
  if (!save || read.rows.length === 0) return { ok: true, created: read.rows.length - updated, updated, errors };
  const merged = mergeRows(read.rows, { units, buildings, models }, "sale");
  const done = await store.mergeUnits(app, projectId, merged.buildings, merged.units, new Date());
  await recordStaffChange(desk.context, `Imported units: ${done.created} new, ${done.updated} updated`);
  refresh();
  return { ok: true, ...done, errors };
}

// Clients

async function lead(desk: RealtyDesk, id: number): Promise<RealtyLead | null> {
  const found = isId(id) ? await (await getRealtyStore()).getLead(desk.app.id, id) : null;
  return found && maySee(desk, found) ? found : null;
}
const depsOf = async (desk: RealtyDesk): Promise<Deps> => ({ store: await getRealtyStore(), now: new Date(), by: desk.me });
const presentOf = async (desk: RealtyDesk) => new Set((await realtyPeople(desk.context)).map((p) => p.id));

function answer(result: LeadResult): RealtyReply {
  if (!result.ok) return no(result.reason === "taken" ? "unitGone" : "gone");
  refresh();
  return { ok: true };
}

export async function addRealtyLeadAction(input: unknown, note: string): Promise<RealtyReply<{ id: number; existed: boolean }>> {
  const desk = await realtyAction("messages");
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const settings = await settingsOf(desk.app);
  const phone = parsed.data.phone ? readPhone(parsed.data.phone, codeOf(settings)) : null;
  if (parsed.data.phone && !phone) return no("check", { phone: "phone" });
  if (!phone && !parsed.data.email) return no("check", { phone: "required" });
  // Someone who sees only their own clients keeps the ones they bring.
  const { lead: made, existed } = await addLead(await depsOf(desk), { ...parsed.data, appId: desk.app.id, phone, note: String(note ?? "").slice(0, 2000), ...(desk.all ? {} : { agentId: desk.me }) }, settings, await presentOf(desk));
  refresh();
  if (!maySee(desk, made)) return no("anotherAgent");
  return { ok: true, id: made.id, existed };
}

export async function moveRealtyLeadAction(id: number, stage: RealtyStage, lostReason?: string): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  if (!REALTY_STAGES.includes(stage) || !(await lead(desk, id))) return no("gone");
  return answer(await moveLead(await depsOf(desk), desk.app.id, id, stage, { lostReason: lostReason?.slice(0, 500) }));
}

export async function logRealtyContactAction(id: number, input: { kind: Contact["kind"]; result: string | null; text: string; nextAt: string | null | undefined }): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  if (!(await lead(desk, id))) return no("gone");
  const text = String(input.text ?? "").trim().slice(0, 4000);
  const result = REALTY_CALL_RESULTS.find((r) => r === input.result) ?? null;
  const kind = (["call", "whatsapp", "note"] as const).find((k) => k === input.kind) ?? "note";
  if (kind === "note" && !text && input.nextAt === undefined) return no("check", { text: "required" });
  const nextAt = input.nextAt ? new Date(input.nextAt) : input.nextAt === null ? null : undefined;
  if (nextAt && Number.isNaN(nextAt.getTime())) return no("check", { nextAt: "date" });
  return answer(await logContact(await depsOf(desk), desk.app.id, id, { kind, result, text, nextAt }));
}

export async function assignRealtyLeadAction(id: number, agentId: string | null): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  if (!desk.all || !(await lead(desk, id))) return no("gone");
  if (agentId !== null && !(await presentOf(desk)).has(agentId)) return no("gone");
  return answer(await assignLead(await depsOf(desk), desk.app.id, id, agentId));
}

export async function chooseRealtyUnitAction(id: number, unitId: number | null): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  if (!(await lead(desk, id)) || (unitId !== null && !isId(unitId))) return no("gone");
  return answer(await chooseUnit(await depsOf(desk), desk.app.id, id, unitId));
}

export async function saveRealtyLeadAction(id: number, input: unknown, wish: unknown): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const found = await lead(desk, id);
  if (!found) return no("gone");
  const settings = await settingsOf(desk.app);
  const person = leadSchema.safeParse(input);
  const wants = wishSchema(settings.currency).safeParse(wish);
  if (!person.success || !wants.success) return no("check", { ...(person.error ? errorsOf(person.error) : {}), ...(wants.error ? errorsOf(wants.error) : {}) });
  const phone = person.data.phone ? readPhone(person.data.phone, codeOf(settings)) : null;
  if (person.data.phone && !phone) return no("check", { phone: "phone" });
  const { budgetMin, budgetMax, ...rest } = wants.data;
  const saved = await (await getRealtyStore()).updateLead(desk.app.id, id, { ...person.data, phone, wish: { ...rest, budgetMinCents: budgetMin, budgetMaxCents: budgetMax } }, new Date());
  refresh();
  return saved ? { ok: true } : no("gone");
}

export async function deleteRealtyLeadAction(id: number): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  if (!desk.all || !(await lead(desk, id))) return no("gone");
  await removeLead(await depsOf(desk), desk.app.id, id);
  refresh();
  return { ok: true };
}

const LEADS_AT_ONCE = 100;

/** The office's old clients from its own file. One it already follows up isn't added again. Saved a hundred at a time: `next` is where the browser goes on from. */
export async function importRealtyLeadsAction(save: boolean, from: number, formData: FormData): Promise<RealtyReply<ImportReport & { next: number | null }>> {
  const desk = await realtyAction("messages");
  if (!desk.all) return no("gone");
  const now = new Date();
  if (from === 0 && !(await hitRateLimit(await getStore(), RATE_LIMITS.importRead, desk.app.id, now)).allowed) return no("busy");
  const rows = await rowsOf(formData);
  if (!rows) return no("file");
  const settings = await settingsOf(desk.app);
  const read = readLeadRows(rows, settings.currency, codeOf(settings));
  if (!read.ok) return no(WHY[read.reason]);
  const errors = read.errors.slice(0, 200);
  if (!save) return { ok: true, created: read.rows.length, updated: 0, errors, next: null };
  const deps = await depsOf(desk);
  const present = await presentOf(desk);
  let created = 0;
  const start = isId(from) ? from : 0;
  const batch = read.rows.slice(start, start + LEADS_AT_ONCE);
  for (const row of batch) {
    const { existed } = await addLead(deps, { appId: desk.app.id, name: row.name, phone: row.phone, email: row.email, source: row.source, note: row.note, wish: { budgetMaxCents: row.budgetCents } }, settings, present);
    if (!existed) created += 1;
  }
  refresh();
  return { ok: true, created, updated: batch.length - created, errors, next: start + LEADS_AT_ONCE < read.rows.length ? start + LEADS_AT_ONCE : null };
}

export async function saveRealtySettingsAction(input: unknown): Promise<RealtyReply> {
  const desk = await realtyAction("settings");
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const settings = parsed.data;
  const errors: RealtyErrors = {};
  for (const key of ["phone", "whatsapp"] as const) {
    if (!settings[key]) continue;
    settings[key] = readPhone(settings[key], codeOf(settings));
    if (!settings[key]) errors[key] = "phone";
  }
  const present = await presentOf(desk);
  settings.leads.agents = [...new Set(settings.leads.agents)].filter((id) => present.has(id));
  if (settings.leads.assign !== "manual" && settings.leads.agents.length === 0) errors["leads.agents"] = "required";
  if (Object.keys(errors).length) return no("check", errors);
  await (await getRealtyStore()).saveSettings(desk.app.id, settings, new Date());
  await recordStaffChange(desk.context, "Changed the real estate office's settings");
  refresh();
  return { ok: true };
}
