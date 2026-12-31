import { analyticsEventsKeepText, analyticsKeepText, planAmounts } from "@/components/plan-cards";
import type { ChooserMoney, ChooserOffer, ChooserPrice, ChooserWay } from "@/components/plan-chooser";
import { formatDate } from "@/components/ui";
import type { DashboardText } from "../dashboard-words";
import { renewalLabel, type StorageRenewal } from "../media/packs";
import { needsBillingAddress, PROVIDER_NAME, type PaymentProviderId } from "../payments/provider";
import { formatLimit, formatStorage, hasFeature, limitDefName, planPriceOf, type Plan, type PlanInfo, type PlanLimitDef, type PriceView } from "../plans";
import type { CardPlan } from "./card-plans";
import { periodPrices, periodsAmong, startPeriod } from "./period-prices";
import { nextCharge, paymentMonthsOf, type PeriodKey } from "./periods";
import { formatMoney, offerFor, sumOffers, type Money, type Offer } from "./prices";
import { renewsBy } from "./subscriptions";
import { trialPossible } from "./trial";

/**
 * 296 What the plan chooser shows (components/plan-chooser.tsx) on the plan
 * page and on the page of an account waiting for its first payment: the
 * cards' lines and prices, the periods, and what each way to pay charges.
 */

const SUPPORT_KEY = {
  email: "license.supportEmail",
  whatsapp: "license.supportWhatsapp",
  priority: "license.supportPriority",
  dedicated: "license.supportDedicated",
} as const;

/** The few lines that tell the tiers apart, on a plan card; 133 with its page limit and the team's own limits. */
export function planLines(plan: PlanInfo, { t, lang }: Pick<DashboardText, "t" | "lang">, limitDefs: PlanLimitDef[] = []): string[] {
  const { appUsers, languages, storageGb, analyticsMonths } = plan.limits;
  const extra = limitDefs.filter((d) => plan.extraLimits && d.id in plan.extraLimits).map((d) => t("license.lineExtra", { name: limitDefName(d, lang), value: formatLimit(plan.extraLimits![d.id] ?? null, t("license.unlimited")) }));
  return [
    hasFeature(plan, "ios") ? t("license.lineAndroidIos") : t("license.lineAndroid"),
    appUsers === null ? t("license.lineUsersUnlimited") : t("license.lineUsers", { count: appUsers }),
    languages === null ? t("license.lineLanguagesAll") : t("license.lineLanguages", { count: languages }),
    // 51
    storageGb === null ? t("license.lineStorageUnlimited") : t("license.lineStorage", { size: formatStorage(storageGb) }),
    // 72 How long the app's analytics are kept.
    analyticsMonths === null
      ? t("license.lineAnalyticsForever", { days: analyticsEventsKeepText(lang) })
      : t("license.lineAnalytics", { kept: analyticsKeepText(lang, analyticsMonths), days: analyticsEventsKeepText(lang) }),
    hasFeature(plan, "page_editor") ? t("license.lineEditor") : hasFeature(plan, "page_editor_basic") ? t("license.lineEditorBasic") : t("license.lineTemplates"),
    hasFeature(plan, "auto_publish") ? t("license.lineWePublish") : t("license.lineYouPublish"),
    // 77
    ...(hasFeature(plan, "chat") ? [t("license.lineChat")] : []),
    // 133
    ...(typeof plan.limits.pages === "number" ? [t("license.linePages", { count: plan.limits.pages })] : []),
    ...extra,
    t(SUPPORT_KEY[plan.limits.support]),
  ];
}

/** What a plan costs for each of its periods: in dollars for the currency the client looks at, or as it is. */
export function chooserPrices(plan: PlanInfo, view: PriceView, k: DashboardText["k"]): ChooserPrice[] {
  const usd = (money: Money | null | undefined) => (money?.currency === "USD" ? money.cents : null);
  return periodPrices(plan, view).map((p) => {
    const amounts = planAmounts(plan, view, p.key);
    return {
      key: p.key,
      unit: k(p.unit),
      money: { usd: usd(amounts?.price), text: p.price },
      perMonth: p.perMonth ? { usd: usd(amounts?.perMonth?.money), text: p.perMonth } : null,
      saving: p.saving,
    };
  });
}

/** The periods at least one of the plans has, with what the plans save on each, and the one the cards start on. */
export function chooserPeriods(plans: PlanInfo[], view: PriceView, asked: PeriodKey | null) {
  const savings = plans.map((p) => new Map(periodPrices(p, view).map((x) => [x.key, x.saving ?? 0])));
  const periods = periodsAmong(plans, view).map((key) => {
    const all = savings.flatMap((s) => (s.has(key) ? [s.get(key)!] : []));
    const most = Math.max(0, ...all);
    return { key, saving: most || null, upTo: all.some((s) => s !== most) };
  });
  return { periods, start: startPeriod(plans, view, asked) };
}

/** What paying a plan's period does to an app that has a plan already. */
export interface AppOffer {
  /** 13.3 "Upgrade: starts today, …"; 298 `noteOnce` when nothing renews it (a coupon for the whole price). */
  note: string | null;
  noteOnce: string | null;
  /** Until when the app has a plan then. */
  until: Date;
  /** 51 The storage packs that can renew with it. */
  storage: StorageRenewal | null;
  /** 298 Why this period isn't sold now; null when it is. */
  wait: string | null;
}

/**
 * 291.3 A way to pay, with what it charges for each plan's period (dollars
 * with Stripe and PayPal, pounds with the local ones), 298 when it charges
 * the next one on its own and how much, and what a payment does to the app's
 * plan and renews with it (`appOffer`; none before the first app). 320
 * `trial`: the free days the account's first plan starts with (trialOffered);
 * `trialClosed`: publishing waits for its first payment.
 */
export function chooserWay(
  provider: PaymentProviderId,
  plans: CardPlan[],
  { t, k, lang }: Pick<DashboardText, "t" | "k" | "lang">,
  input: { plans: Record<Plan, PlanInfo>; view: PriceView; now: Date; appOffer?: (plan: Plan, period: PeriodKey) => AppOffer; trial?: number; trialClosed?: boolean },
): ChooserWay {
  const name = PROVIDER_NAME[provider];
  const { view, now } = input;
  const trialEnds = formatDate(new Date(now.getTime() + (input.trial ?? 0) * 86_400_000), lang);
  const shown = ({ shown: money }: Pick<Offer, "shown">): ChooserMoney => ({ usd: money.currency === "USD" ? money.cents : null, text: formatMoney(money) });
  const offerOf = (id: Plan, key: PeriodKey, charge: string | null): ChooserOffer => {
    const app = input.appOffer?.(id, key) ?? null;
    const months = paymentMonthsOf(key);
    const price = planPriceOf(input.plans[id], key);
    const full = price && renewsBy(provider, months) ? offerFor(price, view.display, provider, view.egpPerUsd) : null;
    const next = nextCharge(months, app?.until ?? null, now);
    // 320 Not with storage packs to renew: those are paid with the plan, today.
    const trial = input.trial && full && trialPossible(provider, key) && !app?.storage && !app?.wait ? { days: input.trial, ends: trialEnds, closed: input.trialClosed === true } : null;
    return {
      charge: charge ? k(charge) : null,
      note: app?.note ?? null,
      noteOnce: app?.noteOnce ?? null,
      storage: app?.storage ? k(renewalLabel(app.storage)) : null,
      again: full && { on: formatDate(next.on, lang), ahead: next.ahead, price: shown(full), withStorage: app?.storage ? shown(sumOffers([full, app.storage.offer])) : null },
      wait: app?.wait ?? null,
      trial,
    };
  };
  return {
    id: provider,
    label: provider === "stripe" ? t("license.gatewayStripe") : provider === "paypal" ? t("license.gatewayPaypal") : provider === "iyzico" ? t("license.gatewayLocal", { provider: name }) : t("license.gatewayPounds"),
    hint: provider === "stripe" ? t("license.gatewayStripeHint") : provider === "paypal" ? t("license.gatewayPaypalHint") : provider === "iyzico" ? null : t("license.gatewayPoundsHint", { provider: name }),
    provider: name,
    needsAddress: needsBillingAddress(provider),
    offers: Object.fromEntries(plans.flatMap((p) => (p.periods ?? []).map((x) => [`${p.id}:${x.key}`, offerOf(p.id, x.key, x.charge)]))),
  };
}
