import type { IconName } from "@/components/icon-names";
import { isCustomPageKey, isPartKey } from "./pages";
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

/** "line": one line; "text": a paragraph; "link": a site path or an https address; "image": an uploaded image or an https address; "video": a YouTube or https video address; 281 "choice": one of `options` (kept in English, the same in every language). */
export type FieldKind = "line" | "text" | "link" | "image" | "video" | "choice";

export interface WidgetField {
  name: string;
  label: string;
  kind: FieldKind;
  max: number;
  hint?: string;
  /** 281 A "choice" field's values and their names; "" (the first) is the usual one. */
  options?: readonly (readonly [string, string])[];
}

/** "basic": any page; "site": a page's own sections; 281 "section": sections for pages made from scratch; "part": the header's and the footer's. */
export type WidgetGroup = "basic" | "site" | "section" | "part";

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
  /** 281 Only on pages made from scratch in the editor. */
  customPages?: boolean;
  /** 281 Texts and links only: no Style or Advanced (the header's and footer's parts). */
  plain?: boolean;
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

const HEADER = ["header"] as const;
const FOOTER = ["footer"] as const;
const SITE_LINK = "A page of the site, like /pricing (it opens in the visitor's language), or an https address.";

/** 281 The menu's "show it on the bar" choice (a link stays in the phone's menu and the footer whatever it is). */
export const BAR_OPTIONS = [
  ["", "Always"],
  ["wide", "From wide screens up (1280 px)"],
  ["widest", "From the widest screens up (1536 px)"],
] as const;

/** 281 The social networks a footer can link to: their names show as the links' text. */
export const SOCIAL_NETWORKS = [
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["x", "X"],
  ["youtube", "YouTube"],
  ["linkedin", "LinkedIn"],
  ["tiktok", "TikTok"],
  ["other", "Other"],
] as const;

/**
 * 281 The header's and the footer's parts (src/site/editor/parts.ts makes
 * the header and footer in code into these, with their texts in every
 * language). What stays data-driven stays as it is: the language switcher,
 * the light and dark switch, the contact details from Admin › Settings,
 * the offers from Admin › Occasions, the company line.
 */
const PARTS: WidgetInfo[] = [
  {
    type: "navLink",
    name: "Menu link",
    icon: "link",
    group: "part",
    pages: HEADER,
    plain: true,
    fields: [
      { name: "label", label: "Label", kind: "line", max: 40 },
      { name: "link", label: "Link", kind: "link", max: LINK, hint: SITE_LINK },
      { name: "bar", label: "On the bar", kind: "choice", max: 10, options: BAR_OPTIONS, hint: "Narrower screens show it in the phone's menu." },
      { name: "badge", label: "Small label beside it (like New)", kind: "line", max: 20 },
    ],
    styles: {},
    start: () => ({ content: { en: { label: "New link", link: "/" }, ar: { label: "رابط جديد" }, tr: { label: "Yeni bağlantı" } } }),
  },
  {
    type: "navGroup",
    name: "Menu list",
    icon: "menu_open",
    group: "part",
    pages: HEADER,
    plain: true,
    fields: [
      { name: "label", label: "Label", kind: "line", max: 40 },
      { name: "badge", label: "Small label beside it (like New)", kind: "line", max: 20 },
    ],
    items: {
      fields: [
        { name: "label", label: "Label", kind: "line", max: 60 },
        { name: "description", label: "Line under it", kind: "line", max: 120 },
        { name: "link", label: "Link", kind: "link", max: LINK, hint: SITE_LINK },
        { name: "heading", label: "Small heading above it", kind: "line", max: 60 },
      ],
      icons: true,
      max: 24,
      noun: "link",
    },
    styles: {},
    start: () => ({
      content: { en: { label: "New list" }, ar: { label: "قائمة جديدة" }, tr: { label: "Yeni liste" } },
      items: items([{ icon: "link", en: { label: "New link", link: "/" }, ar: { label: "رابط جديد" }, tr: { label: "Yeni bağlantı" } }]),
    }),
  },
  {
    type: "headerButtons",
    name: "Header buttons",
    icon: "smart_button",
    group: "part",
    pages: HEADER,
    plain: true,
    single: true,
    fields: [
      { name: "signIn", label: "First button", kind: "line", max: 40 },
      { name: "signInLink", label: "First button's link", kind: "link", max: LINK, hint: SITE_LINK },
      { name: "getStarted", label: "Second button", kind: "line", max: 40 },
      { name: "getStartedLink", label: "Second button's link", kind: "link", max: LINK, hint: SITE_LINK },
    ],
    data: "Signed-in visitors see one Dashboard button in their place, as before. The language switcher and the light and dark switch stay as they are.",
    styles: {},
  },
  {
    type: "footerBrand",
    name: "About Yallapp",
    icon: "info",
    group: "part",
    pages: FOOTER,
    plain: true,
    single: true,
    fields: [
      { name: "about", label: "About", kind: "text", max: 400 },
      { name: "whatsapp", label: "WhatsApp button", kind: "line", max: 60 },
      { name: "businessHeading", label: "Yallapp Business: heading", kind: "line", max: 60 },
      { name: "businessText", label: "Yallapp Business: text", kind: "line", max: 200 },
      { name: "courier", label: "Yallapp Courier link", kind: "line", max: 80 },
      { name: "trademarks", label: "Bottom line", kind: "text", max: 400 },
      { name: "whatsappLine", label: "Bottom line on the short footer", kind: "line", max: 120 },
    ],
    data: "The logo, the store marks, Yallapp Business' store buttons, the WhatsApp number and the company line come from the site and Admin › Settings.",
    styles: {},
  },
  {
    type: "footerColumn",
    name: "Link column",
    icon: "view_column",
    group: "part",
    pages: FOOTER,
    plain: true,
    fields: [
      { name: "heading", label: "Heading", kind: "line", max: 60 },
      { name: "name", label: "Name for screen readers (empty: the heading)", kind: "line", max: 60 },
      { name: "offers", label: "Offers", kind: "choice", max: 10, options: [["", "None"], ["yes", "The offers on now (Admin › Occasions), at the top"]] },
    ],
    items: {
      fields: [
        { name: "label", label: "Label", kind: "line", max: 80 },
        { name: "link", label: "Link", kind: "link", max: LINK, hint: SITE_LINK },
      ],
      icons: false,
      max: 24,
      noun: "link",
    },
    styles: {},
    start: () => ({
      content: { en: { heading: "Links" }, ar: { heading: "روابط" }, tr: { heading: "Bağlantılar" } },
      items: items([{ en: { label: "Home", link: "/" }, ar: { label: "الرئيسية" }, tr: { label: "Ana sayfa" } }]),
    }),
  },
  {
    type: "footerContact",
    name: "Contact column",
    icon: "forum",
    group: "part",
    pages: FOOTER,
    plain: true,
    single: true,
    fields: [{ name: "heading", label: "Heading", kind: "line", max: 60 }],
    data: "The WhatsApp numbers and the email come from Admin › Settings. It shows on the marketing pages' full footer.",
    styles: {},
  },
  {
    type: "footerSocial",
    name: "Social links",
    icon: "share",
    group: "part",
    pages: FOOTER,
    plain: true,
    single: true,
    fields: [{ name: "heading", label: "Heading", kind: "line", max: 60 }],
    items: {
      fields: [
        { name: "network", label: "Network", kind: "choice", max: 20, options: SOCIAL_NETWORKS },
        { name: "link", label: "Link", kind: "link", max: LINK, hint: "The https address of the page." },
        { name: "label", label: "Label (empty: the network's name)", kind: "line", max: 40 },
      ],
      icons: false,
      max: 8,
      noun: "link",
    },
    styles: {},
    start: () => ({
      content: { en: { heading: "Follow us" }, ar: { heading: "تابعنا" }, tr: { heading: "Bizi takip edin" } },
      items: items([{ en: { network: "instagram", link: "https://www.instagram.com/" }, ar: {}, tr: {} }]),
    }),
  },
  {
    type: "footerLine",
    name: "Text line",
    icon: "edit_note",
    group: "part",
    pages: FOOTER,
    plain: true,
    fields: [
      { name: "text", label: "Text", kind: "line", max: 300 },
      { name: "link", label: "Link (optional)", kind: "link", max: LINK, hint: SITE_LINK },
    ],
    styles: {},
    start: () => ({ content: { en: { text: "A line of text under the columns." }, ar: { text: "سطر نص تحت الأعمدة." }, tr: { text: "Sütunların altında bir satır metin." } } }),
  },
];

/**
 * 281 The site's sections for pages made from scratch: in the site's own
 * look, their texts the page's own (the contact band's empty ones show
 * Admin › Website content's).
 */
const SECTIONS: WidgetInfo[] = [
  {
    type: "sectionHero",
    name: "Hero",
    icon: "web_asset",
    group: "section",
    customPages: true,
    single: true,
    fields: [
      { name: "badge", label: "Label above the title", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Introduction", kind: "text", max: 400 },
      { name: "primary", label: "First button", kind: "line", max: 40 },
      { name: "primaryLink", label: "First button's link", kind: "link", max: LINK, hint: SITE_LINK },
      { name: "secondary", label: "Second button", kind: "line", max: 40 },
      { name: "secondaryLink", label: "Second button's link", kind: "link", max: LINK, hint: SITE_LINK },
      { name: "image", label: "Picture beside it", kind: "image", max: LINK },
    ],
    styles: {},
    start: () => ({
      content: {
        en: { badge: "New", title: "Your business, as your own app", text: "Tell visitors what this page is about in a sentence or two.", primary: "Get started", primaryLink: "/sign-up", secondary: "See the plans", secondaryLink: "/pricing" },
        ar: { badge: "جديد", title: "نشاطك التجاري، في تطبيقك الخاص", text: "قل للزوار عمّا تتحدث هذه الصفحة في جملة أو جملتين.", primary: "ابدأ الآن", secondary: "شاهد الباقات" },
        tr: { badge: "Yeni", title: "İşletmeniz, kendi uygulamanızda", text: "Ziyaretçilere bu sayfanın ne hakkında olduğunu bir iki cümleyle anlatın.", primary: "Hemen başla", secondary: "Planları görün" },
      },
    }),
  },
  {
    type: "sectionFeatures",
    name: "Features",
    icon: "auto_awesome",
    group: "section",
    customPages: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    items: {
      fields: [
        { name: "title", label: "Title", kind: "line", max: 120 },
        { name: "text", label: "Text", kind: "text", max: 400 },
      ],
      icons: true,
      max: 12,
      noun: "feature",
    },
    styles: {},
    start: () => ({
      content: { en: { title: "Everything in one app", text: "A few words about what visitors get." }, ar: { title: "كل شيء في تطبيق واحد", text: "كلمات قليلة عمّا يحصل عليه الزوار." }, tr: { title: "Her şey tek bir uygulamada", text: "Ziyaretçilerin neler aldığına dair birkaç söz." } },
      items: items([
        { icon: "smartphone", en: { title: "iPhone and Android", text: "One app on both stores." }, ar: { title: "آيفون وأندرويد", text: "تطبيق واحد على المتجرين." }, tr: { title: "iPhone ve Android", text: "İki mağazada tek uygulama." } },
        { icon: "language", en: { title: "Your languages", text: "Ready in Arabic, English and Turkish; translate any other." }, ar: { title: "لغاتك", text: "جاهز بالعربية والإنجليزية والتركية، وترجم أي لغة أخرى." }, tr: { title: "Dilleriniz", text: "Arapça, İngilizce ve Türkçe hazır; diğerlerini siz çevirin." } },
        { icon: "bolt", en: { title: "Changes right away", text: "No new release needed." }, ar: { title: "تغييرات فورية", text: "من غير إصدار جديد." }, tr: { title: "Anında değişiklik", text: "Yeni sürüm gerekmez." } },
      ]),
    }),
  },
  {
    type: "sectionNumbers",
    name: "Numbers",
    icon: "leaderboard",
    group: "section",
    customPages: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    items: {
      fields: [
        { name: "value", label: "Number", kind: "line", max: 20 },
        { name: "label", label: "What it counts", kind: "line", max: 80 },
      ],
      icons: false,
      max: 6,
      noun: "number",
    },
    styles: {},
    start: () => ({
      content: { en: { title: "In numbers" }, ar: { title: "بالأرقام" }, tr: { title: "Rakamlarla" } },
      items: items([
        { en: { value: "5", label: "app stores" }, ar: { value: "5", label: "متاجر تطبيقات" }, tr: { value: "5", label: "uygulama mağazası" } },
        { en: { value: "3", label: "languages" }, ar: { value: "3", label: "لغات" }, tr: { value: "3", label: "dil" } },
        { en: { value: "24/7", label: "your app open for orders" }, ar: { value: "24/7", label: "تطبيقك مفتوح للطلبات" }, tr: { value: "7/24", label: "uygulamanız siparişe açık" } },
      ]),
    }),
  },
  {
    type: "sectionFaq",
    name: "Questions and answers",
    icon: "help",
    group: "section",
    customPages: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    items: {
      fields: [
        { name: "question", label: "Question", kind: "line", max: 200 },
        { name: "answer", label: "Answer", kind: "text", max: TEXT },
      ],
      icons: false,
      max: 24,
      noun: "question",
    },
    styles: {},
    start: () => ({
      content: { en: { title: "Questions, answered" }, ar: { title: "أسئلة وأجوبة" }, tr: { title: "Sorular ve cevaplar" } },
      items: items([
        { en: { question: "How long does it take?", answer: "Write the answer here." }, ar: { question: "كم يستغرق الأمر؟", answer: "اكتب الجواب هنا." }, tr: { question: "Ne kadar sürer?", answer: "Cevabı buraya yazın." } },
        { en: { question: "Can I change it later?", answer: "Write the answer here." }, ar: { question: "هل أستطيع تغييره لاحقًا؟", answer: "اكتب الجواب هنا." }, tr: { question: "Sonra değiştirebilir miyim?", answer: "Cevabı buraya yazın." } },
      ]),
    }),
  },
  {
    type: "sectionCta",
    name: "Call to action",
    icon: "call_to_action",
    group: "section",
    customPages: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
      { name: "label", label: "Button", kind: "line", max: 40 },
      { name: "link", label: "Button's link", kind: "link", max: LINK, hint: SITE_LINK },
    ],
    styles: {},
    start: () => ({
      content: {
        en: { title: "Ready when you are", text: "Start today, and your app is in the stores in days.", label: "Get started", link: "/sign-up" },
        ar: { title: "جاهزون متى كنت جاهزًا", text: "ابدأ اليوم، وتطبيقك في المتاجر خلال أيام.", label: "ابدأ الآن" },
        tr: { title: "Siz hazır olduğunuzda biz hazırız", text: "Bugün başlayın, uygulamanız günler içinde mağazalarda.", label: "Hemen başla" },
      },
    }),
  },
  {
    type: "sectionContact",
    name: "Contact band",
    icon: "forum",
    group: "section",
    customPages: true,
    single: true,
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    data: "The WhatsApp number comes from Admin › Settings. Empty texts show the contact band's own, from Admin › Website content.",
    styles: {},
    start: () => ({ content: {} }),
  },
];

// 281 Part 4: the product pages' sections, and the sections they can use from the home page and part 3's pages;
// part 5: the page templates' and index pages' sections, and the home page's sections they can use;
// part 2: the header's and footer's parts, and the sections for pages made from scratch.
export const WIDGETS: readonly WidgetInfo[] = [
  ...BASIC,
  ...SITE.map(withReuse).map(withProductReuse).map(withTemplateReuse),
  ...MARKETING_WIDGETS.map(withProductReuse),
  ...PRODUCT_WIDGETS,
  ...TEMPLATE_WIDGETS,
  ...PARTS,
  ...SECTIONS,
];

const BY_TYPE = new Map(WIDGETS.map((w) => [w.type, w]));

export function widgetInfo(type: string): WidgetInfo | undefined {
  return BY_TYPE.get(type);
}

export function isWidgetType(type: unknown): type is string {
  return typeof type === "string" && BY_TYPE.has(type);
}

/** Whether a page can use a widget: the basic ones and its own sections; 281 the header and footer only their own parts, pages made from scratch the site's shared sections too. */
export function usableOn(w: WidgetInfo, page: string): boolean {
  if (isPartKey(page)) return Boolean(w.pages?.includes(page));
  if (w.customPages) return isCustomPageKey(page);
  return w.group === "basic" || Boolean(w.pages?.includes(page));
}

/** The widgets a page can use. */
export function widgetsFor(page: string): WidgetInfo[] {
  return WIDGETS.filter((w) => usableOn(w, page));
}

/** The home page as it is in code, top to bottom (src/site/home.tsx). */
export const HOME_SECTIONS = SITE.filter((w) => w.pages?.includes("home")).map((w) => w.type);
