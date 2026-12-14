import type { Lang } from "@/i18n/config";
import type { Fetch } from "./gsc";

/**
 * 269 Google's search suggestions for a few of our words: an optional
 * keyword source, off unless the team turns it on (Admin › SEO › Settings).
 * At most five short requests a run, each with a timeout.
 */

const SUGGEST_URL = "https://suggestqueries.google.com/complete/search";
export const MAX_SUGGEST_SEEDS = 5;

export async function searchSuggestions(seeds: readonly string[], lang: Lang, fetcher: Fetch = fetch): Promise<string[]> {
  const out = new Set<string>();
  for (const seed of seeds.slice(0, MAX_SUGGEST_SEEDS)) {
    try {
      const q = new URLSearchParams({ client: "firefox", hl: lang, q: seed });
      const response = await fetcher(`${SUGGEST_URL}?${q}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(3000) });
      if (!response.ok) continue;
      const data = (await response.json()) as unknown;
      const list = Array.isArray(data) && Array.isArray(data[1]) ? (data[1] as unknown[]) : [];
      for (const item of list) if (typeof item === "string" && item.length <= 80 && item !== seed) out.add(item.trim());
    } catch {
      // A suggestion that didn't come is skipped.
    }
  }
  return [...out].slice(0, 40);
}
