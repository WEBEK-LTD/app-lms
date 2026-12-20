import { decrypt, encrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import type { Agency, AppMailServer, AppWhatsappSender } from "../data/types";
import type { AppMailServerInput, Mailer, SmtpTarget } from "../email/app-mail";
import { waabekSender, type OtpSender } from "../hosted/otp-sender";
import { whiteLabelOn } from "./brand";
import { loadAgencyTiers } from "./tiers";

/**
 * 92.10 White label, messages: an agency with white label on can send its
 * clients' messages itself.
 *  - Its email server: our emails to its clients (their sign-in, plan and
 *    payment emails) and its clients' apps' emails to their users, for an
 *    app without its own server, go out from the agency's address.
 *  - Its WhatsApp number on WABEK (waabek.com): its clients' apps' phone
 *    codes, for an app without its own number, go out from it.
 * When the agency's server or number fails, Yallapp's sends the message once
 * more, so it still arrives. A client's own server or number still comes first.
 */

export const mailContext = (agencyId: string) => `agency-smtp:${agencyId}`;
export const whatsappContext = (agencyId: string) => `agency-whatsapp:${agencyId}`;

/** The saved email server, with the password encrypted for this agency (a blank password keeps the saved one). */
export function agencyMailServer(agencyId: string, input: AppMailServerInput, password: string | null, saved: AppMailServer | null, encryptionKey: Buffer, now: Date): AppMailServer {
  const passwordEncrypted = password !== null ? encrypt(password, encryptionKey, mailContext(agencyId)) : saved?.passwordEncrypted;
  if (!passwordEncrypted) throw new Error("A password is needed for a new email server.");
  return { ...input, passwordEncrypted, savedAt: now.toISOString() };
}

/** The saved WABEK key and instance, the key encrypted for this agency. */
export function agencyWhatsapp(agencyId: string, apiKey: string, instanceId: string | null, encryptionKey: Buffer, now: Date): AppWhatsappSender {
  return { apiKeyEncrypted: encrypt(apiKey, encryptionKey, whatsappContext(agencyId)), instanceId, keyLast4: apiKey.slice(-4), savedAt: now.toISOString() };
}

/** The agency's email server, ready to connect; null without one (or when its password can't be read). */
export function agencyMailTarget(agency: Pick<Agency, "id" | "messaging">, encryptionKey: Buffer): Omit<SmtpTarget, "address"> | null {
  const saved = agency.messaging?.mailServer;
  if (!saved) return null;
  try {
    const password = decrypt(saved.passwordEncrypted, encryptionKey, mailContext(agency.id));
    return { host: saved.host, port: saved.port, security: saved.security, username: saved.username, password, from: { name: saved.fromName, address: saved.fromAddress }, replyTo: saved.replyTo };
  } catch {
    return null;
  }
}

/** The agency's WABEK number as a sender of codes; null without one (or when its key can't be read). */
export function agencyOtpSender(agency: Pick<Agency, "id" | "messaging">, encryptionKey: Buffer, baseUrl: string, fetcher: typeof fetch = fetch): OtpSender | null {
  const saved = agency.messaging?.whatsapp;
  if (!saved) return null;
  try {
    const apiKey = decrypt(saved.apiKeyEncrypted, encryptionKey, whatsappContext(agency.id));
    return waabekSender({ kind: "waabek", apiKey, baseUrl, instanceId: saved.instanceId }, fetcher);
  } catch {
    return null;
  }
}

/** The agency that sends this account's messages: the account's agency, active with white label on and something set up. */
export async function messagingAgency(store: DataStore, clientId: string | null | undefined): Promise<Agency | null> {
  if (!clientId) return null;
  const client = await store.getClientById(clientId);
  if (!client?.agencyId) return null;
  const agency = await store.getAgency(client.agencyId);
  if (!agency?.messaging || (!agency.messaging.mailServer && !agency.messaging.whatsapp)) return null;
  return whiteLabelOn(agency, await loadAgencyTiers(store)) ? agency : null;
}

/** The agency's sender first, then Yallapp's once when it fails (logged in plain words, never the code). */
export function agencyThenPlatformSender(agency: OtpSender | null, platform: OtpSender | null): OtpSender | null {
  if (!agency) return platform;
  return {
    async send(input) {
      try {
        await agency.send(input);
        return;
      } catch (e) {
        console.error(`[sign-in codes] the agency's WhatsApp number didn't send a code: ${(e instanceof Error ? e.message : String(e)).slice(0, 300)}${platform ? " Sending it from Yallapp's number." : ""}`);
        if (!platform) throw e;
      }
      await platform.send(input);
    },
  };
}

/** The agency's mailer first, then Yallapp's once when it fails (logged in plain words, never the password or the email). */
export function agencyThenPlatformMailer(agency: Mailer | null, platform: Mailer | null): Mailer | null {
  if (!agency) return platform;
  return async (message) => {
    try {
      await agency(message);
      return;
    } catch (e) {
      console.error(`[mail] the agency's email server didn't send an email: ${(e instanceof Error ? e.message : String(e)).slice(0, 400)}${platform ? " Sending it from Yallapp's server." : ""}`);
      if (!platform) throw e;
    }
    await platform(message);
  };
}

/** The sender after an app's own number: its agency's number (white label on), then Yallapp's. */
export async function platformSenderFor(store: DataStore, app: { clientId: string }, platform: OtpSender | null, encryptionKey: Buffer, baseUrl: string): Promise<OtpSender | null> {
  const agency = await messagingAgency(store, app.clientId);
  return agencyThenPlatformSender(agency ? agencyOtpSender(agency, encryptionKey, baseUrl) : null, platform);
}
