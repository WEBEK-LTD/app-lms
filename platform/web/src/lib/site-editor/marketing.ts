import type { SitePage } from "@/lib/site-nav";
import type { IconName } from "@/components/icon-names";
import type { WidgetField, WidgetInfo } from "./widgets";

/**
 * 281 The site editor, part 3: the marketing pages (Pricing, Features, How
 * it works, Integrations, Contact and FAQ), each a document of its own
 * sections like the home page (src/site/*-sections.tsx draws them). Their
 * texts start as the built-in ones (Admin › Website content, then the
 * site's translations); their data stays where it is (plans and prices,
 * the feature and integration lists, the contact details, the FAQ
 * entries). The home page's sections that don't depend on the home page
 * can be added to these pages too. Safe in server and client code.
 */

/** The pages, by their key in lib/site-editor/pages.ts. */
export const MARKETING_PAGES = ["pricing", "features", "how-it-works", "integrations", "contact", "faq"] as const;
export type MarketingPage = (typeof MARKETING_PAGES)[number];

/**
 * The home page's sections that can be added to these pages: the ones with
 * no fixed anchor of their own and nothing read from the visitor's request
 * (the pages besides Pricing are made ahead of time).
 */
export const HOME_REUSABLE: readonly string[] = ["homeFeatures", "homeIntegrations", "homeDashboard", "homeBusinessApp", "homeCompare", "homeSteps", "homeReviews", "homeContact"];

/** How a page is framed around its sections, for the public page and the editor's canvas alike. */
export interface PageFrame {
  /** The header's page (its link marked). */
  current: SitePage;
  /** The header in the night's colours (the pricing page's own night hero). */
  night?: boolean;
  /** Class names around the sections. */
  className?: string;
}

export const PAGE_FRAMES: Record<MarketingPage, PageFrame> = {
  pricing: { current: "pricing", night: true, className: "pr" },
  features: { current: "features" },
  "how-it-works": { current: "how" },
  integrations: { current: "integrations" },
  contact: { current: "contact" },
  faq: { current: "faq" },
};

const line = (name: string, label: string, max = 120, hint?: string): WidgetField => ({ name, label, kind: "line", max, ...(hint ? { hint } : {}) });
const text = (name: string, label: string, max = 400): WidgetField => ({ name, label, kind: "text", max });

const PLANS = "Plans and prices come from Admin › Plans. Here you change the texts, where the section sits and how it looks, not the prices.";
const CONTENT = (page: string) => `Its texts start as Admin › Website content › ${page}'s. Change them here for this page as the editor shows it.`;

/** A page's title band (components/marketing.tsx `MarketingPage`): its texts are Admin › Website content's. */
function titleBand(page: MarketingPage, type: string, content: string, data?: string): WidgetInfo {
  return {
    type,
    name: "Page title",
    icon: "title",
    group: "site",
    pages: [page],
    single: true,
    fromContent: true,
    fields: [line("eyebrow", "Label above the title", 60), line("title", "Title", 160), text("intro", "Introduction", 600)],
    data: data ? `${CONTENT(content)} ${data}` : CONTENT(content),
    styles: {},
  };
}

function section(page: MarketingPage, type: string, name: string, icon: IconName, fields: WidgetField[], data?: string, extra: Partial<WidgetInfo> = {}): WidgetInfo {
  return { type, name, icon, group: "site", pages: [page], single: true, fields, ...(data ? { data } : {}), styles: {}, ...extra };
}

/** 281 The features page's groups (lib/marketing.ts FEATURE_GROUPS, in its order): a section each. */
export const FEATURE_GROUP_WIDGETS: readonly { id: string; type: string; name: string; icon: IconName }[] = [
  { id: "brand", type: "featuresBrand", name: "Brand and look", icon: "palette" },
  { id: "pages", type: "featuresPages", name: "Pages without a build", icon: "web_asset" },
  { id: "languages", type: "featuresLanguages", name: "Languages", icon: "language" },
  { id: "sign-in", type: "featuresSignIn", name: "Sign-in", icon: "login" },
  { id: "commerce", type: "featuresCommerce", name: "Selling", icon: "shopping_cart" },
  { id: "builds", type: "featuresBuilds", name: "Builds and publishing", icon: "build" },
  { id: "maps", type: "featuresMaps", name: "Maps and drivers", icon: "map" },
  { id: "schools", type: "featuresSchools", name: "Schools", icon: "school" },
];

/** 281 The integrations page's groups (lib/marketing.ts INTEGRATION_GROUPS, in its order): a section each. */
export const INTEGRATION_GROUP_WIDGETS: readonly { id: string; type: string; name: string; icon: IconName }[] = [
  { id: "wordpress", type: "integrationsWordpress", name: "WordPress", icon: "web" },
  { id: "platforms", type: "integrationsPlatforms", name: "Online platforms", icon: "link" },
  { id: "own", type: "integrationsOwn", name: "Your own API", icon: "code" },
  { id: "services", type: "integrationsServices", name: "Accounts you bring", icon: "key" },
];

const GROUP_FIELDS = [line("title", "Title"), text("text", "Text")];

export const MARKETING_WIDGETS: readonly WidgetInfo[] = [
  // Pricing (src/site/pricing-sections.tsx).
  section(
    "pricing",
    "pricingHero",
    "Hero",
    "web_asset",
    [
      line("eyebrow", "Label above the title", 60),
      line("title", "Title", 160),
      text("intro", "Introduction", 600),
      line("studioWho", "Studio: who it's for", 200),
      line("studioTag", "Studio: tag", 40),
      line("appWho", "The app: who it's for", 200),
      line("appTag", "The app: tag", 40),
      line("seePlans", "Button to the plans", 40),
      line("howItWorks", "Link to the details", 40),
    ],
    `Its title and introduction start as Admin › Website content › Pricing's. The "from" prices come from Admin › Plans.`,
    { fromContent: true },
  ),
  section(
    "pricing",
    "pricingPlans",
    "Plans",
    "sell",
    [
      line("periodHint", "Under “How long to pay for”", 200),
      line("studioTitle", "Studio's plans: title"),
      text("studioText", "Studio's plans: text"),
      line("studioLink", "Studio's plans: link", 60),
      line("regularTitle", "The app's plans: title"),
      text("regularText", "The app's plans: text"),
      line("compareLink", "The app's plans: link", 60),
    ],
    `${PLANS} The billing periods, lifetime and the notes under the plans come with them.`,
  ),
  section(
    "pricing",
    "pricingAbout",
    "The two products",
    "apps",
    [line("title", "Title"), text("text", "Text"), text("studioIntro", "Studio: introduction", 800), text("studioSuits", "Studio: who it suits", 600), text("appIntro", "The app: introduction", 800), text("appSuits", "The app: who it suits", 600)],
    "The screens, the steps and the kinds of apps come from the site.",
  ),
  section(
    "pricing",
    "pricingDifferences",
    "How they differ",
    "compare",
    [line("title", "Title"), text("text", "Text"), line("compareTitle", "Every feature: title"), line("compareText", "Every feature: text", 200)],
    `${PLANS} The table of every feature comes from the plans; the differences from the site.`,
  ),
  section(
    "pricing",
    "pricingFaq",
    "Questions",
    "help",
    [
      line("eyebrow", "Label above the title", 60),
      line("title", "Title"),
      line("whatsapp", "WhatsApp button", 60),
      line("qPay", "Question about paying", 200),
      line("qTrial", "Question about the free trial", 200),
      line("qEnds", "Question about the plan's end", 200),
      line("qCancel", "Question about cancelling", 200),
      line("qLifetime", "Question about lifetime", 200),
      line("qChange", "Question about changing plans", 200),
      line("qFees", "Question about fees", 200),
      line("qUsers", "Question about app users", 200),
    ],
    "The answers about paying, the plan's end and cancelling are the FAQ page's built-in ones, the others the page's own notes; lifetime's comes from Admin › Plans and shows only when a plan is sold for life. The free trial's question shows only while Admin › Plans gives one and plans are paid by card through Stripe, and PayPal is named only while plans can be paid with it. The WhatsApp number comes from Admin › Settings.",
  ),
  section("pricing", "pricingContact", "Closing band", "forum", [line("title", "Title"), text("text", "Text", 300)], "The WhatsApp number comes from Admin › Settings.", { fromContent: true }),

  // Features (src/site/features-sections.tsx).
  titleBand("features", "featuresTitle", "Features", "The phone beside the title is a real screen of an app."),
  section("features", "featuresNav", "Groups on this page", "view_list", [], "The links are the feature groups, from the site's feature list."),
  section("features", "featuresWorksWith", "Works with", "storefront", [line("eyebrow", "Label above the title", 60), line("title", "Title")], "The stores and platforms come from the site's list of brands."),
  ...FEATURE_GROUP_WIDGETS.map((g) => section("features", g.type, g.name, g.icon, GROUP_FIELDS, "The features, their details and the screens come from the site's feature list.")),
  section("features", "featuresCompare", "Comparison", "compare", [line("title", "Title"), text("text", "Text", 300), line("more", "Link under the section", 80)], "The comparison's rows come from the site's comparison list."),

  // How it works.
  titleBand("how-it-works", "howTitle", "How it works"),
  section(
    "how-it-works",
    "howSteps",
    "Steps",
    "format_list_numbered",
    [line("studioTitle", "Studio: title"), text("studioText", "Studio: text"), line("studioLink", "Studio: link", 60)],
    "The steps come from the site's list of steps.",
  ),
  section("how-it-works", "howDashboard", "Dashboard", "space_dashboard", [line("title", "Title"), text("text", "Text", 300), line("link", "Link under the section", 80)], "The dashboard's picture comes from the site."),
  section("how-it-works", "howNeed", "What you need", "check_circle", [line("title", "Title"), text("text", "Text", 300), line("link", "Link under the section", 80)], "The list comes from the site."),

  // Integrations.
  titleBand("integrations", "integrationsTitle", "Integrations"),
  ...INTEGRATION_GROUP_WIDGETS.map((g) => section("integrations", g.type, g.name, g.icon, GROUP_FIELDS, "The integrations and their guides come from the site's list.")),
  section(
    "integrations",
    "integrationsMore",
    "Not on the list",
    "help",
    [line("title", "Title"), text("text", "Text"), line("ownApi", "First link", 80), line("noWebsite", "Second link", 80), text("note", "Note about trademarks", 400)],
  ),

  // Contact.
  titleBand("contact", "contactTitle", "Contact"),
  section(
    "contact",
    "contactChannels",
    "WhatsApp and email",
    "chat",
    [line("whatsappTitle", "WhatsApp: title", 60), text("whatsappText", "WhatsApp: text", 300), line("emailTitle", "Email: title", 60), text("emailText", "Email: text", 300)],
    "The WhatsApp numbers and the email address come from Admin › Settings › Contact details. The links stay as they are.",
  ),
  section("contact", "contactCompany", "Where we are", "location_on", [line("place", "Where the team is", 120), line("worldwide", "Line under it", 200)], "The company's name comes from the site's company details."),

  // FAQ.
  titleBand("faq", "faqTitle", "FAQ"),
  section("faq", "faqList", "Questions and answers", "quiz", [line("more", "Link under the questions", 80)], "The questions and answers come from Admin › Website content › FAQ, as do the topics."),
];

/** Each page as it is in code, top to bottom; the closing band is the home page's contact band (the pricing page has its own). */
export const PAGE_SECTIONS: Record<MarketingPage, readonly string[]> = {
  pricing: ["pricingHero", "pricingPlans", "pricingAbout", "pricingDifferences", "pricingFaq", "pricingContact"],
  features: ["featuresTitle", "featuresNav", "featuresWorksWith", ...FEATURE_GROUP_WIDGETS.map((g) => g.type), "featuresCompare", "homeContact"],
  "how-it-works": ["howTitle", "howSteps", "howDashboard", "howNeed", "homeContact"],
  integrations: ["integrationsTitle", ...INTEGRATION_GROUP_WIDGETS.map((g) => g.type), "integrationsMore", "homeContact"],
  contact: ["contactTitle", "contactChannels", "contactCompany", "homeContact"],
  faq: ["faqTitle", "faqList", "homeContact"],
};

export function isMarketingPage(page: string): page is MarketingPage {
  return (MARKETING_PAGES as readonly string[]).includes(page);
}

/** A home page section, made usable on these pages too when it doesn't depend on the home page. */
export function withReuse(info: WidgetInfo): WidgetInfo {
  return HOME_REUSABLE.includes(info.type) ? { ...info, pages: [...(info.pages ?? []), ...MARKETING_PAGES] } : info;
}
