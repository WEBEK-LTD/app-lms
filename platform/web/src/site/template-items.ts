import { storyCopyFor } from "@/content/stories";
import { DOCS } from "@/content/docs";
import { getStore } from "@/lib/data";
import { allSolutionsFor } from "@/lib/marketing-lang";
import { isPageTemplate } from "@/lib/site-editor/templates";
import { templateText } from "@/lib/studio-market/templates";
import { STORY_IDS } from "@/site/story/types";

/**
 * 281 part 5: the items a page template draws, for the site editor's picker
 * of the one its canvas shows: every solution, published template, Studio
 * story, documentation article and occasion, by the id its address uses.
 */

export interface TemplateItem {
  id: string;
  label: string;
}

/** A template's items, in the order their pages list them (none for a page that isn't a template). */
export async function templateItems(page: string): Promise<TemplateItem[]> {
  if (!isPageTemplate(page)) return [];
  switch (page) {
    case "solution":
      return allSolutionsFor("en").map((s) => ({ id: s.id, label: s.name }));
    case "template": {
      const templates = await (await getStore()).listMarketTemplates({ statuses: ["published"] });
      return templates
        .filter((t) => t.currentVersionId)
        .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
        .map((t) => ({ id: t.slug, label: templateText(t, "en").title }));
    }
    case "story": {
      const stories = storyCopyFor("en").stories;
      return STORY_IDS.map((id) => ({ id, label: stories[id].navName }));
    }
    case "doc":
      return DOCS.map((d) => ({ id: d.slug, label: d.title }));
    case "occasion":
      return [
        { id: "black-friday", label: "Black Friday" },
        { id: "new-year", label: "New Year" },
      ];
  }
}

/** An item's id as the canvas may ask for it (the sections draw nothing for one that doesn't exist). */
export const ITEM_ID = /^[a-z0-9][a-z0-9-]{0,99}$/;
