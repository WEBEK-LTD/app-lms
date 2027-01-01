import { Price, planAmounts, withPrice } from "@/components/plan-cards";
import type { Money } from "@/lib/billing/prices";
import type { PeriodKey } from "@/lib/billing/periods";
import type { PlanInfo, PriceView } from "@/lib/plans";
import { trialAmong, trialNote, trialPeriod, trialText, type SiteTrial } from "@/lib/site-trial";
import type { Lang } from "@/i18n";
import { richText } from "@/i18n/rich";

/** 320 "7 days free, then $199 a year" on a plan's card, for the period it shows; nothing when paying for it doesn't start with the trial (for life, on request, not sold for the period). With `first`, a price an offer's code lowers: "7 days free, then $129 for the first year". */
export function TrialPrice({ trial, plan, view, lang, period = null, first, className }: { trial: SiteTrial | null; plan: PlanInfo; view: PriceView; lang: Lang; period?: PeriodKey | null; first?: Money | null; className?: string }) {
  const key = trialPeriod(trial, plan, view, period);
  const price = key ? (first ?? planAmounts(plan, view, key)?.price) : null;
  if (!trial || !key || !price) return null;
  return (
    <p className={className} data-plan-trial={key}>
      {withPrice(trialText(lang, trial, first ? "cardFirst" : "card", { period: key }), <Price money={price} lang={lang} />)}
    </p>
  );
}

/** 320 The trial on a plan's card of the home page (components/plan-cards.tsx `PlanCards`): its line and its button's words; null when the plan starts without one. */
export function cardTrial(trial: SiteTrial | null, view: PriceView, lang: Lang, className: string) {
  return (plan: PlanInfo) =>
    trial && trialPeriod(trial, plan, view, null)
      ? { line: <TrialPrice trial={trial} plan={plan} view={view} lang={lang} className={className} />, start: trialText(lang, trial, "start", { plan: plan.name }) }
      : null;
}

/** 320 Under the plans, while a card says the trial: once per account, how to pay nothing, the one app file until the first charge, and that the app stops unless the plan is paid. */
export function TrialNote({ trial, plans, view, lang, period = null, className }: { trial: SiteTrial | null; plans: PlanInfo[]; view: PriceView; lang: Lang; period?: PeriodKey | null; className?: string }) {
  if (!trial || !trialAmong(trial, plans, view, period)) return null;
  return (
    <p className={className} data-trial-note="">
      {richText(trialNote(lang, trial), { b: (chunk) => <strong>{chunk}</strong> })}
    </p>
  );
}
