import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { ColumnChart, TrendChart } from "@/components/analytics-charts";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { count, dayLabel, duration, percent } from "@/lib/site-analytics/period";
import { breakdown, byDay, byHour, clickName, hourName } from "@/lib/site-analytics/report";
import { LIVE_MS } from "@/lib/site-analytics/types";
import { siteReport } from "./common";
import { InATable, NumberTable, Pair, Panel, RankTable } from "./kit";
import { GroupTable, siteHref, SiteHead, TotalsTiles } from "./site";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

/** 300 Admin › Analytics: the website at a glance. Each part has its page with everything about it. */
export default async function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  const { store, now, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const before = await store.siteTotals(period.before, filter);
  const days = await byDay(store, period, filter);
  const daysBefore = await byDay(store, period.before, filter);
  const hours = period.days === 1 ? (await byHour(store, period, filter)).hours : null;
  const live = await store.listSiteVisits({ since: new Date(now.getTime() - LIVE_MS), filter, limit: 500 });
  const countries = await breakdown(store, period, "country", filter, 8);
  const sources = await breakdown(store, period, "source", filter, 8);
  const devices = await breakdown(store, period, "device", filter, 3);
  const pages = await store.siteTopPages(period, filter, 8);
  const clicks = await store.siteClicks(period, filter, "target");
  const byName = new Map<string, number>();
  for (const c of clicks) byName.set(c.name, (byName.get(c.name) ?? 0) + c.clicks);
  const more = (path: string, label: string) => (
    <Link href={siteHref(path, period, filters)} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-3 no-underline hover:text-midnight">
      {label}
      <Icon name="arrow_forward" size={16} />
    </Link>
  );
  return (
    <>
      <SiteHead path="" period={period} filters={filters} since={since} csv="days" text="Who visits, when, from where and what they do, then what the business makes of it. Our own team and the programs that read the site by themselves aren't counted." />
      <Link href={siteHref("/live", period, filters)} className="flex w-fit items-center gap-3 rounded-2xl border border-line bg-white px-5 py-3.5 text-midnight no-underline hover:border-line-strong hover:text-midnight">
        <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${live.length ? "bg-success" : "bg-line-strong"}`} />
        <strong className="text-[20px] tabular-nums">{count(new Set(live.map((v) => v.visitor)).size)}</strong>
        <span className="text-[14px] text-ink-3">on the site now</span>
        <Icon name="arrow_forward" size={18} className="text-muted" />
      </Link>
      <TotalsTiles now={totals} before={before} period={period} />
      <Panel id="h-visitors" title={hours ? "Visitors by hour" : "Visitors by day"} text={hours ? dayLabel(period.from, true) : "This period, and the one before it on the same line of days."} right={more("/visitors", "Days and hours")}>
        {hours ? (
          <ColumnChart label="Visitors by hour" days={hours.map((_, h) => String(h))} names={hours.map((_, h) => hourName(h))} values={hours} unit="visitors" />
        ) : (
          <TrendChart
            label="Visitors by day"
            today={period.today}
            days={days.map((d) => d.day)}
            series={[
              { name: "This period", color: SERIES_COLORS.current, values: days.map((d) => d.visitors) },
              { name: "The period before", color: SERIES_COLORS.previous, values: daysBefore.map((d) => (since && d.day < since ? null : d.visitors)) },
            ]}
          />
        )}
        <InATable>
          <NumberTable caption="Visitors by day" head={["Day", "Visitors", "Visits", "Pages", "Accounts"]} rows={[...days].reverse().map((d) => ({ key: d.day, cells: [dayLabel(d.day, true), count(d.visitors), count(d.visits), count(d.views), count(d.signUps)] }))} />
        </InATable>
      </Panel>
      <Pair>
        <Panel id="h-countries" title="Countries" right={more("/places", "All countries and cities")}>
          <GroupTable by="country" rows={countries} path="" period={period} filters={filters} caption="Visitors by country" first="Country" total={totals.visitors} brief />
        </Panel>
        <Panel id="h-sources" title="Where they came from" right={more("/sources", "Sources and campaigns")}>
          <GroupTable by="source" rows={sources} path="" period={period} filters={filters} caption="Visitors by source" first="Source" total={totals.visitors} brief />
        </Panel>
        <Panel id="h-pages" title="Pages" right={more("/pages", "All pages")}>
          <RankTable
            caption="Pages by views"
            first="Page"
            unit="Views"
            columns={["Visitors", "Time"]}
            total={totals.views}
            empty="No page seen yet."
            rows={pages.map((p) => ({ key: p.path, name: p.path, value: p.views, cells: [count(p.visitors), duration(p.seconds / p.views)], href: siteHref("", period, { ...filters, page: p.path }) }))}
          />
        </Panel>
        <div className="flex min-w-0 flex-col gap-4">
          <Panel id="h-devices" title="Devices" right={more("/devices", "Devices and browsers")}>
            <GroupTable by="device" rows={devices} path="" period={period} filters={filters} caption="Visitors by device" first="Device" total={totals.visitors} brief />
          </Panel>
          <Panel id="h-clicks" title="What they clicked" text="Only the clicks that lead to us, to a store or away." right={more("/pages", "Where they clicked")}>
            <RankTable caption="Clicks" first="On" unit="Clicks" total={totals.visits} empty="No click yet." rows={[...byName].sort((a, b) => b[1] - a[1]).map(([name, clicked]) => ({ key: name, name: clickName(name), value: clicked }))} />
            {byName.size ? <p className="m-0 text-[12px] text-muted">{`The share is of the ${count(totals.visits)} visits.`}</p> : null}
          </Panel>
        </div>
      </Pair>
      {totals.visitors ? <p className="m-0 text-[13px] text-muted">{`${percent(totals.signUps, totals.visitors)} of the visitors made an account.`}</p> : null}
    </>
  );
}
