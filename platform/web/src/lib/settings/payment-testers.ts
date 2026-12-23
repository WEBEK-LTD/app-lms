import type { PaymentTestersSetting } from "../data/types";
import { normalizeEmail, validEmail } from "../mailing/contacts";

/**
 * 291.12 The accounts that can pay with a gateway's test keys (Admin ›
 * Settings › Payments). Test keys take no money: anyone can pay with a
 * gateway's public test card, and what is paid for is really given. So while
 * an account of Yallapp's has test keys, only these can pay through it
 * (lib/settings/platform.ts yallappPlanAccounts); for everyone else it isn't
 * there.
 */

export const PAYMENT_TESTERS_MAX = 50;

/** The addresses as typed, one a line (or between commas), once each; or the first one that isn't an address, or too many. */
export function readPaymentTesters(text: string): { ok: true; emails: string[] } | { ok: false; error: string } {
  const typed = text.split(/[\s,;]+/).filter(Boolean);
  const emails: string[] = [];
  for (const value of typed) {
    const email = normalizeEmail(value);
    if (!validEmail(email)) return { ok: false, error: `“${value.slice(0, 80)}” isn't an email address.` };
    if (!emails.includes(email)) emails.push(email);
  }
  if (emails.length > PAYMENT_TESTERS_MAX) return { ok: false, error: `At most ${PAYMENT_TESTERS_MAX} accounts.` };
  return { ok: true, emails };
}

/** Whether the account signed in with this email is one of them. */
export function isPaymentTester(setting: PaymentTestersSetting | null | undefined, email: string | null | undefined): boolean {
  const mine = normalizeEmail(email);
  return mine !== "" && Array.isArray(setting?.emails) && setting.emails.some((e) => normalizeEmail(e) === mine);
}
