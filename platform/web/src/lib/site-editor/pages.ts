/**
 * 281 The public pages the site editor knows. Part 1 makes the home page
 * editable; the others follow one at a time (docs/ROADMAP.md, Phase 281),
 * and the editor lists them as coming next. Safe in server and client code.
 */

export interface SiteEditorPage {
  key: string;
  label: string;
  /** Its English address; /ar and /tr in front for the other languages. */
  path: string;
  editable: boolean;
}

export const SITE_EDITOR_PAGES: readonly SiteEditorPage[] = [
  { key: "home", label: "Home", path: "/", editable: true },
  { key: "pricing", label: "Pricing", path: "/pricing", editable: false },
  { key: "features", label: "Features", path: "/features", editable: false },
  { key: "solutions", label: "Solutions", path: "/solutions", editable: false },
  { key: "yallapp-studio", label: "Yallapp Studio", path: "/yallapp-studio", editable: false },
  { key: "templates", label: "Templates", path: "/templates", editable: false },
  { key: "how-it-works", label: "How it works", path: "/how-it-works", editable: false },
  { key: "integrations", label: "Integrations", path: "/integrations", editable: false },
  { key: "contact", label: "Contact", path: "/contact", editable: false },
  { key: "faq", label: "FAQ", path: "/faq", editable: false },
];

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
