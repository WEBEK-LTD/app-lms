"use server";

import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { getStore } from "@/lib/data";
import { maySee, realtyAction, settingsOf, type RealtyDesk } from "@/lib/realty/access";
import { cancelContract, rewriteContract, sendContract, signContract, writeContract, type ContractTerms } from "@/lib/realty/contract-flow";
import { contractSchema, errorsOf } from "@/lib/realty/forms";
import type { Deps } from "@/lib/realty/leads";
import { tellClient } from "@/lib/realty/notify";
import { unitSize } from "@/lib/realty/pricing";
import { getRealtyStore } from "@/lib/realty/store/server";
import type { RealtyContract, RealtyLead, RealtySettings, RealtyViewing } from "@/lib/realty/types";
import { bookViewing, setViewing } from "@/lib/realty/viewings";
import type { RealtyReply } from "./realty";

/**
 * 310 The office's visits, contracts and payments. Whoever sees only their
 * own clients does all of it for them but what is money received or a
 * signed contract taken back: that is the office's (its owner or a manager).
 */

function refresh() {
  for (const path of ["/dashboard/realty", "/studio/project/realty"]) revalidatePath(path, "layout");
}
const no = (reason: string, errors?: Extract<RealtyReply, { ok: false }>["errors"]) => ({ ok: false as const, reason, ...(errors ? { errors } : {}) });
const isId = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
const depsOf = async (desk: RealtyDesk): Promise<Deps> => ({ store: await getRealtyStore(), now: new Date(), by: desk.me });

async function leadOf(desk: RealtyDesk, id: number | null): Promise<RealtyLead | null> {
  const lead = isId(id) ? await (await getRealtyStore()).getLead(desk.app.id, id) : null;
  return lead && maySee(desk, lead) ? lead : null;
}

async function tellVisit(desk: RealtyDesk, settings: RealtySettings, viewing: RealtyViewing, lead: RealtyLead) {
  if (viewing.status !== "confirmed" && viewing.status !== "cancelled") return;
  await tellClient(await getStore(), desk.app, { userId: viewing.userId ?? lead.userId, lang: viewing.lang }, viewing.status === "confirmed" ? "viewing_confirmed" : "viewing_cancelled", { what: viewing.what, at: viewing.at, timeZone: settings.timeZone, viewingId: viewing.id });
}

/** A visit the office writes: agreed already. `unitId` null: the project, or the office itself. */
export async function addRealtyVisitAction(leadId: number, input: { at: string; unitId: number | null; projectId: number | null; note: string }): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const lead = await leadOf(desk, leadId);
  if (!lead) return no("gone");
  const at = new Date(input.at);
  if (!input.at || Number.isNaN(at.getTime())) return no("check", { at: "date" });
  if (at.getTime() < Date.now() - 3_600_000) return no("visitPast", { at: "date" });
  const store = await getRealtyStore();
  const unit = input.unitId === null ? null : isId(input.unitId) ? await store.getUnit(desk.app.id, input.unitId) : null;
  const projectId = unit ? unit.projectId : isId(input.projectId) ? input.projectId : null;
  const project = projectId === null ? null : await store.getProject(desk.app.id, projectId);
  if ((input.unitId !== null && !unit) || (projectId !== null && !project)) return no("gone");
  const settings = await settingsOf(desk.app);
  const what = [unit ? (unit.title ?? unit.code) : null, project?.name].filter(Boolean).join(" · ") || settings.name || desk.app.appName || "—";
  const made = await bookViewing(await depsOf(desk), lead, { unitId: unit?.id ?? null, projectId: project?.id ?? null, what, at, note: input.note, status: "confirmed" }, settings);
  if (typeof made === "string") return no("many");
  await tellVisit(desk, settings, made, lead);
  refresh();
  return { ok: true };
}

export async function setRealtyVisitAction(id: number, status: "confirmed" | "done" | "missed" | "cancelled"): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const store = await getRealtyStore();
  const viewing = isId(id) ? await store.getViewing(desk.app.id, id) : null;
  const lead = viewing ? await leadOf(desk, viewing.leadId) : null;
  if (!viewing || !lead || !["confirmed", "done", "missed", "cancelled"].includes(status)) return no("gone");
  // What hasn't happened yet can't have been done.
  if ((status === "done" || status === "missed") && viewing.at > new Date()) return no("visitAhead");
  const next = await setViewing(await depsOf(desk), desk.app.id, id, status);
  if (!next) return no("gone");
  // Nobody is told of a visit whose time has passed.
  if (next.at > new Date()) await tellVisit(desk, await settingsOf(desk.app), next, lead);
  refresh();
  return { ok: true };
}

// Contracts

async function contractOf(desk: RealtyDesk, id: number): Promise<RealtyContract | null> {
  const contract = isId(id) ? await (await getRealtyStore()).getContract(desk.app.id, id) : null;
  return contract && maySee(desk, contract) ? contract : null;
}

function termsOf(input: unknown, settings: RealtySettings): { ok: true; terms: ContractTerms } | Extract<RealtyReply, { ok: false }> {
  const parsed = contractSchema(settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const { price, down, ...rest } = parsed.data;
  // Nothing down and no years: all of it on the first day.
  return { ok: true, terms: { ...rest, priceCents: price, downCents: rest.years === 0 ? price : down } };
}

export async function writeRealtyContractAction(leadId: number, unitId: number, input: unknown): Promise<RealtyReply<{ id: number }>> {
  const desk = await realtyAction("messages");
  const store = await getRealtyStore();
  const app = desk.app.id;
  const lead = await leadOf(desk, leadId);
  const unit = isId(unitId) ? await store.getUnit(app, unitId) : null;
  if (!lead || !unit) return no("gone");
  if (unit.purpose === "rent") return no("contractRent");
  const settings = await settingsOf(desk.app);
  const read = termsOf(input, settings);
  if (!read.ok) return read;
  const [project, model] = unit.projectId === null ? [null, null] : await Promise.all([store.getProject(app, unit.projectId), store.listModels(app, unit.projectId).then((all) => all.find((m) => m.id === unit.modelId) ?? null)]);
  const made = await writeContract(await depsOf(desk), lead, unit, { project, area: unitSize(unit, model).area }, read.terms);
  if (!made) return no("contractUnit");
  refresh();
  return { ok: true, id: made.id };
}

export async function rewriteRealtyContractAction(id: number, input: unknown): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  if (!contract) return no("gone");
  const read = termsOf(input, await settingsOf(desk.app));
  if (!read.ok) return read;
  if (!(await rewriteContract(await depsOf(desk), contract, read.terms))) return no("gone");
  refresh();
  return { ok: true };
}

export async function sendRealtyContractAction(id: number): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  const lead = contract ? await leadOf(desk, contract.leadId) : null;
  if (!contract || !lead) return no("gone");
  if (lead.userId === null) return no("contractNoApp");
  if (!(await sendContract(await depsOf(desk), contract))) return no("gone");
  await tellClient(await getStore(), desk.app, lead, "contract_sent", { what: [contract.project, contract.unit].filter(Boolean).join(" · "), timeZone: "UTC", contractId: contract.id });
  refresh();
  return { ok: true };
}

export async function signRealtyContractAction(id: number, name: string): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  if (!contract) return no("gone");
  const signed = await signContract(await depsOf(desk), contract, { by: "paper", name: name.trim().slice(0, 120) || contract.clientName });
  if (signed !== "ok") return no(signed === "taken" ? "unitGone" : "gone");
  await recordStaffChange(desk.context, `Marked the contract ${contract.number} signed`);
  refresh();
  return { ok: true };
}

export async function cancelRealtyContractAction(id: number): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  if (!contract || (contract.status === "signed" && !desk.all)) return no("gone");
  if (!(await cancelContract(await depsOf(desk), contract))) return no("gone");
  await recordStaffChange(desk.context, `Cancelled the contract ${contract.number}`);
  refresh();
  return { ok: true };
}

/** An instalment received, or not after all. */
export async function payRealtyInstalmentAction(contractId: number, id: number, paid: boolean): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, contractId);
  if (!desk.all || contract?.status !== "signed") return no("gone");
  const store = await getRealtyStore();
  const own = (await store.listInstalments({ appId: desk.app.id, contractId })).find((p) => p.id === id);
  if (!own || !(await store.payInstalment(desk.app.id, id, paid ? new Date() : null))) return no("gone");
  await recordStaffChange(desk.context, `${paid ? "Marked" : "Unmarked"} payment ${own.seq} of ${contract.number} as received`);
  refresh();
  return { ok: true };
}

export async function payRealtyCommissionAction(id: number, paid: boolean): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  if (!desk.all || contract?.status !== "signed") return no("gone");
  if (!(await (await getRealtyStore()).moveContract(desk.app.id, id, ["signed"], { commissionPaidAt: paid ? new Date() : null }, new Date()))) return no("gone");
  await recordStaffChange(desk.context, `${paid ? "Marked" : "Unmarked"} the commission of ${contract.number} as paid`);
  refresh();
  return { ok: true };
}
