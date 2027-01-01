import type { Lang } from "@/i18n";
import { isLang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import type { DataStore } from "../data/store";
import { appUrl, superAdminEmails } from "../env";
import { hitRateLimit, RATE_LIMITS } from "../rate-limit";
import { createPasswordReset } from "./reset";

/** What is said whether or not the email has an account. */
export const RESET_SENT = "If there's an account for this email, we've sent a link to reset the password. It expires in 1 hour.";

type Send = (key: "password_set" | "password_reset", to: string, values: { name: string; link: string }, options: { lang: Lang }) => Promise<unknown>;

/** "Forgot password", on the website and in Yallapp Business: the link by email. False: asked too often from here. */
export async function askForReset(store: DataStore, ask: { email: string; ip: string; lang: Lang; now: Date }, send: Send): Promise<boolean> {
  const { email, now } = ask;
  const [byIp, byEmail] = await Promise.all([hitRateLimit(store, RATE_LIMITS.resetIp, ask.ip, now), hitRateLimit(store, RATE_LIMITS.resetEmail, email, now)]);
  if (!byIp.allowed) return false;
  // Same answer whether or not the account exists, and when one email is asked too often.
  if (!byEmail.allowed) return true;
  const request = await createPasswordReset(store, email, now, { adminEmails: superAdminEmails() });
  if (request) {
    // 56 In the language they chose for the dashboard, else the one they asked in.
    const lang = isLang(request.user.language) ? request.user.language : ask.lang;
    const link = `${appUrl()}${localePath(lang, `/reset-password?token=${encodeURIComponent(request.token)}`)}`;
    // Answer the same way even if sending fails, so nobody learns which emails have accounts.
    await send(request.isNewAccount ? "password_set" : "password_reset", request.user.email, { name: request.user.name, link }, { lang }).catch((error: unknown) => console.error("[mail] reset email failed", error));
  }
  return true;
}
