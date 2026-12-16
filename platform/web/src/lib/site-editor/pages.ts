/**
 * 281 The public pages the site editor knows. Part 1 makes the home page
 * editable, part 3 the marketing pages (pricing, features, how it works,
 * integrations, contact, FAQ); the others follow one at a time
 * (docs/ROADMAP.md, Phase 281), and the editor lists them as coming next. Safe in server and client code.
 */

import { PRODUCT_EDITOR_PAGES } from "./products";

export interface SiteEditorPage {
  key: string;
  label: string;
  /** Its English address; /ar and /tr in front for the other languages. */
  path: string;
  editable: boolean;
}

export const SITE_EDITOR_PAGES: readonly SiteEditorPage[] = [
  { key: "home", label: "Home", path: "/", editable: true },
  { key: "pricing", label: "Pricing", path: "/pricing", editable: true },
  { key: "features", label: "Features", path: "/features", editable: true },
  { key: "solutions", label: "Solutions", path: "/solutions", editable: false },
  { key: "yallapp-studio", label: "Yallapp Studio", path: "/yallapp-studio", editable: true },
  { key: "templates", label: "Templates", path: "/templates", editable: false },
  { key: "how-it-works", label: "How it works", path: "/how-it-works", editable: true },
  { key: "integrations", label: "Integrations", path: "/integrations", editable: true },
  { key: "contact", label: "Contact", path: "/contact", editable: true },
  { key: "faq", label: "FAQ", path: "/faq", editable: true },
  // 281 Part 4: the product pages (lib/site-editor/products.ts).
  ...PRODUCT_EDITOR_PAGES.map((p) => ({ ...p, editable: true })),
];

export const PAGE_KEY = /^[a-z][a-z0-9-]{0,63}$/;

export function editablePage(key: unknown): SiteEditorPage | null {
  return SITE_EDITOR_PAGES.find((p) => p.key === key && p.editable) ?? null;
}
