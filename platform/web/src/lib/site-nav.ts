import type { IconName } from "@/components/icon-names";
import type { Lang } from "@/i18n/config";
import type { Messages } from "@/i18n/messages/en";
import { localePath } from "@/i18n/paths";
import { STORY_IDS, storyPath, type StoryId } from "@/site/story/types";

/**
 * 32 The public website's main menu: Product, Studio and Resources open a
 * list, the others are links. Studio's list has Yallapp Studio, Studio Market
 * and its demo, then the apps made in it (their story pages). Every page says
 * which one it is (`SitePage`), so the header can mark the page and the
 * section it's in.
 */

export type SitePage =
  | "home"
  | "solutions"
  | "features"
  | "integrations"
  | "how"
  | "studio"
  | "pricing"
  | "demo"
  | "docs"
  | "faq"
  | "developers"
  // 299.5 The comparisons and the Community's page, in the Resources list; the regular apps beside Studio, in Studio's.
  | "compare"
  | "community"
  // 322 The blog and its articles, in the Resources list.
  | "blog"
  | "duo"
  | "contact"
  | "studio-demo"
  // 106.13 Studio Market's public page and its templates.
  | "templates"
  // 124 Black Friday's page: in the footer while the offer is on (site/occasions).
  | "black-friday"
  // 253 New Year's page: in the footer while the offer is on.
  | "new-year"
  | `story-${StoryId}`;

export interface SiteLink {
  id: SitePage;
  href: string;
  label: string;
  /** One line under the label in the menus. */
  description?: string;
  icon?: IconName;
  /** A short word beside the label on the top bar ("New"). */
  badge?: string;
  /** On the top bar only: the phone's menu lists it in its group. */
  desktopOnly?: boolean;
  /** On the top bar only from extra-large screens; the footer has it at every size. */
  wideOnly?: boolean;
  /** 191 On the top bar only from the widest screens (1536 px): a 1280 px laptop's bar is full; its list and the footer have it at every size. */
  widestOnly?: boolean;
  /** A small heading above this link in its list (Studio's "Apps made in Studio"). */
  heading?: string;
  /** 281 In the site editor's canvas: the header document's section this entry is. */
  seId?: string;
  seType?: string;
}

export interface SiteGroup {
  id: "product" | "studio" | "resources";
  label: string;
  items: SiteLink[];
  /** A short word beside the list's name on the top bar ("New"). */
  badge?: string;
  /** 281 In the site editor's canvas: the header document's section this list is. */
  seId?: string;
  seType?: string;
}

export type SiteNavEntry = ({ kind: "link" } & SiteLink) | ({ kind: "group" } & SiteGroup);

export const PRODUCT_LINKS: SiteLink[] = [
  // 103R Yallapp Studio, apart from the regular apps.
  { id: "studio", href: "/yallapp-studio", label: "Yallapp Studio", description: "Design your app freely", icon: "dashboard_customize" },
  { id: "solutions", href: "/solutions", label: "Solutions", description: "An app for each kind of business", icon: "grid_view" },
  { id: "features", href: "/features", label: "Features", description: "Pages, languages, payments and more", icon: "tune" },
  { id: "integrations", href: "/integrations", label: "Integrations", description: "Where your app's content comes from", icon: "link" },
  { id: "how", href: "/how-it-works", label: "How it works", description: "From sign-up to the app stores", icon: "task_alt" },
];

const STORY_ICONS: Record<StoryId, IconName> = { school: "school", rides: "local_taxi", delivery: "local_shipping", "multi-vendor": "storefront", academy: "workspace_premium", flowers: "local_florist", clothes: "checkroom", kids: "child_care", toys: "toys", decor: "chair", crochet: "spa", furniture: "living", electronics: "devices", mobiles: "smartphone", computers: "computer", beauty: "spa", "car-showroom": "directions_car", "fashion-boutiques": "checkroom" };
const STORY_LABELS: Record<StoryId, [string, string]> = {
  school: ["School app", "Students, parents, teachers and staff"],
  rides: ["Ride-hailing app", "Riders, drivers and the live map"],
  delivery: ["Delivery & shipping app", "Parcels, couriers and live tracking"],
  "multi-vendor": ["Multi-vendor app", "Restaurants, supermarkets and delivery"],
  academy: ["Academy app", "Courses, live classes and certificates"],
  flowers: ["Flower shop app", "Delivery slots, card messages and flash sales"],
  clothes: ["Clothes shop app", "Sizes and colours, a category menu and complete the look"],
  beauty: ["Cosmetics shop app", "Shades, a skin quiz, routines and ingredients"],
  // 209 Kids' clothes
  kids: ["Kids' clothes shop app", "Sizes by age, newborn gifts and ready sets"],
  // 209 Toys
  toys: ["Toy shop app", "Shop by age, safety and materials, birthday gifts with a card"],
  decor: ["Home decor shop app", "Shop the look, by room and by style, gifts with a card"],
  crochet: ["Crochet shop app", "Custom orders, days to make, yarn and workshops"],
  furniture: ["Furniture shop app", "Shop by room, sizes in cm, delivery and assembly on your day"],
  mobiles: ["Phone shop app", "Trade-in, certified used, specs and compare"],
  computers: ["Computers shop app", "Build your PC, filters by spec and compare"],
  electronics: ["Electronics shop app", "Specs, compare, warranty and trade-in"],
  // 266
  "car-showroom": ["Car showroom app", "Cars for sale, rentals paid in the app and test drives"],
  // 289
  "fashion-boutiques": ["Multi-boutique fashion app", "Many boutiques, one bag and a panel for each boutique"],
};

/** The Studio story pages, for the Studio menu and the footer. */
export const STORY_LINKS: SiteLink[] = STORY_IDS.map((id) => ({ id: `story-${id}` as const, href: storyPath(id), label: STORY_LABELS[id][0], description: STORY_LABELS[id][1], icon: STORY_ICONS[id] }));

/** Studio's list: its page, 106.13 Studio Market (whole app designs), its demo and 299.5 the regular apps beside it, then the apps made in it under their heading. */
export const STUDIO_LINKS: SiteLink[] = [
  PRODUCT_LINKS[0]!,
  { id: "templates", href: "/templates", label: "Studio Market", description: "Ready designs for your whole app", icon: "storefront" },
  { id: "studio-demo", href: "/demo/studio", label: "Studio demo", description: "Try Studio's apps on your phone", icon: "play_circle" },
  { id: "duo", href: "/compare/regular-vs-studio", label: "Regular or Studio?", description: "Which one suits you", icon: "compare" },
  ...STORY_LINKS.map((link, i) => (i === 0 ? { ...link, heading: "Apps made in Studio" } : link)),
];

export const RESOURCE_LINKS: SiteLink[] = [
  { id: "docs", href: "/docs", label: "Docs", description: "Step-by-step guides", icon: "menu_book" },
  { id: "faq", href: "/faq", label: "FAQ", description: "Questions, answered", icon: "help" },
  { id: "blog", href: "/blog", label: "Blog", description: "How to get an app for your business", icon: "edit_note" },
  { id: "compare", href: "/compare", label: "Compare", description: "Yallapp beside other app builders", icon: "compare_arrows" },
  { id: "community", href: "/yallapp-community", label: "Community", description: "Ask, answer and share ideas", icon: "forum" },
  { id: "developers", href: "/developers", label: "API reference", description: "For developers", icon: "code" },
];

export const SITE_NAV: SiteNavEntry[] = [
  { kind: "link", id: "home", href: "/", label: "Home" },
  // Yallapp Studio has its own list on the bar (so not in Product's), with "New" while it is new; the footer has it under Product.
  { kind: "group", id: "product", label: "Product", items: PRODUCT_LINKS.filter((link) => link.id !== "studio") },
  { kind: "group", id: "studio", label: "Studio", items: STUDIO_LINKS, badge: "New" },
  // 191 Studio Market on the bar itself too (and in Studio's list and the footer).
  { kind: "link", id: "templates", href: "/templates", label: "Studio Market", widestOnly: true },
  { kind: "link", id: "pricing", href: "/pricing", label: "Pricing" },
  { kind: "link", id: "demo", href: "/demo", label: "Demo" },
  { kind: "group", id: "resources", label: "Resources", items: RESOURCE_LINKS },
  { kind: "link", id: "contact", href: "/contact", label: "Contact", wideOnly: true },
];

/**
 * 299.5 A list with many links under a heading (Studio's 18 apps) opens as a
 * wide panel: the links before the heading on one side, the others in
 * columns. Where the heading's links start; null: a short list, one column.
 */
export function wideListAt(items: readonly SiteLink[]): number | null {
  const at = items.findIndex((item) => item.heading);
  return at > 0 && items.length - at > 6 ? at : null;
}

/** The menu entry to mark for a page: a link's own id, or the group the page is in. */
export function activeEntry(current: SitePage | undefined, nav: readonly SiteNavEntry[] = SITE_NAV): string | null {
  if (!current) return null;
  // A page with its own link on the bar marks that link, before the group it's also in.
  if (nav.some((entry) => entry.kind === "link" && entry.id === current)) return current;
  return nav.find((entry) => entry.kind === "group" && entry.items.some((item) => item.id === current))?.id ?? null;
}

/**
 * 55 The menu in a language: its labels from the catalog (nav), its links to that language's pages.
 * 323 `regular`: whether the regular editor is offered (lib/studio-only.ts); else without "Regular or Studio?".
 */
export function siteNavFor(lang: Lang, m: Messages["nav"], regular = true): SiteNavEntry[] {
  const label: Record<string, [string, string?]> = {
    home: [m.home],
    product: [m.product],
    studio: [m.studio, m.studioText],
    "studio-demo": [m.studioDemo, m.studioDemoText],
    templates: [m.market, m.marketText],
    "story-school": [m.storySchool, m.storySchoolText],
    "story-rides": [m.storyRides, m.storyRidesText],
    "story-delivery": [m.storyDelivery, m.storyDeliveryText],
    "story-multi-vendor": [m.storyMultiVendor, m.storyMultiVendorText],
    "story-academy": [m.storyAcademy, m.storyAcademyText],
    "story-flowers": [m.storyFlowers, m.storyFlowersText],
    "story-clothes": [m.storyClothes, m.storyClothesText],
    "story-beauty": [m.storyBeauty, m.storyBeautyText],
    // 209 Kids' clothes
    "story-kids": [m.storyKids, m.storyKidsText],
    // 209 Toys
    "story-toys": [m.storyToys, m.storyToysText],
    "story-decor": [m.storyDecor, m.storyDecorText],
    "story-crochet": [m.storyCrochet, m.storyCrochetText],
    "story-furniture": [m.storyFurniture, m.storyFurnitureText],
    "story-mobiles": [m.storyMobiles, m.storyMobilesText],
    "story-computers": [m.storyComputers, m.storyComputersText],
    "story-electronics": [m.storyElectronics, m.storyElectronicsText],
    "story-car-showroom": [m.storyCarShowroom, m.storyCarShowroomText],
    "story-fashion-boutiques": [m.storyFashionBoutiques, m.storyFashionBoutiquesText],
    pricing: [m.pricing],
    demo: [m.demo],
    resources: [m.resources],
    contact: [m.contact],
    solutions: [m.solutions, m.solutionsText],
    features: [m.features, m.featuresText],
    integrations: [m.integrations, m.integrationsText],
    how: [m.how, m.howText],
    docs: [m.docs, m.docsText],
    faq: [m.faq, m.faqText],
    blog: [m.blog, m.blogText],
    compare: [m.compare, m.compareText],
    duo: [m.duo, m.duoText],
    community: [m.community, m.communityText],
    developers: [m.developers, m.developersText],
  };
  const link = (item: SiteLink): SiteLink => ({
    ...item,
    href: localePath(lang, item.href),
    label: label[item.id]![0],
    description: item.description && label[item.id]![1],
    ...(item.heading ? { heading: m.studioApps } : {}),
  });
  return SITE_NAV.map((entry) =>
    entry.kind === "group"
      ? { ...entry, label: entry.id === "studio" ? m.studioShort : label[entry.id]![0], items: entry.items.filter((item) => regular || item.id !== "duo").map(link), ...(entry.badge ? { badge: m.newBadge } : {}) }
      : { kind: "link" as const, ...link(entry), ...(entry.badge ? { badge: m.newBadge } : {}) },
  );
}

/** The footer's Studio column in a language: the apps made in Studio. */
export function storyLinksFor(lang: Lang, m: Messages["nav"]): { id: string; href: string; label: string }[] {
  const label: Record<StoryId, string> = { school: m.storySchool, rides: m.storyRides, delivery: m.storyDelivery, "multi-vendor": m.storyMultiVendor, academy: m.storyAcademy, flowers: m.storyFlowers, clothes: m.storyClothes, kids: m.storyKids, toys: m.storyToys, decor: m.storyDecor, crochet: m.storyCrochet, furniture: m.storyFurniture, electronics: m.storyElectronics, mobiles: m.storyMobiles, computers: m.storyComputers, beauty: m.storyBeauty, "car-showroom": m.storyCarShowroom, "fashion-boutiques": m.storyFashionBoutiques };
  return STORY_IDS.map((id) => ({ id: `story-${id}`, href: localePath(lang, storyPath(id)), label: label[id] }));
}
