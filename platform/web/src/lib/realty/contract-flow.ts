import { commissionOf, paymentsOf } from "./contracts";
import { chooseUnit, moveLead, type Deps } from "./leads";
import type { RealtyContract, RealtyContractData, RealtyContractPatch, RealtyContractStatus, RealtyLead, RealtyPlanMonths, RealtyProject, RealtySettings, RealtyUnit } from "./types";

/**
 * 310 A contract from its writing to its last payment. It says what was
 * agreed as it was then: the client's name, the unit, the price and the
 * payments never change with the rest. Sent, the client reads it in the app
 * and agrees by writing their name; the office can also mark it signed on
 * paper. Signed, the unit is sold and the client won.
 */

export interface ContractTerms {
  priceCents: number;
  downCents: number;
  years: number;
  every: RealtyPlanMonths;
  startsOn: string;
  commissionPercent: number;
  terms: string | null;
}

/** Null: the unit already has a contract, or isn't theirs. */
export async function writeContract(deps: Deps, lead: RealtyLead, unit: RealtyUnit, about: { project: RealtyProject | null; area: number | null }, terms: ContractTerms): Promise<RealtyContract | null> {
  if (unit.leadId !== null && unit.leadId !== lead.id) return null;
  // Theirs from now on: nobody else is offered it while they read.
  if (lead.unitId !== unit.id && !(await chooseUnit(deps, lead.appId, lead.id, unit.id)).ok) return null;
  if (lead.stage !== "negotiation" && lead.stage !== "won") {
    const moved = await moveLead(deps, lead.appId, lead.id, "negotiation");
    if (!moved.ok) return null;
  }
  const { commissionPercent, ...rest } = terms;
  const data: Omit<RealtyContractData, "years" | "every" | "terms"> = {
    clientName: lead.name,
    clientPhone: lead.phone,
    unit: unit.projectId === null ? (unit.title ?? unit.code) : unit.code,
    project: about.project?.name ?? null,
    place: [unit.address ?? about.project?.address, unit.city ?? about.project?.city].filter(Boolean).join("، ") || null,
    area: about.area,
    commissionPercent,
    signed: null,
  };
  const made = await deps.store.createContract(
    { ...data, ...rest, downCents: Math.min(terms.downCents, terms.priceCents), appId: lead.appId, leadId: lead.id, unitId: unit.id, agentId: lead.agentId, status: "draft", commissionCents: commissionOf(terms.priceCents, commissionPercent), commissionPaidAt: null, sentAt: null, signedAt: null },
    paymentsOf(terms),
    deps.now,
  );
  if (made) await log(deps, made, "draft");
  return made;
}

/** A draft, or one sent and not signed yet, written again; the client has to be sent it again. */
export async function rewriteContract(deps: Deps, contract: RealtyContract, terms: ContractTerms): Promise<boolean> {
  const patch: RealtyContractPatch = { ...terms, downCents: Math.min(terms.downCents, terms.priceCents), commissionCents: commissionOf(terms.priceCents, terms.commissionPercent), status: "draft", sentAt: null };
  return deps.store.moveContract(contract.appId, contract.id, ["draft", "sent"], patch, deps.now, paymentsOf(terms));
}

const log = (deps: Deps, contract: RealtyContract, status: RealtyContractStatus) =>
  contract.leadId === null ? null : deps.store.addEvent({ appId: contract.appId, leadId: contract.leadId, kind: "contract", by: deps.by, text: null, data: { contract: { number: contract.number, status }, unit: contract.unit }, createdAt: deps.now });

export async function sendContract(deps: Deps, contract: RealtyContract): Promise<boolean> {
  const sent = await deps.store.moveContract(contract.appId, contract.id, ["draft"], { status: "sent", sentAt: deps.now }, deps.now);
  if (sent) await log(deps, contract, "sent");
  return sent;
}

/** `gone`: it was changed or cancelled meanwhile. `taken`: the unit went to someone else. */
export async function signContract(deps: Deps, contract: RealtyContract, signed: NonNullable<RealtyContractData["signed"]>): Promise<"ok" | "gone" | "taken"> {
  if (contract.leadId !== null) {
    // The contract's unit, whatever they were shown since.
    if (contract.unitId !== null && !(await chooseUnit(deps, contract.appId, contract.leadId, contract.unitId)).ok) return "taken";
    const won = await moveLead(deps, contract.appId, contract.leadId, "won");
    if (!won.ok && won.reason === "taken") return "taken";
  }
  // In the app only what was sent can be signed; on paper, a draft too.
  const done = await deps.store.moveContract(contract.appId, contract.id, signed.by === "app" ? ["sent"] : ["draft", "sent"], { status: "signed", signedAt: deps.now, signed }, deps.now);
  if (!done) return "gone";
  await log(deps, contract, "signed");
  return "ok";
}

export async function cancelContract(deps: Deps, contract: RealtyContract): Promise<boolean> {
  const done = await deps.store.moveContract(contract.appId, contract.id, ["draft", "sent", "signed"], { status: "cancelled" }, deps.now);
  // Read again: its client may be gone since.
  const now = done ? await deps.store.getContract(contract.appId, contract.id) : null;
  if (now) await log(deps, now, "cancelled");
  return done;
}

/** What a new contract starts with: the unit's price, the project's plan, the office's terms. */
export function startingTerms(unit: RealtyUnit, project: RealtyProject | null, settings: RealtySettings, today: string): ContractTerms {
  const price = unit.priceCents ?? 0;
  const plan = project?.plan;
  return { priceCents: price, downCents: plan ? Math.round((price * plan.downPercent) / 10_000) * 100 : price, years: plan?.years ?? 0, every: plan?.every ?? 3, startsOn: today, commissionPercent: settings.contracts.commissionPercent, terms: settings.contracts.terms };
}
