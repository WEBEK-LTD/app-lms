import { PRIVATE_PATHS } from "../sitemap";
import { decryptSetting } from "../settings/platform";
import type { SeoBotDeps } from "./bot";
import { USER_AGENT } from "./fetcher";
import { accessToken, gscClient } from "./gsc";
import { addPageLinks, linkKey, linkReport, MAX_OTHERS_CHECKED, startLinks } from "./links";
import { addDays, dayOf, FIRST_DAYS, KEEP_DAYS, RECENT_DAYS, searchByDay } from "./rankings";
import { buildWeeklyReport, reportScoreLine, reportText, weekOf } from "./report";
import { gscSetting } from "./settings";
import { checkSpeedOf, speedCheckable, speedDue, SPEED_TIMEOUT_MS } from "./speed";
import { langAddress, redirectRefusal } from "./redirect-rules";
import { pathMatches, type SeoAutomationSetting } from "./site-settings";
import type { SeoBotSetting, SeoLinkProgress, SeoPageFacts, SeoRedirect, SeoRun } from "./types";

/** The bot's name in the logs (bot.ts BOT_ACTOR; not imported, as bot.ts imports this file). */
const BOT_ACTOR_NAME = "SEO bot";

/**
 * 277 The bot's steps after the changes: (4) the links between our pages,
 * (5) a few pages' speed, (6) Search Console by day, (7) once a week, the
 * report for the team. Each is skipped when what it needs isn't there (the
 * site's own fetch for the links, a public address for the speed, Search
 * Console for the rankings), and each fits the call's time or carries on in
 * the next call.
 */

/** Our pages read at once. */
const LINK_CONCURRENCY = 6;
const LINK_TIMEOUT_MS = 8000;
const LINK_MAX_BYTES = 1_500_000;
/** Time kept back when the links step stops for time. */
const LINK_MARGIN_MS = 3000;
/** Search Console by day isn't started with less time left than this. */
const RANKINGS_MIN_MS = 6000;
/** An email isn't started with less time left than this. */
const EMAIL_MIN_MS = 2500;

/** Addresses of the site that are no page to check for links: signed-in areas, sign-in forms, search results. */
const NOT_CHECKED = [...PRIVATE_PATHS, "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/docs/search", "/a/", "/m/", "/get/", "/contracts/", "/link-community", "/connect/", "/team/", "/confirm-email"];

export function linkCheckable(path: string): boolean {
  return !NOT_CHECKED.some((p) => path === p.replace(/\/$/, "") || path.startsWith(p.endsWith("/") ? p : `${p}/`));
}

/** A page of ours as a visitor gets it: its status and (for a page) its HTML; redirects aren't followed (they aren't broken). */
async function readOwn(deps: SeoBotDeps, url: string, timeoutMs: number, body: boolean): Promise<{ status: number; html: string }> {
  try {
    const response = await deps.siteFetch!(url, { headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml" }, redirect: "manual", signal: AbortSignal.timeout(timeoutMs) });
    if (!body || response.status !== 200 || !/html/i.test(response.headers.get("content-type") ?? "text/html")) {
      await response.body?.cancel().catch(() => undefined);
      return { status: response.status, html: "" };
    }
    const text = await response.text();
    return { status: 200, html: text.slice(0, LINK_MAX_BYTES) };
  } catch {
    return { status: 0, html: "" };
  }
}

/** The pages the links step reads: the sitemap's, the higher priority first, at most `count`. */
function linkPagesOf(facts: readonly SeoPageFacts[], count: number): SeoPageFacts[] {
  return facts
    .map((fact, index) => ({ fact, index }))
    .sort((a, b) => b.fact.priority - a.fact.priority || a.index - b.index)
    .slice(0, Math.max(0, count))
    .map((x) => x.fact);
}

/** (4) The links. True when done. */
export async function linksStep(deps: SeoBotDeps, run: SeoRun, setting: SeoBotSetting, left: () => number, now: Date, automation?: SeoAutomationSetting): Promise<boolean> {
  const facts = run.facts ?? [];
  if (!deps.siteFetch || setting.linkPages <= 0 || !facts.length) {
    run.stage = "speed";
    return true;
  }
  const pages = linkPagesOf(facts, setting.linkPages);
  const known = new Set(facts.map((f) => linkKey(f.lang, f.path)));
  const progress: SeoLinkProgress = run.progress?.links ?? startLinks(pages.length);
  if (!run.progress?.links) {
    // Addresses Search Console still shows that aren't in the sitemap: checked like a link to them.
    for (const row of run.keywords?.gsc ?? []) {
      if (known.has(linkKey(row.lang, row.path)) || !linkCheckable(row.path)) continue;
      const linked = row.lang === "en" ? row.path : `/${row.lang}${row.path === "/" ? "" : row.path}`;
      progress.others[linked] ??= { from: ["Search Console"], pages: 0 };
    }
  }
  const save = () => {
    run.progress = { ...run.progress, links: progress };
    run.summary.progress = { stage: "links", done: progress.done, total: progress.total };
  };
  const startedAt = progress.done;
  while (progress.done < pages.length) {
    if (progress.done > startedAt && left() < LINK_MARGIN_MS + LINK_TIMEOUT_MS / 2) {
      save();
      return false;
    }
    const batch = pages.slice(progress.done, progress.done + LINK_CONCURRENCY);
    const timeout = Math.max(2000, Math.min(LINK_TIMEOUT_MS, left() - LINK_MARGIN_MS));
    const read = await Promise.all(batch.map((page) => readOwn(deps, page.url, timeout, true)));
    batch.forEach((page, i) => {
      const { status, html } = read[i]!;
      if (status === 0 || status >= 400) progress.failed.push({ path: page.path, lang: page.lang, status });
      else if (html) addPageLinks(progress, page, html, deps.base, known, linkCheckable);
    });
    progress.done += batch.length;
  }
  // The addresses outside the sitemap that pages link to: the most linked first, a few a run.
  const checked = (progress.checked ??= {});
  const queue = Object.entries(progress.others)
    .filter(([linked]) => checked[linked] === undefined)
    .sort((a, b) => b[1].pages - a[1].pages || a[0].localeCompare(b[0]))
    .slice(0, Math.max(0, MAX_OTHERS_CHECKED - Object.keys(checked).length))
    .map(([linked]) => linked);
  for (let i = 0; i < queue.length; i += LINK_CONCURRENCY) {
    if (i > 0 && left() < LINK_MARGIN_MS + LINK_TIMEOUT_MS / 2) {
      save();
      return false;
    }
    const batch = queue.slice(i, i + LINK_CONCURRENCY);
    const timeout = Math.max(2000, Math.min(LINK_TIMEOUT_MS, left() - LINK_MARGIN_MS));
    const statuses = await Promise.all(batch.map((linked) => readOwn(deps, `${deps.base}${linked === "/" ? "" : linked}`, timeout, false)));
    batch.forEach((linked, n) => (checked[linked] = statuses[n]!.status));
  }
  // 282 Not one of our pages could be read: the check failed (the requests never reached the
  // site, or all were refused alike), not every page broken. No report from it, and a note says why.
  if (pages.length >= LINK_CONCURRENCY && progress.failed.length >= pages.length) {
    const why = [...new Set(progress.failed.map((f) => (f.status === 0 ? "no answer" : `HTTP ${f.status}`)))].slice(0, 3).join(", ");
    run.summary.notes.push(`The link check couldn't read any of our pages (${why}), so it reported nothing this run.`);
    run.summary.progress = null;
    run.progress = { ...run.progress, links: undefined };
    run.stage = "speed";
    return true;
  }
  const redirects = await deps.store.listSeoRedirects().catch(() => []);
  const read = new Set(pages.map((p) => linkKey(p.lang, p.path)));
  run.links = linkReport({ progress, facts, read, redirects, now });
  // 280 Added by the bot when Admin › SEO › Settings › Automation says so (else only suggested, added with a click).
  if (automation?.redirects === "auto") {
    const added = await addSuggestedRedirects(deps, run, redirects, automation, now);
    if (added) run.summary.notes.push(`${added} redirect${added === 1 ? "" : "s"} added from the link check.`);
  }
  run.summary.brokenLinks = run.links.broken.length;
  run.summary.orphans = run.links.orphans.length;
  run.summary.progress = null;
  run.progress = { ...run.progress, links: undefined };
  run.stage = "speed";
  return true;
}

/** 280 How close a suggested redirect must be to be added without the team: closer than a suggestion. */
export const AUTO_REDIRECT_MIN_SCORE = 0.75;
/** At most this many redirects added a run. */
export const AUTO_REDIRECTS_A_RUN = 10;

/**
 * 280 The link check's closest redirect suggestions, added by the bot: an old
 * address answering 404 to the page it most likely means, never from a live
 * page, a private area, a path the bot must never touch or one that would go
 * round in a circle. Each one in the audit log, removable in Redirects.
 */
async function addSuggestedRedirects(deps: SeoBotDeps, run: SeoRun, existing: readonly SeoRedirect[], automation: SeoAutomationSetting, now: Date): Promise<number> {
  const live = new Set((run.facts ?? []).map((f) => linkKey(f.lang, f.path)));
  const list = [...existing];
  let added = 0;
  for (const s of run.links?.redirects ?? []) {
    if (added >= AUTO_REDIRECTS_A_RUN) break;
    if (s.score < AUTO_REDIRECT_MIN_SCORE || !automation.langs.includes(s.lang)) continue;
    if (automation.neverPaths.some((rule) => pathMatches(rule, s.fromPath) || pathMatches(rule, s.toPath))) continue;
    const candidate = { id: 0, fromPath: s.fromPath, toPath: s.toPath, lang: s.lang, code: 301 as const, note: "Added by the SEO bot from the link check" };
    const refusal = redirectRefusal(list, candidate, { allowed: (path) => path.startsWith("/") && linkCheckable(path), live: (lang, path) => live.has(linkKey(lang, path)) });
    if (refusal) continue;
    const saved = await deps.store.saveSeoRedirect({ ...candidate, hits: 0, lastHitAt: null, createdAt: now, createdBy: BOT_ACTOR_NAME, updatedAt: now, updatedBy: BOT_ACTOR_NAME }).catch(() => null);
    if (!saved) continue;
    list.push(saved);
    added += 1;
    await deps.store
      .createAuditEntry({
        at: now,
        actorId: null,
        actorEmail: BOT_ACTOR_NAME,
        action: "seo.redirect_add",
        targetType: "seo_redirect",
        targetId: String(saved.id),
        clientId: null,
        summary: `Redirect added by the SEO bot: ${langAddress(saved.lang, saved.fromPath)} → ${saved.toPath} (301)`.slice(0, 500),
        changes: { before: null, after: { fromPath: saved.fromPath, toPath: saved.toPath, lang: saved.lang } },
      })
      .catch(() => undefined);
  }
  if (added) run.links!.redirects = run.links!.redirects.filter((s) => !list.some((r) => r.fromPath === s.fromPath && (r.lang === s.lang || r.lang === "all")));
  return added;
}

/**
 * (5) A few pages' speed. PageSpeed Insights takes 10 to 30 seconds a page:
 * in the app the checks go on after the call has answered (`background`), each
 * saved as it comes; without it (tests) they run within the call's time.
 */
export async function speedStep(deps: SeoBotDeps, run: SeoRun, setting: SeoBotSetting, left: () => number, now: Date): Promise<void> {
  run.stage = "rankings";
  if (!deps.speedFetch || setting.speedPages <= 0 || !speedCheckable(deps.base)) return;
  const checked = await deps.store.listSeoSpeed();
  const due = speedDue(run.facts ?? [], checked, now, Math.min(setting.speedPages, 20));
  if (!due.length) return;
  const key = (deps.env ?? process.env).PAGESPEED_API_KEY?.trim() || null;
  const nowFn = deps.now ?? (() => new Date());
  const work = () => checkSpeedOf(deps.store, deps.speedFetch!, due, { key, timeoutMs: SPEED_TIMEOUT_MS, now: nowFn });
  run.summary.speedChecked = (run.summary.speedChecked ?? 0) + due.length;
  if (deps.background) {
    deps.background(async () => {
      try {
        await work();
      } catch (error) {
        console.error("[seo] speed", error instanceof Error ? error.message : String(error));
      }
    });
    return;
  }
  await checkSpeedOf(deps.store, deps.speedFetch, due, { key, timeoutMs: Math.max(1000, Math.min(SPEED_TIMEOUT_MS, left() - 1500)), now: nowFn });
}

/** (6) Search Console by day: the last days again, or 90 days the first time. True when done (or not connected). */
export async function rankingsStep(deps: SeoBotDeps, run: SeoRun, left: () => number, now: Date): Promise<boolean> {
  const connection = await gscSetting(deps.store);
  const client = gscClient(deps.env);
  if (!connection?.property || !client || !deps.encryptionKey || connection.lastError) {
    run.stage = "report";
    return true;
  }
  if (left() < RANKINGS_MIN_MS) return false;
  run.stage = "report";
  try {
    const to = dayOf(now);
    const any = await deps.store.listSeoRankDays({ from: addDays(to, -KEEP_DAYS), to, totals: true, limit: 1 });
    const from = addDays(to, -(any.length ? RECENT_DAYS : FIRST_DAYS));
    const token = await accessToken(client, decryptSetting("seoGsc", connection.refreshTokenEncrypted, deps.encryptionKey()), deps.googleFetch ?? fetch);
    const rows = await searchByDay(token, connection.property, deps.base, from, to, deps.googleFetch ?? fetch);
    await deps.store.saveSeoRankDays(rows);
    await deps.store.deleteSeoRankDaysBefore(addDays(to, -KEEP_DAYS));
  } catch (error) {
    run.summary.notes.push(`Search Console by day: ${(error instanceof Error ? error.message : String(error)).slice(0, 160)}`);
  }
  return true;
}

/** (7) Once a week, the report, and its email to each team member it's for. True when done. */
export async function reportStep(deps: SeoBotDeps, run: SeoRun, setting: SeoBotSetting, left: () => number, now: Date): Promise<boolean> {
  const week = weekOf(now);
  let report = await deps.store.getSeoReport(week);
  if (!report) {
    report = { week, createdAt: now, data: await buildWeeklyReport(deps.store, now), emailedTo: [], emailDone: false };
    await deps.store.saveSeoReport(report);
  }
  if (!report.emailDone) {
    const to = setting.weeklyEmail && deps.recipients && deps.sendReport ? await deps.recipients() : [];
    const optOut = new Set(setting.reportOptOut.map((e) => e.toLowerCase()));
    const pending = to.map((e) => e.toLowerCase()).filter((e) => !optOut.has(e) && !report!.emailedTo.includes(e));
    for (const email of pending) {
      if (left() < EMAIL_MIN_MS) {
        await deps.store.saveSeoReport(report);
        return false;
      }
      try {
        await deps.sendReport!(email, {
          week_from: report.data.from,
          week_to: report.data.to,
          score: reportScoreLine(report.data),
          summary: reportText(report.data),
          report_url: `${(deps.adminUrl ?? deps.base).replace(/\/+$/, "")}/admin/seo`,
        });
      } catch (error) {
        console.error("[seo] weekly report email", error instanceof Error ? error.message : String(error));
      }
      // Tried once: a failed email isn't sent again and again.
      report.emailedTo.push(email);
    }
    report.emailDone = true;
    await deps.store.saveSeoReport(report);
  }
  return true;
}
