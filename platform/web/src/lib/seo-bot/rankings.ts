import type { Lang } from "@/i18n/config";
import { pageOfUrl, type Fetch } from "./gsc";
import type { SeoRankDay, SeoRankMove } from "./types";

/**
 * 277 Rankings over time, from the same Search Console connection: each day's
 * clicks, impressions and average position for each query on each page, and
 * the site's whole day, kept about 16 months (`seo_rank_days`). The bot reads
 * the last days on each run (Search Console's data is two or three days
 * behind; a day's figures still settle for a while, so they're read again),
 * the first run 90 days back.
 */

const API = "https://www.googleapis.com/webmasters/v3";
const TIMEOUT_MS = 8000;
/** Days kept. */
export const KEEP_DAYS = 480;
/** Days read again on each run, and on the first. */
export const RECENT_DAYS = 10;
export const FIRST_DAYS = 90;

export const dayOf = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (day: string, days: number) => dayOf(new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000));

async function query(token: string, property: string, body: Record<string, unknown>, fetcher: Fetch): Promise<{ keys?: unknown[]; clicks?: unknown; impressions?: unknown; position?: unknown }[]> {
  const response = await fetcher(`${API}/sites/${encodeURIComponent(property)}/searchAnalytics/query`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Search Console answered ${response.status}`);
  const data = (await response.json()) as { rows?: { keys?: unknown[]; clicks?: unknown; impressions?: unknown; position?: unknown }[] };
  return data.rows ?? [];
}

const position = (value: unknown) => Math.round((Number(value) || 0) * 10) / 10;
const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/** Each day's rows from `from` to `to`: the queries on our pages (most seen first, at most `limit`), and the site's whole days. */
export async function searchByDay(token: string, property: string, base: string, from: string, to: string, fetcher: Fetch, limit = 10_000): Promise<SeoRankDay[]> {
  const [byQuery, totals] = await Promise.all([
    query(token, property, { startDate: from, endDate: to, dimensions: ["date", "query", "page"], rowLimit: limit }, fetcher),
    query(token, property, { startDate: from, endDate: to, dimensions: ["date"], rowLimit: 1000 }, fetcher),
  ]);
  const rows: SeoRankDay[] = [];
  for (const row of byQuery) {
    const [day, q, page] = row.keys ?? [];
    if (!isDay(day) || typeof q !== "string" || typeof page !== "string") continue;
    const where = pageOfUrl(page, base);
    if (!where || !q.trim()) continue;
    rows.push({ day, query: q.trim().slice(0, 200), path: where.path, lang: where.lang, clicks: Number(row.clicks) || 0, impressions: Number(row.impressions) || 0, position: position(row.position) });
  }
  for (const row of totals) {
    const [day] = row.keys ?? [];
    if (!isDay(day)) continue;
    rows.push({ day, query: "", path: "", lang: "en", clicks: Number(row.clicks) || 0, impressions: Number(row.impressions) || 0, position: position(row.position) });
  }
  // One row per day, query and page (an address with and without a trailing slash is one page).
  const merged = new Map<string, SeoRankDay>();
  for (const row of rows) {
    const key = `${row.day}|${row.lang}|${row.path}|${row.query}`;
    const seen = merged.get(key);
    if (!seen) merged.set(key, row);
    else {
      const impressions = seen.impressions + row.impressions;
      merged.set(key, { ...seen, clicks: seen.clicks + row.clicks, impressions, position: impressions ? Math.round(((seen.position * seen.impressions + row.position * row.impressions) / impressions) * 10) / 10 : seen.position });
    }
  }
  return [...merged.values()];
}

export interface RankTotal {
  query: string;
  path: string;
  lang: Lang;
  clicks: number;
  impressions: number;
  /** Average position, weighted by impressions. */
  position: number;
}

/** The rows of some days summed by query and page. */
export function sumByQuery(rows: readonly SeoRankDay[]): RankTotal[] {
  const out = new Map<string, RankTotal & { weighted: number; weight: number }>();
  for (const row of rows) {
    if (!row.query) continue;
    const key = `${row.lang}|${row.path}|${row.query}`;
    const seen = out.get(key) ?? { query: row.query, path: row.path, lang: row.lang, clicks: 0, impressions: 0, position: 0, weighted: 0, weight: 0 };
    seen.clicks += row.clicks;
    seen.impressions += row.impressions;
    seen.weighted += row.position * Math.max(1, row.impressions);
    seen.weight += Math.max(1, row.impressions);
    out.set(key, seen);
  }
  return [...out.values()].map(({ weighted, weight, ...rest }) => ({ ...rest, position: Math.round((weighted / Math.max(1, weight)) * 10) / 10 }));
}

/** The latest day there are rows for (Search Console is a few days behind), or null. */
export function latestDay(rows: readonly { day: string }[]): string | null {
  return rows.reduce<string | null>((best, row) => (!best || row.day > best ? row.day : best), null);
}

/**
 * The week's winners and losers: each query on a page seen at least
 * `minImpressions` times in both of the last two weeks of data, by how far its
 * average position moved (a move under half a place doesn't count).
 */
export function rankMoves(rows: readonly SeoRankDay[], options: { minImpressions?: number; max?: number } = {}): { winners: SeoRankMove[]; losers: SeoRankMove[]; to: string | null } {
  const to = latestDay(rows.filter((r) => r.query));
  if (!to) return { winners: [], losers: [], to: null };
  const thisFrom = addDays(to, -6);
  const lastFrom = addDays(to, -13);
  const lastTo = addDays(to, -7);
  const now = new Map(sumByQuery(rows.filter((r) => r.day >= thisFrom && r.day <= to)).map((r) => [`${r.lang}|${r.path}|${r.query}`, r]));
  const before = new Map(sumByQuery(rows.filter((r) => r.day >= lastFrom && r.day <= lastTo)).map((r) => [`${r.lang}|${r.path}|${r.query}`, r]));
  const min = options.minImpressions ?? 5;
  const moves: SeoRankMove[] = [];
  for (const [key, current] of now) {
    const previous = before.get(key);
    if (!previous || current.impressions < min || previous.impressions < min) continue;
    if (Math.abs(previous.position - current.position) < 0.5) continue;
    moves.push({ query: current.query, path: current.path, lang: current.lang, before: previous.position, after: current.position, clicks: current.clicks, impressions: current.impressions });
  }
  const weight = (m: SeoRankMove) => (m.before - m.after) * Math.log10(10 + m.impressions);
  const max = options.max ?? 10;
  return {
    winners: moves.filter((m) => m.after < m.before).sort((a, b) => weight(b) - weight(a)).slice(0, max),
    losers: moves.filter((m) => m.after > m.before).sort((a, b) => weight(a) - weight(b)).slice(0, max),
    to,
  };
}

/** For each query, the page that ranks for it (the most seen), and any other page of ours that shows for it too. */
export function pagesForQueries(rows: readonly SeoRankDay[]): (RankTotal & { others: RankTotal[] })[] {
  const totals = sumByQuery(rows);
  const byQuery = new Map<string, RankTotal[]>();
  for (const row of totals) byQuery.set(`${row.lang}|${row.query}`, [...(byQuery.get(`${row.lang}|${row.query}`) ?? []), row]);
  return [...byQuery.values()]
    .map((list) => {
      const sorted = [...list].sort((a, b) => b.impressions - a.impressions || a.position - b.position);
      return { ...sorted[0]!, others: sorted.slice(1) };
    })
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks);
}

/** The site's whole days in order, with every day between `from` and `to` (a day without data is null). */
export function dailySeries(rows: readonly SeoRankDay[], from: string, to: string): { days: string[]; clicks: (number | null)[]; impressions: (number | null)[]; position: (number | null)[] } {
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const days: string[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return {
    days,
    clicks: days.map((d) => byDay.get(d)?.clicks ?? null),
    impressions: days.map((d) => byDay.get(d)?.impressions ?? null),
    position: days.map((d) => byDay.get(d)?.position ?? null),
  };
}

/** One search's average position each day, over the pages that showed for it; null for a day without it. */
export function positionByDay(rows: readonly SeoRankDay[], days: readonly string[]): (number | null)[] {
  const byDay = new Map<string, { weighted: number; weight: number }>();
  for (const r of rows) {
    const d = byDay.get(r.day) ?? { weighted: 0, weight: 0 };
    d.weighted += r.position * Math.max(1, r.impressions);
    d.weight += Math.max(1, r.impressions);
    byDay.set(r.day, d);
  }
  return days.map((day) => {
    const d = byDay.get(day);
    return d ? Math.round((d.weighted / d.weight) * 10) / 10 : null;
  });
}
