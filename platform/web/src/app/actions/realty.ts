"use server";

import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { getStore } from "@/lib/data";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { maySee, realtyAction, realtyPeople, settingsOf, type RealtyDesk } from "@/lib/realty/access";
import { errorsOf, leadSchema, settingsSchema, type RealtyErrors } from "@/lib/realty/forms";
import { codeOf, mergeRows, readLeadRows, readPhone, readUnitRows, type ImportError, type ImportFailure } from "@/lib/realty/import";
import { addLead, assignLead, chooseUnit, logContact, moveLead, removeLead, type Contact, type Deps, type LeadResult } from "@/lib/realty/leads";
import { buildUnits, deleteProject, deleteUnit, PICTURE_MAX_BYTES, saveLead, saveModels, savePhoto, saveProject, saveUnit, setProjectStatus, type Done, type Office } from "@/lib/realty/office";
import { readSheet } from "@/lib/realty/sheet";
import { getRealtyStore } from "@/lib/realty/store/server";
import { REALTY_CALL_RESULTS, REALTY_LIMITS, REALTY_STAGES, type RealtyLead, type RealtyModel, type RealtyProjectStatus, type RealtyStage } from "@/lib/realty/types";

/**
 * 310 The real estate company's pages: Clients, Projects, Properties and
 * Office settings. Every action checks the person's permission, and that the
 * client is theirs when they see only their own (lib/realty/access.ts).
 */

/** `reason`: one of the words of `realty.why_…` (i18n/dashboard/realty.ts). */
export type RealtyReply<T = object> = Done<T>;

const FILE_MAX_BYTES = 5 * 1024 * 1024;

function refresh() {
  for (const path of ["/dashboard/realty", "/studio/project/realty"]) revalidatePath(path, "layout");
}
const no = (reason: string, errors?: RealtyErrors) => ({ ok: false as const, reason, ...(errors ? { errors } : {}) });
const isId = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;

const officeOf = async (desk: RealtyDesk): Promise<Office> => ({ ...(await depsOf(desk)), app: desk.app, data: await getStore(), settings: await settingsOf(desk.app), log: (what) => recordStaffChange(desk.context, what) });

/** What was changed is seen at once. */
async function done<T>(result: Promise<RealtyReply<T>>): Promise<RealtyReply<T>> {
  const reply = await result;
  if (reply.ok) refresh();
  return reply;
}

/** One picture (the browser makes a large one smaller first). */
export async function uploadRealtyPhotoAction(formData: FormData): Promise<RealtyReply<{ id: string }>> {
  const { context } = await realtyAction("catalog");
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0) return no("photo");
  if (file.size > PICTURE_MAX_BYTES) return no("photoBig");
  return savePhoto(await getStore(), context.client.id, Buffer.from(await file.arrayBuffer()), new Date());
}

// Projects

export async function saveRealtyProjectAction(id: number | null, input: unknown): Promise<RealtyReply<{ id: number }>> {
  return done(saveProject(await officeOf(await realtyAction("catalog")), id, input));
}

/** The wizard's models, as one list: what isn't in it any more is deleted. */
export async function saveRealtyModelsAction(projectId: number, input: unknown): Promise<RealtyReply<{ models: RealtyModel[] }>> {
  return done(saveModels(await officeOf(await realtyAction("catalog")), projectId, input));
}

/** Makes the project's units from its buildings, what is on a storey and its prices, in place of the ones it has. */
export async function buildRealtyUnitsAction(projectId: number, input: unknown): Promise<RealtyReply<{ count: number }>> {
  return done(buildUnits(await officeOf(await realtyAction("catalog")), projectId, input));
}

export async function setRealtyProjectStatusAction(id: number, status: RealtyProjectStatus): Promise<RealtyReply> {
  return done(setProjectStatus(await officeOf(await realtyAction("catalog")), id, status));
}

export async function deleteRealtyProjectAction(id: number): Promise<RealtyReply> {
  return done(deleteProject(await officeOf(await realtyAction("catalog")), id));
}

// Units and properties

export async function saveRealtyUnitAction(where: { id: number | null; projectId: number | null }, input: unknown): Promise<RealtyReply<{ id: number }>> {
  return done(saveUnit(await officeOf(await realtyAction("catalog")), where, input));
}

export async function deleteRealtyUnitAction(id: number): Promise<RealtyReply> {
  return done(deleteUnit(await officeOf(await realtyAction("catalog")), id));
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
  if (!(await lead(desk, id))) return no("gone");
  return done(saveLead(await officeOf(desk), id, input, wish));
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
