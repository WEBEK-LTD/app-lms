import type { Metadata } from "next";
import { EmptyRow } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { formatDateTime } from "@/components/ui";
import { shareOf, shareText } from "@/lib/admin/business/common";
import { emailsReport, readEmails, type CampaignTotals } from "@/lib/admin/business/emails";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { count, periodFrom, periodQuery, REPORT_ZONE } from "@/lib/site-analytics/period";
import { Cut, Note, OverTime, RankPanel, Rhythm } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, NumberTable, Pair, Panel, Tile, Tiles } from "../kit";

export const metadata: Metadata = { title: "Email analytics" };
export const dynamic = "force-dynamic";

/** 300 Admin › Analytics › Emails: the emails we keep a record of, and how the campaigns did (lib/admin/business/emails.ts). */
export default async function EmailsAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/emails">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const r = emailsReport(await readEmails({ store, period, now }), period);
  const c = r.campaigns;
  const none = "No email of these kinds went out in these days.";
  const when = (at: Date) => formatDateTime(at, "en", REPORT_ZONE);
  const pruned = c.rows.filter((x) => x.pruned).length;
  const line = (key: string, name: string, of: (t: CampaignTotals) => number, whole: (t: CampaignTotals) => number) => ({ key, cells: [name, count(of(c.now)), shareOf(of(c.now), whole(c.now)), count(of(c.before)), shareOf(of(c.before), whole(c.before))] });
  const sent = (t: CampaignTotals) => t.sent;

  return (
    <>
      <AnalyticsHead
        path="/emails"
        period={period}
        text="The emails we keep a record of: campaigns, notices about a client's app or plan, and announcements."
        right={<CsvLink href={`/admin/analytics/emails/csv${periodQuery(period)}`} />}
      />
      <Note>{`Sign-in codes, receipts, invoices, invitations and the rest leave no record, so they aren't counted here. The record of each campaign email is deleted ${r.kept} months after its campaign ends.`}</Note>

      <Tiles>
        <Tile label="Emails sent" value={count(r.sent.now)} icon="mail" now={r.sent.now} before={r.sent.before} period={period} hint="Of the three kinds below" />
        <Tile label="Campaigns" value={count(c.count)} icon="campaign" now={c.count} before={c.countBefore} period={period} hint="Started in these days" />
        <Tile label="Opened" value={shareOf(c.now.opened, c.now.tracked)} icon="visibility" hint={`People who opened: ${count(c.now.opened)}, of ${count(c.now.tracked)} emails. Before: ${shareOf(c.before.opened, c.before.tracked)}`} />
        <Tile label="Clicked a link" value={shareOf(c.now.clicked, c.now.tracked)} icon="touch_app" hint={`People who clicked: ${count(c.now.clicked)}. Before: ${shareOf(c.before.clicked, c.before.tracked)}`} />
        <Tile label="Unsubscribed" value={count(c.now.unsubscribed)} icon="person_off" now={c.now.unsubscribed} before={c.before.unsubscribed} period={period} goodWhenUp={false} hint="From these campaigns" />
        <Tile label="Failed" value={count(c.now.failed)} icon="error" now={c.now.failed} before={c.before.failed} period={period} goodWhenUp={false} hint="Campaign emails that couldn't be sent" />
        <Tile label="Never to be mailed" value={count(r.neverMailed.total)} icon="block" hint={`Addresses, now. ${count(r.neverMailed.added)} added in these days`} />
      </Tiles>

      <Panel id="over-time" title={r.slots.by === "day" ? "Emails sent by day" : "Emails sent by month"}>
        <OverTime label="Emails sent" unit="Emails" slots={r.slots} now={r.bySlot} before={r.bySlotBefore} empty="No email of these kinds went out in these days or the ones before." />
      </Panel>
      <Rhythm id="when" what="they go out" unit="Emails" hours={r.hours} weekdays={r.weekdays} empty={none} />

      <Pair>
        <RankPanel id="kinds" title="By kind" text="An announcement's emails all count on the last day it was emailed." first="Kind" unit="Emails" columns={["The period before"]} rows={r.sent.now ? r.byKind.map((k) => ({ key: k.key, name: k.name, value: k.now, cells: [count(k.before)] })) : []} empty={none} />
        <RankPanel id="notices" title="Notices about a client's app or plan" first="Notice" unit="Emails" columns={["The period before"]} rows={r.notices.map((n) => ({ key: n.key, name: n.name, value: n.now, cells: [count(n.before)] }))} empty="No notice was emailed in these days." />
      </Pair>

      <Panel id="totals" title="The campaigns together" text="The campaigns that started in these days, with everything that happened to their emails since. Opened is an estimate: some mail apps open every email on their own, others block it. Opens and clicks are counted only in the campaigns set to count them.">
        {c.count + c.countBefore > 0 ? (
          <NumberTable
            caption="The campaigns together"
            head={["", "These days", "Share", "The period before", "Share before"]}
            rows={[
              line("sent", "Sent", sent, (t) => t.sent + t.failed),
              line("failed", "Failed", (t) => t.failed, (t) => t.sent + t.failed),
              line("opened", "People who opened it", (t) => t.opened, (t) => t.tracked),
              line("clicked", "People who clicked a link", (t) => t.clicked, (t) => t.tracked),
              line("unsubscribed", "Unsubscribed", (t) => t.unsubscribed, sent),
              line("bounced", "Came back (the address doesn't work)", (t) => t.bounced, sent),
              line("complained", "Marked as spam", (t) => t.complained, sent),
            ]}
          />
        ) : (
          <EmptyRow icon="campaign">No campaign started in these days or the ones before.</EmptyRow>
        )}
      </Panel>

      <Panel id="campaigns" title="Each campaign" text="The latest first. People: how many it was for when it started.">
        {c.rows.length ? (
          <>
            <NumberTable
              caption="Each campaign"
              head={["Campaign", "State", "Started", "People", "Sent", "Failed", "Not mailed", "Opened", "Clicked", "Unsubscribed"]}
              rows={c.rows.slice(0, 100).map((x) => ({
                key: x.id,
                cells: [
                  <Link key="name" href={`/admin/email-campaigns/${x.id}/report`} className="text-midnight no-underline hover:underline">
                    {x.name}
                  </Link>,
                  x.status,
                  when(x.startedAt),
                  count(x.recipients),
                  ...(x.pruned ? ["–", "–", "–", "–", "–", "–"] : [count(x.sent), count(x.failed), count(x.skipped), x.track ? `${count(x.opened)} · ${shareText(x.openRate)}` : "Not counted", x.track ? `${count(x.clicked)} · ${shareText(x.clickRate)}` : "Not counted", count(x.unsubscribed)]),
                ],
              }))}
              minWidth={980}
            />
            <Cut shown={100} all={c.rows.length} />
            {pruned ? <Note>{`${count(pruned)} ${pruned === 1 ? "campaign's" : "campaigns'"} emails are too old: their record was deleted, so they aren't in the numbers above.`}</Note> : null}
          </>
        ) : (
          <EmptyRow icon="campaign">No campaign started in these days.</EmptyRow>
        )}
      </Panel>

      <Pair>
        <Panel id="announcements" title="Announcements sent by email">
          {r.announcements.length ? (
            <NumberTable
              caption="Announcements sent by email"
              head={["Announcement", "Last sent", "Emails"]}
              rows={r.announcements.map((a) => ({
                key: a.id,
                cells: [
                  <Link key="title" href={`/admin/announcements/${a.id}`} className="text-midnight no-underline hover:underline">
                    {a.title}
                  </Link>,
                  when(a.at),
                  count(a.count),
                ],
              }))}
              minWidth={360}
            />
          ) : (
            <EmptyRow icon="campaign">No announcement was emailed in these days.</EmptyRow>
          )}
        </Panel>
        <RankPanel
          id="never"
          title="Addresses never to be mailed, now"
          text={`Campaigns skip them. ${count(r.neverMailed.added)} added in these days, ${count(r.neverMailed.addedBefore)} in the ones before.`}
          first="Why"
          unit="Addresses"
          rows={r.neverMailed.byReason.map((x) => ({ key: x.key, name: x.name, value: x.count }))}
          empty="There are none."
        />
      </Pair>
    </>
  );
}
