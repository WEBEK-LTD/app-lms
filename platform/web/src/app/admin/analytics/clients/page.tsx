import type { Metadata } from "next";
import { EmptyRow } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { formatDate } from "@/components/ui";
import { CLIENT_STATE, clientsReport, readClients, type GroupRow } from "@/lib/admin/business/clients";
import { shareOf, shareText } from "@/lib/admin/business/common";
import { requireAdmin } from "@/lib/auth/session";
import { planTrial } from "@/lib/billing/trial";
import { getStore } from "@/lib/data";
import { count, dayLabel, percent, periodFrom, periodQuery } from "@/lib/site-analytics/period";
import { Cut, Note, OverTime, RankPanel, Rhythm } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, InATable, NumberTable, Pair, Panel, RankTable, Tile, Tiles } from "../kit";

export const metadata: Metadata = { title: "Client analytics" };
export const dynamic = "force-dynamic";

const daysText = (value: number | null) => (value === null ? "–" : value === 1 ? "1 day" : `${value} days`);

/** 300 Admin › Analytics › Clients: who signs up, when and from where, how far they get, and who keeps a plan (lib/admin/business/clients.ts). */
export default async function ClientsAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/clients">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const r = clientsReport(await readClients({ store, period, now }), period, now);
  const state = Object.fromEntries(r.states.map((s) => [s.key, s.count])) as Record<keyof typeof CLIENT_STATE, number>;
  const trial = await planTrial(store);
  const step = (key: string) => r.steps.find((s) => s.key === key)!;
  const groups = (rows: GroupRow[]) => rows.map((x) => ({ key: x.key, name: x.name, value: x.clients, cells: [`${count(x.ready)} · ${percent(x.ready, x.clients)}`, `${count(x.paid)} · ${percent(x.paid, x.clients)}`] }));
  const columns = ["A build worked", "Paid"];
  const nobody = "Nobody signed up in these days.";
  const client = (id: string, name: string) => (
    <Link href={`/admin/clients/${id}`} className="text-midnight no-underline hover:underline">
      {name}
    </Link>
  );

  return (
    <>
      <AnalyticsHead
        path="/clients"
        period={period}
        text="The accounts people make on Yallapp: when and from where, how far each gets, and who keeps a plan running."
        right={<CsvLink href={`/admin/analytics/clients/csv${periodQuery(period)}`} />}
      />

      <Tiles>
        <Tile label="New accounts" value={count(r.signUps)} icon="how_to_reg" now={r.signUps} before={r.signUpsBefore} period={period} hint={r.fromAgencies.now ? `${count(r.fromAgencies.now)} of them agencies' clients` : undefined} />
        <Tile label="New accounts that paid" value={count(step("paid").now)} icon="payments" now={step("paid").now} before={step("paid").before} period={period} hint={r.signUps ? `${percent(step("paid").now, r.signUps)} of the new accounts, so far` : undefined} />
        <Tile label="Accounts now" value={count(r.total)} icon="groups" hint="All, whenever they were made" />
        <Tile label="With a plan running now" value={count(state.paying + state.trial + state.given)} icon="verified" hint={`${count(state.paying)} paid for, ${state.trial ? `${count(state.trial)} on the free trial, ` : ""}${count(state.given)} never paid`} />
        {r.kept ? (
          <>
            <Tile label="Got a plan" value={count(r.kept.gained)} icon="trending_up" now={r.kept.gained} before={r.kept.before?.gained ?? null} period={period} hint="Accounts with one running at the end and none at the start" />
            <Tile label="Lost their plan" value={count(r.kept.lost)} icon="person_off" now={r.kept.lost} before={r.kept.before?.lost ?? null} period={period} goodWhenUp={false} hint={`${shareText(r.kept.churn)} of the ${count(r.kept.atStart)} who had one at the start`} />
          </>
        ) : null}
      </Tiles>

      <Panel id="by-day" title={r.slots.by === "day" ? "New accounts by day" : "New accounts by month"}>
        <OverTime label="New accounts" unit="New accounts" slots={r.slots} now={r.bySlot} before={r.bySlotBefore} empty="Nobody signed up in these days or the ones before." />
      </Panel>
      <Rhythm id="when" what="people sign up" unit="New accounts" hours={r.hours} weekdays={r.weekdays} empty={nobody} />

      <Pair>
        <Panel id="steps" title="How far the new accounts got" text="The accounts made in these days, and how many of them reached each step by now. The newest had less time for it. The share is of the sign-ups: some skip a step, as a client who pays before their first build.">
          {r.signUps ? (
            <RankTable
              caption="How far the new accounts got"
              first="Step"
              unit="Accounts"
              columns={["The period before", "Share before"]}
              total={r.signUps}
              rows={r.steps.map((s) => ({ key: s.key, name: s.name, value: s.now, cells: [count(s.before), shareOf(s.before, r.signUpsBefore)] }))}
              empty=""
            />
          ) : (
            <EmptyRow icon="how_to_reg">{nobody}</EmptyRow>
          )}
        </Panel>
        <Panel id="times" title="Days to each step" text="From the sign-up to the first time each step was done: the middle account of those who got there (half were faster, half slower).">
          {r.times.some((t) => t.clients) ? (
            <NumberTable
              caption="Days to each step"
              head={["Step", "Days", "Accounts", "Days, before"]}
              rows={r.times.map((t) => ({ key: t.key, cells: [t.name, daysText(t.days), count(t.clients), daysText(t.before)] }))}
              minWidth={360}
            />
          ) : (
            <EmptyRow icon="timer">None of the new accounts reached a step yet.</EmptyRow>
          )}
        </Panel>
      </Pair>

      <Pair>
        <RankPanel id="sources" title="Where they came from" text="What was known at the sign-up: the campaign's source, the website that sent them, or our own page." first="Source" unit="New accounts" columns={columns} rows={groups(r.bySource)} empty={nobody} />
        <RankPanel id="campaigns" title="Campaigns" text="Links with a campaign's name on them (utm_campaign)." first="Campaign" unit="New accounts" columns={columns} rows={groups(r.byCampaign)} total={r.signUps} empty="No sign-up came with a campaign's name." />
      </Pair>
      <Pair>
        <RankPanel id="countries" title="Countries" text="From the sign-up itself, or the WhatsApp number's code." first="Country" unit="New accounts" columns={columns} rows={groups(r.byCountry)} empty={nobody} />
        <RankPanel id="languages" title="Languages" text="The dashboard's language they use." first="Language" unit="New accounts" columns={columns} rows={groups(r.byLanguage)} empty={nobody} />
      </Pair>

      <Pair>
        <Panel id="states" title="Every account, now" text={
            trial.days
              ? `An account builds for free and needs a plan to publish. Its first plan by Stripe starts with ${trial.days === 1 ? "a free day" : `${trial.days} free days`}, once, and is charged when they end.`
              : "The free trial is off: an account builds for free and needs a plan to publish."
          }>
          <RankTable
            caption="Every account, now"
            first="State"
            unit="Accounts"
            columns={["Agencies' clients"]}
            rows={r.total ? r.states.map((s) => ({ key: s.key, name: CLIENT_STATE[s.key].name, note: CLIENT_STATE[s.key].note, value: s.count, cells: [count(s.agencies)] })) : []}
            empty="There are no accounts yet."
          />
        </Panel>
        <Panel id="plans" title="Plans running, now" text="One for each app: a client with two apps can have two.">
          <RankTable caption="Plans running, now" first="Plan" unit="Apps" columns={["Paid for"]} rows={r.running.map((p) => ({ key: p.key, name: p.name, value: p.count, cells: [count(p.paid)] }))} empty="No plan is running." />
        </Panel>
      </Pair>

      <Panel id="kept" title="Accounts with a plan running" text="From the snapshot the daily job takes, once a day at night (UTC). Lost: had a plan running at the start and none at the end. An account that let it end and took it again in between is in neither.">
        {r.kept ? (
          <>
            <OverTime label="Accounts with a plan running" unit="With a plan" slots={{ by: "day", keys: r.kept.days.map((d) => d.day), names: r.kept.days.map((d) => dayLabel(d.day)) }} now={r.kept.days.map((d) => d.active)} empty="No account had a plan running." total={false} />
            <NumberTable
              caption="Accounts with a plan running, from the start to the end"
              head={["", "At the start", "Got one", "Lost it", "At the end", "Lost, of the start"]}
              rows={[
                { key: "now", cells: [`${dayLabel(r.kept.from)} to ${dayLabel(r.kept.to)}`, count(r.kept.atStart), count(r.kept.gained), count(r.kept.lost), count(r.kept.atEnd), shareText(r.kept.churn)] },
                ...(r.kept.before ? [{ key: "before", cells: ["The period before", "", count(r.kept.before.gained), count(r.kept.before.lost), "", shareText(r.kept.before.churn)] }] : []),
              ]}
              minWidth={560}
            />
          </>
        ) : (
          <EmptyRow icon="monitoring">It takes two daily snapshots to compare. Choose a longer period.</EmptyRow>
        )}
      </Panel>

      <Pair>
        <Panel id="apps-each" title="How many apps each account has">
          <RankTable caption="How many apps each account has" first="Apps" unit="Accounts" rows={r.appsEach.map((x) => ({ key: x.key, name: x.name, value: x.count }))} empty="There are no accounts yet." />
          {r.manyApps.length ? (
            <InATable label={`The ${count(r.manyApps.length)} ${r.manyApps.length === 1 ? "client" : "clients"} with several apps`}>
              <NumberTable caption="Clients with several apps" head={["Client", "Apps", "Plans running"]} rows={r.manyApps.slice(0, 100).map((c) => ({ key: c.id, cells: [client(c.id, c.name), count(c.apps), count(c.running)] }))} minWidth={300} />
              <Cut shown={100} all={r.manyApps.length} />
            </InATable>
          ) : null}
        </Panel>
        <Panel id="seen" title="Last sign-in" text="When each account's owner last signed in. Someone who stays signed in doesn't sign in again for weeks, so they may have been here since.">
          <RankTable caption="Last sign-in" first="When" unit="Accounts" columns={["With a plan"]} rows={r.total ? r.seen.map((s) => ({ key: s.key, name: s.name, value: s.count, cells: [count(s.running)] })) : []} empty="There are no accounts yet." />
          {r.quiet.length ? (
            <InATable label={`${count(r.quiet.length)} paying ${r.quiet.length === 1 ? "client hasn't" : "clients haven't"} signed in for 30 days`}>
              <NumberTable caption="Paying clients who haven't signed in for 30 days" head={["Client", "Last sign-in"]} rows={r.quiet.slice(0, 100).map((c) => ({ key: c.id, cells: [client(c.id, c.name), c.lastSignInAt ? formatDate(c.lastSignInAt) : "None kept"] }))} minWidth={280} />
              <Cut shown={100} all={r.quiet.length} />
            </InATable>
          ) : null}
        </Panel>
      </Pair>

      <Panel id="agencies" title="Agencies and their clients" text="The accounts agencies look after. They are in the numbers above too.">
        {r.agencies.length ? (
          <NumberTable
            caption="Agencies and their clients"
            head={["Agency", "Clients", "With a plan running", "Joined in these days"]}
            rows={r.agencies.map((a) => ({
              key: a.id,
              cells: [
                <Link key="name" href={`/admin/agencies/${a.id}`} className="text-midnight no-underline hover:underline">
                  {a.status === "active" ? a.name : `${a.name} (${a.status})`}
                </Link>,
                count(a.clients),
                count(a.running),
                count(a.joined),
              ],
            }))}
          />
        ) : (
          <EmptyRow icon="work">There are no agencies yet.</EmptyRow>
        )}
      </Panel>
      <Note>A deleted account is in none of these numbers, only in Sales: what it paid is kept, the account isn&apos;t.</Note>
    </>
  );
}
