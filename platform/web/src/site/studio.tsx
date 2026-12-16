import type { Metadata } from "next";
import { messagesFor, type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { ProductPageView } from "./product-frame";

/** 268 The page's title in search results: what it is, not only its name. */
const STUDIO_SEO_TITLE: Record<Lang, string> = {
  en: "Yallapp Studio: design your own mobile app",
  ar: "Yallapp Studio: صمّم تطبيق جوال خاصًا بك",
  tr: "Yallapp Studio: kendi mobil uygulamanızı tasarlayın",
};

export async function studioMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).studio;
  return seoPageMetadata(lang, { title: STUDIO_SEO_TITLE[lang], description: m.metaDescription, path: "/yallapp-studio", image: "/yallapp-studio/opengraph-image" });
}

export async function studioDemoMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).studio;
  return seoPageMetadata(lang, { title: m.demoMetaTitle, description: m.demoMetaDescription, path: "/demo/studio" });
}

export { studioPlans } from "./studio-sections";

/**
 * 103R /yallapp-studio: Yallapp Studio, the space in a client's account for
 * projects designed freely in the Studio editor, with project types only
 * Studio makes (104 delivery companies; 105 food delivery, rides, live taxis, academies
 * with many teachers, schools and universities),
 * how it differs from regular apps, and its own plans.
 *
 * 281 Its sections are src/site/studio-sections.tsx's: once the team
 * publishes the page in the site editor (Admin › Site editor), they're the
 * published document's; until then (or while the database can't be read),
 * the page as it is in code. Its title and description stay the SEO
 * system's.
 */
export async function StudioPage({ lang }: { lang: Lang }) {
  return <ProductPageView page="yallapp-studio" lang={lang} />;
}

/**
 * 103R /demo/studio: what a Studio project looks like, apart from the regular
 * demo apps on /demo: Studio's own project types as demo apps to install
 * and try with the demo number (a parcel company, food delivery, rides;
 * 110.5 a live taxi app, a school and an academy with many teachers), 130.49
 * each in its two Signature looks, light and dark (site/studio-looks.tsx),
 * then the editor. 281 Its sections are src/site/demo-sections.tsx's, or
 * once published, the site editor's document's.
 */
export async function StudioDemoPage({ lang, download }: { lang: Lang; download?: string | string[] }) {
  return <ProductPageView page="demo-studio" lang={lang} params={download === "unavailable" ? { download } : undefined} />;
}
