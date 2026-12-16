import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { siteRobots } from "@/lib/seo-bot/site-apply";
import { seoSiteSettings } from "@/lib/seo-bot/site-cache";

/** 32 Read per request, so the sitemap's address follows APP_URL. */
export const dynamic = "force-dynamic";

/** 280 With Admin › SEO › Settings' lines, from their one-minute cache (as before when nothing is set, or the database is slow). */
export default async function robots(): Promise<MetadataRoute.Robots> {
  return siteRobots(siteUrl(), (await seoSiteSettings()).robots);
}
