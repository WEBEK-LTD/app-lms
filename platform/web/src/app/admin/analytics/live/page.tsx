import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { count, dayLabel } from "@/lib/site-analytics/period";
import { nameOf } from "@/lib/site-analytics/report";
import { LIVE_MS, type SiteVisit, type VisitKey } from "@/lib/site-analytics/types";
import { siteReport } from "../common";
import { Visits } from "../journey";
import { Pair, Panel, RankTable, Tile, Tiles } from "../kit";
import { LiveRefresh } from "../refresh";
import { siteHref, SiteHead } from "../site";

export const metadata: Metadata = { title: "Live, Analytics" };
export const dynamic = "force-dynamic";

const A_PAGE = 50;

/** 300 Who is on the site now, and every visit of the period one by one, the latest first. */
export default async function LivePage({ searchParams }: PageProps<"/admin/analytics/live">) {
  const { store, now, params, period, filters, filter, since } = await siteReport(searchParams);
  const at = Math.max(1, Math.min(400, Number(typeof params.at === "string" ? params.at : 1) || 1));
  const live = await store.listSiteVisits({ since: new Date(now.getTime() - LIVE_MS), filter, limit: 200 });
  const halfHour = await store.listSiteVisits({ since: new Date(now.getTime() - 30 * 60_000), filter, limit: 1000 });
  const latest = await store.listSiteVisits({ days: period, filter, limit: A_PAGE + 1, offset: (at - 1) * A_PAGE });
  const shown = latest.slice(0, A_PAGE);
  const hits = await store.listSiteHits([...new Set([...live.slice(0, A_PAGE), ...shown].map((v) => v.id))]);
  const people = (visits: SiteVisit[]) => new Set(visits.map((v) => v.visitor)).size;
  const top = (key: VisitKey) => {
    const seen = new Map<string | null, Set<string>>();
    for (const v of live) {
      const value = v[key] as string | null;
      seen.set(value, (seen.get(value) ?? new Set()).add(v.visitor));
    }
    return [...seen].map(([value, who]) => ({ key: value ?? "-", name: nameOf(key, value), value: who.size })).sort((a, b) => b.value - a.value);
  };
  const turn = (page: number) => {
    const href = siteHref("/live", period, filters);
    return page === 1 ? href : `${href}${href.includes("?") ? "&" : "?"}at=${page}`;
  };
  const button = "inline-flex h-10 items-center rounded-xl border border-line bg-white px-4 text-[13.5px] font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight";
  return (
    <>
      <SiteHead path="/live" period={period} filters={filters} since={since} csv="visits" text="Who is on the site now, then every visit one by one with its pages and clicks." />
      <Tiles>
        <Tile label="On the site now" value={count(people(live))} icon="visibility" hint="A page opened or read in the last 5 minutes" />
        <Tile label="In the last half hour" value={count(people(halfHour))} icon="schedule" />
        <Tile label="Pages open now" value={count(new Set(live.map((v) => v.exitPath)).size)} icon="article" />
        <Tile label="Countries now" value={count(new Set(live.map((v) => v.country).filter(Boolean)).size)} icon="public" />
      </Tiles>
      <Panel id="h-now" title="On the site now" right={<LiveRefresh />}>
        <Visits visits={live.slice(0, A_PAGE)} hits={hits} path="/live" period={period} filters={filters} now={now} empty="Nobody is on the site at this moment." />
      </Panel>
      {live.length ? (
        <Pair>
          <Panel id="h-now-pages" title="Pages open now">
            <RankTable caption="Pages open now" first="Page" unit="People" rows={top("exitPath")} empty="None." />
          </Panel>
          <Panel id="h-now-places" title="Where they are">
            <RankTable caption="Countries now" first="Country" unit="People" rows={top("country")} empty="None." />
          </Panel>
        </Pair>
      ) : null}
      <Panel id="h-latest" title="Every visit" text={`${period.days === 1 ? dayLabel(period.from, true) : period.label}, the latest first. Open one to see its pages in order.`}>
        <Visits visits={shown} hits={hits} path="/live" period={period} filters={filters} empty="No visit in this period." />
        {at > 1 || latest.length > A_PAGE ? (
          <nav aria-label="More visits" className="flex items-center gap-2">
            {at > 1 ? (
              <Link href={turn(at - 1)} className={button}>
                Newer
              </Link>
            ) : null}
            {latest.length > A_PAGE ? (
              <Link href={turn(at + 1)} className={button}>
                Older
              </Link>
            ) : null}
          </nav>
        ) : null}
      </Panel>
    </>
  );
}
