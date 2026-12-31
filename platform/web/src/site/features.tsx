import type { Metadata } from "next";
import { numberWordFor, stepsFor } from "@/lib/marketing-lang";
import { publishedSitePage } from "@/lib/site-editor/published";
import { siteTexts } from "@/lib/studio-only";
import { formatMessage, type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { SiteSections } from "./editor/render";
import { MarketingFrame } from "./marketing-frame";
import { BuiltInSections } from "./page-sections";

/**
 * 55 The Features, Integrations and How it works pages, in any language.
 * 281 Their sections are src/site/features-sections.tsx's: once the team
 * publishes a page in the site editor (Admin › Site editor), its sections
 * are the published document's; until then (or while the database can't be
 * read), the page as it is in code. Titles and descriptions stay the SEO
 * system's.
 */

export async function featuresMetadata(lang: Lang): Promise<Metadata> {
  const m = (await siteTexts(lang)).m.meta;
  return seoPageMetadata(lang, { title: m.featuresTitle, description: m.featuresDescription, path: "/features", image: "/features/opengraph-image" });
}

export async function FeaturesPage({ lang }: { lang: Lang }) {
  const doc = await publishedSitePage("features");
  return <MarketingFrame page="features" lang={lang}>{doc ? <SiteSections doc={doc} lang={lang} page="features" /> : <BuiltInSections page="features" lang={lang} />}</MarketingFrame>;
}

export async function integrationsMetadata(lang: Lang): Promise<Metadata> {
  const m = (await siteTexts(lang)).m.meta;
  return seoPageMetadata(lang, { title: m.integrationsTitle, description: m.integrationsDescription, path: "/integrations" });
}

export async function IntegrationsPage({ lang }: { lang: Lang }) {
  const doc = await publishedSitePage("integrations");
  return <MarketingFrame page="integrations" lang={lang}>{doc ? <SiteSections doc={doc} lang={lang} page="integrations" /> : <BuiltInSections page="integrations" lang={lang} />}</MarketingFrame>;
}

export async function howMetadata(lang: Lang): Promise<Metadata> {
  const m = (await siteTexts(lang)).m.meta;
  return seoPageMetadata(lang, { title: m.howTitle, description: formatMessage(lang, m.howDescription, { count: numberWordFor(lang, stepsFor(lang).length) }), path: "/how-it-works" });
}

export async function HowItWorksPage({ lang }: { lang: Lang }) {
  const doc = await publishedSitePage("how-it-works");
  return <MarketingFrame page="how-it-works" lang={lang}>{doc ? <SiteSections doc={doc} lang={lang} page="how-it-works" /> : <BuiltInSections page="how-it-works" lang={lang} />}</MarketingFrame>;
}
