import type { Metadata } from "next";
import { messagesFor, type Lang } from "@/i18n";
import { publishedSitePage } from "@/lib/site-editor/published";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { SiteSections } from "./editor/render";
import { MarketingFrame } from "./marketing-frame";
import { BuiltInSections } from "./page-sections";

/**
 * 55 The Contact and FAQ pages, in any language. 281 Their sections are
 * src/site/contact-sections.tsx's: once the team publishes a page in the
 * site editor (Admin › Site editor), its sections are the published
 * document's; until then (or while the database can't be read), the page as
 * it is in code. Titles, descriptions and structured data stay the SEO
 * system's (the FAQ's with its questions).
 */

export async function contactMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).meta;
  return seoPageMetadata(lang, { title: m.contactTitle, description: m.contactDescription, path: "/contact" });
}

export async function ContactPage({ lang }: { lang: Lang }) {
  const doc = await publishedSitePage("contact");
  return <MarketingFrame page="contact" lang={lang}>{doc ? <SiteSections doc={doc} lang={lang} page="contact" /> : <BuiltInSections page="contact" lang={lang} />}</MarketingFrame>;
}

export async function faqMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).meta;
  return seoPageMetadata(lang, { title: m.faqTitle, path: "/faq", description: m.faqDescription, image: "/faq/opengraph-image" });
}

export async function FaqPage({ lang }: { lang: Lang }) {
  const doc = await publishedSitePage("faq");
  return <MarketingFrame page="faq" lang={lang}>{doc ? <SiteSections doc={doc} lang={lang} page="faq" /> : <BuiltInSections page="faq" lang={lang} />}</MarketingFrame>;
}
