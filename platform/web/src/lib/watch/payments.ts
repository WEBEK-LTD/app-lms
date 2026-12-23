import type { DataStore } from "../data/store";
import type { TeamAlert, TeamAlertKind, YallappSubscription } from "../data/types";
import { appLabel } from "../app/label";
import { DELIVER_WITHIN_DAYS } from "../billing/delivery";
import { PERIOD_MONTHS, periodOfMonths, periodUnit, RENEWAL_GRACE_DAYS } from "../billing/periods";
import { formatAmount } from "../billing/prices";
import { receiptNumber } from "../billing/receipt";
import { PROVIDER_NAME } from "../payments/provider";
import { closeAlerts, raiseAlert, type AlertInput } from "./alerts";
import type { WatchDeps, WatchReport } from "./watch";

/**
 * 291.12 What clients pay Yallapp, watched: a payment that was taken and not
 * delivered, a renewal that was to stop and still renews, and one that is
 * late with nobody knowing why. The frequent job works on each by itself
 * (lib/billing/undelivered.ts, and subscriptions.ts stopLeftRenewals and
 * checkDueSubscriptions); what is still wrong after that, our team looks at.
 * One alert for each of the three, with how many there are and whose, open
 * for as long as there is any.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** A payment is delivered within seconds, and one that stopped half way is taken up after 5 minutes. */
export const UNDELIVERED_AFTER_MS = HOUR;
/** A renewal that didn't stop is charged when its paid period ends: told this long before. */
export const UNSTOPPED_BEFORE_MS = 3 * DAY;
/** The gateway answers a stop within a minute: one asked just now isn't left over. */
const ASKING_MS = 2 * 60_000;
/** A renewal is charged on its period's last day, or some hours after it. */
export const UNSEEN_AFTER_MS = 2 * DAY;

/** Read in one run (there are rarely any at all). */
const MOST = 200;
/** Named in the alert; the others are counted. */
const NAMED = 10;
/** Where our team stops a renewal, or says it stopped it itself (app/admin/clients/[id]/renewals.tsx). */
const BUTTONS = "on the client's page, under Payments › Renewals";
/** Where a delivery or a stop that failed is logged with its reason. */
const REASON = "The reason is in Netlify › Functions (its log), on the lines that start with [billing].";

/** What a look found: something to tell, nothing any more ("over": its alert closes), or "unchanged": its alert, if open, stays as it is. */
type Found = Pick<AlertInput, "title" | "detail" | "link"> | "over" | "unchanged";
type Look = (deps: Pick<WatchDeps, "store" | "now">, open: TeamAlert | undefined) => Promise<Found>;

const LOOKS: [TeamAlertKind, Look][] = [
  ["payment_undelivered", undelivered],
  ["renewal_not_stopped", unstopped],
  ["renewal_unseen", unseen],
];

/** The watch's part (watch.ts runWatch): a few small reads. A look that fails is logged, its alert left as it is, and the others go on. */
export async function watchPayments(deps: Pick<WatchDeps, "store" | "now" | "mail">): Promise<WatchReport> {
  const { store, now } = deps;
  const open = new Map((await store.listTeamAlerts({ open: true, limit: 500 })).map((a) => [a.key, a]));
  const looked = await Promise.all(
    LOOKS.map(async ([kind, look]) => {
      try {
        return { kind, found: await look(deps, open.get(kind)) };
      } catch (error) {
        console.error(`[watch] ${kind}`, error instanceof Error ? error.message : String(error));
        return { kind, found: "unchanged" as const };
      }
    }),
  );
  let alerts = 0;
  const over: string[] = [];
  for (const { kind, found } of looked) {
    if (found === "unchanged") continue;
    if (found === "over") {
      if (open.has(kind)) over.push(kind);
      continue;
    }
    // One open alert of each kind: the kind is its key.
    await raiseAlert(store, { kind, key: kind, ...found }, now, deps.mail);
    alerts++;
  }
  return { alerts, closed: await closeAlerts(store, over, now) };
}

/**
 * Paid over an hour ago and not delivered, the ones our team deleted from
 * its list too: the client paid. One the job gave up on (14 days) opens no
 * alert by itself, and closes none: it stays in the open one until the team
 * says it gave it ("Given by hand" beside the payment) or marks the alert done.
 */
async function undelivered({ store, now }: Pick<WatchDeps, "store" | "now">, open: TeamAlert | undefined): Promise<Found> {
  // Each try moves the mark to its own time: this minute's count too.
  const marked = await store.listUndeliveredPlanPayments({ paidAfter: new Date(0), startedBefore: new Date(now.getTime() + 60_000), limit: MOST });
  const age = (p: (typeof marked)[number]) => now.getTime() - p.paidAt!.getTime();
  const tried = marked.filter((p) => age(p) > UNDELIVERED_AFTER_MS && age(p) <= DELIVER_WITHIN_DAYS * DAY);
  const left = marked.filter((p) => age(p) > DELIVER_WITHIN_DAYS * DAY);
  if (!tried.length && !(open && left.length)) return "over";
  const all = [...tried, ...left];
  const list = await named(all, async (p) => {
    const notes = [age(p) > DELIVER_WITHIN_DAYS * DAY ? "no longer tried" : "", p.deletedAt ? "deleted from the list" : ""].filter(Boolean);
    return `${receiptNumber(p)}, ${formatAmount(p.amountCents, p.currency)} from ${await whose(store, p)}, paid ${moment(p.paidAt!)}${notes.length ? ` (${notes.join(", ")})` : ""}`;
  });
  return {
    title: all.length === 1 ? "A payment is paid but not delivered" : `${howMany(all)} payments are paid but not delivered`,
    detail:
      `The money was taken over an hour ago, and what it paid for isn't given yet: ${list}. ` +
      `It's tried again on its own for ${DELIVER_WITHIN_DAYS} days. If you give it on the client's page first, press Given by hand beside the payment, or it would be given twice. ` +
      (left.length ? "One that is no longer tried is yours to give, on the client's page. " : "") +
      REASON,
    link: all.every((p) => p.deletedAt) ? "/admin/payments?show=deleted" : "/admin/payments",
  };
}

/** Asked to stop, still renewing, and close to being charged again (or past it, or at a date nobody knows). One started with test keys charges nobody. */
async function unstopped({ store, now }: Pick<WatchDeps, "store" | "now">): Promise<Found> {
  // One nobody asked yet (its app or account isn't used any more) is asked by the frequent job first.
  const asked = (await store.listYallappSubscriptionsToStop({ askedBefore: new Date(now.getTime() + 60_000), limit: MOST })).flatMap((s) =>
    s.stopAskedAt && !s.sandbox && (!s.currentPeriodEnd || s.currentPeriodEnd.getTime() - now.getTime() <= UNSTOPPED_BEFORE_MS) ? [{ ...s, stopAskedAt: s.stopAskedAt }] : [],
  );
  if (!asked.length) return "over";
  const left = asked.filter((s) => now.getTime() - s.stopAskedAt.getTime() >= ASKING_MS);
  if (!left.length) return "unchanged";
  return {
    title: left.length === 1 ? "A renewal couldn't be stopped" : `${howMany(left)} renewals couldn't be stopped`,
    detail:
      `Asked to stop (by the client or our team, or because the app or account was deleted, moved or suspended, or the plan or add-on was replaced or ended) and still renewing: ${await named(left, (s) => renewalLine(store, s))}. ` +
      "What was paid ends within 3 days or is over, so the client could be charged again for nothing. " +
      `It's asked again on its own until it stops. To end it now, stop it in Stripe's or PayPal's own dashboard, by its reference, then press It's stopped ${BUTTONS}. ${REASON}`,
    link: renewalsLink(left),
  };
}

/** Still renewing as far as we know, and over 2 days past the end of what was paid: neither its payment nor a failure was seen. Test keys' ones aren't looked at. */
async function unseen({ store, now }: Pick<WatchDeps, "store" | "now">): Promise<Found> {
  const before = new Date(now.getTime() - UNSEEN_AFTER_MS);
  const [ended, unread] = await Promise.all([
    store.listYallappSubscriptionsRenewing({ from: new Date(0), to: before, months: [...PERIOD_MONTHS], limit: MOST }),
    // Only the ones whose end was never read at the gateway.
    store.listYallappSubscriptionsDue({ endedBefore: new Date(0), checkedBefore: new Date(now.getTime() + 60_000), limit: MOST }),
  ]);
  const late = [...ended, ...unread.filter((s) => s.status === "active" && !s.cancelAtPeriodEnd && s.createdAt.getTime() < before.getTime())].filter((s) => !s.stopAskedAt && !s.sandbox);
  if (!late.length) return "over";
  return {
    title: late.length === 1 ? "A renewal is over 2 days late" : `${howMany(late)} renewals are over 2 days late`,
    detail:
      `What was paid ended over 2 days ago, and Stripe or PayPal told us of neither a payment nor a failure: ${await named(late, (s) => renewalLine(store, s))}. ` +
      "Check Yallapp's keys and webhooks in Settings › Payments, then the subscription in Stripe's or PayPal's own dashboard, by its reference. " +
      `If it's over there, press Stop renewing ${BUTTONS}. If it then says Asked to stop, the keys saved now don't know it: make sure it's stopped there, then press It's stopped. ` +
      `A plan or add-on runs ${RENEWAL_GRACE_DAYS} days past what was paid, then it stops.`,
    link: renewalsLink(late),
  };
}

/** "Stripe sub_1Qx, $20 / month from Ada Academy (Ada Bakes), paid until 2026-12-20 10:00 UTC". */
async function renewalLine(store: DataStore, s: YallappSubscription): Promise<string> {
  const period = periodOfMonths(s.months);
  return `${PROVIDER_NAME[s.provider]} ${s.providerRef}, ${formatAmount(s.amountCents, s.currency)}${period ? ` / ${periodUnit(period)}` : ""} from ${await whose(store, s)}, ${s.currentPeriodEnd ? `paid until ${moment(s.currentPeriodEnd)}` : "paid until an unknown day"}`;
}

/** The one client's renewals, or every invoice with the state of what renews it. */
function renewalsLink(subscriptions: YallappSubscription[]): string {
  const clients = new Set(subscriptions.map((s) => s.clientId));
  return clients.size === 1 ? `/admin/clients/${[...clients][0]}?tab=payments#h-subscriptions` : "/admin/invoices";
}

/** Whose it is, as the admin names them: the client, and the app. */
async function whose(store: DataStore, row: { clientId: string; appId: string | null }): Promise<string> {
  const [client, app] = await Promise.all([store.getClientById(row.clientId), row.appId ? store.getAppById(row.appId) : null]);
  const user = client ? await store.getUserById(client.userId) : null;
  const name = user?.name ?? "a deleted client";
  return app ? `${name} (${appLabel(app)})` : name;
}

/** The first ones, each in its words, and how many more there are. */
async function named<T>(rows: T[], line: (row: T) => Promise<string>): Promise<string> {
  const lines = await Promise.all(rows.slice(0, NAMED).map(line));
  return lines.join("; ") + (rows.length > NAMED ? `; and ${rows.length - NAMED} more` : "");
}

const howMany = (rows: unknown[]) => (rows.length >= MOST ? `${MOST} or more` : String(rows.length));

const moment = (at: Date) => `${at.toISOString().slice(0, 16).replace("T", " ")} UTC`;
