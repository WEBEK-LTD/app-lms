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
  // 301
  { href: "/admin/mailboxes", label: "Mailboxes", icon: "inbox", words: "mailboxes email mailbox imap smtp inbox password team yallapp business" },
  // 290
  { href: "/admin/settings/cards", label: "Settings › Business cards", icon: "badge", words: "business cards nfc card vcard contact qr /card person company" },
  { href: "/admin/seo/settings", label: "SEO › Settings", icon: "settings", words: "seo settings search console google connect suggestions" },
  // 281 The site editor.
  { href: "/admin/site-editor", label: "Site editor", icon: "edit_square", words: "site editor website page home builder drag drop sections widgets publish versions" },
  // 280 Admin › SEO › Settings' sections.
  { href: "/admin/seo/settings/titles", label: "SEO › Settings › Titles", icon: "title", words: "seo title template separator brand meta description home page" },
  { href: "/admin/seo/settings/social", label: "SEO › Settings › Social sharing", icon: "share", words: "seo social share image open graph twitter x facebook profiles" },
  { href: "/admin/seo/settings/schema", label: "SEO › Settings › Structured data", icon: "code", words: "seo schema structured data json-ld organization logo breadcrumbs faq" },
  { href: "/admin/seo/settings/verification", label: "SEO › Settings › Verification", icon: "verified", words: "seo webmaster verification google bing yandex baidu pinterest meta tag" },
  { href: "/admin/seo/settings/robots", label: "SEO › Settings › robots.txt", icon: "block", words: "seo robots.txt crawlers disallow allow block" },
  { href: "/admin/seo/settings/sitemap", label: "SEO › Settings › Sitemap", icon: "map", words: "seo sitemap priority change frequency exclude" },
  { href: "/admin/seo/settings/indexnow", label: "SEO › Settings › IndexNow", icon: "bolt", words: "seo indexnow bing yandex instant indexing key" },
  { href: "/admin/seo/settings/transfer", label: "SEO › Settings › Export and import", icon: "download", words: "seo settings export import json backup" },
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
