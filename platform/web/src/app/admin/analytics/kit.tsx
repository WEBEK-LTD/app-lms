import type { ReactNode } from "react";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Delta, EmptyRow } from "@/app/admin/kit";
import { change, count, percent, type Period } from "@/lib/site-analytics/period";

/** 300 The parts every page of Admin › Analytics is made of. */

/** A white card with its heading, a line about it, and something on its right (a link, a legend). */
export function Panel({ id, title, text, right, children, className = "" }: { id: string; title: string; text?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={`flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={id} className="m-0 text-[17px] font-bold">
            {title}
          </h2>
          {text ? <p className="m-0 max-w-[720px] text-[13px] text-muted">{text}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

/** Headline numbers, two a row on a phone. */
export function Tiles({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>;
}

/** Two cards beside each other on a computer. */
export function Pair({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">{children}</div>;
}

/** A headline number with its change from the period before. `before` null: nothing to compare. */
export function Tile({ label, value, icon, now, before, period, goodWhenUp = true, hint }: { label: string; value: ReactNode; icon: IconName; now?: number; before?: number | null; period?: Period; goodWhenUp?: boolean; hint?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-line bg-white p-4 sm:p-5">
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-sand text-ink-3">
          <Icon name={icon} size={18} />
        </span>
      </span>
      <span className="text-[26px] leading-none font-extrabold tracking-[-0.02em] break-words tabular-nums sm:text-[30px]">{value}</span>
      {now !== undefined && before !== undefined && before !== null && period ? <Delta value={change(now, before)} goodWhenUp={goodWhenUp} against={period.against} /> : null}
      {hint ? <span className="text-[12px] text-muted">{hint}</span> : null}
    </div>
  );
}

export interface RankRow {
  key: string;
  name: ReactNode;
  /** Under the name, smaller. */
  note?: ReactNode;
  /** What the bar, the order and the share go by. */
  value: number;
  /** The other columns' cells, in `columns`' order. */
  cells?: ReactNode[];
  /** Where a click on the name goes (usually the same page, filtered by it). */
  href?: string;
}

/**
 * A ranked list as a table: each row's bar behind its name, its number and its
 * share of the whole (where there is room: not on a phone), then the other columns. The numbers are always written,
 * so the bar is only a help.
 */
export function RankTable({ caption, first, unit, columns = [], rows, total, format = count, empty, limit = 50 }: { caption: string; first: string; unit: string; columns?: string[]; rows: RankRow[]; /** The whole the shares are of; the rows' sum when missing. */ total?: number; format?: (n: number) => string; empty: ReactNode; limit?: number }) {
  const shown = rows.slice(0, limit);
  const sum = total ?? rows.reduce((n, r) => n + r.value, 0);
  const most = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <EmptyRow icon="search">{empty}</EmptyRow>;
  return (
    <div className="flex flex-col gap-2">
      <div className="relative -mx-2 overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]" style={{ minWidth: columns.length > 2 ? 200 + 110 * (columns.length + 2) : undefined }}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="text-[12px] text-muted">
              <th scope="col" className="px-2 pb-2 text-left font-semibold">
                {first}
              </th>
              <th scope="col" className="px-2 pb-2 text-right font-semibold">
                {unit}
              </th>
              <th scope="col" className="px-2 pb-2 text-right font-semibold max-sm:hidden">
                Share
              </th>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-2 pb-2 text-right font-semibold whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.key} className="border-t border-line-soft hover:bg-ivory">
                <th scope="row" className="relative max-w-[340px] min-w-[130px] px-2 py-2 text-left font-semibold">
                  <span aria-hidden="true" className="absolute inset-y-1 left-0 rounded-r-[4px] bg-peach-soft" style={{ width: `${r.value > 0 ? Math.max(1.5, (r.value / most) * 100) : 0}%` }} />
                  <span className="relative flex min-w-0 flex-col">
                    {r.href ? (
                      <Link href={r.href} className="truncate text-midnight no-underline hover:underline">
                        {r.name}
                      </Link>
                    ) : (
                      <span className="truncate">{r.name}</span>
                    )}
                    {r.note ? <span className="truncate text-[12px] font-normal text-muted">{r.note}</span> : null}
                  </span>
                </th>
                <td className="px-2 py-2 text-right font-bold tabular-nums">{format(r.value)}</td>
                <td className="px-2 py-2 text-right text-muted tabular-nums max-sm:hidden">{percent(r.value, sum)}</td>
                {(r.cells ?? []).map((c, i) => (
                  <td key={i} className="px-2 py-2 text-right whitespace-nowrap tabular-nums">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown.length ? <p className="m-0 text-[12px] text-muted">{`The first ${shown.length} of ${count(rows.length)}. The CSV has them all.`}</p> : null}
    </div>
  );
}

/** A plain table: the first column on the left, the rest numbers on the right. */
export function NumberTable({ caption, head, rows, foot, minWidth = 520 }: { caption: string; head: string[]; rows: { key: string; cells: ReactNode[] }[]; foot?: ReactNode[]; minWidth?: number }) {
  return (
    <div className="relative -mx-2 overflow-x-auto">
      <table className="w-full border-collapse text-[13.5px]" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-[12px] text-muted">
            {head.map((h, i) => (
              <th key={h} scope="col" className={`px-2 pb-2 font-semibold whitespace-nowrap ${i ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-line-soft hover:bg-ivory">
              {r.cells.map((c, i) =>
                i ? (
                  <td key={i} className="px-2 py-2 text-right tabular-nums">
                    {c}
                  </td>
                ) : (
                  <th key={i} scope="row" className="px-2 py-2 text-left font-semibold">
                    {c}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
        {foot ? (
          <tfoot>
            <tr className="border-t border-line font-bold">
              {foot.map((c, i) => (
                <td key={i} className={`px-2 py-2 tabular-nums ${i ? "text-right" : "text-left"}`}>
                  {c}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

/** A chart's numbers as a table, folded under it. */
export function InATable({ children, label = "See the numbers in a table" }: { children: ReactNode; label?: string }) {
  return (
    <details className="group/table">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-[13px] font-semibold text-ink-3 hover:text-midnight [&::-webkit-details-marker]:hidden">
        <Icon name="expand_more" size={18} className="transition-transform group-open/table:rotate-180" />
        {label}
      </summary>
      <div className="mt-3 max-h-[420px] overflow-y-auto">{children}</div>
    </details>
  );
}

/** Steps people go through, each with how many reached it and the share of the step before. */
export function Steps({ label, steps }: { label: string; steps: { key: string; name: string; value: number; hint?: string }[] }) {
  const most = Math.max(1, ...steps.map((s) => s.value));
  return (
    <ol aria-label={label} className="m-0 flex list-none flex-col gap-3 p-0">
      {steps.map((s, i) => {
        const last = i ? steps[i - 1]!.value : null;
        return (
          <li key={s.key} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[14px]">
              <span className="font-semibold">
                {s.name}
                {s.hint ? <span className="ml-2 text-[12px] font-normal text-muted">{s.hint}</span> : null}
              </span>
              <span className="tabular-nums">
                <strong>{count(s.value)}</strong>
                {last !== null ? <span className="ml-2 text-[12.5px] text-muted">{last ? `${percent(s.value, last)} of the step before` : "–"}</span> : null}
              </span>
            </div>
            <span aria-hidden="true" className="block h-2.5 rounded-full bg-sand">
              <span className="block h-full rounded-full bg-midnight" style={{ width: `${s.value ? Math.max(1, (s.value / most) * 100) : 0}%` }} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The CSV of what a page shows, for the same period and filters. */
export function CsvLink({ href }: { href: string }) {
  return (
    <a href={href} download className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[13px] font-semibold text-ink-3 no-underline hover:border-midnight hover:text-midnight">
      <Icon name="download" size={18} />
      CSV
    </a>
  );
}
