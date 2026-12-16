/**
 * 281 The public pages the site editor knows. Part 1 makes the home page
 * editable, part 3 the marketing pages (pricing, features, how it works,
 * integrations, contact, FAQ), part 5 the Solutions, Templates and Docs
 * pages and the page templates (a solution's, a template's, a story's, an
 * article's and an occasion's page, each edited once for every page of
 * its kind); the others follow one at a time (docs/ROADMAP.md, Phase 281),
 * and the editor lists them as coming next. Safe in server and client code.
 */

import { PRODUCT_EDITOR_PAGES } from "./products";

export interface SiteEditorPage {
  key: string;
  label: string;
  /** Its English address; /ar and /tr in front for the other languages. */
  path: string;
  editable: boolean;
  /** 281 part 5: a page template, edited once for every page of its kind (lib/site-editor/templates.ts); its name in sentences ("the solution pages"). */
  template?: string;
}

export const SITE_EDITOR_PAGES: readonly SiteEditorPage[] = [
  { key: "home", label: "Home", path: "/", editable: true },
  { key: "pricing", label: "Pricing", path: "/pricing", editable: true },
  { key: "features", label: "Features", path: "/features", editable: true },
  { key: "solutions", label: "Solutions", path: "/solutions", editable: true },
  { key: "yallapp-studio", label: "Yallapp Studio", path: "/yallapp-studio", editable: true },
  { key: "templates", label: "Templates", path: "/templates", editable: true },
  { key: "how-it-works", label: "How it works", path: "/how-it-works", editable: true },
  { key: "integrations", label: "Integrations", path: "/integrations", editable: true },
  { key: "contact", label: "Contact", path: "/contact", editable: true },
  { key: "faq", label: "FAQ", path: "/faq", editable: true },
  // 281 Part 4: the product pages (lib/site-editor/products.ts).
  ...PRODUCT_EDITOR_PAGES.map((p) => ({ ...p, editable: true })),
  // 281 part 5: the documentation's index, and the page templates (lib/site-editor/templates.ts).
  { key: "docs", label: "Docs", path: "/docs", editable: true },
  { key: "solution", label: "Solution page (template)", path: "/solutions", editable: true, template: "solution pages" },
  { key: "template", label: "Template page (template)", path: "/templates", editable: true, template: "template pages" },
  { key: "story", label: "Story page (template)", path: "/yallapp-studio", editable: true, template: "story pages" },
  { key: "doc", label: "Doc article (template)", path: "/docs", editable: true, template: "documentation articles" },
  { key: "occasion", label: "Occasion page (template)", path: "/black-friday", editable: true, template: "occasion pages" },
];

/** 281 part 5: the page in sentences: "the Pricing page", or a page template's "the solution pages' template". */
export function pageNoun(page: Pick<SiteEditorPage, "label" | "template">): string {
  return page.template ? `the ${page.template}' template` : `the ${page.label} page`;
}

export const PAGE_KEY = /^[a-z][a-z0-9-]{0,63}$/;

export function editablePage(key: unknown): SiteEditorPage | null {
  return SITE_EDITOR_PAGES.find((p) => p.key === key && p.editable) ?? null;
}

/**
 * 281 Part 2: the header and footer, shared by every public page, are
 * documents of their own, edited once (and from any page's canvas).
 */
export const SITE_PARTS = [
  { key: "header", label: "Header", path: "/" },
  { key: "footer", label: "Footer", path: "/" },
] as const satisfies readonly Omit<SiteEditorPage, "editable">[];

export type SitePart = (typeof SITE_PARTS)[number]["key"];

export function isPartKey(key: unknown): key is SitePart {
  return key === "header" || key === "footer";
}

/** 281 A page made from scratch in the editor: "page-" and a random id (its address can change, its key never does). */
export const CUSTOM_PAGE_KEY = /^page-[a-z0-9]{6,24}$/;

export function isCustomPageKey(key: unknown): key is string {
  return typeof key === "string" && CUSTOM_PAGE_KEY.test(key);
}
