import { LANG_INFO } from "@/i18n/config";
import { DESC_MAX, DESC_MIN, normalize, textLength, TITLE_MAX, TITLE_MIN } from "./text";
import type { SeoAuditResult, SeoIssue, SeoIssueType, SeoPageFacts } from "./types";

/**
 * 269 Admin › SEO › Audit: the checks over every page of the website's
 * sitemap, in each language. Titles of 30 to 60 characters, descriptions of
 * 70 to 160, none the same as another page's in its language, a canonical
 * address and hreflang, structured data, a main heading where the data says
 * it, and each language's own version. A health score of 0 to 100.
 */

export const ISSUE_LABEL: Record<SeoIssueType, string> = {
  title_missing: "Title missing",
  title_short: "Title too short",
  title_long: "Title too long",
  desc_missing: "Description missing",
  desc_short: "Description too short",
  desc_long: "Description too long",
  title_duplicate: "Same title as another page",
  desc_duplicate: "Same description as another page",
  canonical_missing: "Canonical address missing",
  hreflang_missing: "Language links (hreflang) missing",
  jsonld_missing: "Structured data (JSON-LD) missing",
  h1_missing: "Main heading (H1) missing",
  lang_missing: "Language version missing (shows English)",
};

/** What each problem costs a page's score (out of 100). */
export const ISSUE_WEIGHT: Record<SeoIssueType, number> = {
  title_missing: 40,
  desc_missing: 25,
  title_long: 10,
  title_short: 10,
  desc_long: 8,
  desc_short: 8,
  title_duplicate: 12,
  desc_duplicate: 10,
  canonical_missing: 15,
  hreflang_missing: 10,
  jsonld_missing: 5,
  h1_missing: 10,
  lang_missing: 10,
};

/** The problems the bot fixes by itself (the others are for the team). */
export const FIXABLE: ReadonlySet<SeoIssueType> = new Set(["title_missing", "title_short", "title_long", "desc_missing", "desc_short", "desc_long", "title_duplicate", "desc_duplicate"]);

/** Which page of a group with the same text keeps it: the higher sitemap priority, then the first in the sitemap. */
function keeperOf(group: SeoPageFacts[]): SeoPageFacts {
  return group.reduce((best, page) => (page.priority > best.priority ? page : best), group[0]!);
}

/** Pages whose text is the same as a page's of higher priority in their language, with that page. */
export function duplicates(facts: readonly SeoPageFacts[], field: "title" | "description"): Map<SeoPageFacts, SeoPageFacts> {
  const groups = new Map<string, SeoPageFacts[]>();
  for (const page of facts) {
    const text = normalize(page[field], page.lang);
    if (!text) continue;
    const key = `${page.lang}:${text}`;
    groups.set(key, [...(groups.get(key) ?? []), page]);
  }
  const out = new Map<SeoPageFacts, SeoPageFacts>();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const keeper = keeperOf(group);
    for (const page of group) if (page !== keeper) out.set(page, keeper);
  }
  return out;
}

/** Every problem of every page. */
export function auditIssues(facts: readonly SeoPageFacts[]): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const add = (page: SeoPageFacts, type: SeoIssueType, detail: string) => issues.push({ type, path: page.path, lang: page.lang, detail });
  const sameTitle = duplicates(facts, "title");
  const sameDescription = duplicates(facts, "description");
  for (const page of facts) {
    const t = textLength(page.title.trim());
    if (!t) add(page, "title_missing", "No title");
    else if (t < TITLE_MIN) add(page, "title_short", `${t} characters (at least ${TITLE_MIN})`);
    else if (t > TITLE_MAX) add(page, "title_long", `${t} characters (at most ${TITLE_MAX})`);
    const d = textLength(page.description.trim());
    if (!d) add(page, "desc_missing", "No description");
    else if (d < DESC_MIN) add(page, "desc_short", `${d} characters (at least ${DESC_MIN})`);
    else if (d > DESC_MAX) add(page, "desc_long", `${d} characters (at most ${DESC_MAX})`);
    const titleTwin = sameTitle.get(page);
    if (titleTwin) add(page, "title_duplicate", `Same as ${titleTwin.path}`);
    const descTwin = sameDescription.get(page);
    if (descTwin) add(page, "desc_duplicate", `Same as ${descTwin.path}`);
    if (!page.canonical) add(page, "canonical_missing", "No canonical address");
    if (!page.hreflang) add(page, "hreflang_missing", "No links to the other languages");
    if (!page.jsonLd) add(page, "jsonld_missing", "No structured data");
    if (page.h1 !== undefined && !page.h1?.trim()) add(page, "h1_missing", "No main heading");
    if (page.langMissing) add(page, "lang_missing", `The ${LANG_INFO[page.lang].name} page shows the English text`);
  }
  return issues;
}

/** The site's health: each page's 100 less what its problems cost, averaged. */
export function healthScore(facts: readonly SeoPageFacts[], issues: readonly SeoIssue[]): number {
  if (!facts.length) return 100;
  const cost = new Map<string, number>();
  for (const issue of issues) {
    const key = `${issue.lang}:${issue.path}`;
    cost.set(key, (cost.get(key) ?? 0) + ISSUE_WEIGHT[issue.type]);
  }
  const total = facts.reduce((sum, page) => sum + Math.max(0, 100 - (cost.get(`${page.lang}:${page.path}`) ?? 0)), 0);
  return Math.round(total / facts.length);
}

export function runAudit(facts: readonly SeoPageFacts[], now: Date): SeoAuditResult {
  const issues = auditIssues(facts);
  const counts: Partial<Record<SeoIssueType, number>> = {};
  for (const issue of issues) counts[issue.type] = (counts[issue.type] ?? 0) + 1;
  return { at: now.toISOString(), score: healthScore(facts, issues), pages: facts.length, issues, counts };
}
