"use server";

import { revalidatePath } from "next/cache";
import { recordStaffChange } from "@/lib/admin/audit";
import { getStore } from "@/lib/data";
import { maySee, realtyAction, settingsOf, type RealtyDesk } from "@/lib/realty/access";
import type { Deps } from "@/lib/realty/leads";
import { dropContract, editContract, newContract, payCommission, payInstalment, sendToClient, signOnPaper, type Office } from "@/lib/realty/office";
import { getRealtyStore } from "@/lib/realty/store/server";
import type { RealtyContract, RealtyLead, RealtySettings } from "@/lib/realty/types";
import { answerVisit, writeVisit, type VisitDeps } from "@/lib/realty/visits";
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

const visitDeps = async (desk: RealtyDesk, settings: RealtySettings): Promise<VisitDeps> => ({ ...(await depsOf(desk)), app: desk.app, data: await getStore(), settings });

async function leadOf(desk: RealtyDesk, id: number | null): Promise<RealtyLead | null> {
  const lead = isId(id) ? await (await getRealtyStore()).getLead(desk.app.id, id) : null;
  return lead && maySee(desk, lead) ? lead : null;
}

/** A visit the office writes: agreed already. `unitId` null: the project, or the office itself. */
export async function addRealtyVisitAction(leadId: number, input: { at: string; unitId: number | null; projectId: number | null; note: string }): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const lead = await leadOf(desk, leadId);
  if (!lead) return no("gone");
  const settings = await settingsOf(desk.app);
  const made = await writeVisit(await visitDeps(desk, settings), lead, input);
  if (made !== "ok") return made === "date" ? no("check", { at: "date" }) : no(made, made === "visitPast" ? { at: "date" } : undefined);
  refresh();
  return { ok: true };
}

export async function setRealtyVisitAction(id: number, status: "confirmed" | "done" | "missed" | "cancelled"): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const viewing = isId(id) ? await (await getRealtyStore()).getViewing(desk.app.id, id) : null;
  const lead = viewing ? await leadOf(desk, viewing.leadId) : null;
  if (!viewing || !lead || !["confirmed", "done", "missed", "cancelled"].includes(status)) return no("gone");
  const done = await answerVisit(await visitDeps(desk, await settingsOf(desk.app)), viewing, lead, status);
  if (done !== "ok") return no(done);
  refresh();
  return { ok: true };
}

// Contracts

async function contractOf(desk: RealtyDesk, id: number): Promise<RealtyContract | null> {
  const contract = isId(id) ? await (await getRealtyStore()).getContract(desk.app.id, id) : null;
  return contract && maySee(desk, contract) ? contract : null;
}

const officeOf = async (desk: RealtyDesk): Promise<Office> => ({ ...(await visitDeps(desk, await settingsOf(desk.app))), log: (what) => recordStaffChange(desk.context, what) });

/** Does something to a contract the person may see; money received and a signed one taken back are the office's alone. */
async function onContract(id: number, act: (office: Office, contract: RealtyContract, desk: RealtyDesk) => Promise<RealtyReply>, may: (desk: RealtyDesk, contract: RealtyContract) => boolean = () => true): Promise<RealtyReply> {
  const desk = await realtyAction("messages");
  const contract = await contractOf(desk, id);
  if (!contract || !may(desk, contract)) return no("gone");
  const reply = await act(await officeOf(desk), contract, desk);
  if (reply.ok) refresh();
  return reply;
}

export async function writeRealtyContractAction(leadId: number, unitId: number, input: unknown): Promise<RealtyReply<{ id: number }>> {
  const desk = await realtyAction("messages");
  const lead = await leadOf(desk, leadId);
  if (!lead) return no("gone");
  const reply = await newContract(await officeOf(desk), lead, unitId, input);
  if (reply.ok) refresh();
  return reply;
}

export async function rewriteRealtyContractAction(id: number, input: unknown): Promise<RealtyReply> {
  return onContract(id, (office, contract) => editContract(office, contract, input));
}

export async function sendRealtyContractAction(id: number): Promise<RealtyReply> {
  return onContract(id, async (office, contract, desk) => {
    const lead = await leadOf(desk, contract.leadId);
    return lead ? sendToClient(office, contract, lead) : no("gone");
  });
}

export async function signRealtyContractAction(id: number, name: string): Promise<RealtyReply> {
  return onContract(id, (office, contract) => signOnPaper(office, contract, name));
}

export async function cancelRealtyContractAction(id: number): Promise<RealtyReply> {
  return onContract(id, dropContract, (desk, contract) => contract.status !== "signed" || desk.all);
}

/** An instalment received, or not after all. */
export async function payRealtyInstalmentAction(contractId: number, id: number, paid: boolean): Promise<RealtyReply> {
  return onContract(contractId, (office, contract) => payInstalment(office, contract, id, paid), (desk) => desk.all);
}

export async function payRealtyCommissionAction(id: number, paid: boolean): Promise<RealtyReply> {
  return onContract(id, (office, contract) => payCommission(office, contract, paid), (desk) => desk.all);
}
