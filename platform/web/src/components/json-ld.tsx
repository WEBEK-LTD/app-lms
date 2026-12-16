import { jsonLdText, siteUrl, type JsonLd } from "@/lib/seo";
import { applySchema } from "@/lib/seo-bot/site-apply";
import { seoSiteSettings } from "@/lib/seo-bot/site-cache";

/**
 * 32 Structured data for search engines; the JSON is escaped so it can't end the script early.
 * 280 With Admin › SEO › Settings' structured data (the Organization's name, logo, contact and
 * profiles, the search box, offers, breadcrumbs and FAQ), from their one-minute cache.
 */
export async function JsonLdScript({ data }: { data: JsonLd | JsonLd[] }) {
  const shown = applySchema(data, await seoSiteSettings(), siteUrl());
  if (!shown) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(shown) }} />;
}
