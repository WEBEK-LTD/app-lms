import { z } from "zod";
import { ICON_NAMES } from "@/components/icon-names";
import { LANGS, type Lang } from "@/i18n/config";
import {
  ALIGNS,
  BACKGROUNDS,
  DEVICES,
  LEVELS,
  MOTIONS,
  WIDTHS,
  type LangText,
  type PerDevice,
  type SectionAdvanced,
  type SectionStyle,
  type SiteDocument,
  type SiteSection,
} from "./types";
import { PAGE_SLUG, PAGE_SLUG_MAX } from "./addresses";
import { isCustomPageKey } from "./pages";
import { PAGE_SECTIONS, isMarketingPage } from "./marketing";
import { TEMPLATE_PAGE_SECTIONS, isTemplateEditorPage } from "./templates";
import { PRODUCT_SECTIONS, isProductPage } from "./products";
import { HOME_SECTIONS, newSectionId, usableOn, widgetInfo, type FieldKind, type WidgetField, type WidgetInfo } from "./widgets";

/**
 * 281 A page's document, checked strictly on the server before it's saved
 * or shown: known widgets only, each field known and within its length,
 * text only (no HTML), links only to the site's own pages or https
 * addresses, anchors and class names as safe tokens, dates as dates.
 */

export const MAX_SECTIONS = 60;
/** The whole document as JSON, at most. */
export const MAX_DOCUMENT_BYTES = 200_000;
export const MAX_SPACE = 240;

const ID = /^[a-z0-9]{4,24}$/;
/** An anchor (#plans) or a class name: a letter, then letters, digits, - or _. */
export const SAFE_TOKEN = /^[a-z][a-z0-9_-]{0,39}$/;
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
/** An image uploaded in the editor (app/api/site-images). */
export const SITE_IMAGE_PATH = /^\/api\/site-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;
/** Tags, comments and the like: text only. */
const HTML = /<\s*\/?\s*[a-z!?]/i;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export function isDay(value: string): boolean {
  const m = DAY.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d && y >= 2000 && y <= 2100;
}

export function httpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes(".") && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

/** A page of the site (/pricing, /ar/pricing, /#plans), never //elsewhere. */
export function isSitePath(value: string): boolean {
  return /^\/(?![/\\])[^\s<>"'`\\]*$/.test(value) && value.length <= 500;
}

/** The YouTube video's id from a watch, short, embed or shorts address. */
export function youTubeId(value: string): string | null {
  const url = httpsUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname);
      id = m?.[1] ?? null;
    }
  }
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

/** An https video file the browser plays itself. */
export function isVideoFile(value: string): boolean {
  const url = httpsUrl(value);
  return Boolean(url && /\.(mp4|webm)$/i.test(url.pathname));
}

/** Why a field's value isn't allowed, or null when it is. Empty is always allowed. */
export function fieldProblem(field: Pick<WidgetField, "kind" | "max" | "label"> & Pick<Partial<WidgetField>, "options">, value: string): string | null {
  if (value === "") return null;
  if (field.kind === "choice") return field.options?.some(([option]) => option === value) ? null : `${field.label}: choose one of the list.`;
  if (value.length > field.max) return `${field.label}: at most ${field.max} characters.`;
  if (CONTROL.test(value)) return `${field.label}: has characters that can't be shown.`;
  const kind: FieldKind = field.kind;
  if (kind === "line" || kind === "text") {
    if (HTML.test(value)) return `${field.label}: text only, without HTML tags.`;
    if (kind === "line" && /[\r\n]/.test(value)) return `${field.label}: one line only.`;
    return null;
  }
  if (kind === "link") return isSitePath(value) || httpsUrl(value) ? null : `${field.label}: a page of the site (like /pricing) or an https address.`;
  if (kind === "image") return SITE_IMAGE_PATH.test(value) || httpsUrl(value) ? null : `${field.label}: an uploaded image or an https address.`;
  return youTubeId(value) || isVideoFile(value) ? null : `${field.label}: a YouTube link, or an https address of an .mp4 or .webm file.`;
}

const perDevice = z.object({ desktop: z.number().int().min(0).max(MAX_SPACE), tablet: z.number().int().min(0).max(MAX_SPACE), phone: z.number().int().min(0).max(MAX_SPACE) }).strict();
const langText = z.partialRecord(z.enum(LANGS), z.record(z.string().max(40), z.string().max(5000)));

const styleSchema = z
  .object({
    background: z.enum(BACKGROUNDS),
    paddingTop: perDevice,
    paddingBottom: perDevice,
    align: z.enum(ALIGNS),
    width: z.enum(WIDTHS),
    level: z.enum(LEVELS),
    height: perDevice,
  })
  .strict();

const advancedSchema = z
  .object({
    show: z.object({ desktop: z.boolean(), tablet: z.boolean(), phone: z.boolean() }).strict(),
    motion: z.enum(MOTIONS),
    anchor: z.string().max(40),
    from: z.string().max(10),
    to: z.string().max(10),
    className: z.string().max(200),
  })
  .strict();

const itemSchema = z.object({ id: z.string().regex(ID), icon: z.string().max(40).optional(), content: langText }).strict();

const sectionSchema = z
  .object({
    id: z.string().regex(ID),
    type: z.string().max(40),
    content: langText,
    items: z.array(itemSchema).max(24),
    style: styleSchema,
    advanced: advancedSchema,
  })
  .strict();

const metaSchema = z.object({ slug: z.string().max(80), text: langText, image: z.string().max(500) }).strict();

const documentSchema = z.object({ version: z.literal(1), sections: z.array(sectionSchema).max(MAX_SECTIONS), meta: metaSchema.optional() }).strict();

/** 281 A page made from scratch: its address's words (small letters, digits and single dashes), 2 to 60 characters. */
export { PAGE_SLUG, PAGE_SLUG_MAX } from "./addresses";

/** 281 A page's title and description, as the editor's page settings check them. */
export const META_FIELDS: readonly WidgetField[] = [
  { name: "title", label: "Title", kind: "line", max: 70 },
  { name: "description", label: "Description", kind: "text", max: 300 },
];

export type DocumentCheck = { ok: true; doc: SiteDocument } | { ok: false; error: string };

function checkText(content: LangText, fields: WidgetField[], where: string): string | null {
  for (const [lang, values] of Object.entries(content)) {
    for (const [name, value] of Object.entries(values ?? {})) {
      const field = fields.find((f) => f.name === name);
      if (!field) return `${where}: "${name}" isn't one of its fields (${lang}).`;
      const problem = fieldProblem(field, value);
      if (problem) return `${where}: ${problem}`;
    }
  }
  return null;
}

/** The document, if it's one the site may show; else what's wrong, in words for the team. */
export function checkSiteDocument(input: unknown, page: string): DocumentCheck {
  let size: number;
  try {
    size = JSON.stringify(input)?.length ?? 0;
  } catch {
    return { ok: false, error: "The page couldn't be read." };
  }
  if (size > MAX_DOCUMENT_BYTES) return { ok: false, error: "The page is too large to save. Remove a few sections." };
  const parsed = documentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `The page couldn't be read${issue ? ` (${issue.path.join(".")}: ${issue.message})` : ""}.` };
  }
  const doc = parsed.data as SiteDocument;
  const ids = new Set<string>();
  const anchors = new Set<string>();
  const single = new Set<string>();
  for (const [index, section] of doc.sections.entries()) {
    const info = widgetInfo(section.type);
    const where = `Section ${index + 1}`;
    if (!info || !usableOn(info, page)) return { ok: false, error: `${where}: this widget can't be used on this page.` };
    const name = `${where} (${info.name})`;
    if (ids.has(section.id)) return { ok: false, error: `${name}: two sections have the same id.` };
    ids.add(section.id);
    if (info.single) {
      if (single.has(info.type)) return { ok: false, error: `${name}: this section can only be on the page once.` };
      single.add(info.type);
    }
    const text = checkText(section.content, info.fields, name);
    if (text) return { ok: false, error: text };
    if (section.items.length && !info.items) return { ok: false, error: `${name}: this widget has no list.` };
    if (info.items && section.items.length > info.items.max) return { ok: false, error: `${name}: at most ${info.items.max} ${info.items.noun}s.` };
    const itemIds = new Set<string>();
    for (const item of section.items) {
      if (itemIds.has(item.id)) return { ok: false, error: `${name}: two ${info.items!.noun}s have the same id.` };
      itemIds.add(item.id);
      if (item.icon !== undefined && !(ICON_NAMES as readonly string[]).includes(item.icon)) return { ok: false, error: `${name}: "${item.icon}" isn't one of the site's icons.` };
      const problem = checkText(item.content, info.items!.fields, name);
      if (problem) return { ok: false, error: problem };
    }
    const a = section.advanced;
    if (a.anchor) {
      if (!SAFE_TOKEN.test(a.anchor)) return { ok: false, error: `${name}: the anchor can have small letters, digits, - and _ only, and starts with a letter.` };
      if (anchors.has(a.anchor)) return { ok: false, error: `${name}: another section has the anchor "${a.anchor}".` };
      anchors.add(a.anchor);
    }
    const classes = a.className.trim() ? a.className.trim().split(/\s+/) : [];
    if (classes.length > 5 || classes.some((c) => !SAFE_TOKEN.test(c))) return { ok: false, error: `${name}: up to 5 class names, each small letters, digits, - and _, starting with a letter.` };
    if (a.from && !isDay(a.from)) return { ok: false, error: `${name}: the first day isn't a date.` };
    if (a.to && !isDay(a.to)) return { ok: false, error: `${name}: the last day isn't a date.` };
    if (a.from && a.to && a.from > a.to) return { ok: false, error: `${name}: the first day is after the last day.` };
  }
  const meta = checkMeta(doc, page);
  if (meta) return { ok: false, error: meta };
  return { ok: true, doc };
}

/** 281 A page made from scratch has its address, title and share image; the site's own pages have none. */
function checkMeta(doc: SiteDocument, page: string): string | null {
  const meta = doc.meta;
  if (!isCustomPageKey(page)) return meta ? "This page's address and title are the site's own." : null;
  if (!meta) return "The page has no address.";
  if (meta.slug.length < 2 || meta.slug.length > PAGE_SLUG_MAX || !PAGE_SLUG.test(meta.slug)) return `The address: ${PAGE_SLUG_MAX} characters at most, small letters, digits and dashes between words.`;
  if (!ownText(meta.text, "en", "title")) return "The page needs a title in English.";
  const text = checkText(meta.text, [...META_FIELDS], "Page settings");
  if (text) return text;
  return fieldProblem({ kind: "image", max: 500, label: "Share image" }, meta.image) ? "Page settings: the share image is an uploaded image or an https address." : null;
}

const space = (desktop: number, tablet: number, phone: number): PerDevice => ({ desktop, tablet, phone });

export function defaultStyle(info: WidgetInfo): SectionStyle {
  const basic = info.group === "basic" && info.type !== "spacer";
  return {
    background: "default",
    paddingTop: basic ? space(48, 40, 32) : space(0, 0, 0),
    paddingBottom: basic ? space(48, 40, 32) : space(0, 0, 0),
    align: "start",
    width: "normal",
    level: "h2",
    height: space(48, 40, 28),
  };
}

export function defaultAdvanced(info: WidgetInfo): SectionAdvanced {
  return { show: { desktop: true, tablet: true, phone: true }, motion: info.group === "basic" ? "rise" : "none", anchor: "", from: "", to: "", className: "" };
}

/** A new section of a widget, with its starting texts. */
export function newSection(type: string): SiteSection {
  const info = widgetInfo(type);
  if (!info) throw new Error(`Unknown widget: ${type}`);
  const start = info.start?.() ?? { content: {} };
  return { id: newSectionId(), type, content: start.content, items: start.items ?? [], style: defaultStyle(info), advanced: defaultAdvanced(info) };
}

/** A page as it is in code (the home page, 281 part 3 the marketing pages, part 5 the page templates and their index pages): its sections in today's order, every text the built-in one. */
export function builtInDocument(page: string): SiteDocument {
  const types =
    page === "home"
      ? HOME_SECTIONS
      : isMarketingPage(page)
        ? PAGE_SECTIONS[page]
        : isProductPage(page)
          ? PRODUCT_SECTIONS[page]
          : isTemplateEditorPage(page)
            ? TEMPLATE_PAGE_SECTIONS[page]
            : [];
  return { version: 1, sections: types.map((type) => ({ ...newSection(type), id: type.toLowerCase().slice(0, 24) })) };
}

/** A copy with new ids, for "Duplicate". */
export function duplicateSection(section: SiteSection): SiteSection {
  return { ...structuredClone(section), id: newSectionId(), items: section.items.map((item) => ({ ...structuredClone(item), id: newSectionId() })), advanced: { ...section.advanced, anchor: "" } };
}

/** A field's own text in a language (empty when it has none). */
export function ownText(content: LangText, lang: Lang, field: string): string {
  return content[lang]?.[field]?.trim() ? content[lang]![field]! : "";
}

/**
 * A field's text as visitors see it: its own in the language, then
 * `fallback` (the built-in text of the site's own sections), then the
 * English one. `english` says when the English one shows on a page in
 * another language: "not translated yet" in the editor.
 */
export function shownText(content: LangText, lang: Lang, field: string, fallback?: string): { text: string; english: boolean } {
  const own = ownText(content, lang, field);
  if (own) return { text: own, english: false };
  if (fallback) return { text: fallback, english: false };
  const en = ownText(content, "en", field);
  return { text: en, english: lang !== "en" && en !== "" };
}

/** Whether a section shows any English text on a page in another language (basic widgets; the site's own sections have their translations). */
export function untranslated(section: SiteSection, lang: Lang): boolean {
  if (lang === "en") return false;
  const info = widgetInfo(section.type);
  if (!info || (info.group !== "basic" && info.group !== "section")) return false;
  const words = (f: WidgetField) => f.kind === "line" || f.kind === "text";
  if (info.fields.filter(words).some((f) => shownText(section.content, lang, f.name).english)) return true;
  return section.items.some((item) => (info.items?.fields ?? []).filter(words).some((f) => shownText(item.content, lang, f.name).english));
}

/** Today in Istanbul (YYYY-MM-DD): the days of "Show only between" are Istanbul's. */
export function istanbulDay(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Whether a section shows today by its days ("Show only between"). */
export function withinDays(advanced: Pick<SectionAdvanced, "from" | "to">, now: Date): boolean {
  const today = istanbulDay(now);
  if (advanced.from && today < advanced.from) return false;
  if (advanced.to && today > advanced.to) return false;
  return true;
}

/** Whether a section shows on at least one device. */
export function shownSomewhere(section: SiteSection): boolean {
  return DEVICES.some((d) => section.advanced.show[d]);
}
