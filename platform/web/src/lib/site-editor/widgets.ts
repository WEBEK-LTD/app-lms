import type { IconName } from "@/components/icon-names";
import type { LangText, SectionItem } from "./types";
import { MARKETING_WIDGETS, withReuse } from "./marketing";
import { TEMPLATE_WIDGETS, withTemplateReuse } from "./templates";
import { PRODUCT_WIDGETS, withProductReuse } from "./products";

/**
 * 281 The site editor's widgets: the basic ones any page can use, and the
 * site's own sections (each the section the page had in code, its texts
 * the same until the team changes them). What each one edits, its limits
 * and where its data comes from. Safe in server and client code: the
 * editor's panel, the document's checks (document.ts) and the renderers
 * (src/site/editor) read it.
 */

/** "line": one line; "text": a paragraph; "link": a site path or an https address; "image": an uploaded image or an https address; "video": a YouTube or https video address. */
export type FieldKind = "line" | "text" | "link" | "image" | "video";

export interface WidgetField {
  name: string;
  label: string;
  kind: FieldKind;
  max: number;
  hint?: string;
}

export type WidgetGroup = "basic" | "site";

export interface WidgetInfo {
  type: string;
  name: string;
  icon: IconName;
  group: WidgetGroup;
  fields: WidgetField[];
  /** A list: its fields, whether each item has an icon, and how many at most. */
  items?: { fields: WidgetField[]; icons: boolean; max: number; noun: string };
  /** At most once on a page: its anchors and ids are fixed. */
  single?: boolean;
  /** The pages a site section belongs to. */
  pages?: readonly string[];
  /** Where its data comes from: the editor edits its texts, place, visibility and style, not the data. */
  data?: string;
  /** Style controls the panel shows besides the background and the spacing. */
  styles: { align?: boolean; width?: boolean; level?: boolean; height?: boolean };
  /** A new section's texts and items (basic widgets; the site's own sections start empty: their built-in texts show). */
  start?: () => { content: LangText; items?: SectionItem[] };
  /** Its built-in texts are Admin › Website content's (the editor says so). */
  fromContent?: boolean;
}

const LINE = 160;
const TEXT = 1200;
const LINK = 500;

/** A short random id for a section or an item. */
export function newSectionId(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-4);
}

const items = (rows: { icon?: string; en: Record<string, string>; ar: Record<string, string>; tr: Record<string, string> }[]): SectionItem[] =>
  rows.map(({ icon, en, ar, tr }) => ({ id: newSectionId(), ...(icon ? { icon } : {}), content: { en, ar, tr } }));

/** The icons the panel offers for an item (any name in components/icon-names.ts is accepted). */
export const ITEM_ICONS: readonly IconName[] = [
  "bolt",
  "star",
  "check",
  "language",
  "smartphone",
  "storefront",
  "school",
  "public",
  "palette",
  "forum",
  "campaign",
  "schedule",
  "trending_up",
  "workspace_premium",
  "lock",
  "link",
];

const BASIC: WidgetInfo[] = [
  {
    type: "heading",
    name: "Heading",
    icon: "title",
    group: "basic",
    fields: [{ name: "text", label: "Text", kind: "line", max: 200 }],
    styles: { align: true, width: true, level: true },
    start: () => ({ content: { en: { text: "A new heading" }, ar: { text: "عنوان جديد" }, tr: { text: "Yeni bir başlık" } } }),
  },
  {
    type: "text",
    name: "Text",
    icon: "format_align_left",
    group: "basic",
    fields: [{ name: "text", label: "Text", kind: "text", max: TEXT, hint: "Plain text. A blank line starts a new paragraph." }],
    styles: { align: true, width: true },
    start: () => ({
      content: {
        en: { text: "Write your paragraph here. Click it on the page to change it in place." },
        ar: { text: "اكتب الفقرة هنا، واضغط عليها في الصفحة لتعدّلها مكانها." },
        tr: { text: "Paragrafınızı buraya yazın. Sayfada üzerine tıklayıp yerinde değiştirebilirsiniz." },
      },
    }),
  },
  {
    type: "image",
    name: "Image",
    icon: "image",
    group: "basic",
    fields: [
      { name: "src", label: "Image", kind: "image", max: LINK },
      { name: "alt", label: "Alt text (for search engines and screen readers)", kind: "line", max: 200 },
      { name: "caption", label: "Caption", kind: "line", max: 200 },
    ],
    styles: { align: true, width: true },
    start: () => ({ content: { en: { src: "", alt: "", caption: "" } } }),
  },
  {
    type: "button",
    name: "Button",
    icon: "smart_button",
    group: "basic",
    fields: [
      { name: "label", label: "Label", kind: "line", max: 60 },
      { name: "link", label: "Link", kind: "link", max: LINK, hint: "A page of the site, like /pricing (it opens in the visitor's language), or an https address." },
    ],
    styles: { align: true, width: true },
    start: () => ({ content: { en: { label: "Get started", link: "/sign-up" }, ar: { label: "ابدأ الآن" }, tr: { label: "Hemen başla" } } }),
  },
  {
    type: "columns",
    name: "Columns",
    icon: "view_column",
    group: "basic",
    fields: [],
    items: {
      fields: [
        { name: "title", label: "Title", kind: "line", max: 120 },
        { name: "text", label: "Text", kind: "text", max: 600 },
      ],
      icons: true,
      max: 6,
      noun: "column",
    },
    styles: { align: true, width: true },
    start: () => ({
      content: {},
      items: items(
        [1, 2, 3].map((n, i) => ({
          icon: ["bolt", "star", "check"][i],
          en: { title: `Column ${n}`, text: "A short text for this column." },
          ar: { title: `عمود ${n}`, text: "نص قصير لهذا العمود." },
          tr: { title: `Sütun ${n}`, text: "Bu sütun için kısa bir metin." },
        })),
      ),
    }),
  },
  {
    type: "iconList",
    name: "Icon list",
    icon: "format_list_bulleted",
    group: "basic",
    fields: [],
    items: { fields: [{ name: "text", label: "Text", kind: "line", max: 200 }], icons: true, max: 12, noun: "line" },
    styles: { align: true, width: true },
    start: () => ({
      content: {},
      items: items([
        { icon: "smartphone", en: { text: "Works on iPhone and Android" }, ar: { text: "يعمل على الآيفون والأندرويد" }, tr: { text: "iPhone ve Android'de çalışır" } },
        { icon: "language", en: { text: "Arabic, English and Turkish" }, ar: { text: "العربية والإنجليزية والتركية" }, tr: { text: "Arapça, İngilizce ve Türkçe" } },
        { icon: "bolt", en: { text: "Changes without a new release" }, ar: { text: "تغييرات من غير إصدار جديد" }, tr: { text: "Yeni sürüm olmadan değişiklik" } },
      ]),
    }),
  },
  {
    type: "video",
    name: "Video",
    icon: "smart_display",
    group: "basic",
    fields: [
      { name: "url", label: "YouTube or video address", kind: "video", max: LINK, hint: "A YouTube link, or an https address of an .mp4 or .webm file." },
      { name: "title", label: "Title (for screen readers)", kind: "line", max: LINE },
      { name: "caption", label: "Caption", kind: "line", max: 200 },
    ],
    styles: { align: true, width: true },
    start: () => ({ content: { en: { url: "", title: "", caption: "" } } }),
  },
  { type: "spacer", name: "Spacer", icon: "unfold_more", group: "basic", fields: [], styles: { height: true }, start: () => ({ content: {} }) },
  { type: "divider", name: "Divider", icon: "horizontal_rule", group: "basic", fields: [], styles: { width: true }, start: () => ({ content: {} }) },
];

const HOME = ["home"] as const;
const PLANS = "Plans and prices come from Admin › Plans. Here you change the texts, where the section sits and how it looks, not the prices.";

/** 281 The home page's sections, in today's order (src/site/home-sections.tsx). Empty texts show the built-in ones. */
const SITE: WidgetInfo[] = [
  {
    type: "homeHero",
    name: "Hero",
    icon: "web_asset",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "badge", label: "Label above the title", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "titleWords", label: "Title: words that take turns", kind: "line", max: 200, hint: "Separated by commas, shown one after another after the title's first part (up to its first comma)." },
      { name: "intro", label: "Introduction", kind: "text", max: 400 },
      { name: "primaryCta", label: "WhatsApp button", kind: "line", max: 40 },
      { name: "secondaryCta", label: "Second button", kind: "line", max: 40 },
    ],
    data: "The phones and the app kinds under the hero come from Yallapp Studio's demos.",
    styles: {},
  },
  {
    type: "homeWorksWith",
    name: "Works with",
    icon: "storefront",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "eyebrow", label: "Label above the title", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
    ],
    data: "The stores and platforms come from the site's list of brands.",
    styles: {},
  },
  {
    type: "homeSolutions",
    name: "App kinds",
    icon: "apps",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "also", label: "The line under the cards", kind: "line", max: 120 },
    ],
    data: "The kinds of apps and their pictures come from Yallapp Studio's demos.",
    styles: {},
  },
  {
    type: "homeStudio",
    name: "Yallapp Studio",
    icon: "dashboard_customize",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "badge", label: "Label", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 400 },
      { name: "link", label: "First button", kind: "line", max: 60 },
      { name: "demo", label: "Second button", kind: "line", max: 60 },
    ],
    styles: {},
  },
  {
    type: "homeFeatures",
    name: "Features",
    icon: "auto_awesome",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "looks", label: "The looks' title", kind: "line", max: 120 },
      { name: "more", label: "Link under the section", kind: "line", max: 60 },
    ],
    data: "The features come from the site's feature list (the Features page).",
    styles: {},
  },
  {
    type: "homeIntegrations",
    name: "Integrations",
    icon: "link",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "more", label: "Link under the section", kind: "line", max: 60 },
    ],
    data: "The integrations come from the site's list (the Integrations page).",
    styles: {},
  },
  {
    type: "homeDashboard",
    name: "Dashboard",
    icon: "space_dashboard",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    data: "The dashboard's pictures and their captions come from the site.",
    styles: {},
  },
  {
    type: "homeBusinessApp",
    name: "Yallapp Business",
    icon: "phone_iphone",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "badge", label: "Label", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 400 },
      { name: "note", label: "Note under the buttons", kind: "line", max: LINE },
    ],
    data: "The store buttons and the phone's drawing come from the site.",
    styles: {},
  },
  {
    type: "homeCompare",
    name: "Comparison",
    icon: "compare",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    data: "The comparison's rows come from the site's comparison list.",
    styles: {},
  },
  {
    type: "homeSteps",
    name: "Steps",
    icon: "format_list_numbered",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "more", label: "Link under the section", kind: "line", max: 60 },
    ],
    data: "The steps come from How it works.",
    styles: {},
  },
  {
    type: "homeStudioPlans",
    name: "Studio plans",
    icon: "workspace_premium",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "link", label: "Link beside the title", kind: "line", max: 60 },
    ],
    data: PLANS,
    styles: {},
  },
  {
    type: "homePlans",
    name: "Plans",
    icon: "sell",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "more", label: "Link under the section", kind: "line", max: 60 },
    ],
    data: PLANS,
    styles: {},
  },
  {
    type: "homeReviews",
    name: "Reviews",
    icon: "reviews",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "eyebrow", label: "Label above the title", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    data: "Reviews come from Admin › Reviews: only real reviews the customers agreed to show. With none, the section doesn't show.",
    styles: {},
  },
  {
    type: "homeContact",
    name: "Contact band",
    icon: "forum",
    group: "site",
    pages: HOME,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    data: "The WhatsApp number comes from Admin › Settings.",
    styles: {},
  },
];

// 281 Part 4: the product pages' sections, and the sections they can use from the home page and part 3's pages;
// part 5: the page templates' and index pages' sections, and the home page's sections they can use.
export const WIDGETS: readonly WidgetInfo[] = [
  ...BASIC,
  ...SITE.map(withReuse).map(withProductReuse).map(withTemplateReuse),
  ...MARKETING_WIDGETS.map(withProductReuse),
  ...PRODUCT_WIDGETS,
  ...TEMPLATE_WIDGETS,
];

const BY_TYPE = new Map(WIDGETS.map((w) => [w.type, w]));

export function widgetInfo(type: string): WidgetInfo | undefined {
  return BY_TYPE.get(type);
}

export function isWidgetType(type: unknown): type is string {
  return typeof type === "string" && BY_TYPE.has(type);
}

/** The widgets a page can use: the basic ones and its own sections. */
export function widgetsFor(page: string): WidgetInfo[] {
  return WIDGETS.filter((w) => w.group === "basic" || w.pages?.includes(page));
}

/** The home page as it is in code, top to bottom (src/site/home.tsx). */
export const HOME_SECTIONS = SITE.filter((w) => w.pages?.includes("home")).map((w) => w.type);
