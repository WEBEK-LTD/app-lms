import type { ReactNode } from "react";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import { TabLinks } from "@/app/admin/kit";
import { change, count, dayLabel, duration, percent, periodQuery, type Period } from "@/lib/site-analytics/period";
import { filterName, nameOf, type Compared, type FilterParam, type FilterValues } from "@/lib/site-analytics/report";
import { AREA_NAMES, SITE_AREAS, type VisitGroup, type VisitKey, type VisitTotals } from "@/lib/site-analytics/types";
import { AnalyticsHead } from "./head";
import { CsvLink, RankTable, Tile, Tiles, type RankRow } from "./kit";

/** 300 What the website's pages of Admin › Analytics share: the filters on top, the headline numbers and the ranked tables. */

const FILTER_LABEL: Record<FilterParam, string> = {
  area: "Site",
  country: "Country",
  city: "City",
  channel: "Came through",
  source: "Source",
  campaign: "Campaign",
  device: "Device",
  os: "System",
  browser: "Browser",
  lang: "Language",
  page: "Saw the page",
};

/** The page's own address with the period and these filters. */
export function siteHref(path: string, period: Period, filters: FilterValues): string {
  return `/admin/analytics${path}${periodQuery(period, filters)}`;
}

export function SiteHead({ path, period, filters, text, csv, since }: { path: string; period: Period; filters: FilterValues; text?: ReactNode; /** What the page's CSV has (`kind` of ./csv). */ csv?: string; since: string | null }) {
  const chosen = (Object.entries(filters) as [FilterParam, string][]).filter(([name]) => name !== "area");
  const without = (name: FilterParam) => {
    const rest = { ...filters };
    delete rest[name];
    return rest;
  };
  return (
    <>
      <AnalyticsHead path={path} period={period} filters={filters} text={text} right={csv ? <CsvLink href={`/admin/analytics/csv${periodQuery(period, { kind: csv, ...filters })}`} /> : undefined} />
      <div className="flex flex-wrap items-center gap-2">
        <TabLinks label="Which site" items={SITE_AREAS.map((area) => ({ href: siteHref(path, period, area === "website" ? without("area") : { ...filters, area }), label: AREA_NAMES[area], current: (filters.area ?? "website") === area }))} />
        {chosen.map(([name, value]) => (
          <Link key={name} href={siteHref(path, period, without(name))} className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-midnight bg-white pr-2 pl-3.5 text-[13px] font-semibold text-midnight no-underline hover:bg-sand">
            <span className="truncate">{`${FILTER_LABEL[name]}: ${filterName(name, value)}`}</span>
            <Icon name="close" size={16} />
            <span className="sr-only">Remove this filter</span>
          </Link>
        ))}
        {chosen.length > 1 ? (
          <Link href={siteHref(path, period, filters.area ? { area: filters.area } : {})} className="text-[13px] font-semibold text-ink-3 hover:text-midnight">
            Clear all
          </Link>
        ) : null}
      </div>
      {since ? (
        <p className="m-0 flex items-start gap-2 rounded-xl border border-line bg-white px-4 py-3 text-[13.5px] text-ink-3">
          <Icon name="info" size={18} className="mt-0.5 flex-none text-muted" />
          {`Visits are counted since ${dayLabel(since, true)}. The days before it aren't zero: nobody counted them.`}
        </p>
      ) : null}
    </>
  );
}

const each = (a: number, b: number) => (b ? a / b : 0);
const oneDecimal = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-US");

export function TotalsTiles({ now, before, period }: { now: VisitTotals; before: VisitTotals; period: Period }) {
  const was = (n: number) => (before.visits ? n : null);
  return (
    <Tiles>
      <Tile label="Visitors" value={count(now.visitors)} icon="group" now={now.visitors} before={was(before.visitors)} period={period} hint={period.days > 1 ? "Each person once a day" : undefined} />
      <Tile label="Visits" value={count(now.visits)} icon="login" now={now.visits} before={was(before.visits)} period={period} />
      <Tile label="Pages seen" value={count(now.views)} icon="visibility" now={now.views} before={was(before.views)} period={period} />
      <Tile label="Accounts made" value={count(now.signUps)} icon="person_add" now={now.signUps} before={was(before.signUps)} period={period} hint={`${percent(now.signUps, now.visitors)} of the visitors`} />
      <Tile label="Pages in a visit" value={oneDecimal(each(now.views, now.visits))} icon="article" now={each(now.views, now.visits)} before={was(each(before.views, before.visits))} period={period} />
      <Tile label="Time in a visit" value={duration(each(now.seconds, now.visits))} icon="timer" now={each(now.seconds, now.visits)} before={was(each(before.seconds, before.visits))} period={period} hint="With the page in front of them" />
      <Tile label="Left after one page" value={percent(now.bounces, now.visits)} icon="logout" now={each(now.bounces, now.visits)} before={was(each(before.bounces, before.visits))} period={period} goodWhenUp={false} hint="And clicked nothing we count" />
      <Tile label="Clicks that matter" value={count(now.clicks)} icon="touch_app" now={now.clicks} before={was(before.clicks)} period={period} hint="Sign up, WhatsApp, stores…" />
    </Tiles>
  );
}

function against(now: number, before: number): ReactNode {
  const diff = change(now, before);
  if (diff === null) return <span className="text-muted">{now ? "new" : "–"}</span>;
  return <span className={diff > 0 ? "text-success" : diff < 0 ? "text-danger" : "text-muted"}>{`${diff > 0 ? "+" : ""}${diff}%`}</span>;
}

const PARAM_OF: Partial<Record<VisitKey, FilterParam>> = { country: "country", city: "city", channel: "channel", source: "source", campaign: "campaign", device: "device", os: "os", browser: "browser", language: "lang", entryPath: "page" };

export const FULL_COLUMNS = ["Visits", "Pages each", "Time each", "One page", "Accounts", "Change"];

export function groupCells(g: VisitGroup & { before?: number }): ReactNode[] {
  return [
    count(g.visits),
    oneDecimal(each(g.views, g.visits)),
    duration(each(g.seconds, g.visits)),
    percent(g.bounces, g.visits),
    g.signUps ? `${count(g.signUps)} (${percent(g.signUps, g.visitors)})` : "0",
    ...(g.before === undefined ? [] : [against(g.visitors, g.before)]),
  ];
}

/** Visitors by one of their values, each a link that narrows the page to it. `brief`: names and numbers only, for the overview. */
export function GroupTable({ by, rows, path, period, filters, caption, first, total, brief = false, empty = "No visits here yet.", limit, note }: { by: VisitKey; rows: Compared[]; path: string; period: Period; filters: FilterValues; caption: string; first: string; total: number; brief?: boolean; empty?: ReactNode; limit?: number; note?: (g: Compared) => ReactNode }) {
  const param = PARAM_OF[by];
  return (
    <RankTable
      caption={caption}
      first={first}
      unit="Visitors"
      columns={brief ? ["Change"] : FULL_COLUMNS}
      total={total}
      limit={limit}
      empty={empty}
      rows={rows.map(
        (g): RankRow => ({
          key: g.key ?? "-",
          name: nameOf(by, g.key),
          note: note?.(g),
          value: g.visitors,
          cells: brief ? [against(g.visitors, g.before)] : groupCells(g),
          href: param ? siteHref(path, period, { ...filters, [param]: g.key ?? "-" }) : undefined,
        }),
      )}
    />
  );
}
