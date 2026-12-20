import type { ReactNode } from "react";
import Link from "@/app/admin/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";

/**
 * The admin's premium pieces: a headline number with its change and trend, bar charts with a value
 * on hover, and the change badge. Server components, no chart library: plain HTML and SVG in the
 * brand's tokens, in light and dark.
 */

/** A change against the period before: green when it went the good way, red when the bad way. */
export function Delta({ value, goodWhenUp = true, against }: { value: number | null; goodWhenUp?: boolean; against: string }) {
  if (value === null) return <span className="text-[12px] text-muted">Nothing earlier to compare with yet</span>;
  const up = value > 0;
  const flat = value === 0;
  const good = flat ? null : up === goodWhenUp;
  const tone = good === null ? "bg-sand text-ink-3" : good ? "bg-success-bg text-success" : "bg-danger-bg text-danger";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
      <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-bold tabular-nums ${tone}`}>
        {flat ? null : <Icon name={up ? "arrow_upward" : "arrow_downward"} size={13} />}
        {flat ? "0%" : `${Math.abs(value)}%`}
        <span className="sr-only">{flat ? "no change" : up ? "up" : "down"}</span>
      </span>
      {against}
    </span>
  );
}

/** A small line of the last values, for a headline number (decorative: the number and its change say it). */
export function Sparkline({ values, className = "" }: { values: number[]; className?: string }) {
  if (values.length < 2 || values.every((v) => v === 0)) return null;
  const most = Math.max(1, ...values);
  const step = 100 / (values.length - 1);
  const points = values.map((v, i) => `${(i * step).toFixed(2)},${(30 - (v / most) * 26).toFixed(2)}`).join(" ");
  return (
    <svg aria-hidden="true" viewBox="0 0 100 32" preserveAspectRatio="none" className={`h-9 w-full overflow-visible ${className}`}>
      <polyline points={`0,32 ${points} 100,32`} className="fill-current opacity-[0.07]" stroke="none" />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} className="seo-draw" />
    </svg>
  );
}

/** A headline number: what it is, the number, its change and its trend; a link to its page when there is one. */
export function KpiCard({
  label,
  value,
  icon,
  delta,
  trend,
  hint,
  href,
}: {
  label: string;
  value: ReactNode;
  icon: IconName;
  delta?: ReactNode;
  trend?: number[];
  hint?: ReactNode;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-muted">{label}</span>
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-sand text-ink-3 transition-colors group-hover/kpi:bg-midnight group-hover/kpi:text-ivory">
          <Icon name={icon} size={18} />
        </span>
      </span>
      <span className="text-[30px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{value}</span>
      {delta ? <span>{delta}</span> : null}
      {hint ? <span className="text-[12px] text-muted">{hint}</span> : null}
      {trend ? <Sparkline values={trend} className="mt-auto text-midnight" /> : null}
    </>
  );
  const box = "group/kpi flex min-w-0 flex-col gap-2.5 rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-200";
  return href ? (
    <Link href={href} className={`${box} text-midnight no-underline hover:border-line-strong hover:text-midnight hover:shadow-[0_6px_20px_rgba(14,13,36,0.06)]`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

export interface Bar {
  key: string;
  /** Under the bar. */
  label: string;
  /** Shown on hover and read by screen readers. */
  title: string;
  /** Stacked from the base up, each with its tone. */
  parts: { value: number; tone: "main" | "soft" | "success" | "danger" }[];
}

const BAR_TONE = { main: "bg-midnight", soft: "bg-line-strong", success: "bg-success", danger: "bg-danger" } as const;

/**
 * Vertical bars (stacked when a bar has several parts) with their labels under them and a value on
 * hover or focus. `label` names the chart for screen readers; the table view sits beside it.
 */
export function BarChart({ bars, label, height = 140, highlightLast = false }: { bars: Bar[]; label: string; height?: number; highlightLast?: boolean }) {
  const most = Math.max(1, ...bars.map((b) => b.parts.reduce((n, p) => n + p.value, 0)));
  const every = bars.length > 16 ? 2 : 1;
  return (
    <div role="img" aria-label={`${label}: ${bars.map((b) => b.title).join("; ")}`} className="flex flex-col gap-1.5">
      <div className="relative grid items-end gap-1 sm:gap-1.5" style={{ height, gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
        {/* Two quiet guides: the half and the top. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-line-soft" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-line-soft" />
        {bars.map((b, i) => {
          const total = b.parts.reduce((n, p) => n + p.value, 0);
          const last = highlightLast && i === bars.length - 1;
          return (
            <div key={b.key} className="group/bar relative flex h-full flex-col justify-end">
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded-lg bg-midnight px-2 py-1 text-[11.5px] font-semibold whitespace-nowrap text-ivory opacity-0 shadow-md transition-opacity group-hover/bar:opacity-100" aria-hidden="true">
                {b.title}
              </span>
              {total === 0 ? (
                <span className="h-[2px] rounded-full bg-line" />
              ) : (
                <span className="admin-bar flex flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px]" style={{ height: `${Math.max(4, (total / most) * 100)}%`, animationDelay: `${i * 18}ms` }}>
                  {b.parts.map((p, j) =>
                    p.value > 0 ? <span key={j} className={`${p.tone === "main" && !last && highlightLast ? BAR_TONE.soft : BAR_TONE[p.tone]} transition-opacity group-hover/bar:opacity-85`} style={{ flexGrow: p.value, flexBasis: 0 }} /> : null,
                  )}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="grid gap-1 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
        {bars.map((b, i) => (
          <span key={b.key} className="truncate text-center text-[10.5px] text-muted">
            {i % every === (bars.length - 1) % every ? b.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A chart's key: each colour with what it means (never colour alone). */
export function Legend({ items }: { items: { label: string; tone: keyof typeof BAR_TONE }[] }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[12px] text-muted">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-[3px] ${BAR_TONE[i.tone]}`} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

/** Small numbers side by side inside a panel, each a link to its list when it has one. */
export function MiniStats({ items, columns = 3 }: { items: { label: string; value: ReactNode; href?: string; tone?: "neutral" | "success" | "danger" | "warn" }[]; columns?: 3 | 5 }) {
  const dot = { neutral: "bg-line-strong", success: "bg-success", danger: "bg-danger", warn: "bg-ember" } as const;
  return (
    // Each cell draws its end and bottom lines; the grid reaches 1px past the box, which hides the outer ones.
    <div className="overflow-hidden rounded-xl border border-line bg-white">
    <ul className={`-me-px -mb-px grid list-none p-0 ${columns === 5 ? "grid-cols-2 sm:grid-cols-5" : "grid-cols-2 sm:grid-cols-3"}`}>
      {items.map((i) => {
        const body = (
          <>
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-muted">
              <span aria-hidden="true" className={`h-1.5 w-1.5 flex-none rounded-full ${dot[i.tone ?? "neutral"]}`} />
              <span className="min-w-0">{i.label}</span>
            </span>
            <span className="text-[22px] leading-tight font-extrabold tabular-nums">{i.value}</span>
          </>
        );
        const box = "flex h-full min-w-0 flex-col gap-1 bg-white px-3.5 py-3";
        return (
          <li key={i.label} className="min-w-0 border-e border-b border-line max-sm:last:odd:col-span-2">
            {i.href ? (
              <Link href={i.href} className={`${box} text-midnight no-underline transition-colors hover:bg-sand hover:text-midnight`}>
                {body}
              </Link>
            ) : (
              <div className={box}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
    </div>
  );
}

/** A row of filters (Queued, Building, All…): one white box with the chosen one in Midnight. */
// One row that scrolls sideways on a phone; it wraps from the small breakpoint up.
export const tabsBox = "flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 [scrollbar-width:none] sm:flex-wrap";

export function tabClass(current: boolean): string {
  return `flex h-8 flex-none items-center gap-1.5 rounded-lg px-3 text-[13.5px] whitespace-nowrap no-underline transition-colors ${
    current ? "bg-midnight font-semibold text-ivory hover:text-ivory" : "text-ink-3 hover:bg-sand hover:text-midnight"
  }`;
}

/** Where a list has nothing: an icon and the line saying so, centred in the list's box. */
export function EmptyRow({ children, icon = "inbox" }: { children: ReactNode; icon?: IconName }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-muted">
        <Icon name={icon} size={22} />
      </span>
      <p className="m-0 max-w-[520px] text-[15px] text-muted">{children}</p>
    </div>
  );
}

/** Filter links in the admin's tab box, the current one marked; `count` shows beside the name. The
 *  admin's twin of the dashboard's chip links (same props), so a page can swap one for the other. */
export function TabLinks({ label, items }: { label: string; items: { href: string; label: ReactNode; count?: number; current: boolean }[] }) {
  return (
    <nav aria-label={label} className={tabsBox}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.current ? "page" : undefined} className={tabClass(item.current)}>
          {item.label}
          {item.count !== undefined ? <span className="tabular-nums opacity-70">{item.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
