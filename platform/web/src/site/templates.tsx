import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Lang } from "@/i18n";
import { getStore } from "@/lib/data";
import { kindNameFor } from "@/lib/marketing-lang";
import { NO_INDEX } from "@/lib/seo";
import { templateKinds } from "@/lib/studio-market/kinds";
import { MARKET_PATH, publicTemplate, templatePath } from "@/lib/studio-market/public";
import { templateText } from "@/lib/studio-market/templates";
import { templatesText } from "./templates-text";
import { isFiltered, TemplateFrame, templateData, TemplatesFrame } from "./templates-sections";
import { TemplateBody } from "./page-templates";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { BRAND, SEPARATOR, TITLE_MAX } from "@/lib/seo-bot/text";

/**
 * 106.13 Studio Market on the website, for visitors who aren't signed in:
 * the market (/templates) and a template's page (/templates/<slug>), in
 * English, Arabic (Modern Standard Arabic, right to left) and Turkish. The
 * dashboard's market in the website's chrome: the same cards, prices
 * (lib/studio-market: "From $X/mo", "$X once", "Free", the old price struck
 * through with the Sale or Flash sale pill and its countdown), phones and
 * demo (components/studio-market), in the same two looks: "Gallery" by day
 * and "Night showroom" by night, with the site's light and dark. A plan's
 * button and "Preview it on my app first" go to the dashboard's checkout or
 * demo: straight there when signed in, through sign-up or sign-in first
 * otherwise (lib/studio-market/public.ts). Only what buyers see in the
 * dashboard: never a designer's email, account, ID or payout details, nor
 * their country.
 */

export { isFiltered };

/** A visitor's search and filters, as the sections read them (a value given twice isn't one). */
function stringParams(params: Record<string, string | string[] | undefined>): Record<string, string> {
  return Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

// ——— The market ———

export async function templatesMetadata(lang: Lang, filtered = false): Promise<Metadata> {
  const x = templatesText(lang);
  const base = await seoPageMetadata(lang, { title: x.metaTitle, description: x.metaDescription, path: MARKET_PATH, image: `${MARKET_PATH}/opengraph-image` });
  // A search or a filter is the market again: its canonical is /templates, and it isn't indexed on its own.
  return filtered ? { ...base, robots: { index: false, follow: true } } : base;
}

/** 281 part 5 The market: its sections (src/site/templates-sections.tsx), from the site editor once published there. */
export async function TemplatesPage({ lang, params }: { lang: Lang; params: Record<string, string | string[] | undefined> }) {
  const now = new Date();
  return (
    <TemplatesFrame lang={lang} now={now}>
      <TemplateBody page="templates" lang={lang} params={stringParams(params)} now={now} />
    </TemplatesFrame>
  );
}

// ——— A template's page ———

/** 322 A template's title in a search: its name, then the longest of these that still shows whole beside "Yallapp". */
export function templateTitle(lang: Lang, title: string, kind: string | undefined): string {
  const ends = {
    en: [...(kind ? [`${kind.toLowerCase()} app template`] : []), "app template"],
    ar: [...(kind ? [`قالب تطبيق ${kind}`] : []), "قالب تطبيق"],
    tr: [...(kind ? [`${kind} uygulama şablonu`] : []), "uygulama şablonu"],
  }[lang];
  return [...ends.map((end) => `${title} · ${end}`), title].find((text) => `${text}${SEPARATOR}${BRAND}`.length <= TITLE_MAX) ?? title;
}

export async function templateMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const found = await publicTemplate(await getStore(), slug);
  if (!found) return { title: templatesText(lang).eyebrow, robots: NO_INDEX };
  const text = templateText(found.template, lang);
  const own = (text.short || text.description || "").replace(/\s+/g, " ").trim();
  const kind = templateKinds(found.template).map((k) => kindNameFor(lang, k.name))[0];
  // 268 Its own words after what it is, by whom: each template's description is its own (looks of one demo shared the same line).
  const lead = {
    en: `${text.title} by ${found.designer.name}, ${kind ? `${/^[aeiou]/i.test(kind) ? "an" : "a"} ${kind.toLowerCase()} app template` : "an app template"} for Yallapp Studio.`,
    ar: `${text.title} من ${found.designer.name}، ${kind ? `قالب تطبيق ${kind}` : "قالب تطبيق"} لـ Yallapp Studio.`,
    tr: `${found.designer.name} imzalı ${text.title}, Yallapp Studio için ${kind ? `bir ${kind} uygulama şablonu` : "bir uygulama şablonu"}.`,
  }[lang];
  const description = own ? `${lead} ${own}` : `${lead} ${templatesText(lang).metaDescription}`;
  return seoPageMetadata(lang, { title: templateTitle(lang, text.title, kind), description, path: templatePath(found.template.slug), image: `${templatePath(found.template.slug)}/opengraph-image` });
}

/** 281 part 5 A template's page: the template page template's sections (src/site/templates-sections.tsx), each showing this template. */
export async function TemplatePublicPage({ lang, slug, demo }: { lang: Lang; slug: string; demo?: string | string[] }) {
  const now = new Date();
  const data = await templateData(lang, slug, now.getTime());
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (data === "missing") return redirectOrNotFound(lang, `/templates/${slug}`);
  if (data === "no-file") notFound();
  return (
    <TemplateFrame lang={lang} item={slug} now={now} demo={demo}>
      <TemplateBody page="template" lang={lang} item={slug} now={now} />
    </TemplateFrame>
  );
}
