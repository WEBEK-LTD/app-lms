import type { RealtyStore } from "./store";
import { REALTY_OPEN_STAGES, type RealtyAgentLoad, type RealtyCallResult, type RealtyLead, type RealtyLeadInput, type RealtyLeadPatch, type RealtySettings, type RealtySource, type RealtyStage, type RealtyUnitStatus, type RealtyWish } from "./types";

/**
 * 309 The office's work with its clients. Whatever is done to a client is
 * kept in their history, and the unit they are taking follows them: reserved
 * in negotiation, sold when won, free again when they go back or are lost. A
 * unit is always taken before the client is changed, and taking one that is
 * already theirs does nothing, so doing it again after a failure is safe.
 */

export const EMPTY_WISH: RealtyWish = { purpose: null, budgetMinCents: null, budgetMaxCents: null, bedrooms: null, areaMin: null, city: null, projectIds: [], note: null };

export const isOpenStage = (stage: RealtyStage) => (REALTY_OPEN_STAGES as readonly RealtyStage[]).includes(stage);

/** Who gets the next client. `present`: the team members who can still work on the app. */
export function nextAgent(rule: RealtySettings["leads"], loads: RealtyAgentLoad[], present: ReadonlySet<string>): string | null {
  const here = loads.filter((l) => rule.agents.includes(l.agentId) && present.has(l.agentId)).sort((a, b) => rule.agents.indexOf(a.agentId) - rule.agents.indexOf(b.agentId));
  if (rule.assign === "manual" || here.length === 0) return null;
  const waited = (l: RealtyAgentLoad) => l.lastAssignedAt?.getTime() ?? -1;
  return here.sort((a, b) => (rule.assign === "fewest" ? a.open - b.open : 0) || waited(a) - waited(b))[0]!.agentId;
}

/** A new client nobody has contacted in the time the office gave itself. */
export function isLate(lead: Pick<RealtyLead, "stage" | "firstContactAt" | "createdAt">, lateMinutes: number, now: Date): boolean {
  return lead.stage === "new" && lead.firstContactAt === null && now.getTime() - lead.createdAt.getTime() > lateMinutes * 60_000;
}

export interface Deps {
  store: RealtyStore;
  now: Date;
  /** The team member doing it (`users.id`), or null for the app itself. */
  by: string | null;
}

export interface NewLead {
  appId: string;
  name: string;
  phone: string | null;
  email?: string | null;
  source: RealtySource;
  wish?: Partial<RealtyWish>;
  unitId?: number | null;
  userId?: number | null;
  /** Chosen by whoever adds them; left out: by the office's rule. */
  agentId?: string | null;
  note?: string | null;
  sample?: boolean;
}

/** Adds a client, or adds what they asked to the open client with the same phone. */
export async function addLead({ store, now, by }: Deps, input: NewLead, settings: RealtySettings, present: ReadonlySet<string>): Promise<{ lead: RealtyLead; existed: boolean }> {
  const agentId = input.agentId !== undefined ? input.agentId : nextAgent(settings.leads, await store.agentLoads(input.appId, settings.leads.agents), present);
  const unit = input.unitId ? await store.getUnit(input.appId, input.unitId) : null;
  const row: RealtyLeadInput = {
    appId: input.appId,
    userId: input.userId ?? null,
    name: input.name,
    phone: input.phone,
    email: input.email ?? null,
    source: input.source,
    stage: "new",
    agentId,
    assignedAt: agentId ? now : null,
    unitId: unit?.id ?? null,
    nextAt: null,
    firstContactAt: null,
    lastContactAt: null,
    closedAt: null,
    wish: { ...EMPTY_WISH, ...input.wish },
    lostReason: null,
    sample: input.sample ?? false,
  };
  const { lead, existed } = await store.createLead(row, now);
  await store.addEvent({ appId: input.appId, leadId: lead.id, kind: existed ? "asked" : "created", by, text: input.note?.trim() || null, data: { source: input.source, ...(unit ? { unitId: unit.id, unit: unit.code } : {}), ...(existed ? {} : { agentId }) }, createdAt: now });
  if (!existed) return { lead, existed };
  // They asked again: at the top of the list, and with their account when they have one now.
  const patch: RealtyLeadPatch = { userId: lead.userId ?? row.userId, email: lead.email ?? row.email, ...(lead.unitId === null && unit && lead.stage !== "negotiation" ? { unitId: unit.id } : {}) };
  return { lead: (await store.updateLead(input.appId, lead.id, patch, now)) ?? lead, existed };
}

export type LeadResult = { ok: true; lead: RealtyLead } | { ok: false; reason: "gone" | "taken" };

/** What a client at this stage has of their unit. */
const holdOf = (stage: RealtyStage): RealtyUnitStatus | null => (stage === "won" ? "sold" : stage === "negotiation" ? "reserved" : null);

async function take({ store, now }: Deps, lead: RealtyLead, unitId: number, status: RealtyUnitStatus): Promise<boolean> {
  return (await store.moveUnit(lead.appId, unitId, { statuses: ["available", "held"], leadId: null }, { status, leadId: lead.id }, now)) || store.moveUnit(lead.appId, unitId, { statuses: ["reserved", "sold"], leadId: lead.id }, { status, leadId: lead.id }, now);
}
const release = ({ store, now }: Deps, lead: RealtyLead, unitId: number) => store.moveUnit(lead.appId, unitId, { statuses: ["reserved", "sold"], leadId: lead.id }, { status: "available", leadId: null }, now);

/** Moves a client to a stage, and their unit with them. */
export async function moveLead(deps: Deps, appId: string, id: number, to: RealtyStage, options: { lostReason?: string | null } = {}): Promise<LeadResult> {
  const { store, now, by } = deps;
  const lead = await store.getLead(appId, id);
  if (!lead) return { ok: false, reason: "gone" };
  if (lead.stage === to) return { ok: true, lead };
  const hold = holdOf(to);
  if (lead.unitId !== null && hold && !(await take(deps, lead, lead.unitId, hold))) return { ok: false, reason: "taken" };
  const contacted = to !== "new" && to !== "lost" && lead.firstContactAt === null;
  const saved = await store.updateLead(appId, id, { stage: to, closedAt: isOpenStage(to) ? null : now, lostReason: to === "lost" ? (options.lostReason?.trim() || null) : null, ...(isOpenStage(to) ? {} : { nextAt: null }), ...(contacted ? { firstContactAt: now, lastContactAt: now } : {}) }, now);
  if (!saved) return { ok: false, reason: "gone" };
  if (lead.unitId !== null && !hold) await release(deps, lead, lead.unitId);
  await store.addEvent({ appId, leadId: id, kind: "stage", by, text: to === "lost" ? saved.lostReason : null, data: { from: lead.stage, to }, createdAt: now });
  return { ok: true, lead: saved };
}

/** The unit a client is taking (null: none any more). */
export async function chooseUnit(deps: Deps, appId: string, id: number, unitId: number | null): Promise<LeadResult> {
  const { store, now, by } = deps;
  const lead = await store.getLead(appId, id);
  const unit = unitId === null ? null : await store.getUnit(appId, unitId);
  if (!lead || (unitId !== null && !unit)) return { ok: false, reason: "gone" };
  if (lead.unitId === unitId) return { ok: true, lead };
  const hold = holdOf(lead.stage);
  if (unit && (hold ? !(await take(deps, lead, unit.id, hold)) : unit.leadId !== null && unit.leadId !== id)) return { ok: false, reason: "taken" };
  const saved = await store.updateLead(appId, id, { unitId }, now);
  if (!saved) return { ok: false, reason: "gone" };
  if (lead.unitId !== null) await release(deps, lead, lead.unitId);
  await store.addEvent({ appId, leadId: id, kind: "unit", by, text: null, data: { unitId, ...(unit ? { unit: unit.code } : {}) }, createdAt: now });
  return { ok: true, lead: saved };
}

export interface Contact {
  kind: "call" | "whatsapp" | "note";
  result?: RealtyCallResult | null;
  text?: string | null;
  /** The next follow-up; left out: as it was. */
  nextAt?: Date | null;
}

/** What was said, and when to talk next. Talking to a new client makes them a contacted one; a call nobody answered only counts as trying. */
export async function logContact(deps: Deps, appId: string, id: number, contact: Contact): Promise<LeadResult> {
  const { store, now, by } = deps;
  const lead = await store.getLead(appId, id);
  if (!lead) return { ok: false, reason: "gone" };
  const spoke = contact.kind !== "note";
  const reached = spoke && contact.result !== "no_answer";
  const saved = await store.updateLead(
    appId,
    id,
    { ...(spoke ? { firstContactAt: lead.firstContactAt ?? now, lastContactAt: now } : {}), ...(contact.nextAt !== undefined ? { nextAt: contact.nextAt } : {}), ...(reached && lead.stage === "new" ? { stage: "contacted" as const } : {}) },
    now,
  );
  if (!saved) return { ok: false, reason: "gone" };
  await store.addEvent({ appId, leadId: id, kind: contact.kind, by, text: contact.text?.trim() || null, data: { ...(contact.result ? { result: contact.result } : {}), ...(contact.nextAt !== undefined ? { nextAt: contact.nextAt?.toISOString() ?? null } : {}) }, createdAt: now });
  return { ok: true, lead: saved };
}

/** Gives a client to a team member (null: to nobody). */
export async function assignLead({ store, now, by }: Deps, appId: string, id: number, agentId: string | null): Promise<LeadResult> {
  const lead = await store.getLead(appId, id);
  if (!lead) return { ok: false, reason: "gone" };
  if (lead.agentId === agentId) return { ok: true, lead };
  const saved = await store.updateLead(appId, id, { agentId, assignedAt: agentId ? now : null }, now);
  if (!saved) return { ok: false, reason: "gone" };
  await store.addEvent({ appId, leadId: id, kind: "assigned", by, text: null, data: { agentId }, createdAt: now });
  return { ok: true, lead: saved };
}

/** Deletes a client with their history. Their reserved unit is free again; one they bought stays sold. */
export async function removeLead(deps: Deps, appId: string, id: number): Promise<void> {
  const lead = await deps.store.getLead(appId, id);
  if (!lead) return;
  if (lead.unitId !== null) {
    if (lead.stage === "won") await deps.store.moveUnit(appId, lead.unitId, { statuses: ["sold"], leadId: id }, { status: "sold", leadId: null }, deps.now);
    else await release(deps, lead, lead.unitId);
  }
  await deps.store.deleteLead(appId, id);
}
