import type { Metadata } from "next";
import { ColumnChart, TrendChart } from "@/components/analytics-charts";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { count, dayLabel, duration, percent } from "@/lib/site-analytics/period";
import { byDay, byHour, hourName, WEEKDAYS, weekdayOf } from "@/lib/site-analytics/report";
import { siteReport } from "../common";
import { HourMap } from "../heatmap";
import { InATable, NumberTable, Pair, Panel } from "../kit";
import { SiteHead, TotalsTiles } from "../site";

export const metadata: Metadata = { title: "Days and hours, Analytics" };
export const dynamic = "force-dynamic";

const monthName = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

/** 300 When people come: each day, each hour, the week's hours together, and the months. */
export default async function VisitorsPage({ searchParams }: PageProps<"/admin/analytics/visitors">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const before = await store.siteTotals(period.before, filter);
  const days = await byDay(store, period, filter);
  const daysBefore = await byDay(store, period.before, filter);
  const { hours, weekdays, cells } = await byHour(store, period, filter);
  const counted = since ? days.filter((d) => d.day >= since) : days;
  const ofWeekday = WEEKDAYS.map((_, i) => counted.filter((d) => weekdayOf(d.day) === i).length);
  const busiestDay = [...days].sort((a, b) => b.visitors - a.visitors)[0];
  const busiestHour = hours.indexOf(Math.max(...hours));
  const months = new Map<string, { visitors: number; visits: number; views: number; signUps: number }>();
  for (const d of days) {
    const m = months.get(d.day.slice(0, 7)) ?? { visitors: 0, visits: 0, views: 0, signUps: 0 };
    m.visitors += d.visitors;
    m.visits += d.visits;
    m.views += d.views;
    m.signUps += d.signUps;
    months.set(d.day.slice(0, 7), m);
  }
  const was = (values: { day: string; n: number }[]) => values.map((v) => (since && v.day < since ? null : v.n));
  return (
    <>
      <SiteHead path="/visitors" period={period} filters={filters} since={since} csv="hours" text="When people come to the site: by day, by hour, and the hours of the week together." />
      <TotalsTiles now={totals} before={before} period={period} />
      {totals.visitors ? (
        <p className="m-0 rounded-2xl border border-line bg-white px-5 py-4 text-[15px]">
          {period.days > 1 && busiestDay ? (
            <>
              The busiest day was <strong>{`${WEEKDAYS[weekdayOf(busiestDay.day)]}, ${dayLabel(busiestDay.day, true)}`}</strong>{` with ${count(busiestDay.visitors)} visitors. `}
            </>
          ) : null}
          Most people come between <strong>{`${hourName(busiestHour)} and ${hourName((busiestHour + 1) % 24)}`}</strong>, Cairo time.
        </p>
      ) : null}
      {period.days > 1 ? (
        <Pair>
          <Panel id="h-days" title="Visitors by day">
            <TrendChart
              label="Visitors by day"
              today={period.today}
              days={days.map((d) => d.day)}
              series={[
                { name: "This period", color: SERIES_COLORS.current, values: days.map((d) => d.visitors) },
                { name: "The period before", color: SERIES_COLORS.previous, values: was(daysBefore.map((d) => ({ day: d.day, n: d.visitors }))) },
              ]}
            />
          </Panel>
          <Panel id="h-views" title="Pages seen by day">
            <TrendChart
              label="Pages seen by day"
              today={period.today}
              days={days.map((d) => d.day)}
              series={[
                { name: "This period", color: SERIES_COLORS.current, values: days.map((d) => d.views) },
                { name: "The period before", color: SERIES_COLORS.previous, values: was(daysBefore.map((d) => ({ day: d.day, n: d.views }))) },
              ]}
            />
          </Panel>
        </Pair>
      ) : null}
      <Panel id="h-hours" title="Visitors by hour" text="Someone who comes back later counts in both hours.">
        <ColumnChart label="Visitors by hour" days={hours.map((_, h) => String(h))} names={hours.map((_, h) => hourName(h))} values={hours} unit="visitors" />
        <InATable>
          <NumberTable caption="Visitors by hour" minWidth={300} head={["Hour", "Visitors", "Share"]} rows={hours.map((n, h) => ({ key: String(h), cells: [`${hourName(h)} to ${hourName((h + 1) % 24)}`, count(n), percent(n, hours.reduce((a, b) => a + b, 0))] }))} />
        </InATable>
      </Panel>
      {period.days > 1 ? (
        <>
          <Panel id="h-week" title="The hours of the week" text="Every week of the period together: the darker, the more people came.">
            <HourMap cells={cells} />
          </Panel>
          <Panel id="h-weekdays" title="Visitors by weekday" text="On an average day of each, so a weekday that came once more isn't taller for it.">
            <ColumnChart label="Visitors on an average day" days={WEEKDAYS} names={WEEKDAYS.map((w) => w.slice(0, 3))} values={weekdays.map((n, i) => (ofWeekday[i] ? Math.round((n / ofWeekday[i]!) * 10) / 10 : 0))} unit="visitors a day" />
            <InATable>
              <NumberTable caption="Visitors by weekday" minWidth={360} head={["Day", "Visitors", "Days counted", "A day"]} rows={WEEKDAYS.map((w, i) => ({ key: w, cells: [w, count(weekdays[i]!), String(ofWeekday[i]), ofWeekday[i] ? (weekdays[i]! / ofWeekday[i]!).toFixed(1) : "–"] }))} />
            </InATable>
          </Panel>
        </>
      ) : null}
      {months.size > 1 ? (
        <Panel id="h-months" title="By month">
          <NumberTable caption="Visitors by month" head={["Month", "Visitors", "Visits", "Pages", "Accounts"]} rows={[...months].reverse().map(([m, n]) => ({ key: m, cells: [monthName(m), count(n.visitors), count(n.visits), count(n.views), count(n.signUps)] }))} />
        </Panel>
      ) : null}
      <Panel id="h-each" title="Each day">
        <div className="max-h-[560px] overflow-y-auto">
          <NumberTable
            caption="Each day"
            minWidth={760}
            head={["Day", "Visitors", "Visits", "Pages", "Pages each", "Time each", "One page", "Accounts"]}
            rows={[...counted].reverse().map((d) => ({
              key: d.day,
              cells: [`${WEEKDAYS[weekdayOf(d.day)]!.slice(0, 3)}, ${dayLabel(d.day, true)}`, count(d.visitors), count(d.visits), count(d.views), d.visits ? (d.views / d.visits).toFixed(1) : "–", d.visits ? duration(d.seconds / d.visits) : "–", d.visits ? percent(d.bounces, d.visits) : "–", count(d.signUps)],
            }))}
          />
        </div>
      </Panel>
      <p className="m-0 max-w-[820px] text-[13px] text-muted">
        How it is counted: no cookie and no saved address. A visitor is one person on one browser on one day, so someone who comes on three days counts three times, and two people on the same network with the same phone model and version can count as one. A visit ends after half an hour without a page.
      </p>
    </>
  );
}
