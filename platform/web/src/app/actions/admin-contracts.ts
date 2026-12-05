"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { sendTemplate } from "@/lib/email/send";
import { appUrl, signingSecret } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { cancelContract, changeContract, CONTRACT_REFUSALS, createContract, ensureDefaultTemplates, readFields, resendContract, sendContract, yallappParty, type ContractDeps } from "@/lib/contracts/service";
import { unknownPlaceholders } from "@/lib/contracts/template";
import type { ContractTemplate } from "@/lib/contracts/types";
import { newId } from "@/lib/crypto/tokens";

/**
 * 252 Admin › Contracts: Yallapp's details, the templates, and each
 * contract (create, change, send, resend, cancel). Every input is checked
 * here, whatever the form sent; each change is in the audit log, and each
 * contract's own events in its history.
 */

const PAGE = "/admin/contracts";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function deps(store: ContractDeps["store"]): ContractDeps {
  return { store, now: new Date(), secret: signingSecret(), baseUrl: appUrl(), mail: (key, to, values, options) => sendTemplate(key, to, values, options) };
}

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

/** Yallapp's name, registration, address and the email that gets the signed copies. */
export async function saveContractPartyAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("contracts.manage");
  const values = { name: text(formData, "name"), registration: text(formData, "registration"), address: text(formData, "address"), email: text(formData, "email").toLowerCase() };
  const errors: Record<string, string> = {};
  if (!values.name || values.name.length > 160) errors.name = "Enter Yallapp's legal name (at most 160 characters).";
  if (!values.registration || values.registration.length > 300) errors.registration = "Enter the registration details (at most 300 characters).";
  if (values.address.length > 300) errors.address = "At most 300 characters.";
  if (values.email && (!EMAIL.test(values.email) || values.email.length > 191)) errors.email = "Enter an email address, or leave it empty for the contact email in Settings.";
  if (Object.keys(errors).length) return { errors, values, message: "Check the fields marked below. Nothing was saved." };
  const store = await getStore();
  const before = await yallappParty(store);
  await store.setPlatformSetting("contractParty", values, admin.email, new Date());
  clearPlatformSettingsCache();
  await recordAudit({ actor: admin, action: "contract.party", target: { type: "setting", id: "contractParty" }, summary: `Yallapp's contract details: ${values.name}`, before, after: values });
  revalidatePath(PAGE);
  return { ok: true, message: "Saved. New contracts and new versions use these details; signed versions keep theirs." };
}

/** A template's new version (its words never change once saved), or marks one reviewed. */
export async function saveContractTemplateAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("contracts.manage");
  const values = { from: text(formData, "from"), name: text(formData, "name"), title: text(formData, "title"), body: String(formData.get("body") ?? "").replace(/\r\n?/g, "\n").trim(), reviewed: formData.get("reviewed") === "yes" ? "yes" : "" };
  const store = await getStore();
  const base = values.from ? await store.getContractTemplate(values.from) : null;
  if (!base) return { values, message: "That template wasn't found. Reload the page." };
  const errors: Record<string, string> = {};
  if (!values.name || values.name.length > 160) errors.name = "Enter a name (at most 160 characters).";
  if (!values.title || values.title.length > 200) errors.title = "Enter a title (at most 200 characters).";
  if (!values.body || values.body.length > 60_000) errors.body = "Enter the words (at most 60,000 characters).";
  const unknown = unknownPlaceholders(`${values.title}\n${values.body}`);
  if (unknown.length) errors.body = `Unknown placeholders: ${unknown.map((u) => `{{${u}}}`).join(", ")}.`;
  if (Object.keys(errors).length) return { errors, values, message: "Check the fields marked below. Nothing was saved." };
  const all = await store.listContractTemplates();
  const version = Math.max(0, ...all.filter((t) => t.family === base.family && t.lang === base.lang).map((t) => t.version)) + 1;
  const template: ContractTemplate = { id: newId(), family: base.family, lang: base.lang, version, name: values.name, title: values.title, body: values.body, review: values.reviewed ? "reviewed" : "draft", createdBy: admin.email, createdAt: new Date() };
  if (!(await store.createContractTemplate(template))) return { values, message: "Someone saved this template at the same moment. Reload the page and try again." };
  await recordAudit({ actor: admin, action: "contract.template", target: { type: "contract_template", id: template.id }, summary: `Contract template "${template.name}" (${template.lang}) version ${version}${template.review === "reviewed" ? ", reviewed" : ", a draft"}` });
  revalidatePath(PAGE);
  redirect(`${PAGE}/templates?saved=${template.id}`);
}

export async function setTemplateReviewAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("contracts.manage");
  const store = await getStore();
  const template = await store.getContractTemplate(text(formData, "id"));
  if (!template) redirect(`${PAGE}/templates`);
  const review = formData.get("review") === "reviewed" ? "reviewed" : "draft";
  await store.setContractTemplateReview(template.id, review);
  await recordAudit({ actor: admin, action: "contract.template", target: { type: "contract_template", id: template.id }, summary: `Contract template "${template.name}" (${template.lang}) version ${template.version} marked ${review === "reviewed" ? "reviewed by a lawyer" : "a draft"}` });
  revalidatePath(`${PAGE}/templates`);
  redirect(`${PAGE}/templates`);
}

const FIELD_NAMES = ["client_company", "service", "service_details", "price", "period", "our_duties", "client_duties"] as const;

function formFields(formData: FormData): Record<string, string> {
  return Object.fromEntries(FIELD_NAMES.map((name) => [name, String(formData.get(name) ?? "")]));
}

/** A new contract (a draft): for a client's account, or a company and an email not on Yallapp yet. */
export async function createContractAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("contracts.manage");
  const store = await getStore();
  const now = new Date();
  await ensureDefaultTemplates(store, now);
  const raw = formFields(formData);
  const who = text(formData, "who") === "account" ? "account" : "company";
  const account = text(formData, "account");
  const templateId = text(formData, "template");
  let email = text(formData, "email").toLowerCase();
  const values: Record<string, string> = { ...raw, who, account, email, template: templateId };
  const { fields, errors } = readFields(raw);
  const template = templateId ? await store.getContractTemplate(templateId) : null;
  if (!template) errors.template = "Choose a template.";
  let clientId: string | null = null;
  if (who === "account") {
    // The account by its client ID or its owner's email.
    const byId = /^[0-9a-f-]{36}$/i.test(account) ? await store.getClientById(account) : null;
    const owner = byId ? await store.getUserById(byId.userId) : EMAIL.test(account) ? await store.getUserByEmail(account.toLowerCase()) : null;
    const client = byId ?? (owner ? await store.getClientByUserId(owner.id) : null);
    if (!client || !owner) errors.account = "No client account has that ID or owner's email.";
    else {
      clientId = client.id;
      email ||= owner.email.toLowerCase();
    }
  }
  if (!EMAIL.test(email) || email.length > 191) errors.email = who === "account" ? "Enter the email the contract goes to, or leave it empty for the owner's." : "Enter the email the contract goes to.";
  if (Object.keys(errors).length || !template) return { errors, values, message: "Check the fields marked below. Nothing was saved." };
  const contract = await createContract({ store, now }, { template, clientId, recipientEmail: email, fields, actor: admin.email });
  await recordAudit({ actor: admin, action: "contract.create", target: { type: "contract", id: contract.id }, clientId, summary: `Contract ${contract.number} for ${contract.companyName} (${contract.recipientEmail}), a draft` });
  revalidatePath(PAGE);
  redirect(`${PAGE}/${contract.id}?done=created`);
}

/** Changes a contract: its draft, or (once sent) a new version sent at once. */
export async function changeContractAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("contracts.manage");
  const store = await getStore();
  const id = text(formData, "id");
  const raw = formFields(formData);
  const email = text(formData, "email").toLowerCase();
  const templateId = text(formData, "template");
  const values: Record<string, string> = { ...raw, email, template: templateId };
  const { fields, errors } = readFields(raw);
  if (!EMAIL.test(email) || email.length > 191) errors.email = "Enter the email the contract goes to.";
  const template = templateId ? await store.getContractTemplate(templateId) : null;
  if (!template) errors.template = "Choose a template.";
  if (Object.keys(errors).length || !template) return { errors, values, message: "Check the fields marked below. Nothing was saved." };
  const result = await changeContract(deps(store), id, { fields, recipientEmail: email, template, actor: admin.email });
  if (!result.ok) return { values, message: CONTRACT_REFUSALS[result.reason] };
  const contract = await store.getContract(id);
  await recordAudit({ actor: admin, action: "contract.edit", target: { type: "contract", id }, clientId: contract?.clientId ?? null, summary: result.newVersion ? `Contract ${contract?.number}: version ${contract?.currentVersion} sent to ${email}` : `Contract ${contract?.number}: the draft changed` });
  revalidatePath(PAGE);
  redirect(`${PAGE}/${id}?done=${result.newVersion ? "version" : "saved"}`);
}

async function contractStep(formData: FormData, step: "send" | "resend" | "cancel"): Promise<never> {
  const admin = await requireAdmin("contracts.manage");
  const store = await getStore();
  const id = text(formData, "id");
  const d = deps(store);
  const result = step === "send" ? await sendContract(d, id, admin.email) : step === "resend" ? await resendContract(d, id, admin.email) : await cancelContract(d, id, admin.email, text(formData, "note").slice(0, 300));
  if (!result.ok) redirect(`${PAGE}/${id}?refused=${result.reason}`);
  const contract = await store.getContract(id);
  const action = step === "send" ? "contract.send" : step === "resend" ? "contract.resend" : "contract.cancel";
  const summary = step === "cancel" ? `Contract ${contract?.number} cancelled` : `Contract ${contract?.number}, version ${contract?.currentVersion}, ${step === "send" ? "sent" : "sent again"} to ${contract?.recipientEmail}`;
  await recordAudit({ actor: admin, action, target: { type: "contract", id }, clientId: contract?.clientId ?? null, summary });
  revalidatePath(PAGE);
  redirect(`${PAGE}/${id}?done=${step === "send" ? "sent" : step === "resend" ? "resent" : "cancelled"}`);
}

export async function sendContractAction(formData: FormData): Promise<void> {
  await contractStep(formData, "send");
}

export async function resendContractAction(formData: FormData): Promise<void> {
  await contractStep(formData, "resend");
}

export async function cancelContractAction(formData: FormData): Promise<void> {
  await contractStep(formData, "cancel");
}
