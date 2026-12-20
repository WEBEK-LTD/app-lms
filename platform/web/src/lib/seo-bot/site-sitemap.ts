import "server-only";
import type { MetadataRoute } from "next";
import { getSiteContent } from "../content/get";
import type { DataStore } from "../data/store";
import { siteSitemap } from "../sitemap";
import { designerSitemapEntries, publicDesignerSlugs } from "../studio-market/designer-public";
import { publicTemplateSlugs, templateSitemapEntries } from "../studio-market/public";
import { customPageSitemapEntries, publishedCustomSlugs } from "../site-editor/registry";
import { hiddenFromSitemap, type seoOverrides } from "./overrides";
import { applySitemap } from "./site-apply";
import type { SeoSiteSettings } from "./site-settings";

/**
 * The sitemap (app/sitemap.ts): every public page in English, Arabic and
 * Turkish, with Studio Market's published templates and its designers' open
 * pages; 277 without the pages the team hid or took out of the sitemap; 280
 * with Admin › SEO › Settings (kinds and paths left out, priorities and
 * change frequencies). Admin › SEO › Settings counts its pages with it.
 */
export async function buildSitemap(store: DataStore, base: string, overrides: Awaited<ReturnType<typeof seoOverrides>>, site: SeoSiteSettings, now: Date): Promise<MetadataRoute.Sitemap> {
  const updated: Record<string, string | undefined> = {};
  for (const key of ["terms", "privacy", "refund"] as const) updated[`/${key}`] = (await getSiteContent(key)).updated;
  const templates = await publicTemplateSlugs(store);
  const designers = await publicDesignerSlugs(store, now);
  // 281 The pages made in the site editor that are on the site.
  const custom = await publishedCustomSlugs(store).catch(() => []);
  const all = [...siteSitemap(base, updated), ...templateSitemapEntries(base, templates), ...designerSitemapEntries(base, designers), ...customPageSitemapEntries(base, custom)].filter((entry) => !hiddenFromSitemap(overrides, entry.url, base));
  return applySitemap(all, base, site);
}
