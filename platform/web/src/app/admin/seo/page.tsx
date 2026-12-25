import type { Metadata } from "next";
import Link from "@/app/admin/link";
import type { ReactNode } from "react";
import { TrendChart } from "@/components/analytics-charts";
import { Icon } from "@/components/icon";
import { Badge, Card, formatDate, formatDateTime, Notice, ProgressBar } from "@/components/ui";
import { localePath } from "@/i18n/paths";
import { can } from "@/lib/admin/permissions";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { FIXABLE, ISSUE_LABEL } from "@/lib/seo-bot/audit";
import { FIELD_LABEL } from "@/lib/seo-bot/fields";
import { gscClient } from "@/lib/seo-bot/gsc";
import { addDays } from "@/lib/seo-bot/rankings";
import { gscSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoIssueType, SeoRunListItem, SeoWeeklyReport } from "@/lib/seo-bot/types";
import { pagesData } from "./data";
import { Bar, CardHead, editHref, LangTag, ScoreChip, Stat } from "./kit";
import { RefreshWhileRunning } from "./live";
import { PauseButton, RunNowButton, STAGE_LABEL, STATUS_LABEL, TRIGGER_LABEL } from "./shared";

export const metadata: Metadata = { title: "SEO" };
export const dynamic = "force-dynamic";

const scoreOf = (run: SeoRunListItem) => run.summary.scoreAfter ?? run.summary.scoreBefore;

/** The health score each day (the day's last run), from the first run to the last. */
function scoreTrend(runs: readonly SeoRunListItem[]): { days: string[]; values: (number | null)[] } {
  const byDay = new Map<string, number>();
  for (const run of [...runs].sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime())) {
    const score = scoreOf(run);
    if (score !== null) byDay.set(run.startedAt.toISOString().slice(0, 10), score);
  }
  const known = [...byDay.keys()].sort();
  if (!known.length) return { days: [], values: [] };
  const days: string[] = [];
  for (let day = known[0]!; day <= known[known.length - 1]!; day = addDays(day, 1)) days.push(day);
  return { days, values: days.map((d) => byDay.get(d) ?? null) };
}

function Delta({ before, after, better = "up", unit = "" }: { before: number | null; after: number | null; better?: "up" | "down"; unit?: string }) {
  if (before === null || after === null || before === after) return null;
  const up = after > before;
  const good = better === "up" ? up : !up;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${good ? "text-success" : "text-danger"}`}>
      <Icon name={up ? "arrow_upward" : "arrow_downward"} size={12} />
      {Math.abs(after - before)}
      {unit}
    </span>
  );
}

function WeekFigure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-semibold text-muted">{label}</span>
      <span className="flex flex-wrap items-baseline gap-x-2 text-xl font-extrabold tabular-nums">{children}</span>
    </div>
  );
}

/** "This week": the latest weekly report. */
function ThisWeek({ report }: { report: SeoWeeklyReport | null }) {
  if (!report) {
    return (
      <Card className="seo-rise p-4 sm:p-5">
        <CardHead title="This week" hint="The bot writes the week's report on its first run each week: what it changed, the score, new issues, keyword moves and the slowest pages." />
      </Card>
    );
  }
  const d = report.data;
  return (
    <Card className="seo-rise p-4 sm:p-5">
      <div className="flex flex-col gap-5">
        <CardHead
          title="This week"
          hint={`${formatDate(new Date(`${d.from}T12:00:00Z`))} to ${formatDate(new Date(`${d.to}T12:00:00Z`))}${report.emailedTo.length ? ` · emailed to ${report.emailedTo.length} ${report.emailedTo.length === 1 ? "person" : "people"}` : ""}`}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <WeekFigure label="Health score">
            {d.score.after ?? "—"}
            <Delta before={d.score.before} after={d.score.after} />
          </WeekFigure>
          <WeekFigure label="Changes">
            {d.changes.bot + d.changes.team}
            <span className="text-xs font-semibold text-muted">
              {d.changes.bot} bot · {d.changes.team} team
            </span>
          </WeekFigure>
          <WeekFigure label="Issues">
            {d.issues.now}
            <Delta before={d.issues.before} after={d.issues.now} better="down" />
          </WeekFigure>
          <WeekFigure label="Clicks">
            {d.keywords.clicks ?? "—"}
            <Delta before={d.keywords.clicksBefore} after={d.keywords.clicks} />
          </WeekFigure>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">Keywords that moved</span>
            {!d.keywords.connected ? (
              <span className="text-sm text-muted">Search Console isn&apos;t connected.</span>
            ) : d.keywords.winners.length + d.keywords.losers.length ? (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                {[...d.keywords.winners.slice(0, 3), ...d.keywords.losers.slice(0, 2)].map((m) => (
                  <li key={`${m.lang}|${m.path}|${m.query}`} className="flex items-center justify-between gap-2">
                    <span className="truncate" dir="auto">
                      {m.query}
                    </span>
                    <span className={`flex shrink-0 items-center gap-0.5 text-xs font-bold tabular-nums ${m.after < m.before ? "text-success" : "text-danger"}`}>
                      <Icon name={m.after < m.before ? "arrow_upward" : "arrow_downward"} size={12} />
                      {m.before.toFixed(1)} → {m.after.toFixed(1)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-sm text-muted">No big moves.</span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">New issues</span>
            {d.issues.added.length ? (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                {d.issues.added.slice(0, 4).map((i) => (
                  <li key={`${i.type}|${i.lang}|${i.path}`} className="flex min-w-0 flex-col">
                    <Link href={editHref(i.path, i.lang)} className="truncate font-semibold" dir="ltr">
                      {localePath(i.lang, i.path)}
                    </Link>
                    <span className="text-xs text-muted">{ISSUE_LABEL[i.type]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-sm text-muted">{d.issues.before === null ? "The first report: next week's lists what's new since this one." : `None. ${d.issues.fixed} fixed.`}</span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-bold tracking-wide text-muted uppercase">Slowest on phones</span>
            {d.slowest.length ? (
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                {d.slowest.slice(0, 4).map((s) => (
                  <li key={`${s.lang}|${s.path}`} className="flex items-center justify-between gap-2">
                    <Link href={editHref(s.path, s.lang)} className="truncate font-semibold" dir="ltr">
                      {localePath(s.lang, s.path)}
                    </Link>
                    <ScoreChip score={s.score} />
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-sm text-muted">No speed checks yet.</span>
            )}
          </div>
        </div>
        {d.changes.latest.length ? (
          <details className="group text-sm">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-semibold text-ink-3 hover:text-midnight">
              What changed
              <Icon name="expand_more" size={18} className="transition-transform group-open:rotate-180" />
            </summary>
            <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
              {d.changes.latest.map((c, n) => (
                <li key={n} className="flex flex-wrap gap-x-2">
                  <span className="font-semibold" dir="ltr">
                    {localePath(c.lang, c.path)}
                  </span>
                  <span className="text-muted">{FIELD_LABEL[c.field]}:</span>
                  <span className="min-w-0 break-words" dir="auto">
                    {c.afterText}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </Card>
  );
}

/** 269 Admin › SEO › Overview; 277 as a dashboard: the score over time, issues by kind, this week, the pages to look at and the runs with their progress. */
export default async function SeoOverviewPage() {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const store = await getStore();
  const [runs, { run: latest, rows }, setting, gsc, recent, reports] = await Promise.all([
    store.listSeoRuns(60),
    pagesData(store),
    seoBotSetting(store),
    gscSetting(store),
    store.listSeoChanges({ offset: 0, limit: 1 }),
    store.listSeoReports(1),
  ]);
  const audit = latest?.audit ?? null;
  const current = runs[0]?.status === "running" ? runs[0] : null;
  const links = runs.find((r) => r.summary.brokenLinks !== undefined)?.summary ?? null;
  const counts = audit ? (Object.entries(audit.counts) as [SeoIssueType, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]) : [];
  const kinds: { label: string; count: number; href: string; tone: "warn" | "danger" | "ink" }[] = [
    ...counts.map(([type, count]) => ({ label: ISSUE_LABEL[type], count, href: `/admin/seo/audit?type=${type}`, tone: FIXABLE.has(type) ? ("warn" as const) : ("ink" as const) })),
    ...(links?.brokenLinks ? [{ label: "Broken links", count: links.brokenLinks, href: "/admin/seo/links", tone: "danger" as const }] : []),
    ...(links?.orphans ? [{ label: "Pages few others link to", count: links.orphans, href: "/admin/seo/links", tone: "ink" as const }] : []),
  ];
  const most = Math.max(1, ...kinds.map((k) => k.count));
  const worst = rows
    .filter((r) => r.cost > 0)
    .sort((a, b) => b.cost - a.cost || b.priority - a.priority)
    .slice(0, 6);
  const trend = scoreTrend(runs);
  const scored = rows.filter((r) => r.mobile?.score !== null && r.mobile?.score !== undefined);
  const speed = scored.length ? Math.round(scored.reduce((n, r) => n + r.mobile!.score!, 0) / scored.length) : null;
  const gscState = gsc ? (gsc.property ? "Connected" : "Connected, no property") : gscClient() ? "Not connected" : "Not set up";
  const progress = current?.summary.progress ?? null;

  return (
    <>
      <RefreshWhileRunning running={Boolean(current)} />
      <div className="flex flex-wrap items-center gap-3">
        <RunNowButton from="/admin/seo" edit={edit} />
        <PauseButton paused={setting.paused} from="/admin/seo" edit={edit} />
        {setting.paused ? <Badge tone="warn">Paused: it checks, and changes nothing</Badge> : <Badge tone="success">Working: fixes by itself</Badge>}
      </div>

      {current ? (
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-bold">
                <span aria-hidden="true" className="seo-live inline-block size-2 rounded-full bg-ember" />
                A run is going on: {STAGE_LABEL[current.stage].toLowerCase()}
              </span>
              <span className="text-sm text-muted">
                Started {formatDateTime(current.startedAt)} · {TRIGGER_LABEL[current.trigger]}
              </span>
            </div>
            {progress ? (
              <>
                <div className="h-2 overflow-hidden rounded-full bg-ivory" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done} aria-label="Pages checked">
                  <div className="seo-fill h-full rounded-full bg-ember" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
                </div>
                <span className="text-sm text-ink-4 tabular-nums">
                  {progress.stage === "links" ? "Pages read for links" : "Pages checked"}: {progress.done} of {progress.total}
                </span>
              </>
            ) : (
              <span className="text-sm text-muted">It goes on in steps: on the schedule, or with Run now.</span>
            )}
          </div>
        </Card>
      ) : null}

      {/* Six figures: two rows of three (three of two on a phone), never one left alone on a row. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat
          icon="monitoring"
          label="Health score"
          value={audit ? audit.score : "—"}
          hint={audit ? <ProgressBar value={audit.score} max={100} label="Health score" tone={audit.score >= 85 ? "success" : audit.score >= 60 ? "warn" : "danger"} /> : "No audit yet"}
          href="/admin/seo/audit"
        />
        <Stat icon="language" label="Pages" value={audit?.pages ?? "—"} hint="Each in English, Arabic and Turkish" href="/admin/seo/pages" />
        <Stat icon="fact_check" label="Issues" value={audit?.issues.length ?? "—"} hint={audit ? `${audit.issues.filter((i) => FIXABLE.has(i.type)).length} the bot can fix` : undefined} href="/admin/seo/audit" />
        <Stat icon="link_off" label="Broken links" value={links?.brokenLinks ?? "—"} hint={links ? "From the last link check" : "After the first link check"} href="/admin/seo/links" tone={links ? (links.brokenLinks ? "bad" : "good") : null} />
        <Stat icon="timer" label="Speed on phones" value={speed ?? "—"} hint={scored.length ? `Average of ${scored.length} pages` : "After the first checks"} href="/admin/seo/speed" />
        <Stat icon="history" label="Changes" value={recent.total} hint={`Each with an undo · Search Console: ${gscState.toLowerCase()}`} href="/admin/seo/changes" />
      </div>

      {gsc?.lastError ? (
        <Notice tone="warn" icon="error">
          Search Console: {gsc.lastError}
        </Notice>
      ) : null}

      <ThisWeek report={reports[0] ?? null} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="seo-rise flex flex-col p-4 sm:p-5">
          <div className="flex flex-1 flex-col gap-4">
            <CardHead title="Health score over time" hint="After each day's last run, out of 100." />
            {trend.days.length > 1 ? (
              <TrendChart label="Health score each day" days={trend.days} series={[{ name: "Health score", color: SERIES_COLORS.current, values: trend.values }]} />
            ) : (
              <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line px-4 py-6 text-center">
                <Icon name="monitoring" size={22} className="text-ink-4" />
                <p className="m-0 text-sm text-muted">The trend shows after a second day of runs.</p>
              </div>
            )}
          </div>
        </Card>
        <Card className="seo-rise p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <CardHead title="Issues by kind" hint="Amber: the bot fixes these. The others are for the team." />
            {kinds.length ? (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {kinds.map((k) => (
                  <li key={k.label}>
                    <Link href={k.href} className="group flex flex-col gap-1.5 text-midnight no-underline hover:text-midnight">
                      <span className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold group-hover:underline">{k.label}</span>
                        <span className="font-bold tabular-nums">{k.count}</span>
                      </span>
                      <Bar value={k.count} max={most} tone={k.tone} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 flex items-center gap-2 text-sm text-muted">
                <Icon name={audit ? "check_circle" : "schedule"} size={18} className={audit ? "text-success" : ""} />
                {audit ? "No issues on the last audit." : "Press Run now, or wait for the bot's daily run."}
              </p>
            )}
          </div>
        </Card>
      </div>

      {worst.length ? (
        <Card className="seo-rise overflow-hidden">
          <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
            <CardHead
              title="Pages to look at"
              hint="The issues that cost the score most."
              actions={
                <Link href="/admin/seo/pages?issues=any" className="text-sm font-semibold">
                  All pages with issues
                </Link>
              }
            />
          </div>
          <ul className="m-0 grid list-none grid-cols-1 p-0 md:grid-cols-2">
            {worst.map((r) => (
              <li key={`${r.lang}:${r.path}`} className="border-t border-line-soft first:border-t-0 md:[&:nth-child(2)]:border-t-0 md:odd:border-e">
                <Link href={editHref(r.path, r.lang)} className="flex items-center gap-3 px-4 py-3 text-midnight no-underline transition-colors hover:bg-sand hover:text-midnight sm:px-5">
                  <LangTag lang={r.lang} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold" dir="ltr">
                      {localePath(r.lang, r.path)}
                    </span>
                    <span className="truncate text-xs text-muted">{r.issues.map((i) => ISSUE_LABEL[i.type]).join(" · ")}</span>
                  </span>
                  <span className="inline-flex h-6 shrink-0 items-center rounded-md bg-danger-bg px-2 text-xs font-bold text-danger tabular-nums">−{r.cost}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card className="seo-rise overflow-hidden">
        <div className="border-b border-line-soft px-4 py-3.5 sm:px-5">
          <CardHead title="Last runs" />
        </div>
        {runs.length ? (
          <ul aria-label="Last runs" className="m-0 flex list-none flex-col p-0">
            {runs.slice(0, 8).map((run) => {
              const p = run.summary.progress;
              const before = run.summary.scoreBefore;
              const after = run.summary.scoreAfter;
              return (
                <li key={run.id} className="grid gap-x-4 gap-y-1.5 border-t border-line-soft px-4 py-3 first:border-t-0 sm:px-5 md:grid-cols-[170px_minmax(0,1fr)_auto]">
                  <span className="flex flex-col text-sm">
                    <span className="font-semibold">{formatDateTime(run.startedAt)}</span>
                    <span className="truncate text-xs text-muted">
                      {TRIGGER_LABEL[run.trigger]} · {run.startedBy}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1 text-sm">
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge tone={run.status === "done" ? "success" : run.status === "failed" ? "danger" : "info"}>{STATUS_LABEL[run.status]}</Badge>
                      {run.status === "running" ? (
                        <span className="text-xs text-muted">
                          {STAGE_LABEL[run.stage]}
                          {p ? ` · ${p.done} of ${p.total}` : ""}
                        </span>
                      ) : null}
                      <span className="text-xs text-muted tabular-nums">
                        {run.summary.pages} pages · {run.summary.paused ? "paused" : `${run.summary.changes} changes`}
                        {run.summary.brokenLinks !== undefined ? ` · ${run.summary.brokenLinks} broken links` : ""}
                        {run.summary.speedChecked ? ` · ${run.summary.speedChecked} speed checks` : ""}
                      </span>
                    </span>
                    {run.summary.notes.map((n) => (
                      <span key={n} className="text-xs text-muted">
                        {n}
                      </span>
                    ))}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm tabular-nums md:justify-end">
                    {before === null ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <>
                        <span className={after !== null && after !== before ? "text-muted" : "font-bold"}>{before}</span>
                        {after !== null && after !== before ? (
                          <>
                            <Icon name="arrow_forward" size={14} className="text-muted" />
                            <span className="font-bold">{after}</span>
                          </>
                        ) : null}
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="m-0 px-4 py-4 text-sm text-muted sm:px-5">The bot hasn&apos;t run yet.</p>
        )}
      </Card>
    </>
  );
}
