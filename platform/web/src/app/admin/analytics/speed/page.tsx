import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { count } from "@/lib/site-analytics/period";
import { SPEED_LIMITS, speedOf, speedRating, speedText, type SpeedMeasure } from "@/lib/site-analytics/report";
import { DEVICE_NAMES, DEVICES, type SpeedRow } from "@/lib/site-analytics/types";
import { siteReport } from "../common";
import { NumberTable, Panel } from "../kit";
import { SiteHead } from "../site";

export const metadata: Metadata = { title: "Speed, Analytics" };
export const dynamic = "force-dynamic";

/** The latest measured pages: plenty for a percentile, and one bounded read. */
const ROWS = 20_000;
/** Under this many views a page's percentile says little. */
const ENOUGH = 5;

const MEASURES: { key: SpeedMeasure; name: string; text: string; icon: IconName }[] = [
  { key: "lcp", name: "The page shows", text: "Until its biggest part is on the screen (LCP)", icon: "visibility" },
  { key: "inp", name: "It answers a touch", text: "From a tap to something changing (INP)", icon: "touch_app" },
  { key: "cls", name: "It stays still", text: "How much things jump while it opens (CLS)", icon: "straighten" },
  { key: "ttfb", name: "The server answers", text: "Until its first byte arrives (TTFB)", icon: "bolt" },
];

const LOOK = { good: { word: "Good", tone: "bg-success-bg text-success", icon: "check_circle" }, middling: { word: "Could be better", tone: "bg-peach text-midnight", icon: "error" }, poor: { word: "Slow", tone: "bg-danger-bg text-danger", icon: "warning" } } as const;

function Rated({ measure, value }: { measure: SpeedMeasure; value: number | null }) {
  const rating = speedRating(measure, value);
  if (!rating) return <span className="text-muted">–</span>;
  return (
    <span className="inline-flex items-center justify-end gap-1.5">
      {speedText(measure, value)}
      <Icon name={LOOK[rating].icon} size={16} className={LOOK[rating].tone.split(" ")[1]} />
      <span className="sr-only">{LOOK[rating].word}</span>
    </span>
  );
}

/** 300 How fast the site is on visitors' own phones and computers, by Google's measures, page by page. */
export default async function SpeedPage({ searchParams }: PageProps<"/admin/analytics/speed">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const rows = await store.siteSpeed(period, filter, ROWS);
  const before = speedOf(await store.siteSpeed(period.before, filter, ROWS));
  const all = speedOf(rows);
  const by = (key: (r: SpeedRow) => string) => {
    const groups = new Map<string, SpeedRow[]>();
    for (const r of rows) groups.set(key(r), [...(groups.get(key(r)) ?? []), r]);
    return groups;
  };
  const devices = by((r) => r.device);
  const pages = [...by((r) => r.path)].map(([path, list]) => ({ path, ...speedOf(list) })).sort((a, b) => b.views - a.views);
  const slow = pages.filter((p) => p.views >= ENOUGH && speedRating("lcp", p.lcp) !== "good" && p.lcp !== null).sort((a, b) => b.lcp! - a.lcp!);
  const cells = (s: { views: number } & Record<SpeedMeasure, number | null>) => [count(s.views), ...MEASURES.map((m) => <Rated key={m.key} measure={m.key} value={s[m.key]} />)];
  const head = ["Views", "Shows", "Answers a touch", "Moves", "Server"];
  return (
    <>
      <SiteHead path="/speed" period={period} filters={filters} since={since} csv="speed" text="How fast the site is on visitors' own phones and networks. Each number is what three views in four are under, which is how Google judges a page." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MEASURES.map((m) => {
          const rating = speedRating(m.key, all[m.key]);
          return (
            <div key={m.key} className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-line bg-white p-5">
              <span className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-muted">{m.name}</span>
                <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-sand text-ink-3">
                  <Icon name={m.icon} size={18} />
                </span>
              </span>
              <span className="text-[30px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{speedText(m.key, all[m.key])}</span>
              {rating ? (
                <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-bold ${LOOK[rating].tone}`}>
                  <Icon name={LOOK[rating].icon} size={14} />
                  {LOOK[rating].word}
                </span>
              ) : null}
              <span className="text-[12px] text-muted">{`${m.text}. Good: up to ${speedText(m.key, SPEED_LIMITS[m.key][0])}.`}</span>
              {before[m.key] !== null ? <span className="text-[12px] text-muted">{`The period before: ${speedText(m.key, before[m.key])}`}</span> : null}
            </div>
          );
        })}
      </div>
      <Panel id="h-devices" title="By device">
        <NumberTable caption="Speed by device" minWidth={620} head={["Device", ...head]} rows={DEVICES.filter((d) => devices.has(d)).map((d) => ({ key: d, cells: [DEVICE_NAMES[d], ...cells(speedOf(devices.get(d)!))] }))} />
        {rows.length === 0 ? <p className="m-0 text-[14px] text-muted">No page has been measured in this period.</p> : null}
      </Panel>
      {slow.length ? (
        <Panel id="h-slow" title="Pages to make faster" text={`Slower to show than Google's limit, with ${ENOUGH} views or more: the slowest first.`}>
          <NumberTable caption="Slow pages" minWidth={620} head={["Page", ...head]} rows={slow.slice(0, 20).map((p) => ({ key: p.path, cells: [p.path, ...cells(p)] }))} />
        </Panel>
      ) : null}
      {pages.length ? (
        <Panel id="h-pages" title="Page by page" text="The most seen first.">
          <NumberTable caption="Speed by page" minWidth={620} head={["Page", ...head]} rows={pages.slice(0, 60).map((p) => ({ key: p.path, cells: [p.path, ...cells(p)] }))} />
        </Panel>
      ) : null}
      <p className="m-0 max-w-[820px] text-[13px] text-muted">{`From the latest ${count(rows.length)} measured pages. Safari doesn't report every measure, so iPhones can be missing from some of them.`}</p>
    </>
  );
}
