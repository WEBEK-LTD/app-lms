import type { Lang } from "@/i18n";
import type { ProductPage } from "@/lib/site-editor/products";
import { COMMUNITY_SECTION_COMPONENTS, communityWords } from "./community-sections";
import { COMPARE_SECTION_COMPONENTS, compareWords } from "./compare-sections";
import { COURIER_SECTION_COMPONENTS, courierWords } from "./courier-sections";
import { DEMO_SECTION_COMPONENTS, demoStudioWords, demoWords } from "./demo-sections";
import { DESIGNERS_SECTION_COMPONENTS, designersWords } from "./designers-sections";
import { DEVELOPERS_SECTION_COMPONENTS, developersWords } from "./developers-sections";
import type { PageSection } from "./marketing-frame";
import { STUDIO_SECTION_COMPONENTS, studioWords } from "./studio-sections";

/**
 * 281 The product pages' sections in the site editor (part 4), by widget
 * (lib/site-editor/products.ts), and their built-in texts per page.
 * src/site/page-sections.tsx adds them to the other pages' (one place for
 * the public pages and the editor's canvas alike).
 */

export const PRODUCT_SECTION_COMPONENTS: Record<string, PageSection> = {
  ...STUDIO_SECTION_COMPONENTS,
  ...COURIER_SECTION_COMPONENTS,
  ...COMMUNITY_SECTION_COMPONENTS,
  ...DEMO_SECTION_COMPONENTS,
  ...DESIGNERS_SECTION_COMPONENTS,
  ...DEVELOPERS_SECTION_COMPONENTS,
  ...COMPARE_SECTION_COMPONENTS,
};

export const PRODUCT_WORDS: Record<ProductPage, (lang: Lang) => Promise<Record<string, Record<string, string>>>> = {
  "yallapp-studio": studioWords,
  "yallapp-courier": courierWords,
  "yallapp-community": communityWords,
  demo: demoWords,
  "demo-studio": demoStudioWords,
  designers: designersWords,
  developers: developersWords,
  compare: compareWords,
};
