import type { ReactNode } from "react";
import { AccountLink } from "@/components/account-link";
import { StoreMarks } from "@/components/brand-marks";
import { Icon } from "@/components/icon";
import { planAmounts, planLimitLinesFor, planPriceFor, planStoresLineFor, Price, storageText, withPrice } from "@/components/plan-cards";
import { pagesText, studioCardLines } from "@/components/studio-marketing";
import { WhatsAppLink } from "@/components/whatsapp-link";
import type { Contact } from "@/lib/contact";
import { signUpWithPlan } from "@/lib/billing/chosen-plan";
import { periodPrices } from "@/lib/billing/period-prices";
import type { PeriodKey } from "@/lib/billing/periods";
import { hasFeature, planStores, type PlanInfo, type PriceView } from "@/lib/plans";
import { trialPeriod, trialText, type SiteTrial } from "@/lib/site-trial";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { richText } from "@/i18n/rich";
import { studioPlanLine } from "./studio-plan-line";
import { TrialPrice } from "./trial";

/**
 * 154 The pricing page's plan cards in their Day and night look (pricing.css):
 * compact, the plan's first highlights and the rest folded under "See
 * everything (+N)", with nothing left out: a regular plan's limits and app
 * stores, a Studio plan's stores and the choices it doesn't include are in
 * the fold. The app's on the day, Studio's on the night band, where "Every
 * Studio plan has" widens to fill the row when there are one or two Studio
 * plans. The regular cards keep `data-pricing-plans`, the Studio cards
 * `data-studio-plans`, and both the price, per month, saving and "Not sold
 * for this period" marks the other pages' cards have.
 */

/** How many highlights a card shows before the fold. */
export const CARD_HIGHLIGHTS = 4;

type Family = "regular" | "studio";

/** 299.10 A plan to mark among the cards, and the words on it. */
export interface PlanMark {
  plan: PlanInfo["id"];
  label: string;
}

/** A line on a card: its words and, for a Studio choice, that it's one (`data-included`). */
interface Line {
  text: string;
  included?: boolean;
}

/** A card's lines in order: the regular plan's highlights; a Studio plan's pages, phones, choices, other lines and storage, each said once. */
export function cardLines(lang: Lang, plan: PlanInfo, family: Family): Line[] {
  if (family === "regular") return plan.highlights.map((text) => ({ text }));
  const words = messagesFor(lang).plans;
  const { included, other } = studioCardLines(lang, plan);
  return [
    { text: pagesText(lang, plan) },
    { text: hasFeature(plan, "ios") ? words.androidIos : words.android },
    ...included.map((text) => ({ text, included: true })),
    ...other.map((text) => ({ text })),
    { text: formatMessage(lang, words.storage, { size: storageText(lang, plan.limits.storageGb) }) },
  ];
}

/** The Studio choices a plan doesn't include. */
export function missingChoices(lang: Lang, plan: PlanInfo): string[] {
  return studioCardLines(lang, plan).missing;
}

function Tick({ off = false }: { off?: boolean }) {
  return <Icon name={off ? "close" : "check"} size={18} className={`pr-tick ${off ? "is-off" : ""}`} />;
}

function LineItem({ line }: { line: Line }) {
  return (
    <li data-included={line.included ? "" : undefined}>
      <Tick />
      <bdi className="min-w-0">{line.text}</bdi>
    </li>
  );
}

/**
 * 154 The picker's hint under a period: "Pay once" for life, else the
 * saving the plans of both products have for it, never more than a plan
 * saves: "Save 20%" when they save about the same (the least of them, as
 * prices rounded to EGP 50 move a saving by a point or two), "Save up to
 * 25%" when they differ more; none when no plan saves on it (monthly).
 */
export function periodHint(lang: Lang, plans: PlanInfo[], view: PriceView, key: PeriodKey): string | null {
  const w = messagesFor(lang).plans;
  if (key === "lifetime") return w.payOnce;
  const savings = plans.flatMap((plan) => periodPrices(plan, view).filter((p) => p.key === key).map((p) => p.saving ?? 0));
  const top = Math.max(0, ...savings);
  if (!top) return null;
  const least = Math.min(...savings);
  return least > 0 && top - least <= 2 ? formatMessage(lang, w.save, { percent: least }) : formatMessage(lang, w.saveUpTo, { percent: top });
}

/** A card's price for the period chosen (else its main one), per month and the saving, or why it isn't sold for it; on request, how it's agreed. 320 Then its free trial, when it starts with one. */
function CardPrice({ plan, view, lang, period, trial }: { plan: PlanInfo; view: PriceView; lang: Lang; period: PeriodKey | null; trial: SiteTrial | null }) {
  const m = messagesFor(lang).plans;
  const shown = planPriceFor(lang, plan, view, period);
  const chosen = period ? periodPrices(plan, view).find((p) => p.key === period) : null;
  // 291.2 In the visitor's currency once they choose one.
  const amounts = planAmounts(plan, view, period);
  const withTrial = trialPeriod(trial, plan, view, period) !== null;
  return (
    <div className="pr-plan-money">
      <div className="pr-plan-price" data-plan-price="">
        {shown.period ? (
          <>
            <span className="pr-amt">{amounts ? <Price money={amounts.price} lang={lang} /> : shown.price}</span>
            <span className="pr-per">{formatMessage(lang, m.perPeriod, { period: shown.period })}</span>
          </>
        ) : (
          <span className="pr-amt is-request">{shown.price}</span>
        )}
      </div>
      {!shown.period ? (
        <div className="pr-plan-sub">
          <span>{m.onRequestNote}</span>
        </div>
      ) : chosen && (chosen.perMonth || chosen.saving) ? (
        <div className="pr-plan-sub" data-per-month="">
          {chosen.perMonth && amounts?.perMonth ? <span dir="auto">{withPrice(m.perMonth, <Price money={amounts.perMonth.money} lang={lang} />)}</span> : null}
          {chosen.saving ? <span className="pr-save">{formatMessage(lang, m.save, { percent: chosen.saving })}</span> : null}
        </div>
      ) : period && !chosen ? (
        <div className="pr-plan-sub">
          <span data-not-in-period="">{m.notInPeriod}</span>
        </div>
      ) : period === "lifetime" ? (
        <div className="pr-plan-sub">
          <span className="pr-life">
            <Icon name="diamond" size={15} filled />
            {m.periodLifetime}
          </span>
        </div>
      ) : withTrial ? null : (
        <div className="pr-plan-sub" aria-hidden="true">
          {" "}
        </div>
      )}
      {withTrial ? <TrialPrice trial={trial} plan={plan} view={view} lang={lang} period={period} className="pr-plan-trial" /> : null}
    </div>
  );
}

/** One compact card. 299.10 `mark`: what it says when it's the plan the page is about ("For this app"); `quiet`: a featured plan beside that one. */
function PlanCard({ plan, family, view, lang, period, trial = null, mark, quiet = false, lower = null }: { plan: PlanInfo; family: Family; view: PriceView; lang: Lang; period: PeriodKey | null; /** 320 The free trial of an account's first plan, while there is one. */ trial?: SiteTrial | null; mark?: string; quiet?: boolean; /** 299.18 The Studio plan before it. */ lower?: PlanInfo | null }) {
  const m = messagesFor(lang).plans;
  const night = family === "studio";
  const featured = plan.featured === true;
  const tagline = plan.tagline || (night ? studioPlanLine(lang, plan, lower) : "");
  const badge = [mark, featured ? plan.badge || m.mostPopular : null].filter(Boolean).join(" · ");
  const lines = cardLines(lang, plan, family);
  const shown = lines.slice(0, CARD_HIGHLIGHTS);
  const rest = lines.slice(CARD_HIGHLIGHTS);
  const limits = family === "regular" ? planLimitLinesFor(lang, plan) : [];
  const missing = family === "studio" ? missingChoices(lang, plan) : [];
  // Everything in the fold, counted: the other lines, a regular plan's limits, the stores, what a Studio plan doesn't include.
  const more = rest.length + limits.length + 1 + missing.length;
  return (
    // 253 An address for each plan's card (/pricing#plan-studio_3): New Year's page links to its one plan.
    <li id={`plan-${plan.id}`} data-plan={plan.id} className={`pr-plan ${badge ? "is-featured" : ""}${mark ? " is-marked" : quiet && featured ? " is-quiet" : ""}`} style={{ scrollMarginTop: 96 }}>
      {badge ? (
        <span className="pr-plan-badge">
          <Icon name={mark ? "check_circle" : "star"} size={15} filled />
          {badge}
        </span>
      ) : null}
      <div className="pr-plan-head">
        {/* 133 The team's words may be in another script than the page's: each keeps its own direction. */}
        <h3 className="pr-plan-name">
          <bdi>{plan.name}</bdi>
        </h3>
        {tagline ? (
          <p dir="auto" className="pr-plan-tag">
            {tagline}
          </p>
        ) : null}
      </div>
      <CardPrice plan={plan} view={view} lang={lang} period={period} trial={trial} />
      <ul className="pr-plan-list">
        {shown.map((line) => (
          <LineItem key={line.text} line={line} />
        ))}
      </ul>
      <details className="pr-more" data-plan-more="">
        <summary>
          <span>{m.seeEverything}</span>
          <span className="pr-cnt" dir="ltr">
            +{more}
          </span>
          <Icon name="expand_more" size={18} className="pr-chev" />
        </summary>
        {rest.length ? (
          <ul className="pr-plan-list is-more">
            {rest.map((line) => (
              <LineItem key={line.text} line={line} />
            ))}
          </ul>
        ) : null}
        {limits.length ? (
          <ul aria-label={formatMessage(lang, m.limits, { plan: plan.name })} className="pr-limits">
            {limits.map((line) => (
              <li key={line.icon}>
                <Icon name={line.icon} size={18} />
                {line.text}
              </li>
            ))}
          </ul>
        ) : null}
        {/* 41 The stores the plan's apps can be on, and who publishes them. */}
        <div className="pr-stores" data-plan-stores="">
          <span className="pr-stores-label">{m.publishTo}</span>
          <StoreMarks stores={planStores(plan).stores} label={formatMessage(lang, m.stores, { plan: plan.name })} size={14} tone={night ? "dark" : "light"} />
          <span className="pr-stores-line">{planStoresLineFor(lang, plan)}</span>
        </div>
        {/* 146 What a Studio plan doesn't include. */}
        {missing.length ? (
          <div className="pr-missing" data-not-included="">
            <span className="pr-missing-title">{formatMessage(lang, messagesFor(lang).studio.notInPlan, { count: missing.length })}</span>
            <ul className="pr-plan-list is-more">
              {missing.map((label) => (
                <li key={label} className="is-off">
                  <Tick off />
                  <span>
                    {label}
                    <span className="sr-only">{formatMessage(lang, messagesFor(lang).pricing.notIncluded, { plan: plan.name })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </details>
      <AccountLink
        // 299.18 The plan and its period go to the sign-up, and wait on the Plan page.
        href={signUpWithPlan(lang, { plan: plan.id, period })}
        // 146 The period chosen on the pricing page goes with it to the dashboard's plan cards; a Studio plan is chosen in Studio.
        signedInHref={night ? "/studio" : `/dashboard/license?plan=${plan.id}${period ? `&period=${period}` : ""}#change-plan`}
        signedIn={formatMessage(lang, m.choose, { plan: plan.name })}
        className={`pr-plan-cta ${mark || (featured && !quiet) ? "is-primary" : ""}`}
      >
        {trial && trialPeriod(trial, plan, view, period) ? trialText(lang, trial, "start", { plan: plan.name }) : formatMessage(lang, m.startWith, { plan: plan.name })}
      </AccountLink>
    </li>
  );
}

/** The regular apps' plans, on the day. */
export function RegularPlanCards({ plans, view, lang, period, trial = null }: { plans: PlanInfo[]; view: PriceView; lang: Lang; period: PeriodKey | null; trial?: SiteTrial | null }) {
  return (
    <ul aria-label={messagesFor(lang).plans.list} data-pricing-plans="" data-currency={view.display} className="pr-grid">
      {plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} family="regular" view={view} lang={lang} period={period} trial={trial} />
      ))}
    </ul>
  );
}

/** Studio's own plans on the night band, or on request; then what every Studio plan has, widened to fill the row. 299.10 `mark`: the plan a story's app needs, marked and first on a phone. */
export function StudioPlanCards({ plans, view, lang, period, contact, mark, label, trial = null }: { plans: PlanInfo[]; view: PriceView; lang: Lang; period: PeriodKey | null; contact: Contact; mark?: PlanMark; /** 323 What the list is called, as the page says it now. */ label?: string; trial?: SiteTrial | null }) {
  const s = messagesFor(lang).studio;
  const wa = (chunk: string): ReactNode => (
    <WhatsAppLink lines={contact.lines}>
      {chunk}
    </WhatsAppLink>
  );
  return (
    <div data-studio-plans="">
      <ul aria-label={label ?? s.plansTitle} className="pr-grid">
        {plans.map((plan, at) => (
          <PlanCard key={plan.id} plan={plan} family="studio" view={view} lang={lang} period={period} trial={trial} lower={plans[at - 1]} mark={mark?.plan === plan.id ? mark.label : undefined} quiet={Boolean(mark)} />
        ))}
        {plans.length ? null : (
          <li className="pr-plan pr-on-request" data-studio-on-request="">
            <Icon name="forum" size={24} className="pr-on-request-icon" />
            <p>{richText(s.plansOnRequest, { link: wa })}</p>
          </li>
        )}
        {/* Grows to fill the row: beside one or two Studio plans its list takes two or three columns (pricing.css). */}
        <li className="pr-plan pr-basics" data-studio-basics="">
          <div className="pr-basics-head">
            <span className="pr-basics-mark">
              <Icon name="dashboard_customize" size={19} />
            </span>
            <h3 className="pr-plan-name">{s.everyPlan}</h3>
          </div>
          <ul className="pr-plan-list">
            {[s.base1, s.base2, s.base3, s.base4, s.base5, s.base6, s.base7, s.base8].map((item) => (
              <li key={item}>
                <Tick />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </div>
  );
}
