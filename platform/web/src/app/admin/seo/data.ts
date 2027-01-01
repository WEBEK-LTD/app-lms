import "server-only";
import type { Lang } from "@/i18n/config";
import type { DataStore } from "@/lib/data/store";
import { FIXABLE, ISSUE_WEIGHT } from "@/lib/seo-bot/audit";
import { hasOwnText } from "@/lib/seo-bot/fields";
import { pageKind, sitemapPages } from "@/lib/seo-bot/pages";
import { withOverrides } from "@/lib/seo-bot/plan";
import { addDays } from "@/lib/seo-bot/rankings";
import { siteUrl } from "@/lib/seo";
import type { SeoIssue, SeoOverride, SeoPageFacts, SeoRun, SeoRunListItem, SeoSpeed } from "@/lib/seo-bot/types";

/** 277 What Admin › SEO's Pages, Overview and Speed read: the latest audit's pages with their overrides, issues and speed. */

export const pageKey = (lang: Lang, path: string) => `${lang}:${path}`;

export interface PageRow {
  path: string;
  lang: Lang;
  url: string;
  kind: string;
  priority: number;
  /** What it shows now (with its override); empty when no audit has read it yet. */
  title: string;
  description: string;
  known: boolean;
  override: SeoOverride | null;
  issues: SeoIssue[];
  /** What its issues cost its score. */
  cost: number;
  mobile: SeoSpeed | null;
  desktop: SeoSpeed | null;
  inbound: number | null;
}

export interface PagesData {
  run: SeoRun | null;
  rows: PageRow[];
}

/** Every page of the latest audit (or of the sitemap, before the first audit), with what the admin shows of it. */
export async function pagesData(store: DataStore): Promise<PagesData> {
  const [run, overrides, speed, linksRun] = await Promise.all([store.latestSeoRunWith("audit"), store.listSeoOverrides(), store.listSeoSpeed(), store.latestSeoRunWith("links")]);
  const byKey = new Map(overrides.map((o) => [pageKey(o.lang, o.path), o]));
  let facts: SeoPageFacts[] = run?.facts?.length ? withOverrides(run.facts, byKey) : [];
  let known = true;
  if (!facts.length) {
    known = false;
    const pages = await sitemapPages(store, siteUrl(), new Date()).catch(() => []);
    facts = pages.map((p) => ({ ...p, kind: pageKind(p.path), title: "", description: "", builtInTitle: "", builtInDescription: "", canonical: true, hreflang: true, jsonLd: true, summary: null, distinguish: [], primaryKeyword: null, langMissing: false }));
  }
  const issues = new Map<string, SeoIssue[]>();
  for (const issue of run?.audit?.issues ?? []) issues.set(pageKey(issue.lang, issue.path), [...(issues.get(pageKey(issue.lang, issue.path)) ?? []), issue]);
  const speedOf = new Map(speed.map((s) => [`${s.strategy}:${pageKey(s.lang, s.path)}`, s]));
  const inbound = linksRun?.links?.inbound ?? null;
  const rows = facts.map((f): PageRow => {
    const key = pageKey(f.lang, f.path);
    const list = issues.get(key) ?? [];
    return {
      path: f.path,
      lang: f.lang,
      url: f.url,
      kind: f.kind,
      priority: f.priority,
      title: f.title,
      description: f.description,
      known,
      override: byKey.get(key) ?? null,
      issues: list,
      cost: list.reduce((n, i) => n + ISSUE_WEIGHT[i.type], 0),
      mobile: speedOf.get(`mobile:${key}`) ?? null,
      desktop: speedOf.get(`desktop:${key}`) ?? null,
      inbound: inbound ? (inbound[key] ?? 0) : null,
    };
  });
  return { run, rows };
}

export const KIND_LABEL: Record<string, string> = {
  home: "Home",
  page: "Page",
  solution: "Solution",
  doc: "Documentation",
  template: "Template",
  designer: "Designer",
  compare: "Comparison",
  story: "Studio story",
  demo: "Demo",
  legal: "Legal",
};

const scoreOf = (run: SeoRunListItem) => run.summary.scoreAfter ?? run.summary.scoreBefore;

/** The health score each day (the day's last run), from the first run to the last. */
export function scoreTrend(runs: readonly SeoRunListItem[]): { days: string[]; values: (number | null)[] } {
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

/** The Pages list's filters. */
export const STATES = { edited: "Text set", team: "Team's text", locked: "Locked", hidden: "Hidden from search", unlisted: "Out of the sitemap" } as const;
export type State = keyof typeof STATES;
export const ISSUE_FILTERS = { any: "With issues", fixable: "The bot can fix", team: "For the team", none: "No issues" } as const;
export type IssueFilter = keyof typeof ISSUE_FILTERS;

export function matchesState(row: PageRow, state: State): boolean {
  const o = row.override;
  switch (state) {
    case "edited":
      return hasOwnText(o);
    case "team":
      return o?.source === "team" && hasOwnText(o);
    case "locked":
      return Boolean(o?.locked);
    case "hidden":
      return Boolean(o?.noindex);
    case "unlisted":
      return Boolean(o?.noSitemap);
  }
}

export function matchesIssues(row: PageRow, filter: IssueFilter): boolean {
  if (filter === "none") return row.issues.length === 0;
  if (filter === "fixable") return row.issues.some((i) => FIXABLE.has(i.type));
  if (filter === "team") return row.issues.some((i) => !FIXABLE.has(i.type));
  return row.issues.length > 0;
}
