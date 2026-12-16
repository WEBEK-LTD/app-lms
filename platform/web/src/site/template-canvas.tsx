import type { ReactNode } from "react";
import { DOC_ARTICLE, DOCS_COLUMN } from "@/components/docs-shell";
import type { Lang } from "@/i18n";
import type { TemplateEditorPage } from "@/lib/site-editor/templates";
import { DocFrame, DocsFrame } from "./docs-sections";
import { isOccasionItem, OCCASION_MAIN, OccasionFrame } from "./occasion-sections";
import { SolutionsFrame } from "./solutions";
import { StoryFrame } from "./story-sections";
import { TemplateFrame, TemplatesFrame } from "./templates-sections";

/**
 * 281 part 5: a page template (or index page) in the site editor's canvas
 * (app/site-editor-canvas): its own frame as visitors get it, with the
 * item the editor picked, around the canvas's sections; the header and
 * footer marked as the parts every page shares, no structured data and no
 * motion (every part simply shows).
 */
export function TemplateCanvasFrame({ page, lang, item, now, children }: { page: TemplateEditorPage; lang: Lang; item?: string; now: Date; children: ReactNode }) {
  const props = { lang, item, now, canvas: true, children };
  switch (page) {
    case "solutions":
    case "solution":
      return <SolutionsFrame {...props} />;
    case "templates":
      return <TemplatesFrame {...props} />;
    case "template":
      return <TemplateFrame {...props} />;
    case "story":
      return <StoryFrame {...props} />;
    case "docs":
      return <DocsFrame {...props} />;
    case "doc":
      return <DocFrame {...props} />;
    case "occasion":
      return <OccasionFrame {...props} />;
  }
}

/** The look of the canvas's `<main>`, where the page has its sections in a box of its own. */
export function templateCanvasMain(page: TemplateEditorPage, item?: string): string | undefined {
  if (page === "docs") return `se-flow-box ${DOCS_COLUMN}`;
  if (page === "doc") return `se-flow-box ${DOC_ARTICLE}`;
  if (page === "occasion" && isOccasionItem(item)) return OCCASION_MAIN[item];
  return undefined;
}
