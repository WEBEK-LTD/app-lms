import Link from "@/app/admin/link";
import { EmptyRow } from "@/app/admin/kit";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { count, duration, REPORT_ZONE, type Period } from "@/lib/site-analytics/period";
import { clickName, countryName, languageName, type FilterValues } from "@/lib/site-analytics/report";
import { CHANNEL_NAMES, DEVICE_NAMES, type Device, type SiteHit, type SiteVisit } from "@/lib/site-analytics/types";
import { siteHref } from "./site";

const DEVICE_ICON: Record<Device, IconName> = { phone: "smartphone", tablet: "tablet", computer: "computer" };

export function clock(at: Date, day = false): string {
  return at.toLocaleString("en-GB", { ...(day ? { day: "numeric", month: "short" } : {}), hour: "2-digit", minute: "2-digit", timeZone: REPORT_ZONE });
}

/** 300 Visits one by one: when, from where, on what, and the pages in the order they were opened. */
export function Visits({ visits, hits, path, period, filters, empty, now }: { visits: SiteVisit[]; hits: SiteHit[]; path: string; period: Period; filters: FilterValues; empty: string; /** On the live page: how long ago is what counts. */ now?: Date }) {
  if (visits.length === 0) return <EmptyRow icon="visibility">{empty}</EmptyRow>;
  const byVisit = new Map<string, SiteHit[]>();
  for (const h of hits) byVisit.set(h.visitId, [...(byVisit.get(h.visitId) ?? []), h]);
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {visits.map((v) => {
        const steps = byVisit.get(v.id) ?? [];
        const place = [v.city, countryName(v.country)].filter(Boolean).join(", ");
        return (
          <li key={v.id} className="border-t border-line-soft first:border-t-0">
            <details className="group/visit">
              <summary className="grid cursor-pointer list-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 py-3 hover:bg-ivory [&::-webkit-details-marker]:hidden">
                <span title={DEVICE_NAMES[v.device]} className="flex h-9 w-9 items-center justify-center rounded-lg bg-sand text-ink-3">
                  <Icon name={DEVICE_ICON[v.device]} size={19} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[14px] font-semibold">
                    {place}
                    <span className="font-normal text-muted">{` · ${v.source}${v.campaign ? ` (${v.campaign})` : ""}`}</span>
                  </span>
                  <span className="truncate text-[12.5px] text-muted">{now ? `On ${v.exitPath}` : `${v.entryPath}${v.exitPath !== v.entryPath ? ` to ${v.exitPath}` : ""}`}</span>
                </span>
                <span className="flex flex-col items-end text-[12.5px] whitespace-nowrap text-muted tabular-nums">
                  <span className="font-semibold text-midnight">{now ? `since ${clock(v.startedAt)}` : clock(v.startedAt, true)}</span>
                  <span className="flex items-center gap-1.5">
                    {v.signedUp ? <span className="rounded-full bg-success-bg px-1.5 py-0.5 text-[11px] font-bold text-success">Account made</span> : null}
                    {`${v.views === 1 ? "1 page" : `${count(v.views)} pages`} · ${duration(v.seconds)}`}
                  </span>
                </span>
              </summary>
              <div className="flex flex-col gap-3 pb-4 sm:pl-12">
                <dl className="m-0 flex flex-wrap gap-x-6 gap-y-1 text-[12.5px]">
                  {[
                    ["Came through", CHANNEL_NAMES[v.channel]],
                    ["From", v.referrer ?? "Not said"],
                    ["Device", `${v.os}, ${v.browser}${v.screen ? `, ${v.screen}` : ""}`],
                    ["Browser's language", languageName(v.language)],
                    ...(v.region ? [["Region", v.region]] : []),
                    ...(v.medium ? [["Medium", v.medium]] : []),
                    ...(v.content ? [["Ad or link", v.content]] : []),
                    ...(v.term ? [["Search words", v.term]] : []),
                  ].map(([name, value]) => (
                    <div key={name} className="flex gap-1.5">
                      <dt className="text-muted">{name}</dt>
                      <dd className="m-0 font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <ol className="m-0 flex list-none flex-col gap-1.5 border-l border-line p-0 pl-4 text-[13px]">
                  {steps.map((h) => (
                    <li key={h.id} className="flex flex-wrap items-baseline gap-x-2.5">
                      <span className="text-muted tabular-nums">{clock(h.at)}</span>
                      {h.kind === "view" ? (
                        <>
                          <Link href={siteHref(path, period, { ...filters, page: h.path })} className="font-semibold break-all text-midnight no-underline hover:underline">
                            {h.path}
                          </Link>
                          {h.lang !== "en" ? <span className="text-muted">{h.lang === "ar" ? "Arabic" : "Turkish"}</span> : null}
                          {h.missing ? <span className="font-semibold text-danger">page not found</span> : null}
                          {h.seconds ? <span className="text-muted">{`${duration(h.seconds)}, read to ${h.scroll}%`}</span> : null}
                        </>
                      ) : (
                        <span className="font-semibold text-ember">{`Clicked: ${clickName(h.name ?? "")}${h.target ? ` (${h.target})` : ""}`}</span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
