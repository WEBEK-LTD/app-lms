import type { Metadata } from "next";
import { JsonLdScript } from "@/components/json-ld";
import { pageTrail } from "@/components/marketing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getSiteContent } from "@/lib/content/get";
import { contentPage } from "@/lib/content/site";
import { translatedDefaults } from "@/lib/content/site-lang";
import { ALL_SOLUTIONS } from "@/lib/marketing";
import { solutionFor } from "@/lib/marketing-lang";
import { breadcrumbLd, faqLd, siteUrl } from "@/lib/seo";
import { type Lang } from "@/i18n";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { searchDescription } from "@/lib/search-titles";
import { siteTexts } from "@/lib/studio-only";
import { BlogAbout } from "./blog";
import { FrameMain, FramePart, type FrameProps } from "./frame-parts";
import { TemplateBody } from "./page-templates";

/**
 * 55 The Solutions page and a solution's page, in any language. 281 part 5:
 * their sections are src/site/solutions-sections.tsx's (one template for
 * every solution's page); titles, descriptions, structured data and share
 * images stay the SEO system's and this file's.
 */

export async function solutionsMetadata(lang: Lang): Promise<Metadata> {
  const m = (await siteTexts(lang)).m.meta;
  return seoPageMetadata(lang, { title: m.solutionsTitle, description: m.solutionsDescription, path: "/solutions" });
}

/** 281 part 5 The Solutions page: its sections (src/site/solutions-sections.tsx), from the site editor once published there. */
export async function SolutionsPage({ lang }: { lang: Lang }) {
  return (
    <SolutionsFrame lang={lang}>
      <TemplateBody page="solutions" lang={lang} />
    </SolutionsFrame>
  );
}

export function solutionParams(): { id: string }[] {
  return ALL_SOLUTIONS.map((s) => ({ id: s.id }));
}

export async function solutionMetadata(lang: Lang, id: string): Promise<Metadata> {
  const s = solutionFor(lang, id);
  if (!s) return {};
  const text = await getSiteContent(s.contentKey, lang);
  const path = `/solutions/${s.id}`;
  // 322 The description written for a search, while the introduction is the built-in one: the team's own (Admin › Website content) is shown instead.
  const page = contentPage(s.contentKey)!;
  const builtIn = (lang === "en" ? undefined : translatedDefaults(page, lang).intro) ?? page.defaults.intro;
  const description = (text.intro === builtIn ? searchDescription(lang, path) : undefined) ?? text.intro!;
  return seoPageMetadata(lang, { title: s.appsTitle, description, path, image: `${path}/opengraph-image` });
}

/**
 * A solution's page: 281 part 5 its sections are the solution page template's
 * (src/site/solutions-sections.tsx), from the site editor once published
 * there, each showing this solution; its structured data stays here.
 */
export async function SolutionPage({ lang, id }: { lang: Lang; id: string }) {
  const s = solutionFor(lang, id);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!s) return redirectOrNotFound(lang, `/solutions/${id}`, { kept: true });
  const { m, say } = await siteTexts(lang);
  // The questions as the page answers them.
  const faq = s.faq ? say(s.faq) : null;
  const ld = (
    <>
      <JsonLdScript
        data={breadcrumbLd(
          siteUrl(),
          [
            { name: m.nav.solutions, path: "/solutions" },
            { name: s.appsTitle, path: `/solutions/${s.id}` },
          ],
          lang === "en" ? undefined : lang,
        )}
      />
      {faq ? <JsonLdScript data={faqLd(faq.map((f) => ({ question: f.q, answer: f.a })), lang === "en" ? undefined : lang)} /> : null}
    </>
  );
  return (
    <SolutionsFrame lang={lang}>
      {/* In code, the structured data comes after the title band. */}
      <TemplateBody page="solution" lang={lang} item={s.id} ld={ld} ldAt={1} />
      {/* 322 The articles about it. */}
      <BlogAbout lang={lang} path={`/solutions/${s.id}`} />
    </SolutionsFrame>
  );
}

/** 281 part 5 The frame of the Solutions page and of a solution's: as `MarketingPage` draws it (its place for search results, the header and the full footer). */
export function SolutionsFrame({ lang, canvas, children }: FrameProps) {
  const steps = pageTrail(lang, "solutions", undefined);
  return (
    <div className="bg-white">
      {steps && !canvas ? <JsonLdScript data={breadcrumbLd(siteUrl(), steps, lang === "en" ? undefined : lang)} /> : null}
      <FramePart canvas={canvas} part="header">
        <SiteHeader current="solutions" lang={lang} night={false} />
      </FramePart>
      <FrameMain canvas={canvas}>{children}</FrameMain>
      <FramePart canvas={canvas} part="footer">
        <SiteFooter full lang={lang} />
      </FramePart>
    </div>
  );
}

