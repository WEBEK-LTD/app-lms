"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyRunBy, type AgencyRun } from "@/lib/agencies/access";
import { whiteLabelOn } from "@/lib/agencies/brand";
import { agencyMailServer, agencyMailTarget, agencyOtpSender, agencyWhatsapp } from "@/lib/agencies/messaging";
import { loadAgencyTiers } from "@/lib/agencies/tiers";
import { getCurrentUser } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import type { AgencyMessaging, User } from "@/lib/data/types";
import { parseAppMailForm, sendThroughServer, type AppMailFormValues } from "@/lib/email/app-mail";
import { encryptionKey, isProduction, waabekApiUrl } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { parseAppWhatsappForm } from "@/lib/hosted/app-sender";
import { callingCodeOf, PLATFORM_COUNTRY_CODE } from "@/lib/hosted/country-code";
import { OtpSendError } from "@/lib/hosted/otp-sender";
import { parseAnyPhone } from "@/lib/hosted/phone";
import { normalizeEmail } from "@/lib/hosted/sign-in-methods";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { recordTeamActivity } from "@/lib/team/activity";

/**
 * 92.10 Agency › Emails and codes: the agency's own email server and its
 * WhatsApp number on WABEK (waabek.com), for its clients' messages
 * (lib/agencies/messaging.ts). Saving and testing need the agency active with
 * white label on; removing works any time, so it can always go back to ours.
 * Messages are codes the page shows in the dashboard's language; field errors
 * are the shared parsers' English, which the dashboard's catalogs translate.
 * The password and the API key are never sent back to the form.
 */

const PAGE = "/agency/messages";
const MAIL_FIELDS = ["host", "port", "security", "username", "password", "fromName", "fromAddress", "replyTo"] as const;

type Agent = { user: User; store: DataStore; run: AgencyRun };

async function agencyRun(): Promise<Agent> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run) redirect("/dashboard");
  return { user, store, run };
}

/** The agency may set up and test its own server and number: active, with white label on. */
async function agencyToSet(): Promise<Agent | { error: "paused" | "off" }> {
  const agent = await agencyRun();
  if (agent.run.agency.status !== "active") return { error: "paused" };
  if (!whiteLabelOn(agent.run.agency, await loadAgencyTiers(agent.store))) return { error: "off" };
  return agent;
}

async function saveMessaging({ user, store, run }: Agent, messaging: AgencyMessaging, summary: string, now: Date): Promise<void> {
  const { agency, business } = run;
  await store.updateAgency(agency.id, { messaging: messaging.mailServer || messaging.whatsapp ? messaging : null }, now);
  await recordTeamActivity(store, { clientId: business.client.id, appId: null, actor: user, action: "agency.messaging_saved", target: { type: "agency", id: agency.id }, summary }, now);
  revalidatePath(PAGE);
}

const current = (run: AgencyRun): AgencyMessaging => ({ mailServer: run.agency.messaging?.mailServer ?? null, whatsapp: run.agency.messaging?.whatsapp ?? null });

/** Saves the agency's email server (a blank password keeps the saved one). */
export async function saveAgencyMailAction(_: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(MAIL_FIELDS.map((name) => [name, String(formData.get(name) ?? "").slice(0, 400)])) as Record<(typeof MAIL_FIELDS)[number], string>;
  const values: Record<string, string> = { ...raw, password: "" };
  const agent = await agencyToSet();
  if ("error" in agent) return { ok: false, message: agent.error, values };
  const { agency } = agent.run;
  const saved = agency.messaging?.mailServer ?? null;
  const parsed = parseAppMailForm({ ...raw, sender: "own", preset: "custom" } satisfies AppMailFormValues, { production: isProduction(), saved });
  if (!parsed.ok) return { errors: parsed.errors, values };
  if (parsed.sender !== "own") return { values };
  const now = new Date();
  if (!(await hitRateLimit(agent.store, RATE_LIMITS.agencySettings, agency.clientId, now)).allowed) return { ok: false, message: "busy", values };
  const mailServer = agencyMailServer(agency.id, parsed.server, parsed.password, saved, encryptionKey(), now);
  await saveMessaging(agent, { ...current(agent.run), mailServer }, `Saved the email server ${mailServer.host} (from ${mailServer.fromAddress})`, now);
  return { ok: true, message: parsed.warnings.length ? "mailSavedDomain" : "mailSaved", values };
}

/** Back to Yallapp's server for its clients' emails. */
export async function removeAgencyMailAction(): Promise<FormState> {
  const agent = await agencyRun();
  if (!agent.run.agency.messaging?.mailServer) return { ok: true, message: "mailRemoved" };
  await saveMessaging(agent, { ...current(agent.run), mailServer: null }, "Removed the email server", new Date());
  return { ok: true, message: "mailRemoved" };
}

/** Sends a test email through the saved server, in the dashboard's language. */
export async function testAgencyMailAction(_: FormState, formData: FormData): Promise<FormState> {
  const raw = String(formData.get("to") ?? "").trim().slice(0, 300);
  const values = { to: raw };
  const agent = await agencyToSet();
  if ("error" in agent) return { ok: false, message: agent.error, values };
  const to = normalizeEmail(raw);
  if (!to) return { errors: { to: "Enter the email address to send the test to." }, values };
  const { agency } = agent.run;
  const target = agencyMailTarget(agency, encryptionKey());
  if (!target) return { ok: false, message: "noServer", values };
  const now = new Date();
  if (!(await hitRateLimit(agent.store, RATE_LIMITS.agencyMailTest, agency.id, now)).allowed) return { ok: false, message: "testBusy", values };
  const { t } = await dashboardText();
  const name = agency.brand?.name || agency.name;
  try {
    await sendThroughServer(target, {
      to,
      subject: t("agency.msgTestSubject", { name }),
      text: t("agency.msgTestBody", { host: target.host, address: target.from.address }),
    });
  } catch (e) {
    return { ok: false, message: "mailFailed", values: { ...values, reason: (e instanceof Error ? e.message : "").slice(0, 400) } };
  }
  return { ok: true, message: "mailSent", values };
}

/** Saves the agency's WABEK key and instance. */
export async function saveAgencyWhatsappAction(_: FormState, formData: FormData): Promise<FormState> {
  const instance = String(formData.get("instanceId") ?? "").slice(0, 200);
  const values = { instanceId: instance };
  const agent = await agencyToSet();
  if ("error" in agent) return { ok: false, message: agent.error, values };
  const parsed = parseAppWhatsappForm({ apiKey: String(formData.get("apiKey") ?? "").slice(0, 400), instanceId: instance });
  if (!parsed.ok) return { errors: parsed.errors, values };
  const { agency } = agent.run;
  const now = new Date();
  if (!(await hitRateLimit(agent.store, RATE_LIMITS.agencySettings, agency.clientId, now)).allowed) return { ok: false, message: "busy", values };
  const whatsapp = agencyWhatsapp(agency.id, parsed.apiKey, parsed.instanceId, encryptionKey(), now);
  await saveMessaging(agent, { ...current(agent.run), whatsapp }, `Saved the WhatsApp number (key ending ${whatsapp.keyLast4})`, now);
  return { ok: true, message: "whatsappSaved", values: { instanceId: parsed.instanceId ?? "" } };
}

/** Back to Yallapp's number for its clients' apps' codes. */
export async function removeAgencyWhatsappAction(): Promise<FormState> {
  const agent = await agencyRun();
  if (!agent.run.agency.messaging?.whatsapp) return { ok: true, message: "whatsappRemoved" };
  await saveMessaging(agent, { ...current(agent.run), whatsapp: null }, "Removed the WhatsApp number", new Date());
  return { ok: true, message: "whatsappRemoved" };
}

/** Sends a test code from the saved number to a phone the agency types. */
export async function testAgencyWhatsappAction(_: FormState, formData: FormData): Promise<FormState> {
  const raw = String(formData.get("phone") ?? "").trim().slice(0, 40);
  const values = { phone: raw };
  const agent = await agencyToSet();
  if ("error" in agent) return { ok: false, message: agent.error, values };
  const { agency, business } = agent.run;
  const phone = parseAnyPhone(raw, callingCodeOf(business.client.country) ?? PLATFORM_COUNTRY_CODE);
  if (!phone) return { errors: { phone: "Enter a phone number with its country code, like +90 532 123 45 67." }, values };
  const sender = agencyOtpSender(agency, encryptionKey(), waabekApiUrl());
  if (!sender) return { ok: false, message: "noNumber", values };
  const now = new Date();
  if (!(await hitRateLimit(agent.store, RATE_LIMITS.agencyWhatsappTest, agency.id, now)).allowed) return { ok: false, message: "testBusy", values };
  try {
    await sender.send({ phone: phone.e164, code: String(randomInt(0, 1_000_000)).padStart(6, "0"), appName: agency.brand?.name || agency.name, expiresInSeconds: 300 });
  } catch (e) {
    return { ok: false, message: "codeFailed", values: { ...values, reason: e instanceof OtpSendError ? e.message.slice(0, 400) : "" } };
  }
  return { ok: true, message: "codeSent", values: { ...values, sentTo: phone.e164 } };
}
