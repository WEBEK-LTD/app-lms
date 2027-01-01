import { trialTime } from "../billing/plan-change";
import type { ClientRow, DataStore } from "../data/store";
import type { Client, PlanPayment } from "../data/types";
import { contractSyncDebounceMinutes } from "../env";
import { clearPlatformSettingsCache, platformSetting } from "../settings/platform";
import { cancelContract, changeContract, CONTRACT_REFUSALS, createContract, ensureDefaultTemplates, newestTemplates, partyReady, sendContract, yallappParty, type ContractDeps } from "./service";
import { DEFAULT_TEMPLATE_FAMILY } from "./default-templates";
import { accountServices, demoAccountId, servicesFields, servicesKey, signsWithYallapp, type AccountServices } from "./services";
import type { Contract } from "./types";

/**
 * 254 Automatic contracts for subscribers. A confirmed payment (by card, a
 * coupon or a bank transfer), a plan the team gives by hand (317.13), and
 * the daily job, ask for the account's contract to be brought up to date (`requestContractSync`); it is done a
 * short time later (CONTRACT_SYNC_DEBOUNCE_MINUTES, 10 by default), so
 * changes in a row make one version:
 *
 * - an account with a plan and no automatic contract gets one, made
 *   from its services and sent to its owner at once;
 * - when its services changed (a plan, a period, an app on a paid plan, an
 *   add-on or a Yalla product; not a plain renewal) a new version is made
 *   and sent, and must be signed again; the signed one stays;
 * - one automatic contract per account (a unique key): a payment's webhook
 *   and its redirect make one.
 *
 * Nothing here ever fails a payment: a request is one row; a failure is
 * kept with its error (Admin › Contracts › Needs attention) and tried again
 * an hour later, or at once with Retry.
 *
 * 317.13 Everyone gets theirs by itself (the owner, 30 December 2026):
 * whoever has a plan and no contract, however they paid and since whenever.
 * It starts a day after Yallapp's details are saved (`contractsStart`), so
 * the team has a day to mark the accounts that need none ("Not needed" in
 * Admin › Contracts: a free or a test account); "Send to everyone now"
 * doesn't wait. The daily job puts them in the same queue.
 */

const RETRY_MINUTES = 60;
const MINUTE = 60_000;
/** 317.13 How long the team has to mark the accounts that need no contract, before everyone gets theirs. */
export const CONTRACTS_WAIT_HOURS = 24;

/**
 * 317.13 Since when contracts go by themselves: the first time Yallapp's
 * details were there to use, written down then. Details saved before this
 * existed count from the first look after its deploy. Null: no details yet.
 */
export async function contractsStart(store: DataStore, now: Date): Promise<Date | null> {
  if (!partyReady(await yallappParty(store))) return null;
  // Read afresh a moment ago with the details.
  const saved = await platformSetting(store, "contractsStart");
  if (saved) return new Date(saved.value.at);
  await store.setPlatformSetting("contractsStart", { at: now.toISOString() }, "system", now);
  clearPlatformSettingsCache();
  return now;
}

/** 317.13 When whoever has none gets theirs by itself: a day after the start; null before Yallapp's details are saved. */
export async function everyoneFrom(store: DataStore, now: Date): Promise<Date | null> {
  const start = await contractsStart(store, now);
  return start ? new Date(start.getTime() + CONTRACTS_WAIT_HOURS * 60 * MINUTE) : null;
}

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
  if (existing && !force) {
    const latest = (await store.listContractVersions(existing.id)).at(-1);
    if (latest && latest.status !== "draft" && (latest.servicesKey === key || latest.servicesKey === (await keyWithoutOldGifts(store, services, now)))) return "unchanged";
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

/**
 * 317.13 The key as it was before plans given by hand counted: an account
 * that signed for its paid app isn't sent a new version only because
 * another app's plan, given before that, is counted now. The next version
 * has it, and a plan given since makes one.
 */
async function keyWithoutOldGifts(store: DataStore, services: AccountServices, now: Date): Promise<string | null> {
  const start = await contractsStart(store, now);
  const apps = services.apps.filter((a) => !(a.givenAt && start && a.givenAt.getTime() < start.getTime()));
  return apps.length && apps.length < services.apps.length ? servicesKey({ ...services, apps }) : null;
}

/** The frequent job: the accounts due now, a few at a time. */
export async function runDueContractSyncs(deps: ContractDeps, limit = 20): Promise<Record<SyncOutcome, number>> {
  const counts: Record<SyncOutcome, number> = { created: 0, new_version: 0, unchanged: 0, no_subscription: 0, cancelled: 0, failed: 0 };
  for (const row of await deps.store.listDueContractSyncs(deps.now, limit)) counts[await processContractSync(deps, row.clientId)]++;
  return counts;
}

/** The daily job: every automatic contract checked against its account (a plan that ended or changed, an add-on gone), and 317.13 whoever has none gets theirs. */
export async function requestDailyContractChecks(deps: ContractDeps): Promise<number> {
  const autos = await deps.store.listContracts({ auto: true, limit: 100_000 });
  let n = 0;
  for (const c of autos) {
    if (!c.autoClientId || c.cancelledAt || c.accountDeletedAt) continue;
    await deps.store.requestContractSync(c.autoClientId, deps.now, deps.now);
    n++;
  }
  return n + (await requestMissingContracts(deps));
}

/** 317.13 Everyone with a plan and no contract, put in the queue: due now, or a day after Yallapp's details were saved. How many. */
export async function requestMissingContracts(deps: ContractDeps): Promise<number> {
  const { store, now } = deps;
  const from = await everyoneFrom(store, now);
  if (!from) return 0;
  const missing = await subscribersWithoutContract(store, now);
  for (const { client } of missing) await store.requestContractSync(client.id, from.getTime() > now.getTime() ? from : now, now);
  return missing.length;
}

/**
 * 317.13 Yallapp's details saved for the first time: the day to mark who
 * needs no contract starts, and what waited for the details (a payment's
 * contract that couldn't be made) waits that day too.
 */
export async function startContracts(deps: ContractDeps): Promise<void> {
  const { store, now } = deps;
  for (const row of await store.listContractSyncs()) await store.deleteContractSync(row.clientId);
  await contractsStart(store, now);
  await requestDailyContractChecks(deps);
}

/** 317.13 Whether a contract stands in the way of a new automatic one: any that isn't cancelled, and the automatic one the team cancelled. */
export function countsAsContract(c: Pick<Contract, "autoClientId" | "cancelledAt">): boolean {
  return c.autoClientId !== null || !c.cancelledAt;
}

/** 317.13 Whether an account as the admin's list reads it has a plan running and a contract to sign. */
export function isSubscriber(row: Pick<ClientRow, "client" | "apps">, demoId: string | null, now: Date): boolean {
  return row.client.status === "active" && signsWithYallapp(row.client, demoId) && row.apps.some((a) => a.license !== null && a.license.expiresAt.getTime() > now.getTime());
}

/**
 * Accounts with a plan today, paid or given by hand, and no contract: they
 * get theirs by themselves, the longest with us first. And the ones the
 * team marked "Not needed".
 */
export async function accountsForContracts(store: DataStore, now: Date): Promise<{ missing: ClientRow[]; notNeeded: ClientRow[] }> {
  const [rows, contracts, demoId, trials] = await Promise.all([
    store.listClients({ filter: "all", now }),
    store.listContracts({ limit: 100_000 }),
    demoAccountId(store),
    store.listPlanPayments({ status: "paid", trial: true, deleted: "with", limit: 100_000 }),
  ]);
  // 320 In its free trial, where nothing was paid: its contract goes with the first charge.
  const until = new Map(trials.map((p) => [`${p.clientId}:${p.appId ?? ""}`, trialTime(p)!.until.getTime()]));
  const started = (row: ClientRow): ClientRow => (until.size ? { ...row, apps: row.apps.filter((a) => !a.license || a.license.expiresAt.getTime() > (until.get(`${row.client.id}:${a.license.appId ?? ""}`) ?? 0)) } : row);
  const have = new Set(contracts.filter(countsAsContract).map((c) => c.clientId));
  return {
    missing: rows.filter((row) => !have.has(row.client.id) && isSubscriber(started(row), demoId, now)).reverse(),
    notNeeded: rows.filter((row) => row.client.contractChoice === "not_needed"),
  };
}

export async function subscribersWithoutContract(store: DataStore, now: Date): Promise<ClientRow[]> {
  return (await accountsForContracts(store, now)).missing;
}

/** The owner's button: each of them asked for now, without waiting for the day; the first ones are made at once, the rest by the frequent job. */
export async function sendToCurrentSubscribers(deps: ContractDeps, budget = 10): Promise<{ requested: number; done: number }> {
  const missing = await subscribersWithoutContract(deps.store, deps.now);
  let done = 0;
  for (const { client } of missing) await deps.store.requestContractSync(client.id, deps.now, deps.now);
  for (const { client } of missing.slice(0, budget)) if ((await processContractSync(deps, client.id)) !== "failed") done++;
  return { requested: missing.length, done };
}

/**
 * 317.13 The tick "Send them the contract to sign" where the team gives a
 * plan by hand: whether it starts on; null where it isn't shown (the account
 * has paid on the platform, so theirs goes anyway, or never signs with us).
 */
export async function contractTick(store: DataStore, client: Client): Promise<boolean | null> {
  if (client.agencyId || client.id === (await demoAccountId(store))) return null;
  const paid = await store.listPlanPayments({ clientId: client.id, status: "paid", deleted: "with", limit: 1000 });
  // 320 A free trial isn't a payment.
  if (paid.some((p) => (p.purpose ?? "plan") === "plan" && !p.agencyId && !p.trialDays)) return null;
  return client.contractChoice !== "not_needed";
}

/**
 * 317.13 An account the team marked "Not needed" that pays for its first
 * plan: it's a customer now, so theirs goes like everyone's. One that had
 * paid before it was marked stays as the team left it, and a coupon that
 * makes the plan free isn't a payment.
 */
export async function neededOncePaid(store: DataStore, clientId: string, payment: Pick<PlanPayment, "id" | "amountCents">, now: Date): Promise<boolean> {
  const client = await store.getClientById(clientId);
  if (client?.contractChoice !== "not_needed" || payment.amountCents <= 0) return false;
  const paid = await store.listPlanPayments({ clientId, status: "paid", deleted: "with", limit: 1000 });
  if (paid.some((p) => p.id !== payment.id && p.amountCents > 0 && (p.purpose ?? "plan") === "plan" && !p.agencyId)) return false;
  await store.updateClient(clientId, { contractChoice: null }, now);
  return true;
}

/**
 * 317.13 The team's word on an account that has no contract to sign (a free
 * or a test account), or back again. "Not needed" cancels what waits for a
 * signature, so Yallapp Business never waits for it; a signed one stays.
 * The account's place is left free for the contract it gets if it needs one
 * after all.
 */
export async function setContractNeeded(deps: Pick<ContractDeps, "store" | "now">, clientId: string, needed: boolean, actor: string): Promise<{ cancelled: string[] }> {
  const { store, now } = deps;
  await store.updateClient(clientId, { contractChoice: needed ? null : "not_needed" }, now);
  const cancelled: string[] = [];
  if (needed) return { cancelled };
  await store.deleteContractSync(clientId);
  for (const c of await store.listContracts({ clientId })) {
    if (c.cancelledAt || c.accountDeletedAt || c.status === "signed" || (c.status === "draft" && !c.autoClientId)) continue;
    await cancelContract(deps, c.id, actor, "Not needed: a free or a test account.");
    if (c.autoClientId) await store.updateContract(c.id, { autoClientId: null });
    cancelled.push(c.number);
  }
  return { cancelled };
}

/** The team's note on an automatic contract: kept, and the next version carries it. */
export async function setAutoContractNote(store: DataStore, contract: Contract, note: string): Promise<void> {
  await store.updateContract(contract.id, { note: note.trim().slice(0, 1000) || null });
}
