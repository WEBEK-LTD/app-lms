import type { Lang } from "@/i18n/config";

/**
 * 269 Admin › SEO: the website's search texts, checked and kept right by the
 * SEO bot. Only the public website (yallapp.com.tr's marketing pages,
 * solutions, Studio stories, templates, designers, documentation, compare and
 * legal pages); never the dashboard, sign-in, payment or noindex pages.
 */

/**
 * The fields an override can set, each logged in Changes with an undo: the
 * texts, and 277 the share image, hidden from search (`noindex`) and left
 * out of the sitemap (`sitemap`).
 */
export type SeoField = "title" | "description" | "image" | "noindex" | "sitemap" | "focus";

/** The fields the bot writes (the others are the team's). */
export type SeoTextField = "title" | "description";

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
  /** 277 The share card's image (an https address, or a path of the site); null: the page's own. */
  ogImage: string | null;
  /** 277 Locked: the bot never changes this page. */
  locked: boolean;
  /** 277 Hidden from search engines (`noindex`); a hidden page is out of the sitemap too. */
  noindex: boolean;
  /** 277 Left out of the sitemap. */
  noSitemap: boolean;
  /** 280 The words this page should be found for, in its language (the team's); the bot prefers them for this page. */
  focusKeyword?: string | null;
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
  | "keyword_gap"
  /** 277 Set by the team in Admin › SEO › Pages. */
  | "manual"
  /** 280 The page's focus keyword, set by the team, brought into its title or description. */
  | "keyword_focus";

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
  /** 277 The competitor pages read, as read (for each keyword, our page next to theirs). */
  pages?: SeoCompetitorPage[];
  /** Competitor pages read and skipped this run. */
  pagesRead: number;
  pagesSkipped: { url: string; why: string }[];
  gscError: string | null;
}

/** 277 After the changes: the links, the pages' speed, Search Console by day and the week's report. */
export type SeoRunStage = "audit" | "keywords" | "apply" | "links" | "speed" | "rankings" | "report" | "done";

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
  /** 277 Where a running run is: its step, and how many of its pages it has done. */
  progress?: { stage: SeoRunStage; done: number; total: number } | null;
  /** 277 The links found broken and the pages few link to. */
  brokenLinks?: number;
  orphans?: number;
  /** 277 Pages whose speed was checked. */
  speedChecked?: number;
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
  /** 277 The links between our pages, broken and few. */
  links: SeoLinkReport | null;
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
  /** 277 How many pages the audit has. */
  factsTotal?: number;
  /** 277 The links step: how far, and what it found so far. */
  links?: SeoLinkProgress;
}

/** A run without its large parts, for lists. */
export type SeoRunListItem = Omit<SeoRun, "facts" | "audit" | "keywords" | "links" | "progress">;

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
  /** 277 Our own pages read at most per run for the links check (0: no links check). */
  linkPages: number;
  /** 277 Pages whose speed is checked per run (Google PageSpeed Insights; 0: none). */
  speedPages: number;
  /** 277 The weekly report emailed to the team with `seo.manage`. */
  weeklyEmail: boolean;
  /** 277 Team members who don't want the weekly report by email (their emails, lower case). */
  reportOptOut: string[];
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

/** 277 A competitor page as the keywords step read it, kept for "us and them" by keyword. */
export interface SeoCompetitorPage {
  site: string;
  url: string;
  lang: Lang;
  title: string;
  description: string;
  /** Its h1 to h3, the first few. */
  headings: string[];
}

/** 277 An internal link to an address that answers an error, with a few pages it is on. */
export interface SeoBrokenLink {
  /** The address linked to, like `/ar/docs/old` (as linked, with its language). */
  target: string;
  /** The HTTP status it answered (0: no answer). */
  status: number;
  /** Pages it's on (full addresses), a few. */
  from: string[];
  /** On how many pages. */
  pages: number;
}

/** 277 A page few of our pages link to, and pages that could (they share its words). */
export interface SeoOrphan {
  path: string;
  lang: Lang;
  /** How many of our pages link to it. */
  inbound: number;
  suggestions: { path: string; lang: Lang; title: string; shared: string[] }[];
}

/** 277 An old address that answers 404, with the page it most likely means: a redirect the team can add with a click. */
export interface SeoRedirectSuggestion {
  fromPath: string;
  lang: Lang;
  toPath: string;
  /** Why it's suggested, for people. */
  why: string;
  /** 0 to 1: how close the addresses are. */
  score: number;
}

/** 277 The links step's result. */
export interface SeoLinkReport {
  at: string;
  /** Our pages read for their links. */
  pagesRead: number;
  /** Pages of the sitemap that answered an error themselves. */
  pagesFailed: { path: string; lang: Lang; status: number }[];
  broken: SeoBrokenLink[];
  orphans: SeoOrphan[];
  /** How many of our pages link to each page (`lang:path`). */
  inbound: Record<string, number>;
  redirects: SeoRedirectSuggestion[];
}

/** 277 Where the links step got to: the pages read, and what they link to so far. */
export interface SeoLinkProgress {
  done: number;
  total: number;
  /** `lang:path` → how many of our pages link to it (once a page). */
  inbound: Record<string, number>;
  /** `lang:path` → a few of the pages linking to it (their `lang:path`). */
  from: Record<string, string[]>;
  /** Addresses outside the sitemap that pages link to, with a few pages each. */
  others: Record<string, { from: string[]; pages: number }>;
  failed: { path: string; lang: Lang; status: number }[];
  /** Those outside the sitemap checked, with their status. */
  checked?: Record<string, number>;
  /** 282 Pages that gave no answer (`lang:path`), read again once at the end. */
  unanswered?: string[];
  /** 282 Pages that gave no answer twice: left out of the report. */
  noAnswer?: string[];
  /** 282 Calls in a row whose reads didn't reach the site, and why. */
  stalls?: number;
  why?: string;
}

/** 277 A redirect on the public website, from an address the site doesn't have to one of its pages. */
export interface SeoRedirect {
  id: number;
  /** The English address it's from, like `/old-page` (its language is `lang`). */
  fromPath: string;
  /** One language's address, or every language's (`/old`, `/ar/old`, `/tr/old`). */
  lang: Lang | "all";
  /** The English address it goes to, in the same language. */
  toPath: string;
  /** 301 (permanent) or 302 (temporary). */
  code: 301 | 302;
  hits: number;
  lastHitAt: Date | null;
  note: string | null;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

export type SeoSpeedStrategy = "mobile" | "desktop";

/** 277 A page's speed on phones or computers, from Google PageSpeed Insights, the latest check. */
export interface SeoSpeed {
  path: string;
  lang: Lang;
  strategy: SeoSpeedStrategy;
  checkedAt: Date;
  /** Lighthouse's performance score, 0 to 100; null when the check failed. */
  score: number | null;
  /** The lab test's Largest Contentful Paint, Cumulative Layout Shift, Total Blocking Time and First Contentful Paint. */
  labLcpMs: number | null;
  labCls: number | null;
  labTbtMs: number | null;
  labFcpMs: number | null;
  /** Real visitors' (Chrome's 28 days, the 75th percentile): Core Web Vitals. */
  fieldLcpMs: number | null;
  fieldCls: number | null;
  fieldInpMs: number | null;
  /** Whose the real visitors' figures are: the page's, the whole site's, or none. */
  fieldSource: "page" | "origin" | null;
  error: string | null;
}

/** 277 One day of Search Console for a query on a page; the site's whole day has an empty query and path. */
export interface SeoRankDay {
  /** YYYY-MM-DD. */
  day: string;
  query: string;
  path: string;
  lang: Lang;
  clicks: number;
  impressions: number;
  /** Average position, 1 is the top. */
  position: number;
}

/** 277 How a keyword (on a page) moved between two weeks. */
export interface SeoRankMove {
  query: string;
  path: string;
  lang: Lang;
  /** Average positions, last week and this week (lower is better). */
  before: number;
  after: number;
  clicks: number;
  impressions: number;
}

/** 277 The week's summary for the team. */
export interface SeoWeeklyReportData {
  /** The seven days it covers, YYYY-MM-DD. */
  from: string;
  to: string;
  changes: { bot: number; team: number; undone: number; latest: { path: string; lang: Lang; field: SeoField; reason: SeoChangeReason; afterText: string }[] };
  score: { before: number | null; after: number | null };
  pages: number;
  issues: { now: number; before: number | null; added: SeoIssue[]; fixed: number };
  keywords: { connected: boolean; winners: SeoRankMove[]; losers: SeoRankMove[]; clicks: number | null; clicksBefore: number | null };
  slowest: { path: string; lang: Lang; strategy: SeoSpeedStrategy; score: number | null; lcpMs: number | null }[];
  links: { broken: number; orphans: number } | null;
}

/** 277 A week's report, kept, and to whom it was emailed. */
export interface SeoWeeklyReport {
  /** The Monday the report was made on (YYYY-MM-DD), one a week. */
  week: string;
  createdAt: Date;
  data: SeoWeeklyReportData;
  emailedTo: string[];
  /** Every email the report needed has gone (or none was to go). */
  emailDone: boolean;
}

/**
 * 280 One section of Admin › SEO › Settings as stored (lib/seo-bot/site-settings.ts
 * reads and checks its value): the value, the one before its last save (for an
 * undo), and who saved it when.
 */
export interface SeoSettingRow {
  section: string;
  value: unknown;
  previous: unknown;
  updatedAt: Date;
  updatedBy: string;
}
