import type { DataStore } from "../data/store";
import type { App, License } from "../data/types";
import { daysUntil, type AccountState } from "../license/status";
import type { Plan } from "../plans";
import { isLifetimeEnd } from "./periods";
import { scheduledPlan } from "./plan-change";
import { planRunsUntil, renewalRows, type RenewalRow } from "./renewal-rows";
import { afterStop, shownSubscriptions, stopFacts } from "./subscriptions";

/**
 * 298 How the app's plan goes on after the period paid for, in one answer for
 * the top of the Plan page and the plan's own card: charged on its own (with
 * "Cancel subscription"), cancelled by the client (with the way to bring it
 * back), or ending by itself, which is when "Renew" is worth asking for.
 */

/** "Renew" is asked for from this many days before a plan that doesn't renew on its own ends (the overview's notice too). */
export const RENEW_SOON_DAYS = 14;

export type PlanStanding =
  /** What Stripe or PayPal renews: this plan's, else another's (a lower one paid already, before its day). */
  | { kind: "renews" | "failed" | "stopping"; row: RenewalRow }
  /** Cancelled: it runs to `until`, the end of what was paid. */
  | { kind: "stopped"; row: RenewalRow; until: Date }
  /** Nothing renews it: paid once, given by our team, or the plan it was moved to. `soon`: it ends within RENEW_SOON_DAYS. */
  | { kind: "once"; until: Date; soon: boolean }
  /** For life. */
  | { kind: "life" }
  /** No plan yet, or it ended. */
  | { kind: "none" };

const ORDER = ["renews", "failed", "stopping"] as const;

/** `rows`: the app's plan renewals (renewalRows). `plan`: the one it is on now. */
export function planStanding(input: { state: AccountState; license: License | null; plan: Plan | null; rows: RenewalRow[]; now: Date }): PlanStanding {
  const { license, plan, now } = input;
  const own = (row: RenewalRow) => row.subscription.plan === plan;
  // What may still be charged comes first, whatever else is true: it is the client's to cancel.
  for (const mine of [true, false]) {
    for (const kind of ORDER) {
      const row = input.rows.find((r) => r.state.kind === kind && own(r) === mine);
      if (row) return { kind, row };
    }
  }
  if (input.state !== "active" || !license) return { kind: "none" };
  if (isLifetimeEnd(license.expiresAt)) return { kind: "life" };
  // One a newer plan or payment took over from isn't what runs now, nor one that gives way to a lower plan.
  const stopped = scheduledPlan(license, now) ? undefined : input.rows.find((r) => own(r) && r.state.kind === "stopped" && !r.state.replaced && r.state.until !== null);
  if (stopped?.state.kind === "stopped" && stopped.state.until) return { kind: "stopped", row: stopped, until: stopped.state.until };
  const until = planRunsUntil(license, plan, now) ?? license.expiresAt;
  return { kind: "once", until, soon: daysUntil(license.expiresAt, now) <= RENEW_SOON_DAYS };
}

/**
 * An app's renewals as its Plan page shows them (this client's own; before
 * their first app, the account's), what its plan's standing is, and which of
 * them can be brought back: the cancelled ones now, and those that still
 * renew once they are cancelled, which is what the client is told before they
 * do.
 */
export async function appRenewals(
  store: DataStore,
  input: { clientId: string; app: Pick<App, "id"> | null; state: AccountState; license: License | null; plan: Plan | null; now: Date },
): Promise<{ rows: RenewalRow[]; standing: PlanStanding; back: ReadonlySet<string> }> {
  const { app, license, now } = input;
  // 291.12 An app that came from another account never shows the old owner's.
  const subscriptions = shownSubscriptions(
    (await store.listYallappSubscriptions({ clientId: input.clientId, ...(app ? { appId: app.id } : {}), limit: 50 })).filter((s) => s.appId === (app?.id ?? null)),
    now,
  );
  const addons = app && subscriptions.some((s) => s.purpose === "addon") ? await store.listAppAddons({ appId: app.id }) : [];
  const back = new Set<string>();
  const rows: RenewalRow[] = [];
  const facts = app ? stopFacts(store, input.clientId, app.id) : undefined;
  for (const row of renewalRows(subscriptions, { license, addons }, now)) {
    const { state, subscription } = row;
    const asked = state.kind === "stopped" ? Boolean(state.until) && !state.replaced : state.kind === "renews";
    const after = asked ? await afterStop(store, { ...subscription, cancelAtPeriodEnd: true }, now, facts) : null;
    if (after === "again") back.add(subscription.id);
    rows.push(state.kind === "stopped" && after === "replaced" ? { ...row, state: { ...state, replaced: true } } : row);
  }
  return { rows, standing: planStanding({ ...input, rows: rows.filter((r) => r.subscription.purpose === "plan") }), back };
}
