import type { ReactNode } from "react";
import { EmptyRow, Legend } from "@/app/admin/kit";
import { ColumnChart, TrendChart } from "@/components/analytics-charts";
import { businessCsv, HOURS, todayThere, WEEKDAYS, WEEKDAY_SHORT, type CsvTable, type Slots } from "@/lib/admin/business/common";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { formatCents } from "@/lib/catalog/money";
import type { CatalogCurrency } from "@/lib/data/types";
import { count, percent, type Period } from "@/lib/site-analytics/period";
import { InATable, NumberTable, Pair, Panel, RankTable, type RankRow } from "./kit";

/** 300 What the business pages of Admin › Analytics (sales, clients, apps, app users, market, emails) share on top of the kit. */

export const money = (cents: number, currency: string) => formatCents(cents, currency as CatalogCurrency);

/** The names of the two lines: "12 Dec to 10 Jan"-long legends don't fit a phone. */
export const LINES = { now: "This period", before: "The period before" } as const;

const sum = (values: readonly number[]) => values.reduce((n, v) => n + v, 0);

/**
 * How many of something over the period: a line a day beside the period
 * before, or a column a month when the period is long; its numbers in a table.
 */
export function OverTime({ label, unit, slots, now, before, empty, total = true }: { label: string; unit: string; slots: Slots; now: number[]; /** By day only. */ before?: number[] | null; empty: ReactNode; /** False for numbers a sum says nothing of (people active each day, accounts there were). */ total?: boolean }) {
  if (sum(now) === 0 && sum(before ?? []) === 0) return <EmptyRow icon="monitoring">{empty}</EmptyRow>;
  return (
    <>
      {slots.by === "month" || slots.keys.length === 1 ? (
        <ColumnChart label={label} days={slots.keys} names={slots.names} values={now} unit={unit} />
      ) : (
        <TrendChart label={label} today={todayThere()} days={slots.keys} series={[{ name: LINES.now, color: SERIES_COLORS.current, values: now }, ...(before ? [{ name: LINES.before, color: SERIES_COLORS.previous, values: before }] : [])]} />
      )}
      <InATable>
        <NumberTable
          caption={label}
          head={[slots.by === "day" ? "Day" : "Month", unit, ...(before && slots.by === "day" ? ["The same day before"] : [])]}
          rows={slots.keys.map((k, i) => ({ key: k, cells: [slots.names[i], count(now[i] ?? 0), ...(before && slots.by === "day" ? [count(before[i] ?? 0)] : [])] }))}
          foot={!total ? undefined : ["Total", count(sum(now)), ...(before && slots.by === "day" ? [count(sum(before))] : [])]}
          minWidth={320}
        />
      </InATable>
    </>
  );
}

/** At what hour of the day and on which weekday something happens, side by side. */
export function Rhythm({ id, what, unit, text, hours, weekdays, empty }: { id: string; /** "clients pay". */ what: string; unit: string; text?: ReactNode; hours: number[]; weekdays: number[]; empty: ReactNode }) {
  const all = sum(hours);
  const part = (title: string, first: string, keys: readonly string[], names: readonly string[], values: number[], key: string) => (
    <Panel id={`${id}-${key}`} title={title} text={key === "hours" ? (text ?? "Cairo time.") : undefined}>
      {all === 0 ? (
        <EmptyRow icon="schedule">{empty}</EmptyRow>
      ) : (
        <>
          <ColumnChart label={title} days={[...keys]} names={[...names]} values={values} unit={unit} />
          <InATable>
            <NumberTable caption={title} head={[first, unit, "Share"]} rows={keys.map((k, i) => ({ key: k, cells: [k, count(values[i]!), percent(values[i]!, all)] }))} minWidth={280} />
          </InATable>
        </>
      )}
    </Panel>
  );
  return (
    <Pair>
      {part(`The hour ${what}`, "Hour", HOURS, HOURS, hours, "hours")}
      {part(`The weekday ${what}`, "Weekday", WEEKDAYS, WEEKDAY_SHORT, weekdays, "weekdays")}
    </Pair>
  );
}

/** A ranked list in a card of its own. */
export function RankPanel({ id, title, text, first, unit, columns, rows, total, format, empty, right }: { id: string; title: string; text?: ReactNode; first: string; unit: string; columns?: string[]; rows: RankRow[]; total?: number; format?: (n: number) => string; empty: ReactNode; right?: ReactNode }) {
  return (
    <Panel id={id} title={title} text={text} right={right}>
      <RankTable caption={title} first={first} unit={unit} columns={columns} rows={rows} total={total} format={format} empty={empty} />
    </Panel>
  );
}

/** A line that says how a number is counted, under what it explains. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="m-0 max-w-[820px] text-[12.5px] text-muted">{children}</p>;
}

/** Under a table that shows only the first of its rows; nothing when it shows them all. */
export function Cut({ shown, all }: { shown: number; all: number }) {
  return all > shown ? <p className="m-0 text-[12px] text-muted">{`The first ${count(shown)} of ${count(all)}. The CSV has them all.`}</p> : null;
}

/** The colours of a chart of builds that worked and failed: dark and red, not green and red, which many people can't tell apart. */
export const WorkedFailed = () => (
  <Legend
    items={[
      { label: "Worked", tone: "main" },
      { label: "Failed", tone: "danger" },
    ]}
  />
);

/** The answer of a page's CSV route. */
export function csvAnswer(name: string, title: string, period: Period, tables: CsvTable[]): Response {
  return new Response(businessCsv(title, period, tables), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="yallapp-analytics-${name}-${period.from}-to-${period.to}.csv"`,
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
