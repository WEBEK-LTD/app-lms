import { LANG_INFO } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import type { DataStore } from "../data/store";
import { ISSUE_LABEL } from "./audit";
import { FIELD_LABEL } from "./fields";
import { addDays, dayOf, rankMoves } from "./rankings";
import type { SeoIssue, SeoRun, SeoWeeklyReportData } from "./types";

/**
 * 277 The week in SEO, for the team: what the bot (and the team) changed,
 * the health score at the start and the end of the week, the issues that
 * are new, the keywords that moved most (when Search Console is connected),
 * the slowest pages and the links. Made once a week by the bot's first run on
 * or after Monday, kept (`seo_reports`), shown in Admin › SEO › Overview as
 * "This week" and emailed to the team members with `seo.manage` who didn't
 * switch it off in Settings.
 */

/** The Monday (UTC) of the week a date is in, YYYY-MM-DD. */
export function weekOf(now: Date): string {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const back = (day.getUTCDay() + 6) % 7;
  return dayOf(new Date(day.getTime() - back * 86_400_000));
}

const issueKey = (issue: SeoIssue) => `${issue.type}|${issue.lang}|${issue.path}`;

/** The run whose audit stood at `at`: the latest done before it with an audit. */
async function runAt(store: DataStore, at: Date): Promise<SeoRun | null> {
  const runs = await store.listSeoRuns(60);
  const before = runs.find((r) => r.status === "done" && r.startedAt.getTime() <= at.getTime() && r.summary.scoreBefore !== null);
  return before ? store.getSeoRun(before.id) : null;
}

/** The report of the seven days before `now`. */
export async function buildWeeklyReport(store: DataStore, now: Date): Promise<SeoWeeklyReportData> {
  const fromDate = new Date(now.getTime() - 7 * 86_400_000);
  const [changes, latest, earlier, speed, links, rankRows] = await Promise.all([
    store.listSeoChanges({ offset: 0, limit: 1000 }),
    store.latestSeoRunWith("audit"),
    runAt(store, fromDate),
    store.listSeoSpeed(),
    store.latestSeoRunWith("links"),
    store.listSeoRankDays({ from: addDays(dayOf(now), -24), to: dayOf(now), limit: 50_000 }),
  ]);
  const week = changes.items.filter((c) => c.createdAt.getTime() >= fromDate.getTime() && c.createdAt.getTime() <= now.getTime());
  const undone = changes.items.filter((c) => c.undoneAt && c.undoneAt.getTime() >= fromDate.getTime()).length;
  const nowIssues = latest?.audit?.issues ?? [];
  const beforeIssues = earlier && earlier.id !== latest?.id ? (earlier.audit?.issues ?? null) : null;
  const beforeKeys = new Set((beforeIssues ?? []).map(issueKey));
  const nowKeys = new Set(nowIssues.map(issueKey));
  const moves = rankMoves(rankRows, { max: 5 });
  const totals = await store.listSeoRankDays({ from: addDays(dayOf(now), -24), to: dayOf(now), totals: true, limit: 100 });
  const lastTotal = moves.to ?? totals.reduce<string | null>((best, r) => (!best || r.day > best ? r.day : best), null);
  const sumClicks = (from: string, to: string) => totals.filter((r) => r.day >= from && r.day <= to).reduce((n, r) => n + r.clicks, 0);
  return {
    from: dayOf(fromDate),
    to: dayOf(now),
    changes: {
      bot: week.filter((c) => c.runId !== null).length,
      team: week.filter((c) => c.runId === null).length,
      undone,
      latest: week.slice(0, 8).map((c) => ({ path: c.path, lang: c.lang, field: c.field, reason: c.reason, afterText: c.afterText.slice(0, 160) })),
    },
    score: { before: earlier?.summary.scoreAfter ?? earlier?.summary.scoreBefore ?? null, after: latest?.audit?.score ?? null },
    pages: latest?.audit?.pages ?? 0,
    issues: {
      now: nowIssues.length,
      before: beforeIssues ? beforeIssues.length : null,
      added: beforeIssues ? nowIssues.filter((i) => !beforeKeys.has(issueKey(i))).slice(0, 10) : [],
      fixed: beforeIssues ? beforeIssues.filter((i) => !nowKeys.has(issueKey(i))).length : 0,
    },
    keywords: {
      connected: rankRows.length > 0 || totals.length > 0,
      winners: moves.winners,
      losers: moves.losers,
      clicks: lastTotal ? sumClicks(addDays(lastTotal, -6), lastTotal) : null,
      clicksBefore: lastTotal ? sumClicks(addDays(lastTotal, -13), addDays(lastTotal, -7)) : null,
    },
    slowest: speed
      .filter((s) => s.score !== null && s.strategy === "mobile")
      .sort((a, b) => a.score! - b.score!)
      .slice(0, 5)
      .map((s) => ({ path: s.path, lang: s.lang, strategy: s.strategy, score: s.score, lcpMs: s.fieldLcpMs ?? s.labLcpMs })),
    links: links?.links ? { broken: links.links.broken.length, orphans: links.links.orphans.length } : null,
  };
}

const where = (path: string, lang: keyof typeof LANG_INFO) => `${localePath(lang, path)} (${LANG_INFO[lang].name})`;

/** The report as plain text, for the email. */
export function reportText(data: SeoWeeklyReportData): string {
  const lines: string[] = [];
  const score = data.score.after === null ? "no audit yet" : data.score.before !== null && data.score.before !== data.score.after ? `${data.score.before} → ${data.score.after}/100` : `${data.score.after}/100`;
  lines.push(`Health score: ${score} (${data.pages} pages checked).`);
  lines.push(`Changes: ${data.changes.bot} by the bot, ${data.changes.team} by the team${data.changes.undone ? `, ${data.changes.undone} undone` : ""}.`);
  for (const c of data.changes.latest.slice(0, 5)) lines.push(`  · ${FIELD_LABEL[c.field]} of ${where(c.path, c.lang)}: ${c.afterText}`);
  if (data.issues.before !== null) lines.push(`Issues: ${data.issues.now} (${data.issues.before} a week ago; ${data.issues.added.length} new, ${data.issues.fixed} fixed).`);
  else lines.push(`Issues: ${data.issues.now}.`);
  for (const i of data.issues.added.slice(0, 5)) lines.push(`  · New: ${ISSUE_LABEL[i.type]} on ${where(i.path, i.lang)}`);
  if (data.keywords.connected) {
    if (data.keywords.clicks !== null) lines.push(`Clicks from Google: ${data.keywords.clicks} this week${data.keywords.clicksBefore !== null ? ` (${data.keywords.clicksBefore} the week before)` : ""}.`);
    for (const m of data.keywords.winners.slice(0, 3)) lines.push(`  · Up: "${m.query}" ${m.before} → ${m.after} on ${where(m.path, m.lang)}`);
    for (const m of data.keywords.losers.slice(0, 3)) lines.push(`  · Down: "${m.query}" ${m.before} → ${m.after} on ${where(m.path, m.lang)}`);
  } else {
    lines.push("Keywords: Search Console isn't connected (Admin › SEO › Settings).");
  }
  if (data.slowest.length) {
    lines.push("Slowest pages on phones:");
    for (const s of data.slowest.slice(0, 3)) lines.push(`  · ${where(s.path, s.lang)}: score ${s.score}${s.lcpMs !== null ? `, LCP ${(s.lcpMs / 1000).toFixed(1)} s` : ""}`);
  }
  if (data.links) lines.push(`Links: ${data.links.broken} broken, ${data.links.orphans} pages few pages link to.`);
  return lines.join("\n");
}

/** The email's subject line: the score and the week. */
export function reportScoreLine(data: SeoWeeklyReportData): string {
  if (data.score.after === null) return "no audit yet";
  return data.score.before !== null && data.score.before !== data.score.after ? `${data.score.before} → ${data.score.after}` : `${data.score.after}`;
}
