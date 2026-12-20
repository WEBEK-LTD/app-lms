import "server-only";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { appBrand, publicBase } from "../agencies/brand";
import { sendAppDownloadEmail } from "../email/app-user-mail";
import { appMailDelivered } from "../email/send";
import { appUrl, encryptionKey, signingSecret, waabekApiUrl, waabekLinkConfig } from "../env";
import { appTextSender } from "../hosted/app-sender";
import { textSenderFrom, waabekTextSender, type TextSender } from "../hosted/otp-sender";
import { resolvedOtpSenderConfig } from "../settings/platform";
import type { SendDeps } from "./send";

/**
 * 262 Yallapp's own sender for a message with a link: its sign-in codes'
 * sender when that sends words (WABEK); else, when the codes go out through
 * WhatsApp's Cloud API (only an authentication template, which can't carry
 * a link) or a code gateway, Yallapp's WABEK key (WAABEK_API_KEY) when set;
 * else none, and the page asks for an email only.
 */
export async function yallappTextSender(store: DataStore, key: Buffer): Promise<TextSender | null> {
  const own = textSenderFrom(await resolvedOtpSenderConfig(store, key));
  if (own) return own;
  const wabek = waabekLinkConfig();
  return wabek ? waabekTextSender(wabek) : null;
}

/** What "Send me the link" needs for this app, from the platform's settings. */
export async function downloadSendDeps(store: DataStore, app: App, now: Date): Promise<SendDeps> {
  const key = encryptionKey();
  return {
    store,
    now,
    ownWhatsapp: appTextSender(app, key, waabekApiUrl()),
    yallappWhatsapp: await yallappTextSender(store, key),
    mailAvailable: await appMailDelivered(store, app),
    mail: (target, input) => sendAppDownloadEmail(store, target, input),
    secret: signingSecret(),
    // 92.9b The link sent: at the agency's address, for a white-labelled agency's client's app.
    baseUrl: publicBase(await appBrand(store, app), appUrl()),
  };
}
