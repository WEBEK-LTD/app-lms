import type { ClientRow, DataStore } from "../data/store";
import type { Client, User } from "../data/types";
import { hmacSha256, randomToken, safeEqual, sha256Hex } from "../crypto/tokens";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import { contractsOfAccount } from "./account";
import { countsAsContract, everyoneFrom, processContractSync, subscribersWithoutContract } from "./auto";
import { markOpened, type ContractDeps, type SigningView } from "./service";
import { accountServices, demoAccountId, signsWithYallapp } from "./services";
import type { Contract } from "./types";

/**
 * 315 The contract in Yallapp Business (the owner, 30 December 2026): a
 * client sees the contract waiting for their signature in the app and signs
 * it there, with the website's own steps (the code sent to their email,
 * their name, "I have read and agree" and a signature). A subscriber
 * without one gets theirs made when they open the app (317.13 once the day
 * the team has to mark who needs none is over: lib/contracts/auto.ts). For a week from
 * the first time it is shown the app works as always; then it opens only to
 * the contract until it is signed. Only the account's owner signs, so only
 * they are asked: the people of their team keep working.
 *
 * The count starts when the contract is first shown and stops when it is
 * signed (`contracts.app_shown_at`); a new version of a contract not signed
 * yet doesn't start it again, one after a signed version does.
 */

export const CONTRACT_APP_DAYS = 7;
const DAY = 86_400_000;

export function contractDueAt(contract: Pick<Contract, "appShownAt">): Date | null {
  return contract.appShownAt ? new Date(contract.appShownAt.getTime() + CONTRACT_APP_DAYS * DAY) : null;
}

/** Waiting for the client: sent, and its newest version not signed. */
export const isWaiting = (c: Pick<Contract, "status" | "cancelledAt" | "accountDeletedAt">): boolean => !c.cancelledAt && !c.accountDeletedAt && (c.status === "sent" || c.status === "opened" || c.status === "new_version");

/** Where a contract stands in the app, for the team: signed, not shown yet, shown (with its last day), or late (the app is closed). */
export type InAppState = "signed" | "not_shown" | "shown" | "late" | "none";

export function inAppState(c: Pick<Contract, "status" | "cancelledAt" | "accountDeletedAt" | "appShownAt">, now: Date): InAppState {
  if (c.status === "signed") return "signed";
  if (!isWaiting(c)) return "none";
  const due = contractDueAt(c);
  return !due ? "not_shown" : due.getTime() <= now.getTime() ? "late" : "shown";
}

async function viewOf(deps: ContractDeps, contract: Contract): Promise<SigningView | null> {
  const versions = await deps.store.listContractVersions(contract.id);
  const latest = versions.at(-1);
  if (!latest || (latest.status !== "sent" && latest.status !== "opened")) return null;
  return { contract, version: latest, latest, signature: null, state: "sign" };
}

/** The contract this account's owner has to sign now; null when there is none, or 317.13 the account has none to sign (an agency's client, a free or a test account). */
export async function contractWaiting(deps: ContractDeps, clientId: string, owner: Pick<User, "email" | "emailVerifiedAt">): Promise<SigningView | null> {
  for (const c of await contractsOfAccount(deps.store, clientId, owner)) {
    const view = isWaiting(c) ? await viewOf(deps, c) : null;
    if (view) return (await asksToSign(deps.store, clientId)) ? view : null;
  }
  return null;
}

export async function asksToSign(store: DataStore, clientId: string): Promise<boolean> {
  const client = await store.getClientById(clientId);
  return client !== null && signsWithYallapp(client, await demoAccountId(store));
}

async function everyoneGetsTheirs(store: DataStore, now: Date): Promise<boolean> {
  const from = await everyoneFrom(store, now);
  return from !== null && from.getTime() <= now.getTime();
}

/** The same as the app opens: a subscriber without one gets it made (once everyone's go), and the week starts. */
export async function showContract(deps: ContractDeps, client: Pick<Client, "id">, owner: Pick<User, "email" | "emailVerifiedAt">, who: { ip: string; userAgent: string }): Promise<SigningView | null> {
  const { store, now } = deps;
  let view = await contractWaiting(deps, client.id, owner);
  // None at all (nor an automatic one the team cancelled): theirs is made now from their services, and sent to their email too.
  if (!view && !(await store.listContracts({ clientId: client.id })).some(countsAsContract) && (await accountServices(store, client.id, now)) && (await everyoneGetsTheirs(store, now))) {
    // Two phones opening at once make one, and a failure isn't tried at every start.
    if ((await hitRateLimit(store, RATE_LIMITS.contractInApp, client.id, now)).allowed) {
      await processContractSync(deps, client.id);
      view = await contractWaiting(deps, client.id, owner);
    }
  }
  if (!view) return null;
  if (!view.contract.appShownAt) {
    await store.updateContract(view.contract.id, { appShownAt: now });
    view = { ...view, contract: { ...view.contract, appShownAt: now } };
  }
  await markOpened(deps, view, who);
  return view;
}

/** Signed in the app: the emailed link goes on opening the signed copy, as a new one (only its hash was kept). */
export async function linkOfSigned(deps: Pick<ContractDeps, "store">, versionId: string): Promise<string> {
  const token = randomToken(32);
  await deps.store.moveContractVersion(versionId, ["signed"], { tokenHash: sha256Hex(token) });
  return token;
}

/* A signed version's PDF, opened by the phone's browser, which has no session: for one version and 15 minutes. */

const PDF_SECONDS = 15 * 60;
const PDF = /^yc1\.([0-9a-f-]{36})\.(\d{1,4})\.(\d{1,12})\.([A-Za-z0-9_-]{43})$/;
const pdfKey = (secret: string) => hmacSha256(secret, "contract-pdf-link");

export function contractPdfLink(deps: Pick<ContractDeps, "secret" | "baseUrl" | "now">, contractId: string, version: number): string {
  const payload = `yc1.${contractId}.${version}.${Math.floor(deps.now.getTime() / 1000) + PDF_SECONDS}`;
  return `${deps.baseUrl}/api/in-app/contract?t=${payload}.${hmacSha256(pdfKey(deps.secret), payload)}`;
}

export function readContractPdfLink(token: string | null, secret: string, now: Date): { contractId: string; version: number } | null {
  const match = PDF.exec(token ?? "");
  if (!match) return null;
  const [, contractId, version, expires, signature] = match as unknown as [string, string, string, string, string];
  if (!safeEqual(signature, hmacSha256(pdfKey(secret), `yc1.${contractId}.${version}.${expires}`)) || Number(expires) * 1000 <= now.getTime()) return null;
  return { contractId, version: Number(version) };
}

/* ------------------------------------------------------------ who signed and who didn't, for the team */

export type ContractRowState = Exclude<InAppState, "none"> | "no_contract";
export const CONTRACT_ROW_STATES: readonly ContractRowState[] = ["late", "shown", "not_shown", "no_contract", "signed"];

export interface ContractRow {
  state: ContractRowState;
  clientId: string | null;
  contractId: string | null;
  number: string | null;
  name: string;
  email: string;
  shownAt: Date | null;
  dueAt: Date | null;
  signedAt: Date | null;
}

/** Everyone with a contract sent, and the subscribers without one yet: who is late first, who signed last. */
export async function contractRows(store: DataStore, now: Date, missing?: readonly ClientRow[]): Promise<ContractRow[]> {
  const [all, without] = await Promise.all([store.listContracts({ limit: 100_000 }), missing ?? subscribersWithoutContract(store, now)]);
  const rows: ContractRow[] = all.flatMap((c) => {
    const state = inAppState(c, now);
    return state === "none" ? [] : [{ state, clientId: c.clientId, contractId: c.id, number: c.number, name: c.companyName, email: c.recipientEmail, shownAt: c.appShownAt ?? null, dueAt: contractDueAt(c), signedAt: state === "signed" ? c.updatedAt : null }];
  });
  for (const { client, user } of without) rows.push({ state: "no_contract", clientId: client.id, contractId: null, number: null, name: user.name, email: user.email, shownAt: null, dueAt: null, signedAt: null });
  const when = (r: ContractRow) => r.signedAt?.getTime() ?? -(r.dueAt?.getTime() ?? 0);
  return rows.sort((a, b) => CONTRACT_ROW_STATES.indexOf(a.state) - CONTRACT_ROW_STATES.indexOf(b.state) || when(b) - when(a) || a.name.localeCompare(b.name));
}
