import type { Lang } from "@/i18n";
import { isMarketingPage, PAGE_SECTIONS, type MarketingPage } from "@/lib/site-editor/marketing";
import { CONTACT_SECTION_COMPONENTS, contactWords, faqWords } from "./contact-sections";
import { FEATURES_SECTION_COMPONENTS, featuresWords, howWords, integrationsWords } from "./features-sections";
import { HOME_SECTION_COMPONENTS, homeWords } from "./home-sections";
import type { PageSection, PageSectionProps } from "./marketing-frame";
import { PRICING_SECTION_COMPONENTS, pricingWords } from "./pricing-sections";
import { templateSectionComponent, templateWords } from "./template-sections";
import { isTemplateEditorPage } from "@/lib/site-editor/templates";
import { isProductPage, PAGES_REUSABLE, type ProductPage } from "@/lib/site-editor/products";
import { PRODUCT_WORDS, productSectionComponent } from "./product-sections";

/**
 * 281 The site's own sections of every page in the site editor, by widget
 * (lib/site-editor/widgets.ts, lib/site-editor/marketing.ts), and their
 * built-in texts per page: the home page's (src/site/home-sections.tsx)
 * and, part 3, the marketing pages' (src/site/*-sections.tsx). The public
 * pages and the editor's canvas draw them alike (src/site/editor/render.tsx).
 */

export const PAGE_SECTION_COMPONENTS: Record<string, PageSection> = {
  ...PRICING_SECTION_COMPONENTS,
  ...FEATURES_SECTION_COMPONENTS,
  ...CONTACT_SECTION_COMPONENTS,
};

/** A section's component: the home page's or a marketing page's. */
export function siteSectionComponent(type: string): PageSection | undefined {
  // 281 Part 4: the product pages', and part 5: the page templates', each loaded only where a page draws one (281.46).
  return HOME_SECTION_COMPONENTS[type] ?? PAGE_SECTION_COMPONENTS[type] ?? productSectionComponent(type) ?? templateSectionComponent(type);
}

const PAGE_WORDS: Record<MarketingPage, (lang: Lang) => Promise<Record<string, Record<string, string>>>> = {
  pricing: pricingWords,
  features: featuresWords,
  "how-it-works": howWords,
  integrations: integrationsWords,
  contact: contactWords,
  faq: faqWords,
};

/**
 * Every site section's built-in texts on a page, in a language, by widget
 * and field: the home page's sections (which the marketing pages can use
 * too, their closing band among them) and the page's own.
 */
export async function sectionWords(page: string, lang: Lang): Promise<Record<string, Record<string, string>>> {
  if (isTemplateEditorPage(page)) return { ...(await homeWords(lang)), ...(await templateWords(page, lang)) };
  if (isProductPage(page)) return productPageWords(page, lang);
  if (!isMarketingPage(page)) return page === "home" ? homeWords(lang) : {};
  const [home, own] = await Promise.all([homeWords(lang), PAGE_WORDS[page](lang)]);
  return { ...home, ...own };
}

/** A site section as the page in code shows it: its built-in texts. */
export function builtInSection(type: string, lang: Lang, words: Record<string, Record<string, string>>, params?: PageSectionProps["params"], page?: Pick<PageSectionProps, "item" | "now">) {
  const Section = siteSectionComponent(type);
  if (!Section) return null;
  const text = (field: string) => words[type]?.[field] ?? "";
  return <Section key={type} lang={lang} w={text} v={text} params={params} item={page?.item} now={page?.now} />;
}

/** A marketing page as it is in code: its sections in their order, each with its built-in texts. */
export async function BuiltInSections({ page, lang, params }: { page: MarketingPage; lang: Lang; params?: PageSectionProps["params"] }) {
  const words = await sectionWords(page, lang);
  return PAGE_SECTIONS[page].map((type) => builtInSection(type, lang, words, params));
}

/** 281 Part 4: a product page's sections' built-in texts: the home page's and part 3's reusable ones, and the page's own. */
async function productPageWords(page: ProductPage, lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [home, features, how, contact, own] = await Promise.all([homeWords(lang), featuresWords(lang), howWords(lang), contactWords(lang), PRODUCT_WORDS[page](lang)]);
  const reused = { ...features, ...how, ...contact };
  return { ...home, ...Object.fromEntries(PAGES_REUSABLE.map((type) => [type, reused[type] ?? {}])), ...own };
}
