import type { Metadata } from "next";
import { EmptyRow } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { ColumnChart } from "@/components/analytics-charts";
import { appUsersReport, CRASH_RUNS_MIN, readAppUsers, type KeyRow } from "@/lib/admin/business/app-users";
import { shareText } from "@/lib/admin/business/common";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { count, percent, periodFrom, periodQuery } from "@/lib/site-analytics/period";
import { Cut, money, Note, OverTime, RankPanel } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, InATable, NumberTable, Pair, Panel, Tile, Tiles } from "../kit";

export const metadata: Metadata = { title: "App user analytics" };
export const dynamic = "force-dynamic";

/** 300 Admin › Analytics › App users: what people do in every client's app, all apps together (lib/admin/business/app-users.ts). */
export default async function AppUsersAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/app-users">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const r = appUsersReport(await readAppUsers({ store, period, now }), period, now);
  const ranked = (rows: KeyRow[], apps = true) => rows.map((x) => ({ key: x.key, name: x.name, value: x.count, cells: apps ? [count(x.apps)] : undefined }));
  const nobody = "Nobody opened an app in these days.";
  const uncounted = "Nothing was counted in these days.";
  const activeDays = "Active days";

  return (
    <>
      <AnalyticsHead
        path="/app-users"
        period={period}
        text="What people do in our clients' apps, all apps together. Demo apps are left out."
        right={<CsvLink href={`/admin/analytics/app-users/csv${periodQuery(period)}`} />}
      />
      <Note>
        An app counts phones, not people, each day on its own and in its own time zone. A phone with two of our apps counts in both. The totals of a day are added up at night, or when a client opens their own Analytics, so today can be missing. An app&apos;s older days are deleted
        after the time its plan keeps them, so a long period, or the one before it, can be short of some.
      </Note>

      <Tiles>
        <Tile label="App opens" value={count(r.now.opens)} icon="touch_app" now={r.now.opens} before={r.before.opens} period={period} hint={`In ${count(r.appsUsed)} of ${count(r.apps)} apps`} />
        <Tile label="Phones active a day" value={count(r.now.activeADay)} icon="smartphone" now={r.now.activeADay} before={r.before.activeADay} period={period} hint="On average over these days" />
        <Tile label="First opens" value={count(r.now.installs)} icon="download" now={r.now.installs} before={r.before.installs} period={period} hint="Installs that were opened. One never opened isn't known" />
        {r.now.active30 !== null ? <Tile label="Phones active in 30 days" value={count(r.now.active30)} icon="groups" now={r.now.active30} before={r.before.active30} period={period} hint="Each phone once in each app, in the 30 days up to the end" /> : null}
        <Tile label="Purchases started" value={count(r.now.purchases)} icon="shopping_cart" now={r.now.purchases} before={r.before.purchases} period={period} hint="Went to pay. Whether they paid isn't known here" />
        <Tile label="Notifications" value={count(r.now.notified)} icon="notifications" now={r.now.notified} before={r.before.notified} period={period} hint="Phones reached by the ones we send" />
        <Tile label="Notifications opened" value={count(r.now.opened)} icon="done_all" now={r.now.opened} before={r.before.opened} period={period} hint="Also the ones a client's own website sends" />
        <Tile label="Runs without a crash" value={shareText(r.now.crashFree)} icon="verified" hint={`Of ${count(r.now.runs)} runs. Before: ${shareText(r.before.crashFree)}`} />
      </Tiles>

      <Panel id="opens" title={r.slots.by === "day" ? "App opens by day" : "App opens by month"}>
        <OverTime label="App opens" unit="App opens" slots={r.slots} now={r.opens.now} before={r.opens.before} empty={nobody} />
      </Panel>
      <Pair>
        <Panel id="active" title={r.slots.by === "day" ? "Phones active each day" : "Phones active a day, by month"} text={r.slots.by === "day" ? "Each phone once a day in each app. Don't add the days up: most phones come back." : "The month's average of the phones active each day."}>
          <OverTime label="Phones active" unit={r.slots.by === "day" ? "Phones active" : "A day, on average"} slots={r.slots} now={r.active.now} before={r.active.before} empty={nobody} total={false} />
        </Panel>
        <Panel id="installs" title={r.slots.by === "day" ? "First opens by day" : "First opens by month"} text="The first time an app was opened on a phone.">
          <OverTime label="First opens" unit="First opens" slots={r.slots} now={r.installs.now} before={r.installs.before} empty="No app was opened for the first time in these days." />
        </Panel>
      </Pair>

      <Panel id="returning" title="Do they come back?" text="Of the phones that opened an app for the first time in these days, the ones that opened it again 1, 7 and 30 days later, on that very day. Only the first opens old enough are counted.">
        {r.returning.some((x) => x.installs) ? (
          <NumberTable
            caption="Phones that came back"
            head={["Later", "First opens", "Came back", "Share"]}
            rows={r.returning.map((x) => ({ key: String(x.days), cells: [x.days === 1 ? "1 day" : `${x.days} days`, x.installs ? count(x.installs) : "Too early", x.installs ? count(x.returned) : "–", shareText(x.rate)] }))}
            minWidth={320}
          />
        ) : (
          <EmptyRow icon="monitoring">It is too early to tell, or no app was opened for the first time in these days.</EmptyRow>
        )}
      </Panel>

      <RankPanel
        id="busiest"
        title="Busiest apps"
        first="App"
        unit="App opens"
        columns={["First opens", "Phones a day", "Without a crash"]}
        rows={r.busiest.map((a) => ({ key: a.id, name: a.name, note: a.client, value: a.opens, cells: [count(a.installs), String(a.activeADay), a.runs >= CRASH_RUNS_MIN ? shareText(a.crashFree) : "–"], href: `/admin/clients/${a.clientId}` }))}
        empty={nobody}
      />
      <Pair>
        <RankPanel id="kinds" title="Kinds of app" first="Kind" unit="App opens" columns={["Apps in use", "First opens"]} rows={r.byKind.map((k) => ({ key: k.key, name: k.name, value: k.opens, cells: [count(k.apps), count(k.installs)] }))} empty={nobody} />
        <RankPanel id="screens" title="Most viewed screens" first="Screen" unit="Views" rows={ranked(r.screens, false)} empty="No screen was counted in these days." />
      </Pair>

      <Panel id="actions" title="What they do" text="How many times, not how many people.">
        {r.actions.length ? (
          <NumberTable caption="What people do in the apps" head={["Action", "Times", "The period before"]} rows={r.actions.map((a) => ({ key: a.key, cells: [a.name, count(a.now), count(a.before)] }))} minWidth={360} />
        ) : (
          <EmptyRow icon="touch_app">{uncounted}</EmptyRow>
        )}
        {r.purchaseValue.length ? <Note>{`The price on the purchases started: ${r.purchaseValue.map((v) => money(v.cents, v.currency)).join(", ")}. It isn't money taken: many are never paid, and an app can leave the price out.`}</Note> : null}
      </Panel>

      <Note>The next lists count active days: a phone active on five days counts five times, so an app people open often weighs more.</Note>
      <Pair>
        <RankPanel id="platforms" title="iPhone and Android" first="Phone" unit={activeDays} columns={["Apps"]} rows={ranked(r.platforms)} empty={uncounted} />
        <RankPanel id="systems" title="System versions" first="System" unit={activeDays} columns={["Apps"]} rows={ranked(r.systems)} empty={uncounted} />
      </Pair>
      <Pair>
        <RankPanel id="countries" title="Countries" first="Country" unit={activeDays} rows={ranked(r.countries, false)} empty={uncounted} />
        <RankPanel id="languages" title="Languages" text="The language the app is used in." first="Language" unit={activeDays} rows={ranked(r.languages, false)} empty={uncounted} />
      </Pair>
      <Pair>
        <RankPanel id="versions" title="App versions" text="Each client numbers their own app, so one version here can be many apps'." first="Version" unit={activeDays} columns={["Apps"]} rows={ranked(r.versions)} empty={uncounted} />
        <RankPanel id="stores" title="Where installs came from" first="Store" unit="First opens" columns={["Apps"]} rows={ranked(r.installedFrom)} empty="No app was opened for the first time in these days." />
      </Pair>
      <Pair>
        <RankPanel id="links" title="Links that opened an app" first="How" unit="Times" columns={["Apps"]} rows={ranked(r.links)} empty="No link opened an app in these days." />
        <RankPanel id="campaigns" title="Campaigns on those links" first="Campaign" unit="Times" columns={["Apps"]} rows={ranked(r.campaigns)} empty="No link had a campaign's name on it." />
      </Pair>

      <Panel id="notifications" title={r.slots.by === "day" ? "Notifications by day" : "Notifications by month"} text="Phones reached by the notifications sent from the dashboard and the automatic ones. What a client's own website sends is known only when it is opened, so the two can't be made into one share.">
        <OverTime label="Phones reached" unit="Phones reached" slots={r.slots} now={r.notices.sent} empty="No notification reached a phone in these days." />
        <NumberTable
          caption="Notifications"
          head={["Notifications", "Phones"]}
          rows={[
            { key: "hand", cells: ["Reached: sent from the dashboard", count(r.reached.byHand)] },
            { key: "automatic", cells: ["Reached: automatic", count(r.reached.automatic)] },
            { key: "opened", cells: ["Opened one, any kind", count(r.now.opened)] },
          ]}
          minWidth={280}
        />
      </Panel>
      <RankPanel
        id="automatic"
        title="Automatic notifications"
        text="Only apps that run on our servers send these. A person gets it in the app even with notifications off on their phone."
        first="Kind"
        unit="People"
        columns={["Phones reached"]}
        rows={r.automatic.map((a) => ({ key: a.key, name: a.name, value: a.people, cells: [count(a.phones)] }))}
        empty="None was sent in these days."
      />

      <Pair>
        <Panel id="crashes" title={r.slots.by === "day" ? "Runs that crashed, by day" : "Runs that crashed, by month"} text="From one time the app is started to the next. Days are UTC's.">
          {r.now.runs ? (
            <>
              <ColumnChart label="Runs that crashed" days={r.slots.keys} names={r.slots.names} values={r.crashes.crashed} unit="Runs that crashed" />
              <InATable>
                <NumberTable
                  caption="Runs that crashed"
                  head={[r.slots.by === "day" ? "Day" : "Month", "Runs", "Crashed", "Without a crash"]}
                  rows={r.slots.keys.map((k, i) => ({ key: k, cells: [r.slots.names[i], count(r.crashes.runs[i]!), count(r.crashes.crashed[i]!), shareText(r.crashes.free[i]!)] }))}
                  minWidth={360}
                />
              </InATable>
            </>
          ) : (
            <EmptyRow icon="verified">No run was counted in these days.</EmptyRow>
          )}
          <Link href="/admin/crashes" className="w-fit text-[13.5px] font-semibold text-midnight underline">
            Open Crashes
          </Link>
        </Panel>
        <Panel id="crashing" title="Apps that crash most" text={`The lowest share of runs without a crash, of the apps with ${CRASH_RUNS_MIN} runs or more.`}>
          {r.crashing.length ? (
            <>
              <NumberTable
                caption="Apps that crash most"
                head={["App", "Runs", "Crashed", "Without a crash"]}
                rows={r.crashing.slice(0, 50).map((c) => ({
                  key: c.id,
                  cells: [
                    <Link key="app" href={`/admin/clients/${c.clientId}`} className="text-midnight no-underline hover:underline">
                      {c.name}
                    </Link>,
                    count(c.runs),
                    `${count(c.crashed)} · ${percent(c.crashed, c.runs)}`,
                    shareText(c.crashFree),
                  ],
                }))}
                minWidth={380}
              />
              <Cut shown={50} all={r.crashing.length} />
            </>
          ) : (
            <EmptyRow icon="verified">No app with enough runs crashed in these days.</EmptyRow>
          )}
        </Panel>
      </Pair>
    </>
  );
}
