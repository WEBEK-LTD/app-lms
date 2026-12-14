import type { Lang } from "@/i18n/config";

/**
 * 269 Admin › SEO: the website's search texts, checked and kept right by the
 * SEO bot. Only the public website (yallapp.com.tr's marketing pages,
 * solutions, Studio stories, templates, designers, documentation, compare and
 * legal pages); never the dashboard, sign-in, payment or noindex pages.
 */

/** The text fields an override can set. */
export type SeoField = "title" | "description";

/**
 * A page's own title and description in one language, set by the SEO bot (or
 * the team), winning over the built-in text. `title` is the whole title as the
 * browser shows it (brand included); null keeps the built-in one.
 */
export interface SeoOverride {
  /** The English address of the page, like `/solutions/academy` (the language is `lang`). */
  path: string;
  lang: Lang;
  title: string | null;
  description: string | null;
  /** The share card's title and description; null: the same as above. */
  ogTitle: string | null;
  ogDescription: string | null;
  source: "bot" | "team";
  updatedAt: Date;
  /** "SEO bot", or the team member's email. */
  updatedBy: string;
}

/** Why the bot changed a text. */
export type SeoChangeReason =
  | "title_long"
  | "title_short"
  | "title_missing"
  | "title_duplicate"
  | "desc_long"
  | "desc_short"
  | "desc_missing"
  | "desc_duplicate"
  | "keyword_gsc"
  | "keyword_gap";

/** One change the bot (or the team) made to a page's text, with what it was before, so it can be undone. */
export interface SeoChange {
  id: number;
  /** The bot's run that made it; null for the team's own. */
  runId: string | null;
  path: string;
  lang: Lang;
  field: SeoField;
  /** The override's value before and after (null: none, the built-in text showed). */
  beforeValue: string | null;
  afterValue: string | null;
  /** The text the page showed before and shows after, for people. */
  beforeText: string;
  afterText: string;
  reason: SeoChangeReason;
  /** The keyword it brought in, for keyword changes. */
  keyword: string | null;
  createdAt: Date;
  createdBy: string;
  undoneAt: Date | null;
  undoneBy: string | null;
}

/** The kinds of problem the audit finds. */
export type SeoIssueType =
  | "title_missing"
  | "title_short"
  | "title_long"
  | "desc_missing"
  | "desc_short"
  | "desc_long"
  | "title_duplicate"
  | "desc_duplicate"
  | "canonical_missing"
  | "hreflang_missing"
  | "jsonld_missing"
  | "h1_missing"
  | "lang_missing";

export interface SeoIssue {
  type: SeoIssueType;
  path: string;
  lang: Lang;
  /** A short detail for people, like "72 characters" or "Same as /docs/x". */
  detail: string;
}

/**
 * What the audit knows of one page in one language: its texts as shown (with
 * any override) and as built in, and the facts the checks and the bot's rules
 * read. Kept in the run, so the bot's later steps don't read the pages again.
 */
export interface SeoPageFacts {
  path: string;
  lang: Lang;
  /** The full address. */
  url: string;
  /** Its sitemap priority (0 to 1): the higher one keeps a duplicated text. */
  priority: number;
  /** The page's kind, like "solution", "doc", "template". */
  kind: string;
  title: string;
  description: string;
  builtInTitle: string;
  builtInDescription: string;
  canonical: boolean;
  hreflang: boolean;
  jsonLd: boolean;
  /** The page's main heading where the data says it; undefined: not known (not checked). */
  h1?: string | null;
  /** The page's own first paragraph or summary, for a missing or short description. */
  summary: string | null;
  /** What tells it apart from pages like it (a template's designer and kind, a doc's section), most telling first. */
  distinguish: string[];
  /** The words the page is about, for a short title. */
  primaryKeyword: string | null;
  /** This language's version isn't really there (its texts are the English ones). */
  langMissing: boolean;
}

export interface SeoAuditResult {
  at: string;
  /** 0 to 100. */
  score: number;
  pages: number;
  issues: SeoIssue[];
  /** Issues by type. */
  counts: Partial<Record<SeoIssueType, number>>;
}

/** A query people searched for that showed one of our pages (Google Search Console, the last 28 days). */
export interface SeoGscRow {
  query: string;
  path: string;
  lang: Lang;
  clicks: number;
  impressions: number;
  /** Click-through rate, 0 to 1. */
  ctr: number;
  /** Average position, 1 is the top. */
  position: number;
}

/** A phrase competitors' public pages use, and where. */
export interface SeoPhrase {
  phrase: string;
  lang: Lang;
  /** How strongly they use it (titles and main headings weigh more). */
  weight: number;
  /** On how many competitors' sites. */
  sites: number;
  /** A few of the pages it's on. */
  sources: string[];
}

/** A keyword and the page it belongs to (by the words they share). */
export interface SeoKeywordMap {
  keyword: string;
  lang: Lang;
  source: "gsc" | "competitor" | "suggest";
  path: string | null;
  /** In the page's title or description already. */
  targeted: boolean;
}

export interface SeoKeywordData {
  at: string;
  gsc: SeoGscRow[];
  competitors: SeoPhrase[];
  /** Competitors' phrases none of our pages targets. */
  gap: SeoKeywordMap[];
  /** Every keyword with its page. */
  mapped: SeoKeywordMap[];
  /** Google's suggestions for our words (only when switched on in Settings). */
  suggestions: string[];
  /** Competitor pages read and skipped this run. */
  pagesRead: number;
  pagesSkipped: { url: string; why: string }[];
  gscError: string | null;
}

export type SeoRunStage = "audit" | "keywords" | "apply" | "done";

export interface SeoRunSummary {
  pages: number;
  issues: number;
  scoreBefore: number | null;
  scoreAfter: number | null;
  changes: number;
  competitorPages: number;
  gscRows: number;
  paused: boolean;
  notes: string[];
}

/** One run of the SEO bot: started by the schedule or Run now, done in steps that each fit a call. */
export interface SeoRun {
  id: string;
  trigger: "schedule" | "manual";
  startedBy: string;
  startedAt: Date;
  finishedAt: Date | null;
  status: "running" | "done" | "failed";
  stage: SeoRunStage;
  summary: SeoRunSummary;
  /** The pages' facts, gathered in parts; then the audit of them. */
  facts: SeoPageFacts[] | null;
  audit: SeoAuditResult | null;
  keywords: SeoKeywordData | null;
  /** Where a step that ran out of time stopped. */
  progress: SeoRunProgress | null;
}

/** A competitor page as read: its title, description and h1 to h3 headings. */
export interface SeoReadPage {
  title: string;
  description: string;
  headings: { level: 1 | 2 | 3; text: string }[];
}

/** Where a run's steps got to. */
export interface SeoRunProgress {
  factsDone?: number;
  gscDone?: boolean;
  gsc?: SeoGscRow[];
  gscError?: string | null;
  competitorsDone?: string[];
  pagesRead?: { site: string; url: string; read: SeoReadPage }[];
  pagesSkipped?: { url: string; why: string }[];
}

/** A run without its large parts, for lists. */
export type SeoRunListItem = Omit<SeoRun, "facts" | "audit" | "keywords" | "progress">;

/** A competitor whose public pages the bot reads. */
export interface SeoCompetitor {
  name: string;
  /** Public pages to read (a home page, a features page…). */
  urls: string[];
}

/** Admin › SEO › Settings and Competitors. */
export interface SeoBotSetting {
  /** Paused: the bot keeps checking and reading keywords, and changes nothing. */
  paused: boolean;
  competitors: SeoCompetitor[];
  /** Google's search suggestions as a keyword source; off unless the team turns it on. */
  suggestions: boolean;
  /** At most this many changes a run. */
  maxChanges: number;
  /** Competitor pages read at most per run. */
  pageBudget: number;
}

/** Google Search Console, connected once with a Google sign-in. The refresh token is encrypted (context `platform:seoGsc`). */
export interface SeoGscSetting {
  refreshTokenEncrypted: string;
  /** The Search Console property, like `sc-domain:yallapp.com.tr` or `https://yallapp.com.tr/`; null until one is found. */
  property: string | null;
  connectedBy: string;
  connectedAt: string;
  lastError: string | null;
}
