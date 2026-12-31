import type { Metadata } from "next";
import "./pricing.css";
import { JsonLdScript } from "@/components/json-ld";
import { siteUrl, softwareLd } from "@/lib/seo";
import { publishedSitePage } from "@/lib/site-editor/published";
import type { Lang } from "@/i18n";
import { siteTexts } from "@/lib/studio-only";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { SiteSections } from "./editor/render";
import { MarketingFrame } from "./marketing-frame";
import { builtInSection, sectionWords } from "./page-sections";
import { OpenOnHash } from "./pricing-open";
import { pricingData } from "./pricing-sections";

export async function pricingMetadata(lang: Lang): Promise<Metadata> {
  const m = (await siteTexts(lang)).m.meta;
  return seoPageMetadata(lang, { title: m.pricingTitle, description: m.pricingDescription, path: "/pricing", image: "/pricing/opengraph-image" });
}

/**
 * Plans, prices, features and limits come from the admin (roadmap 9.2 and
 * 13.1). 52 Prices show in pounds in Egypt and in dollars elsewhere: the
 * page is rendered per request and sent with `Vary` (next.config.ts).
 * 55 In any language; the prices are written the same way in each.
 *
 * 146 The app and Studio side by side, short and simple. 154 In the Day and
 * night look the owner chose (pricing.css): a night hero with the app as a
 * day panel and Studio glowing beside it, each with two fanned phones; the
 * period picker floating over the hero's edge, a saving under each period,
 * lifetime among them; the app's plans by day and Studio's on a night
 * band, in compact cards; each product in detail, Studio's with its real
 * editor; how they differ, every feature folded, a few questions, and the
 * closing band in the night.
 *
 * 281 Its sections are src/site/pricing-sections.tsx's: once the team
 * publishes the page in the site editor (Admin › Site editor), they're the
 * published document's, on the page's ivory; until then (or while the
 * database can't be read), the page as it is in code. Its title,
 * description and structured data (the plans' offers) stay the SEO
 * system's. 323 While the regular editor is closed to new customers it is
 * Yallapp Studio's page alone, its offers too (lib/studio-only.ts).
 */
export async function PricingPage({ lang, period: asked = null }: { lang: Lang; period?: string | null }) {
  const [{ open, plans, studioPlans, view }, doc] = await Promise.all([pricingData(lang, asked), publishedSitePage("pricing")]);
  const params = asked ? { period: asked } : undefined;
  const head = (
    <>
      <JsonLdScript data={softwareLd(siteUrl(), open ? plans : studioPlans, view, lang === "en" ? undefined : lang)} />
      <OpenOnHash ids={["compare"]} />
    </>
  );
  if (doc) {
    return (
      <MarketingFrame page="pricing" lang={lang}>
        {head}
        <div className="pr">
          <SiteSections doc={doc} lang={lang} page="pricing" params={params} />
        </div>
      </MarketingFrame>
    );
  }
  const words = await sectionWords("pricing", lang);
  const section = (type: string) => builtInSection(type, lang, words, params);
  return (
    <MarketingFrame page="pricing" lang={lang}>
      {section("pricingHero")}
      {head}
      <div className="pr">
        {section("pricingPlans")}
        {section("pricingAbout")}
        {section("pricingDifferences")}
        {section("pricingFaq")}
      </div>
      {section("pricingContact")}
    </MarketingFrame>
  );
}
