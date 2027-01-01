import type { Lang } from "@/i18n/config";
import type { DataStore } from "../data/store";
import type { SeoSpeed, SeoSpeedStrategy } from "./types";

/**
 * 277 The pages' speed from Google PageSpeed Insights (free; an API key is
 * optional, `PAGESPEED_API_KEY`, for a larger daily quota): Lighthouse's
 * performance score and its lab figures (LCP, CLS, TBT, FCP), and real
 * visitors' Core Web Vitals from Chrome's data (LCP, CLS, INP) when Google
 * has them, for the page or else the whole site. A few pages a run, on phones
 * and on computers; the latest check of each is kept with its date. Only a
 * public https address can be checked (Google can't reach a local server).
 */

export const PAGESPEED_API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
/** A page is checked again when its last check is this old. */
export const SPEED_AGAIN_MS = 7 * 86_400_000;
/** PageSpeed Insights takes 10 to 30 seconds a check. */
export const SPEED_TIMEOUT_MS = 25_000;
export const DEFAULT_SPEED_PAGES = 6;
export const MAX_SPEED_PAGES = 20;
export const STRATEGIES: readonly SeoSpeedStrategy[] = ["mobile", "desktop"];

export type SpeedFetch = (url: string, init?: RequestInit) => Promise<Response>;

/** Whether Google can check pages of this address: https and not a local or private name. */
export function speedCheckable(base: string): boolean {
  try {
    const u = new URL(base);
    return u.protocol === "https:" && u.hostname.includes(".") && !/^(localhost|127\.|10\.|192\.168\.)/.test(u.hostname) && !u.hostname.endsWith(".local") && !u.hostname.endsWith(".test");
  } catch {
    return false;
  }
}

export function pageSpeedUrl(pageUrl: string, strategy: SeoSpeedStrategy, key?: string | null): string {
  const q = new URLSearchParams({ url: pageUrl, strategy, category: "performance" });
  if (key) q.set("key", key);
  return `${PAGESPEED_API}?${q}`;
}

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const ms = (value: unknown): number | null => {
  const n = num(value);
  return n === null ? null : Math.round(n);
};

type Metrics = Record<string, { percentile?: unknown } | undefined>;

/** The figures of a PageSpeed Insights answer. */
export function parsePageSpeed(data: unknown): Pick<SeoSpeed, "score" | "labLcpMs" | "labCls" | "labTbtMs" | "labFcpMs" | "fieldLcpMs" | "fieldCls" | "fieldInpMs" | "fieldSource"> {
  const d = (data ?? {}) as {
    lighthouseResult?: { categories?: { performance?: { score?: unknown } }; audits?: Record<string, { numericValue?: unknown } | undefined> };
    loadingExperience?: { metrics?: Metrics; origin_fallback?: unknown };
    originLoadingExperience?: { metrics?: Metrics };
  };
  const audits = d.lighthouseResult?.audits ?? {};
  const score = num(d.lighthouseResult?.categories?.performance?.score);
  const page = d.loadingExperience?.metrics && Object.keys(d.loadingExperience.metrics).length && d.loadingExperience.origin_fallback !== true ? d.loadingExperience.metrics : null;
  const origin = !page ? (d.originLoadingExperience?.metrics ?? (d.loadingExperience?.origin_fallback === true ? d.loadingExperience.metrics : null)) : null;
  const field = page ?? (origin && Object.keys(origin).length ? origin : null);
  const cls = num(field?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile);
  const labCls = num(audits["cumulative-layout-shift"]?.numericValue);
  return {
    score: score === null ? null : Math.round(score * 100),
    labLcpMs: ms(audits["largest-contentful-paint"]?.numericValue),
    labCls: labCls === null ? null : Math.round(labCls * 1000) / 1000,
    labTbtMs: ms(audits["total-blocking-time"]?.numericValue),
    labFcpMs: ms(audits["first-contentful-paint"]?.numericValue),
    fieldLcpMs: ms(field?.LARGEST_CONTENTFUL_PAINT_MS?.percentile),
    // Chrome's data gives CLS times 100.
    fieldCls: cls === null ? null : Math.round(cls) / 100,
    fieldInpMs: ms(field?.INTERACTION_TO_NEXT_PAINT?.percentile),
    fieldSource: page ? "page" : field ? "origin" : null,
  };
}

/** One check of one page; a failure is kept as the check's error (and its figures empty). */
export async function checkPageSpeed(
  fetcher: SpeedFetch,
  page: { path: string; lang: Lang; url: string },
  strategy: SeoSpeedStrategy,
  options: { key?: string | null; timeoutMs: number; now: Date },
): Promise<SeoSpeed> {
  const empty = { score: null, labLcpMs: null, labCls: null, labTbtMs: null, labFcpMs: null, fieldLcpMs: null, fieldCls: null, fieldInpMs: null, fieldSource: null } as const;
  const base = { path: page.path, lang: page.lang, strategy, checkedAt: options.now };
  try {
    const response = await fetcher(pageSpeedUrl(page.url, strategy, options.key), { headers: { accept: "application/json" }, signal: AbortSignal.timeout(options.timeoutMs) });
    const data = (await response.json().catch(() => null)) as { error?: { message?: unknown } } | null;
    if (!response.ok) {
      const message = typeof data?.error?.message === "string" ? data.error.message : "";
      const why = response.status === 429 ? "Google's free quota for today is used up; it's checked again later" : `PageSpeed Insights answered ${response.status}${message ? `: ${message}` : ""}`;
      return { ...base, ...empty, error: why.slice(0, 300) };
    }
    const figures = parsePageSpeed(data);
    return { ...base, ...figures, error: figures.score === null ? "PageSpeed Insights gave no score" : null };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return { ...base, ...empty, error: timedOut ? "PageSpeed Insights took too long; it's checked again later" : "PageSpeed Insights couldn't be reached" };
  }
}

/**
 * The pages to check next, at most `count`: those never checked first (the
 * home pages, then by sitemap priority, English first), then those checked
 * longest ago, once their check is a week old.
 */
export function speedDue<T extends { path: string; lang: Lang; priority: number }>(pages: readonly T[], checked: readonly SeoSpeed[], now: Date, count: number): T[] {
  if (count <= 0) return [];
  // A page counts as checked when both its checks are there; the older one decides when it's checked again.
  const last = new Map<string, number>();
  const checks = new Map<string, number>();
  for (const row of checked) {
    const key = `${row.lang}:${row.path}`;
    const at = row.checkedAt.getTime();
    last.set(key, last.has(key) ? Math.min(last.get(key)!, at) : at);
    checks.set(key, (checks.get(key) ?? 0) + 1);
  }
  const complete = new Set([...checks.entries()].filter(([, n]) => n >= STRATEGIES.length).map(([key]) => key));
  const langOrder = (lang: Lang) => (lang === "en" ? 0 : lang === "ar" ? 1 : 2);
  const never = pages.filter((p) => !complete.has(`${p.lang}:${p.path}`)).sort((a, b) => Number(b.path === "/") - Number(a.path === "/") || b.priority - a.priority || langOrder(a.lang) - langOrder(b.lang));
  const old = pages
    .filter((p) => complete.has(`${p.lang}:${p.path}`) && now.getTime() - last.get(`${p.lang}:${p.path}`)! >= SPEED_AGAIN_MS)
    .sort((a, b) => last.get(`${a.lang}:${a.path}`)! - last.get(`${b.lang}:${b.path}`)!);
  return [...never, ...old].slice(0, count);
}

/** Checks the pages on phones and computers at once, each saved as it comes; how many checks gave a score. */
export async function checkSpeedOf(
  store: DataStore,
  fetcher: SpeedFetch,
  pages: readonly { path: string; lang: Lang; url: string }[],
  options: { key?: string | null; timeoutMs: number; now: () => Date },
): Promise<number> {
  const results = await Promise.all(
    pages.flatMap((page) =>
      STRATEGIES.map(async (strategy) => {
        const result = await checkPageSpeed(fetcher, page, strategy, { key: options.key, timeoutMs: options.timeoutMs, now: options.now() });
        try {
          await store.saveSeoSpeed(result);
        } catch (error) {
          console.error("[seo] speed save", error instanceof Error ? error.message : String(error));
        }
        return result.score !== null;
      }),
    ),
  );
  return results.filter(Boolean).length;
}

export type Rating = "good" | "improve" | "poor";

/** Google's bands for each figure: good, needs improvement, poor. */
export function rate(metric: "score" | "lcp" | "cls" | "inp" | "tbt", value: number | null): Rating | null {
  if (value === null) return null;
  switch (metric) {
    case "score":
      return value >= 90 ? "good" : value >= 50 ? "improve" : "poor";
    case "lcp":
      return value <= 2500 ? "good" : value <= 4000 ? "improve" : "poor";
    case "cls":
      return value <= 0.1 ? "good" : value <= 0.25 ? "improve" : "poor";
    case "inp":
      return value <= 200 ? "good" : value <= 500 ? "improve" : "poor";
    case "tbt":
      return value <= 200 ? "good" : value <= 600 ? "improve" : "poor";
  }
}

/** The LCP and CLS people see: real visitors' when Google has them, else the lab test's. */
export function shownVitals(row: SeoSpeed): { lcpMs: number | null; cls: number | null; inpMs: number | null; field: boolean } {
  const field = row.fieldSource !== null && (row.fieldLcpMs !== null || row.fieldCls !== null);
  return { lcpMs: field ? row.fieldLcpMs : row.labLcpMs, cls: field ? row.fieldCls : row.labCls, inpMs: row.fieldInpMs, field };
}

/** The worst first: no score last, then the lowest score, then the slowest LCP. */
export function worstFirst(a: SeoSpeed, b: SeoSpeed): number {
  if ((a.score === null) !== (b.score === null)) return a.score === null ? 1 : -1;
  return (a.score ?? 0) - (b.score ?? 0) || (shownVitals(b).lcpMs ?? 0) - (shownVitals(a).lcpMs ?? 0) || a.path.localeCompare(b.path);
}
