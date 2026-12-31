import Link from "next/link";
import type { ReactNode } from "react";
import { changeCardAction, resumeRenewingAction } from "@/app/actions/subscriptions";
import { CancelSubscription } from "@/components/cancel-subscription";
import { SubmitButton } from "@/components/form";
import { StartPlan } from "@/components/start-plan";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { kit } from "@/components/studio-page";
import type { DashboardText } from "@/lib/dashboard-lang";
import type { YallappSubscription } from "@/lib/data/types";
import type { PlanStanding } from "@/lib/billing/plan-standing";
import { formatAmount } from "@/lib/billing/prices";
import { PROVIDER_NAME } from "@/lib/payments/provider";

/**
 * 298 The app's plan after it's paid, at the top of the Plan page: when it
 * renews and for how much with "Cancel subscription" beside it, the way back
 * once it's cancelled, and "Renew" only when it ends soon by itself.
 */

type T = DashboardText["t"];
type Day = (d: Date) => string;

/** 320 The plan's free trial: the days left of it, what is charged first (less a coupon), and whether it holds the stores, the files to publish and the licence codes. */
export interface PlanTrialView {
  days: number;
  cents: number;
  held: boolean;
}

/** What a renewing plan or add-on can do: another card, and cancelling it. `back`: whether it could be brought back then (appRenewals). */
export function SubscriptionActions({ subscription: s, item, until, back, staff, trial = false, t, date }: { subscription: YallappSubscription; item: string; until: Date | null; back: boolean; staff: boolean; trial?: boolean; t: T; date: Day }) {
  return (
    <>
      {/* The client's own card: our team, in their account, never enters one. */}
      {s.provider === "stripe" && s.customerRef && !staff ? (
        <form action={changeCardAction}>
          <input type="hidden" name="subscription" value={s.id} />
          <SubmitButton variant="secondary" className="h-10 px-3.5 text-sm">
            <Icon name="credit_card" size={18} />
            {t("license.changeCard")}
          </SubmitButton>
        </form>
      ) : null}
      <CancelSubscription
        id={s.id}
        item={item}
        trial={trial}
        until={until ? date(until) : null}
        after={back && s.currentPeriodEnd ? t("license.cancelBack", { date: date(s.currentPeriodEnd) }) : t(s.provider === "paypal" ? "license.cancelAnew" : "license.cancelFinal")}
      />
    </>
  );
}

/** Takes the client's cancelling back: it renews again at the end of the period that runs. */
export function BringBack({ id, main = false, t }: { id: string; main?: boolean; t: T }) {
  return (
    <form action={resumeRenewingAction}>
      <input type="hidden" name="subscription" value={id} />
      <SubmitButton variant={main ? "main" : "secondary"} className={main ? "min-h-11 px-4 text-sm" : "h-10 px-3.5 text-sm"} pendingText={t("license.bringingBack")}>
        <Icon name="undo" size={18} />
        {t("license.bringBack")}
      </SubmitButton>
    </form>
  );
}

/** Paying a renewal that failed: the gateway's own page, else our form for the same thing, else a message to us (92.14 or to the client's agency). */
export function PayRenewal({ payUrl, path, supportUrl, t }: { payUrl: string | null; path: string | null; supportUrl: string; t: T }) {
  if (payUrl) {
    return (
      <a href={payUrl} className={kit.ghost} target="_blank" rel="noopener noreferrer">
        <Icon name="open_in_new" size={18} />
        {t("license.payNow")}
      </a>
    );
  }
  return path ? (
    <Link href={path} className={kit.ghost}>
      <Icon name="arrow_forward" size={18} />
      {t("license.payNow")}
    </Link>
  ) : (
    <a href={supportUrl} className={kit.ghost}>
      {t("license.askWhatsapp")}
    </a>
  );
}

/** The plan's own line in the hero. */
export function PlanSubscription({
  standing,
  item,
  until,
  own,
  again,
  payPath,
  renewPath,
  staff,
  trial,
  unpaid,
  supportUrl,
  t,
  date,
}: {
  standing: PlanStanding;
  /** What renews: "The Pro plan". */
  item: string;
  /** Until when the app has it, whatever renews it. */
  until: Date | null;
  /** The plan the app is on; false for one paid already that starts later. */
  own: boolean;
  /** Whether it can be brought back: now when it's cancelled, else once it is. */
  again: boolean;
  /** Where a failed renewal is paid when its gateway has no page of its own. */
  payPath: string | null;
  /** The plans, to pay for it again; null when nothing can be paid there. */
  renewPath: string | null;
  staff: boolean;
  /** 320 Set while this plan is in its free trial. */
  trial: PlanTrialView | null;
  /** 320.8 The first charge after its free trial when the card was declined: the app stopped until it's paid. */
  unpaid: string | null;
  supportUrl: string;
  t: T;
  date: Day;
}) {
  if (standing.kind === "none" || standing.kind === "life") return null;
  const ask = (
    <a key="ask" href={supportUrl} className={kit.ghost}>
      {t("license.askWhatsapp")}
    </a>
  );
  const [icon, tone, lines, actions] = ((): [IconName, "plain" | "warn", ReactNode[], ReactNode] => {
    if (standing.kind === "once") {
      return standing.soon
        ? ["schedule", "warn", [t("license.endsSoon", { date: date(standing.until) })], renewPath ? <RenewLink key="renew" href={renewPath} label={t("license.renewNow")} /> : ask]
        : ["event_available", "plain", [t("license.notRenewing")], null];
    }
    const s = standing.row.subscription;
    const provider = PROVIDER_NAME[s.provider];
    const amount = formatAmount(trial ? trial.cents : s.amountCents, s.currency);
    const manage = <SubscriptionActions subscription={s} item={item} until={until} back={again} staff={staff} trial={trial !== null} t={t} date={date} />;
    if (standing.kind === "stopped") {
      const text = t(trial ? "trial.cancelled" : "license.cancelled", { date: date(standing.until) });
      // A later charge is the client's to ask for: our team, in their account, doesn't.
      return again && s.currentPeriodEnd
        ? ["event_busy", "warn", [text, t(trial ? "trial.bringBackText" : "license.bringBackText", { date: date(s.currentPeriodEnd), amount })], staff ? null : <BringBack key="back" id={s.id} main t={t} />]
        : ["event_busy", "warn", renewPath ? [text, t("license.subscribeAgainText")] : [text], renewPath ? <RenewLink key="renew" href={renewPath} label={t("license.subscribeAgain")} /> : ask];
    }
    if (standing.kind === "stopping") return ["schedule", "warn", [t("license.stopping", { provider })], null];
    const state = standing.row.state;
    if (state.kind === "failed") {
      return [
        "warning",
        "warn",
        unpaid ? [t("trial.unpaid", { amount: unpaid }), t("trial.unpaidLater", { provider })] : [state.payUrl ? t("license.pastDue", { provider }) : t("license.pastDueHere")],
        <>
          <PayRenewal payUrl={state.payUrl} path={payPath} supportUrl={supportUrl} t={t} />
          {manage}
        </>,
      ];
    }
    const on = state.kind === "renews" ? state.on : null;
    // 320 The days left, the first charge and its day, what waits for it, and starting the plan now (the client's own to ask for).
    if (trial && on) {
      return [
        "event_available",
        "plain",
        [t("trial.left", { days: trial.days, amount, date: date(on), provider }), ...(trial.held ? [t("trial.held")] : [])],
        <>
          {staff ? null : <StartPlan key="start" id={s.id} amount={amount} cents={trial.cents} />}
          {manage}
        </>,
      ];
    }
    // A lower plan paid already renews in its own name; the one the app is on has its day in the facts above.
    if (!own) return ["sync", "plain", [<><b key="item">{item}</b>: {on ? t("license.renewsOn", { date: date(on), amount, provider }) : t("license.renewsEach", { amount, provider })}</>], manage];
    return ["sync", "plain", [on ? t("license.renewsUntilCancelled", { provider }) : t("license.renewsEach", { amount, provider })], manage];
  })();
  return (
    <div
      id="subscription"
      data-plan-subscription={standing.kind}
      className="flex min-w-0 scroll-mt-6 flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-[14px] bg-(--sp-soft) px-4 py-3.5"
    >
      <span className="flex min-w-0 flex-[1_1_280px] items-start gap-3">
        <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${tone === "warn" ? "bg-warn-bg text-warn" : "bg-(--sp-surface) text-accent"}`}>
          <Icon name={icon} size={19} />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5 self-center text-sm leading-relaxed text-(--sp-ink)">
          {lines.map((line, i) => (
            <span key={i} className={i ? "text-[13px] text-(--sp-muted)" : ""}>
              {line}
            </span>
          ))}
        </span>
      </span>
      {actions ? <span className="flex flex-wrap items-center gap-2">{actions}</span> : null}
    </div>
  );
}

function RenewLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={kit.main}>
      <Icon name="sync" size={18} />
      {label}
    </Link>
  );
}
