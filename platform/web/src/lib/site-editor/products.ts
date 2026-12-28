import type { SitePage } from "@/lib/site-nav";
import type { IconName } from "@/components/icon-names";
import { HOME_REUSABLE } from "./marketing";
import type { WidgetField, WidgetInfo } from "./widgets";

/**
 * 281 The site editor, part 4: the product pages (Yallapp Studio, Yallapp
 * Courier, Yallapp Community, the demo pages, the designers' pages, the API
 * reference and the comparison), each a document of its own sections like
 * the home page and the marketing pages (src/site/*-sections.tsx draws
 * them). Their texts start as the built-in ones (Admin › Website content
 * where the page has its texts there, then the site's own words); their
 * data stays where it is (plans and prices, the demo apps and their
 * downloads, Studio's kinds and looks, the designers' profiles, templates
 * and ratings, the API reference, the comparison's tables). The home page's
 * reusable sections and some of part 3's can be added to these pages too.
 * Safe in server and client code.
 */

/** The pages, by their key in lib/site-editor/pages.ts. */
export const PRODUCT_PAGES = ["yallapp-studio", "yallapp-courier", "yallapp-community", "demo", "demo-studio", "designers", "developers", "compare"] as const;
export type ProductPage = (typeof PRODUCT_PAGES)[number];

/** The page picker's entries (lib/site-editor/pages.ts): Yallapp Studio is already listed there. */
export const PRODUCT_EDITOR_PAGES: readonly { key: ProductPage; label: string; path: string }[] = [
  { key: "yallapp-courier", label: "Yallapp Courier", path: "/yallapp-courier" },
  { key: "yallapp-community", label: "Yallapp Community", path: "/yallapp-community" },
  { key: "demo", label: "Demo", path: "/demo" },
  { key: "demo-studio", label: "Studio demo", path: "/demo/studio" },
  // Every designer's page (/designers/<handle>) is drawn from the one document.
  { key: "designers", label: "Designer pages", path: "/designers/[slug]" },
  { key: "developers", label: "Developers", path: "/developers" },
  { key: "compare", label: "Compare", path: "/compare" },
];

/**
 * Part 3's sections that can be added to these pages too: the ones with no
 * fixed anchor of their own and nothing read from the page's request.
 */
export const PAGES_REUSABLE: readonly string[] = ["featuresCompare", "howDashboard", "howNeed", "contactChannels"];

/** How a page is framed around its sections, for the public page and the editor's canvas alike (src/site/product-frame.tsx). */
export interface ProductFrame {
  /** The header's page (its link marked), if it has one. */
  current: SitePage | undefined;
  /** The header in the night's colours (the page opens with its own night hero). */
  night?: boolean;
  /** Class names around the sections. */
  className?: string;
}

export const PRODUCT_FRAMES: Record<ProductPage, ProductFrame> = {
  "yallapp-studio": { current: "studio" },
  "yallapp-courier": { current: undefined, night: true },
  "yallapp-community": { current: "community", night: true },
  demo: { current: "demo" },
  "demo-studio": { current: "studio-demo" },
  designers: { current: "templates" },
  developers: { current: "developers" },
  compare: { current: "compare" },
};

const line = (name: string, label: string, max = 120, hint?: string): WidgetField => ({ name, label, kind: "line", max, ...(hint ? { hint } : {}) });
const text = (name: string, label: string, max = 400): WidgetField => ({ name, label, kind: "text", max });

function section(page: ProductPage, type: string, name: string, icon: IconName, fields: WidgetField[], data?: string, extra: Partial<WidgetInfo> = {}): WidgetInfo {
  return { type, name, icon, group: "site", pages: [page], single: true, fields, ...(data ? { data } : {}), styles: {}, ...extra };
}

/** A page's title band (components/marketing.tsx `MarketingPage`); 299.10 `more`: its own texts under the introduction. */
const titleBand = (page: ProductPage, type: string, data?: string, more: WidgetField[] = []) =>
  section(page, type, "Page title", "title", [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600), ...more], data);

const PLANS = "Studio's plans and prices come from Admin › Plans. Here you change the texts, where the section sits and how it looks, not the prices.";
const DEMOS = "The demo apps, what to try in each, their screens and whether they can be downloaded come from the site's demo apps and Admin › Demo apps.";
const DESIGNER = "Each designer's page shows their own profile, templates and ratings (Studio Market, Admin › Designers); the editor shows the first designer with a published template.";

/** The fields of a section with the demo apps (src/site/demo.tsx `DemoAppSection`). */
const DEMO_APP_FIELDS = [
  line("whatToTry", "Above what to try", 80),
  line("download", "Download button", 60),
  line("scan", "Under the download, beside the QR code", 200),
  line("install", "Under the download on a phone (no QR code there)", 200),
  line("comingSoon", "When it can't be downloaded yet", 60),
  line("onItsWay", "Beside it", 160),
];
const SIGN_IN_FIELDS = [line("title", "Title"), text("text", "Text"), text("shared", "About the shared demo", 300)];

export const PRODUCT_WIDGETS: readonly WidgetInfo[] = [
  // Yallapp Studio (src/site/studio-sections.tsx).
  titleBand("yallapp-studio", "studioTitle", "The film beside the title is the team's (the Arabic one on the Arabic page).", [line("start", "First button", 60), line("seeDemo", "Second button", 60), line("note", "Under the buttons", 160)]),
  section(
    "yallapp-studio",
    "studioEditor",
    "The editor",
    "dashboard_customize",
    [
      line("title", "Title"),
      text("text", "Text"),
      line("elementsTitle", "Above the list"),
      ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => line(`el${i}`, `List: line ${i}`, 120)),
    ],
    "The picture is a real screen of the editor.",
  ),
  section("yallapp-studio", "studioApps", "Apps made in Studio", "apps", [line("title", "Title"), text("text", "Text"), line("link", "Link under the section", 80)], "The apps and their looks come from the site's demo apps."),
  section(
    "yallapp-studio",
    "studioKinds",
    "Only in Studio",
    "category",
    [line("title", "Title"), text("text", "Text"), line("badge", "Badge on each kind", 40), line("story", "Link to a kind's story", 60), line("demo", "Link to a kind's demo, when it has no story", 60), line("everyKind", "Above every kind of app")],
    "The kinds of apps only Studio makes, with their stories and demos, and every kind's link, come from the site's kinds, stories and solutions.",
  ),
  section("yallapp-studio", "studioStories", "Story pages", "auto_stories", [line("title", "Title"), text("text", "Text"), line("read", "Link on each story", 60)], "The stories come from the site's story pages."),
  section("yallapp-studio", "studioDifferences", "How it differs", "compare", [line("title", "Title"), text("text", "Text"), line("link", "Link under the table", 80)], "How Studio and the regular apps differ comes from the site."),
  section("yallapp-studio", "studioPlans", "Studio plans", "sell", [line("title", "Title"), text("text", "Text", 300), line("link", "Link beside the title", 80), line("note", "Above the plans", 160)], PLANS),

  // Yallapp Courier (src/site/courier-sections.tsx).
  section(
    "yallapp-courier",
    "courierHero",
    "Hero",
    "local_shipping",
    [line("eyebrow", "Label above the title", 60), line("headline", "Title", 160), text("sub", "Introduction", 400)],
    "The store buttons come from Admin › Settings › Yallapp Courier: a store with no link yet has no button. The phones are real screens of the app.",
  ),
  section("yallapp-courier", "courierJourney", "How a delivery works", "format_list_numbered", [line("eyebrow", "Label above the title", 60), line("title", "Title")], "The four steps come from the page's own list."),
  section("yallapp-courier", "courierFeatures", "What's in it", "view_list", [line("eyebrow", "Label above the title", 60), line("title", "Title")], "The features come from the page's own list."),
  section("yallapp-courier", "courierShots", "The courier's screens", "smartphone", [line("eyebrow", "Label above the title", 60), line("title", "Title"), line("text", "Text", 200)], "The screens are real screens of the app."),
  section(
    "yallapp-courier",
    "courierCompany",
    "For delivery companies",
    "apartment",
    [line("eyebrow", "Label above the title", 60), line("title", "Title"), line("app", "Button", 60), line("plans", "Link beside it", 80)],
    "The three steps come from the page's own list. The button opens the delivery app's page, the link Studio's plans.",
  ),
  section(
    "yallapp-courier",
    "courierHelp",
    "Whose app it is",
    "verified",
    [line("badge", "Badge", 60), line("title", "Title", 160), text("text", "Text", 400), line("guide", "Guide button", 60), line("privacy", "Privacy button", 80), line("contact", "Contact button", 60)],
    "The buttons lead to the guide, the privacy policy and the contact page.",
  ),

  // Yallapp Community (src/site/community-sections.tsx).
  section(
    "yallapp-community",
    "communityHero",
    "Hero",
    "groups",
    [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600), line("join", "Button", 60)],
    "The button leads to the Community. The picture is the Community's own home page, by day and by night.",
  ),
  section("yallapp-community", "communityInside", "What's there", "forum", [line("title", "Title"), text("text", "Text")], "The features come from the page's own list."),
  section("yallapp-community", "communityLooks", "As it looks", "photo_library", [line("title", "Title"), text("text", "Text"), line("open", "Button", 60)], "The pictures are the Community's own pages; the button leads to the Community."),

  // Demo (src/site/demo-sections.tsx).
  titleBand("demo", "demoTitle", "The phone beside the title is a real screen of a demo app."),
  section("demo", "demoSignIn", "Signing in", "login", SIGN_IN_FIELDS, "The demo number and code come from the site; after a download that isn't there, a note shows above them."),
  section("demo", "demoApps", "Demo apps", "smartphone", DEMO_APP_FIELDS, DEMOS),
  // 299.11 On both demo pages.
  section("demo", "demoIphone", "On an iPhone", "phone_iphone", [line("title", "Title"), text("text", "Text"), line("button", "Button", 60)], "The WhatsApp number comes from Admin › Settings.", { pages: ["demo", "demo-studio"] }),

  // Studio demo (src/site/demo-sections.tsx).
  titleBand("demo-studio", "demoStudioTitle", "The phone beside the title is a real screen of a Studio demo."),
  section("demo-studio", "demoStudioList", "List of the apps", "apps", [line("title", "Title"), line("text", "Text", 200)], "Studio's demo apps, each leading to its own part of the page."),
  section("demo-studio", "demoStudioSignIn", "Signing in", "login", SIGN_IN_FIELDS, "The demo number and code come from the site; after a download that isn't there, a note shows above them."),
  section(
    "demo-studio",
    "demoStudioApps",
    "Studio's demo apps",
    "smartphone",
    [...DEMO_APP_FIELDS, line("looks", "Button that opens an app's other looks", 60, "{count} is how many pictures it opens."), line("story", "Link to an app's story", 60)],
    `${DEMOS} The looks are each demo's own, by day and by night; the link to a story shows on the apps that have one, and the one for an iPhone when the page has “On an iPhone”.`,
  ),
  section("demo-studio", "demoStudioEditor", "The editor", "dashboard_customize", [line("title", "Title"), text("text", "Text")], "The pictures are real screens of Studio."),
  section(
    "demo-studio",
    "demoStudioTry",
    "Try it",
    "play_circle",
    [line("title", "Title"), text("text", "Text"), line("start", "First button", 60), line("whatsapp", "WhatsApp button", 60), line("studioLink", "First link", 80), line("demosLink", "Second link", 80), line("templatesLink", "Third link", 80)],
    "The WhatsApp number follows the visitor's country (Admin › Settings).",
  ),

  // Designers (src/site/designers-sections.tsx).
  section(
    "designers",
    "designerHero",
    "The designer",
    "palette",
    [line("back", "Link back to Studio Market", 60), line("eyebrow", "Label above the name", 60), line("overall", "Rating's label", 40), line("ratings", "Ratings' label", 40), line("templates", "Templates' label", 40)],
    `${DESIGNER} Their name, photo, line, country and links are theirs.`,
  ),
  section("designers", "designerTemplates", "Their templates", "storefront", [line("title", "Title", 120, "{name} is the designer's name.")], `${DESIGNER} The templates are the designer's published ones.`),
  section("designers", "designerRatings", "Ratings", "star", [line("title", "Title"), text("hint", "Text", 300), line("empty", "With no rating yet", 160)], `${DESIGNER} The ratings are the buyers', with the designer's answers.`),

  // Developers (src/site/developers-sections.tsx).
  section(
    "developers",
    "developersIntro",
    "Introduction",
    "code",
    [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600), line("guide", "First button", 60), line("download", "Second button", 60)],
    "Its title and introduction start as Admin › Website content › API reference's. The number of endpoints and how the API answers come from the API reference.",
    { fromContent: true },
  ),
  section("developers", "developersReference", "Endpoints", "menu_book", [], "The endpoints, their groups and their words come from the API reference (and its translations)."),

  // Compare (src/site/compare-sections.tsx).
  titleBand("compare", "compareTitle"),
  section(
    "compare",
    "compareStats",
    "Numbers",
    "grid_view",
    [line("stores", "Stores", 80), line("languages", "Languages", 80), line("kinds", "Kinds of apps", 80), line("sources", "Content sources", 80)],
    "The numbers come from the site's lists.",
  ),
  section("compare", "compareOthers", "Each comparison", "link", [line("title", "Title", 80)], "The links are the comparison's own pages, one per app builder."),
  section("compare", "compareRegular", "Regular apps' table", "table_chart", [line("eyebrow", "Label above the title", 60), line("title", "Title"), text("text", "Text")], "The table comes from the comparison's data."),
  section("compare", "compareStudio", "Studio's table", "table_chart", [line("eyebrow", "Label above the title", 60), line("title", "Title"), text("text", "Text")], "The table comes from the comparison's data."),
  section(
    "compare",
    "compareSources",
    "Sources",
    "menu_book",
    [line("title", "Title", 80), text("method", "How it was checked", 600), text("trademarks", "Note about trademarks", 400), line("tryDemo", "First button", 60), line("pricing", "Second button", 60)],
    "The sources and the day they were checked come from the comparison's data.",
  ),
];

/** Each page as it is in code, top to bottom; most close with the home page's contact band. */
export const PRODUCT_SECTIONS: Record<ProductPage, readonly string[]> = {
  "yallapp-studio": ["studioTitle", "studioEditor", "studioApps", "studioKinds", "studioStories", "studioDifferences", "studioPlans", "homeContact"],
  "yallapp-courier": ["courierHero", "courierJourney", "courierFeatures", "courierShots", "courierCompany", "courierHelp", "homeContact"],
  "yallapp-community": ["communityHero", "communityInside", "communityLooks", "homeContact"],
  demo: ["demoTitle", "demoSignIn", "demoApps", "demoIphone", "homeContact"],
  "demo-studio": ["demoStudioTitle", "demoStudioList", "demoStudioSignIn", "demoIphone", "demoStudioApps", "demoStudioEditor", "demoStudioTry", "homeContact"],
  designers: ["designerHero", "designerTemplates", "designerRatings", "homeContact"],
  developers: ["developersIntro", "developersReference"],
  compare: ["compareTitle", "compareStats", "compareOthers", "compareRegular", "compareStudio", "compareSources", "homeContact"],
};

export function isProductPage(page: string): page is ProductPage {
  return (PRODUCT_PAGES as readonly string[]).includes(page);
}

/** A home page or part 3 section, made usable on these pages too when it doesn't depend on its own page. */
export function withProductReuse(info: WidgetInfo): WidgetInfo {
  return HOME_REUSABLE.includes(info.type) || PAGES_REUSABLE.includes(info.type) ? { ...info, pages: [...(info.pages ?? []), ...PRODUCT_PAGES] } : info;
}
