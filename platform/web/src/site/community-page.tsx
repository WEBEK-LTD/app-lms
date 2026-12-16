import type { Metadata } from "next";
import type { Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { WORDS } from "./community-sections";
import { ProductPageView } from "./product-frame";

/** 268 The page's title in search results: what it is, not only its name. */
const COMMUNITY_SEO_TITLE: Record<Lang, string> = {
  en: "Yallapp Community: questions, tutorials and jobs",
  ar: "مجتمع Yallapp: أسئلة ودروس ووظائف",
  tr: "Yallapp Community: sorular, rehberler ve işler",
};

export async function communityPageMetadata(lang: Lang): Promise<Metadata> {
  const w = WORDS[lang];
  return seoPageMetadata(lang, { title: COMMUNITY_SEO_TITLE[lang], description: w.description, path: "/yallapp-community" });
}

/**
 * Yallapp Community on the marketing site: what it is and the way in, beside its home page; what's in it; its own pages
 * (src/site/community-sections.tsx). 281 Once the team publishes the page in the site editor (Admin › Site editor), its
 * sections are the published document's; until then (or while the database can't be read), the page as it is in code.
 */
export async function CommunityPage({ lang }: { lang: Lang }) {
  return <ProductPageView page="yallapp-community" lang={lang} />;
}
