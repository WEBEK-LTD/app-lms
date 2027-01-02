import type { IconName } from "@/components/icon-names";
import type { App, AppType, AppVertical, ConnectorConfig } from "../data/types";
import type { Action, BlockType, ItemSource, LayoutBlock, LayoutTab, ScreenName } from "../pages/types";

/**
 * 20 The one registry of what Yallapp makes. An app has two things that used
 * to be one:
 *
 * - its engine (`apps.app_type`, `app_type` in the build config): the Flutter
 *   module the build includes, the API paths it reads and the content the
 *   dashboard manages for it;
 * - its vertical (`apps.vertical`, null for most apps): the kind of business,
 *   which changes wording, defaults, the demo and marketing, never routes.
 *
 * The app type picker shows kinds: an engine with a vertical, a name and a
 * description. Adding a kind is one entry in KINDS; adding an engine is one
 * entry in ENGINES (plus its Flutter module). Everything else reads them.
 */

/** 20 The verticals, as stored and sent (`Config.vertical`, build config `vertical`). */
export const APP_VERTICALS = ["restaurant", "clinic", "fitness", "charity", "services", "instructors", "taxi", "marketplace"] as const satisfies readonly AppVertical[];

/** Content the client manages in the dashboard, served by the hosted API (a connector kind). */
export type OwnContentKind = Extract<ConnectorConfig["kind"], "catalog" | "courses" | "bookings" | "listings" | "articles" | "events" | "campaigns" | "deliveries" | "restaurants" | "rides" | "school" | "travel" | "community" | "showroom" | "realty" | "home_services">;

/** The Website step's choices: where the app's content comes from. */
export type WebsiteChoice = "wordpress" | "custom_api" | "setup_requested" | "shopify" | "catalog" | "platform";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

export interface EngineInfo {
  id: AppType;
  /** What clients call it, unless a kind names it otherwise. */
  name: string;
  /** Material Symbols (Rounded), in the dashboard's switcher, overview and admin. */
  icon: IconName;
  /** The app API's home endpoint, which the API check asks for. */
  homePath: string;
  /** What `GET /config` must have for this engine (the API check): an object at `key`, or a string at `features.<key>`. */
  configCheck: { label: string; fix: string; key: string; in: "root" | "features"; type: "object" | "string" };
  /** The Website step's choices it offers (shown in the step's own order). */
  websites: readonly WebsiteChoice[];
  /** The Website step's placeholder for the website address. */
  sitePlaceholder: string;
  /** The "another platform" choice on the Website step (a platform connected with keys). */
  platformChoice: { title: string; text: string };
  /** App sign-in: why an app connected to one of its platforms signs in by phone. Null: the general sentence. */
  platformPhoneNote: string | null;
  /** Content managed in the dashboard ("I don't have a website"). */
  ownContent: {
    kind: OwnContentKind;
    /** The Website step's choice; the title defaults to "I don't have a website". */
    choice: { title?: string; text: string };
    /** Under the choice: what to do after the step (`**Page**` is bold). How people sign in follows. */
    next: string;
    /** Admin › Switches. */
    switchLabel: string;
    /** Admin › client: where the content comes from. */
    adminLabel: string;
    /** The dashboard's sidebar group for it. */
    nav: { label: string; items: NavItem[] };
  };
  /** The page editor. */
  pages: {
    /** The list its pages show (blog posts are added for WordPress and own APIs). */
    source: ItemSource;
    /** Where the hosted API reads its items and categories from a connector (`Connector.get` path), and the item's title field. Null: served from Yallapp's own data. */
    read: { items: string; categories: string; title: "title" | "name" } | null;
    /** Block types only this engine has. */
    blocks: BlockType[];
    /**
     * 31 The built-in screens its Flutter module opens (`screenLocation` in
     * mobile/lib/modules/<module>/<module>_routes.dart maps them to a route),
     * in the order the page editor lists them. tests/unit/kinds.test.ts reads
     * the Dart files to keep them the same.
     */
    screens: ScreenName[];
    /** 31 Other screen names the module opens as one of `screens` (older layouts use them); never offered. */
    aliases: Partial<Record<ScreenName, ScreenName>>;
    /** 31 The editor's names for screens that mean something else in this engine ("All products"). */
    screenLabels?: Partial<Record<ScreenName, string>>;
    /** The first layout: tabs between Home and Account, blocks after the welcome text. */
    tabs: LayoutTab[];
    home: LayoutBlock[];
  };
  /** The store categories suggested in Publishing. */
  categories: { play: string; appStore: string };
  /** 31 The dashboard's words where a sentence names this engine's content or what it sells. */
  words: {
    /** Its content, in a sentence: "courses", "products". */
    items: string;
    /** Publishing: the hint under the store description. */
    storeDescription: string;
    /** Publishing: the example for the content rating questions. */
    ratingExample: string;
    /** What Apple's rules mean for this app, or null when it sells nothing. */
    iphone: string | null;
    /** The plan feature "Card payments in the app", for this engine; null where it doesn't apply. */
    cardPayments: string | null;
  };
  /** The demo app on /demo (Studio-only engines' on /demo/studio): /demo/download/<slug>; null while the engine has none. */
  demo: { slug: string } | null;
}

export interface KindInfo {
  /** The picker's value. */
  id: string;
  engine: AppType;
  vertical: AppVertical | null;
  name: string;
  /** The picker's line under the name. */
  description: string;
  /** The picker's last line: what it works with. */
  requires: string;
  icon: IconName;
  /** The picker's icon tile (Tailwind classes). */
  tile: string;
  /** 310 Still being built: never named on the public pages, in the bot or in the prices, whatever its switch says. */
  building?: true;
  /** The marketing site: /solutions/<slug>, and the icon on its cards and on /demo. */
  marketing: { slug: string; icon: IconName };
  /** Store categories, when they differ from the engine's. */
  categories?: { play: string; appStore: string };
  /** 21 Its own demo app on /demo (/demo/download/<slug>); the engine's default kind uses the engine's demo. */
  demo?: {
    slug: string;
    /** 115.15 What public pages call it when its own name mustn't appear there ("Multi-vendor", not "Marketplace"): `publicKindName`. */
    name?: string;
  };
  /** 21 The dashboard's words for its content and its app users, when they differ from the engine's. */
  wording?: {
    nav: { label: string; items: NavItem[] };
    /** The sidebar group of the app users pages ("Patients"). */
    users: string;
    /** The Website step's text of the "I don't have a website" choice and what to do after it (`**Page**` is bold). */
    ownContent: { text: string; next: string };
    /** The first layout's tab names by tab ID, where they differ from the engine's. */
    tabs?: Record<string, string>;
    /** 38 And their icons ("Menu" with a menu, not a shop front). */
    tabIcons?: Record<string, string>;
    /** 38 The first home page's search box texts by block ID ("Search the menu"). */
    searchPlaceholders?: Record<string, string>;
  };
  /** 27 The first layout's tabs between Home and Account, when the kind has its own (a gym's Classes and Membership). */
  tabs?: LayoutTab[];
  /** 27 What to tell the store reviewers about this kind (Publishing › For the store reviewers). */
  reviewNote?: string;
  /** 105.3 Screens its app opens besides its engine's (an academy's teachers). */
  screens?: ScreenName[];
}

const tab = (id: string, label: string, icon: string, screen: string): LayoutTab => ({ id, label, icon, target: { type: "screen", screen } as LayoutTab["target"] });

/** 115 A marketplace's tabs between Home and Account: the search across its places, dishes and products, the customer's orders and the club. */
export const MARKETPLACE_TABS: readonly LayoutTab[] = [tab("search", "Search", "search", "search"), tab("orders", "Orders", "receipt_long", "food_orders"), tab("club", "Club", "workspace_premium", "club")];

const newest = (limit: number, featured = false) => ({ category_id: null, featured, sort: "newest" as const, limit, ids: [] });

const NO_WEBSITE = "I don't have a website";

/** Every engine, in the order they're listed. */
export const ENGINES: Record<AppType, EngineInfo> = {
  lms: {
    id: "lms",
    name: "Academy",
    icon: "school",
    homePath: "/home",
    configCheck: { label: "Config names the LMS", fix: "Set `features.lms`.", key: "lms", in: "features", type: "string" },
    websites: ["wordpress", "platform", "catalog", "custom_api", "setup_requested"],
    sitePlaceholder: "https://your-academy.com",
    platformChoice: { title: "My Teachable or Thinkific school", text: "Your courses and lessons come from your online school. Students sign in to the app with a code we send." },
    platformPhoneNote: null,
    ownContent: {
      kind: "courses",
      choice: { text: "Add your courses and lessons here in the dashboard. Students enroll in the app; paid courses are bought on Android." },
      next: "After this step, add your courses, their sections and lessons on the **Courses** page. Your students sign in to the app with",
      switchLabel: "No website: courses in the dashboard",
      adminLabel: "No website: courses in the dashboard",
      nav: {
        label: "Your school",
        items: [
          { href: "/dashboard/courses", label: "Courses", icon: "school" },
          // 113.1 Several courses at one price.
          { href: "/dashboard/courses/bundles", label: "Bundles", icon: "inventory_2" },
          // 63 Students' questions and reviews.
          { href: "/dashboard/courses/questions", label: "Questions", icon: "help" },
          { href: "/dashboard/courses/reviews", label: "Reviews", icon: "star" },
          { href: "/dashboard/orders", label: "Orders", icon: "receipt_long" },
        ],
      },
    },
    pages: {
      source: "courses",
      read: { items: "courses", categories: "categories", title: "title" },
      blocks: ["continue_learning"],
      screens: ["courses", "my_courses", "search", "favorites", "orders", "account", "settings", "notifications"],
      aliases: {},
      screenLabels: { favorites: "Wishlist" },
      tabs: [tab("courses", "Courses", "school", "courses"), tab("learning", "My courses", "menu_book", "my_courses")],
      home: [
        { id: "search", type: "search", visibility: "everyone", title: null, source: "courses", placeholder: "Search courses" },
        { id: "continue", type: "continue_learning", visibility: "signed_in", title: "Continue learning" },
        {
          id: "new-courses",
          type: "items",
          visibility: "everyone",
          title: "New courses",
          source: "courses",
          layout: "carousel",
          see_all: { type: "screen", screen: "courses" },
          query: newest(10),
        },
        { id: "categories", type: "categories", visibility: "everyone", title: "Categories", source: "courses", style: "chips" },
      ],
    },
    categories: { play: "Education", appStore: "Education" },
    words: {
      items: "courses",
      storeDescription: "Describe your courses and what students can do in the app.",
      ratingExample: "For example: online courses for adults. No violence, gambling or dating. Students can't message each other. No ads.",
      iphone: "Apple's rule: the iPhone app never shows buy buttons for paid courses; free enrolment works on both phones. Your Android app opens your checkout as usual.",
      cardPayments: "Sell courses by card in the app, through our payment page.",
    },
    demo: { slug: "academy" },
  },
  store: {
    id: "store",
    name: "Store",
    icon: "shopping_bag",
    homePath: "/store/home",
    configCheck: { label: "Config has the store settings", fix: "Add `store` to /config.", key: "store", in: "root", type: "object" },
    websites: ["wordpress", "shopify", "platform", "catalog", "custom_api", "setup_requested"],
    sitePlaceholder: "https://your-shop.com",
    platformChoice: {
      title: "Another store platform",
      text: "Your products and checkout come from ikas, Ticimax, IdeaSoft, Wix, Salla or Zid. Customers sign in to the app with a code we send.",
    },
    platformPhoneNote: "Your connected shop finds each customer's orders by their phone number, so this app signs in by phone.",
    ownContent: {
      kind: "catalog",
      choice: { text: "Add your products here in the dashboard. Customers pay by card in the app, and you see their orders here." },
      next: "After this step, add your products and your payment keys (iyzico, Kashier, Fawaterk, Stripe or PayPal) on the **Products** page. Your customers sign in to the app with",
      switchLabel: "No website: products in the dashboard",
      adminLabel: "No website: products in the dashboard",
      nav: {
        label: "Your shop",
        items: [
          { href: "/dashboard/catalog", label: "Products", icon: "inventory_2" },
          { href: "/dashboard/orders", label: "Orders", icon: "receipt_long" },
        ],
      },
    },
    pages: {
      source: "products",
      read: { items: "store/products", categories: "store/categories", title: "name" },
      blocks: [],
      // 212 Its favourites are the wishlist.
      screens: ["courses", "search", "cart", "orders", "account", "settings", "notifications", "favorites"],
      aliases: {},
      screenLabels: { courses: "All products" },
      tabs: [tab("shop", "Shop", "storefront", "search"), tab("cart", "Cart", "shopping_cart", "cart")],
      home: [
        { id: "search", type: "search", visibility: "everyone", title: null, source: "products", placeholder: "Search products" },
        { id: "categories", type: "categories", visibility: "everyone", title: "Categories", source: "products", style: "chips" },
        {
          id: "featured",
          type: "items",
          visibility: "everyone",
          title: "Featured",
          source: "products",
          layout: "grid",
          see_all: null,
          query: newest(6, true),
        },
        {
          id: "new-products",
          type: "items",
          visibility: "everyone",
          title: "New arrivals",
          source: "products",
          layout: "carousel",
          see_all: { type: "screen", screen: "search" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Shopping", appStore: "Shopping" },
    words: {
      items: "products",
      storeDescription: "Describe your shop, what you sell and how ordering in the app works.",
      ratingExample: "For example: a flower shop. No violence, gambling or dating. Customers can't message each other. No ads.",
      iphone: "Apple's rule: physical products are bought on both phones; the iPhone app never sells digital products (downloads and virtual products).",
      cardPayments: "Sell products by card in the app, through our payment page.",
    },
    demo: { slug: "store" },
  },
  booking: {
    id: "booking",
    name: "Bookings",
    icon: "calendar_month",
    homePath: "/bookings/home",
    configCheck: { label: "Config has the bookings settings", fix: "Add `bookings` to /config.", key: "bookings", in: "root", type: "object" },
    websites: ["wordpress", "platform", "catalog", "custom_api", "setup_requested"],
    sitePlaceholder: "https://your-business.com",
    platformChoice: {
      title: "My SimplyBook.me account",
      text: "Your services, team and free times come from SimplyBook.me. Customers sign in to the app with a code we send.",
    },
    platformPhoneNote: "Your booking platform finds each customer's bookings by their phone number, so this app signs in by phone.",
    ownContent: {
      kind: "bookings",
      choice: { text: "Add your services, team and opening hours here in the dashboard. Customers book in the app, and you see their appointments here." },
      next: "After this step, add your services, your team and their hours on the **Services & team** page. Your customers sign in to the app with",
      switchLabel: "No website: bookings in the dashboard",
      adminLabel: "No website: services and hours in the dashboard",
      nav: {
        label: "Your bookings",
        items: [
          { href: "/dashboard/services", label: "Services & team", icon: "groups" },
          { href: "/dashboard/appointments", label: "Appointments", icon: "event_available" },
        ],
      },
    },
    pages: {
      source: "services",
      read: { items: "bookings/services", categories: "bookings/categories", title: "name" },
      blocks: [],
      screens: ["services", "appointments", "classes", "memberships", "orders", "account", "settings", "notifications"],
      aliases: { courses: "services", search: "services" },
      tabs: [tab("book", "Book", "calendar_month", "services"), tab("appointments", "Appointments", "event", "appointments")],
      home: [
        {
          id: "services",
          type: "items",
          visibility: "everyone",
          title: "Our services",
          source: "services",
          layout: "list",
          see_all: { type: "screen", screen: "services" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Lifestyle", appStore: "Lifestyle" },
    words: {
      items: "services",
      storeDescription: "Describe your business, your services and what customers can book in the app.",
      ratingExample: "For example: bookings for a hair salon. No violence, gambling or dating. Customers can't message each other. No ads.",
      iphone: "Appointments are booked on both phones. Memberships for classes used in person are paid on our web payment page, on iPhone too.",
      cardPayments: "Sell memberships by card in the app, through our payment page.",
    },
    demo: { slug: "bookings" },
  },
  real_estate: {
    id: "real_estate",
    name: "Real estate",
    icon: "apartment",
    homePath: "/listings",
    configCheck: { label: "Config has the office settings", fix: "Add `listings` to /config.", key: "listings", in: "root", type: "object" },
    // Hosted only: listings are managed in the dashboard.
    websites: ["catalog"],
    sitePlaceholder: "https://your-agency.com",
    platformChoice: { title: "Another platform", text: "Your listings come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "listings",
      choice: {
        title: "Listings managed in Yallapp",
        text: "Add your properties here in the dashboard. People search them in the app, save favorites and message your office.",
      },
      next: "After this step, set up your office and add your properties on the **Listings** page, and answer people's messages on the **Inquiries** page. People sign in to the app with",
      switchLabel: "No website: listings in the dashboard",
      adminLabel: "Real estate: listings in the dashboard",
      nav: {
        label: "Your properties",
        items: [
          { href: "/dashboard/listings", label: "Listings", icon: "home_work" },
          { href: "/dashboard/inquiries", label: "Inquiries", icon: "forum" },
        ],
      },
    },
    pages: {
      source: "listings",
      read: null,
      blocks: [],
      screens: ["courses", "search", "favorites", "messages", "account", "settings", "notifications"],
      aliases: {},
      screenLabels: { courses: "All listings" },
      tabs: [tab("search", "Search", "search", "search"), tab("favorites", "Favorites", "favorite", "favorites"), tab("messages", "Messages", "chat", "messages")],
      home: [
        { id: "search", type: "search", visibility: "everyone", title: null, source: "listings", placeholder: "Search properties" },
        {
          id: "new-listings",
          type: "items",
          visibility: "everyone",
          title: "New listings",
          source: "listings",
          layout: "list",
          see_all: { type: "screen", screen: "search" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "House & Home", appStore: "Lifestyle" },
    words: {
      items: "listings",
      storeDescription: "Describe your agency, the properties you list and how people reach you from the app.",
      ratingExample: "For example: property listings. No violence, gambling or dating. People can message the office only. No ads.",
      iphone: null,
      cardPayments: null,
    },
    demo: { slug: "real-estate" },
  },
  // 23 News sites, blogs and magazines: read-only articles, no paid content.
  news: {
    id: "news",
    name: "News & blog",
    icon: "newspaper",
    homePath: "/news/home",
    configCheck: { label: "Config has the news settings", fix: "Add `news` to /config.", key: "news", in: "root", type: "object" },
    websites: ["wordpress", "platform", "catalog", "custom_api", "setup_requested"],
    sitePlaceholder: "https://your-news-site.com",
    platformChoice: {
      title: "My site's RSS feed",
      text: "Your articles come from your website's RSS or Atom feed, whatever runs your site. Readers can sign in to the app with a code we send.",
    },
    // Readers' accounts are the app's own: email works with a feed.
    platformPhoneNote: null,
    ownContent: {
      kind: "articles",
      choice: { text: "Write your articles here in the dashboard, with pictures and categories, and send the important ones as breaking news." },
      next: "After this step, write your first articles on the **Articles** page. Readers sign in to the app with",
      switchLabel: "No website: articles in the dashboard",
      adminLabel: "No website: articles in the dashboard",
      nav: {
        label: "Your news",
        items: [{ href: "/dashboard/articles", label: "Articles", icon: "newspaper" }],
      },
    },
    pages: {
      source: "articles",
      read: { items: "news/articles", categories: "news/categories", title: "title" },
      blocks: [],
      screens: ["articles", "search", "bookmarks", "account", "settings", "notifications"],
      aliases: { courses: "articles", favorites: "bookmarks" },
      tabs: [tab("articles", "Latest", "newspaper", "articles"), tab("saved", "Saved", "bookmark", "bookmarks")],
      home: [
        { id: "search", type: "search", visibility: "everyone", title: null, source: "articles", placeholder: "Search articles" },
        {
          id: "top-stories",
          type: "items",
          visibility: "everyone",
          title: "Top stories",
          source: "articles",
          layout: "carousel",
          see_all: null,
          query: newest(5, true),
        },
        { id: "categories", type: "categories", visibility: "everyone", title: "Sections", source: "articles", style: "chips" },
        {
          id: "latest",
          type: "items",
          visibility: "everyone",
          title: "Latest",
          source: "articles",
          layout: "list",
          see_all: { type: "screen", screen: "articles" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "News & Magazines", appStore: "News" },
    words: {
      items: "articles",
      storeDescription: "Describe what you publish and what readers can do in the app.",
      ratingExample: "For example: local news and opinion. No violence, gambling or dating. No comments or chat. No ads.",
      iphone: null,
      cardPayments: null,
    },
    demo: { slug: "news" },
  },
  // 28 Events & tickets: event listings, free sign-ups and paid tickets with QR codes checked at the door.
  events: {
    id: "events",
    name: "Events & tickets",
    icon: "confirmation_number",
    homePath: "/events",
    configCheck: { label: "Config has the events settings", fix: "Add `events` to /config.", key: "events", in: "root", type: "object" },
    // Hosted only for now: events are managed in the dashboard (a WordPress events plugin is a later step).
    websites: ["catalog"],
    sitePlaceholder: "https://your-venue.com",
    platformChoice: { title: "Another platform", text: "Your events come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "events",
      choice: {
        title: "Events managed in Yallapp",
        text: "Add your events and their tickets here in the dashboard. People get free tickets or buy paid ones in the app, and you check their QR codes at the door.",
      },
      next: "After this step, add your events and their tickets on the **Events** page, and check tickets at the door on the **Check-in** page. People sign in to the app with",
      switchLabel: "No website: events in the dashboard",
      adminLabel: "Events & tickets: events in the dashboard",
      nav: {
        label: "Your events",
        items: [
          { href: "/dashboard/events", label: "Events", icon: "event" },
          { href: "/dashboard/check-in", label: "Check-in", icon: "qr_code_scanner" },
        ],
      },
    },
    pages: {
      source: "events",
      read: null,
      blocks: [],
      screens: ["events", "search", "tickets", "account", "settings", "notifications"],
      aliases: { courses: "events", orders: "tickets" },
      tabs: [tab("events", "Events", "event", "events"), tab("tickets", "My tickets", "confirmation_number", "tickets")],
      home: [
        { id: "search", type: "search", visibility: "everyone", title: null, source: "events", placeholder: "Search events" },
        {
          id: "upcoming",
          type: "items",
          visibility: "everyone",
          title: "Coming up",
          source: "events",
          layout: "carousel",
          see_all: { type: "screen", screen: "events" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Events", appStore: "Entertainment" },
    words: {
      items: "events",
      storeDescription: "Describe your events and what people can do in the app, like getting tickets.",
      ratingExample: "For example: concerts and workshops for all ages. No violence, gambling or dating. No chat. No ads.",
      iphone: "Apple's rule: tickets to events at a venue are sold on both phones; the iPhone app never sells paid tickets to online-only events.",
      cardPayments: "Sell tickets by card in the app, through our payment page.",
    },
    demo: { slug: "events" },
  },
  // 29 Charities: campaigns with progress; donations are paid on a web page into the charity's own iyzico, Kashier, Fawaterk, Stripe or PayPal account (in the browser on iPhone).
  donations: {
    id: "donations",
    name: "Charity & donations",
    icon: "volunteer_activism",
    homePath: "/donations/campaigns",
    configCheck: { label: "Config has the donation settings", fix: "Add `donations` to /config.", key: "donations", in: "root", type: "object" },
    // Hosted only: campaigns are managed in the dashboard (a GiveWP adapter is a follow-up).
    websites: ["catalog"],
    sitePlaceholder: "https://your-charity.org",
    platformChoice: { title: "Another platform", text: "Your campaigns come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "campaigns",
      choice: {
        title: "Campaigns managed in Yallapp",
        text: "Add your campaigns here in the dashboard. Supporters follow them in the app and give on your secure donation page, paid into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, add your payment keys (iyzico, Kashier, Fawaterk, Stripe or PayPal) and your first campaign on the **Campaigns** page; every gift shows on the **Donations** page. Supporters sign in to the app with",
      switchLabel: "No website: campaigns in the dashboard",
      adminLabel: "Charity: campaigns in the dashboard",
      nav: {
        label: "Your charity",
        items: [
          { href: "/dashboard/campaigns", label: "Campaigns", icon: "campaign" },
          { href: "/dashboard/donations", label: "Donations", icon: "payments" },
        ],
      },
    },
    pages: {
      source: "campaigns",
      read: null,
      blocks: [],
      screens: ["campaigns", "my_donations", "account", "settings", "notifications"],
      aliases: { courses: "campaigns", orders: "my_donations" },
      tabs: [tab("campaigns", "Campaigns", "volunteer_activism", "campaigns"), tab("donations", "My donations", "receipt_long", "my_donations")],
      home: [
        {
          id: "featured-campaigns",
          type: "items",
          visibility: "everyone",
          title: "Featured",
          source: "campaigns",
          layout: "carousel",
          see_all: null,
          query: newest(5, true),
        },
        {
          id: "campaigns",
          type: "items",
          visibility: "everyone",
          title: "Our campaigns",
          source: "campaigns",
          layout: "list",
          see_all: { type: "screen", screen: "campaigns" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Social", appStore: "Lifestyle" },
    words: {
      items: "campaigns",
      storeDescription: "Describe your charity, your campaigns and how people can give in the app.",
      ratingExample: "For example: a food bank's campaigns. No violence, gambling or dating. No chat. No ads.",
      iphone: "Apple's rule: on iPhone, donations open your donation page in the browser; on Android they're made in the app.",
      cardPayments: "Take donations by card, through your donation page.",
    },
    demo: { slug: "charity" },
  },
  // 104 Delivery and courier companies: shipments, couriers and prices set in the dashboard, on the hosted API only.
  delivery: {
    id: "delivery",
    name: "Delivery & couriers",
    icon: "local_shipping",
    homePath: "/delivery/services",
    configCheck: { label: "Config has the delivery settings", fix: "Add `delivery` to /config.", key: "delivery", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-delivery.com",
    platformChoice: { title: "Another platform", text: "Your shipments come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "deliveries",
      choice: {
        title: "Shipments managed in Yallapp",
        text: "Set your prices, services and couriers here in the dashboard. Customers send parcels in the app and pay cash to the courier or by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, set your prices and how customers pay on the **Delivery settings** page, then add your couriers on the **Couriers** page; every shipment shows on the **Shipments** page. Customers and couriers sign in to the app with",
      switchLabel: "No website: shipments in the dashboard",
      adminLabel: "Delivery: shipments in the dashboard",
      nav: {
        label: "Your deliveries",
        items: [
          // 112.2 The couriers and jobs on the map.
          { href: "/dashboard/delivery/live", label: "Live map", icon: "map" },
          { href: "/dashboard/shipments", label: "Shipments", icon: "package_2" },
          { href: "/dashboard/couriers", label: "Couriers", icon: "two_wheeler" },
          // Shipments paid by card are orders: their receipts and refunds.
          { href: "/dashboard/orders", label: "Orders", icon: "receipt_long" },
          { href: "/dashboard/delivery", label: "Delivery settings", icon: "local_shipping" },
        ],
      },
    },
    pages: {
      source: "delivery_services",
      read: null,
      blocks: [],
      screens: ["send_parcel", "shipments", "courier", "account", "settings", "notifications"],
      aliases: { orders: "shipments" },
      tabs: [tab("send", "Send", "local_shipping", "send_parcel"), tab("shipments", "My shipments", "package_2", "shipments")],
      home: [
        {
          id: "services",
          type: "items",
          visibility: "everyone",
          title: "Our services",
          source: "delivery_services",
          layout: "list",
          see_all: { type: "screen", screen: "send_parcel" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Maps & Navigation", appStore: "Navigation" },
    words: {
      items: "deliveries",
      storeDescription: "Describe your delivery service, where you deliver and how customers send a parcel and follow it in the app.",
      ratingExample: "For example: a city courier's deliveries. No violence, gambling or dating. No chat. No ads.",
      iphone: null,
      cardPayments: "Take delivery payments by card, through your payment page.",
    },
    // A Studio demo, on /demo/studio only.
    demo: { slug: "delivery" },
  },
  // 105.1 Food delivery from many restaurants: restaurants, menus and couriers set in the dashboard, on the hosted API only.
  food: {
    id: "food",
    name: "Food delivery",
    icon: "restaurant",
    homePath: "/food/restaurants",
    configCheck: { label: "Config has the food settings", fix: "Add `food` to /config.", key: "food", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-food-app.com",
    platformChoice: { title: "Another platform", text: "Your restaurants come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "restaurants",
      choice: {
        title: "Restaurants managed in Yallapp",
        text: "Add your restaurants and their menus here in the dashboard. Customers order in the app and pay cash to the courier or by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, add your restaurants and their menus on the **Restaurants** page, set delivery prices and how customers pay on the **Delivery settings** page, then add your couriers on the **Couriers** page; every order shows on the **Food orders** page. Customers, restaurant staff and couriers sign in to the app with",
      switchLabel: "No website: restaurants in the dashboard",
      adminLabel: "No website: restaurants in the dashboard",
      nav: {
        label: "Your food delivery",
        items: [
          // 112.2 The couriers and their jobs on the map.
          { href: "/dashboard/delivery/live", label: "Live map", icon: "map" },
          { href: "/dashboard/food-orders", label: "Food orders", icon: "receipt_long" },
          { href: "/dashboard/restaurants", label: "Restaurants", icon: "storefront" },
          { href: "/dashboard/shipments", label: "Courier jobs", icon: "package_2" },
          { href: "/dashboard/couriers", label: "Couriers", icon: "two_wheeler" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/delivery", label: "Delivery settings", icon: "local_shipping" },
          // 115.13 Where a food delivery project grows into a marketplace.
          { href: "/dashboard/market/settings", label: "Marketplace settings", icon: "tune" },
        ],
      },
    },
    pages: {
      source: "restaurants",
      read: null,
      blocks: [],
      screens: ["restaurants", "food_orders", "restaurant", "courier", "account", "settings", "notifications"],
      aliases: { orders: "food_orders" },
      tabs: [tab("restaurants", "Restaurants", "restaurant_menu", "restaurants"), tab("orders", "My orders", "receipt_long", "food_orders")],
      home: [
        {
          id: "restaurants",
          type: "items",
          visibility: "everyone",
          title: "Restaurants",
          source: "restaurants",
          layout: "list",
          see_all: { type: "screen", screen: "restaurants" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Food & Drink", appStore: "Food & Drink" },
    words: {
      items: "restaurants",
      storeDescription: "Describe your food delivery service: the restaurants, where you deliver and how customers order and follow their food in the app.",
      ratingExample: "For example: a city's restaurants delivering food. No violence, gambling or dating. No chat. No ads.",
      iphone: null,
      cardPayments: "Take food orders by card, through your payment page.",
    },
    // A Studio demo, on /demo/studio only.
    demo: { slug: "food-delivery" },
  },
  // 105.2 Ride hailing: vehicle types, fares and drivers set in the dashboard, on the hosted API only.
  rides: {
    id: "rides",
    name: "Ride hailing",
    icon: "directions_car",
    homePath: "/rides/estimate",
    configCheck: { label: "Config has the ride settings", fix: "Add `rides` to /config.", key: "rides", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-ride-app.com",
    platformChoice: { title: "Another platform", text: "Your rides come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "rides",
      choice: {
        title: "Rides managed in Yallapp",
        text: "Set your vehicle types and their fares and add your drivers here in the dashboard. Riders ask for a ride in the app and pay the driver in cash or by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, add your vehicle types and their fares on the **Vehicle types** page, set how rides are matched, cancelled and paid on the **Ride settings** page, then add your drivers on the **Drivers** page; every ride shows on the **Rides** page. Riders and drivers sign in to the app with",
      switchLabel: "No website: rides in the dashboard",
      adminLabel: "No website: rides in the dashboard",
      nav: {
        label: "Your rides",
        items: [
          // 112.1 Rides on the map, like a taxi company's.
          { href: "/dashboard/taxi/live", label: "Live map", icon: "map" },
          { href: "/dashboard/rides", label: "Rides", icon: "directions_car" },
          { href: "/dashboard/drivers", label: "Drivers", icon: "person" },
          { href: "/dashboard/vehicle-types", label: "Vehicle types", icon: "category" },
          { href: "/dashboard/rides/statement", label: "Statements", icon: "receipt_long" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/ride-settings", label: "Ride settings", icon: "tune" },
          { href: "/dashboard/taxi/settings", label: "Maps & live", icon: "layers" },
        ],
      },
    },
    pages: {
      source: "vehicle_types",
      read: null,
      blocks: [],
      screens: ["ride", "my_rides", "driver", "account", "settings", "notifications"],
      aliases: { orders: "my_rides" },
      tabs: [tab("ride", "Ride", "directions_car", "ride"), tab("rides", "My rides", "receipt_long", "my_rides")],
      home: [
        {
          id: "vehicle_types",
          type: "items",
          visibility: "everyone",
          title: "Ride with us",
          source: "vehicle_types",
          layout: "list",
          see_all: { type: "screen", screen: "ride" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Maps & Navigation", appStore: "Travel" },
    words: {
      items: "rides",
      storeDescription: "Describe your ride service: where you operate, your vehicle types and how riders ask for a ride and follow their driver in the app.",
      ratingExample: "For example: a city's ride service with its own drivers. No violence, gambling or dating. No chat. No ads.",
      iphone: null,
      cardPayments: "Take ride fares by card, through your payment page.",
    },
    // A Studio demo, on /demo/studio only.
    demo: { slug: "rides" },
  },
  // 105.4 Schools: classes, students, parents and teachers set in the dashboard, on the hosted API only.
  school: {
    id: "school",
    name: "School",
    icon: "school",
    homePath: "/school/me",
    configCheck: { label: "Config has the school settings", fix: "Add `school` to /config.", key: "school", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-school.com",
    platformChoice: { title: "Another platform", text: "Your school's data comes from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "school",
      choice: {
        title: "The school managed in Yallapp",
        text: "Add your classes, subjects, students, parents and teachers here in the dashboard. Teachers take attendance and give homework in the app; families follow their children and pay fees by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, add your classes and subjects on the **Classes** page, your students, parents and teachers on the **People** page, then the week's lessons on the **Timetable** page. Students, parents and teachers sign in to the app with",
      switchLabel: "No website: the school in the dashboard",
      adminLabel: "No website: the school in the dashboard",
      nav: {
        label: "Your school",
        items: [
          { href: "/dashboard/school/classes", label: "Classes", icon: "menu_book" },
          { href: "/dashboard/school/people", label: "People", icon: "groups" },
          { href: "/dashboard/school/timetable", label: "Timetable", icon: "calendar_month" },
          // 113.8
          { href: "/dashboard/school/calendar", label: "Calendar", icon: "event" },
          { href: "/dashboard/school/exams", label: "Exams", icon: "quiz" },
          { href: "/dashboard/school/attendance", label: "Attendance", icon: "task_alt" },
          // 113.2 Checking in and out at the gate; 113.3 teachers and staff.
          { href: "/dashboard/school/checkin", label: "Check-in", icon: "qr_code_2" },
          { href: "/dashboard/school/staff", label: "Staff", icon: "support_agent" },
          // 113.12 Salaries, recorded by hand.
          { href: "/dashboard/school/salaries", label: "Salaries", icon: "receipt_long" },
          { href: "/dashboard/school/homework", label: "Homework", icon: "assignment" },
          { href: "/dashboard/school/grades", label: "Grades", icon: "workspace_premium" },
          // 112.5
          { href: "/dashboard/school/reports", label: "Report cards", icon: "description" },
          // 113.5
          { href: "/dashboard/school/syllabus", label: "Syllabus", icon: "list_alt" },
          { href: "/dashboard/school/progress", label: "Progress", icon: "monitoring" },
          { href: "/dashboard/school/teacher-reports", label: "Teachers' reports", icon: "mail" },
          { href: "/dashboard/school/report-templates", label: "Report templates", icon: "content_paste" },
          // 113.8
          { href: "/dashboard/school/behaviour", label: "Behaviour", icon: "emoji_events" },
          { href: "/dashboard/school/fees", label: "Fees", icon: "payments" },
          // 113.4 The parent's area.
          { href: "/dashboard/school/slips", label: "Permission slips", icon: "draw" },
          { href: "/dashboard/school/excuses", label: "Absence excuses", icon: "event_busy" },
          // 113.10 and 113.11
          { href: "/dashboard/school/bus", label: "Buses & routes", icon: "directions_bus" },
          { href: "/dashboard/school/library", label: "Library", icon: "bookmark" },
          { href: "/dashboard/school/news", label: "News", icon: "campaign" },
          { href: "/dashboard/school/settings", label: "School settings", icon: "tune" },
          // 113.9 A school in university mode.
          { href: "/dashboard/school/university", label: "University", icon: "apartment" },
        ],
      },
    },
    pages: {
      source: "school_news",
      read: null,
      blocks: [],
      screens: ["school", "classroom", "account", "settings", "notifications"],
      aliases: {},
      tabs: [tab("school", "School", "school", "school")],
      home: [
        {
          id: "school_news",
          type: "items",
          visibility: "everyone",
          title: "School news",
          source: "school_news",
          layout: "list",
          see_all: { type: "screen", screen: "school" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "Education", appStore: "Education" },
    words: {
      items: "school",
      storeDescription: "Describe your school and what its app gives students, parents and teachers: the timetable, homework, grades, attendance, news and fees.",
      ratingExample: "For example: a school's app for its students, their parents and its teachers. No violence, gambling or dating. No ads.",
      iphone: null,
      cardPayments: "Take school fees by card, through your payment page.",
    },
    // 110.5 On /demo/studio.
    demo: { slug: "school" },
  },
  // 126 Travel: hotels, flights or both, set in the dashboard, on the hosted API only.
  travel: {
    id: "travel",
    name: "Travel",
    icon: "travel_explore",
    homePath: "/travel/explore",
    configCheck: { label: "Config has the travel settings", fix: "Add `travel` to /config.", key: "travel", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-travel-app.com",
    platformChoice: { title: "Another platform", text: "Your hotels and flights come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "travel",
      choice: {
        title: "Hotels and flights managed in Yallapp",
        text: "Add your hotels with their rooms, prices and open dates, and your flights with their fares and seats, here in the dashboard. People book in the app and pay into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, or at the hotel.",
      },
      next: "After this step, add your hotels and their rooms on the **Hotels** page and your flights on the **Flights** page, then set taxes, payments and the trip saving on the **Travel settings** page; every booking shows on the **Bookings** page. Travellers sign in to the app with",
      switchLabel: "No website: hotels and flights in the dashboard",
      adminLabel: "Travel: hotels and flights in the dashboard",
      nav: {
        label: "Your travel",
        items: [
          { href: "/dashboard/travel/bookings", label: "Bookings", icon: "luggage" },
          { href: "/dashboard/travel/hotels", label: "Hotels", icon: "bed" },
          { href: "/dashboard/travel/flights", label: "Flights", icon: "flight" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/chat", label: "Messages", icon: "chat" },
          { href: "/dashboard/travel/settings", label: "Travel settings", icon: "tune" },
        ],
      },
    },
    pages: {
      source: "hotels",
      read: null,
      blocks: [],
      screens: ["explore", "stays", "flights", "trips", "saved", "price_alerts", "messages", "account", "settings", "notifications"],
      aliases: { orders: "trips" },
      tabs: [tab("stays", "Stays", "bed", "stays"), tab("flights", "Flights", "flight", "flights"), tab("trips", "Trips", "luggage", "trips")],
      home: [
        {
          id: "hotels",
          type: "items",
          visibility: "everyone",
          title: "Featured stays",
          source: "hotels",
          layout: "carousel",
          see_all: { type: "screen", screen: "stays" },
          query: newest(10, true),
        },
      ],
    },
    categories: { play: "Travel & Local", appStore: "Travel" },
    words: {
      items: "hotels and flights",
      storeDescription: "Describe your travel company: your hotels and flights, and how people book a stay, a flight or both and follow their trip in the app.",
      ratingExample: "For example: a travel agency's hotels and charter flights. No violence, gambling or dating. People can message the company. No ads.",
      iphone: null,
      cardPayments: "Take bookings by card, through your payment page.",
    },
    // On /demo/studio.
    demo: { slug: "travel" },
  },
  // 235 Community: the client's own community in their app (feed, Q&A, groups, profiles, messages), on the community engine with the app id as its tenant key. Admin › Switches app_type:community is off until the team turns it on.
  community: {
    id: "community",
    name: "Community",
    icon: "groups",
    homePath: "/community/v1/feed",
    configCheck: { label: "Config has the community settings", fix: "Add `community` to /config.", key: "community", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-community.com",
    platformChoice: { title: "Another platform", text: "Your community lives on another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "community",
      choice: {
        title: "A community run in Yallapp",
        text: "Your customers post, ask and answer, join groups and message each other in your app. You moderate it and set it up here in the dashboard.",
      },
      next: "After this step, set your community's sections and rules on the **Community** page, where reports and members are too. Members sign in to the app with",
      switchLabel: "No website: a community run in the dashboard",
      adminLabel: "Community: posts, questions and groups in the dashboard",
      nav: {
        label: "Your community",
        items: [{ href: "/dashboard/community", label: "Community", icon: "groups" }],
      },
    },
    pages: {
      source: "posts",
      read: null,
      blocks: [],
      screens: ["community_feed", "community_questions", "community_groups", "community_messages", "community_profile", "account", "settings", "notifications"],
      aliases: { messages: "community_messages" },
      tabs: [
        tab("questions", "Q&A", "forum", "community_questions"),
        tab("groups", "Groups", "groups", "community_groups"),
        tab("messages", "Messages", "chat", "community_messages"),
      ],
      home: [],
    },
    categories: { play: "Social", appStore: "Social Networking" },
    words: {
      items: "posts and questions",
      storeDescription: "Describe your community: who it is for, what members post and ask about, and its groups.",
      ratingExample: "For example: a community for a brand's customers. Members post, comment and message each other, and can report and block. No violence, gambling or dating. No ads.",
      iphone: null,
      cardPayments: null,
    },
    demo: null,
  },
  // 260 Car showroom: one showroom's new and used cars for sale and its cars for rent, set in the dashboard, on the hosted API only. 260.8 On for everyone, as the other app types, since its page (/solutions/car-showroom); Admin › Switches app_type:car_showroom turns it off.
  car_showroom: {
    id: "car_showroom",
    name: "Car showroom",
    icon: "directions_car",
    homePath: "/showroom/vehicles",
    configCheck: { label: "Config has the showroom settings", fix: "Add `showroom` to /config.", key: "showroom", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-showroom.com",
    platformChoice: { title: "Another platform", text: "Your cars come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "showroom",
      choice: {
        title: "Cars managed in Yallapp",
        text: "Add your new and used cars for sale and your cars for rent here in the dashboard. People ask about a car, book a test drive, offer you their own car, and rent a car paying in the app into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
      },
      next: "After this step, add your cars on the **Cars** page, then set your hours, test drives and how rentals are paid on the **Showroom settings** page; rentals, test drives, cars offered and inquiries each have their own page. Customers sign in to the app with",
      switchLabel: "No website: a car showroom in the dashboard",
      adminLabel: "Car showroom: cars for sale and for rent in the dashboard",
      nav: {
        label: "Your showroom",
        items: [
          { href: "/dashboard/showroom/vehicles", label: "Cars", icon: "directions_car" },
          { href: "/dashboard/showroom/rentals", label: "Rentals", icon: "key" },
          { href: "/dashboard/showroom/test-drives", label: "Test drives", icon: "event_available" },
          { href: "/dashboard/showroom/sell-requests", label: "Cars offered", icon: "sell" },
          { href: "/dashboard/showroom/inquiries", label: "Inquiries", icon: "forum" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/showroom/settings", label: "Showroom settings", icon: "tune" },
        ],
      },
    },
    pages: {
      // 260 The showroom's cars (each opens its page), its screens (mobile/lib/modules/car_showroom) and its tabs: the cars, saved cars and the person's bookings.
      source: "showroom_cars",
      read: null,
      blocks: [],
      screens: ["showroom_cars", "showroom_rent", "showroom_sell", "showroom_saved", "my_showroom", "messages", "account", "settings", "notifications"],
      aliases: { courses: "showroom_cars", search: "showroom_cars", favorites: "showroom_saved", orders: "my_showroom" },
      tabs: [tab("cars", "Cars", "directions_car", "showroom_cars"), tab("saved", "Saved", "favorite", "showroom_saved"), tab("bookings", "Bookings", "event_note", "my_showroom")],
      home: [
        {
          id: "cars",
          type: "items",
          visibility: "everyone",
          title: "New arrivals",
          source: "showroom_cars",
          layout: "carousel",
          see_all: { type: "screen", screen: "showroom_cars" },
          query: newest(10, false),
        },
      ],
    },
    categories: { play: "Auto & Vehicles", appStore: "Lifestyle" },
    words: {
      items: "cars",
      storeDescription: "Describe your showroom: the cars you sell and rent, and how people ask about a car, book a test drive, offer you their car or rent one in the app.",
      ratingExample: "For example: a car showroom's new and used cars for sale and cars for rent. No violence, gambling or dating. People can message the showroom. No ads.",
      iphone: null,
      cardPayments: "Take car rentals by card, through your payment page.",
    },
    // 278 Its demo (Majd Motors), on /demo/studio only.
    demo: { slug: "car-showroom" },
  },
  // 310 Real estate company: a brokerage office's projects, units and properties with its own CRM, set in the dashboard, on the hosted API only. Apart from `real_estate` (a list of properties). Admin › Switches app_type:realty is off until the team turns it on.
  realty: {
    id: "realty",
    name: "Real estate company",
    icon: "location_city",
    homePath: "/realty/home",
    configCheck: { label: "Config has the real estate settings", fix: "Add `realty` to /config.", key: "realty", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-company.com",
    platformChoice: { title: "Another platform", text: "Your projects come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "realty",
      choice: {
        title: "Projects and clients managed in Yallapp",
        text: "Add your projects, their units and prices, and the properties you sell or rent one by one. Everyone who asks becomes a client your team follows up here, from the first call to the sale.",
      },
      next: "After this step, set how new clients go to your team on the **Office settings** page, then add your first project on the **Projects** page. Customers sign in to the app with",
      switchLabel: "No website: a real estate company in the dashboard",
      adminLabel: "Real estate company: projects, units and clients in the dashboard",
      nav: {
        label: "Your company",
        items: [
          { href: "/dashboard/realty/clients", label: "Clients", icon: "groups" },
          { href: "/dashboard/realty/visits", label: "Home visits", icon: "event_available" },
          { href: "/dashboard/realty/contracts", label: "Contracts", icon: "assignment" },
          { href: "/dashboard/realty/projects", label: "Projects", icon: "apartment" },
          { href: "/dashboard/realty/properties", label: "Properties", icon: "home_work" },
          { href: "/dashboard/realty/reports", label: "Reports", icon: "monitoring" },
          { href: "/dashboard/realty/settings", label: "Office settings", icon: "tune" },
        ],
      },
    },
    pages: {
      // 310 The company's projects (each opens its page), its screens (mobile/lib/modules/realty) and its tabs: the search, the homes kept and the person's own visits and contract.
      source: "realty_projects",
      read: null,
      blocks: [],
      screens: ["realty_home", "realty_search", "realty_saved", "my_realty", "messages", "account", "settings", "notifications"],
      aliases: { courses: "realty_home", search: "realty_search", favorites: "realty_saved", orders: "my_realty" },
      tabs: [tab("search", "Search", "search", "realty_search"), tab("saved", "Saved", "favorite", "realty_saved"), tab("mine", "My home", "key", "my_realty")],
      home: [
        {
          id: "projects",
          type: "items",
          visibility: "everyone",
          title: "Our projects",
          source: "realty_projects",
          layout: "list",
          see_all: { type: "screen", screen: "realty_home" },
          query: newest(10),
        },
      ],
    },
    categories: { play: "House & Home", appStore: "Lifestyle" },
    words: {
      items: "projects and properties",
      storeDescription: "Describe your company: the projects and properties you sell and rent, and how people ask about one or book a visit in the app.",
      ratingExample: "For example: a real estate company's projects and properties. No violence, gambling or dating. People can message the company. No ads.",
      iphone: null,
      cardPayments: null,
    },
    // 310.7 Nasma (lib/demo/realty.ts), shown once the kind is.
    demo: { slug: "real-estate-company" },
  },
  // 331 Home services: a company that sends professionals to people's homes, on the hosted API only. Customers ask, the professionals near them send prices, and one is followed to the door.
  home_services: {
    id: "home_services",
    name: "Home services",
    icon: "build",
    homePath: "/home-services/home",
    configCheck: { label: "Config has the home services settings", fix: "Add `home_services` to /config.", key: "home_services", in: "root", type: "object" },
    websites: ["catalog"],
    sitePlaceholder: "https://your-company.com",
    platformChoice: { title: "Another platform", text: "Your services come from another platform." },
    platformPhoneNote: null,
    ownContent: {
      kind: "home_services",
      choice: {
        title: "Services and professionals managed in Yallapp",
        text: "Add the services you offer and the professionals who do them, each with where they work from. Customers ask in the app, the nearest professionals send their prices, and you take your share of every job.",
      },
      next: "After this step, set your share and how customers pay on the **Settings** page, then add your professionals on the **Professionals** page. Customers and professionals sign in to the app with",
      switchLabel: "No website: a home services company in the dashboard",
      adminLabel: "Home services: services, professionals and requests in the dashboard",
      nav: {
        label: "Your company",
        items: [
          { href: "/dashboard/home-services/requests", label: "Requests", icon: "receipt_long" },
          { href: "/dashboard/home-services/professionals", label: "Professionals", icon: "groups" },
          { href: "/dashboard/home-services/map", label: "Map", icon: "map" },
          { href: "/dashboard/home-services/services", label: "Services", icon: "build" },
          { href: "/dashboard/home-services/money", label: "Wallets", icon: "payments" },
          { href: "/dashboard/home-services/complaints", label: "Complaints", icon: "flag" },
          { href: "/dashboard/home-services/reports", label: "Reports", icon: "monitoring" },
          { href: "/dashboard/home-services/settings", label: "Settings", icon: "tune" },
        ],
      },
    },
    pages: {
      // 331 Its screens (mobile/lib/modules/home_services): every service with who is nearest, the person's requests, and a professional's work.
      source: "home_services",
      read: null,
      blocks: [],
      screens: ["hs_home", "hs_orders", "hs_work", "messages", "account", "settings", "notifications"],
      aliases: { services: "hs_home", search: "hs_home", orders: "hs_orders" },
      tabs: [tab("requests", "Requests", "receipt_long", "hs_orders")],
      home: [
        {
          id: "services",
          type: "items",
          visibility: "everyone",
          title: "Our services",
          source: "home_services",
          layout: "grid",
          see_all: { type: "screen", screen: "hs_home" },
          query: newest(12),
        },
      ],
    },
    categories: { play: "House & Home", appStore: "Lifestyle" },
    words: {
      items: "services",
      storeDescription: "Describe your company: the services you do at home, where you work, and how people ask for a professional and choose a price in the app.",
      ratingExample: "For example: a company that sends plumbers and electricians to homes. No violence, gambling or dating. People can message the professional who comes. No ads.",
      iphone: null,
      cardPayments: "Take the price of a job by card once it is done, through your payment page.",
    },
    demo: null,
  },
};

/** What the app type picker offers, in its order. The first kind of each engine is its default (vertical null). */
export const KINDS: readonly KindInfo[] = [
  {
    id: "academy",
    engine: "lms",
    vertical: null,
    name: "Academy",
    description: "Courses, lessons, quizzes and certificates.",
    requires: "Works with: Tutor LMS, LearnPress, LifterLMS, MasterStudy, Sensei, Masteriyo · Digits",
    icon: "school",
    tile: "bg-peach",
    marketing: { slug: "academy", icon: "school" },
  },
  {
    id: "store",
    engine: "store",
    vertical: null,
    name: "Store",
    description: "Products, cart, checkout and orders. Delivery date and gift messages for flower shops.",
    requires: "Works with: WooCommerce · Digits",
    icon: "shopping_bag",
    tile: "bg-tile-1 text-[#8A5A12]",
    marketing: { slug: "store", icon: "storefront" },
  },
  {
    // 26 Restaurants and cafés: the store engine with a menu, a dish's options, pickup or delivery and order tracking.
    id: "restaurant",
    engine: "store",
    vertical: "restaurant",
    name: "Restaurant & café",
    description: "Your menu in an app: dishes with options, pickup or delivery, and order tracking.",
    requires: "Works with: WooCommerce · Digits · Options, pickup, delivery and the kitchen without a website",
    icon: "restaurant",
    tile: "bg-tile-5 text-[#8A3B12]",
    marketing: { slug: "restaurant", icon: "restaurant" },
    categories: { play: "Food & Drink", appStore: "Food & Drink" },
    demo: { slug: "restaurant" },
    wording: {
      nav: {
        label: "Your restaurant",
        items: [
          { href: "/dashboard/catalog", label: "Menu", icon: "restaurant_menu" },
          { href: "/dashboard/orders", label: "Kitchen", icon: "skillet" },
        ],
      },
      users: "Customers",
      ownContent: {
        text: "Add your menu here in the dashboard: dishes with their options, opening hours, pickup and delivery. Customers order and pay by card in the app, and your kitchen follows the orders here.",
        next: "After this step, add your dishes, opening hours, pickup and delivery and your payment keys (iyzico, Kashier, Fawaterk, Stripe or PayPal) on the **Menu** page, and follow orders on the **Kitchen** page. Your customers sign in to the app with",
      },
      tabs: { shop: "Menu" },
      tabIcons: { shop: "restaurant_menu" },
      searchPlaceholders: { search: "Search the menu" },
    },
  },
  {
    id: "bookings",
    engine: "booking",
    vertical: null,
    name: "Bookings",
    description: "Services, staff, free times and appointments, booked through your booking plugin.",
    requires: "Works with: Amelia, BookingPress, LatePoint · Digits",
    icon: "calendar_month",
    tile: "bg-tile-2 text-[#1D6B48]",
    marketing: { slug: "bookings", icon: "calendar_month" },
  },
  {
    // 21 Clinics: the bookings engine with doctor, patient and visit wording, an intake form and doctor profiles.
    id: "clinic",
    engine: "booking",
    vertical: "clinic",
    name: "Clinic",
    description: "Doctors, dentists, therapists: patients book visits, fill an intake form and see their visits in the app.",
    requires: "Works with: Amelia, BookingPress, LatePoint · Digits · Intake forms without a website",
    icon: "stethoscope",
    tile: "bg-tile-4 text-[#7A2E55]",
    marketing: { slug: "clinic", icon: "stethoscope" },
    categories: { play: "Medical", appStore: "Medical" },
    demo: { slug: "clinic" },
    wording: {
      nav: {
        label: "Your clinic",
        items: [
          { href: "/dashboard/services", label: "Doctors & services", icon: "stethoscope" },
          { href: "/dashboard/appointments", label: "Visits", icon: "event_available" },
        ],
      },
      users: "Patients",
      ownContent: {
        text: "Add your services, doctors and their hours here in the dashboard, with an intake form if you like. Patients book visits in the app, and you see them here.",
        next: "After this step, add your services, your doctors, their hours and your intake questions on the **Doctors & services** page. Your patients sign in to the app with",
      },
      tabs: { appointments: "Visits" },
    },
  },
  {
    // 27 Gyms, studios and coaches: the bookings engine with a weekly class timetable, spots and memberships.
    id: "fitness",
    engine: "booking",
    vertical: "fitness",
    name: "Gym & fitness",
    description: "Class timetables, booking a spot, and memberships for gyms, studios and coaches.",
    requires: "Classes and memberships: no website needed · Appointments also with Amelia, BookingPress, LatePoint",
    icon: "fitness_center",
    tile: "bg-tile-1 text-[#8A3B12]",
    marketing: { slug: "fitness", icon: "fitness_center" },
    categories: { play: "Health & Fitness", appStore: "Health & Fitness" },
    demo: { slug: "fitness" },
    wording: {
      nav: {
        label: "Your gym",
        items: [
          { href: "/dashboard/services", label: "Classes & coaches", icon: "fitness_center" },
          { href: "/dashboard/timetable", label: "Timetable", icon: "schedule" },
          { href: "/dashboard/memberships", label: "Membership plans", icon: "card_membership" },
          { href: "/dashboard/members", label: "Members", icon: "groups" },
          // 63 Members let in at the door.
          { href: "/dashboard/members/check-in", label: "Member check-in", icon: "qr_code_scanner" },
          { href: "/dashboard/appointments", label: "Personal sessions", icon: "event_available" },
          { href: "/dashboard/orders", label: "Orders", icon: "receipt_long" },
        ],
      },
      users: "App users",
      ownContent: {
        text: "Add your classes, coaches, weekly timetable and membership plans here in the dashboard. Members book a spot in the app and buy their membership by card.",
        next: "After this step, add your classes and coaches on the **Classes & coaches** page, then your weekly classes on the **Timetable** page and your plans on the **Membership plans** page. Your members sign in to the app with",
      },
    },
    tabs: [
      tab("classes", "Classes", "fitness_center", "classes"),
      tab("membership", "Membership", "card_membership", "memberships"),
      tab("appointments", "My bookings", "event", "appointments"),
    ],
    reviewNote:
      "Memberships are for classes at our gym, used in person, so they are paid on our web payment page on iPhone too (App Store Review Guideline 3.1.3(e)). Nothing digital is sold in the app.",
  },
  {
    // 84.1 Services and companies: the bookings engine with designs that present the company too.
    id: "services",
    engine: "booking",
    vertical: "services",
    name: "Services & companies",
    description: "Cleaning, repairs, consultancies and agencies: your services, your team and your offers, booked in the app.",
    requires: "Works with: Amelia, BookingPress, LatePoint, SimplyBook.me · or no website",
    icon: "build",
    tile: "bg-tile-3 text-[#3F3A6B]",
    marketing: { slug: "services", icon: "build" },
    categories: { play: "Business", appStore: "Business" },
  },
  {
    id: "real_estate",
    engine: "real_estate",
    vertical: null,
    name: "Real estate",
    description: "Property listings with search and filters, favorites and messages to your office.",
    requires: "No website needed: you add your listings here in the dashboard",
    icon: "apartment",
    tile: "bg-tile-3 text-[#3F3A6B]",
    marketing: { slug: "real-estate", icon: "apartment" },
  },
  {
    id: "news",
    engine: "news",
    vertical: null,
    name: "News & blog",
    description: "Articles, categories and breaking-news alerts from your site or written in Yallapp.",
    requires: "Works with: WordPress, any site with an RSS feed, or no website at all",
    icon: "newspaper",
    tile: "bg-tile-4 text-[#6B2E55]",
    marketing: { slug: "news", icon: "newspaper" },
  },
  {
    // 28 Events & tickets
    id: "events",
    engine: "events",
    vertical: null,
    name: "Events & tickets",
    description: "Event listings, free sign-ups and paid tickets with QR codes checked at the door.",
    requires: "No website needed: you add your events here in the dashboard",
    icon: "confirmation_number",
    tile: "bg-tile-1 text-[#8A4B12]",
    marketing: { slug: "events", icon: "confirmation_number" },
  },
  {
    // 29 The donations engine's one kind: its default, with the charity vertical.
    id: "charity",
    engine: "donations",
    vertical: "charity",
    name: "Charity & donations",
    // Monthly donations are a follow-up (roadmap 29): the picker promises what the app does today.
    description: "Campaigns with progress, one-off donations and receipts for your supporters.",
    requires: "No website needed: you add your campaigns here in the dashboard · Your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "volunteer_activism",
    tile: "bg-tile-2 text-[#2F6B3A]",
    marketing: { slug: "charity", icon: "volunteer_activism" },
  },
  {
    // 104 The delivery engine's one kind.
    id: "delivery",
    engine: "delivery",
    vertical: null,
    name: "Delivery & couriers",
    description: "Customers send parcels and follow them; your couriers get their jobs in the app.",
    requires: "No website needed: you set your prices and couriers here in the dashboard · Cash to the courier, or your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "local_shipping",
    tile: "bg-tile-1 text-[#8A4B12]",
    marketing: { slug: "delivery", icon: "local_shipping" },
    reviewNote:
      "Customers send parcels and follow them in this app. The company's couriers work in its separate courier app, which has its own store listing and notes; this app never shows the courier's screens.",
  },
  {
    // 105.1 The food engine's one kind.
    id: "food",
    engine: "food",
    vertical: null,
    name: "Food delivery",
    description: "Customers order from many restaurants and follow their food; each restaurant takes its orders and your couriers deliver them.",
    requires: "No website needed: you add your restaurants and their menus here in the dashboard · Cash to the courier, or your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "restaurant",
    tile: "bg-tile-2 text-[#8A4B12]",
    marketing: { slug: "food", icon: "restaurant" },
    reviewNote:
      "This app has two roles. Customers order food from the restaurants. A restaurant's staff sign in with a number the company added and see a Restaurant tab with its orders. The company's couriers work in its separate courier app, which has its own store listing and notes.",
  },
  {
    // 115.13 A marketplace: the food engine grown into restaurants, supermarkets and shops in one app.
    id: "marketplace",
    engine: "food",
    vertical: "marketplace",
    name: "Marketplace",
    description: "Restaurants, supermarkets and shops in one app: customers order from each, every vendor takes its own orders, and your couriers or the vendor's own deliver them.",
    requires: "No website needed: you add your vendors, or they join by your form, and their menus and catalogs here in the dashboard · Cash to the courier, or your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "storefront",
    tile: "bg-tile-4 text-[#8A4B12]",
    marketing: { slug: "marketplace", icon: "storefront" },
    // 115.15 Its demo, on /demo/studio (no "marketplace" in public addresses).
    demo: { slug: "multi-vendor", name: "Multi-vendor" },
    wording: {
      nav: {
        label: "Your marketplace",
        items: [
          { href: "/dashboard/delivery/live", label: "Live map", icon: "map" },
          { href: "/dashboard/market/orders", label: "Marketplace orders", icon: "shopping_bag" },
          { href: "/dashboard/market/complaints", label: "Complaints", icon: "support_agent" },
          { href: "/dashboard/restaurants", label: "Vendors", icon: "storefront" },
          { href: "/dashboard/market/joining", label: "Joining", icon: "note_add" },
          { href: "/dashboard/market/offers", label: "Offers & club", icon: "local_offer" },
          { href: "/dashboard/market/statements", label: "Statements", icon: "receipt_long" },
          { href: "/dashboard/shipments", label: "Courier jobs", icon: "package_2" },
          { href: "/dashboard/couriers", label: "Couriers", icon: "two_wheeler" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/delivery", label: "Delivery settings", icon: "local_shipping" },
          { href: "/dashboard/market/settings", label: "Marketplace settings", icon: "tune" },
        ],
      },
      users: "Customers",
      ownContent: {
        text: "Add your restaurants, supermarkets and shops, or let them join by your form, with their menus and catalogs, here in the dashboard. Customers order in the app and pay cash to the courier or online into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
        next: "After this step, set the country, the currency and the ways to pay on the **Marketplace settings** page, add your vendors on the **Vendors** page or open your form on the **Joining** page, then add your couriers on the **Couriers** page; every order shows on the **Marketplace orders** page. Customers, vendors' staff and couriers sign in to the app with",
      },
    },
    // The marketplace's own tabs after Home, as the approved home has them: Search (its places, dishes and products), Orders and Club.
    tabs: [...MARKETPLACE_TABS],
    // 128 And the basket, a tab of its own on Zad's approved bar.
    screens: ["search", "club", "cart"],
    reviewNote:
      "This app has two roles. Customers order from the restaurants, supermarkets and shops. A vendor's staff sign in with a number the company or the vendor added and see a Vendor tab with its orders. The company's couriers work in its separate courier app, which has its own store listing and notes.",
  },
  {
    // 105.2 The rides engine's one kind.
    id: "rides",
    engine: "rides",
    vertical: null,
    name: "Ride hailing",
    description: "Riders ask for a ride and follow their driver on the map; your drivers get the rides in the app.",
    requires: "No website needed: you set your vehicle types, fares and drivers here in the dashboard · Cash to the driver, or your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "local_taxi",
    tile: "bg-tile-3 text-[#8A4B12]",
    marketing: { slug: "rides", icon: "local_taxi" },
    reviewNote:
      "Riders ask for a ride and follow the driver in this app. The company's drivers work in its separate drivers' app, which has its own store listing and notes; this app never shows the driver's screens.",
  },
  {
    // 105.9 A live taxi app: the rides engine on a full-screen live map.
    id: "taxi",
    engine: "rides",
    vertical: "taxi",
    name: "Live taxi on the map",
    description: "Riders see the free taxis around them move on the map and follow their driver second by second; your drivers get the nearest rides first.",
    requires: "No website needed: you set your fares and drivers here in the dashboard · Your own Google Maps key or OpenStreetMap tile server, and your own Firebase Realtime Database",
    icon: "local_taxi",
    tile: "bg-tile-1 text-[#8A4B12]",
    marketing: { slug: "taxi", icon: "local_taxi" },
    categories: { play: "Maps & Navigation", appStore: "Travel" },
    // 110.5 On /demo/studio.
    demo: { slug: "taxi" },
    wording: {
      nav: {
        label: "Your taxis",
        items: [
          { href: "/dashboard/taxi/live", label: "Live map", icon: "map" },
          { href: "/dashboard/rides", label: "Rides", icon: "directions_car" },
          { href: "/dashboard/drivers", label: "Drivers", icon: "person" },
          { href: "/dashboard/vehicle-types", label: "Vehicle types", icon: "category" },
          { href: "/dashboard/rides/statement", label: "Statements", icon: "receipt_long" },
          { href: "/dashboard/orders", label: "Paid orders", icon: "payments" },
          { href: "/dashboard/ride-settings", label: "Ride settings", icon: "tune" },
          { href: "/dashboard/taxi/settings", label: "Maps & live", icon: "layers" },
        ],
      },
      users: "Riders",
      ownContent: {
        text: "Set your vehicle types and their fares, your map and your Firebase Realtime Database, and add your drivers here in the dashboard. Riders ask for a taxi on the live map and pay the driver in cash or by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account.",
        next: "After this step, choose your map and add your Firebase Realtime Database on the **Maps & live** page, add your vehicle types and their fares on the **Vehicle types** page, then add your drivers on the **Drivers** page; every ride shows on the **Rides** page. Riders and drivers sign in to the app with",
      },
    },
    // 105.9.6 Both roles walked through: lib/delivery/review.ts writes the steps with the review number; 112.3 the driver's in the drivers' app's notes.
    reviewNote:
      "Riders open the app on a map with the free taxis around them, ask for a taxi and follow the driver on the map. The company's drivers work in its separate drivers' app, which has its own store listing and notes; there the review account is a test driver that riders never see on the map, offered a sample ride once online.",
  },
  {
    // 105.4 The school engine's one kind.
    id: "school",
    engine: "school",
    vertical: null,
    name: "School",
    description: "Students and parents follow the timetable, homework, grades, attendance and fees; your teachers take attendance and give homework in the app.",
    requires: "No website needed: you add your classes, students, parents and teachers here in the dashboard · Fees by card into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "school",
    tile: "bg-tile-1 text-[#1F4E79]",
    marketing: { slug: "school", icon: "school" },
    reviewNote:
      "This app has three roles. Students see their timetable, homework, grades, attendance and the school's news. Parents see the same for each of their children and pay fees. Teachers of the school sign in with a number the school added and see a Classroom tab where they take attendance, give homework and enter scores. When the school has its staff app, its teachers and staff work in that separate app, which has its own store listing, and this app shows only the students' and parents' screens.",
  },
  {
    // 105.3 An academy with many teachers: the courses engine, each course possibly a teacher's.
    id: "instructors",
    engine: "lms",
    vertical: "instructors",
    name: "Academy with many teachers",
    description: "Your teachers publish their own courses after your review, answer their students and see their share of the sales.",
    requires: "No website needed: you add your teachers and review their courses here in the dashboard · Your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    icon: "groups",
    tile: "bg-tile-4 text-[#2F6B3A]",
    marketing: { slug: "instructors", icon: "groups" },
    // 110.5 On /demo/studio.
    demo: { slug: "teachers" },
    wording: {
      nav: {
        label: "Your academy",
        items: [
          { href: "/dashboard/courses", label: "Courses", icon: "school" },
          // 113.1
          { href: "/dashboard/courses/bundles", label: "Bundles", icon: "inventory_2" },
          { href: "/dashboard/teachers", label: "Teachers", icon: "groups" },
          { href: "/dashboard/teachers/review", label: "Courses to review", icon: "task_alt" },
          { href: "/dashboard/teachers/statement", label: "Teacher statements", icon: "receipt_long" },
          { href: "/dashboard/courses/questions", label: "Questions", icon: "help" },
          { href: "/dashboard/courses/reviews", label: "Reviews", icon: "star" },
          { href: "/dashboard/orders", label: "Orders", icon: "receipt_long" },
        ],
      },
      users: "Students",
      ownContent: {
        text: "Add your teachers here in the dashboard; they make their courses in the app and you publish them. Students buy courses on your own payment page.",
        next: "After this step, add your teachers on the **Teachers** page, then review the courses they send on **Courses to review**. Teachers and students sign in to the app with",
      },
    },
    reviewNote:
      "This app has two roles. Students browse the academy's teachers and courses. Teachers of the academy sign in with a number the academy added and see a Teacher tab with their courses, students' questions and earnings. The review account is both: a student, and a test teacher (\"App Review\") whose Teacher tab makes a course and sends it to the academy for review. Students never see the test teacher. When the academy has its staff app, its teachers work in that separate app, which has its own store listing, and this app has no Teacher tab.",
    screens: ["teachers", "teacher"],
  },
  {
    // 126 The travel engine's one kind: hotels, flights or both (Admin › client › Travel).
    id: "travel",
    engine: "travel",
    vertical: null,
    name: "Travel: hotels and flights",
    description: "People search your hotels and flights, book a stay, a flight or both as one trip, and follow it in the app: the boarding pass, the flight's status, the stay.",
    requires: "No website needed: you add your hotels, rooms and flights here in the dashboard · Your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, or pay at the hotel",
    icon: "travel_explore",
    tile: "bg-tile-2 text-[#7F5B1C]",
    marketing: { slug: "travel", icon: "travel_explore" },
    reviewNote:
      "People search the company's hotels and flights, book a stay, a flight or both and pay on the company's payment page or at the hotel. The review account sees the sample hotels and flights, and can book and cancel a stay; its trips show under Trips. No account is needed to search.",
  },
  {
    // 235 The community engine's one kind.
    id: "community",
    engine: "community",
    vertical: null,
    name: "Community",
    description: "Your customers post, ask and answer, join groups and message each other in your app. You moderate it here.",
    requires: "No website needed: the community runs on Yallapp",
    icon: "groups",
    tile: "bg-tile-1 text-[#24476B]",
    marketing: { slug: "community", icon: "groups" },
    reviewNote:
      "Members post, ask and answer questions, join groups and message each other. Every post, comment, message and member can be reported, and members can block each other; the app's owner moderates reports. The review account is a member of the sample community.",
  },
  {
    // 260 The car showroom engine's one kind.
    id: "car_showroom",
    engine: "car_showroom",
    vertical: null,
    name: "Car showroom",
    description: "People browse your new and used cars for sale and your cars for rent, ask about a car, book a test drive, offer you their own car and rent a car in the app.",
    requires: "No website needed: you add your cars here in the dashboard · Your own iyzico, Kashier, Fawaterk, Stripe or PayPal account for rentals",
    icon: "directions_car",
    tile: "bg-tile-1 text-[#24476B]",
    marketing: { slug: "car-showroom", icon: "directions_car" },
    reviewNote:
      "People browse the showroom's cars for sale and for rent, ask about a car, book a test drive and offer their own car; a car for rent is booked for some days and paid on the showroom's payment page. The review account sees the sample cars and can rent one and cancel it. No account is needed to browse.",
  },
  {
    // 310 The real estate company engine's one kind.
    id: "realty",
    engine: "realty",
    vertical: null,
    name: "Real estate company",
    description: "People explore your projects and properties and book a visit. Everyone who asks becomes a client your team follows up, to the sale.",
    requires: "No website needed: you add your projects here in the dashboard",
    icon: "location_city",
    tile: "bg-tile-1 text-[#24476B]",
    marketing: { slug: "real-estate-company", icon: "location_city" },
    reviewNote: "People explore the company's projects and properties, work out their instalments and ask for a visit. No account is needed to browse.",
  },
  {
    // 331 The home services engine's one kind.
    id: "home_services",
    engine: "home_services",
    vertical: null,
    name: "Home services",
    description: "Plumbing, electricity, cleaning and every other trade: customers ask, the nearest professionals send their prices, and the one they choose is followed to the door.",
    requires: "No website needed: you add your services and professionals here in the dashboard · Your own iyzico, Kashier, Fawaterk, Stripe or PayPal account for cards",
    icon: "build",
    tile: "bg-tile-1 text-[#24476B]",
    building: true,
    marketing: { slug: "home-services", icon: "build" },
    reviewNote: "People choose a service and a fault, give an address and get prices from the professionals near it; they choose one, follow them on the map, write to them or call, and rate the work. A professional signs in to the same app to send prices and do the jobs. No account is needed to browse.",
  },
];

/** 310 The kinds Yallapp says it makes: all but one still being built. */
export const PUBLIC_KINDS: readonly KindInfo[] = KINDS.filter((kind) => !kind.building);

/** Every engine id, in order. */
export const APP_TYPES = Object.keys(ENGINES) as AppType[];

export function isAppType(value: unknown): value is AppType {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(ENGINES, value);
}

export function isAppVertical(value: unknown): value is AppVertical {
  return typeof value === "string" && (APP_VERTICALS as readonly string[]).includes(value);
}

/** A stored or sent vertical; anything unknown is none. */
export function toVertical(value: unknown): AppVertical | null {
  return isAppVertical(value) ? value : null;
}

/** The engine whose dashboard-managed content this is. */
export function engineOfContent(kind: string | null | undefined): EngineInfo | null {
  return Object.values(ENGINES).find((e) => e.ownContent.kind === kind) ?? null;
}

/** Whether a connector kind is content managed in the dashboard. */
export function isOwnContent(kind: string | null | undefined): kind is OwnContentKind {
  return engineOfContent(kind) !== null;
}

/** An engine that only runs on the hosted API (no website or own API). */
export function hostedOnly(appType: AppType): boolean {
  const { websites } = ENGINES[appType];
  return !websites.includes("wordpress") && !websites.includes("custom_api");
}

/** 21 The Website step's text of the dashboard-managed content and what to do next, in the kind's words. */
export function ownContentWords(app: Pick<App, "appType"> & { vertical?: AppVertical | null }): { text: string; next: string } {
  const engine = ENGINES[app.appType];
  return kindOf(app).wording?.ownContent ?? { text: engine.ownContent.choice.text, next: engine.ownContent.next };
}

/** The Website step's title for the engine's dashboard-managed content. */
export function ownContentTitle(appType: AppType): string {
  return ENGINES[appType].ownContent.choice.title ?? NO_WEBSITE;
}

/** What public pages call a kind: its own name, or the one they use instead (72, 293: never "Marketplace"). */
export function publicKindName(kind: Pick<KindInfo, "name" | "demo">): string {
  return kind.demo?.name ?? kind.name;
}

export function kindById(id: unknown): KindInfo | null {
  return KINDS.find((k) => k.id === id) ?? null;
}

/** The engine's default kind (no vertical). */
export function defaultKind(appType: AppType): KindInfo {
  return KINDS.find((k) => k.engine === appType && k.vertical === null) ?? KINDS.find((k) => k.engine === appType)!;
}

/** The kind an app is: its engine with its vertical, else the engine's default. */
export function kindOf(app: Pick<App, "appType"> & { vertical?: AppVertical | null }): KindInfo {
  const vertical = app.vertical ?? null;
  return KINDS.find((k) => k.engine === app.appType && k.vertical === vertical) ?? defaultKind(app.appType);
}

/**
 * 183 The screen each kind's customers came for, by kind: what a button that
 * names no screen of its own opens (`brand`'s "Start now", the template for
 * every project). Each is a screen its app opens (`ENGINES[..].pages.screens`
 * or the kind's own `screens`), as the kinds' own templates name them.
 * - a store's and a marketplace's shop, a restaurant's menu: `search`, their
 *   Shop (Menu) and Search tabs;
 * - a food delivery company's restaurants, where its menus are (its app has
 *   no menu of its own);
 * - an academy's courses, its teachers' too;
 * - a booking kind's services, a gym's classes (its booking list);
 * - a property app's listings (`courses`, "All listings");
 * - a school's School screen, the day's timetable and news (no screen is
 *   called Today: its first tab).
 */
const MAIN_SCREENS: Readonly<Record<string, ScreenName>> = {
  store: "search",
  marketplace: "search",
  restaurant: "search",
  food: "restaurants",
  academy: "courses",
  instructors: "courses",
  bookings: "services",
  clinic: "services",
  services: "services",
  fitness: "classes",
  events: "events",
  real_estate: "courses",
  news: "articles",
  charity: "campaigns",
  travel: "explore",
  community: "community_feed",
  // 260 The showroom's cars.
  car_showroom: "showroom_cars",
  // 310 The company's projects and homes.
  realty: "realty_home",
  home_services: "hs_home",
  rides: "ride",
  taxi: "ride",
  school: "school",
  delivery: "send_parcel",
};

/**
 * 183 What a button that names nothing opens in this kind's app: its main
 * screen (above); for a kind with none, its first tab that isn't Home, else
 * the screen of Home's first list, else its engine's first screen. Never null.
 */
export function mainScreenOf(kind: KindInfo): Action {
  const own = MAIN_SCREENS[kind.id];
  if (own) return { type: "screen", screen: own };
  const pages = ENGINES[kind.engine].pages;
  const tab = (kind.tabs ?? pages.tabs).find((t) => !(t.target.type === "page" && t.target.page_slug === "home") && t.id !== "home");
  if (tab) return { ...tab.target };
  const opens = [...pages.screens, ...(kind.screens ?? [])];
  const list = pages.home.find((b) => b.type === "items");
  const source = list && "source" in list ? (list.source as string) : null;
  const screen = opens.find((s) => s === source) ?? opens[0]!;
  return { type: "screen", screen };
}

/** 183 The same, for an app (its engine and vertical). */
export function mainScreenOfApp(app: Pick<App, "appType"> & { vertical?: AppVertical | null }): Action {
  return mainScreenOf(kindOf(app));
}

/** What the client calls the app's type: "Academy", "Store", … */
export function appTypeName(app: Pick<App, "appType"> & { vertical?: AppVertical | null }): string {
  return kindOf(app).name;
}

/** The engine's demo whose slug this is. */
export function engineOfDemoSlug(slug: string): AppType | null {
  return APP_TYPES.find((type) => ENGINES[type].demo?.slug === slug) ?? null;
}

/**
 * 21 The kind's demo slug: its own, the engine's for a default kind, else
 * none. 29 An engine whose only kind has a vertical (the charity) has that
 * kind as its default.
 */
export function demoSlugOfKind(kind: KindInfo): string | null {
  return kind.demo?.slug ?? (defaultKind(kind.engine) === kind ? (ENGINES[kind.engine].demo?.slug ?? null) : null);
}

/** 21 The dashboard's group for the app's content managed here: the kind's words, else the engine's. */
export function contentNavOf(app: Pick<App, "appType" | "connector"> & { vertical?: AppVertical | null; backend?: App["backend"] }): { label: string; items: NavItem[] } | null {
  const engine = engineOfContent(app.connector?.kind);
  // 242.9 A WordPress app writes articles here too, shown with its site's posts: the news app's Articles page.
  if (!engine) return app.backend === "wordpress" || app.backend === "setup_requested" ? ENGINES.news.ownContent.nav : null;
  const kind = kindOf(app);
  return kind.engine === engine.id && kind.wording ? kind.wording.nav : engine.ownContent.nav;
}

/** 31 The dashboard's words for the app's engine: its content, what it sells and Apple's rules for it. */
export function wordsOf(app: Pick<App, "appType">): EngineInfo["words"] {
  return ENGINES[isAppType(app.appType) ? app.appType : "lms"].words;
}

/** 21 The sidebar group of the app users pages: "App users", or the kind's word ("Patients"). */
export function usersLabelOf(app: (Pick<App, "appType"> & { vertical?: AppVertical | null }) | null): string {
  return (app && kindOf(app).wording?.users) || "App users";
}

/** The store categories suggested for the app. */
export function suggestedCategories(app: Pick<App, "appType"> & { vertical?: AppVertical | null }): { play: string; appStore: string } {
  return kindOf(app).categories ?? ENGINES[app.appType].categories;
}

/**
 * Whether content the app has now still fits another engine: a connected
 * platform of that engine, Shopify where it's offered, or that engine's own
 * content. An app with nothing connected fits any engine that has websites.
 */
export function connectorFits(appType: AppType, connector: ConnectorConfig | null, platformEngine: (platform: string) => AppType | null): boolean {
  const engine = ENGINES[appType];
  if (!connector) return !hostedOnly(appType);
  if (connector.kind === "platform") return platformEngine(connector.platform) === appType;
  if (connector.kind === "shopify") return engine.websites.includes("shopify");
  return connector.kind === engine.ownContent.kind;
}
