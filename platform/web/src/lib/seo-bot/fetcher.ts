import { safeFetch } from "../net/safe-fetch";
import { COMPETITORS } from "../compare";
import type { SeoCompetitor } from "./types";

/**
 * 269 The SEO bot reads competitors' public pages politely: through the
 * checked fetch (lib/net/safe-fetch.ts: public addresses only), only where
 * their robots.txt allows it, with a timeout and a size limit on each
 * request, a pause between two requests to the same site, a small number of
 * pages a run, and a User-Agent that names the bot and nobody.
 */

export const BOT_TOKEN = "YallappSEOBot";
export const USER_AGENT = `Mozilla/5.0 (compatible; ${BOT_TOKEN}/1.0; +https://yallapp.com.tr)`;
export const FETCH_TIMEOUT_MS = 6000;
const ROBOTS_TIMEOUT_MS = 4000;
const MAX_BYTES = 600_000;
/** At least this long between two requests to the same site. */
export const SAME_SITE_GAP_MS = 1500;

export type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

/** The competitors the /compare pages name, with the public pages they cite: the starting list in Admin › SEO › Competitors. */
export function defaultCompetitors(): SeoCompetitor[] {
  return COMPETITORS.map((c) => {
    const urls = new Set<string>();
    for (const source of c.sources) {
      try {
        const u = new URL(source.url);
        urls.add(`${u.origin}/`);
        urls.add(u.toString());
      } catch {
        // Not an address.
      }
    }
    return { name: c.name, urls: [...urls].slice(0, 4) };
  });
}

/** An address the bot may be given: http(s), no credentials, a dotted host name, not too long. */
export function cleanCompetitorUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text || text.length > 300) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (u.username || u.password || !u.hostname.includes(".") || /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname) || u.hostname.startsWith("[")) return null;
    if (u.port && u.port !== "443" && u.port !== "80") return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

/** Reads a body up to `max` bytes (the rest is left), as text. */
async function readLimited(response: Response, max: number): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (size < max) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      size += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  const all = new Uint8Array(Math.min(size, max));
  let at = 0;
  for (const chunk of chunks) {
    const part = chunk.subarray(0, Math.max(0, all.length - at));
    all.set(part, at);
    at += part.byteLength;
    if (at >= all.length) break;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(all);
}

/** One group of robots.txt rules. */
interface RobotsGroup {
  agents: string[];
  rules: { allow: boolean; path: string }[];
  delay: number | null;
}

/** robots.txt's groups (RFC 9309), with Crawl-delay where given. */
export function parseRobots(text: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const field = m[1]!.toLowerCase();
    const value = m[2]!.trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [], delay: null };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!current) continue;
    if (field === "allow" || field === "disallow") {
      if (value) current.rules.push({ allow: field === "allow", path: value });
      else if (field === "disallow") continue;
    } else if (field === "crawl-delay") {
      const n = Number(value);
      if (Number.isFinite(n) && n >= 0) current.delay = n;
    }
  }
  return groups;
}

function ruleMatches(rule: string, path: string): boolean {
  const anchored = rule.endsWith("$");
  const body = anchored ? rule.slice(0, -1) : rule;
  const pattern = body
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(path);
}

/** Whether the bot may read the path, and the site's Crawl-delay for it: its own group, else `*`; the longest matching rule wins, Allow on a tie. */
export function robotsAllow(groups: RobotsGroup[], path: string, token = BOT_TOKEN): { allowed: boolean; delay: number | null } {
  const own = groups.filter((g) => g.agents.some((a) => a !== "*" && token.toLowerCase().includes(a)));
  const chosen = own.length ? own : groups.filter((g) => g.agents.includes("*"));
  let best: { allow: boolean; length: number } | null = null;
  for (const group of chosen) {
    for (const rule of group.rules) {
      if (!ruleMatches(rule.path, path)) continue;
      const length = rule.path.length;
      if (!best || length > best.length || (length === best.length && rule.allow)) best = { allow: rule.allow, length };
    }
  }
  const delay = chosen.map((g) => g.delay).find((d) => d !== null) ?? null;
  return { allowed: best ? best.allow : true, delay };
}

export interface PoliteFetcherOptions {
  fetcher?: Fetcher;
  /** For tests: the clock and the wait. */
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

/** Reads pages one site at a time: robots.txt first (once a site), then the page if allowed, a gap between requests to a site. */
export class PoliteFetcher {
  private robots = new Map<string, Promise<RobotsGroup[] | "blocked">>();
  private lastHit = new Map<string, number>();
  private readonly fetcher: Fetcher;
  private readonly now: () => number;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(options: PoliteFetcherOptions = {}) {
    this.fetcher = options.fetcher ?? ((url, init) => safeFetch(url, init));
    this.now = options.now ?? Date.now;
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  }

  private async wait(origin: string, delaySeconds: number | null): Promise<void> {
    const gap = Math.max(SAME_SITE_GAP_MS, Math.min(delaySeconds ?? 0, 10) * 1000);
    const last = this.lastHit.get(origin);
    if (last !== undefined) {
      const left = last + gap - this.now();
      if (left > 0) await this.sleep(left);
    }
    this.lastHit.set(origin, this.now());
  }

  private async get(url: string, timeoutMs: number, accept: string): Promise<Response> {
    return this.fetcher(url, { headers: { "user-agent": USER_AGENT, accept, "accept-language": "en,ar;q=0.8,tr;q=0.8" }, redirect: "follow", signal: AbortSignal.timeout(timeoutMs) });
  }

  private rulesFor(origin: string): Promise<RobotsGroup[] | "blocked"> {
    let rules = this.robots.get(origin);
    if (!rules) {
      rules = (async () => {
        try {
          await this.wait(origin, null);
          const response = await this.get(`${origin}/robots.txt`, ROBOTS_TIMEOUT_MS, "text/plain");
          // No robots.txt (4xx): everything allowed. A server error: nothing, to be safe.
          if (response.status >= 500) return "blocked" as const;
          if (!response.ok) return [];
          return parseRobots(await readLimited(response, 200_000));
        } catch {
          return "blocked" as const;
        }
      })();
      this.robots.set(origin, rules);
    }
    return rules;
  }

  /** A page's HTML, or why it wasn't read. */
  async page(url: string): Promise<{ ok: true; html: string } | { ok: false; why: string }> {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return { ok: false, why: "Not an address" };
    }
    const rules = await this.rulesFor(u.origin);
    if (rules === "blocked") return { ok: false, why: "robots.txt couldn't be read" };
    const { allowed, delay } = robotsAllow(rules, `${u.pathname}${u.search}`);
    if (!allowed) return { ok: false, why: "robots.txt doesn't allow it" };
    if (delay !== null && delay > 10) return { ok: false, why: "robots.txt asks for long waits" };
    try {
      await this.wait(u.origin, delay);
      const response = await this.get(u.toString(), FETCH_TIMEOUT_MS, "text/html,application/xhtml+xml");
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        return { ok: false, why: `HTTP ${response.status}` };
      }
      const type = response.headers.get("content-type") ?? "";
      if (type && !/html/i.test(type)) {
        await response.body?.cancel().catch(() => undefined);
        return { ok: false, why: "Not a web page" };
      }
      return { ok: true, html: await readLimited(response, MAX_BYTES) };
    } catch (error) {
      return { ok: false, why: error instanceof Error && error.name === "TimeoutError" ? "Timed out" : "Couldn't be reached" };
    }
  }
}
