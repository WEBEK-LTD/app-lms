import type { Metadata } from "next";
import type { Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { WORDS } from "./courier-sections";
import { ProductPageView } from "./product-frame";

/**
 * 104.8 Yallapp Courier on the website: Yallapp's own app for the couriers
 * of the delivery companies on Yallapp (src/site/courier-sections.tsx).
 * 281 Once the team publishes the page in the site editor (Admin › Site
 * editor), its sections are the published document's; until then (or while
 * the database can't be read), the page as it is in code. Its title and
 * description stay the SEO system's.
 */

/** 268 The page's title in search results: what it is, not only its name. */
const COURIER_SEO_TITLE: Record<Lang, string> = {
  en: "Yallapp Courier: the app for delivery couriers",
  ar: "Yallapp Courier: تطبيق المندوبين لشركات التوصيل",
  tr: "Yallapp Courier: teslimat kuryeleri için uygulama",
};

export async function courierPageMetadata(lang: Lang): Promise<Metadata> {
  const w = WORDS[lang];
  return seoPageMetadata(lang, { title: COURIER_SEO_TITLE[lang], description: w.description, path: "/yallapp-courier" });
}

export async function CourierPage({ lang }: { lang: Lang }) {
  return <ProductPageView page="yallapp-courier" lang={lang} />;
}
