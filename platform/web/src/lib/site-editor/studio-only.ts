import { DUO_PATH } from "../compare";
import type { SiteDocument, SiteSection } from "./types";

/**
 * 323 A document the team published, for visitors while the regular editor
 * is closed to new customers (lib/regular-editor.ts): the sections that are
 * about its plans alone, and the menu's and the footer's links to the page
 * comparing it with Yallapp Studio, are left out. The document itself, and
 * the editor's canvas, keep them: they show again when it opens.
 */
const REGULAR_SECTIONS: ReadonlySet<string> = new Set(["homePlans", "studioDifferences"]);

/** A link to the page of the two side by side, whose address leads to Studio's page now (site/compare.tsx). */
const leadsThere = (content: SiteSection["content"]) => Object.values(content).some((texts) => texts?.link?.split(/[?#]/)[0] === DUO_PATH);

export function withoutRegularEditor(doc: SiteDocument): SiteDocument {
  const sections = doc.sections
    .filter((section) => !REGULAR_SECTIONS.has(section.type) && !(section.type === "navLink" && leadsThere(section.content)))
    .map((section) => (section.items.some((item) => leadsThere(item.content)) ? { ...section, items: section.items.filter((item) => !leadsThere(item.content)) } : section));
  return { ...doc, sections };
}
