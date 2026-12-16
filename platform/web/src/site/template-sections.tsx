import type { Lang } from "@/i18n";
import type { TemplateEditorPage } from "@/lib/site-editor/templates";
import type { PageSection } from "./marketing-frame";
import { SOLUTIONS_SECTION_COMPONENTS, solutionsWords, solutionWords } from "./solutions-sections";
import { DOCS_SECTION_COMPONENTS, docsWords, docWords } from "./docs-sections";
import { OCCASION_SECTION_COMPONENTS, occasionWords } from "./occasion-sections";
import { STORY_SECTION_COMPONENTS, storyWords } from "./story-sections";
import { TEMPLATES_SECTION_COMPONENTS, templatesWords, templateWords as templatePageWords } from "./templates-sections";

/**
 * 281 part 5: the sections of the page templates and their index pages, by
 * the editor's widget (lib/site-editor/templates.ts), and their built-in
 * texts in a language: the same for every item of a kind (an item's own
 * words are its data, filled in where a text names them in braces).
 */

/*
 * Read when a page is drawn, not when this file loads: the pages these
 * sections come from import the page templates' drawing too (each page's
 * own file is loaded first, wherever the site starts from).
 */
const components = (): Record<string, PageSection>[] => [SOLUTIONS_SECTION_COMPONENTS, TEMPLATES_SECTION_COMPONENTS, STORY_SECTION_COMPONENTS, DOCS_SECTION_COMPONENTS, OCCASION_SECTION_COMPONENTS];

/** A page template's section by its widget. */
export function templateSectionComponent(type: string): PageSection | undefined {
  for (const list of components()) if (list[type]) return list[type];
  return undefined;
}

/** A page template's (or index page's) own sections' built-in texts, by widget and field. */
export function templateWords(page: TemplateEditorPage, lang: Lang): Promise<Record<string, Record<string, string>>> {
  switch (page) {
    case "solutions":
      return solutionsWords(lang);
    case "solution":
      return solutionWords(lang);
    case "templates":
      return templatesWords(lang);
    case "template":
      return templatePageWords(lang);
    case "story":
      return storyWords(lang);
    case "docs":
      return docsWords(lang);
    case "doc":
      return docWords(lang);
    case "occasion":
      return occasionWords();
  }
}
