import type { ReactNode } from "react";
import { TabLinks } from "@/app/admin/kit";
import { AdminTitle } from "@/app/admin/title";
import { dayLabel, PERIODS, REPORT_ZONE_NAME, type Period } from "@/lib/site-analytics/period";
import { AnalyticsTabs } from "./tabs";

const dateBox = "h-10 w-[150px] rounded-xl border border-line bg-white px-3 text-[13.5px] font-normal text-ink";

/**
 * 300 The top of every page of Admin › Analytics: its title, the tabs, the
 * period (kept in the address) and what the page adds beside it. `filters`:
 * the other things in the address (a country, a source…), kept when the
 * period changes. `path`: the page's own.
 */
export function AnalyticsHead({ path, period, filters = {}, text, right }: { path: string; period: Period; filters?: Record<string, string | null | undefined>; text?: ReactNode; right?: ReactNode }) {
  const kept = Object.entries(filters).filter((f): f is [string, string] => Boolean(f[1]));
  const link = (params: Record<string, string>) => {
    const query = new URLSearchParams([...Object.entries(params), ...kept]).toString();
    return `/admin/analytics${path}${query ? `?${query}` : ""}`;
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <AdminTitle>Analytics</AdminTitle>
        {text ? <p className="m-0 max-w-[820px] text-[14.5px] text-muted">{text}</p> : null}
      </div>
      <AnalyticsTabs />
      <div className="flex min-w-0 flex-wrap items-end gap-3">
        <TabLinks label="Period" items={PERIODS.map((p) => ({ href: link(p.key === "30" ? {} : { p: p.key }), label: p.label, current: period.key === p.key }))} />
        <form action={`/admin/analytics${path}`} className="flex flex-wrap items-end gap-2">
          {kept.map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-muted">
            From
            <input type="date" name="from" defaultValue={period.from} max={period.today} className={dateBox} />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold text-muted">
            To
            <input type="date" name="to" defaultValue={period.to} max={period.today} className={dateBox} />
          </label>
          <button type="submit" className="h-10 cursor-pointer rounded-xl border border-line bg-white px-4 text-[13.5px] font-semibold text-midnight hover:border-midnight">
            Show
          </button>
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="m-0 text-[12.5px] text-muted">
          {period.days === 1 ? dayLabel(period.from, true) : `${dayLabel(period.from, true)} to ${dayLabel(period.to, true)}`}
          {`, compared with ${period.days === 1 ? dayLabel(period.before.from, true) : `${dayLabel(period.before.from, true)} to ${dayLabel(period.before.to, true)}`}. Days and hours are ${REPORT_ZONE_NAME}.${period.to === period.today ? " Today isn't over yet." : ""}`}
        </p>
        {right}
      </div>
    </div>
  );
}
