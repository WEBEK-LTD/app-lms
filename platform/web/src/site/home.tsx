import type { Metadata } from "next";
import { JsonLdScript } from "@/components/json-ld";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { DEFAULT_DESCRIPTION, organizationLd, siteUrl, softwareLd, websiteLd } from "@/lib/seo";
import { messagesFor, type Lang } from "@/i18n";
import { publishedSitePage } from "@/lib/site-editor/published";
import { HOME_SECTIONS } from "@/lib/site-editor/widgets";
import { StoryEffects } from "./story/effects";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { HOME_SECTION_COMPONENTS, homeData, homeWords } from "./home-sections";
import { SiteSections } from "./editor/render";

export async function homeMetadata(lang: Lang): Promise<Metadata> {
  return seoPageMetadata(lang, { description: lang === "en" ? DEFAULT_DESCRIPTION : messagesFor(lang).meta.defaultDescription, path: "/" });
}

/** The home page's sections as they are in code, in today's order, each with its built-in texts (src/site/home-sections.tsx). */
async function BuiltInHome({ lang }: { lang: Lang }) {
  const words = await homeWords(lang);
  return HOME_SECTIONS.map((type) => {
    const Section = HOME_SECTION_COMPONENTS[type]!;
    const text = (field: string) => words[type]?.[field] ?? "";
    return <Section key={type} lang={lang} w={text} v={text} />;
  });
}

/**
 * The landing page (32, 41, 52, 54), in any language (55). 281 Once the
 * team publishes it in the site editor (Admin › Site editor), its sections
 * are the published document's; until then (or while the database can't
 * be read), the page as it is in code. Its title and description stay the
 * SEO system's (269, 277, 280). 323 While the regular editor is closed to
 * new customers its plans aren't here, nor in its structured data.
 */
export async function HomePage({ lang }: { lang: Lang }) {
  const [{ open, contact, plans, studioPlans, view }, doc] = await Promise.all([homeData(lang), publishedSitePage("home")]);
  const base = siteUrl();
  return (
    <div className="bg-white" data-home="">
      <SiteHeader current="home" lang={lang} />
      <JsonLdScript
        data={[
          organizationLd(base, contact),
          websiteLd(base, lang),
          softwareLd(base, open ? plans : studioPlans, view, lang === "en" ? undefined : lang),
        ]}
      />
      <main>{doc ? <SiteSections doc={doc} lang={lang} page="home" /> : <BuiltInHome lang={lang} />}</main>
      <SiteFooter full lang={lang} />
      <StoryEffects root="[data-home]" />
    </div>
  );
}
