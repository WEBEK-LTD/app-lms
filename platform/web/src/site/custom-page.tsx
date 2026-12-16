import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import type { Lang } from "@/i18n/config";
import { DEFAULT_DESCRIPTION } from "@/lib/seo";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { pageDescription, pageTitle } from "@/lib/site-editor/custom-pages";
import { PAGE_SLUG } from "@/lib/site-editor/document";
import { publishedCustomPage } from "@/lib/site-editor/published";
import type { SiteDocument } from "@/lib/site-editor/types";
import { SiteSections } from "./editor/render";
import { StoryEffects } from "./story/effects";

/**
 * 281 A page made from scratch in the site editor, at its address in every
 * language (/summer-offer, /ar/summer-offer, /tr/summer-offer), with the
 * site's header and footer. Only a published page is there: any other
 * address goes on as before (its redirect from Admin › SEO › Redirects,
 * else "page not found"), so an unpublished or deleted page answers 404.
 */

/** The published page at an address (its English one, "/summer-offer"), or null. */
export async function customPageAt(path: string, { request = true }: { request?: boolean } = {}): Promise<{ key: string; doc: SiteDocument } | null> {
  const slug = path.slice(1);
  if (!PAGE_SLUG.test(slug)) return null;
  // Read at each request, like a missing address: a page published or taken off shows at once (Netlify's cache is purged then).
  if (request) await connection();
  try {
    return await publishedCustomPage(slug);
  } catch {
    return null;
  }
}

/** Its title, description and share image, with the SEO settings and overrides of Admin › SEO like every page. */
export async function customPageMetadata(lang: Lang, doc: SiteDocument): Promise<Metadata> {
  const path = `/${doc.meta!.slug}`;
  const title = pageTitle(doc, lang);
  const metadata = await seoPageMetadata(lang, { title, description: pageDescription(doc, lang) || DEFAULT_DESCRIPTION, path });
  const image = doc.meta!.image;
  if (!image) return metadata;
  // The page's own share image, unless Admin › SEO gave the page one of its own.
  const images = [{ url: image, alt: title }];
  const first = (list: unknown) => (Array.isArray(list) ? list[0] : list) as { url?: unknown } | string | undefined;
  const isDefault = (list: unknown) => {
    const one = first(list);
    const url = typeof one === "string" ? one : String(one?.url ?? "");
    return url === "" || /\/opengraph-image$/.test(url);
  };
  return {
    ...metadata,
    ...(metadata.openGraph && isDefault(metadata.openGraph.images) ? { openGraph: { ...metadata.openGraph, images } } : {}),
    ...(metadata.twitter && isDefault(metadata.twitter.images) ? { twitter: { ...metadata.twitter, images } } : {}),
  };
}

export function CustomPage({ lang, page }: { lang: Lang; page: { key: string; doc: SiteDocument } }) {
  return (
    <div className="bg-white" data-custom-page="">
      <SiteHeader lang={lang} />
      <main>
        <SiteSections doc={page.doc} lang={lang} page={page.key} />
      </main>
      <SiteFooter full lang={lang} />
      <StoryEffects root="[data-custom-page]" />
    </div>
  );
}

/** Where the site would say "page not found": a page made in the editor at that address, else its redirect, else "not found". */
export async function customPageOrNotFound(lang: Lang, path: string): Promise<ReactNode> {
  const page = await customPageAt(path);
  if (!page) return redirectOrNotFound(lang, path);
  return <CustomPage lang={lang} page={page} />;
}

/** The metadata of a page made in the editor at that address; null when there's none. */
export async function customPageMetadataAt(lang: Lang, path: string): Promise<Metadata | null> {
  const page = await customPageAt(path, { request: false });
  return page ? customPageMetadata(lang, page.doc) : null;
}
