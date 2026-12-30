import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { getBlobStore } from "../blobs";
import { newId } from "../crypto/tokens";
import { imageType } from "../images";
import { cancelContract, rewriteContract, sendContract, signContract, writeContract, type ContractTerms } from "./contract-flow";
import { contractSchema, errorsOf, layoutSchema, leadSchema, modelSchema, projectSchema, unitSchema, wishSchema, type RealtyErrors } from "./forms";
import { codeOf, readPhone } from "./import";
import type { Deps } from "./leads";
import { tellClient } from "./notify";
import { unitSize } from "./pricing";
import { REALTY_LIMITS, REALTY_PROJECT_STATUSES, type RealtyContract, type RealtyLead, type RealtyModel, type RealtyProjectStatus, type RealtySettings } from "./types";
import { EMPTY_UNIT, planUnits } from "./units";
import { z } from "zod";

/**
 * 310 What the office changes, the same from the dashboard (app/actions/
 * realty.ts, realty-deals.ts) and from the phone (lib/owner/realty-edit.ts):
 * its projects and units, its contracts and the money received on them.
 * Whoever calls has checked the person's permission and whose client it is.
 */

/** `reason`: one of the words of `realty.why_…` (i18n/dashboard/realty.ts). */
export type Done<T = object> = ({ ok: true } & T) | { ok: false; reason: string; errors?: RealtyErrors };
export interface Office extends Deps {
  app: App;
  data: DataStore;
  settings: RealtySettings;
  /** Kept in the staff's log when Yallapp's own team does it for the office. */
  log?: (what: string) => Promise<unknown>;
}

const no = (reason: string, errors?: RealtyErrors) => ({ ok: false as const, reason, ...(errors ? { errors } : {}) });
const isId = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
const log = async (o: Office, what: string) => void (await o.log?.(what));

export const PICTURE_MAX_BYTES = 5 * 1024 * 1024;

/** One picture of the office's. */
export async function savePhoto(data: DataStore, clientId: string, content: Buffer, now: Date): Promise<Done<{ id: string }>> {
  if (content.length === 0) return no("photo");
  if (content.length > PICTURE_MAX_BYTES) return no("photoBig");
  const type = imageType(content);
  if (!type) return no("photo");
  const id = newId();
  const blobKey = `assets/${clientId}/${id}.${type.extension}`;
  await getBlobStore().put(blobKey, content, type.contentType);
  await data.createAsset({ id, clientId, kind: "product_image", blobKey, contentType: type.contentType, size: content.length, createdAt: now });
  return { ok: true, id };
}

/** Whether every picture named is this account's own. */
async function ownPictures({ data, app }: Office, ids: (string | null)[]): Promise<boolean> {
  const found = await Promise.all([...new Set(ids.filter((id): id is string => !!id))].map((id) => data.getAsset(id)));
  return found.every((asset) => asset?.clientId === app.clientId);
}

// Projects

export async function saveProject(o: Office, id: number | null, input: unknown): Promise<Done<{ id: number }>> {
  const { store, app, now } = o;
  const parsed = projectSchema(o.settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (!(await ownPictures(o, [...parsed.data.photos, parsed.data.picture]))) return no("photo");
  if (id !== null) {
    if (!isId(id) || !(await store.getProject(app.id, id))) return no("gone");
    await store.updateProject(app.id, id, { ...parsed.data, sample: false }, now);
    return { ok: true, id };
  }
  const all = await store.listProjects(app.id);
  if (all.length >= REALTY_LIMITS.projects) return no("many");
  const made = await store.createProject({ ...parsed.data, appId: app.id, status: "draft", sample: false, position: all.reduce((n, p) => Math.max(n, p.position), 0) + 1 }, now);
  await log(o, `Added the project "${made.name}"`);
  return { ok: true, id: made.id };
}

/** A project's models, as one list: what isn't in it any more is deleted. */
export async function saveModels(o: Office, projectId: number, input: unknown): Promise<Done<{ models: RealtyModel[] }>> {
  const { store, app } = o;
  if (!isId(projectId) || !(await store.getProject(app.id, projectId))) return no("gone");
  const parsed = z.array(modelSchema).max(REALTY_LIMITS.models, "long").safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (!(await ownPictures(o, parsed.data.flatMap((m) => [...m.photos, m.floorPlan, ...m.rooms.map((r) => r.picture)])))) return no("photo");
  const had = new Map((await store.listModels(app.id, projectId)).map((m) => [m.id, m]));
  for (const [position, { id, ...model }] of parsed.data.entries()) {
    if (id !== null && had.has(id)) {
      await store.updateModel(app.id, id, { ...model, position });
      had.delete(id);
    } else await store.createModel({ ...model, appId: app.id, projectId, position });
  }
  for (const id of had.keys()) await store.deleteModel(app.id, id);
  return { ok: true, models: await store.listModels(app.id, projectId) };
}

/** Makes the project's units from its buildings, what is on a storey and its prices, in place of the ones it has. */
export async function buildUnits(o: Office, projectId: number, input: unknown): Promise<Done<{ count: number }>> {
  const { store, app, now } = o;
  const project = isId(projectId) ? await store.getProject(app.id, projectId) : null;
  if (!project) return no("gone");
  const parsed = layoutSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const models = await store.listModels(app.id, projectId);
  const { buildings, slots, firstFloor, purpose } = parsed.data;
  const plan = planUnits({ buildings, slots: slots.map((at) => (at === null ? null : (models[at] ?? null))), firstFloor, purpose, perMetreCents: project.price?.perMetreCents ?? 0, floorPercent: project.price?.floorPercent ?? 0 });
  if (!plan) return no("many");
  const made = await store.replaceUnits(app.id, projectId, plan.buildings, plan.units, now);
  if (!made.ok) return no("unitsTaken");
  await log(o, `Made ${made.count} units of "${project.name}"`);
  return { ok: true, count: made.count };
}

export async function setProjectStatus(o: Office, id: number, status: RealtyProjectStatus): Promise<Done> {
  const project = isId(id) ? await o.store.getProject(o.app.id, id) : null;
  if (!project || !REALTY_PROJECT_STATUSES.includes(status)) return no("gone");
  await o.store.updateProject(o.app.id, id, { status }, o.now);
  await log(o, `Set the project "${project.name}" to ${status}`);
  return { ok: true };
}

export async function deleteProject(o: Office, id: number): Promise<Done> {
  const project = isId(id) ? await o.store.getProject(o.app.id, id) : null;
  if (!project) return no("gone");
  if ((await o.store.countUnits(o.app.id)).some((c) => c.projectId === id && c.status === "reserved")) return no("unitsReserved");
  await o.store.deleteProject(o.app.id, id);
  await log(o, `Deleted the project "${project.name}"`);
  return { ok: true };
}

// Units and properties

export async function saveUnit(o: Office, where: { id: number | null; projectId: number | null }, input: unknown): Promise<Done<{ id: number }>> {
  const { store, app, now } = o;
  const parsed = unitSchema(o.settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const { price, held, ...unit } = parsed.data;
  if (!(await ownPictures(o, [...unit.photos, ...unit.rooms.map((r) => r.picture)]))) return no("photo");
  const row = { ...EMPTY_UNIT, ...unit, priceCents: price };
  if (where.id !== null) {
    const old = isId(where.id) ? await store.getUnit(app.id, where.id) : null;
    if (!old) return no("gone");
    if (!(await store.updateUnit(app.id, old.id, { ...row, sample: false }, now))) return no("check", { code: "taken" });
    if (old.status === "available" || old.status === "held") await store.moveUnit(app.id, old.id, { statuses: ["available", "held"], leadId: null }, { status: held ? "held" : "available", leadId: null }, now);
    return { ok: true, id: old.id };
  }
  const { projectId } = where;
  if (projectId !== null && (!isId(projectId) || !(await store.getProject(app.id, projectId)))) return no("gone");
  const siblings = await store.listUnits({ appId: app.id, projectId });
  if (siblings.length >= (projectId === null ? REALTY_LIMITS.properties : REALTY_LIMITS.units)) return no("many");
  const made = await store.createUnit({ ...row, appId: app.id, projectId, buildingId: null, modelId: null, status: held ? "held" : "available", leadId: null, sample: false, position: siblings.length }, now);
  return made ? { ok: true, id: made.id } : no("check", { code: "taken" });
}

export const deleteUnit = async (o: Office, id: number): Promise<Done> => (isId(id) && (await o.store.deleteUnit(o.app.id, id)) ? { ok: true } : no("unitTaken"));

// Clients

export async function saveLead(o: Office, id: number, input: unknown, wish: unknown): Promise<Done> {
  const person = leadSchema.safeParse(input);
  const wants = wishSchema(o.settings.currency).safeParse(wish);
  if (!person.success || !wants.success) return no("check", { ...(person.error ? errorsOf(person.error) : {}), ...(wants.error ? errorsOf(wants.error) : {}) });
  const phone = person.data.phone ? readPhone(person.data.phone, codeOf(o.settings)) : null;
  if (person.data.phone && !phone) return no("check", { phone: "phone" });
  const { budgetMin, budgetMax, ...rest } = wants.data;
  const saved = await o.store.updateLead(o.app.id, id, { ...person.data, phone, wish: { ...rest, budgetMinCents: budgetMin, budgetMaxCents: budgetMax } }, o.now);
  return saved ? { ok: true } : no("gone");
}

// Contracts

function termsOf(input: unknown, settings: RealtySettings): Done<{ terms: ContractTerms }> {
  const parsed = contractSchema(settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const { price, down, ...rest } = parsed.data;
  // Nothing down and no years: all of it on the first day.
  return { ok: true, terms: { ...rest, priceCents: price, downCents: rest.years === 0 ? price : down } };
}

export async function newContract(o: Office, lead: RealtyLead, unitId: number, input: unknown): Promise<Done<{ id: number }>> {
  const { store, app } = o;
  const unit = isId(unitId) ? await store.getUnit(app.id, unitId) : null;
  if (!unit) return no("gone");
  if (unit.purpose === "rent") return no("contractRent");
  const read = termsOf(input, o.settings);
  if (!read.ok) return read;
  const [project, model] = unit.projectId === null ? [null, null] : await Promise.all([store.getProject(app.id, unit.projectId), store.listModels(app.id, unit.projectId).then((all) => all.find((m) => m.id === unit.modelId) ?? null)]);
  const made = await writeContract(o, lead, unit, { project, area: unitSize(unit, model).area }, read.terms);
  return made ? { ok: true, id: made.id } : no("contractUnit");
}

export async function editContract(o: Office, contract: RealtyContract, input: unknown): Promise<Done> {
  const read = termsOf(input, o.settings);
  if (!read.ok) return read;
  return (await rewriteContract(o, contract, read.terms)) ? { ok: true } : no("gone");
}

export async function sendToClient(o: Office, contract: RealtyContract, lead: RealtyLead): Promise<Done> {
  if (lead.userId === null) return no("contractNoApp");
  if (!(await sendContract(o, contract))) return no("gone");
  await tellClient(o.data, o.app, lead, "contract_sent", { what: [contract.project, contract.unit].filter(Boolean).join(" · "), timeZone: "UTC", contractId: contract.id });
  return { ok: true };
}

export async function signOnPaper(o: Office, contract: RealtyContract, name: string): Promise<Done> {
  const signed = await signContract(o, contract, { by: "paper", name: name.trim().slice(0, 120) || contract.clientName });
  if (signed !== "ok") return no(signed === "taken" ? "unitGone" : "gone");
  await log(o, `Marked the contract ${contract.number} signed`);
  return { ok: true };
}

export async function dropContract(o: Office, contract: RealtyContract): Promise<Done> {
  if (!(await cancelContract(o, contract))) return no("gone");
  await log(o, `Cancelled the contract ${contract.number}`);
  return { ok: true };
}

/** An instalment received, or not after all. */
export async function payInstalment(o: Office, contract: RealtyContract, id: number, paid: boolean): Promise<Done> {
  if (contract.status !== "signed") return no("gone");
  const own = (await o.store.listInstalments({ appId: o.app.id, contractId: contract.id })).find((p) => p.id === id);
  if (!own || !(await o.store.payInstalment(o.app.id, id, paid ? o.now : null))) return no("gone");
  await log(o, `${paid ? "Marked" : "Unmarked"} payment ${own.seq} of ${contract.number} as received`);
  return { ok: true };
}

export async function payCommission(o: Office, contract: RealtyContract, paid: boolean): Promise<Done> {
  if (!(await o.store.moveContract(o.app.id, contract.id, ["signed"], { commissionPaidAt: paid ? o.now : null }, o.now))) return no("gone");
  await log(o, `${paid ? "Marked" : "Unmarked"} the commission of ${contract.number} as paid`);
  return { ok: true };
}
