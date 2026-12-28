import type { Metadata } from "next";
import { BarChart, EmptyRow } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { appsReport, readApps, type AppsRow, type OutcomeRow } from "@/lib/admin/business/apps";
import { shareText } from "@/lib/admin/business/common";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { PUBLISHING_STATUS_LABEL, PUBLISHING_STATUSES } from "@/lib/publishing/steps";
import { count, percent, periodFrom, periodQuery } from "@/lib/site-analytics/period";
import { Note, OverTime, RankPanel, Rhythm, WorkedFailed } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, InATable, NumberTable, Pair, Panel, Tile, Tiles } from "../kit";

export const metadata: Metadata = { title: "App analytics" };
export const dynamic = "force-dynamic";

const minutes = (value: number | null) => (value === null ? "–" : value === 1 ? "1 minute" : `${count(value)} minutes`);

/** 300 Admin › Analytics › Apps: the apps clients have, their builds, and where they stand in the stores (lib/admin/business/apps.ts). */
export default async function AppsAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/apps">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const r = appsReport(await readApps({ store, period, now }), period, now);
  const b = r.builds;
  const running = r.states.find((s) => s.key === "active")!.count;
  const groups = (rows: AppsRow[]) => rows.map((x) => ({ key: x.key, name: x.name, value: x.apps, cells: [count(x.added), count(x.running)] }));
  const columns = ["New", "Plan running"];
  const noApps = "There are no apps yet.";
  const noBuilds = "Nothing was built in these days.";
  const outcomes = (caption: string, first: string, rows: OutcomeRow[]) => (
    <NumberTable caption={caption} head={[first, "Worked", "Failed", "Worked, share"]} rows={rows.map((x) => ({ key: x.key, cells: [x.name, count(x.done), count(x.failed), shareText(x.rate)] }))} minWidth={380} />
  );

  return (
    <>
      <AnalyticsHead
        path="/apps"
        period={period}
        text="The apps clients have made, how their builds go, and where they stand in the stores. Demo apps are left out."
        right={<CsvLink href={`/admin/analytics/apps/csv${periodQuery(period)}`} />}
      />

      <Tiles>
        <Tile label="New apps" value={count(r.added)} icon="add_circle" now={r.added} before={r.addedBefore} period={period} />
        <Tile label="Apps now" value={count(r.total)} icon="apps" hint={`${count(running)} with a plan running`} />
        <Tile label="Builds" value={count(b.total)} icon="construction" now={b.total} before={r.buildsBefore.total} period={period} hint={`Of ${count(b.apps)} ${b.apps === 1 ? "app" : "apps"}`} />
        <Tile label="Builds that worked" value={shareText(b.rate)} icon="check_circle" hint={`${count(b.worked)} worked, ${count(b.failed)} failed. Before: ${shareText(r.buildsBefore.rate)}`} />
        <Tile label="Time to build" value={minutes(b.minutes)} icon="timer" hint={`The middle one of those that worked. Before: ${minutes(r.buildsBefore.minutes)}`} />
        <Tile label="Wait for a machine" value={minutes(b.waited)} icon="hourglass_top" hint={`The middle one. Before: ${minutes(r.buildsBefore.waited)}`} />
        <Tile label="Live in a store" value={count(r.live.now)} icon="storefront" hint="Apps our team publishes, now" />
        <Tile label="Went live" value={count(r.live.since)} icon="rocket_launch" now={r.live.since} before={r.live.before} period={period} hint="Apps in a store for the first time" />
      </Tiles>

      <Panel id="by-day" title={r.slots.by === "day" ? "New apps by day" : "New apps by month"} text="By the day each app was made. A deleted app isn't counted.">
        <OverTime label="New apps" unit="New apps" slots={r.slots} now={r.bySlot} before={r.bySlotBefore} empty="No app was made in these days or the ones before." />
      </Panel>

      <Pair>
        <RankPanel id="kinds" title="Kinds" first="Kind" unit="Apps" columns={columns} rows={groups(r.byKind)} empty={noApps} />
        <RankPanel id="websites" title="What they run on" text="The website or platform the app reads from, or the content written in the dashboard." first="Website" unit="Apps" columns={columns} rows={groups(r.byWebsite)} empty={noApps} />
      </Pair>
      <Pair>
        <RankPanel id="editors" title="Where they are made" first="Editor" unit="Apps" columns={columns} rows={groups(r.bySection)} empty={noApps} />
        <RankPanel id="plans" title="Where their plan stands" first="State" unit="Apps" rows={r.total ? r.states.map((s) => ({ key: s.key, name: s.name, value: s.count })) : []} empty={noApps} />
      </Pair>
      <RankPanel id="templates" title="Templates" text="The template an app started from. An app without one counts under the look it uses." first="Template" unit="Apps" columns={columns} rows={groups(r.byTemplate)} empty={noApps} />

      <Panel id="builds" title={r.slots.by === "day" ? "Builds by day" : "Builds by month"} text="By the day each was asked for." right={b.total ? <WorkedFailed /> : undefined}>
        {b.total ? (
          <>
            <BarChart
              label="Builds that worked and failed"
              bars={r.slots.keys.map((k, i) => ({
                key: k,
                label: r.slots.names[i]!,
                title: `${r.slots.names[i]}: ${count(r.worked[i]!)} worked, ${count(r.failed[i]!)} failed`,
                parts: [
                  { value: r.worked[i]!, tone: "main" },
                  { value: r.failed[i]!, tone: "danger" },
                ],
              }))}
            />
            {b.open ? <Note>{`${count(b.open)} more ${b.open === 1 ? "isn't" : "aren't"} finished: waiting for a machine, or being built.`}</Note> : null}
            <InATable>
              <NumberTable
                caption="Builds that worked and failed"
                head={[r.slots.by === "day" ? "Day" : "Month", "Worked", "Failed"]}
                rows={r.slots.keys.map((k, i) => ({ key: k, cells: [r.slots.names[i], count(r.worked[i]!), count(r.failed[i]!)] }))}
                foot={["Total", count(b.worked), count(b.failed)]}
                minWidth={280}
              />
            </InATable>
          </>
        ) : (
          <EmptyRow icon="construction">{noBuilds}</EmptyRow>
        )}
      </Panel>
      <Rhythm id="when" what="builds are asked for" unit="Builds" hours={r.hours} weekdays={r.weekdays} empty={noBuilds} />

      <Pair>
        <Panel id="stages" title="Each stage" text="A build makes the Android and iPhone apps, then sends them to the stores it is set to. A stage counts when it ended.">
          {r.stages.length ? outcomes("Each stage of the builds", "Stage", r.stages) : <EmptyRow icon="construction">{noBuilds}</EmptyRow>}
        </Panel>
        <RankPanel id="stopped" title="Where failed builds stopped" text="The first stage that failed." first="Stage" unit="Builds" rows={r.failedAt.map((x) => ({ key: x.key, name: x.name, value: x.count }))} empty="No build failed in these days." />
      </Pair>
      <Pair>
        <RankPanel id="causes" title="Why they failed" text="What the build's own check found." first="Cause" unit="Builds" rows={r.causes.map((x) => ({ key: x.key, name: x.name, value: x.count }))} empty="No build failed in these days." />
        <RankPanel
          id="failing"
          title="Apps whose builds failed most"
          first="App"
          unit="Failed"
          columns={["Builds"]}
          rows={r.failing.map((x) => ({ key: x.id, name: x.name, value: x.failed, cells: [count(x.builds)], href: `/admin/clients/${x.clientId}` }))}
          empty="No build failed in these days."
        />
      </Pair>
      <Pair>
        <Panel id="started" title="What started them" text="Whether the client, our team or a saved change asked for a build isn't kept, so those are one line.">
          {r.startedBy.length ? outcomes("What started the builds", "Started by", r.startedBy) : <EmptyRow icon="construction">{noBuilds}</EmptyRow>}
        </Panel>
        <Panel id="variants" title="Which app was built" text="Some apps have a second one, for their couriers, vendors or staff.">
          {r.variants.length ? outcomes("Which app was built", "App", r.variants) : <EmptyRow icon="construction">{noBuilds}</EmptyRow>}
        </Panel>
      </Pair>

      <Panel id="stores" title="In the stores, now" text="Only the apps our team publishes: where each stands in each store. A client who publishes on their own doesn't tell us when their app is accepted.">
        {r.stores.length ? (
          <NumberTable
            caption="Apps our team publishes, by store"
            head={["Store", ...PUBLISHING_STATUSES.map((s) => PUBLISHING_STATUS_LABEL[s])]}
            rows={r.stores.map((s) => ({ key: s.key, cells: [s.name, ...PUBLISHING_STATUSES.map((k) => count(s.counts[k]))] }))}
            minWidth={720}
          />
        ) : (
          <EmptyRow icon="storefront">Our team isn&apos;t publishing any app yet.</EmptyRow>
        )}
        <Link href="/admin/publishing" className="w-fit text-[13.5px] font-semibold text-midnight underline">
          Open Publishing
        </Link>
      </Panel>
      <Panel id="publishers" title="Who publishes" text="Sent: a build of these days put the app in a store's console, for review or for testing.">
        {r.total ? (
          <NumberTable caption="Who publishes the apps" head={["Who", "Apps", "Share", "Sent in these days"]} rows={r.publishers.map((p) => ({ key: p.key, cells: [p.name, count(p.apps), percent(p.apps, r.total), count(p.sent)] }))} minWidth={420} />
        ) : (
          <EmptyRow icon="apps">{noApps}</EmptyRow>
        )}
      </Panel>
    </>
  );
}
