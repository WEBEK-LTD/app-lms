import type { Metadata } from "next";
import { count, duration, percent } from "@/lib/site-analytics/period";
import { clickName } from "@/lib/site-analytics/report";
import { siteReport } from "../common";
import { Pair, Panel, RankTable, Tile, Tiles } from "../kit";
import { siteHref, SiteHead } from "../site";

export const metadata: Metadata = { title: "Pages, Analytics" };
export const dynamic = "force-dynamic";

/** 300 Every page: how often it is seen, how long and how far it is read, where visits begin and end, what is clicked on it, and addresses that don't exist. */
export default async function PagesPage({ searchParams }: PageProps<"/admin/analytics/pages">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const totals = await store.siteTotals(period, filter);
  const pages = await store.siteTopPages(period, filter, 500);
  const before = new Map((await store.siteTopPages(period.before, filter, 1000)).map((p) => [p.path, p.views]));
  const entries = await store.siteGroups(period, ["entryPath"], filter, { limit: 200 });
  const exits = await store.siteGroups(period, ["exitPath"], filter, { limit: 200 });
  const clicks = await store.siteClicks(period, filter, "path");
  const targets = (await store.siteClicks(period, filter, "target")).filter((c) => c.target);
  const names = new Map<string, { clicks: number; visitors: number }>();
  for (const c of clicks) {
    const n = names.get(c.name) ?? { clicks: 0, visitors: 0 };
    n.clicks += c.clicks;
    n.visitors = Math.max(n.visitors, c.visitors);
    names.set(c.name, n);
  }
  const missing = pages.filter((p) => p.missing);
  const real = pages.filter((p) => p.missing < p.views);
  const read = real.reduce((n, p) => n + p.seconds, 0) / Math.max(1, totals.views);
  const top = real[0];
  const href = (path: string) => siteHref("/pages", period, { ...filters, page: path });
  return (
    <>
      <SiteHead path="/pages" period={period} filters={filters} since={since} csv="pages" text="Every page of the site: how often it is seen, how long and how far it is read, and what people click on it. A page counts once in all three languages." />
      <Tiles>
        <Tile label="Pages seen" value={count(totals.views)} icon="visibility" />
        <Tile label="Different pages" value={count(real.length)} icon="article" />
        <Tile label="Time on a page" value={duration(read)} icon="timer" hint="With the page in front of them" />
        <Tile label="Addresses not found" value={count(missing.reduce((n, p) => n + p.missing, 0))} icon="link_off" hint={missing.length ? `${count(missing.length)} different ones, below` : "None"} />
      </Tiles>
      <Panel id="h-pages" title="All pages" text={top ? `The most seen is ${top.path}.` : undefined}>
        <RankTable
          caption="Pages by views"
          first="Page"
          unit="Views"
          columns={["Visitors", "Time", "Read to", "Change"]}
          total={totals.views}
          limit={150}
          empty="No page seen yet."
          rows={real.map((p) => {
            const was = before.get(p.path) ?? 0;
            const diff = was ? Math.round(((p.views - was) / was) * 100) : null;
            return {
              key: p.path,
              name: p.path,
              value: p.views,
              cells: [
                count(p.visitors),
                duration(p.seconds / p.views),
                p.scroll ? `${Math.round(p.scroll)}%` : "–",
                diff === null ? (
                  <span key="new" className="text-muted">
                    new
                  </span>
                ) : (
                  <span key="diff" className={diff > 0 ? "text-success" : diff < 0 ? "text-danger" : "text-muted"}>{`${diff > 0 ? "+" : ""}${diff}%`}</span>
                ),
              ],
              href: href(p.path),
            };
          })}
        />
      </Panel>
      <Pair>
        <Panel id="h-entries" title="Where visits begin" text="A page many people land on and leave at once deserves a look.">
          <RankTable caption="First pages" first="Page" unit="Visits" columns={["One page"]} total={totals.visits} empty="No visits here yet." rows={entries.map((e) => ({ key: e.key ?? "-", name: e.key, value: e.visits, cells: [percent(e.bounces, e.visits)], href: href(e.key!) }))} />
        </Panel>
        <Panel id="h-exits" title="Where visits end" text="The last page of each visit.">
          <RankTable caption="Last pages" first="Page" unit="Visits" total={totals.visits} empty="No visits here yet." rows={exits.map((e) => ({ key: e.key ?? "-", name: e.key, value: e.visits, href: href(e.key!) }))} />
        </Panel>
        <Panel id="h-clicks" title="What they clicked" text="The clicks that lead to us, to a store or away.">
          <RankTable caption="Clicks" first="On" unit="Clicks" total={totals.clicks} empty="No click yet." rows={[...names].sort((a, b) => b[1].clicks - a[1].clicks).map(([name, n]) => ({ key: name, name: clickName(name), value: n.clicks }))} />
        </Panel>
        <Panel id="h-targets" title="Where the links led" text="The store's app, the file, or the other website.">
          <RankTable caption="Clicks by target" first="To" unit="Clicks" columns={["Visitors"]} total={totals.clicks} empty="No click to a store, a file or another website yet." rows={targets.map((c) => ({ key: `${c.name} ${c.target}`, name: c.target, note: clickName(c.name), value: c.clicks, cells: [count(c.visitors)] }))} />
        </Panel>
      </Pair>
      <Panel id="h-click-pages" title="Clicks by page" text="Which page makes people start an account or write to us.">
        <RankTable caption="Clicks by page" first="Page" unit="Clicks" columns={["Visitors", "Of its views"]} total={totals.clicks} empty="No click yet." rows={clicks.map((c) => {
          const views = pages.find((p) => p.path === c.path)?.views ?? 0;
          return { key: `${c.name} ${c.path}`, name: c.path, note: clickName(c.name), value: c.clicks, cells: [count(c.visitors), views ? percent(c.clicks, views) : "–"], href: href(c.path!) };
        })} />
      </Panel>
      <Panel id="h-missing" title="Addresses that don't exist" text="Someone followed an old or a wrong link. If one is asked for often, tell us to send it to the right page.">
        <RankTable caption="Addresses not found" first="Address" unit="Times" columns={["Visitors"]} empty="Nobody met a missing page in this period." rows={missing.sort((a, b) => b.missing - a.missing).map((p) => ({ key: p.path, name: p.path, value: p.missing, cells: [count(p.visitors)] }))} />
      </Panel>
    </>
  );
}
