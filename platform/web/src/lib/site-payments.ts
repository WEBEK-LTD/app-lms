import "server-only";
import { cache } from "react";
import { PAY_WORDS } from "@/content/paypal-words";
import type { Lang } from "@/i18n/config";
import { getStore } from "./data";
import type { DataStore } from "./data/store";
import { paymentApiUrls } from "./env";
import { platformSetting, yallappBilling } from "./settings/platform";

/**
 * 320 Whether a visitor's plan can be paid through this account of Yallapp's
 * (Admin › Settings): turned on, with its keys, and not test keys (those take
 * only the team's testers, `yallappPlanAccounts`), except with the tests'
 * stand-in. The website names a gateway only then.
 */
export async function visitorsPayWith(store: DataStore, gateway: "stripe" | "paypal"): Promise<boolean> {
  const [billing, saved] = await Promise.all([yallappBilling(store), platformSetting(store, gateway)]);
  if (!saved || !billing.methods?.includes(gateway)) return false;
  return !saved.value.sandbox || Boolean(paymentApiUrls()[gateway]);
}

/** Whether the website says plans can be paid with PayPal, once per render; not when the database can't be read (a build). */
export const sitePaypal = cache(async (): Promise<boolean> => {
  try {
    return await visitorsPayWith(await getStore(), "paypal");
  } catch {
    return false;
  }
});

/** A text about paying for a plan with PayPal named, or not (content/paypal-words.ts). Both ways, so a version the team saved with the other words follows too. */
export function withPaypal(lang: Lang, text: string, paypal: boolean): string {
  return PAY_WORDS[lang].reduce((said, words) => (paypal ? said.replaceAll(words.card, words.paypal) : said.replaceAll(words.paypal, words.card)), text);
}
