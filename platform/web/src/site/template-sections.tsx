import type { Lang } from "@/i18n";
import { TEMPLATE_WIDGETS, type TemplateEditorPage } from "@/lib/site-editor/templates";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 281 part 5: the sections of the page templates and their index pages, by
 * the editor's widget (lib/site-editor/templates.ts), and their built-in
 * texts in a language: the same for every item of a kind (an item's own
 * words are its data, filled in where a text names them in braces).
 *
 * 281.46 Each kind's sections are loaded only when a page draws one of them:
 * every page of the site reaches this file (src/site/page-sections.tsx), and
 * importing them all here put the documentation, the stories and the market
 * into every page's server code, over Netlify's size for a function.
 */

export type TemplateKind = "solutions" | "templates" | "story" | "docs" | "occasion";

/** Which kind's file draws a page's sections. */
export const TEMPLATE_KIND: Record<TemplateEditorPage, TemplateKind> = {
  solutions: "solutions",
  solution: "solutions",
  templates: "templates",
  template: "templates",
  story: "story",
  docs: "docs",
  doc: "docs",
  occasion: "occasion",
};

/** A kind's sections, by widget, from its own file. */
export const TEMPLATE_SECTION_FILES: Record<TemplateKind, () => Promise<Record<string, PageSection>>> = {
  solutions: () => import("./solutions-sections").then((m) => m.SOLUTIONS_SECTION_COMPONENTS),
  templates: () => import("./templates-sections").then((m) => m.TEMPLATES_SECTION_COMPONENTS),
  story: () => import("./story-sections").then((m) => m.STORY_SECTION_COMPONENTS),
  docs: () => import("./docs-sections").then((m) => m.DOCS_SECTION_COMPONENTS),
  occasion: () => import("./occasion-sections").then((m) => m.OCCASION_SECTION_COMPONENTS),
};

/** A page template's widget's kind: the page it was made for (each is made for one). */
const KIND_OF_WIDGET = new Map(TEMPLATE_WIDGETS.flatMap((w) => (w.pages?.[0] ? [[w.type, TEMPLATE_KIND[w.pages[0] as TemplateEditorPage]] as const] : [])));

const DRAWN = new Map<string, PageSection>();

/** A page template's section by its widget: drawn by its kind's file, loaded when the section is drawn. */
export function templateSectionComponent(type: string): PageSection | undefined {
  const kind = KIND_OF_WIDGET.get(type);
  if (!kind) return undefined;
  let drawn = DRAWN.get(type);
  if (!drawn) {
    drawn = async function TemplateSection(props: PageSectionProps) {
      const Section = (await TEMPLATE_SECTION_FILES[kind]())[type];
      return Section ? <Section {...props} /> : null;
    };
    DRAWN.set(type, drawn);
  }
  return drawn;
}

/** A page template's (or index page's) own sections' built-in texts, by widget and field. */
export async function templateWords(page: TemplateEditorPage, lang: Lang): Promise<Record<string, Record<string, string>>> {
  switch (page) {
    case "solutions":
      return (await import("./solutions-sections")).solutionsWords(lang);
    case "solution":
      return (await import("./solutions-sections")).solutionWords(lang);
    case "templates":
      return (await import("./templates-sections")).templatesWords(lang);
    case "template":
      return (await import("./templates-sections")).templateWords(lang);
    case "story":
      return (await import("./story-sections")).storyWords(lang);
    case "docs":
      return (await import("./docs-sections")).docsWords(lang);
    case "doc":
      return (await import("./docs-sections")).docWords(lang);
    case "occasion":
      return (await import("./occasion-sections")).occasionWords();
  }
}
