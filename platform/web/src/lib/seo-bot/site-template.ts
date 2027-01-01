import type { Lang } from "@/i18n/config";
import { saysKeyword } from "./keywords";

/**
 * 280 Admin › SEO › Settings' titles and the page editor's focus keyword,
 * the parts the browser needs too (the live previews and checks): the kinds
 * of page, the template variables, filling a template, and the focus
 * keyword's checks. Nothing here reads the server.
 */

/** The kinds of public page (lib/seo-bot/pages.ts `pageKind`), each with its own templates, sitemap entry and indexing. */
export const SEO_KINDS = ["home", "page", "solution", "doc", "template", "designer", "compare", "story", "demo", "legal"] as const;
export type SeoKind = (typeof SEO_KINDS)[number];

/** A kind's name in each language, for the admin and the `%kind%` variable. */
export const KIND_NAMES: Record<SeoKind, Record<Lang, string>> = {
  home: { en: "Home", ar: "الرئيسية", tr: "Ana sayfa" },
  page: { en: "Page", ar: "صفحة", tr: "Sayfa" },
  solution: { en: "Solution", ar: "حل", tr: "Çözüm" },
  doc: { en: "Documentation", ar: "التوثيق", tr: "Belgeler" },
  template: { en: "Template", ar: "قالب", tr: "Şablon" },
  designer: { en: "Designer", ar: "مصمم", tr: "Tasarımcı" },
  compare: { en: "Comparison", ar: "مقارنة", tr: "Karşılaştırma" },
  story: { en: "Studio story", ar: "قصة الاستوديو", tr: "Studio hikâyesi" },
  demo: { en: "Demo", ar: "تجربة", tr: "Demo" },
  legal: { en: "Legal", ar: "قانوني", tr: "Yasal" },
};

/** The separators a title may use between its parts. */
export const SEPARATORS = ["·", "-", "–", "—", "|", "•", "›", "»", ":", "/"] as const;
export const DEFAULT_SEPARATOR = "·";
export const DEFAULT_BRAND = "Yallapp";
/** The site's title as it was before these settings: the page's title, the separator and the brand (the root layout's "%s · Yallapp"). */
export const DEFAULT_TITLE_TEMPLATE = "%title% %sep% %brand%";
export const TITLE_VARIABLES = ["%title%", "%sep%", "%brand%", "%kind%"] as const;
export const DESCRIPTION_VARIABLES = ["%description%", "%title%", "%sep%", "%brand%", "%kind%"] as const;

/** A template with its variables filled, spaces folded and no separator left at an end. */
export function fillTemplate(template: string, vars: Record<string, string>): string {
  const filled = template.replace(/%([a-z_]+)%/g, (whole, name: string) => vars[name] ?? whole);
  const sep = vars.sep ? vars.sep.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : null;
  let out = filled.replace(/\s+/g, " ").trim();
  if (sep) out = out.replace(new RegExp(`^(${sep}\\s*)+|(\\s*${sep})+$`, "g"), "").trim();
  return out;
}

/** What a page's whole title is with these settings for its language and kind; the page's own title is `title` (without the brand). */
export function titleFrom(
  settings: { separator: string | null; template: string | null; brand: string | null; kindTemplate: string | null },
  title: string,
  kindName: string,
): string {
  const template = settings.kindTemplate || settings.template || DEFAULT_TITLE_TEMPLATE;
  return fillTemplate(template, { title, sep: settings.separator || DEFAULT_SEPARATOR, brand: settings.brand || DEFAULT_BRAND, kind: kindName });
}

/** An example page for the preview: its own title, without the brand. */
export interface TitleSample {
  kind: SeoKind;
  lang: Lang;
  title: string;
  description: string;
}
export type TitleLangFields = { separator: string; template: string; brand: string; defaultDescription: string; homeTitle: string; homeDescription: string };
export type TitleKindFields = { title: string; description: string };

/** A page of a kind and a language with the titles' settings as typed: what Google would show of it. `home`: the home page's own texts. */
export function titlesPreview(input: { lang: Lang; kind: SeoKind; own: TitleLangFields; kindFields: TitleKindFields | undefined; samples: readonly TitleSample[]; home: { title: string; description: string } }): { sample: TitleSample; home: boolean; title: string; description: string } {
  const { lang, kind, own, kindFields, samples } = input;
  const sample = samples.find((s) => s.kind === kind && s.lang === lang) ?? samples.find((s) => s.kind === kind) ?? { kind, lang, title: KIND_NAMES[kind].en, description: "" };
  const kindName = KIND_NAMES[kind][lang];
  const home = kind === "home";
  const title = home
    ? own.homeTitle.trim() || input.home.title
    : titleFrom({ separator: own.separator.trim() || null, template: own.template.trim() || null, brand: own.brand.trim() || null, kindTemplate: kindFields?.title.trim() || null }, sample.title, kindName);
  const template = kindFields?.description.trim();
  const base = home ? own.homeDescription.trim() || input.home.description : sample.description || own.defaultDescription.trim();
  const description =
    !home && template ? fillTemplate(template, { description: base, title: sample.title, sep: own.separator.trim() || DEFAULT_SEPARATOR, brand: own.brand.trim() || DEFAULT_BRAND, kind: kindName }) : base;
  return { sample, home, title, description };
}

// ---------------------------------------------------------------------------
// A page's focus keyword

export interface FocusCheck {
  id: "title" | "description" | "address" | "heading" | "intro";
  label: string;
  /** null: can't be checked (the address of an Arabic or Turkish page is in English; the page's text isn't known). */
  pass: boolean | null;
  hint: string;
}

/** The address's words: /solutions/food-delivery is "solutions food delivery". */
const addressWords = (path: string) => path.replace(/[/_-]+/g, " ").trim();

/**
 * Whether a page says its focus keyword where it counts: its title, its
 * description, its address, its main heading and its first paragraph (when
 * the page's data has them). Words match with their endings ("apps" for
 * "app", Turkish suffixes).
 */
export function focusChecks(keyword: string, page: { title: string; description: string; path: string; h1?: string | null; summary?: string | null }, lang: Lang): FocusCheck[] {
  const k = keyword.replace(/\s+/g, " ").trim();
  if (!k) return [];
  const says = (text: string | null | undefined) => (text ? saysKeyword(text, k, lang) : false);
  const latin = /^[\p{Script=Latin}\d\s'-]+$/u.test(k);
  const checks: FocusCheck[] = [
    { id: "title", label: "In the title", pass: says(page.title), hint: "Near the start is best." },
    { id: "description", label: "In the description", pass: says(page.description), hint: "Search engines show the words people searched for in bold." },
    {
      id: "address",
      label: "In the address",
      pass: lang !== "en" && !latin ? null : says(addressWords(page.path)) || saysKeyword(addressWords(page.path), k.toLowerCase(), "en"),
      hint: lang !== "en" && !latin ? "Addresses are in English, for every language." : "Addresses are fixed by the site; a new one needs a redirect from the old.",
    },
  ];
  if (page.h1 !== undefined) checks.push({ id: "heading", label: "In the main heading", pass: page.h1 ? says(page.h1) : null, hint: page.h1 ? "The page's own heading, from its content." : "The page's heading isn't known here." });
  if (page.summary !== undefined) checks.push({ id: "intro", label: "In the first paragraph", pass: page.summary ? says(page.summary) : null, hint: page.summary ? "The page's own first paragraph, from its content." : "The page's first paragraph isn't known here." });
  return checks;
}
