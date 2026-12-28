import type { Metadata } from "next";
import { JsonLdScript } from "@/components/json-ld";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatMessage, type Lang } from "@/i18n";
import { breadcrumbLd, NO_INDEX, siteUrl } from "@/lib/seo";
import { PRODUCT_SECTIONS } from "@/lib/site-editor/products";
import { publishedSitePage } from "@/lib/site-editor/published";
import { designerPath } from "@/lib/studio-market/designer-page";
import { designerProfileLd } from "@/lib/studio-market/designer-public";
import { MARKET_PATH } from "@/lib/studio-market/public";
import { designerPage, firstTemplates, MarketWrap } from "./designers-sections";
import { designersText } from "./designers-text";
import { SiteSections } from "./editor/render";
import { BuiltInProductSections } from "./product-frame";
import { templatesText } from "./templates-text";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";

/**
 * 106.14 A designer's public page, /designers/<handle> (/ar/designers/<handle>
 * in Modern Standard Arabic, right to left, and /tr/designers/<handle>), in
 * the market's two looks with the website's light and dark: their photo,
 * name and line (once the team approved them), their country and links if
 * they chose to show them, their overall rating, how many ratings and
 * buyers, their published templates' cards (299.11 the first dozen, and a
 * link to them all), and the buyers' ratings with the designer's answer
 * under each. Nothing about their account.
 */

const fmt = (lang: Lang, message: string, values?: Record<string, string | number>) => formatMessage(lang, message, values);

export { ratingWords } from "./designers-sections";

export async function designerMetadata(lang: Lang, slug: string): Promise<Metadata> {
  // 270.4 The same read as the page's (one a request, not two).
  const page = await designerPage(lang, slug);
  if (!page) return { title: templatesText(lang).eyebrow, robots: NO_INDEX };
  const x = designersText(lang);
  const description = (page.bio ? fmt(lang, x.metaDescriptionBio, { bio: page.bio }) : fmt(lang, x.metaDescription, { name: page.designer.name, count: page.cards.length })).replace(/\s+/g, " ").slice(0, 300);
  return seoPageMetadata(lang, { title: fmt(lang, x.metaTitle, { name: page.designer.name }), description, path: designerPath(page.designer.slug), ...(page.photoUrl ? { image: page.photoUrl } : {}) });
}

/**
 * 281 Its sections are src/site/designers-sections.tsx's: once the team publishes the designers' page in
 * the site editor (Admin › Site editor), every designer's page is drawn from that document, inside Studio
 * Market's look; until then (or while the database can't be read), the page as it is in code. Its title,
 * description and structured data stay the SEO system's and the designer's.
 */
export async function DesignerPublicPage({ lang, slug }: { lang: Lang; slug: string }) {
  const now = new Date();
  const page = await designerPage(lang, slug);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!page) return redirectOrNotFound(lang, `/designers/${slug}`);
  const doc = await publishedSitePage("designers");
  const { designer } = page;
  const base = siteUrl();
  const params = { slug };
  const [inside, after] = [PRODUCT_SECTIONS.designers.slice(0, -1), PRODUCT_SECTIONS.designers.slice(-1)];

  return (
    <div className="bg-white">
      <SiteHeader current="templates" lang={lang} />
      <main>
        <JsonLdScript
          data={breadcrumbLd(
            base,
            [
              { name: templatesText(lang).eyebrow, path: MARKET_PATH },
              { name: designer.name, path: designerPath(designer.slug) },
            ],
            lang === "en" ? undefined : lang,
          )}
        />
        <JsonLdScript data={designerProfileLd(base, lang, { ...page, cards: firstTemplates(page.cards) })} />
        <MarketWrap lang={lang} now={now} params={params}>
          <div className="mk mk-bare pb-14 md:pb-24" data-designer-page={designer.slug}>
            {doc ? <SiteSections doc={doc} lang={lang} page="designers" params={params} /> : <BuiltInProductSections page="designers" lang={lang} params={params} types={inside} />}
          </div>
        </MarketWrap>
        {/* The page in code closes with the contact band, outside Studio Market's look. */}
        {doc ? null : <BuiltInProductSections page="designers" lang={lang} params={params} types={after} />}
      </main>
      <SiteFooter full lang={lang} />
    </div>
  );
}
