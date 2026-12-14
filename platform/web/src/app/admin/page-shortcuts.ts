import type { IconName } from "@/components/icon-names";

/**
 * 269 Admin pages the search palette offers by name (beside the clients it
 * finds): typing "seo", "keywords" or "search console" shows Admin › SEO's.
 */
export interface PageShortcut {
  href: string;
  label: string;
  icon: IconName;
  /** Other words it's found by. */
  words: string;
}

export const PAGE_SHORTCUTS: readonly PageShortcut[] = [
  { href: "/admin/seo", label: "SEO", icon: "travel_explore", words: "seo search engine google health score bot titles descriptions meta" },
  { href: "/admin/seo/audit", label: "SEO › Audit", icon: "fact_check", words: "seo audit issues errors titles descriptions duplicates canonical hreflang json-ld" },
  { href: "/admin/seo/keywords", label: "SEO › Keywords", icon: "travel_explore", words: "seo keywords search console queries competitors gap" },
  { href: "/admin/seo/changes", label: "SEO › Changes", icon: "history", words: "seo changes undo pause bot log" },
  { href: "/admin/seo/competitors", label: "SEO › Competitors", icon: "travel_explore", words: "seo competitors rivals pages" },
  { href: "/admin/seo/settings", label: "SEO › Settings", icon: "settings", words: "seo settings search console google connect suggestions" },
];

/** The shortcuts every typed word (two letters or more) is found in, at most four. */
export function matchShortcuts(query: string): PageShortcut[] {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
  if (!words.length) return [];
  return PAGE_SHORTCUTS.filter((s) => {
    const text = `${s.label} ${s.words}`.toLowerCase();
    return words.every((w) => text.includes(w));
  }).slice(0, 4);
}
