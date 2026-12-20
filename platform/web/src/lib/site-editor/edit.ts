import type { Lang } from "@/i18n/config";
import { duplicateSection, newSection } from "./document";
import type { SectionItem, SiteDocument, SiteSection } from "./types";
import { widgetInfo } from "./widgets";

/**
 * 281 The site editor's changes to a document, as plain functions (the
 * editor keeps each result for undo and redo). Each returns a new
 * document and leaves the one given as it was.
 */

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Adds a section at `index` (0 is the top). */
export function insertSection(doc: SiteDocument, section: SiteSection, index: number): SiteDocument {
  const sections = [...doc.sections];
  sections.splice(clamp(index, 0, sections.length), 0, section);
  return { ...doc, sections };
}

/** Whether a widget may be added: a site section only once. */
export function canAdd(doc: SiteDocument, type: string): boolean {
  const info = widgetInfo(type);
  return Boolean(info && (!info.single || !doc.sections.some((s) => s.type === type)));
}

/** A new section of `type` at `index`, or null when it can't be added. */
export function addWidget(doc: SiteDocument, type: string, index: number): { doc: SiteDocument; id: string } | null {
  if (!canAdd(doc, type)) return null;
  const section = newSection(type);
  return { doc: insertSection(doc, section, index), id: section.id };
}

/**
 * Moves a section to land before what is now at `index` (as a drop line
 * between sections says: `index` counts the sections above the line,
 * the moved one included).
 */
export function moveSection(doc: SiteDocument, id: string, index: number): SiteDocument {
  const from = doc.sections.findIndex((s) => s.id === id);
  if (from < 0) return doc;
  const to = clamp(index > from ? index - 1 : index, 0, doc.sections.length - 1);
  if (to === from) return doc;
  const sections = [...doc.sections];
  const [section] = sections.splice(from, 1);
  sections.splice(to, 0, section!);
  return { ...doc, sections };
}

/** One place up (-1) or down (1). */
export function stepSection(doc: SiteDocument, id: string, step: -1 | 1): SiteDocument {
  const from = doc.sections.findIndex((s) => s.id === id);
  if (from < 0) return doc;
  return moveSection(doc, id, step < 0 ? from - 1 : from + 2);
}

export function removeSection(doc: SiteDocument, id: string): SiteDocument {
  return { ...doc, sections: doc.sections.filter((s) => s.id !== id) };
}

/** A copy right under it; null for a site section (once a page). */
export function duplicate(doc: SiteDocument, id: string): { doc: SiteDocument; id: string } | null {
  const at = doc.sections.findIndex((s) => s.id === id);
  const section = doc.sections[at];
  if (!section || widgetInfo(section.type)?.single) return null;
  const copy = duplicateSection(section);
  return { doc: insertSection(doc, copy, at + 1), id: copy.id };
}

export function updateSection(doc: SiteDocument, id: string, change: (section: SiteSection) => SiteSection): SiteDocument {
  return { ...doc, sections: doc.sections.map((s) => (s.id === id ? change(s) : s)) };
}

function withText<T extends { content: SiteSection["content"] }>(target: T, lang: Lang, field: string, value: string): T {
  const own = { ...(target.content[lang] ?? {}) };
  if (value === "") delete own[field];
  else own[field] = value;
  const content = { ...target.content };
  if (Object.keys(own).length) content[lang] = own;
  else delete content[lang];
  return { ...target, content };
}

/** A field's text in a language: `path` is "title", or an item's "items.2.title". Empty removes it (the built-in or English text shows). */
export function setText(doc: SiteDocument, id: string, path: string, lang: Lang, value: string): SiteDocument {
  const item = /^items\.(\d+)\.(.+)$/.exec(path);
  return updateSection(doc, id, (section) => {
    if (!item) return withText(section, lang, path, value);
    const index = Number(item[1]);
    if (!section.items[index]) return section;
    const items = section.items.map((it, i) => (i === index ? withText(it, lang, item[2]!, value) : it));
    return { ...section, items };
  });
}

export function updateItems(doc: SiteDocument, id: string, change: (items: SectionItem[]) => SectionItem[]): SiteDocument {
  return updateSection(doc, id, (section) => ({ ...section, items: change(section.items) }));
}

/** An image for a section: it shows in every language (stored in English) unless another language already has its own. */
export function setImage(doc: SiteDocument, id: string, lang: Lang, value: string, field = "src"): SiteDocument {
  const section = doc.sections.find((s) => s.id === id);
  if (!section) return doc;
  const own = lang !== "en" && Boolean(section.content[lang]?.[field]);
  return setText(doc, id, field, own ? lang : "en", value);
}
