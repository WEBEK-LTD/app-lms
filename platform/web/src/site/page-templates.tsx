import { Fragment, type ReactNode } from "react";
import type { Lang } from "@/i18n";
import { publishedSitePage } from "@/lib/site-editor/published";
import { TEMPLATE_PAGE_SECTIONS, type TemplateEditorPage } from "@/lib/site-editor/templates";
import { SiteSections } from "./editor/render";
import { builtInSection, sectionWords } from "./page-sections";

/**
 * 281 part 5: a page drawn from its page template (lib/site-editor/templates.ts):
 * the sections the team published in the site editor for every page of its
 * kind, each showing this page's item (the solution, template, story,
 * article or occasion), or, with nothing published (or while the database
 * can't be read), the page as it is in code: its sections in their order
 * with their built-in texts. The frame around them (the header, the
 * page's own wrappers, its structured data and the footer) is each
 * kind's own (src/site/frame-parts.tsx), for the public page and the
 * editor's canvas alike.
 */

export interface TemplateBodyProps {
  page: TemplateEditorPage;
  lang: Lang;
  item?: string;
  params?: Readonly<Record<string, string>>;
  now?: Date;
  /** The page's structured data among its sections: in code, before the section at `ldAt`; from a document, before them all. */
  ld?: ReactNode;
  ldAt?: number;
  /** A page laid out as a column with gaps between its parts (the documentation's): a published page's sections keep that gap inside them too (globals.css `.se-flow`). */
  flow?: boolean;
}

/** The page's sections: the published document's, else the page as it is in code. */
export async function TemplateBody({ page, lang, item, params, now, ld, ldAt = 0, flow }: TemplateBodyProps) {
  const doc = await publishedSitePage(page);
  if (doc) {
    const sections = <SiteSections doc={doc} lang={lang} page={page} params={params} item={item} now={now} />;
    return (
      <>
        {ld}
        {flow ? (
          <div className="se-flow">
            {sections}
          </div>
        ) : (
          sections
        )}
      </>
    );
  }
  const words = await sectionWords(page, lang);
  const nodes: ReactNode[] = TEMPLATE_PAGE_SECTIONS[page].map((type) => builtInSection(type, lang, words, params, { item, now }));
  if (ld) nodes.splice(ldAt, 0, <Fragment key="ld">{ld}</Fragment>);
  return nodes;
}
