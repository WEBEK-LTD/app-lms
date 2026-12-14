import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, formatDateTime, Notice, ProgressBar, Section } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { FIXABLE, ISSUE_LABEL } from "@/lib/seo-bot/audit";
import { gscClient } from "@/lib/seo-bot/gsc";
import { gscSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import type { SeoIssueType } from "@/lib/seo-bot/types";
import { cell, Figure, figureGrid, PauseButton, RunNowButton, STAGE_LABEL, STATUS_LABEL, Table, TRIGGER_LABEL } from "./shared";

export const metadata: Metadata = { title: "SEO" };
export const dynamic = "force-dynamic";

/** 269 Admin › SEO › Overview: the health score, the last runs, the top issues and Search Console's state. */
export default async function SeoOverviewPage() {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "seo.manage");
  const store = await getStore();
  const [runs, latest, setting, gsc, recent] = await Promise.all([
    store.listSeoRuns(8),
    store.latestSeoRunWith("audit"),
    seoBotSetting(store),
    gscSetting(store),
    store.listSeoChanges({ offset: 0, limit: 1 }),
  ]);
  const audit = latest?.audit ?? null;
  const running = runs[0]?.status === "running";
  const top = audit ? (Object.entries(audit.counts) as [SeoIssueType, number][]).sort((a, b) => b[1] - a[1]).slice(0, 8) : [];
  const gscState = gsc ? (gsc.property ? `Connected (${gsc.property})` : "Connected, no property") : gscClient() ? "Not connected" : "Not set up";
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <RunNowButton from="/admin/seo" edit={edit} />
        <PauseButton paused={setting.paused} from="/admin/seo" edit={edit} />
        {setting.paused ? <Badge tone="warn">Paused: it checks, and changes nothing</Badge> : <Badge tone="success">Working: fixes by itself</Badge>}
        {running ? <Badge tone="info">A run is going on</Badge> : null}
      </div>

      <div className={figureGrid}>
        <Figure
          label="Health score"
          icon="monitoring"
          value={audit ? `${audit.score}/100` : "—"}
          hint={audit ? <ProgressBar value={audit.score} max={100} label="Health score" tone={audit.score >= 85 ? "success" : audit.score >= 60 ? "warn" : "danger"} /> : "No audit yet"}
          href="/admin/seo/audit"
        />
        <Figure label="Pages checked" icon="language" value={audit?.pages ?? "—"} hint="Each page in English, Arabic and Turkish" />
        <Figure label="Issues" icon="fact_check" value={audit?.issues.length ?? "—"} hint={audit ? `${audit.issues.filter((i) => FIXABLE.has(i.type)).length} the bot can fix` : undefined} href="/admin/seo/audit" />
        <Figure label="Changes logged" icon="history" value={recent.total} hint="Each with an undo" href="/admin/seo/changes" />
        <Figure label="Search Console" icon="travel_explore" value={gsc ? "On" : "Off"} hint={gscState} href="/admin/seo/settings" />
      </div>

      {gsc?.lastError ? (
        <Notice tone="warn" icon="error">
          Search Console: {gsc.lastError}
        </Notice>
      ) : null}

      <Section titleId="seo-top" title="Top issues" description="From the latest audit. The bot fixes titles and descriptions; the others are for the team.">
        {top.length ? (
          <ul className="m-0 flex list-none flex-col p-0">
            {top.map(([type, count]) => (
              <li key={type} className="flex items-center justify-between gap-3 border-t border-line-soft py-2.5 first:border-t-0">
                <Link href={`/admin/seo/audit?type=${type}`} className="font-semibold">
                  {ISSUE_LABEL[type]}
                </Link>
                <span className="flex items-center gap-2">
                  {FIXABLE.has(type) ? <Badge tone="info">Bot fixes</Badge> : <Badge tone="neutral">For the team</Badge>}
                  <span className="min-w-8 text-end font-bold tabular-nums">{count}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="fact_check" title={audit ? "No issues" : "No audit yet"}>
            {audit ? "Every page's title and description keep the rules." : "Press Run now, or wait for the bot's daily run."}
          </EmptyState>
        )}
      </Section>

      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-lg font-bold">Last runs</h2>
        <Table
          label="Last runs"
          head={["Started", "By", "Status", "Score", "Changes", "Competitor pages", "Search Console rows"]}
          empty={runs.length ? undefined : "The bot hasn't run yet."}
        >
          {runs.map((run) => (
            <tr key={run.id} className="border-t border-line-soft">
              <td className={`${cell} whitespace-nowrap`}>{formatDateTime(run.startedAt)}</td>
              <td className={cell}>
                <span className="block">{TRIGGER_LABEL[run.trigger]}</span>
                <span className="block text-xs break-all text-muted">{run.startedBy}</span>
              </td>
              <td className={cell}>
                <Badge tone={run.status === "done" ? "success" : run.status === "failed" ? "danger" : "info"}>{STATUS_LABEL[run.status]}</Badge>
                <span className="mt-1 block text-xs text-muted">{STAGE_LABEL[run.stage]}</span>
                {run.summary.notes.map((n) => (
                  <span key={n} className="mt-1 block text-xs text-muted">
                    {n}
                  </span>
                ))}
              </td>
              <td className={`${cell} tabular-nums`}>
                {run.summary.scoreBefore === null ? "—" : run.summary.scoreAfter !== null && run.summary.scoreAfter !== run.summary.scoreBefore ? `${run.summary.scoreBefore} → ${run.summary.scoreAfter}` : run.summary.scoreBefore}
              </td>
              <td className={`${cell} tabular-nums`}>{run.summary.paused ? "Paused" : run.summary.changes}</td>
              <td className={`${cell} tabular-nums`}>{run.summary.competitorPages}</td>
              <td className={`${cell} tabular-nums`}>{run.summary.gscRows}</td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
