import type { MailHour, MailTotals, NoticeMailHour } from "../../data/business-types";
import type { Announcement, OwnerNoticeKind } from "../../data/types";
import { addDays } from "../../analytics/days";
import { MAIL_HISTORY_MONTHS, type MailCampaign, type MailRecipientStatus, type MailSuppression, type MailSuppressionReason } from "../../mailing/types";
import { inDays, sinceOf, type Period } from "../../site-analytics/period";
import { demoIdOf, inSlots, rhythm, share, slotsOf, tally, teamDay, type CsvTable, type Reading, type Slots } from "./common";

/**
 * 300 Admin › Analytics › Emails: only the emails the data keeps a record of:
 * the campaigns (each person's email, its opens and clicks), the notices
 * about a client's app and plan, and announcements sent by email. Sign-in
 * codes, receipts, invoices and invitations leave no record, so they are on
 * none of these tables.
 */

/** The notices that go by email too, for our team. */
export const NOTICE_LABEL: Record<OwnerNoticeKind, string> = {
  app_users_80: "80% of the app users their plan allows",
  app_users_100: "All the app users their plan allows",
  plan_ends_7: "Plan ends in 7 days",
  plan_ends_1: "Plan ends tomorrow",
  plan_ends_0: "Plan ended",
  wordpress_ready: "The WordPress site we set up is ready",
  api_check_failed: "Their own API failed its check",
  ticket_refund_due: "A ticket to refund",
  storage_pack_ended: "A storage pack ended",
  chat_expiring: "Chat messages about to be deleted",
  integration_failed: "A connection of the app is broken",
  order_refund_due: "An order to refund",
  addon_ends_7: "Add-on ends in 7 days",
  store_order_attention: "A payment their store refused",
  renewal_soon: "Renews on its own in 7 days",
};
export const NEVER_MAILED_LABEL: Record<MailSuppressionReason, string> = { unsubscribed: "Unsubscribed", bounced: "The address doesn't work", complained: "Marked as spam", admin: "Added by our team" };
const CAMPAIGN_STATUS: Record<MailCampaign["status"], string> = { draft: "Draft", scheduled: "Scheduled", sending: "Sending", paused: "Paused", sent: "Sent", cancelled: "Cancelled" };

export interface CampaignTotals {
  sent: number;
  failed: number;
  /** Not mailed: unsubscribed since, or the campaign was cancelled. */
  skipped: number;
  waiting: number;
  /** People, each once. */
  opened: number;
  clicked: number;
  unsubscribed: number;
  bounced: number;
  complained: number;
  /** Emails that left in the campaigns that count opens and clicks: what their shares are of. */
  tracked: number;
}

export interface CampaignRow extends CampaignTotals {
  id: string;
  name: string;
  status: string;
  startedAt: Date;
  track: boolean;
  /** The rows of each person are deleted after a year: only how many it was for is left. */
  pruned: boolean;
  recipients: number;
  openRate: number | null;
  clickRate: number | null;
}

export interface EmailsReport {
  slots: Slots;
  sent: { now: number; before: number };
  bySlot: number[];
  bySlotBefore: number[] | null;
  hours: number[];
  weekdays: number[];
  byKind: { key: string; name: string; now: number; before: number }[];
  /** The campaigns that started in the period, all their emails, whenever they left. */
  campaigns: { now: CampaignTotals; before: CampaignTotals; count: number; countBefore: number; rows: CampaignRow[] };
  notices: { key: string; name: string; now: number; before: number }[];
  announcements: { id: string; title: string; at: Date; count: number }[];
  neverMailed: { total: number; added: number; addedBefore: number; byReason: { key: string; name: string; count: number }[]; cut: boolean };
  kept: number;
}

export interface EmailsFacts {
  campaigns: MailCampaign[];
  totals: MailTotals;
  /** Of the period and the one before it. */
  campaignHours: MailHour[];
  noticeHours: NoticeMailHour[];
  announcements: Announcement[];
  suppressions: { items: MailSuppression[]; total: number };
}

/** The latest addresses never to be mailed that are read: enough for years of them. */
export const SUPPRESSIONS_READ = 10_000;

export async function readEmails({ store, period }: Reading): Promise<EmailsFacts> {
  const from = sinceOf(period.before.from);
  // `sinceOf` starts a day early: two days on is safely past the last one.
  const to = sinceOf(addDays(period.to, 2));
  // An archived campaign went out all the same; the store lists the two apart.
  const [demoId, active, archived] = await Promise.all([demoIdOf(store), store.listMailCampaigns(), store.listMailCampaigns({ archived: true })]);
  const started = [...active, ...archived].filter((c) => c.startedAt);
  const inBoth = started.filter((c) => inDays(c.startedAt!, period) || inDays(c.startedAt!, period.before));
  const [totals, campaignHours, noticeHours, announcements, suppressions] = await Promise.all([
    store.mailTotals(inBoth.map((c) => c.id)),
    store.countMailSentByHour({ campaignIds: started.map((c) => c.id), from, to }),
    store.countNoticeMails({ from, to, exceptClientId: demoId }),
    store.listAnnouncements(),
    store.listMailSuppressions({ offset: 0, limit: SUPPRESSIONS_READ }),
  ]);
  return { campaigns: started, totals, campaignHours, noticeHours, announcements, suppressions };
}

const NOTHING: CampaignTotals = { sent: 0, failed: 0, skipped: 0, waiting: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0, complained: 0, tracked: 0 };
const KEYS = Object.keys(NOTHING) as (keyof CampaignTotals)[];
const added = (rows: readonly CampaignTotals[]): CampaignTotals => rows.reduce((sum, r) => Object.fromEntries(KEYS.map((k) => [k, sum[k] + r[k]])) as unknown as CampaignTotals, NOTHING);

export function emailsReport(facts: EmailsFacts, period: Period): EmailsReport {
  const byStatus = new Map(facts.totals.recipients.map((r) => [`${r.campaignId} ${r.status}`, r.count]));
  const events = new Map(facts.totals.events.map((e) => [`${e.campaignId} ${e.kind}`, e.people]));
  const row = (c: MailCampaign): CampaignRow => {
    const of = (status: MailRecipientStatus) => byStatus.get(`${c.id} ${status}`) ?? 0;
    const sent = of("sent");
    const opened = events.get(`${c.id} open`) ?? 0;
    const clicked = events.get(`${c.id} click`) ?? 0;
    const listed = facts.totals.recipients.some((r) => r.campaignId === c.id);
    return {
      id: c.id,
      name: c.name,
      status: CAMPAIGN_STATUS[c.status],
      startedAt: c.startedAt!,
      track: c.track,
      pruned: !listed && c.recipients > 0,
      recipients: c.recipients,
      sent,
      failed: of("failed"),
      skipped: of("skipped"),
      waiting: of("queued") + of("sending"),
      opened,
      clicked,
      unsubscribed: events.get(`${c.id} unsubscribe`) ?? 0,
      bounced: events.get(`${c.id} bounce`) ?? 0,
      complained: events.get(`${c.id} complaint`) ?? 0,
      tracked: c.track ? sent : 0,
      openRate: c.track ? share(opened, sent) : null,
      clickRate: c.track ? share(clicked, sent) : null,
    };
  };
  const started = (days: { from: string; to: string }) => facts.campaigns.filter((c) => inDays(c.startedAt!, days)).map(row).sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  const rows = started(period);
  const rowsBefore = started(period.before);

  const emailed = facts.announcements.filter((a) => a.emailedAt && a.emailedCount > 0);
  const all = [
    ...facts.campaignHours.map((h) => ({ kind: "campaigns", at: h.at, count: h.count })),
    ...facts.noticeHours.map((h) => ({ kind: "notices", at: h.at, count: h.count })),
    ...emailed.map((a) => ({ kind: "announcements", at: a.emailedAt!, count: a.emailedCount })),
  ];
  const now = all.filter((x) => inDays(x.at, period));
  const before = all.filter((x) => inDays(x.at, period.before));
  const sum = (list: readonly { count: number }[]) => list.reduce((n, x) => n + x.count, 0);
  const slots = slotsOf(period);
  const day = (x: { at: Date }) => teamDay(x.at);
  const { hours, weekdays } = rhythm(now, (x) => x.at, (x) => x.count);
  const kinds = [["campaigns", "Email campaigns"], ["notices", "Notices about a client's app or plan"], ["announcements", "Announcements"]] as const;
  const noticesNow = facts.noticeHours.filter((h) => inDays(h.at, period));
  const noticesBefore = new Map(tally(facts.noticeHours.filter((h) => inDays(h.at, period.before)), (h) => h.kind, (h) => h.count).map((t) => [t.key, t.count]));

  return {
    slots,
    sent: { now: sum(now), before: sum(before) },
    bySlot: inSlots(now, slots, day, (x) => x.count),
    bySlotBefore: slots.by === "day" ? inSlots(before, slotsOf(period.before, "day"), day, (x) => x.count) : null,
    hours,
    weekdays,
    byKind: kinds.map(([key, name]) => ({ key, name, now: sum(now.filter((x) => x.kind === key)), before: sum(before.filter((x) => x.kind === key)) })),
    campaigns: { now: added(rows), before: added(rowsBefore), count: rows.length, countBefore: rowsBefore.length, rows },
    notices: tally(noticesNow, (h) => h.kind, (h) => h.count).map((t) => ({ key: t.key, name: NOTICE_LABEL[t.key as OwnerNoticeKind] ?? t.key, now: t.count, before: noticesBefore.get(t.key) ?? 0 })),
    announcements: emailed.filter((a) => inDays(a.emailedAt!, period)).map((a) => ({ id: a.id, title: a.title, at: a.emailedAt!, count: a.emailedCount })).sort((a, b) => b.at.getTime() - a.at.getTime()),
    neverMailed: {
      total: facts.suppressions.total,
      added: facts.suppressions.items.filter((s) => inDays(s.createdAt, period)).length,
      addedBefore: facts.suppressions.items.filter((s) => inDays(s.createdAt, period.before)).length,
      byReason: tally(facts.suppressions.items, (s) => s.reason).map((t) => ({ ...t, name: NEVER_MAILED_LABEL[t.key as MailSuppressionReason] ?? t.key })),
      cut: facts.suppressions.total > facts.suppressions.items.length,
    },
    kept: MAIL_HISTORY_MONTHS,
  };
}

// The CSV --------------------------------------------------------------------

export function emailsTables(r: EmailsReport): CsvTable[] {
  const slot = r.slots.by === "day" ? "Day" : "Month";
  return [
    { title: "Emails sent", head: ["Kind", "This period", "Before"], rows: [...r.byKind.map((k): (string | number)[] => [k.name, k.now, k.before]), ["Total", r.sent.now, r.sent.before]] },
    { title: `Emails sent by ${slot.toLowerCase()}`, head: [slot, "Emails"], rows: r.slots.keys.map((k, i) => [k, r.bySlot[i]!]) },
    { title: "Emails sent by hour", head: ["Hour", "Emails"], rows: r.hours.map((n, h) => [`${String(h).padStart(2, "0")}:00`, n]) },
    {
      title: "Campaigns that started in this period",
      head: ["Campaign", "State", "Started (UTC)", "People", "Sent", "Failed", "Not mailed", "Waiting", "Opened", "Opened, %", "Clicked", "Clicked, %", "Unsubscribed", "Bounced", "Marked as spam"],
      rows: r.campaigns.rows.map((c) => (c.pruned ? [c.name, c.status, c.startedAt.toISOString(), c.recipients, ...Array<null>(11).fill(null)] : [c.name, c.status, c.startedAt.toISOString(), c.recipients, c.sent, c.failed, c.skipped, c.waiting, c.track ? c.opened : null, c.openRate, c.track ? c.clicked : null, c.clickRate, c.unsubscribed, c.bounced, c.complained])),
    },
    { title: "Notices about a client's app or plan", head: ["Notice", "Emails", "Before"], rows: r.notices.map((n) => [n.name, n.now, n.before]) },
    { title: "Announcements sent by email", head: ["Announcement", "Sent (UTC)", "Emails"], rows: r.announcements.map((a) => [a.title, a.at.toISOString(), a.count]) },
    { title: "Addresses never to be mailed, now", head: ["Why", "Addresses"], rows: r.neverMailed.byReason.map((x) => [x.name, x.count]) },
  ];
}
