import type { MetadataRoute } from "next";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { seoOverrides } from "@/lib/seo-bot/overrides";
import { seoSiteSettings } from "@/lib/seo-bot/site-cache";
import { buildSitemap } from "@/lib/seo-bot/site-sitemap";

/**
 * 32 Read per request: the address comes from APP_URL, and the legal pages' dates from the admin. 55 Every page in English, Arabic and Turkish.
 * 106.13 With each published template of Studio Market, in each language (never one not published).
 * 106.14 And each designer's open page with a published template (never a locked one).
 * 277 Without the pages the team hid from search engines or took out of the sitemap (Admin › SEO › Pages),
 * read from the SEO overrides' cache: a slow database never holds the sitemap (every page is listed then).
 * 280 With Admin › SEO › Settings' sitemap and indexing settings, from their own one-minute cache (lib/seo-bot/site-sitemap.ts).
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [overrides, site] = await Promise.all([seoOverrides(), seoSiteSettings()]);
  return buildSitemap(await getStore(), siteUrl(), overrides, site, new Date());
}
