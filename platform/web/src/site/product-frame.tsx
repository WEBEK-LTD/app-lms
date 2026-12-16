import type { ReactNode } from "react";
import { DocArticle, DocsShell } from "@/components/docs-shell";
import { JsonLdScript } from "@/components/json-ld";
import { pageTrail } from "@/components/marketing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import type { Lang } from "@/i18n";
import { messagesFor } from "@/i18n";
import { COMPARE_TEXT } from "@/lib/compare";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { PRODUCT_FRAMES, PRODUCT_SECTIONS, type ProductPage } from "@/lib/site-editor/products";
import { publishedSitePage } from "@/lib/site-editor/published";
import { WORDS as COMMUNITY_WORDS } from "./community-sections";
import { WORDS as COURIER_WORDS } from "./courier-sections";
import { MarketWrap } from "./designers-sections";
import { DEVELOPERS_SECTIONS_CLASS } from "./developers-sections";
import { SiteSections } from "./editor/render";
import type { PageSectionProps } from "./marketing-frame";
import { builtInSection, sectionWords } from "./page-sections";

/**
 * 281 The product pages in the site editor (part 4): the frame around their
 * sections, as the pages drew it before (`MarketingPage`, the docs' shell
 * for the API reference): their place for search results, the header and
 * the full footer. The sections are the page's as it is in code
 * (src/site/*-sections.tsx), or its published document. A designer's page
 * has its own frame (src/site/designers.tsx).
 */

/** The page's place below the home page for search results, as the page in code gives it. */
function trailOf(page: ProductPage, lang: Lang): { name: string; path: string }[] | null {
  const current = PRODUCT_FRAMES[page].current;
  switch (page) {
    case "yallapp-courier":
      return [{ name: COURIER_WORDS[lang].title, path: "/yallapp-courier" }];
    case "yallapp-community":
      return [{ name: COMMUNITY_WORDS[lang].title, path: "/yallapp-community" }];
    case "demo-studio": {
      const m = messagesFor(lang).studio;
      return [
        { name: m.metaTitle, path: "/yallapp-studio" },
        { name: m.demoMetaTitle, path: "/demo/studio" },
      ];
    }
    case "compare":
      return [{ name: COMPARE_TEXT[lang].nav, path: "/compare" }];
    default:
      return pageTrail(lang, current, undefined);
  }
}

/** A product page's frame, as `MarketingPage` (components/marketing.tsx) draws it. */
export function ProductFrame({ page, lang, children }: { page: ProductPage; lang: Lang; children: ReactNode }) {
  const frame = PRODUCT_FRAMES[page];
  const steps = trailOf(page, lang);
  return (
    <div className="bg-white">
      {steps ? <JsonLdScript data={breadcrumbLd(siteUrl(), steps, lang === "en" ? undefined : lang)} /> : null}
      <SiteHeader current={frame.current} lang={lang} night={Boolean(frame.night)} />
      <main>{children}</main>
      <SiteFooter full lang={lang} />
    </div>
  );
}

/** The API reference's frame: the docs' shell and its article card. `published`: the sections are a published document's. */
function DevelopersFrame({ lang, published, children }: { lang: Lang; published: boolean; children: ReactNode }) {
  const m = messagesFor(lang);
  return (
    <DocsShell current="/developers" lang={lang}>
      {/* 268 Its place below the home page for search results. */}
      <JsonLdScript data={breadcrumbLd(siteUrl(), [{ name: m.nav.developers, path: "/developers" }], lang === "en" ? undefined : lang)} />
      <DocArticle>{published ? <div className={DEVELOPERS_SECTIONS_CLASS}>{children}</div> : children}</DocArticle>
    </DocsShell>
  );
}

/** Some of a page's sections as it is in code, each with its built-in texts. */
export async function BuiltInProductSections({ page, lang, params, types = PRODUCT_SECTIONS[page] }: { page: ProductPage; lang: Lang; params?: PageSectionProps["params"]; types?: readonly string[] }) {
  const words = await sectionWords(page, lang);
  return types.map((type) => builtInSection(type, lang, words, params));
}

/** A product page (not a designer's): its published document's sections, else the page as it is in code. */
export async function ProductPageView({ page, lang, params }: { page: Exclude<ProductPage, "designers">; lang: Lang; params?: PageSectionProps["params"] }) {
  const doc = await publishedSitePage(page);
  const sections = doc ? <SiteSections doc={doc} lang={lang} page={page} params={params} /> : <BuiltInProductSections page={page} lang={lang} params={params} />;
  if (page === "developers") {
    return (
      <DevelopersFrame lang={lang} published={Boolean(doc)}>
        {sections}
      </DevelopersFrame>
    );
  }
  return (
    <ProductFrame page={page} lang={lang}>
      {sections}
    </ProductFrame>
  );
}

/** In the editor's canvas, what the page's sections sit in: Studio Market's look on a designer's page, the article card on the API reference. */
export function ProductCanvasFrame({ page, lang, children }: { page: ProductPage; lang: Lang; children: ReactNode }) {
  if (page === "designers") {
    return (
      <MarketWrap lang={lang} now={new Date()}>
        <div className="mk mk-bare pb-14 md:pb-24">{children}</div>
      </MarketWrap>
    );
  }
  if (page === "developers") {
    return (
      <div className="bg-ivory">
        <div className="mx-auto max-w-[1160px] px-4 pt-8 pb-20 sm:px-6 lg:pt-12">
          <DocArticle>
            <div className="contents [&>main]:flex [&>main]:min-w-0 [&>main]:flex-col [&>main]:gap-4 [&>main>.se-sec]:flex [&>main>.se-sec]:min-w-0 [&>main>.se-sec]:flex-col [&>main>.se-sec]:gap-4">{children}</div>
          </DocArticle>
        </div>
      </div>
    );
  }
  return children;
}
