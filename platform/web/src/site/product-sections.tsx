import type { Lang } from "@/i18n";
import { PRODUCT_WIDGETS, type ProductPage } from "@/lib/site-editor/products";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 281 The product pages' sections in the site editor (part 4), by widget
 * (lib/site-editor/products.ts), and their built-in texts per page.
 * src/site/page-sections.tsx adds them to the other pages' (one place for
 * the public pages and the editor's canvas alike).
 *
 * 281.46 Each page's sections are loaded only when a page draws one of them:
 * every page of the site reaches this file, so importing them all here put
 * every product page into every page's server code.
 */

export type ProductFile = "studio" | "courier" | "community" | "demo" | "designers" | "developers" | "compare";

/** Which file draws a product page's sections. */
export const PRODUCT_FILE: Record<ProductPage, ProductFile> = {
  "yallapp-studio": "studio",
  "yallapp-courier": "courier",
  "yallapp-community": "community",
  demo: "demo",
  "demo-studio": "demo",
  designers: "designers",
  developers: "developers",
  compare: "compare",
};

/** A file's sections, by widget. */
export const PRODUCT_SECTION_FILES: Record<ProductFile, () => Promise<Record<string, PageSection>>> = {
  studio: () => import("./studio-sections").then((m) => m.STUDIO_SECTION_COMPONENTS),
  courier: () => import("./courier-sections").then((m) => m.COURIER_SECTION_COMPONENTS),
  community: () => import("./community-sections").then((m) => m.COMMUNITY_SECTION_COMPONENTS),
  demo: () => import("./demo-sections").then((m) => m.DEMO_SECTION_COMPONENTS),
  designers: () => import("./designers-sections").then((m) => m.DESIGNERS_SECTION_COMPONENTS),
  developers: () => import("./developers-sections").then((m) => m.DEVELOPERS_SECTION_COMPONENTS),
  compare: () => import("./compare-sections").then((m) => m.COMPARE_SECTION_COMPONENTS),
};

/** A product page's widget's file: the page it was made for (each is made for one). */
const FILE_OF_WIDGET = new Map(PRODUCT_WIDGETS.flatMap((w) => (w.pages?.[0] ? [[w.type, PRODUCT_FILE[w.pages[0] as ProductPage]] as const] : [])));

const DRAWN = new Map<string, PageSection>();

/** A product page's section by its widget: drawn by its page's file, loaded when the section is drawn. */
export function productSectionComponent(type: string): PageSection | undefined {
  const file = FILE_OF_WIDGET.get(type);
  if (!file) return undefined;
  let drawn = DRAWN.get(type);
  if (!drawn) {
    drawn = async function ProductSection(props: PageSectionProps) {
      const Section = (await PRODUCT_SECTION_FILES[file]())[type];
      return Section ? <Section {...props} /> : null;
    };
    DRAWN.set(type, drawn);
  }
  return drawn;
}

export const PRODUCT_WORDS: Record<ProductPage, (lang: Lang) => Promise<Record<string, Record<string, string>>>> = {
  "yallapp-studio": async (lang) => (await import("./studio-sections")).studioWords(lang),
  "yallapp-courier": async (lang) => (await import("./courier-sections")).courierWords(lang),
  "yallapp-community": async (lang) => (await import("./community-sections")).communityWords(lang),
  demo: async (lang) => (await import("./demo-sections")).demoWords(lang),
  "demo-studio": async (lang) => (await import("./demo-sections")).demoStudioWords(lang),
  designers: async (lang) => (await import("./designers-sections")).designersWords(lang),
  developers: async (lang) => (await import("./developers-sections")).developersWords(lang),
  compare: async (lang) => (await import("./compare-sections")).compareWords(lang),
};
