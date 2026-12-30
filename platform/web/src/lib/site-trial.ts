import "server-only";
import { cache } from "react";
import { TRIAL_WORDS, type TrialWords } from "@/content/trial-words";
import { formatMessage, type Lang } from "@/i18n";
import { planTrial, trialPossible } from "./billing/trial";
import type { PeriodKey } from "./billing/periods";
import { offerFor } from "./billing/prices";
import { getStore } from "./data";
import type { DataStore } from "./data/store";
import type { PlanTrialSetting } from "./data/types";
import { paymentApiUrls } from "./env";
import { faqFor } from "./marketing-lang";
import { FAQ } from "./marketing";
import { planPeriodOr, planPriceOf, PLANS, type Plan, type PlanInfo, type PriceView } from "./plans";
import { platformSetting, yallappBilling } from "./settings/platform";
import { featureOn, getSwitches } from "./switches";

/**
 * 320 The free trial as the public pages tell it (content/trial-words.ts):
 * the team's setting (lib/billing/trial.ts), and only while a visitor can
 * pay for a plan by card through Stripe, the one gateway it works with.
 */
export interface SiteTrial extends PlanTrialSetting {
  /** The plans the team takes no card payment for (Admin › Switches): they start without a trial. */
  withoutCard: Plan[];
}

/** Whether a visitor's plan can be paid through Yallapp's Stripe account: turned on, with its keys, and not test keys (those take only the team's testers, `yallappPlanAccounts`), except with the tests' stand-in. */
async function paidByStripe(store: DataStore): Promise<boolean> {
  const [billing, stripe] = await Promise.all([yallappBilling(store), platformSetting(store, "stripe")]);
  if (!stripe || !billing.methods?.includes("stripe")) return false;
  return !stripe.value.sandbox || Boolean(paymentApiUrls().stripe);
}

/** The trial the website shows, or null when it says nothing of one: 0 days, no Stripe, or a database that can't be read (a build). */
export async function siteTrialOf(store: DataStore): Promise<SiteTrial | null> {
  try {
    const trial = await planTrial(store);
    if (trial.days <= 0 || !(await paidByStripe(store))) return null;
    const switches = await getSwitches(store);
    return { ...trial, withoutCard: PLANS.filter((id) => !featureOn(switches, "plan_card_payments", id)) };
  } catch {
    return null;
  }
}

/** `siteTrialOf`, once per render. */
export const siteTrial = cache(async (): Promise<SiteTrial | null> => {
  try {
    return await siteTrialOf(await getStore());
  } catch {
    return null;
  }
});

/** The period a plan's card shows, when paying for it starts with the trial; null for life, on request, a period the plan isn't sold for, or a price Stripe can't charge. */
export function trialPeriod(trial: SiteTrial | null, plan: PlanInfo, view: PriceView, period: PeriodKey | null): PeriodKey | null {
  if (!trial || trial.withoutCard.includes(plan.id)) return null;
  const key = planPeriodOr(plan, period);
  if ((period && key !== period) || !trialPossible("stripe", key)) return null;
  const price = planPriceOf(plan, key);
  return price && offerFor(price, view.display, "stripe", view.egpPerUsd) ? key : null;
}

/** Whether any of these plans' cards shows the trial: the line under them says how it works. */
export function trialAmong(trial: SiteTrial | null, plans: PlanInfo[], view: PriceView, period: PeriodKey | null): boolean {
  return plans.some((plan) => trialPeriod(trial, plan, view, period) !== null);
}

/** One of the trial's texts, its days filled in; `{price}` stays, for the page to draw (`withPrice`). */
export function trialText(lang: Lang, trial: SiteTrial, field: Exclude<keyof TrialWords, "days">, values: Record<string, string> = {}): string {
  const words = TRIAL_WORDS[lang];
  return formatMessage(lang, words[field], { price: "{price}", ...values, days: formatMessage(lang, words.days, { count: trial.days }) });
}

/** A text and, while the stores wait for the first charge, what does; then what always follows. */
const joined = (parts: (string | null)[], between: string) => parts.filter(Boolean).join(between);

/** The line under the plans: how the trial works (`<b>` marked). */
export function trialNote(lang: Lang, trial: SiteTrial): string {
  return joined([trialText(lang, trial, "note"), trial.publishing ? null : trialText(lang, trial, "noteStores")], " ");
}

/** The question about the trial and its answer (Markdown), for the pricing and FAQ pages. */
export function trialQuestion(lang: Lang, trial: SiteTrial): { q: string; a: string } {
  const text = (field: Parameters<typeof trialText>[2]) => trialText(lang, trial, field);
  return { q: text("question"), a: joined([text("answer"), trial.publishing ? null : text("answerStores"), text("answerOnce")], "\n\n") };
}

/** The question the trial's comes after, by its English words. */
export const PAY_QUESTION = "How do I pay?";
/** The plans' guide, and the heading its section on the trial comes before (its place among the guide's sections; the end when the team's text has none). */
export const PLANS_GUIDE = "doc-plans-and-billing";
const GUIDE_BEFORE: Record<Lang, string> = { en: "Coupons", ar: "القسائم", tr: "Kuponlar" };

const headingAt = (source: string, heading: string) => {
  const at = `\n${source}`.indexOf(`\n${heading}\n`);
  return at < 0 ? -1 : at;
};

/** The FAQ (Markdown, ## a group, ### a question) with the trial's question after "How do I pay?", else at the end of the last group. */
export function faqWithTrial(lang: Lang, entries: string, trial: SiteTrial): string {
  const { q, a } = trialQuestion(lang, trial);
  if (headingAt(entries, `### ${q}`) >= 0) return entries;
  const own = `### ${q}\n\n${a}\n\n`;
  const group = FAQ.findIndex((g) => g.items.some((item) => item.q === PAY_QUESTION));
  const pay = group < 0 ? undefined : faqFor(lang)[group]?.items[FAQ[group]!.items.findIndex((item) => item.q === PAY_QUESTION)]?.q;
  const at = pay ? headingAt(entries, `### ${pay}`) : -1;
  if (at < 0) return `${entries.trimEnd()}\n\n${own.trimEnd()}\n`;
  // The next question or group: the trial's goes before it.
  const from = entries.indexOf("\n", at);
  const next = from < 0 ? -1 : entries.slice(from).search(/^#{2,3} /m);
  return next < 0 ? `${entries.trimEnd()}\n\n${own.trimEnd()}\n` : entries.slice(0, from + next) + own + entries.slice(from + next);
}

/** The plans' guide (Markdown) with its section on the trial. */
export function guideWithTrial(lang: Lang, body: string, trial: SiteTrial): string {
  const text = (field: Parameters<typeof trialText>[2]) => trialText(lang, trial, field);
  const section = joined([`## ${text("guideTitle")} {#free-trial}`, text("guide"), trial.publishing ? null : text("guideStores"), text("guideOnce")], "\n\n");
  const at = headingAt(body, `## ${GUIDE_BEFORE[lang]}`);
  return at < 0 ? `${body.trimEnd()}\n\n${section}\n` : `${body.slice(0, at)}${section}\n\n${body.slice(at)}`;
}

/**
 * A page's texts with the trial's while there is one (lib/content/get.ts):
 * the FAQ's question and the plans' guide's section. They are added here,
 * not kept in the texts the team edits, so they follow the setting (their
 * days, or none) and show beside a version the team saved.
 */
export function withTrial(key: string, lang: Lang, fields: Record<string, string>, trial: SiteTrial | null): Record<string, string> {
  if (!trial) return fields;
  if (key === "faq" && fields.entries) return { ...fields, entries: faqWithTrial(lang, fields.entries, trial) };
  if (key === PLANS_GUIDE && fields.body) return { ...fields, body: guideWithTrial(lang, fields.body, trial) };
  return fields;
}

/** Whether the trial adds anything to a page's texts. */
export const saysTrial = (key: string): boolean => key === "faq" || key === PLANS_GUIDE;
