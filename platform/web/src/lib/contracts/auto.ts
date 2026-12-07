import type { DataStore } from "../data/store";
import { contractSyncDebounceMinutes } from "../env";
import { changeContract, CONTRACT_REFUSALS, createContract, ensureDefaultTemplates, newestTemplates, partyReady, sendContract, yallappParty, type ContractDeps } from "./service";
import { DEFAULT_TEMPLATE_FAMILY } from "./default-templates";
import { accountServices, servicesFields, servicesKey } from "./services";
import type { Contract } from "./types";

/**
 * 254 Automatic contracts for subscribers. A confirmed payment (by card, a
 * coupon or a bank transfer), and the daily job, ask for the account's
 * contract to be brought up to date (`requestContractSync`); it is done a
 * short time later (CONTRACT_SYNC_DEBOUNCE_MINUTES, 10 by default), so
 * changes in a row make one version:
 *
 * - an account with a paid plan and no automatic contract gets one, made
 *   from its services and sent to its owner at once;
 * - when its services changed (a plan, a period, an app on a paid plan, an
 *   add-on or a Yalla product; not a plain renewal) a new version is made
 *   and sent, and must be signed again; the signed one stays;
 * - one automatic contract per account (a unique key): a payment's webhook
 *   and its redirect make one.
 *
 * Nothing here ever fails a payment: a request is one row; a failure is
 * kept with its error (Admin › Contracts › Needs attention) and tried again
 * an hour later, or at once with Retry. Existing subscribers get nothing
 * on a deploy: the owner sends theirs from Admin › Contracts.
 */

const RETRY_MINUTES = 60;
const MINUTE = 60_000;

/** Asks for the account's automatic contract to be made or brought up to date. Never throws. */
export async function requestContractSync(deps: ContractDeps, clientId: string, options: { process?: boolean } = {}): Promise<void> {
  try {
    const debounce = contractSyncDebounceMinutes();
    await deps.store.requestContractSync(clientId, new Date(deps.now.getTime() + debounce * MINUTE), deps.now);
    // With no wait (tests, or the team's Retry), it is done now; never in a way that can fail the caller.
    if (debounce === 0 && options.process !== false) await processContractSync(deps, clientId);
  } catch (error) {
    console.error("[contracts] the automatic contract wasn't requested", clientId, error);
  }
}

export type SyncOutcome = "created" | "new_version" | "unchanged" | "no_subscription" | "cancelled" | "failed";

/** Brings one account's automatic contract up to date now; a failure is kept for the team. */
export async function processContractSync(deps: ContractDeps, clientId: string, options: { force?: boolean; note?: string | null } = {}): Promise<SyncOutcome> {
  const { store, now } = deps;
  try {
    const outcome = await syncNow(deps, clientId, options.force === true, options.note ?? null);
    await store.deleteContractSync(clientId);
    return outcome;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[contracts] the automatic contract failed", clientId, message);
    await store.failContractSync(clientId, message, new Date(now.getTime() + RETRY_MINUTES * MINUTE), now).catch(() => undefined);
    return "failed";
  }
}

/** `force`: a new version even when the services are the same (the team changed its note). */
async function syncNow(deps: ContractDeps, clientId: string, force: boolean, newNote: string | null): Promise<SyncOutcome> {
  const { store, now } = deps;
  const services = await accountServices(store, clientId, now);
  if (!services) return "no_subscription";
  const key = servicesKey(services);
  const existing = await store.getAutoContract(clientId);
  // The team cancelled it, or the account was deleted: nothing more.
  if (existing && (existing.cancelledAt || existing.accountDeletedAt)) return "cancelled";
  if (existing) {
    const latest = (await store.listContractVersions(existing.id)).at(-1);
    if (!force && latest?.servicesKey === key && latest.status !== "draft") return "unchanged";
  }
  if (!partyReady(await yallappParty(store))) throw new Error(CONTRACT_REFUSALS.no_party);
  await ensureDefaultTemplates(store, now);
  const template = newestTemplates(await store.listContractTemplates()).find((t) => t.family === DEFAULT_TEMPLATE_FAMILY && t.lang === services.lang);
  if (!template) throw new Error(`No ${services.lang} template of the service agreement.`);
  const note = existing?.note ?? (newNote?.trim() || null);
  const fields = await servicesFields(store, services, note);
  if (!existing) {
    const contract = await createContract(deps, { template, clientId, recipientEmail: services.ownerEmail, fields, actor: "system", auto: { clientId, servicesKey: key, note } });
    const sent = await sendContract(deps, contract.id, "system");
    // Made a moment before by the same payment's other confirmation, and sent then.
    if (!sent.ok && sent.reason !== "nothing_to_send") throw new Error(CONTRACT_REFUSALS[sent.reason]);
    return "created";
  }
  const changed = await changeContract(deps, existing.id, { fields, recipientEmail: services.ownerEmail, template, actor: "system", servicesKey: key });
  if (!changed.ok) throw new Error(CONTRACT_REFUSALS[changed.reason]);
  // A draft (never sent, e.g. made while Yallapp's details were missing) is sent now.
  if (!changed.newVersion) {
    const sent = await sendContract(deps, existing.id, "system");
    if (!sent.ok) throw new Error(CONTRACT_REFUSALS[sent.reason]);
    return "created";
  }
  return "new_version";
}

/** The frequent job: the accounts due now, a few at a time. */
export async function runDueContractSyncs(deps: ContractDeps, limit = 20): Promise<Record<SyncOutcome, number>> {
  const counts: Record<SyncOutcome, number> = { created: 0, new_version: 0, unchanged: 0, no_subscription: 0, cancelled: 0, failed: 0 };
  for (const row of await deps.store.listDueContractSyncs(deps.now, limit)) counts[await processContractSync(deps, row.clientId)]++;
  return counts;
}

/** The daily job: every automatic contract checked against its account (a plan that ended or changed, an add-on gone). */
export async function requestDailyContractChecks(deps: ContractDeps): Promise<number> {
  const autos = await deps.store.listContracts({ auto: true, limit: 100_000 });
  let n = 0;
  for (const c of autos) {
    if (!c.autoClientId || c.cancelledAt || c.accountDeletedAt) continue;
    await deps.store.requestContractSync(c.autoClientId, deps.now, deps.now);
    n++;
  }
  return n;
}

/**
 * Accounts with a paid plan today and no contract (automatic or the team's,
 * not cancelled): the owner sends theirs with one button.
 */
export async function subscribersWithoutContract(store: DataStore, now: Date): Promise<string[]> {
  const paid = await store.listPlanPayments({ status: "paid", limit: 100_000 });
  const clientIds = [...new Set(paid.filter((p) => (p.purpose ?? "plan") === "plan").map((p) => p.clientId))];
  const out: string[] = [];
  for (const clientId of clientIds) {
    const contracts = await store.listContracts({ clientId });
    if (contracts.some((c) => !c.cancelledAt)) continue;
    if (await accountServices(store, clientId, now)) out.push(clientId);
  }
  return out;
}

/** The owner's button: each of them asked for now; the first ones are made at once, the rest by the frequent job. */
export async function sendToCurrentSubscribers(deps: ContractDeps, budget = 10): Promise<{ requested: number; done: number }> {
  const ids = await subscribersWithoutContract(deps.store, deps.now);
  let done = 0;
  for (const [i, clientId] of ids.entries()) {
    await deps.store.requestContractSync(clientId, deps.now, deps.now);
    if (i < budget && (await processContractSync(deps, clientId)) !== "failed") done++;
  }
  return { requested: ids.length, done };
}

/** The team's note on an automatic contract: kept, and the next version carries it. */
export async function setAutoContractNote(store: DataStore, contract: Contract, note: string): Promise<void> {
  await store.updateContract(contract.id, { note: note.trim().slice(0, 1000) || null });
}
