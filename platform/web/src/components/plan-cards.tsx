import type { ReactNode } from "react";
import { AccountLink } from "./account-link";
import { StoreMarks } from "./brand-marks";
import { Icon } from "./icon";
import { CurrencyPicker, VisitorPrice, type CurrencyWords } from "./visitor-currency";
import { DEFAULT_LANG, formatMessage, formatNumber, messagesFor, type Lang } from "@/i18n";
import type { IconName } from "./icon-names";
import { signUpWithPlan } from "@/lib/billing/chosen-plan";
import { formatAnalyticsKeep, hasFeature, PLAN_INFO, planLimitLines, planPeriodOr, planPrice, planPriceOf, planShownPrice, planStores, planStoresLine, type PlanInfo, type PriceView } from "@/lib/plans";
import { RAW_RETENTION_DAYS } from "@/lib/analytics/types";
import { periodPrices } from "@/lib/billing/period-prices";
import { formatMoney, type Money } from "@/lib/billing/prices";
import { perMonth, type PeriodKey } from "@/lib/billing/periods";

/** 133 What a price is for, in a language: "month", "6 months", "year" … "once". */
export function periodUnitFor(lang: Lang, unit: string): string {
  const m = messagesFor(lang).plans;
  const words: Record<string, string> = { month: m.month, year: m.year, "6 months": m.unit6, "2 years": m.unit24, "3 years": m.unit36, lifetime: m.unitLifetime };
  return words[unit] ?? unit;
}

/**
 * 52 Under the plans: which currency the prices are in, and what a card is
 * charged in. 291.2 The visitor chooses the currency here (dollars by
 * default, any other "about" at the day's rate); the charge is in dollars.
 */
export function CurrencyNote({ lang = DEFAULT_LANG, className }: { lang?: Lang; className?: string }) {
  return <CurrencyPicker lang={lang} words={currencyWords(lang)} className={className} />;
}

/** 291.2 The currency select's words in a language. */
export function currencyWords(lang: Lang): CurrencyWords {
  const m = messagesFor(lang).plans;
  return { label: m.currencyLabel, usd: m.currencyLineUsd, other: m.currencyLineOther };
}

/** 291.2 A price in the visitor's currency: dollars as rendered, "about €27" once they choose another (pounds too, 291.10). */
export function Price({ money, lang = DEFAULT_LANG, className }: { money: Money; lang?: Lang; className?: string }) {
  // Only a dollar price converts (all of them since 291.2); anything else shows as it is.
  if (money.currency !== "USD") return className ? <span className={className}>{formatMoney(money)}</span> : formatMoney(money);
  return <VisitorPrice usd={money.cents} about={messagesFor(lang).plans.currencyAbout} className={className} />;
}
/** 55 "20 GB", "1 TB", "Unlimited storage" in a language. */
export function storageText(lang: Lang, gb: number | null): string {
  const m = messagesFor(lang).plans;
  if (gb === null) return m.unlimitedStorage;
  if (gb >= 1000 && gb % 1000 === 0) return formatMessage(lang, m.tb, { size: formatNumber(lang, gb / 1000) });
  return formatMessage(lang, m.gb, { size: formatNumber(lang, gb, { maximumFractionDigits: 3 }) });
}

/** 72 How long analytics daily totals are kept, in a language: "3 months", "1 year", or "Until the app is deleted". */
export function analyticsKeepText(lang: Lang, months: number | null): string {
  if (lang === "en") return formatAnalyticsKeep(months);
  const m = messagesFor(lang).plans;
  if (months === null) return m.keepForever;
  return months % 12 === 0 ? formatMessage(lang, m.keepYears, { count: months / 12 }) : formatMessage(lang, m.keepMonths, { count: months });
}

/** 72 How long single analytics events are kept (the same on every plan), in a language. */
export function analyticsEventsKeepText(lang: Lang): string {
  return formatMessage(lang, messagesFor(lang).plans.keepDays, { count: RAW_RETENTION_DAYS });
}

/** 55 A plan's key limits (lib/plans.ts `planLimitLines`) in a language. */
export function planLimitLinesFor(lang: Lang, plan: PlanInfo): { icon: IconName; text: string }[] {
  if (lang === "en") return planLimitLines(plan);
  const m = messagesFor(lang).plans;
  const users = plan.limits.appUsers;
  const languages = plan.limits.languages;
  return [
    { icon: "group", text: users === null ? m.unlimitedUsers : formatMessage(lang, m.upToUsers, { count: users }) },
    { icon: "language", text: languages === null ? m.allLanguages : formatMessage(lang, m.languages, { count: languages }) },
    { icon: "smartphone", text: hasFeature(plan, "ios") ? m.androidIos : m.android },
    { icon: "photo_library", text: formatMessage(lang, m.storage, { size: storageText(lang, plan.limits.storageGb) }) },
  ];
}

/** 55 "5 app stores · We publish for you on Google Play and the App Store" in a language (138 on every plan). */
export function planStoresLineFor(lang: Lang, plan: PlanInfo): string {
  if (lang === "en") return planStoresLine(plan);
  const m = messagesFor(lang).plans;
  const { stores, ours } = planStores(plan);
  const who = ours.includes("app_store") ? m.weePublishPlayApple : ours.length ? m.weePublishPlay : m.youPublish;
  return formatMessage(lang, m.storesLine, { count: stores.length, who });
}

/** 55 A plan's price and period in a language; the price itself is the same in every language ("EGP 1,500", "$29"). */
export function planPriceFor(lang: Lang, plan: PlanInfo, view: PriceView, period?: PeriodKey | null): { price: string; period: string | null } {
  const shown = planPrice(plan, view, period ?? undefined);
  const m = messagesFor(lang).plans;
  if (!shown.period) return { price: lang !== "en" && shown.price === PLAN_INFO[plan.id].price ? m.onRequest : shown.price, period: null };
  // 133 Any period ("6 months", "once" for life).
  return { price: shown.price, period: lang === "en" && (shown.period === "month" || shown.period === "year") ? shown.period : periodUnitFor(lang, shown.period) };
}

/**
 * 291.2 A plan's price for a period (else its main one) as amounts: the
 * shown price with the team's pounds for it, and per month the same way
 * (none for a month or lifetime). Null when the plan has no price.
 */
export function planAmounts(plan: PlanInfo, view: PriceView, period?: PeriodKey | null): { price: Money; egp: number; perMonth: { money: Money; egp: number } | null } | null {
  const key = planPeriodOr(plan, period);
  const own = planPriceOf(plan, key);
  const price = planShownPrice(plan, view, key);
  if (!own || !price) return null;
  const month = key === "1" ? null : perMonth(price, key);
  const egpMonth = key === "1" ? null : perMonth({ cents: own.egpCents, currency: "EGP" }, key);
  return { price, egp: own.egpCents, perMonth: month && egpMonth ? { money: month, egp: egpMonth.cents } : null };
}

/** 291.2 A message with "{price}" in it, the price as a node (the visitor's currency): "{price}/month". */
export function withPrice(message: string, price: ReactNode): ReactNode {
  const at = message.indexOf("{price}");
  if (at < 0) return message;
  return (
    <>
      {message.slice(0, at)}
      {price}
      {message.slice(at + "{price}".length)}
    </>
  );
}

/**
 * 133 A plan card's price for the period chosen (else its main one), with
 * what it comes to per month and the saving, or a note that the plan isn't
 * sold for that period. 146 The regular plans' cards and Studio's share it.
 */
export function PlanPrice({ plan, view, lang, period = null }: { plan: PlanInfo; view: PriceView; lang: Lang; period?: PeriodKey | null }) {
  const m = messagesFor(lang).plans;
  const shown = planPriceFor(lang, plan, view, period);
  const chosen = period ? periodPrices(plan, view).find((p) => p.key === period) : null;
  // 291.2 The amounts themselves, for the visitor's currency.
  const amounts = planAmounts(plan, view, period);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-1.5" data-plan-price="">
        <span className={`font-extrabold tracking-[-0.5px] ${shown.period ? "text-[34px]" : "text-[26px]"}`}>
          {shown.period && amounts ? <Price money={amounts.price} lang={lang} /> : shown.price}
        </span>
        {shown.period ? <span className="text-[15px] font-medium text-muted">{formatMessage(lang, m.perPeriod, { period: shown.period })}</span> : null}
      </div>
      {/* 133 Per month and the saving, worked out from the prices. */}
      {chosen && (chosen.perMonth || chosen.saving) ? (
        <div className="-mt-3 flex flex-wrap items-center gap-2 text-[13px] text-muted" data-per-month="">
          {chosen.perMonth && amounts?.perMonth ? <span dir="auto">{withPrice(m.perMonth, <Price money={amounts.perMonth.money} lang={lang} />)}</span> : null}
          {chosen.saving ? <span className="rounded-full bg-success-bg px-2 py-0.5 text-[12px] font-bold text-success">{formatMessage(lang, m.save, { percent: chosen.saving })}</span> : null}
        </div>
      ) : period && !chosen && shown.period ? (
        <span className="-mt-3 text-[13px] text-muted" data-not-in-period="">
          {m.notInPeriod}
        </span>
      ) : null}
    </>
  );
}

/**
 * A line's first number, marked so the home page counts up to it as the
 * plans come into view (src/site/story/effects.tsx `data-count`). The text
 * reads the same everywhere, and stays as it is on pages without the effect.
 */
function counted(text: string): ReactNode {
  const match = /\d[\d.,]*\d|\d/.exec(text);
  if (!match) return text;
  return (
    <>
      {text.slice(0, match.index)}
      <span data-count={match[0].replace(/[.,]/g, "")}>{match[0]}</span>
      {text.slice(match.index + match[0].length)}
    </>
  );
}

/**
 * 32 The plans side by side, as on the pricing page and the home page: name,
 * price, key limits, the stores (41), highlights and a button. Four columns
 * on wide screens, two on tablets, and a row to swipe through on phones.
 * 52 Prices in the visitor's currency: pounds in Egypt, dollars elsewhere.
 * 55 Words in the page's language (the plans' texts already translated, lib/marketing-lang.ts `planFor`).
 */
export function PlanCards({
  plans,
  view,
  headingLevel = 2,
  lang = DEFAULT_LANG,
  period = null,
  trialOf,
}: {
  plans: PlanInfo[];
  view: PriceView;
  headingLevel?: 2 | 3;
  lang?: Lang;
  /** 133 The billing period the visitor chose: each plan shows it when it has it (else its own main price). */
  period?: PeriodKey | null;
  /** 320 A plan's free trial (src/site/trial.tsx `cardTrial`): the line under its price and its button's words; null when it starts with none. */
  trialOf?: (plan: PlanInfo) => { line: ReactNode; start: string } | null;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const m = messagesFor(lang).plans;
  return (
    <ul
      aria-label={m.list}
      data-pricing-plans=""
      data-currency={view.display}
      // 133 Rows of four (two on tablets) at one card width, a last row with fewer cards centred; the phone's row to swipe as before.
      className="-mx-4 flex list-none snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-4 pb-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-5 sm:overflow-visible sm:px-0"
    >
      {plans.map((plan) => {
        // 133 The team's highlighted plan, with its own badge or "Most popular".
        const featured = plan.featured === true;
        const { stores } = planStores(plan);
        const trial = trialOf?.(plan) ?? null;
        return (
          <li
            key={plan.id}
            data-plan={plan.id}
            className={`relative flex w-[84%] max-w-[340px] flex-none snap-start flex-col gap-5 rounded-[22px] p-6 transition-[box-shadow,border-color] duration-200 sm:w-[calc((100%-1.25rem)/2)] sm:max-w-none lg:w-[calc((100%-3.75rem)/4)] ${
              featured
                ? "border-2 border-midnight bg-white shadow-[0_28px_56px_-30px_rgba(14,13,36,0.45)]"
                : "border border-line bg-white hover:border-line-strong hover:shadow-[0_20px_40px_-28px_rgba(14,13,36,0.35)]"
            }`}
          >
            {featured ? (
              <span className="absolute -top-3.5 start-6 flex items-center gap-1 rounded-full bg-midnight py-1 ps-2 pe-3 text-xs font-bold text-white">
                <Icon name="star" size={16} filled className="text-ember" />
                {plan.badge || m.mostPopular}
              </span>
            ) : null}
            <div className="flex flex-col gap-1.5">
              {/* 133 The team's words may be in another script than the page's: each keeps its own direction. */}
              <Heading className="m-0 text-xl font-extrabold tracking-[-0.3px]">
                <bdi>{plan.name}</bdi>
              </Heading>
              <span dir="auto" className="min-h-[2lh] text-sm leading-snug text-muted">
                {plan.tagline}
              </span>
            </div>
            <PlanPrice plan={plan} view={view} lang={lang} period={period} />
            {trial?.line}
            <ul aria-label={formatMessage(lang, m.limits, { plan: plan.name })} className="m-0 flex list-none flex-col gap-2 rounded-xl bg-sand p-3.5 text-sm font-semibold text-ink-2">
              {planLimitLinesFor(lang, plan).map((line) => (
                <li key={line.icon} className="flex items-center gap-2.5">
                  <Icon name={line.icon} size={20} className="text-ink-4" />
                  {/* 299.8 One element: on its own in the row, the marked number would stand apart from its words. */}
                  <span className="min-w-0">{counted(line.text)}</span>
                </li>
              ))}
            </ul>
            {/* 41 The stores the plan's apps can be on, and who publishes them. */}
            <div className="flex flex-col gap-2" data-plan-stores="">
              <span className="text-xs font-bold tracking-[0.8px] text-muted uppercase">{m.publishTo}</span>
              <StoreMarks stores={stores} label={formatMessage(lang, m.stores, { plan: plan.name })} size={15} />
              <span className="text-[13px] font-semibold text-ink-4">{planStoresLineFor(lang, plan)}</span>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2.5 border-t border-line-soft p-0 pt-5 text-[15px]">
              {plan.highlights.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-px flex h-5 w-5 flex-none items-center justify-center rounded-full bg-success-bg text-success">
                    <Icon name="check" size={15} />
                  </span>
                  <bdi className="min-w-0">{item}</bdi>
                </li>
              ))}
            </ul>
            <AccountLink
              href={signUpWithPlan(lang, { plan: plan.id, period })}
              // 146 The period chosen on the pricing page goes with it to the dashboard's plan cards.
              signedInHref={`/dashboard/license?plan=${plan.id}${period ? `&period=${period}` : ""}#change-plan`}
              signedIn={formatMessage(lang, m.choose, { plan: plan.name })}
              className={`mt-auto flex min-h-[50px] items-center py-2 leading-snug justify-center rounded-xl text-base font-bold no-underline transition-colors ${
                featured ? "bg-midnight text-white hover:bg-ink-3 hover:text-white" : "border border-midnight text-midnight hover:bg-midnight hover:text-white"
              }`}
            >
              {trial?.start ?? formatMessage(lang, m.startWith, { plan: plan.name })}
            </AccountLink>
          </li>
        );
      })}
    </ul>
  );
}
