import type { Metadata } from "next";
import { messagesFor, type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { ProductPageView } from "./product-frame";

export { DemoAppSection, demoDownloads, DemoSignIn, demoSecondDownloads } from "./demo-sections";

export async function demoMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).meta;
  return seoPageMetadata(lang, { title: m.demoTitle, description: m.demoDescription, path: "/demo" });
}

/**
 * /demo (roadmap 16): the demo apps people can install and try before they pay (21 the clinic, 23 the news app, 26 the café, 27 the gym, 28 the events app, 29 the charity too), 55 in any language.
 * 281 Its sections are src/site/demo-sections.tsx's: once the team publishes the page in the site editor
 * (Admin › Site editor), they're the published document's; until then (or while the database can't be
 * read), the page as it is in code. Its title and description stay the SEO system's.
 */
export async function DemoPage({ lang, download }: { lang: Lang; download?: string | string[] }) {
  return <ProductPageView page="demo" lang={lang} params={download === "unavailable" ? { download } : undefined} />;
}
