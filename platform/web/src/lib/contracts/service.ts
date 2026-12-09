import { randomInt } from "node:crypto";
import type { Lang } from "@/i18n/config";
import { DEFAULT_CONTACT } from "../contact";
import { hmacSha256, newId, randomToken, safeEqual, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { MailAttachment } from "../email/app-mail";
import type { EmailTemplateKey, TemplateValue } from "../email/templates";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import { platformSetting } from "../settings/platform";
import { contentHash } from "./content";
import { DEFAULT_TEMPLATE_FAMILY, DEFAULT_TEMPLATES } from "./default-templates";
import { contractPdfName, contractTime, renderContractPdf } from "./pdf";
import { isSignatureMethod, signaturePng } from "./signature";
import { fillContract, placeholderValues } from "./template";
import {
  CONTRACT_FIELD_MAX,
  CONTRACT_FIELDS,
  CONTRACT_LANGS,
  type Contract,
  type ContractCode,
  type ContractEventKind,
  type ContractFields,
  type ContractParties,
  type ContractParty,
  type ContractSignature,
  type ContractStatus,
  type ContractTemplate,
  type ContractVersion,
  type SignatureMethod,
} from "./types";

/**
 * 252 Contracts: what the team and the signer can do, and nothing else.
 *
 * - The team makes a contract from a template (a draft, version 1) and may
 *   change the draft's words until it is sent. Once sent, a change is a new
 *   version, sent at once; the version before it is replaced (when not
 *   signed) or stays signed. A version's words never change once sent.
 * - The signer opens the emailed link, confirms the email with a 6-digit
 *   code (10 minutes, 5 tries, used once, rate-limited), then signs: their
 *   name and title, "I have read and agree", and a signature typed, drawn
 *   or drawn by touch. The hash of what they read is checked against the
 *   version's, and the version's own hash is computed again from its words.
 * - Nothing here blocks an app, a payment or publishing: a contract not
 *   signed only shows as such.
 */

export const CODE_MINUTES = 10;
export const CODE_MAX_ATTEMPTS = 5;
/** How long a confirmed email lets the page sign. */
export const PROOF_MINUTES = 30;
/** The cookie holding the page's proof of a confirmed email (path /contracts). */
export const PROOF_COOKIE = "yallapp_contract_proof";

/**
 * How long an account's contracts are kept after the account is deleted
 * (the owner, 5 December 2026); then the daily job deletes them, with their
 * versions, signatures, codes and history.
 */
export const CONTRACT_KEEP_DAYS = 90;

/** The statuses "Not signed" filters on. */
export const NOT_SIGNED: readonly ContractStatus[] = ["draft", "sent", "opened", "new_version"];

export type Mail = (key: EmailTemplateKey, to: string, values: Record<string, TemplateValue>, options: { lang?: Lang; attachments?: MailAttachment[] }) => Promise<unknown>;

export interface ContractDeps {
  store: DataStore;
  now: Date;
  /** The secret the email codes are hashed with (SIGNING_SECRET). */
  secret: string;
  /** yallapp.com.tr, for the links. */
  baseUrl: string;
  mail: Mail;
}

const EMPTY_PARTY: ContractParty = { name: "", registration: "", address: "", email: "" };

/** Yallapp's side as the team saved it (Admin › Contracts › Yallapp's details); empty until then. */
export async function yallappParty(store: DataStore): Promise<ContractParty> {
  const saved = (await platformSetting(store, "contractParty", { fresh: true }))?.value;
  return saved ? { ...EMPTY_PARTY, ...saved } : EMPTY_PARTY;
}

/** Whether Yallapp's name and registration are saved: a contract isn't sent without them. */
export function partyReady(party: ContractParty): boolean {
  return party.name.trim() !== "" && party.registration.trim() !== "";
}

/**
 * The starting templates, once, when there are none of their family. A
 * lawyer reviewed their words (the owner, 5 December 2026), so they start
 * reviewed; migration 0186 marks the copies made before that.
 */
export async function ensureDefaultTemplates(store: DataStore, now: Date): Promise<void> {
  const all = await store.listContractTemplates();
  for (const lang of CONTRACT_LANGS) {
    if (all.some((t) => t.family === DEFAULT_TEMPLATE_FAMILY && t.lang === lang)) continue;
    const words = DEFAULT_TEMPLATES[lang];
    await store.createContractTemplate({ id: newId(), family: DEFAULT_TEMPLATE_FAMILY, lang, version: 1, ...words, review: "reviewed", createdBy: "system", createdAt: now });
  }
}

/** The newest version of each family and language. */
export function newestTemplates(all: ContractTemplate[]): ContractTemplate[] {
  const best = new Map<string, ContractTemplate>();
  for (const t of all) {
    const key = `${t.family}:${t.lang}`;
    const seen = best.get(key);
    if (!seen || t.version > seen.version) best.set(key, t);
  }
  return [...best.values()].sort((a, b) => a.family.localeCompare(b.family) || CONTRACT_LANGS.indexOf(a.lang as (typeof CONTRACT_LANGS)[number]) - CONTRACT_LANGS.indexOf(b.lang as (typeof CONTRACT_LANGS)[number]));
}

const NUMBER_LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** "YC-7Q2K9D": short, without letters that read alike. */
export function newContractNumber(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += NUMBER_LETTERS[randomInt(NUMBER_LETTERS.length)];
  return `YC-${out}`;
}

/** The fields, trimmed and cut to their lengths; errors by field for the form. */
export function readFields(input: Record<string, string>): { fields: ContractFields; errors: Record<string, string> } {
  const fields = {} as ContractFields;
  const errors: Record<string, string> = {};
  for (const name of CONTRACT_FIELDS) {
    const value = (input[name] ?? "").replace(/\r\n?/g, "\n").trim();
    if (value.length > CONTRACT_FIELD_MAX[name]) errors[name] = `At most ${CONTRACT_FIELD_MAX[name]} characters.`;
    fields[name] = value;
  }
  if (!fields.client_company) errors.client_company = "Enter the client's company.";
  if (!fields.service) errors.service = "Enter the service.";
  return { fields, errors };
}

/** A version's words from a template, with its hash. */
export function versionWords(input: { template: Pick<ContractTemplate, "title" | "body">; fields: ContractFields; parties: ContractParties; number: string; version: number; lang: Lang }) {
  const values = placeholderValues(input.fields, input.parties, input.number);
  const title = fillContract(input.template.title, values).slice(0, 200);
  const body = fillContract(input.template.body, values);
  const hash = contentHash({ number: input.number, version: input.version, lang: input.lang, title, body, parties: input.parties });
  return { title, body, contentHash: hash };
}

/** Whether a version's words still give its hash (nothing changed them in the database). */
export function versionIntact(contract: Pick<Contract, "number" | "lang">, v: Pick<ContractVersion, "version" | "title" | "body" | "parties" | "contentHash">): boolean {
  return contentHash({ number: contract.number, version: v.version, lang: contract.lang, title: v.title, body: v.body, parties: v.parties }) === v.contentHash;
}

/** The contract's status from its versions (the lists, the filter). */
export function contractStatusOf(versions: Pick<ContractVersion, "version" | "status">[], cancelled: boolean): ContractStatus {
  if (cancelled) return "cancelled";
  const latest = [...versions].sort((a, b) => b.version - a.version)[0];
  if (!latest) return "draft";
  const signedBefore = versions.some((v) => v.version < latest.version && v.status === "signed");
  switch (latest.status) {
    case "signed":
      return "signed";
    case "sent":
      return signedBefore ? "new_version" : "sent";
    case "opened":
      return signedBefore ? "new_version" : "opened";
    case "cancelled":
      return "cancelled";
    default:
      return signedBefore ? "signed" : "draft";
  }
}

async function event(store: DataStore, contract: Pick<Contract, "id">, kind: ContractEventKind, input: { version?: number | null; actor: string; now: Date; ip?: string | null; userAgent?: string | null; note?: string | null }): Promise<void> {
  await store.addContractEvent({
    id: newId(),
    contractId: contract.id,
    version: input.version ?? null,
    kind,
    actor: input.actor.slice(0, 191),
    ip: input.ip?.slice(0, 64) ?? null,
    userAgent: input.userAgent?.slice(0, 512) ?? null,
    note: input.note?.slice(0, 500) ?? null,
    createdAt: input.now,
  });
}

async function refreshStatus(store: DataStore, contract: Contract, now: Date): Promise<ContractStatus> {
  const versions = await store.listContractVersions(contract.id);
  const status = contractStatusOf(versions, contract.cancelledAt !== null);
  const latest = versions.at(-1)?.version ?? contract.currentVersion;
  await store.updateContract(contract.id, { status, currentVersion: latest, updatedAt: now });
  return status;
}

export function signingLink(baseUrl: string, token: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/contracts/sign/${token}`;
}

export interface NewContractInput {
  template: ContractTemplate;
  clientId: string | null;
  recipientEmail: string;
  fields: ContractFields;
  actor: string;
  /** 254 An automatic contract: the account it is for (one per account), its services' key and the team's note. */
  auto?: { clientId: string; servicesKey: string; note: string | null };
}

/**
 * A new contract: a draft, version 1, from the template's words. 254 An
 * account's automatic contract is made once: when another was made a
 * moment before (a payment's webhook and its redirect), that one is
 * returned.
 */
export async function createContract(deps: Pick<ContractDeps, "store" | "now">, input: NewContractInput): Promise<Contract> {
  const { store, now } = deps;
  const party = await yallappParty(store);
  const parties: ContractParties = { yallapp: party, client: { company: input.fields.client_company, email: input.recipientEmail.toLowerCase() } };
  const lang = input.template.lang as Lang;
  for (let attempt = 0; ; attempt++) {
    const number = newContractNumber();
    const contract: Contract = {
      id: newId(),
      number,
      clientId: input.clientId,
      companyName: input.fields.client_company,
      recipientEmail: input.recipientEmail.toLowerCase(),
      lang,
      templateId: input.template.id,
      status: "draft",
      currentVersion: 1,
      createdBy: input.actor,
      createdAt: now,
      updatedAt: now,
      cancelledAt: null,
      accountDeletedAt: null,
      autoClientId: input.auto?.clientId ?? null,
      note: input.auto?.note ?? null,
    };
    const words = versionWords({ template: input.template, fields: input.fields, parties, number, version: 1, lang });
    const version: ContractVersion = { id: newId(), contractId: contract.id, version: 1, status: "draft", ...words, fields: input.fields, parties, tokenHash: null, sentAt: null, openedAt: null, signedAt: null, createdBy: input.actor, createdAt: now, servicesKey: input.auto?.servicesKey ?? null };
    try {
      await store.createContract(contract, version);
    } catch (error) {
      const existing = input.auto ? await store.getAutoContract(input.auto.clientId) : null;
      if (existing) return existing;
      // A number taken already (rare): another one.
      if (attempt < 4) continue;
      throw error;
    }
    await event(store, contract, "created", { version: 1, actor: input.actor, now, note: `From the template "${input.template.name}" (${input.template.lang}, version ${input.template.version}).` });
    return contract;
  }
}

export type ContractRefusal = "not_found" | "cancelled" | "no_party" | "not_draft" | "nothing_to_send" | "busy";

export const CONTRACT_REFUSALS: Record<ContractRefusal, string> = {
  not_found: "That contract wasn't found.",
  cancelled: "This contract is cancelled. Nothing changed.",
  no_party: "Save Yallapp's details (name and registration) on the Contracts page before sending.",
  not_draft: "This version was sent already: a change makes a new version.",
  nothing_to_send: "There is no version waiting to be sent or signed.",
  busy: "Someone else changed this contract at the same moment. Reload the page and try again.",
};

/**
 * The team changes a contract: the draft's words while it was never sent;
 * after that a new version, sent at once (the one before it is replaced,
 * or stays signed).
 */
export async function changeContract(deps: ContractDeps, contractId: string, input: { fields: ContractFields; recipientEmail: string; template: ContractTemplate; actor: string; servicesKey?: string | null }): Promise<{ ok: true; newVersion: boolean } | { ok: false; reason: ContractRefusal }> {
  const { store, now } = deps;
  const contract = await store.getContract(contractId);
  if (!contract) return { ok: false, reason: "not_found" };
  if (contract.cancelledAt) return { ok: false, reason: "cancelled" };
  const versions = await store.listContractVersions(contract.id);
  const latest = versions.at(-1)!;
  const party = await yallappParty(store);
  const parties: ContractParties = { yallapp: party, client: { company: input.fields.client_company, email: input.recipientEmail.toLowerCase() } };
  if (latest.status === "draft") {
    const words = versionWords({ template: input.template, fields: input.fields, parties, number: contract.number, version: latest.version, lang: contract.lang });
    if (!(await store.updateDraftContractVersion(latest.id, { ...words, fields: input.fields, parties }))) return { ok: false, reason: "busy" };
    await store.updateContract(contract.id, { updatedAt: now });
    await syncContractHead(store, contract, input);
    await event(store, contract, "edited", { version: latest.version, actor: input.actor, now });
    return { ok: true, newVersion: false };
  }
  if (!partyReady(party)) return { ok: false, reason: "no_party" };
  const number = latest.version + 1;
  const words = versionWords({ template: input.template, fields: input.fields, parties, number: contract.number, version: number, lang: contract.lang });
  const token = randomToken(32);
  const version: ContractVersion = { id: newId(), contractId: contract.id, version: number, status: "sent", ...words, fields: input.fields, parties, tokenHash: sha256Hex(token), sentAt: now, openedAt: null, signedAt: null, createdBy: input.actor, createdAt: now, servicesKey: input.servicesKey ?? latest.servicesKey };
  if (!(await store.createContractVersion(version))) return { ok: false, reason: "busy" };
  // The version before it can't be signed any more (a signed one stays signed).
  await store.moveContractVersion(latest.id, ["sent", "opened", "draft"], { status: "superseded" });
  await syncContractHead(store, contract, input);
  await refreshStatus(store, { ...contract, recipientEmail: input.recipientEmail.toLowerCase() }, now);
  await event(store, contract, "new_version", { version: number, actor: input.actor, now, note: `Replaces version ${latest.version} (${latest.status}).` });
  await mailSigningLink(deps, { ...contract, companyName: input.fields.client_company, recipientEmail: input.recipientEmail.toLowerCase() }, version, token);
  await event(store, contract, "sent", { version: number, actor: input.actor, now, note: `To ${input.recipientEmail.toLowerCase()}.` });
  return { ok: true, newVersion: true };
}

async function syncContractHead(store: DataStore, contract: Contract, input: { fields: ContractFields; recipientEmail: string }): Promise<void> {
  // The company and the address the next link goes to, as the list shows them.
  if (contract.companyName === input.fields.client_company && contract.recipientEmail === input.recipientEmail.toLowerCase()) return;
  await store.updateContract(contract.id, { companyName: input.fields.client_company, recipientEmail: input.recipientEmail.toLowerCase() });
}

async function mailSigningLink(deps: ContractDeps, contract: Contract, version: ContractVersion, token: string): Promise<void> {
  await deps.mail("contract_sent", contract.recipientEmail, { company: contract.companyName, title: version.title, number: contract.number, version: String(version.version), link: signingLink(deps.baseUrl, token) }, { lang: contract.lang });
}

/** Sends the draft (version 1): its link goes to the client's email. */
export async function sendContract(deps: ContractDeps, contractId: string, actor: string): Promise<{ ok: true } | { ok: false; reason: ContractRefusal }> {
  const { store, now } = deps;
  const contract = await store.getContract(contractId);
  if (!contract) return { ok: false, reason: "not_found" };
  if (contract.cancelledAt) return { ok: false, reason: "cancelled" };
  const latest = (await store.listContractVersions(contract.id)).at(-1);
  if (!latest || latest.status !== "draft") return { ok: false, reason: "nothing_to_send" };
  if (!partyReady(latest.parties.yallapp)) {
    // The draft was made before Yallapp's details were saved: its words take them now.
    const party = await yallappParty(store);
    if (!partyReady(party)) return { ok: false, reason: "no_party" };
    const template = contract.templateId ? await store.getContractTemplate(contract.templateId) : null;
    if (!template) return { ok: false, reason: "no_party" };
    const parties = { ...latest.parties, yallapp: party };
    const words = versionWords({ template, fields: latest.fields, parties, number: contract.number, version: latest.version, lang: contract.lang });
    if (!(await store.updateDraftContractVersion(latest.id, { ...words, fields: latest.fields, parties }))) return { ok: false, reason: "busy" };
  }
  const token = randomToken(32);
  if (!(await store.moveContractVersion(latest.id, ["draft"], { status: "sent", tokenHash: sha256Hex(token), sentAt: now }))) return { ok: false, reason: "busy" };
  const version = (await store.getContractVersion(latest.id))!;
  await refreshStatus(store, contract, now);
  await mailSigningLink(deps, contract, version, token);
  await event(store, contract, "sent", { version: version.version, actor, now, note: `To ${contract.recipientEmail}.` });
  return { ok: true };
}

/** Sends the waiting version's link again, as a new link (the old one stops working). */
export async function resendContract(deps: ContractDeps, contractId: string, actor: string): Promise<{ ok: true } | { ok: false; reason: ContractRefusal }> {
  const { store, now } = deps;
  const contract = await store.getContract(contractId);
  if (!contract) return { ok: false, reason: "not_found" };
  if (contract.cancelledAt) return { ok: false, reason: "cancelled" };
  const latest = (await store.listContractVersions(contract.id)).at(-1);
  if (!latest || (latest.status !== "sent" && latest.status !== "opened")) return { ok: false, reason: "nothing_to_send" };
  const token = randomToken(32);
  if (!(await store.moveContractVersion(latest.id, ["sent", "opened"], { tokenHash: sha256Hex(token) }))) return { ok: false, reason: "busy" };
  await mailSigningLink(deps, contract, latest, token);
  await store.updateContract(contract.id, { updatedAt: now });
  await event(store, contract, "resent", { version: latest.version, actor, now, note: `To ${contract.recipientEmail}.` });
  return { ok: true };
}

/** Cancels a contract: its waiting version can't be signed; signed versions stay as they are. */
export async function cancelContract(deps: Pick<ContractDeps, "store" | "now">, contractId: string, actor: string, note: string): Promise<{ ok: true } | { ok: false; reason: ContractRefusal }> {
  const { store, now } = deps;
  const contract = await store.getContract(contractId);
  if (!contract) return { ok: false, reason: "not_found" };
  if (contract.cancelledAt) return { ok: false, reason: "cancelled" };
  const latest = (await store.listContractVersions(contract.id)).at(-1);
  if (latest) await store.moveContractVersion(latest.id, ["draft", "sent", "opened"], { status: "cancelled" });
  await store.updateContract(contract.id, { cancelledAt: now, status: "cancelled", updatedAt: now });
  await event(store, contract, "cancelled", { version: latest?.version ?? null, actor, now, note: note || null });
  return { ok: true };
}

// The signer's side

export interface SigningView {
  contract: Contract;
  version: ContractVersion;
  /** The newest version (the one to sign), when this link is of an older one. */
  latest: ContractVersion;
  signature: ContractSignature | null;
  /** What the page may do. */
  state: "sign" | "signed" | "replaced" | "cancelled";
}

/** The version a link is for, and what its page shows; null for an unknown link. */
export async function signingView(store: DataStore, token: string): Promise<SigningView | null> {
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) return null;
  const version = await store.getContractVersionByToken(sha256Hex(token));
  if (!version) return null;
  const contract = await store.getContract(version.contractId);
  if (!contract) return null;
  const versions = await store.listContractVersions(contract.id);
  const latest = versions.at(-1)!;
  const signature = version.status === "signed" ? await store.getContractSignature(version.id) : null;
  const state = version.status === "signed" ? "signed" : contract.cancelledAt || version.status === "cancelled" ? "cancelled" : latest.id !== version.id || version.status === "superseded" ? "replaced" : "sign";
  return { contract, version, latest, signature, state };
}

/** The page was opened: the first time, the version is "opened". */
export async function markOpened(deps: Pick<ContractDeps, "store" | "now">, view: SigningView, who: { ip: string; userAgent: string }): Promise<void> {
  if (view.state !== "sign" || view.version.status !== "sent") return;
  if (!(await deps.store.moveContractVersion(view.version.id, ["sent"], { status: "opened", openedAt: deps.now }))) return;
  await refreshStatus(deps.store, view.contract, deps.now);
  await event(deps.store, view.contract, "opened", { version: view.version.version, actor: "signer", now: deps.now, ip: who.ip, userAgent: who.userAgent });
}

export function codeHash(secret: string, codeId: string, code: string): string {
  return hmacSha256(secret, `contract-code:${codeId}:${code}`);
}

export type CodeRefusal = "not_signable" | "too_many" | "expired" | "wrong" | "attempts";

/** Emails a 6-digit code to the contract's address (the newest code is the one that counts). */
export async function requestSigningCode(deps: ContractDeps, view: SigningView, who: { ip: string; userAgent: string }): Promise<{ ok: true } | { ok: false; reason: CodeRefusal }> {
  const { store, now } = deps;
  if (view.state !== "sign") return { ok: false, reason: "not_signable" };
  if (!(await hitRateLimit(store, RATE_LIMITS.contractCodeIp, who.ip, now)).allowed) return { ok: false, reason: "too_many" };
  if (!(await hitRateLimit(store, RATE_LIMITS.contractCodeVersion, view.version.id, now)).allowed) return { ok: false, reason: "too_many" };
  const id = newId();
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const record: ContractCode = { id, versionId: view.version.id, email: view.contract.recipientEmail, codeHash: codeHash(deps.secret, id, code), expiresAt: new Date(now.getTime() + CODE_MINUTES * 60_000), attempts: 0, verifiedAt: null, proofHash: null, usedAt: null, createdAt: now };
  await store.createContractCode(record);
  await deps.mail("contract_code", view.contract.recipientEmail, { code, number: view.contract.number }, { lang: view.contract.lang });
  await event(store, view.contract, "code_sent", { version: view.version.version, actor: "signer", now, ip: who.ip, userAgent: who.userAgent, note: `To ${view.contract.recipientEmail}.` });
  return { ok: true };
}

/** Checks the code typed on the page; the right one gives the page a proof (a cookie) to sign with. */
export async function checkSigningCode(
  deps: ContractDeps,
  view: SigningView,
  typed: string,
  who: { ip: string; userAgent: string },
): Promise<{ ok: true; cookie: string } | { ok: false; reason: CodeRefusal; left?: number }> {
  const { store, now } = deps;
  if (view.state !== "sign") return { ok: false, reason: "not_signable" };
  if (!(await hitRateLimit(store, RATE_LIMITS.contractTryIp, who.ip, now)).allowed) return { ok: false, reason: "too_many" };
  const code = await store.latestContractCode(view.version.id);
  if (!code || code.usedAt || code.verifiedAt || code.expiresAt.getTime() <= now.getTime() || code.email !== view.contract.recipientEmail) return { ok: false, reason: "expired" };
  if (code.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, reason: "attempts" };
  const clean = typed.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(clean) || !safeEqual(codeHash(deps.secret, code.id, clean), code.codeHash)) {
    const attempts = await store.addContractCodeAttempt(code.id);
    const left = Math.max(0, CODE_MAX_ATTEMPTS - attempts);
    return left === 0 ? { ok: false, reason: "attempts" } : { ok: false, reason: "wrong", left };
  }
  const proof = randomToken(24);
  if (!(await store.verifyContractCode(code.id, sha256Hex(proof), now))) return { ok: false, reason: "expired" };
  await event(store, view.contract, "code_verified", { version: view.version.version, actor: "signer", now, ip: who.ip, userAgent: who.userAgent, note: `${view.contract.recipientEmail} confirmed with the code.` });
  return { ok: true, cookie: `${code.id}.${proof}` };
}

/** The confirmed code a proof cookie stands for, while it may sign this version; null otherwise. */
export async function provenCode(deps: Pick<ContractDeps, "store" | "now">, view: SigningView, cookie: string | undefined): Promise<ContractCode | null> {
  const match = cookie ? /^([0-9a-f-]{36})\.([A-Za-z0-9_-]{20,64})$/.exec(cookie) : null;
  if (!match) return null;
  const code = await deps.store.getContractCode(match[1]!);
  if (!code || code.versionId !== view.version.id || !code.verifiedAt || code.usedAt || !code.proofHash || code.email !== view.contract.recipientEmail) return null;
  if (code.verifiedAt.getTime() + PROOF_MINUTES * 60_000 <= deps.now.getTime()) return null;
  return safeEqual(sha256Hex(match[2]!), code.proofHash) ? code : null;
}

export interface SignInput {
  name: string;
  title: string;
  agree: boolean;
  method: string;
  typedText: string;
  image: string;
  /** The hash of the words the page showed. */
  shownHash: string;
}

export type SignRefusal = "not_signable" | "need_code" | "changed" | "name" | "title" | "agree" | "signature" | "failed";

/** Signs the version: every check here, whatever the page sent. */
export async function signContract(
  deps: ContractDeps,
  view: SigningView,
  input: SignInput,
  proofCookie: string | undefined,
  who: { ip: string; userAgent: string },
): Promise<{ ok: true; signature: ContractSignature } | { ok: false; reason: SignRefusal }> {
  const { store, now } = deps;
  if (view.state !== "sign") return { ok: false, reason: "not_signable" };
  if (!(await hitRateLimit(store, RATE_LIMITS.contractTryIp, who.ip, now)).allowed) return { ok: false, reason: "failed" };
  const name = input.name.replace(/\s+/g, " ").trim();
  const title = input.title.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 120) return { ok: false, reason: "name" };
  if (!title || title.length > 120) return { ok: false, reason: "title" };
  if (!input.agree) return { ok: false, reason: "agree" };
  if (!isSignatureMethod(input.method)) return { ok: false, reason: "signature" };
  const method: SignatureMethod = input.method;
  const typedText = method === "typed" ? input.typedText.replace(/\s+/g, " ").trim() : "";
  if (method === "typed" && (typedText.length < 2 || typedText.length > 120)) return { ok: false, reason: "signature" };
  if (!signaturePng(input.image)) return { ok: false, reason: "signature" };
  // What the signer read is what is signed, and the words still give their hash.
  if (!safeEqual(input.shownHash, view.version.contentHash)) return { ok: false, reason: "changed" };
  if (!versionIntact(view.contract, view.version)) return { ok: false, reason: "failed" };
  const code = await provenCode(deps, view, proofCookie);
  if (!code) return { ok: false, reason: "need_code" };
  if (!(await store.useContractCode(code.id, now))) return { ok: false, reason: "need_code" };
  const signature: ContractSignature = {
    id: newId(),
    contractId: view.contract.id,
    versionId: view.version.id,
    signerName: name,
    signerTitle: title,
    signerEmail: code.email,
    method,
    typedText: typedText || null,
    image: input.image,
    contentHash: view.version.contentHash,
    codeId: code.id,
    emailVerifiedAt: code.verifiedAt!,
    ip: who.ip.slice(0, 64),
    userAgent: who.userAgent.slice(0, 512),
    signedAt: now,
  };
  if (!(await store.signContractVersion(signature, "signed"))) return { ok: false, reason: "not_signable" };
  await event(store, view.contract, "signed", { version: view.version.version, actor: "signer", now, ip: who.ip, userAgent: who.userAgent, note: `${name}, ${title} (${code.email}), ${method}.` });
  return { ok: true, signature };
}

/** After signing: the PDF to the signer and to Yallapp. A failure is logged, never undoes the signature. */
export async function mailSignedCopies(deps: ContractDeps, view: SigningView, signature: ContractSignature, token: string): Promise<void> {
  const { store } = deps;
  const version = { ...view.version, status: "signed" as const, signedAt: signature.signedAt };
  try {
    const pdf = await renderContractPdf({ contract: view.contract, version, signature, baseUrl: deps.baseUrl });
    const attachments: MailAttachment[] = [{ filename: contractPdfName(view.contract, version), content: pdf, contentType: "application/pdf" }];
    const date = contractTime(signature.signedAt);
    await deps.mail(
      "contract_signed",
      signature.signerEmail,
      { company: view.contract.companyName, signer: signature.signerName, number: view.contract.number, version: String(version.version), date, link: signingLink(deps.baseUrl, token) },
      { lang: view.contract.lang, attachments },
    );
    const contact = (await platformSetting(store, "contact"))?.value ?? DEFAULT_CONTACT;
    const team = version.parties.yallapp.email.trim() || contact.email;
    await deps.mail(
      "contract_signed_team",
      team,
      {
        company: view.contract.companyName,
        signer: `${signature.signerName}, ${signature.signerTitle}`,
        signer_email: signature.signerEmail,
        number: view.contract.number,
        version: String(version.version),
        date,
        admin_url: `${deps.baseUrl.replace(/\/+$/, "")}/admin/contracts/${view.contract.id}`,
      },
      { lang: "en", attachments },
    );
  } catch (error) {
    console.error("[contracts] the signed copies weren't emailed", error);
  }
}

/** "mona@nile.example" as "m•••@nile.example": the signing page never shows the whole address to whoever holds the link. */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  return `${name?.slice(0, 1) ?? ""}•••@${domain ?? ""}`;
}

/**
 * The PDF's QR check page: the signed version a code stands for (the
 * contract's number, the version and the first 20 characters of its hash),
 * when it is signed and its words still give that hash; null otherwise.
 */
export async function verifySigned(store: DataStore, code: string): Promise<{ contract: Contract; version: ContractVersion; signature: ContractSignature } | null> {
  const match = /^(YC-[2-9A-HJ-NP-Z]{6})\.(\d{1,4})\.([0-9a-f]{20})$/.exec(code);
  if (!match) return null;
  const contract = await store.getContractByNumber(match[1]!);
  if (!contract) return null;
  const version = (await store.listContractVersions(contract.id)).find((v) => v.version === Number(match[2]));
  if (!version || version.status !== "signed" || !version.contentHash.startsWith(match[3]!) || !versionIntact(contract, version)) return null;
  const signature = await store.getContractSignature(version.id);
  return signature && signature.contentHash === version.contentHash ? { contract, version, signature } : null;
}

/**
 * An account is being deleted: its contracts are kept CONTRACT_KEEP_DAYS
 * from now, and a version still waiting for a signature can no longer be
 * signed (the contract is cancelled; signed versions stay as they are).
 */
export async function keepContractsOfDeletedAccount(store: DataStore, clientId: string, now: Date): Promise<number> {
  const ids = await store.markContractsAccountDeleted(clientId, now);
  for (const id of ids) {
    const contract = await store.getContract(id);
    if (!contract || contract.cancelledAt) continue;
    const latest = (await store.listContractVersions(id)).at(-1);
    if (latest && (latest.status === "draft" || latest.status === "sent" || latest.status === "opened")) await cancelContract({ store, now }, id, "system", "The client's account was deleted.");
  }
  return ids.length;
}

/** The daily job: the contracts of accounts deleted more than CONTRACT_KEEP_DAYS ago go. */
export async function purgeContractsOfDeletedAccounts(store: DataStore, now: Date): Promise<number> {
  return store.deleteContractsOfDeletedAccounts(new Date(now.getTime() - CONTRACT_KEEP_DAYS * 86_400_000));
}

/** When an account's contract will be deleted (its account was deleted), or null. */
export function contractDeletesOn(contract: Pick<Contract, "accountDeletedAt">): Date | null {
  return contract.accountDeletedAt ? new Date(contract.accountDeletedAt.getTime() + CONTRACT_KEEP_DAYS * 86_400_000) : null;
}
