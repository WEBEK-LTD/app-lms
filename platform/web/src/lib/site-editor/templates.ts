import type { Lang } from "@/i18n/config";
import type { IconName } from "@/components/icon-names";
import { HOME_REUSABLE } from "./marketing";
import type { WidgetField, WidgetInfo } from "./widgets";

/**
 * 281 The site editor, part 5: the pages the site has many of, one per item
 * and all drawn by the same code (a solution's page, a Studio Market
 * template's, a Yallapp Studio story's, a documentation article's and an
 * occasion's), each edited once as a page template: its sections, their
 * order, look and shared texts, for every page of its kind in every
 * language. Each item's own words, pictures, prices and dates stay in its
 * data, and widgets bound to them ("This solution's title", "This
 * article's body") show them: the team moves, hides and styles them, never
 * rewrites them per item. The index pages (Solutions, Templates, Docs) are
 * ordinary pages. Safe in server and client code (src/site/page-templates.tsx
 * draws them).
 */

/** The page templates, by their key in lib/site-editor/pages.ts. */
export const PAGE_TEMPLATES = ["solution", "template", "story", "doc", "occasion"] as const;
export type PageTemplate = (typeof PAGE_TEMPLATES)[number];

/** The index pages of the same kinds: one page each. */
export const INDEX_PAGES = ["solutions", "templates", "docs"] as const;
export type IndexPage = (typeof INDEX_PAGES)[number];

export type TemplateEditorPage = PageTemplate | IndexPage;
export const TEMPLATE_EDITOR_PAGES: readonly TemplateEditorPage[] = [...INDEX_PAGES, ...PAGE_TEMPLATES];

export function isPageTemplate(page: string): page is PageTemplate {
  return (PAGE_TEMPLATES as readonly string[]).includes(page);
}

export function isTemplateEditorPage(page: string): page is TemplateEditorPage {
  return (TEMPLATE_EDITOR_PAGES as readonly string[]).includes(page);
}

/**
 * The routes a publish makes again, in every language and for every item at
 * once (`revalidatePath(route, "page")`: one call for all the pages of a
 * route, and Netlify's cache with them), besides the page's own address.
 */
export const TEMPLATE_ROUTES: Record<TemplateEditorPage, readonly string[]> = {
  solutions: [],
  templates: [],
  docs: [],
  solution: ["/solutions/[id]", "/[lang]/solutions/[id]"],
  template: ["/templates/[slug]", "/[lang]/templates/[slug]"],
  story: ["/yallapp-studio/[story]", "/[lang]/yallapp-studio/[story]"],
  doc: ["/docs/[slug]", "/[lang]/docs/[slug]"],
  occasion: ["/black-friday", "/[lang]/black-friday", "/new-year", "/[lang]/new-year"],
};

/**
 * A shared text with the item's own words in it: each `{name}` the item has
 * is filled in, anything else stays as typed (the built-in texts' braces are
 * filled the way the site's messages are).
 */
export function fillItem(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(/\{([A-Za-z]+)\}/g, (all, name: string) => (Object.hasOwn(values, name) ? values[name]! : all));
}

/** 322 English's "a" before `{app}`, as the kind's name asks for: "Try an academy app", "Try a university app". The other languages' texts stay as typed. */
export function fillApp(lang: Lang, text: string, app: string): string {
  const an = /^(?!uni|use|euro|one)[aeiou]/i.test(app);
  return fillItem(lang === "en" ? text.replace(/\b([Aa])n? (?=\{app\})/g, an ? "$1n " : "$1 ") : text, { app });
}

/** What each page template's items are called in the editor's picker of the item it shows. */
export const TEMPLATE_ITEM_NOUN: Record<PageTemplate, string> = {
  solution: "solution",
  template: "template",
  story: "story",
  doc: "article",
  occasion: "occasion",
};

const line = (name: string, label: string, max = 120, hint?: string): WidgetField => ({ name, label, kind: "line", max, ...(hint ? { hint } : {}) });
const text = (name: string, label: string, max = 400, hint?: string): WidgetField => ({ name, label, kind: "text", max, ...(hint ? { hint } : {}) });

function section(page: TemplateEditorPage, type: string, name: string, icon: IconName, fields: WidgetField[], data?: string, extra: Partial<WidgetInfo> = {}): WidgetInfo {
  return { type, name, icon, group: "site", pages: [page], single: true, fields, ...(data ? { data } : {}), styles: {}, ...extra };
}

/** A field whose text names the item: its words in braces show the item's own (the hint says which). */
const named = (name: string, label: string, words: string, max = 160) => line(name, label, max, `${words} Typed in the field only: on the page it shows each item's own.`);

const SOLUTION = "Its words, screens and lists are each solution's own (the site's solutions list), shown on every solution's page.";
const TEMPLATE = "Its words, pictures, prices and ratings are each template's own (Studio Market), shown on every template's page.";
const PUBLISHING = "{count} is how many pages it has, {plan} the lowest Studio plan that publishes them all.";
const STORY = "Its words, photos and screens are each story's own, shown on every story's page.";
const ARTICLE = "Its words are each article's own (Admin › Website content › the article), shown on every article's page.";
const OCCASION = (which = "") => `${which ? `${which} ` : ""}Its words, dates, code and prices are the occasion's own (Admin › Occasions and the occasion's page in code).`;

export const TEMPLATE_WIDGETS: readonly WidgetInfo[] = [
  // ——— Solutions (src/site/solutions-sections.tsx) ———
  section("solutions", "solutionsTitle", "Page title", "title", [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600)], "Its texts start as Admin › Website content › Solutions's. Change them here for this page as the editor shows it.", { fromContent: true }),
  section(
    "solutions",
    "solutionsKinds",
    "The app kinds",
    "apps",
    [line("contentFrom", "Before where the content comes from", 60), named("more", "Each kind's button", "{apps} is the kind's name.", 80)],
    "The kinds, their lists and screens come from the site's solutions list.",
  ),
  section("solutions", "solutionsStudio", "Made in Yallapp Studio", "dashboard_customize", [line("title", "Title"), text("text", "Text")], "The kinds and their pages come from Yallapp Studio's solutions."),
  section("solutions", "solutionsEvery", "Every app type", "compare", [line("title", "Title"), text("text", "Text", 300)], "The comparison's rows come from the site's comparison list."),

  // ——— A solution's page ———
  section("solution", "solutionTitle", "This solution's title", "title", [], `${SOLUTION} Its title and introduction are Admin › Website content › the solution's; the phone is its first screen.`),
  section("solution", "solutionStory", "This solution's story", "auto_stories", [line("label", "Label", 80), line("button", "Button", 60)], `${SOLUTION} It shows only where the solution has a story in Yallapp Studio.`),
  section("solution", "solutionHighlights", "This solution's highlights", "auto_awesome", [named("title", "Title", "{app} is the kind of app, {name} its name.")], SOLUTION),
  section("solution", "solutionShowroomKinds", "The car showroom's cars", "directions_car", [], "Only on the car showroom's page: its new, used and rented cars, with their photos."),
  section("solution", "solutionInApp", "This solution's features", "check_circle", [line("inApp", "First title"), line("forYou", "Second title")], SOLUTION),
  section("solution", "solutionLooks", "This solution's looks", "palette", [], "Only on Yallapp Studio's kinds: the kind's demo in its two Signature looks."),
  section("solution", "solutionShowroomTemplates", "The car showroom's templates", "view_carousel", [], "Only on the car showroom's page: its templates."),
  section(
    "solution",
    "solutionSources",
    "Content and guides",
    "link",
    [line("title", "Title"), text("text", "Text", 300), line("guides", "Guides' title"), line("more", "Link under the section", 80)],
    `${SOLUTION} Yallapp Studio's kinds show their guides only.`,
  ),
  section(
    "solution",
    "solutionDemo",
    "Try the demo",
    "smartphone",
    [named("title", "Title", "{app} is the kind of app."), named("text", "Text", "{demoApp} is the demo app's name.", 300), named("button", "Button", "{demo} is the demo's name.", 80)],
    `${SOLUTION} It shows only where there is a demo app to try.`,
  ),
  section("solution", "solutionFaq", "This solution's questions", "quiz", [line("title", "Title")], `${SOLUTION} It shows only where the solution has questions.`),
  section("solution", "solutionStudio", "Made in Yallapp Studio", "dashboard_customize", [line("title", "Title"), text("text", "Text", 300), line("button", "Button", 60)], "Only on Yallapp Studio's kinds."),
  section("solution", "solutionOthers", "Other app types", "apps", [line("title", "Title")], "The other kinds come from the site's solutions list."),

  // ——— Studio Market (src/site/templates-sections.tsx) ———
  section(
    "templates",
    "templatesHero",
    "Hero",
    "web_asset",
    [line("eyebrow", "Label above the title (and the title while searching)", 60), line("title", "Title", 120), text("lead", "Introduction", 400), line("search", "Search's hint", 80), line("button", "Search button", 40), line("reviewed", "After the numbers", 80)],
    "The numbers and the phones come from the published templates.",
  ),
  section("templates", "templatesFilters", "Kinds and filters", "tune", [], "The app kinds come from the published templates."),
  section("templates", "templatesEmpty", "No templates yet", "storefront", [line("title", "Title"), text("text", "Text", 300)], "Only while no template is published."),
  section("templates", "templatesResults", "Search results", "search", [line("clear", "Link to clear the search", 60), line("none", "With nothing found: title"), line("noneText", "With nothing found: text", 200)], "Only while a visitor searches or filters: the templates found."),
  section(
    "templates",
    "templatesFeatured",
    "Featured template",
    "star",
    [
      line("eyebrow", "Label above the title", 60),
      line("hint", "Beside the designer: the most applied in the last 30 days", 80),
      line("hintMost", "Beside the designer: none applied then, the one on the most apps", 80),
      line("hintNew", "Beside the designer: none applied yet, one of the newest", 80),
      line("button", "Button", 60),
    ],
    "The template most applied in the last 30 days, else the one on the most apps, else one of the newest.",
  ),
  section("templates", "templatesFlash", "Flash sales", "bolt", [line("eyebrow", "Label above the title", 60), line("title", "Title"), text("hint", "Text", 300)], "Only while templates are on a flash sale."),
  section("templates", "templatesNew", "New this week", "new_releases", [line("eyebrow", "Label above the title", 60), line("title", "Title"), text("hint", "Text", 300)], "Only while templates were published in the last 7 days."),
  section("templates", "templatesPopular", "Most applied", "trending_up", [line("eyebrow", "Label above the title", 60), line("title", "Title")], "Only once templates have been applied."),
  section("templates", "templatesDesigners", "Top designers", "groups", [line("title", "Title"), text("hint", "Text", 300)], "The designers come from Studio Market. Only once there are two or more."),
  section("templates", "templatesEvery", "Every template", "grid_view", [line("title", "Title")], "Every published template."),
  section(
    "templates",
    "templatesOwners",
    "For app owners and designers",
    "design_services",
    [
      line("ownersTitle", "App owners: title"),
      text("ownersText", "App owners: text"),
      line("ownersButton", "App owners: link", 60),
      line("designersEyebrow", "Designers: label", 60),
      line("designersTitle", "Designers: title"),
      text("designersText", "Designers: text"),
      line("designersButton", "Designers: button", 60),
    ],
  ),

  // ——— A template's page ———
  section("template", "templateHero", "This template's opening", "web_asset", [named("updated", "When it was updated", "{date} is the day of its version.", 80)], `${TEMPLATE} Its demo opens from here.`),
  section(
    "template",
    "templateDetails",
    "This template's plans and details",
    "sell",
    [
      named("publishFree", "Under a free template's price: the Yallapp plan to publish with", PUBLISHING, 200),
      named("publishPaid", "Under a paid template's price: the Yallapp plan to publish with", PUBLISHING, 200),
      line("freeHint", "Free plan's note", 120),
      line("account", "Link for those with an account", 80),
      line("visitorNote", "Note for visitors", 200),
      line("includedEyebrow", "What's included: label", 60),
      line("includedTitle", "What's included: title"),
      text("includedHint", "What's included: text", 300),
      line("about", "About it: label", 60),
      line("designerEyebrow", "The designer: label", 60),
      line("ratingsTitle", "Ratings: title"),
      line("noRatings", "Ratings: with none yet", 200),
      line("ratingsNote", "Ratings: note", 200),
    ],
    `${TEMPLATE} Its plans and prices are the designer's; the plan to publish with is the lowest Studio plan on offer (Admin › Plans) with its kind of app and room for its pages.`,
  ),

  // ——— A Yallapp Studio story's page (src/site/story-sections.tsx) ———
  section("story", "storyHero", "This story's opening", "web_asset", [line("seePlans", "Link to the plans", 60), line("note", "Under the buttons", 160)], STORY),
  section("story", "storyChapters", "This story's day", "schedule", [], STORY),
  section("story", "storyInterlude", "This story's quote", "format_quote", [], STORY),
  section("story", "storyStats", "This story's numbers", "leaderboard", [], STORY),
  section("story", "storySystems", "This story's systems", "dashboard_customize", [line("eyebrow", "Label above the title", 60)], STORY),
  section("story", "storyBundle", "This story's bundle", "hub", [], STORY),
  section("story", "storyCompare", "This story's comparison", "compare", [text("checked", "Note under the comparison", 300), line("sources", "Sources' title", 80)], `${STORY} The other apps' lines come from their own sites.`),
  section(
    "story",
    "storyPlans",
    "Studio plans",
    "workspace_premium",
    [line("title", "Title"), text("text", "Text", 300), line("link", "Link beside the title", 60), line("note", "Above the plans", 160)],
    "Plans and prices, and which plan this story's app needs, come from Admin › Plans. Here you change the texts, where the section sits and how it looks, not the prices.",
  ),
  section(
    "story",
    "storyDemo",
    "Try the demo",
    "smartphone",
    [line("title", "Title"), text("text", "Text", 300), line("startTitle", "Without a demo: title"), text("startText", "Without a demo: text", 300)],
    `${STORY} The demo apps are the story's own.`,
  ),
  section("story", "storyFinale", "This story's ending and more stories", "auto_stories", [line("more", "More stories: title"), line("solutions", "Before the solutions' links", 60)], STORY),
  section("story", "storyCredits", "Photo credits", "photo_camera", [line("title", "Title", 80), text("text", "Text", 300), line("none", "With no photos", 200)], "The credits are each photo's own."),

  // ——— The documentation (src/site/docs-sections.tsx) ———
  section("docs", "docsTitle", "Page title", "title", [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600)], "Its texts start as Admin › Website content › Docs's. Change them here for this page as the editor shows it.", { fromContent: true }),
  section("docs", "docsStart", "Start here", "explore", [line("title", "Title"), line("welcome", "First link", 80), line("sources", "Second link", 80), line("setup", "Third link", 80), line("googlePlay", "Fourth link", 80)]),
  section("docs", "docsGroups", "The articles", "menu_book", [], "The articles and their groups come from the documentation (Admin › Website content)."),
  section("docs", "docsHelp", "Can't find it?", "help", [], "The WhatsApp number comes from Admin › Settings."),

  // ——— A documentation article ———
  section("doc", "docTitle", "This article's title", "title", [], ARTICLE),
  section("doc", "docBody", "This article's body", "article", [line("contents", "Above the steps' links", 60)], `${ARTICLE} The steps' links show where it has three steps or more.`),
  section("doc", "docNext", "Help and the next article", "arrow_forward", [line("help", "WhatsApp link", 80), line("previous", "Before the previous article (for screen readers)", 60), named("next", "Link to the next article", "{title} is the next article's title.", 80)], "The articles before and after come from the documentation's order."),

  // ——— An occasion's page (src/site/occasions) ———
  section("occasion", "occasionHero", "This occasion's opening", "celebration", [], OCCASION("The offer, its countdown and the code.")),
  section("occasion", "occasionOffer", "This occasion's offer", "sell", [], OCCASION("Black Friday's plans at their price, or New Year's choices.")),
  section("occasion", "occasionKinds", "Kinds of app", "apps", [], OCCASION("Only on Black Friday's page.")),
  section("occasion", "occasionSavings", "What you save", "percent", [], OCCASION("Only on New Year's page.")),
  section("occasion", "occasionBundle", "The bundle", "redeem", [], OCCASION("Only on New Year's page.")),
  section("occasion", "occasionWabek", "Wabek", "chat", [], OCCASION("Only on New Year's page.")),
  section("occasion", "occasionWebsite", "The website", "public", [], OCCASION("Only on New Year's page.")),
  section("occasion", "occasionSteps", "The steps", "format_list_numbered", [], OCCASION()),
  section("occasion", "occasionIncluded", "Everything included", "inventory_2", [], OCCASION("Only on Black Friday's page.")),
  section("occasion", "occasionTerms", "The terms", "gavel", [], OCCASION()),
  section("occasion", "occasionFaq", "This occasion's questions", "quiz", [], OCCASION()),
  section("occasion", "occasionFinal", "This occasion's closing", "nights_stay", [], OCCASION()),
];

/** Each page as it is in code, top to bottom (the home page's contact band closes most of them). */
export const TEMPLATE_PAGE_SECTIONS: Record<TemplateEditorPage, readonly string[]> = {
  solutions: ["solutionsTitle", "solutionsKinds", "solutionsStudio", "solutionsEvery", "homeContact"],
  solution: [
    "solutionTitle",
    "solutionStory",
    "solutionHighlights",
    "solutionShowroomKinds",
    "solutionInApp",
    "solutionLooks",
    "solutionShowroomTemplates",
    "solutionSources",
    "solutionDemo",
    "solutionFaq",
    "solutionStudio",
    "solutionOthers",
    "homeContact",
  ],
  // Studio Market's own contact band stays with its frame, after the market's own dark page.
  templates: ["templatesHero", "templatesFilters", "templatesEmpty", "templatesResults", "templatesFeatured", "templatesFlash", "templatesNew", "templatesPopular", "templatesDesigners", "templatesEvery", "templatesOwners"],
  template: ["templateHero", "templateDetails"],
  story: ["storyHero", "storyChapters", "storyInterlude", "storyStats", "storySystems", "storyBundle", "storyCompare", "storyPlans", "storyDemo", "storyFinale", "storyCredits", "homeContact"],
  docs: ["docsTitle", "docsStart", "docsGroups", "docsHelp"],
  doc: ["docTitle", "docBody", "docNext"],
  // Black Friday's and New Year's parts in one order: each page shows the ones it has.
  occasion: [
    "occasionHero",
    "occasionOffer",
    "occasionKinds",
    "occasionSavings",
    "occasionBundle",
    "occasionWabek",
    "occasionWebsite",
    "occasionSteps",
    "occasionIncluded",
    "occasionTerms",
    "occasionFaq",
    "occasionFinal",
    "homeContact",
  ],
};

/** The home page's sections that can go on these pages too (the ones the marketing pages can use; not inside the market's or the docs' own frames' columns). */
const TEMPLATE_REUSE: readonly TemplateEditorPage[] = ["solutions", "solution", "story", "occasion"];

/** A home page section, made usable on these pages too when the marketing pages can use it. */
export function withTemplateReuse(info: WidgetInfo): WidgetInfo {
  return HOME_REUSABLE.includes(info.type) ? { ...info, pages: [...(info.pages ?? []), ...TEMPLATE_REUSE] } : info;
}
