import "server-only";
import type { Lang } from "@/i18n/config";
import type { DataStore } from "@/lib/data/store";
import { ISSUE_WEIGHT } from "@/lib/seo-bot/audit";
import { pageKind, sitemapPages } from "@/lib/seo-bot/pages";
import { withOverrides } from "@/lib/seo-bot/plan";
import { siteUrl } from "@/lib/seo";
import type { SeoIssue, SeoOverride, SeoPageFacts, SeoRun, SeoSpeed } from "@/lib/seo-bot/types";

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
