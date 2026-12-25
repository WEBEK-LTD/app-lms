import { addonRunning } from "../addons/rules";
import type { AppAddon } from "../addons/types";
import type { App, License, YallappSubscription } from "../data/types";
import type { Plan } from "../plans";
import { addonsPath, licensePath } from "../studio/section";
import { periodOfMonths } from "./periods";
import { currentPlanId, scheduledIsPaid, scheduledPlan } from "./plan-change";

/**
 * 291.12 What the dashboard says about a plan or add-on Stripe or PayPal
 * renews, worked out from what the app really has: "it runs until" is the
 * plan's or the add-on's own end (a renewing one runs three days past the
 * period it paid, and other payments add to it), never the gateway's.
 */

/**
 * Renews on its own: nothing to pay by hand while it does. Not one whose
 * last renewal failed, one that is stopped, or one asked to stop (the gateway
 * is asked again until it does).
 */
export function renewsItself(s: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd" | "stopAskedAt">): boolean {
  return s.status === "active" && !s.cancelAtPeriodEnd && !s.stopAskedAt;
}

export type RenewalState =
  /** Charged again on this day; null when the gateway hasn't said, or the charge is on its way. */
  | { kind: "renews"; on: Date | null }
  /** The last renewal didn't go through: Stripe's page to pay it, or null for our own form (PayPal has no page). */
  | { kind: "failed"; payUrl: string | null }
  /** Asked to stop, and the gateway hasn't confirmed it yet. */
  | { kind: "stopping" }
  /** Won't renew. `until`: the end of what the app has (a lifetime's end for life); null when it has nothing of it left. `replaced`: a newer plan or payment runs instead. */
  | { kind: "stopped"; until: Date | null; replaced: boolean };

export interface RenewalRow {
  subscription: YallappSubscription;
  state: RenewalState;
  /** 298 The end of what the app has of it, whether it renews or not; null when nothing is left. */
  until: Date | null;
}

const isStopped = (s: Pick<YallappSubscription, "status" | "cancelAtPeriodEnd">) => s.cancelAtPeriodEnd || s.status === "canceled";

/**
 * Until when the app has this plan: up to the day a lower one starts, or the
 * end of the license. Null when the license ended, or the app isn't on this
 * plan and no paid time of it is waiting.
 */
export function planRunsUntil(license: License | null, plan: Plan | null, now: Date): Date | null {
  if (!license || !plan || license.expiresAt.getTime() <= now.getTime()) return null;
  const next = scheduledPlan(license, now);
  if (currentPlanId(license, now) === plan) return next ? next.at : license.expiresAt;
  return next?.plan === plan && scheduledIsPaid(license, next) ? license.expiresAt : null;
}

/** The renewals an app's page shows (shownSubscriptions, of one client and one app), each with how it stands. */
export function renewalRows(subscriptions: YallappSubscription[], app: { license: License | null; addons: AppAddon[] }, now: Date): RenewalRow[] {
  const sameThing = (a: YallappSubscription, b: YallappSubscription) => a.purpose === b.purpose && (a.purpose === "plan" ? a.plan === b.plan : a.appAddonId !== null && a.appAddonId === b.appAddonId);
  const running = Boolean(app.license && app.license.expiresAt.getTime() > now.getTime());
  const endOf = (s: YallappSubscription): Date | null =>
    s.purpose === "plan" ? planRunsUntil(app.license, s.plan, now) : (app.addons.find((a) => a.id === s.appAddonId && addonRunning(a, now))?.activeUntil ?? null);
  const state = (s: YallappSubscription, until: Date | null): RenewalState => {
    if (isStopped(s)) {
      // Another subscription renews the same thing, or the app is on another plan now.
      const replaced = subscriptions.some((other) => other.id !== s.id && sameThing(other, s) && !isStopped(other) && !other.stopAskedAt) || (s.purpose === "plan" && running && !until);
      return { kind: "stopped", until, replaced };
    }
    // Before a failed one: what is being stopped isn't to pay any more.
    if (s.stopAskedAt) return { kind: "stopping" };
    if (s.status === "past_due") return { kind: "failed", payUrl: s.payUrl };
    return { kind: "renews", on: s.currentPeriodEnd && s.currentPeriodEnd.getTime() > now.getTime() ? s.currentPeriodEnd : null };
  };
  return subscriptions.map((subscription) => {
    const until = endOf(subscription);
    return { subscription, state: state(subscription, until), until };
  });
}

/**
 * How the renewal of one of the app's add-ons stands, for its own row; null
 * when nothing renews it (never did, or it was stopped), or when it ended all
 * the same (a charge that never came): it is paid by hand as any other.
 */
export function addonRenewal(rows: RenewalRow[], addon: Pick<AppAddon, "id" | "status" | "activeUntil">, now: Date): RenewalState | null {
  const state = rows.find((r) => r.subscription.purpose === "addon" && r.subscription.appAddonId === addon.id && r.state.kind !== "stopped")?.state ?? null;
  return state?.kind === "renews" && !addonRunning(addon, now) ? null : state;
}

/**
 * Where a failed renewal without a page of the gateway's is paid: our own
 * form, for the same thing (the plan and its period; the add-on), which stops
 * the failed renewal once paid. `plans`: the plans the form can take. A
 * client of an agency pays the agency. Null when nothing can be paid there.
 */
export function renewalPayPath(
  app: Pick<App, "section"> | null,
  s: Pick<YallappSubscription, "purpose" | "plan" | "appAddonId" | "months">,
  options: { plans: Plan[]; viaAgency: boolean },
): string | null {
  if (options.viaAgency) return licensePath(app, "#agency-pay");
  if (s.purpose === "addon") return addonsPath(app, s.appAddonId ? `?renew=${encodeURIComponent(s.appAddonId)}#buy` : "");
  if (!options.plans.length) return null;
  if (!s.plan || !options.plans.includes(s.plan)) return licensePath(app, "#renew");
  const period = periodOfMonths(s.months);
  return licensePath(app, `?plan=${s.plan}${period ? `&period=${period}` : ""}#renew`);
}
