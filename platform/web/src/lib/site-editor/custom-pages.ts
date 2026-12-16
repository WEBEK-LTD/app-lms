import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { RESERVED_SLUGS } from "./addresses";
import { newSection, ownText, PAGE_SLUG, PAGE_SLUG_MAX } from "./document";

export { RESERVED_SLUGS } from "./addresses";
import type { SiteDocument, SiteSection } from "./types";

/**
 * 281 Pages made from scratch in the site editor ("+ New page"): an
 * address under the site's root (/summer-offer, and /ar/summer-offer and
 * /tr/summer-offer like every page), a title and a description for search
 * engines and shared links, and sections from the basic widgets and the
 * site's shared sections. Its address can't be one of the site's own pages,
 * an address with a redirect (Admin › SEO › Redirects), a reserved one or
 * another page's. Safe in server and client code.
 */


/** The address as typed, made an address's words: "Summer Offer!" is "summer-offer". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/^\/+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, PAGE_SLUG_MAX)
    .replace(/-+$/, "");
}

/** A page's address in a language: /summer-offer, /ar/summer-offer. */
export function customPagePath(slug: string, lang: Lang = "en"): string {
  return localePath(lang, `/${slug}`);
}

export interface AddressCheck {
  /** Other pages made in the editor: their keys and addresses (drafts' and published). */
  pages: readonly { key: string; slugs: readonly string[] }[];
  /** The redirects of Admin › SEO › Redirects, from their English addresses. */
  redirects: readonly { fromPath: string }[];
}

/** Why a page made in the editor can't have this address, in words for the team; null when it can. */
export function addressProblem(slug: string, key: string | null, check: AddressCheck): string | null {
  if (!slug) return "Choose the page's address.";
  if (slug.length < 2 || slug.length > PAGE_SLUG_MAX || !PAGE_SLUG.test(slug)) return `The address: 2 to ${PAGE_SLUG_MAX} characters, small letters, digits and dashes between words (like summer-offer).`;
  if (RESERVED_SLUGS.has(slug)) return `/${slug} is one of the site's own addresses. Choose another.`;
  if (check.redirects.some((r) => r.fromPath === `/${slug}` || r.fromPath.startsWith(`/${slug}/`))) return `/${slug} has a redirect in Admin › SEO › Redirects. Choose another address, or remove the redirect first.`;
  if (check.pages.some((p) => p.key !== key && p.slugs.includes(slug))) return `Another page made in the editor has the address /${slug}.`;
  return null;
}

/** The layouts a new page can start from. */
export const PAGE_LAYOUTS = [
  { id: "empty", name: "Empty", text: "A blank page: drag widgets onto it." },
  { id: "landing", name: "Landing", text: "A hero, features, numbers, questions and the contact band." },
  { id: "campaign", name: "Campaign", text: "A hero for an offer, its points, a call to action and the contact band." },
  { id: "text", name: "Simple text", text: "A title and paragraphs, for news or a short story." },
] as const;

export type PageLayout = (typeof PAGE_LAYOUTS)[number]["id"];

export function isPageLayout(value: unknown): value is PageLayout {
  return PAGE_LAYOUTS.some((l) => l.id === value);
}

/** The page's title in the field, in English: the other languages show it too until it's translated (the editor marks it). */
function withTitle(section: SiteSection, field: string, title: string): SiteSection {
  const content: SiteSection["content"] = {};
  for (const [lang, values] of Object.entries(section.content) as [Lang, Record<string, string>][]) {
    const rest = Object.fromEntries(Object.entries(values).filter(([name]) => name !== field));
    if (lang === "en") content.en = { ...rest, [field]: title };
    else if (Object.keys(rest).length) content[lang] = rest;
  }
  return { ...section, content };
}

/** A new page's document: its layout's sections (their starting texts), its address and its English title. */
export function newPageDocument(layout: PageLayout, slug: string, title: string): SiteDocument {
  const types: Record<PageLayout, string[]> = {
    empty: [],
    landing: ["sectionHero", "sectionFeatures", "sectionNumbers", "sectionFaq", "sectionContact"],
    campaign: ["sectionHero", "iconList", "sectionCta", "sectionContact"],
    text: ["heading", "text"],
  };
  const sections = types[layout].map((type) => newSection(type));
  const first = sections[0];
  if (first?.type === "sectionHero") sections[0] = withTitle(first, "title", title);
  if (first?.type === "heading") sections[0] = { ...withTitle(first, "text", title), style: { ...first.style, level: "h1" } };
  if (layout === "campaign" && sections[0]) sections[0] = withTitle(sections[0], "badge", "Limited offer");
  return { version: 1, sections, meta: { slug, text: { en: { title } }, image: "" } };
}

/** A page's title in a language (its English one where it has none). */
export function pageTitle(doc: Pick<SiteDocument, "meta">, lang: Lang): string {
  const text = doc.meta?.text ?? {};
  return ownText(text, lang, "title") || ownText(text, "en", "title");
}

/** A page's description in a language (its English one where it has none). */
export function pageDescription(doc: Pick<SiteDocument, "meta">, lang: Lang): string {
  const text = doc.meta?.text ?? {};
  return ownText(text, lang, "description") || ownText(text, "en", "description");
}

/** A page's main heading in a language: its hero's title, or its first heading of level 1. */
export function pageH1(doc: SiteDocument, lang: Lang): string | null {
  for (const section of doc.sections) {
    const field = section.type === "sectionHero" ? "title" : section.type === "heading" && section.style.level === "h1" ? "text" : null;
    if (field) return ownText(section.content, lang, field) || ownText(section.content, "en", field) || null;
  }
  return null;
}
