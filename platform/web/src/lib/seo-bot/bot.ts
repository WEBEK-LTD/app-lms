import { randomUUID } from "node:crypto";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import type { DataStore } from "../data/store";
import { decryptSetting } from "../settings/platform";
import { runAudit } from "./audit";
import { PoliteFetcher, type Fetcher } from "./fetcher";
import { emptyOverride, FIELD_LABEL, fieldValue, isEmptyOverride, withFieldValue } from "./fields";
import { accessToken, gscClient, searchAnalytics, type Fetch } from "./gsc";
import { competitorPhrases, detectLang, mapKeywords, readPage } from "./keywords";
import { markMissingLanguages } from "./languages";
import { clearSeoOverrideCache } from "./overrides";
import { blockKey, planChanges, withOverrides, type PlannedChange } from "./plan";
import { gscSetting, saveGscSetting, seoBotSetting } from "./settings";
import { automationAllows, runEveryMs } from "./site-apply";
import { defaultSeoSiteSettings, settingsFromRows, type SeoAutomationSetting } from "./site-settings";
import type { SpeedFetch } from "./speed";
import { linksStep, rankingsStep, reportStep, speedStep } from "./stages";
import { searchSuggestions } from "./suggest";
import { squash } from "./text";
import type { SeoChange, SeoOverride, SeoPageFacts, SeoRun, SeoRunListItem, SeoRunProgress, SeoRunSummary } from "./types";

/**
 * 269 The SEO bot. A run goes in steps, each saved, so a call that runs out
 * of its time leaves the rest to the next call: (1) the audit of every
 * sitemap page, (2) the keywords (Search Console when connected, the
 * competitors' public pages within the page budget, Google's suggestions
 * when switched on), (3) the changes, each logged with what it replaced and
 * undoable, then the audit again. Paused, it checks and reads keywords and
 * changes nothing. The schedule starts a run once a day (and finishes one
 * left halfway); Run now starts one at once.
 */

export const BOT_ACTOR = "SEO bot";

/** 280 The bot's automation settings (Admin › SEO › Settings), read now; null when the database didn't give them. */
export async function readAutomation(store: DataStore): Promise<SeoAutomationSetting | null> {
  try {
    return settingsFromRows(await store.listSeoSettings()).automation;
  } catch {
    return null;
  }
}
/** The schedule starts a new run when the last one is this old. */
export const RUN_EVERY_MS = 20 * 3_600_000;
/**
 * A run still "running" after this long is left, and a new one starts.
 * 276 As long as the schedule's gap: a run that needs more calls than a few
 * hours give carries on until it's done, instead of staying "running" with
 * nothing working on it until the next day's run.
 */
const STALE_RUN_MS = RUN_EVERY_MS;
/** Time kept back for saving when a step stops for time. */
const SAVE_MARGIN_MS = 1500;
/** A competitor page isn't started with less time left than this (its timeout and the gap before it). */
const PAGE_MARGIN_MS = 9000;

export interface SeoBotDeps {
  store: DataStore;
  now?: () => Date;
  /** The site's public address (lib/seo.ts siteUrl). */
  base: string;
  /** The pages and their facts (lib/seo-bot/pages.ts); tests give their own. */
  pages: (store: DataStore, base: string, now: Date) => Promise<{ lang: Lang; path: string; url: string; priority: number }[]>;
  facts: (store: DataStore, page: { lang: Lang; path: string; url: string; priority: number }, now: Date) => Promise<SeoPageFacts | null>;
  /** For Search Console's refresh token. */
  encryptionKey?: () => Buffer;
  /** Competitors' pages (the checked fetch by default). */
  fetcher?: Fetcher;
  /** Google's APIs (Search Console, suggestions). */
  googleFetch?: Fetch;
  env?: Record<string, string | undefined>;
  /** Pages to rebuild after a change (Next's revalidatePath in the app). */
  revalidate?: (paths: string[]) => void;
  sleep?: (ms: number) => Promise<void>;
  /** Milliseconds since some start, for the time budget. */
  clock?: () => number;
  /** 277 Our own pages, for the links step (the plain fetch in the app); without it there's no links step. */
  siteFetch?: Fetcher;
  /** 277 Google PageSpeed Insights; without it there's no speed step. */
  speedFetch?: SpeedFetch;
  /** 277 Work that goes on after the call has answered (Next's `after` in the app); without it, it's done within the call. */
  background?: (work: () => Promise<void>) => void;
  /** 277 The team members the weekly report is emailed to (those with `seo.manage`), and how it's sent. */
  recipients?: () => Promise<string[]>;
  sendReport?: (to: string, values: Record<string, string>) => Promise<void>;
  /** 277 The admin's address for the report's link (the site's by default). */
  adminUrl?: string;
}

export interface SeoBotStep {
  run: SeoRunListItem | null;
  /** More to do: call again. */
  more: boolean;
  /** Why nothing ran. */
  idle?: "ran_recently";
}

const emptySummary = (): SeoRunSummary => ({ pages: 0, issues: 0, scoreBefore: null, scoreAfter: null, changes: 0, competitorPages: 0, gscRows: 0, paused: false, notes: [] });

export function listItem(run: SeoRun): SeoRunListItem {
  const { facts: _f, audit: _a, keywords: _k, links: _l, progress: _p, ...rest } = run;
  void _f;
  void _a;
  void _k;
  void _l;
  void _p;
  return rest;
}

const overrideKey = (lang: string, path: string) => `${lang}:${path}`;

/** The pages to rebuild after a change of a page: its address in its language. */
export function pathsToRebuild(changed: readonly { path: string; lang: Lang }[]): string[] {
  return [...new Set(changed.map((c) => localePath(c.lang, c.path)))];
}

/** The bot's changes its rules and its own clean-up read: the newest. */
const HISTORY = 1000;

/** Fields the team undid or set by hand (the bot leaves them alone; 299.1 not the ones it took back itself), and the pages that have a keyword from the bot already. */
async function history(store: DataStore): Promise<{ blocked: Set<string>; keyworded: Set<string> }> {
  const recent = await store.listSeoChanges({ offset: 0, limit: HISTORY });
  const blocked = new Set<string>();
  const keyworded = new Set<string>();
  for (const change of recent.items) {
    if (change.undoneAt && change.undoneBy === BOT_ACTOR) continue;
    if (change.undoneAt || change.runId === null) blocked.add(blockKey(change.lang, change.path, change.field));
    else if (change.reason === "keyword_gsc" || change.reason === "keyword_gap" || change.reason === "keyword_focus") keyworded.add(overrideKey(change.lang, change.path));
  }
  return { blocked, keyworded };
}

/** One line for the change log and the audit log. */
export function changeSummary(change: Pick<SeoChange, "path" | "lang" | "field" | "reason" | "keyword">): string {
  const where = `${change.path} (${LANG_INFO[change.lang].name})`;
  const why: Record<SeoChange["reason"], string> = {
    title_long: "shortened",
    title_short: "made longer with its keyword",
    title_missing: "written",
    title_duplicate: "made different from another page's",
    desc_long: "shortened",
    desc_short: "made longer from the page's own text",
    desc_missing: "written from the page's own text",
    desc_duplicate: "made different from another page's",
    keyword_gsc: `given the searched words "${change.keyword ?? ""}"`,
    keyword_gap: `given the competitors' words "${change.keyword ?? ""}"`,
    manual: "set by the team",
    keyword_focus: `given its focus keyword "${change.keyword ?? ""}"`,
  };
  return `${FIELD_LABEL[change.field]} of ${where} ${why[change.reason]}`;
}

/**
 * 299.1 Why a text the bot wrote no longer stands: it carries a competitor's
 * phrase (it wrote those until 25 December 2026), or it was made from a text
 * of the page's own that has changed since, and hides the new one (a longer
 * title written in code, an offer that ended). Null: it stands.
 */
export function outdated(change: Pick<SeoChange, "reason" | "field" | "beforeValue" | "beforeText">, page: Pick<SeoPageFacts, "builtInTitle" | "builtInDescription"> | undefined): string | null {
  if (change.reason === "keyword_gap") return "a competitor's words";
  if (!page || change.beforeValue !== null || (change.field !== "title" && change.field !== "description")) return null;
  const own = squash(change.field === "title" ? page.builtInTitle : page.builtInDescription).slice(0, 500);
  return own && squash(change.beforeText).slice(0, 500) !== own ? "made from the page's older text" : null;
}

/** 299.1 Takes the bot's own outdated texts back, before it plans: the newest standing change of each field first, until one that stands. A page the team set or locked is left alone. */
async function takeBack(store: DataStore, run: SeoRun, left: () => number, now: Date): Promise<{ taken: SeoChange[]; done: boolean }> {
  const pages = new Map((run.facts ?? []).map((f) => [overrideKey(f.lang, f.path), f]));
  const taken: SeoChange[] = [];
  const settled = new Set<string>();
  for (const change of (await store.listSeoChanges({ offset: 0, limit: HISTORY })).items) {
    if (change.undoneAt) continue;
    const field = blockKey(change.lang, change.path, change.field);
    if (settled.has(field)) continue;
    // Short of time: the next call goes on with the rest (at least one a call, so a run always moves on).
    if (taken.length && left() < SAVE_MARGIN_MS * 2) return { taken, done: false };
    const why = change.runId === null ? null : outdated(change, pages.get(overrideKey(change.lang, change.path)));
    const current = why ? await store.getSeoOverride(change.path, change.lang) : null;
    // A text that changed again since, or the team's own: left as it is.
    if (!why || !current || current.source === "team" || current.locked || !(await undoSeoChange(store, change.id, BOT_ACTOR, now)).ok) {
      settled.add(field);
      continue;
    }
    taken.push(change);
    await auditEntry(store, change, now, `Took back ${why}: ${changeSummary(change)}`, change.afterText, change.beforeValue ?? "(the page's own text)");
  }
  return { taken, done: true };
}

/** One row in the audit log for a text the bot changed or took back; a row that didn't save never stops the bot. */
async function auditEntry(store: DataStore, change: Pick<SeoChange, "path" | "lang" | "field">, now: Date, summary: string, before: string, after: string): Promise<void> {
  try {
    await store.createAuditEntry({
      at: now,
      actorId: null,
      actorEmail: BOT_ACTOR,
      action: "seo.bot_change",
      targetType: "seo_page",
      targetId: overrideKey(change.lang, change.path).slice(0, 64),
      clientId: null,
      summary: summary.slice(0, 500),
      changes: { before: { [change.field]: before }, after: { [change.field]: after } },
    });
  } catch (error) {
    console.error("[seo] audit entry", error instanceof Error ? error.message : String(error));
  }
}

/** Writes the planned changes: each override, its log row and its audit entry. */
async function applyChanges(store: DataStore, run: SeoRun, planned: readonly PlannedChange[], now: Date): Promise<SeoChange[]> {
  const written: SeoChange[] = [];
  for (const plan of planned) {
    const current = await store.getSeoOverride(plan.path, plan.lang);
    // 277 A page the team locked (or whose texts are the team's) is never changed.
    if (current?.source === "team" || current?.locked) continue;
    const beforeValue = current?.[plan.field] ?? null;
    const next: SeoOverride = {
      ...(current ?? emptyOverride(plan.path, plan.lang, BOT_ACTOR, now)),
      source: "bot",
      updatedAt: now,
      updatedBy: BOT_ACTOR,
      [plan.field]: plan.value,
    };
    await store.saveSeoOverride(next);
    const change = await store.addSeoChange({
      runId: run.id,
      path: plan.path,
      lang: plan.lang,
      field: plan.field,
      beforeValue,
      afterValue: plan.value,
      beforeText: plan.before.slice(0, 500),
      afterText: plan.value.slice(0, 500),
      reason: plan.reason,
      keyword: plan.keyword?.slice(0, 120) ?? null,
      createdAt: now,
      createdBy: BOT_ACTOR,
      undoneAt: null,
      undoneBy: null,
    });
    written.push(change);
    await auditEntry(store, plan, now, changeSummary(change), plan.before, plan.value);
  }
  return written;
}

/**
 * One call's share of the bot's work, within `budgetMs`. The schedule
 * (`trigger: "schedule"`) finishes a run left halfway or starts one when
 * the last is a day old; Run now (`manual`) finishes the running one or
 * starts one at once.
 */
export async function stepSeoBot(deps: SeoBotDeps, options: { trigger: SeoRun["trigger"]; actor: string; budgetMs: number }): Promise<SeoBotStep> {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());
  const clock = deps.clock ?? (() => performance.now());
  const started = clock();
  const left = () => options.budgetMs - (clock() - started);

  let run = await store.latestSeoRunWith("any");
  const age = run ? now().getTime() - run.startedAt.getTime() : Infinity;
  const resumable = run && run.status === "running" && age < STALE_RUN_MS;
  // 280 How often a run starts is Admin › SEO › Settings' (once a day unless set).
  const automation = (await readAutomation(store)) ?? defaultSeoSiteSettings().automation;
  if (!resumable) {
    if (options.trigger === "schedule" && run && run.status !== "running" && age < runEveryMs(automation)) return { run: listItem(run), more: false, idle: "ran_recently" };
    if (run && run.status === "running") {
      run.status = "failed";
      run.finishedAt = now();
      run.summary.notes.push("Left unfinished; a new run started.");
      await store.saveSeoRun(run);
    }
    run = {
      id: randomUUID(),
      trigger: options.trigger,
      startedBy: options.actor,
      startedAt: now(),
      finishedAt: null,
      status: "running",
      stage: "audit",
      summary: emptySummary(),
      facts: [],
      audit: null,
      keywords: null,
      links: null,
      progress: { factsDone: 0 },
    };
    await store.saveSeoRun(run);
  }
  const current = run!;
  try {
    const setting = await seoBotSetting(store);
    while (current.stage !== "done") {
      if (left() < SAVE_MARGIN_MS) break;
      if (current.stage === "audit") {
        const done = await auditStep(deps, current, left, now());
        if (!done) break;
      } else if (current.stage === "keywords") {
        const done = await keywordStep(deps, current, setting, left, now());
        if (!done) break;
      } else if (current.stage === "apply") {
        const done = await applyStep(deps, current, setting, automation, left, now());
        if (!done) break;
      } else if (current.stage === "links") {
        const done = await linksStep(deps, current, setting, left, now(), automation);
        if (!done) break;
      } else if (current.stage === "speed") {
        await speedStep(deps, current, setting, left, now());
      } else if (current.stage === "rankings") {
        const done = await rankingsStep(deps, current, left, now());
        if (!done) break;
      } else if (current.stage === "report") {
        const done = await reportStep(deps, current, setting, left, now());
        if (!done) break;
        current.stage = "done";
        current.status = "done";
        current.finishedAt = now();
        current.summary.progress = null;
      }
      await store.saveSeoRun(current);
    }
    await store.saveSeoRun(current);
    if (current.stage === "done") await store.deleteSeoRunsBefore(new Date(now().getTime() - 60 * 86_400_000), 30).catch(() => 0);
    return { run: listItem(current), more: current.stage !== "done" };
  } catch (error) {
    current.status = "failed";
    current.finishedAt = now();
    current.summary.notes.push(`Stopped: ${(error instanceof Error ? error.message : String(error)).slice(0, 200)}`);
    await store.saveSeoRun(current);
    throw error;
  }
}

/** (1) The pages' facts, in parts, then the audit. True when done. */
async function auditStep(deps: SeoBotDeps, run: SeoRun, left: () => number, now: Date): Promise<boolean> {
  const pages = await deps.pages(deps.store, deps.base, now);
  const facts = run.facts ?? [];
  const from = run.progress?.factsDone ?? 0;
  let index = from;
  while (index < pages.length) {
    // At least one page a call, so a run always moves on.
    if (index > from && left() < SAVE_MARGIN_MS * 2) {
      run.facts = facts;
      run.progress = { ...run.progress, factsDone: index, factsTotal: pages.length };
      run.summary.progress = { stage: "audit", done: index, total: pages.length };
      return false;
    }
    const fact = await deps.facts(deps.store, pages[index]!, now);
    if (fact) facts.push(fact);
    index += 1;
  }
  run.facts = markMissingLanguages(facts);
  const overrides = new Map((await deps.store.listSeoOverrides()).map((o) => [overrideKey(o.lang, o.path), o]));
  const shown = withOverrides(run.facts, overrides);
  run.audit = runAudit(shown, now);
  run.summary.pages = run.audit.pages;
  run.summary.issues = run.audit.issues.length;
  run.summary.scoreBefore = run.audit.score;
  run.summary.scoreAfter = run.audit.score;
  run.summary.progress = null;
  run.progress = { competitorsDone: [], pagesRead: [], pagesSkipped: [] };
  run.stage = "keywords";
  return true;
}

/** (2) Search Console, the competitors' pages and the suggestions. True when done. */
async function keywordStep(deps: SeoBotDeps, run: SeoRun, setting: Awaited<ReturnType<typeof seoBotSetting>>, left: () => number, now: Date): Promise<boolean> {
  const progress: SeoRunProgress = run.progress ?? {};
  const googleFetch = deps.googleFetch ?? fetch;
  if (!progress.gscDone) {
    progress.gsc = [];
    progress.gscError = null;
    const connection = await gscSetting(deps.store);
    const client = gscClient(deps.env);
    if (connection && client && deps.encryptionKey) {
      try {
        if (!connection.property) throw new Error("No Search Console property for the site was found in the Google account.");
        const token = await accessToken(client, decryptSetting("seoGsc", connection.refreshTokenEncrypted, deps.encryptionKey()), googleFetch);
        progress.gsc = await searchAnalytics(token, connection.property, deps.base, now, googleFetch);
        if (connection.lastError) await saveGscSetting(deps.store, { ...connection, lastError: null }, BOT_ACTOR, now);
      } catch (error) {
        progress.gscError = (error instanceof Error ? error.message : String(error)).slice(0, 300);
        await saveGscSetting(deps.store, { ...connection, lastError: progress.gscError }, BOT_ACTOR, now).catch(() => undefined);
      }
    }
    progress.gscDone = true;
  }

  const polite = new PoliteFetcher({ fetcher: deps.fetcher, sleep: deps.sleep });
  const urls = [...new Map(setting.competitors.flatMap((c) => c.urls.map((url) => [url, c.name] as const))).entries()];
  const done = new Set(progress.competitorsDone ?? []);
  const read = progress.pagesRead ?? [];
  const skipped = progress.pagesSkipped ?? [];
  for (const [url, site] of urls) {
    if (done.size >= setting.pageBudget) break;
    if (done.has(url)) continue;
    if (left() < PAGE_MARGIN_MS) {
      run.progress = { ...progress, competitorsDone: [...done], pagesRead: read, pagesSkipped: skipped };
      return false;
    }
    done.add(url);
    const page = await polite.page(url);
    if (page.ok) read.push({ site, url, read: readPage(page.html) });
    else skipped.push({ url, why: page.why });
  }

  let suggestions: string[] = [];
  if (setting.suggestions && left() > 5000) {
    const seeds = (progress.gsc ?? []).filter((r) => r.lang === "en").slice(0, 3).map((r) => r.query);
    suggestions = await searchSuggestions(seeds.length ? seeds : ["app builder", "mobile app builder"], "en", googleFetch);
  }

  const competitors = competitorPhrases(read);
  const facts = withOverrides(run.facts ?? [], new Map((await deps.store.listSeoOverrides()).map((o) => [overrideKey(o.lang, o.path), o])));
  const { mapped, gap } = mapKeywords(
    [
      ...(progress.gsc ?? []).map((r) => ({ keyword: r.query, lang: r.lang, source: "gsc" as const })),
      ...competitors.map((p) => ({ keyword: p.phrase, lang: p.lang, source: "competitor" as const })),
      ...suggestions.map((s) => ({ keyword: s, lang: "en" as const, source: "suggest" as const })),
    ],
    facts,
  );
  run.keywords = {
    at: now.toISOString(),
    gsc: (progress.gsc ?? []).slice(0, 500),
    competitors,
    pages: read.slice(0, 60).map((p) => competitorPage(p.site, p.url, p.read)),
    gap: gap.slice(0, 200),
    mapped: mapped.slice(0, 800),
    suggestions,
    pagesRead: read.length,
    pagesSkipped: skipped.slice(0, 50),
    gscError: progress.gscError ?? null,
  };
  run.summary.competitorPages = read.length;
  run.summary.gscRows = run.keywords.gsc.length;
  run.progress = null;
  run.stage = "apply";
  return true;
}

/** (3) The changes (none while paused), then the audit again. True when done. */
async function applyStep(deps: SeoBotDeps, run: SeoRun, setting: Awaited<ReturnType<typeof seoBotSetting>>, automation: SeoAutomationSetting, left: () => number, now: Date): Promise<boolean> {
  const { store } = deps;
  const rebuild = (changed: readonly SeoChange[]) => {
    if (!changed.length) return;
    clearSeoOverrideCache();
    try {
      deps.revalidate?.(pathsToRebuild(changed));
    } catch (error) {
      console.error("[seo] revalidate", error instanceof Error ? error.message : String(error));
    }
  };
  run.summary.paused = setting.paused;
  if (setting.paused) {
    run.summary.notes.push("Paused: nothing was changed.");
  } else {
    // 299.1 Its own outdated texts first, so the pages' own words are what it works from.
    const { taken, done } = await takeBack(store, run, left, now);
    rebuild(taken);
    if (taken.length) run.summary.notes.push(`Took back ${taken.length} of its own older texts: those pages show their own words again.`);
    if (!done) return false;
    const overrides = new Map((await store.listSeoOverrides()).map((o) => [overrideKey(o.lang, o.path), o]));
    const facts = withOverrides(run.facts ?? [], overrides);
    const { blocked, keyworded } = await history(store);
    // 280 Only what Admin › SEO › Settings › Automation lets it change on its own.
    const planned = planChanges({ facts, overrides, keywords: run.keywords, blocked, keyworded, maxChanges: setting.maxChanges, allow: (change) => automationAllows(change, automation) });
    const written = await applyChanges(store, run, planned, now);
    run.summary.changes = written.length;
    rebuild(written);
    if (written.length || taken.length) {
      const after = withOverrides(run.facts ?? [], new Map((await store.listSeoOverrides()).map((o) => [overrideKey(o.lang, o.path), o])));
      run.audit = runAudit(after, now);
      run.summary.issues = run.audit.issues.length;
      run.summary.scoreAfter = run.audit.score;
    }
  }
  // 277 Then the links, the speed, Search Console by day and the week's report.
  run.stage = "links";
  return true;
}

/**
 * Undoes one change: the field goes back to what it was (the built-in text
 * when there was no override), and the bot leaves that field alone from
 * then on. Refused when the text changed again since (undo the newer change
 * first) or it was undone already.
 */
export async function undoSeoChange(store: DataStore, id: number, by: string, now: Date): Promise<{ ok: true; change: SeoChange } | { ok: false; error: string }> {
  const change = await store.getSeoChange(id);
  if (!change) return { ok: false, error: "That change isn't there." };
  if (change.undoneAt) return { ok: false, error: "That change was undone already." };
  const current = await store.getSeoOverride(change.path, change.lang);
  const value = fieldValue(current, change.field);
  if (value !== change.afterValue) return { ok: false, error: "The text changed again after this. Undo the newer change first." };
  if (!(await store.markSeoChangeUndone(id, by, now))) return { ok: false, error: "That change was undone already." };
  const next: SeoOverride = withFieldValue({ ...(current ?? emptyOverride(change.path, change.lang, by, now)), updatedAt: now, updatedBy: by }, change.field, change.beforeValue);
  if (isEmptyOverride(next)) await store.deleteSeoOverride(change.path, change.lang);
  else await store.saveSeoOverride(next);
  clearSeoOverrideCache();
  return { ok: true, change: { ...change, undoneAt: now, undoneBy: by } };
}

/** 277 A competitor page as kept for "us and them" by keyword: its texts, its language and a few headings. */
function competitorPage(site: string, url: string, read: { title: string; description: string; headings: { level: 1 | 2 | 3; text: string }[] }) {
  const headings = read.headings.slice(0, 8).map((h) => h.text.slice(0, 160));
  return { site, url, lang: detectLang(`${read.title} ${read.description} ${headings.join(" ")}`), title: read.title.slice(0, 200), description: read.description.slice(0, 300), headings };
}
