import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { decodeEntities, phrasesOf, stem } from "./keywords";
import { BRAND } from "./text";
import type { SeoBrokenLink, SeoLinkProgress, SeoLinkReport, SeoOrphan, SeoPageFacts, SeoRedirect, SeoRedirectSuggestion } from "./types";

/**
 * 277 The links between the website's own pages, read from the pages as
 * visitors get them: links to an address that answers 404 or a server error
 * (broken), pages few of our pages link to (orphans) with pages that could
 * link to them (they share its words), and for an old address that answers
 * 404, the page it most likely means (a redirect the team adds with a
 * click). A report only: the bot changes no page's content for it.
 */

/** A page linked to from this many of our pages or fewer is an orphan. */
export const ORPHAN_MAX_INBOUND = 2;
/** Addresses outside the sitemap checked at most per run. */
export const MAX_OTHERS_CHECKED = 40;
/** How close an old address must be to a page for a redirect to be suggested (0 to 1). */
export const SUGGEST_MIN_SCORE = 0.55;

export const linkKey = (lang: Lang, path: string) => `${lang}:${path}`;

/** Addresses that are never pages to check: the site's files, its API, Next's own, and other schemes. */
const NOT_A_PAGE = /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|map|json|txt|xml|webmanifest|woff2?|ttf|otf|pdf|mp4|webm|mp3|wav|zip)$/i;
const SKIP_PREFIXES = ["/api/", "/_next/", "/.well-known/", "/media/", "/fonts/", "/cdn-cgi/"];

/** An address of our site as (language, English address), or null for another site, a file or one that isn't a page. */
export function siteAddress(href: string, pageUrl: string, base: string): { lang: Lang; path: string; linked: string } | null {
  let u: URL;
  let b: URL;
  try {
    u = new URL(decodeEntities(href.trim()), pageUrl);
    b = new URL(base);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  if (u.hostname.replace(/^www\./, "") !== b.hostname.replace(/^www\./, "")) return null;
  let pathname = u.pathname;
  try {
    pathname = decodeURI(pathname);
  } catch {
    // Kept as written.
  }
  pathname = pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
  if (NOT_A_PAGE.test(pathname) || SKIP_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  const first = pathname.split("/")[1] ?? "";
  if ((LANGS as readonly string[]).includes(first) && first !== "en") return { lang: first as Lang, path: pathname.slice(first.length + 1) || "/", linked: pathname };
  return { lang: "en", path: pathname, linked: pathname };
}

/** Every link of a page's HTML (`<a href>`), as written. */
export function hrefsOf(html: string): string[] {
  const out: string[] = [];
  for (const match of html.matchAll(/<a\b[^>]*?\shref\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    const href = match[2] ?? match[3] ?? "";
    if (href && !href.startsWith("#")) out.push(href);
  }
  return out;
}

/** An empty links step for these pages. */
export function startLinks(total: number): SeoLinkProgress {
  return { done: 0, total, inbound: {}, from: {}, others: {}, failed: [], checked: {} };
}

type Progress = SeoLinkProgress;

/**
 * Adds one page's links: each page it links to counts once (not itself), and
 * addresses outside the sitemap are kept with a few of the pages they are on.
 */
export function addPageLinks(progress: Progress, page: { lang: Lang; path: string; url: string }, html: string, base: string, known: ReadonlySet<string>, isPage: (path: string) => boolean): void {
  const self = linkKey(page.lang, page.path);
  const seen = new Set<string>();
  const from = progress.from;
  for (const href of hrefsOf(html)) {
    const address = siteAddress(href, page.url, base);
    if (!address) continue;
    const key = linkKey(address.lang, address.path);
    if (key === self || seen.has(key)) continue;
    seen.add(key);
    if (known.has(key)) {
      progress.inbound[key] = (progress.inbound[key] ?? 0) + 1;
      const list = (from[key] ??= []);
      if (list.length < 3) list.push(self);
    } else if (isPage(address.path)) {
      const other = (progress.others[address.linked] ??= { from: [], pages: 0 });
      other.pages += 1;
      if (other.from.length < 3) other.from.push(page.url);
    }
  }
}

/** A path's words, for comparing two addresses: its parts split at "/", "-" and "_", each stemmed. */
function pathWords(path: string): string[] {
  return path
    .toLowerCase()
    .split(/[/_\-.]+/)
    .filter((w) => w.length >= 2)
    .map((w) => stem(w, "en"));
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) current[j] = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    previous = current;
  }
  return previous[b.length]!;
}

/** How alike two addresses are, 0 to 1: their words in common, and their last parts letter by letter. */
export function pathSimilarity(a: string, b: string): number {
  const wa = new Set(pathWords(a));
  const wb = new Set(pathWords(b));
  const shared = [...wa].filter((w) => wb.has(w)).length;
  const union = new Set([...wa, ...wb]).size;
  const words = union ? shared / union : 0;
  const lastA = a.split("/").filter(Boolean).pop() ?? "";
  const lastB = b.split("/").filter(Boolean).pop() ?? "";
  const longest = Math.max(lastA.length, lastB.length);
  const letters = longest ? 1 - levenshtein(lastA, lastB) / longest : 0;
  // The same section (`/docs/…` and `/docs/…`) counts a little.
  const section = a.split("/")[1] === b.split("/")[1] ? 0.1 : 0;
  return Math.min(1, Math.max(words, 0.55 * words + 0.45 * letters + section, letters * 0.9 + section));
}

/** The page an old address most likely means, among the pages in its language. */
export function closestPage(path: string, candidates: readonly string[]): { path: string; score: number } | null {
  let best: { path: string; score: number } | null = null;
  for (const candidate of candidates) {
    if (candidate === path || candidate === "/") continue;
    const score = pathSimilarity(path, candidate);
    if (!best || score > best.score) best = { path: candidate, score };
  }
  return best;
}

/** A page's own words (title, keyword, what tells it apart), without the brand. */
function pageWords(page: Pick<SeoPageFacts, "title" | "description" | "primaryKeyword" | "distinguish" | "lang">, withDescription: boolean): Map<string, string> {
  const text = [page.title.replace(new RegExp(`\\s*[·|–-]\\s*${BRAND}\\s*$`), ""), page.primaryKeyword ?? "", ...page.distinguish, withDescription ? page.description : ""].join(". ");
  const out = new Map<string, string>();
  for (const phrase of phrasesOf(text, page.lang)) {
    if (phrase.includes(" ")) continue;
    out.set(stem(phrase, page.lang), phrase);
  }
  return out;
}

/** For an orphan, our pages in its language that share its words and don't link to it yet, the most alike first. */
export function linkSuggestions(orphan: SeoPageFacts, pages: readonly SeoPageFacts[], linkingTo: ReadonlySet<string>, max = 3): SeoOrphan["suggestions"] {
  const own = pageWords(orphan, false);
  if (!own.size) return [];
  const out: (SeoOrphan["suggestions"][number] & { score: number })[] = [];
  for (const page of pages) {
    if (page.lang !== orphan.lang || page.path === orphan.path || linkingTo.has(linkKey(page.lang, page.path))) continue;
    const theirs = pageWords(page, true);
    const shared = [...own.keys()].filter((w) => theirs.has(w)).map((w) => own.get(w)!);
    if (!shared.length) continue;
    out.push({ path: page.path, lang: page.lang, title: page.title, shared: shared.slice(0, 4), score: shared.length + page.priority });
  }
  return out
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
    .slice(0, max)
    .map(({ score: _score, ...rest }) => {
      void _score;
      return rest;
    });
}

/** The report from what the links step gathered. */
export function linkReport(input: {
  progress: Progress;
  facts: readonly SeoPageFacts[];
  /** The pages read (`lang:path`). */
  read: ReadonlySet<string>;
  redirects: readonly SeoRedirect[];
  now: Date;
}): SeoLinkReport {
  const { progress, facts } = input;
  const failedKeys = new Map(progress.failed.map((f) => [linkKey(f.lang, f.path), f.status]));
  const broken: SeoBrokenLink[] = [];
  // Links to sitemap pages that answered an error.
  const from = progress.from;
  for (const [key, status] of failedKeys) {
    const [lang, ...rest] = key.split(":");
    const path = rest.join(":");
    const pages = progress.inbound[key] ?? 0;
    if (!pages) continue;
    broken.push({ target: localePath(lang as Lang, path), status, from: (from[key] ?? []).map((k) => facts.find((f) => linkKey(f.lang, f.path) === k)?.url ?? k), pages });
  }
  // Links to addresses outside the sitemap that answered an error.
  for (const [linked, status] of Object.entries(progress.checked ?? {})) {
    // 282 No answer (0) isn't a broken link.
    if (status < 400) continue;
    const other = progress.others[linked];
    if (!other) continue;
    broken.push({ target: linked, status, from: other.from, pages: other.pages });
  }
  broken.sort((a, b) => b.pages - a.pages || a.target.localeCompare(b.target));

  // Orphans: only when every page was read (a part of the site says nothing of what links to a page).
  const orphans: SeoOrphan[] = [];
  // 282 Nor when a page went unread: the links on it would be missing.
  if (progress.done >= progress.total && progress.total > 0 && !progress.noAnswer?.length) {
    for (const page of facts) {
      const key = linkKey(page.lang, page.path);
      if (page.path === "/" || failedKeys.has(key)) continue;
      const inbound = progress.inbound[key] ?? 0;
      if (inbound > ORPHAN_MAX_INBOUND) continue;
      orphans.push({ path: page.path, lang: page.lang, inbound, suggestions: linkSuggestions(page, facts, new Set(from[key] ?? [])) });
    }
    orphans.sort((a, b) => a.inbound - b.inbound || a.path.localeCompare(b.path) || a.lang.localeCompare(b.lang));
  }

  // Old addresses that answer 404 (or 410), with the page they most likely mean.
  const redirects: SeoRedirectSuggestion[] = [];
  const taken = new Set(input.redirects.flatMap((r) => (r.lang === "all" ? LANGS.map((l) => linkKey(l, r.fromPath)) : [linkKey(r.lang, r.fromPath)])));
  for (const link of broken) {
    if (link.status !== 404 && link.status !== 410) continue;
    const first = link.target.split("/")[1] ?? "";
    const lang: Lang = (LANGS as readonly string[]).includes(first) && first !== "en" ? (first as Lang) : "en";
    const path = lang === "en" ? link.target : link.target.slice(lang.length + 1) || "/";
    if (taken.has(linkKey(lang, path)) || facts.some((f) => f.lang === lang && f.path === path)) continue;
    const best = closestPage(
      path,
      facts.filter((f) => f.lang === lang && !failedKeys.has(linkKey(f.lang, f.path))).map((f) => f.path),
    );
    if (!best || best.score < SUGGEST_MIN_SCORE) continue;
    redirects.push({
      fromPath: path,
      lang,
      toPath: best.path,
      why: link.from[0] === "Search Console" ? "Search Console still shows this address, and it answers 404" : `Linked from ${link.pages === 1 ? "a page" : `${link.pages} pages`}, and it answers 404`,
      score: Math.round(best.score * 100) / 100,
    });
  }
  redirects.sort((a, b) => b.score - a.score);

  return {
    at: input.now.toISOString(),
    pagesRead: input.read.size,
    pagesFailed: progress.failed.slice(0, 200),
    broken: broken.slice(0, 200),
    orphans: orphans.slice(0, 300),
    inbound: progress.inbound,
    redirects: redirects.slice(0, 100),
  };
}
