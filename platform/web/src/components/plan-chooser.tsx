"use client";

import { Fragment, startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { checkCouponAction, payPlanAction, scheduleDowngradeAction, type CouponState } from "@/app/actions/billing";
import { resumeRenewingAction } from "@/app/actions/subscriptions";
import type { PeriodKey } from "@/lib/billing/periods";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";
import type { Plan } from "@/lib/plans";
import { useDashBrand, useDashT, useKnownText } from "./dashboard-i18n";
import { Field, FieldError, FormMessage, SubmitButton } from "./form";
import { Icon } from "./icon";
import { PaidTo } from "./paid-to";
import { btn } from "./ui";
import { VisitorPrice } from "./visitor-currency";

/** An amount on a card: in US cents, for the currency the client looks at, or as it is (a plan priced in pounds only). */
export interface ChooserMoney {
  usd: number | null;
  text: string;
}

/** 133 What a plan costs for one of its periods. */
export interface ChooserPrice {
  key: PeriodKey;
  /** "year", in the page's language. */
  unit: string;
  money: ChooserMoney;
  /** What it comes to per month; null for a month or lifetime. */
  perMonth: ChooserMoney | null;
  /** Whole percent saved against the plan's shortest period. */
  saving: number | null;
}

export interface ChooserPlan {
  id: Plan;
  name: string;
  /** The team's highlighted plan: its badge, or "Most popular". */
  badge: string | null;
  /** The plan the app is on, or the one it moves to, with its day. */
  status: { tone: "success" | "warn"; text: string } | null;
  lines: string[];
  prices: ChooserPrice[];
  /** The price of a plan that has none to pay online: "On request". */
  priceText: string;
  /** Its button: "Choose Studio App Pro", "Upgrade to …", "Renew …". */
  label: string;
  /** "Get Studio App Pro for life". */
  lifetimeLabel: string;
  /** A quieter button: the plan the app is on already. */
  quiet: boolean;
  /**
   * 298 The app's plan when Stripe or PayPal renews it (or did, until the
   * client cancelled): for that period and that way to pay there's nothing to
   * pay, only what comes next, or the subscription to bring back (`back`: its
   * ID). Another period or way takes its place.
   */
  own?: { period: PeriodKey; way: string; text: string; back: string | null } | null;
  /**
   * What the button does: pays the plan (a message to us when no way to pay
   * takes it), moves to a lower plan at the end of the period with nothing to
   * pay now, or no button at all.
   */
  action: "pay" | "atEnd" | "none";
}

/** What paying a plan's period one way does. */
export interface ChooserOffer {
  /** The charge line when the charge isn't in the currency shown. */
  charge: string | null;
  /** 13.3 What it does to the app's current plan: "Upgrade: starts today, …"; 298 `noteOnce` when a coupon takes the whole price. */
  note: string | null;
  noteOnce: string | null;
  /** 51 The app's storage packs a renewal can include, with their price. */
  storage: string | null;
  /**
   * 298 The gateway's next charge for it: its day, the full price (the
   * coupon's is for the period paid now), alone and with the storage packs
   * ticked. `ahead`: it comes while the time already paid still runs. Null
   * when nothing is charged after this period.
   */
  again: { on: string; ahead: boolean; price: ChooserMoney; withStorage: ChooserMoney | null } | null;
  /** 298 In the button's place: why this period isn't sold now. */
  wait: string | null;
  /** 320 The account's free trial, when this period starts with it: its days, the day the price (a coupon's, when one is applied) is charged first, and 320.8 whether publishing is closed until then. */
  trial: { days: number; ends: string; closed: boolean } | null;
}

/** 291.3 A way to pay the team turned on: its page is where the button leads. */
export interface ChooserWay {
  id: string;
  label: string;
  hint: string | null;
  /** "Stripe", "PayPal", "Kashier": whose secure page the card is entered on. */
  provider: string;
  /** Only a gateway that asks for them (iyzico) needs the city and the billing address first. */
  needsAddress: boolean;
  /** By "plan:period": what it can charge. */
  offers: Record<string, ChooserOffer>;
}

const PERIOD_LABEL = {
  "1": "license.period1",
  "6": "license.period6",
  "12": "license.period12",
  "24": "license.period24",
  "36": "license.period36",
  lifetime: "license.periodLifetime",
} as const;

/** The amount, "about" in the client's own currency when they chose one. */
function Amount({ money, about }: { money: ChooserMoney; about: string }) {
  return money.usd === null ? <bdi dir="ltr">{money.text}</bdi> : <VisitorPrice usd={money.usd} about={about} />;
}

/** Fine circles in the corner, like a coin's edge: drawn once as the band comes in. */
function Rings() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 320" className="plan-rings pointer-events-none absolute -end-24 -top-28 -z-10 h-80 w-80 text-ember">
      {[52, 84, 116, 148].map((r, i) => (
        <circle key={r} cx="160" cy="160" r={r} pathLength={1} fill="none" stroke="currentColor" strokeWidth="1.25" strokeOpacity={0.5 - i * 0.11} />
      ))}
    </svg>
  );
}

/**
 * 296 The plans of an app and paying for one, in one place: how long to pay
 * for (lifetime is one of the choices), a card for each plan, and its button
 * goes straight to the payment page (Stripe's, or the way chosen above when
 * the team offers more than one). Nothing is asked before it but what the
 * gateway needs: Stripe, PayPal and the Egyptian ones need nothing. A coupon
 * is optional, under the plans; the price always comes from the server.
 */
export function PlanChooser({
  appId,
  appName,
  heading,
  plans,
  periods,
  start,
  ways,
  chosen,
  subscribed = false,
  initialCoupon = null,
  about,
  currency,
  notice,
  lifetimeNote,
  compareHref,
  supportUrl,
}: {
  /** The app being paid for (the dashboard's current app); the server checks it is still the current one. */
  appId: string | null;
  appName: string;
  /** Without a `text`: where the button leads, and what paying starts. */
  heading: { title: string; text: string | null; help?: string | null };
  plans: ChooserPlan[];
  /** The periods at least one plan has, with the most a plan saves on it; `upTo` when another one saves less. */
  periods: { key: PeriodKey; saving: number | null; upTo: boolean }[];
  start: PeriodKey | null;
  /** The ways to pay, the first the default; none: plans are asked for on WhatsApp. */
  ways: ChooserWay[];
  /** A plan asked for by the link that opened the page. */
  chosen: Plan | null;
  /** 298 Stripe or PayPal renews the app's plan now: whatever is paid here takes that renewal's place. */
  subscribed?: boolean;
  /** 253 A code from the link (an occasion's "Get the offer"): filled in and applied at once, checked on the server like a typed one. */
  initialCoupon?: string | null;
  /** "about", before an amount in another currency. */
  about: string;
  /** The currency select. */
  currency: ReactNode;
  /** The plan the app moves to, when there is one. */
  notice?: ReactNode;
  /** What "lifetime" covers: the team's wording. */
  lifetimeNote: string;
  compareHref: string | null;
  supportUrl: string;
}) {
  const t = useDashT();
  const known = useKnownText();
  const brand = useDashBrand();
  const [state, pay, paying] = useActionState(payPlanAction, initialFormState);
  const [couponState, couponAction, checking] = useActionState(checkCouponAction, {} as CouponState);
  const [wayId, setWayId] = useState(ways[0]?.id ?? "");
  const way = ways.find((w) => w.id === wayId) ?? ways[0] ?? null;
  const [period, setPeriod] = useState<PeriodKey | null>(start);
  const [coupon, setCoupon] = useState(initialCoupon ?? "");
  const [couponOpen, setCouponOpen] = useState(Boolean(initialCoupon));
  const [storage, setStorage] = useState(true);
  const [showOnSite, setShowOnSite] = useState(false);
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  /** The card pressed last: its answer shows there. */
  const [pressed, setPressed] = useState<Plan | null>(null);
  const section = useRef<HTMLElement>(null);
  const lifetime = period === "lifetime";

  const applyCoupon = (code = coupon, via = way?.id ?? "") => {
    const data = new FormData();
    data.set("coupon", code);
    // 291.3 The coupon's prices with the way to pay chosen (dollars or pounds).
    data.set("gateway", via);
    startTransition(() => couponAction(data));
  };
  // 253 The link's code is applied once, as if the client had pressed Apply.
  const appliedFromLink = useRef(false);
  useEffect(() => {
    if (!initialCoupon || appliedFromLink.current) return;
    appliedFromLink.current = true;
    applyCoupon(initialCoupon);
    // Once, on the first render only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // On a phone the plans are under each other: the one asked for comes into sight.
  useEffect(() => {
    if (!chosen || window.location.hash !== "#renew" || !window.matchMedia("(max-width: 820px)").matches) return;
    section.current?.querySelector(`[data-plan="${chosen}"]`)?.scrollIntoView({ block: "center" });
  }, [chosen]);
  // Back from the payment page to a page the browser kept: drawn again, with its buttons ready.
  useEffect(() => {
    const back = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  // What the server asks to correct above or under the cards gets the focus: the button pressed may be far from it.
  useEffect(() => {
    const field = state.errors?.city ? "f-city" : state.errors?.address ? "f-address" : state.errors?.coupon ? "f-coupon" : null;
    if (field) document.getElementById(field)?.focus();
  }, [state]);

  const choosePeriod = (key: PeriodKey) => {
    setPeriod(key);
    // Kept in the address, so the page opens on it again.
    const url = new URL(window.location.href);
    url.searchParams.set("period", key);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };

  // A price shows lowered only while the field still holds the coupon that was applied.
  const applied = couponState.code && couponState.code === coupon.trim().toUpperCase() ? couponState.prices : undefined;
  const couponError = state.errors?.coupon ?? (couponState.code === undefined ? couponState.error : undefined);
  const couponShown = couponOpen || Boolean(couponError);
  // An answer that isn't one plan's ("our team doesn't pay in a client's name") shows on the card pressed too.
  const failed = state.message ?? state.errors?.plan ?? null;
  const failedPlan = (state.values?.plan as Plan | undefined) ?? pressed;
  // 320 A plan of this period starts with free days: the button leads to where the card is entered, not to a payment.
  const freeDays = way && period && !lifetime ? (Object.entries(way.offers).find(([key, offer]) => offer.trial && key.endsWith(`:${period}`))?.[1].trial ?? null) : null;
  const [title, text] = lifetime
    ? [t("license.lifetimeTitle"), t("license.lifetimeText")]
    : [heading.title, heading.text ?? (way ? `${t(freeDays ? "trial.chooseText" : "license.chooseText", { app: appName, provider: way.provider })}${freeDays?.closed ? ` ${t("trial.chooseHeld")}` : ""}` : t("license.chooseAskText", { app: appName }))];

  return (
    <section
      ref={section}
      id="change-plan"
      aria-labelledby="h-change-plan"
      data-plan-chooser=""
      className="night-band relative isolate flex min-w-0 scroll-mt-6 flex-col gap-7 overflow-hidden rounded-[26px] border border-ember/40 bg-ivory px-5 pt-7 pb-6 sm:px-9 sm:pt-9 sm:pb-8"
    >
      {/* The links that pay a plan end here: `#renew`. */}
      <span id="renew" aria-hidden="true" className="absolute -top-6 start-0" />
      <Rings />
      <header key={lifetime ? "lifetime" : "plans"} className="plan-swap flex flex-col gap-2.5">
        <span className="flex items-center gap-2 text-xs font-bold tracking-[1.2px] text-ember uppercase">
          <Icon name={lifetime ? "diamond" : "workspace_premium"} size={18} filled className="text-ember" />
          {lifetime ? t("license.lifetimeEyebrow") : t("license.plans")}
        </span>
        <h2 id="h-change-plan" className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.5px] text-balance text-midnight sm:text-[34px]">
          {title}
        </h2>
        <p className="m-0 max-w-[660px] text-[15px] leading-relaxed text-ink-4">{text}</p>
        {heading.help && !lifetime ? <p className="m-0 max-w-[660px] text-[13px] leading-relaxed text-muted">{heading.help}</p> : null}
      </header>

      {notice}

      <div className="flex flex-col gap-5">
        {/* 133 How long to pay for: the cards show the period's price, what it comes to per month and the saving. */}
        {periods.length > 1 ? (
          <div
            role="group"
            aria-label={t("license.periodsLabel")}
            data-period-tabs=""
            className="grid grid-cols-3 gap-1 rounded-2xl border border-line-soft bg-sand p-1 sm:flex sm:w-fit sm:max-w-full"
          >
            {periods.map(({ key, saving, upTo }) => {
              const on = key === period;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  data-period={key}
                  onClick={() => choosePeriod(key)}
                  className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-0 px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors duration-200 sm:min-w-[104px] ${
                    on ? (key === "lifetime" ? "bg-ember text-[#0e0d24]" : "bg-midnight text-ivory") : "bg-transparent text-ink-4 hover:bg-white hover:text-midnight"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {key === "lifetime" ? <Icon name="diamond" size={16} filled className={on ? "" : "text-ember"} /> : null}
                    {t(PERIOD_LABEL[key])}
                  </span>
                  {key === "lifetime" || saving ? (
                    <span data-period-hint="" className={`text-[11px] font-semibold ${on ? "opacity-80" : key === "lifetime" ? "text-ember" : "text-success"}`}>
                      {key === "lifetime" ? t("license.payOnce") : t(upTo ? "license.saveUpTo" : "license.save", { percent: saving! })}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
        <div className="flex flex-wrap items-start gap-x-10 gap-y-5">
          {/* 291.3 How to pay, when the team offers more than one way: every button below goes to its page. */}
          {way && ways.length > 1 ? (
            <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
              <legend className="mb-2 p-0 text-[14px] font-semibold text-ink-4">{t("license.payWith")}</legend>
              <div className="flex flex-wrap gap-2">
                {ways.map((w) => (
                  <label
                    key={w.id}
                    className={`relative flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-midnight ${
                      w.id === way.id ? "border-midnight bg-white text-midnight" : "border-line-strong text-ink-4 hover:border-ink-4"
                    }`}
                  >
                    <input
                      type="radio"
                      name="way"
                      value={w.id}
                      checked={w.id === way.id}
                      ref={keepChoice}
                      onChange={() => {
                        setWayId(w.id);
                        if (coupon.trim() && couponState.code) applyCoupon(coupon, w.id);
                      }}
                      // Over the whole choice, so what is pressed is the radio itself.
                      className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <Icon name={w.id === way.id ? "check_circle" : w.id === "paypal" ? "payments" : "credit_card"} size={18} filled={w.id === way.id} />
                    {w.label}
                  </label>
                ))}
              </div>
              {way.hint ? <span className="text-[13px] text-muted">{way.hint}</span> : null}
            </fieldset>
          ) : null}
          {plans.some((p) => p.prices.length) ? (
            <div className="text-ink-4" data-currency-note="">
              {currency}
            </div>
          ) : null}
        </div>
        {way?.needsAddress ? (
          <div className="grid max-w-[660px] gap-4 sm:grid-cols-[180px_1fr]" data-pay-address="">
            <Field label={t("license.city")} name="city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} error={state.errors?.city} small />
            <Field label={t("license.address")} name="address" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} error={state.errors?.address} small />
            <span className="text-[13px] text-muted sm:col-span-2">{t("license.addressAsked", { provider: way.provider })}</span>
          </div>
        ) : null}
      </div>

      {failed && !plans.some((p) => p.id === failedPlan) ? <FormMessage message={failed} /> : null}

      {plans.length ? null : (
        <a href={supportUrl} className={`${btn.secondary} min-h-12 w-fit px-5 text-[15px]`}>
          {t("license.askWhatsapp")}
        </a>
      )}
      <ul className="m-0 grid list-none gap-4 p-0 empty:hidden [grid-template-columns:repeat(auto-fit,minmax(min(238px,100%),1fr))]">
        {plans.map((plan, index) => {
          // 133 The period chosen when the plan has it, else its own main one.
          const price = plan.prices.find((p) => p.key === period) ?? plan.prices.find((p) => p.key === start) ?? plan.prices[0] ?? null;
          const key = price ? `${plan.id}:${price.key}` : "";
          const offer = way?.offers[key] ?? null;
          const lowered = applied?.[key];
          // 298 What renews this plan already, for the period and the way to pay chosen: nothing to pay, unless a coupon lowers its next period.
          const same = Boolean(plan.own && price && plan.own.period === price.key && (!way || plan.own.way === way.id));
          const own = same && !lowered ? plan.own : null;
          // 51 The storage packs ticked are paid with it: a coupon for the whole plan still leads to the payment page then.
          const packs = Boolean(offer?.storage && storage);
          const covered = Boolean(lowered?.free);
          const free = covered && !packs;
          const forLife = price?.key === "lifetime";
          // A lower plan waits for the end of the period, unless it's bought for life.
          const waits = plan.action === "atEnd" && !(forLife && offer);
          // 52 The charge line, with the coupon's when one is applied.
          const charge = covered ? null : lowered ? lowered.charge : (offer?.charge ?? null);
          const note = covered ? offer?.noteOnce : offer?.note;
          // 291.4 298 What follows this period, said before paying: the next charge and its day, or that nothing renews it (and that a subscription running now stops).
          const again = covered ? null : (offer?.again ?? null);
          const paidOnce = [t(free ? "license.couponCovers" : covered ? "license.couponPlanOnly" : "license.onceShort"), subscribed ? t("license.takesPlace") : ""].join(" ").trim();
          // 320 The account's first plan starts with free days, unless a coupon takes the whole price.
          const trial = covered || !again ? null : (offer?.trial ?? null);
          const label = trial ? t("trial.button", { days: trial.days }) : forLife ? plan.lifetimeLabel : plan.own && price && !same ? t("license.switchTo", { what: plan.own.period === price.key ? (way?.provider ?? "") : t(PERIOD_LABEL[price.key]) }) : plan.label;
          return (
            <li
              key={plan.id}
              data-plan={plan.id}
              style={{ animationDelay: `${index * 70}ms` }}
              className={`plan-rise relative flex min-w-0 flex-col gap-5 rounded-2xl border bg-white p-5 transition-[border-color,translate] duration-200 motion-safe:hover:-translate-y-1 sm:p-6 ${
                plan.id === chosen || (plan.badge && !chosen) ? "border-ember" : "border-line hover:border-line-strong"
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-lg leading-snug font-extrabold text-midnight">
                    <bdi>{plan.name}</bdi>
                  </h3>
                  {plan.status ? (
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${plan.status.tone === "success" ? "bg-success-bg text-success" : "bg-warn-bg text-warn"}`}>{plan.status.text}</span>
                  ) : plan.badge ? (
                    <span className="flex items-center gap-1 rounded-full bg-peach px-2.5 py-1 text-[11px] font-bold text-ember">
                      <Icon name="star" size={13} filled />
                      {plan.badge}
                    </span>
                  ) : null}
                </div>
                <div key={key} className="plan-swap flex flex-col gap-1.5" data-plan-price="">
                  {price ? (
                    <>
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        {lowered ? (
                          <s className="text-[17px] font-semibold text-muted">
                            <Amount money={{ usd: lowered.usd?.was ?? null, text: lowered.was }} about="" />
                          </s>
                        ) : null}
                        <span className="text-[34px] leading-none font-extrabold tracking-[-0.8px] text-midnight">
                          <Amount money={lowered ? { usd: lowered.usd?.price ?? null, text: lowered.price } : price.money} about={about} />
                        </span>
                        {forLife ? (
                          <span className="rounded-full bg-peach px-2 py-0.5 text-[12px] font-bold text-ember">{t("license.payOnce")}</span>
                        ) : (
                          <span className="text-sm text-muted"> / {price.unit}</span>
                        )}
                      </span>
                      {/* What it comes to per month is the full price's: not beside a coupon's. */}
                      {!lowered && (price.perMonth || price.saving) ? (
                        <span className="flex flex-wrap items-center gap-2 text-[13px] text-muted" data-per-month="">
                          {price.perMonth ? <PerMonth message={t("license.perMonthIs", { price: "{price}" })} money={price.perMonth} about={about} /> : null}
                          {price.saving ? <span className="rounded-full bg-success-bg px-2 py-0.5 text-[12px] font-bold text-success">{t("license.save", { percent: price.saving })}</span> : null}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-[26px] leading-tight font-extrabold text-midnight">
                      <bdi>{plan.priceText}</bdi>
                    </span>
                  )}
                </div>
              </div>
              <ul className="m-0 flex list-none flex-col gap-2.5 border-t border-line p-0 pt-5 text-[14px] leading-snug text-ink-4">
                {plan.lines.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <Icon name="check" size={17} className="mt-px flex-none text-ember" />
                    {/* 133 A limit the team named in English keeps its order on an Arabic page. */}
                    <bdi className="min-w-0">{line}</bdi>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-2.5 empty:hidden">
                {own ? (
                  <div className="flex flex-col gap-2.5" data-plan-own="">
                    <p className="m-0 flex items-start gap-2 text-[13px] leading-snug font-semibold text-ink-3">
                      <Icon name={own.back ? "event_busy" : "sync"} size={17} className="mt-px flex-none text-ember" />
                      <span className="min-w-0">{own.text}</span>
                    </p>
                    {own.back ? (
                      <form action={resumeRenewingAction}>
                        <input type="hidden" name="subscription" value={own.back} />
                        <SubmitButton variant="main" className="min-h-12 w-full px-3 py-2 text-[15px] leading-snug" pendingText={t("license.bringingBack")} disabled={paying}>
                          {t("license.bringBack")}
                        </SubmitButton>
                      </form>
                    ) : null}
                  </div>
                ) : plan.action === "none" ? null : waits ? (
                  // 13.3 Down a plan: nothing to pay now, and no day lost.
                  <form action={scheduleDowngradeAction}>
                    <input type="hidden" name="appId" value={appId ?? ""} />
                    <input type="hidden" name="plan" value={plan.id} />
                    <SubmitButton variant="secondary" className="min-h-12 w-full px-3 py-2 text-[15px] leading-snug" disabled={paying}>
                      {t("license.switchAtEnd")}
                    </SubmitButton>
                  </form>
                ) : offer?.wait ? (
                  <p className="m-0 flex items-start gap-2 text-[13px] leading-snug font-semibold text-ink-3" data-plan-wait="">
                    <Icon name="event_available" size={17} className="mt-px flex-none text-ember" />
                    <span className="min-w-0">{offer.wait}</span>
                  </p>
                ) : offer && way && price ? (
                  <form action={pay} onSubmit={() => setPressed(plan.id)} className="flex flex-col gap-2.5">
                    <input type="hidden" name="appId" value={appId ?? ""} />
                    <input type="hidden" name="plan" value={plan.id} />
                    <input type="hidden" name="period" value={price.key} />
                    <input type="hidden" name="gateway" value={way.id} />
                    <input type="hidden" name="coupon" value={coupon} />
                    <input type="hidden" name="city" value={city} />
                    <input type="hidden" name="address" value={address} />
                    <input type="hidden" name="showOnSite" value={showOnSite && !brand ? "on" : ""} />
                    <input type="hidden" name="renewStorage" value={offer.storage && storage ? "on" : ""} />
                    {/* 320 What the page promised: the server says so when the account has no trial left. */}
                    {trial ? <input type="hidden" name="trial" value={trial.days} /> : null}
                    {note ? (
                      <p className="m-0 text-[13px] leading-snug font-semibold text-ink-3" data-plan-note="">
                        {note}
                      </p>
                    ) : null}
                    {offer.storage ? (
                      <label className="flex cursor-pointer items-start gap-2 text-[13px] leading-snug text-ink-4">
                        <input type="checkbox" checked={storage} ref={keepChoice} onChange={(e) => setStorage(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-ember" />
                        {offer.storage}
                      </label>
                    ) : null}
                    {failed && failedPlan === plan.id ? <FormMessage message={failed} /> : null}
                    {/* 320 The free days, what is charged after them, and until when it costs nothing to stop. */}
                    {trial && again ? (
                      <p className="m-0 text-[13px] leading-snug font-semibold text-balance text-ink-3" data-plan-trial="">
                        <PerMonth
                          message={t(lowered ? "trial.thenCoupon" : "trial.then", { days: trial.days, price: "{price}", full: "{full}", unit: price.unit, date: trial.ends })}
                          money={lowered ? { usd: lowered.usd?.price ?? null, text: lowered.price } : again.price}
                          full={again.price}
                          about={about}
                        />
                      </p>
                    ) : null}
                    <SubmitButton
                      variant={plan.quiet && !forLife ? "secondary" : "main"}
                      className="min-h-12 w-full px-3 py-2 text-[15px] leading-snug text-balance"
                      pendingText={free ? t("license.activating") : t("license.opening")}
                      disabled={paying}
                    >
                      {free ? null : <Icon name={forLife ? "diamond" : "lock"} size={17} filled />}
                      {free ? t("license.activateCoupon") : label}
                    </SubmitButton>
                    {charge ? (
                      <span data-charge-line="" className="text-[12px] leading-snug font-semibold text-ink-3">
                        {known(charge)}
                      </span>
                    ) : null}
                    {/* 291.4 Whether it renews on its own, beside the button that starts it. */}
                    {trial ? null : (
                    <span className="text-[12px] leading-snug text-balance text-muted" data-renews="">
                      {forLife ? (
                        t(free ? "license.couponCovers" : "license.noteLife")
                      ) : again ? (
                        <PerMonth
                          message={t(lowered ? "license.couponRenews" : again.ahead ? "license.renewsAhead" : "license.renewsNext", { price: "{price}", unit: price.unit, date: again.on })}
                          money={(packs && again.withStorage) || again.price}
                          about={about}
                        />
                      ) : (
                        paidOnce
                      )}
                    </span>
                    )}
                  </form>
                ) : (
                  <a href={supportUrl} className={`${btn.secondary} min-h-12 w-full px-3 py-2 text-[15px] leading-snug`}>
                    {t("license.askWhatsapp")}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {lifetime ? (
        <div className="plan-swap flex gap-3 rounded-2xl border border-line bg-sand p-4 text-[14px] leading-relaxed text-ink-4" data-lifetime-note="">
          <Icon name="info" size={20} className="mt-0.5 flex-none text-ember" />
          <div className="flex flex-col gap-1">
            <strong className="text-midnight">{t("license.lifetimeNoteTitle")}</strong>
            <span>{lifetimeNote}</span>
          </div>
        </div>
      ) : null}

      {way || compareHref ? (
        <footer className="flex flex-col gap-4 border-t border-line-soft pt-5 text-[13px] leading-relaxed text-muted">
          {way ? (
            <>
              <div className="flex flex-wrap items-start gap-x-10 gap-y-4">
                <div className="flex min-w-0 flex-col gap-2 sm:max-w-[360px] sm:flex-1">
                  {couponShown ? (
                    <>
                      <label htmlFor="f-coupon" className="text-sm font-semibold text-midnight">
                        {t("license.coupon")} <span className="font-normal text-muted">{t("license.optional")}</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <input
                          id="f-coupon"
                          name="coupon"
                          value={coupon}
                          onChange={(e) => setCoupon(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();
                            applyCoupon();
                          }}
                          autoFocus={couponOpen && !initialCoupon}
                          autoComplete="off"
                          autoCapitalize="characters"
                          className="input input-sm min-w-[150px] flex-1 uppercase"
                          aria-invalid={couponError ? true : undefined}
                          aria-describedby={couponError ? "f-coupon-error" : undefined}
                        />
                        <button type="button" onClick={() => applyCoupon()} disabled={checking || !coupon.trim()} className={`${btn.secondary} h-11 cursor-pointer`}>
                          {checking ? t("license.checking") : t("license.apply")}
                        </button>
                      </div>
                      <FieldError id="f-coupon-error" error={couponError} />
                      {applied && couponState.message ? (
                        <p role="status" className="m-0 font-semibold text-success">
                          {known(couponState.message)}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCouponOpen(true)}
                      className="flex w-fit cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-sm font-bold text-midnight hover:text-ember"
                    >
                      <Icon name="sell" size={18} className="text-ember" />
                      {/* The words alone: a line under the button would run under the icon too. */}
                      <span className="underline decoration-ember decoration-2 underline-offset-4">{t("license.haveCoupon")}</span>
                    </button>
                  )}
                </div>
                {/* The website's live activity card: off unless the client ticks it. 92.14 A white-labelled agency's client isn't asked: that website is ours. */}
                {brand ? null : (
                  <label className="flex min-w-0 cursor-pointer items-start gap-2.5 text-sm text-ink-4 sm:max-w-[440px] sm:flex-1">
                    <input type="checkbox" checked={showOnSite} onChange={(e) => setShowOnSite(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-ember" />
                    <span className="flex flex-col gap-0.5">
                      {t("license.showOnSite")}
                      <span className="text-[12px] text-muted">{t("license.showOnSiteHint")}</span>
                    </span>
                  </label>
                )}
              </div>
              <p className="m-0 flex items-start gap-2">
                <Icon name="verified_user" size={18} className="mt-0.5 flex-none text-success" />
                <span>
                  {t("license.cardOn", { provider: way.provider })}
                  <PaidTo provider={way.provider} />
                </span>
              </p>
            </>
          ) : null}
          {compareHref ? (
            <a href={compareHref} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-midnight">
              {t("license.compare")}
              <Icon name="arrow_forward" size={16} />
            </a>
          ) : null}
        </footer>
      ) : null}
    </section>
  );
}

/** "$83.25 a month", or 298 what is charged next, with the amount in the client's currency; 320 `full`: the price after a coupon's, where the message has `{full}`. */
function PerMonth({ message, money, full = money, about }: { message: string; money: ChooserMoney; full?: ChooserMoney; about: string }) {
  const parts = message.split(/(\{price\}|\{full\})/);
  return (
    <bdi>
      {parts.map((part, i) => (
        <Fragment key={i}>{part === "{price}" ? <Amount money={money} about={about} /> : part === "{full}" ? <Amount money={full} about={about} /> : part}</Fragment>
      ))}
    </bdi>
  );
}
