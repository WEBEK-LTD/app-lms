import { LANG_INFO } from "@/i18n/config";
import { duplicates } from "./audit";
import { saysKeyword } from "./keywords";
import { humanize } from "./humanize";
import {
  BRAND,
  containsPhrase,
  DESC_MAX,
  DESC_MIN,
  descriptionFrom,
  descriptionWith,
  extendDescription,
  fitDescription,
  fitTitle,
  joinTitle,
  lengthenTitle,
  mentionsRegistration,
  normalize,
  squash,
  textLength,
  titleWith,
  TITLE_MAX,
  TITLE_MIN,
  uniqueTitle,
} from "./text";
import type { SeoChangeReason, SeoField, SeoGscRow, SeoKeywordData, SeoOverride, SeoPageFacts, SeoTextField } from "./types";

/**
 * 269 What the SEO bot changes, worked out from the pages' facts (with the
 * overrides already applied), the keywords and the history: first what's
 * wrong (missing, too long, too short), then duplicates within a language,
 * then keywords (Search Console's queries a page ranks for without saying
 * them, then the competitors' phrases none of our pages targets). Each
 * change keeps the length rules; a field the team undid, or set by hand,
 * is left alone.
 */

export interface PlannedChange {
  path: string;
  lang: SeoPageFacts["lang"];
  field: SeoTextField;
  value: string;
  before: string;
  reason: SeoChangeReason;
  keyword: string | null;
}

export interface PlanInput {
  facts: readonly SeoPageFacts[];
  overrides: ReadonlyMap<string, SeoOverride>;
  keywords: SeoKeywordData | null;
  /** `lang:path:field` the team undid (or set by hand): never changed by the bot. */
  blocked: ReadonlySet<string>;
  maxChanges: number;
  /** `lang:path` of pages that have a keyword from the bot already (not undone): one keyword a page, so titles don't fill up with them run after run. */
  keyworded?: ReadonlySet<string>;
  /** Search Console: least impressions for a query to count, and the positions worth working on. */
  minImpressions?: number;
  /** 280 Whether the bot may make a change on its own (Admin › SEO › Settings › Automation); every change when not given. */
  allow?: (change: Pick<PlannedChange, "path" | "lang" | "field" | "before" | "value">) => boolean;
}

const ORDER: Record<SeoChangeReason, number> = {
  title_missing: 0,
  desc_missing: 1,
  title_long: 2,
  desc_long: 3,
  title_duplicate: 4,
  desc_duplicate: 5,
  title_short: 6,
  desc_short: 7,
  keyword_gsc: 8,
  keyword_gap: 9,
  manual: 10,
  keyword_focus: 7.5,
};

export const blockKey = (lang: string, path: string, field: SeoField) => `${lang}:${path}:${field}`;

/** A text the bot may write: not empty, within the maximum, no registration details. */
function writable(field: SeoTextField, value: string | null | undefined): value is string {
  if (!value || !squash(value)) return false;
  if (textLength(value) > (field === "title" ? TITLE_MAX : DESC_MAX)) return false;
  return !mentionsRegistration(value);
}

/** The keyword a short title gets: 280 the team's focus keyword for the page, else its top Search Console query, else its own keyword, else what tells it apart. */
function primaryKeyword(page: SeoPageFacts, gsc: readonly SeoGscRow[], focus?: string | null): string | null {
  if (focus?.trim()) return focus.trim();
  const top = gsc.filter((r) => r.path === page.path && r.lang === page.lang && !containsPhrase(BRAND, r.query, page.lang)).sort((a, b) => b.impressions - a.impressions)[0];
  return top?.query ?? page.primaryKeyword ?? page.distinguish[0] ?? null;
}

export function planChanges(input: PlanInput): PlannedChange[] {
  const gsc = input.keywords?.gsc ?? [];
  const changes: PlannedChange[] = [];
  // 280 The team's focus keyword of a page, in its language.
  const focusOf = (page: SeoPageFacts) => input.overrides.get(`${page.lang}:${page.path}`)?.focusKeyword?.trim() || null;
  // The texts as the bot leaves them, page by page.
  const work = new Map(input.facts.map((f) => [`${f.lang}:${f.path}`, { ...f }]));
  const may = (page: SeoPageFacts, field: SeoTextField) => {
    if (input.blocked.has(blockKey(page.lang, page.path, field))) return false;
    const override = input.overrides.get(`${page.lang}:${page.path}`);
    // 277 A locked page is never changed, nor one whose texts are the team's.
    return override?.source !== "team" && !override?.locked;
  };
  const set = (page: SeoPageFacts, field: SeoTextField, value: string | null, reason: SeoChangeReason, keyword: string | null = null): boolean => {
    if (!writable(field, value) || !may(page, field)) return false;
    const current = work.get(`${page.lang}:${page.path}`)!;
    const before = field === "title" ? current.title : current.description;
    if (squash(value) === squash(before)) return false;
    const existing = changes.findIndex((c) => c.path === page.path && c.lang === page.lang && c.field === field);
    const original = existing >= 0 ? changes[existing]!.before : before;
    // 280 Only what the team lets the bot change on its own, never losing a protected word.
    if (input.allow && !input.allow({ path: page.path, lang: page.lang, field, before: original, value: squash(value) })) return false;
    const change: PlannedChange = { path: page.path, lang: page.lang, field, value: squash(value), before: original, reason: existing >= 0 ? changes[existing]!.reason : reason, keyword: keyword ?? (existing >= 0 ? changes[existing]!.keyword : null) };
    if (existing >= 0) changes[existing] = change;
    else changes.push(change);
    if (field === "title") current.title = change.value;
    else current.description = change.value;
    return true;
  };

  // 1. What's wrong on each page.
  for (const page of work.values()) {
    const t = textLength(page.title.trim());
    if (!t) {
      const name = page.h1?.trim() || page.primaryKeyword || page.distinguish[0];
      if (name) set(page, "title", fitTitle(joinTitle([name], true), page.lang), "title_missing");
    } else if (t > TITLE_MAX) set(page, "title", fitTitle(page.title, page.lang), "title_long");
    else if (t < TITLE_MIN) {
      const keyword = primaryKeyword(page, gsc, focusOf(page));
      set(page, "title", lengthenTitle(page.title, keyword, page.lang), "title_short", keyword);
    }
    const d = textLength(page.description.trim());
    if (!d) set(page, "description", descriptionFrom(page.summary, page.lang), "desc_missing");
    else if (d > DESC_MAX) set(page, "description", fitDescription(page.description, page.lang), "desc_long");
    else if (d < DESC_MIN) set(page, "description", extendDescription(page.description, page.summary, page.lang), "desc_short");
  }

  // 2. Duplicates within a language: the page of lower priority gets what tells it apart; its language's name only as the last resort.
  for (const field of ["title", "description"] as const) {
    const twins = duplicates([...work.values()], field);
    for (const [page] of twins) {
      const taken = new Set([...work.values()].filter((p) => p.lang === page.lang && p !== page).map((p) => normalize(field === "title" ? p.title : p.description, p.lang)));
      const last = page.path.split("/").filter(Boolean).pop();
      // The address's last part is English words: for English pages only.
      const parts = [...page.distinguish, ...(last && page.lang === "en" ? [humanize(last)] : []), LANG_INFO[page.lang].nativeName];
      for (const part of parts) {
        const value = field === "title" ? uniqueTitle(page.title, part, page.lang) : descriptionWith(page.description, part, page.lang);
        if (value && !taken.has(normalize(value, page.lang)) && set(page, field, value, field === "title" ? "title_duplicate" : "desc_duplicate")) break;
      }
    }
  }

  // 3. Keywords: one per page a run, Search Console's first.
  const keyworded = new Set<string>(input.keyworded ?? []);
  const minImpressions = input.minImpressions ?? 20;
  const tryKeyword = (page: SeoPageFacts, keyword: string, reason: SeoChangeReason): boolean => {
    const id = `${page.lang}:${page.path}`;
    // 280 A focus keyword comes first: it goes in even when another keyword came before it.
    if ((keyworded.has(id) && reason !== "keyword_focus") || saysKeyword(page.title, keyword, page.lang) || saysKeyword(page.description, keyword, page.lang)) return false;
    const title = titleWith(page.title, keyword, page.lang);
    if (title && textLength(title) >= TITLE_MIN && set(page, "title", title, reason, keyword)) {
      keyworded.add(id);
      return true;
    }
    const description = descriptionWith(page.description, keyword, page.lang);
    if (description && set(page, "description", description, reason, keyword)) {
      keyworded.add(id);
      return true;
    }
    return false;
  };
  // 280 The team's focus keywords first: the page should be found for them.
  for (const page of work.values()) {
    const focus = focusOf(page);
    if (!focus || textLength(focus) > 60) continue;
    // A page that says its focus keyword already gets no other one.
    if (saysKeyword(page.title, focus, page.lang) || saysKeyword(page.description, focus, page.lang)) keyworded.add(`${page.lang}:${page.path}`);
    else tryKeyword(page, focus, "keyword_focus");
  }
  const queries = gsc.filter((r) => r.impressions >= minImpressions && r.position >= 3 && r.position <= 30 && textLength(r.query) <= 40).sort((a, b) => b.impressions - a.impressions);
  for (const row of queries) {
    const page = work.get(`${row.lang}:${row.path}`);
    if (page) tryKeyword(page, row.query, "keyword_gsc");
  }
  let gapChanges = 0;
  for (const gap of input.keywords?.gap ?? []) {
    if (gapChanges >= 10 || !gap.path || textLength(gap.keyword) > 40) continue;
    const page = work.get(`${gap.lang}:${gap.path}`);
    if (page && tryKeyword(page, gap.keyword, "keyword_gap")) gapChanges += 1;
  }

  return changes.sort((a, b) => ORDER[a.reason] - ORDER[b.reason]).slice(0, Math.max(0, input.maxChanges));
}

/** The facts with the overrides applied: what the pages show now. */
export function withOverrides(facts: readonly SeoPageFacts[], overrides: ReadonlyMap<string, Pick<SeoOverride, "title" | "description">>): SeoPageFacts[] {
  return facts.map((f) => {
    const o = overrides.get(`${f.lang}:${f.path}`);
    return o ? { ...f, title: o.title?.trim() || f.builtInTitle, description: o.description?.trim() || f.builtInDescription } : { ...f, title: f.builtInTitle, description: f.builtInDescription };
  });
}
