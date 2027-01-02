import { APP_FONTS, APP_TEMPLATES, type AppFont } from "../build-config/types";
import type { FontFile } from "../fonts/catalog";
import { BUILT_IN_LANGUAGES, LOCALES, RTL_CODES } from "../i18n/locales";

/**
 * An app's pages, tabs, look and languages (roadmap 10.4 to 10.8), in the
 * shapes of docs/api/platform.yaml (`Layout`, `LayoutPage`, `LayoutBlock`)
 * and docs/api/openapi.yaml (`Appearance`, `Languages`, `Action`, `Block`).
 * Stored as JSON, so field names follow the contract.
 */

export { APP_FONTS, APP_TEMPLATES };

export const THEME_MODES = ["system", "light", "dark"] as const;
export const CORNERS = ["sharp", "soft", "round"] as const;
/** 97.3 Which look the app shows: the standard one, or the one made from a Figma file. */
export const LOOK_MODES = ["standard", "figma"] as const;
export const CARD_STYLES = ["flat", "outlined", "elevated"] as const;
/**
 * 128 Layouts that draw a cover behind what they hold: a photo with a scrim
 * (`photo_hero`: a hero, a photo tile with its caption, a promo banner) and
 * a drawn map with markers (`map_header`); the last element can hang over
 * the cover's foot (`overlap`: a card, a bottom sheet).
 */
export const STUDIO_COVER_TYPES = ["photo_hero", "map_header"] as const;
/** 128 Content drawn from the signed-in person: their shipment or ride on its way, or the taxis near them (`tracking`), and a greeting with their name (`greeting`). */
export const STUDIO_LIVE_TYPES = ["tracking", "greeting"] as const;
// ——— 129.11–129.20 Premium content, trust and commerce (types below, "Premium content") ———
/** 129.11–129.20 Premium elements drawn from their own `entries` and options: quotes, plans, numbers, progress, steps, tiles, badges, a call-to-action bar. */
/**
 * 211 The electronics, mobiles and computers shops' elements (`StudioTech`,
 * lib/selling/specs.ts and tech.ts), for every store: `spec_table` a
 * product's specs as a table; `compare` two or three products side by side,
 * spec by spec; `spec_filter` the values a spec takes in the shop (16 GB,
 * 32 GB) as chips, each opening the shop filtered by it; `trade_in` the
 * trade-in estimator (the device, its storage and its grade, then what it
 * is worth, sent to the shop as a request); `pc_builder` Build your PC, its
 * parts in order and a button that starts it. An app before them skips them.
 */
export const STUDIO_TECH_TYPES = ["spec_table", "compare", "spec_filter", "trade_in", "pc_builder"] as const;
export const STUDIO_PREMIUM_CONTENT_TYPES = ["testimonials", "pricing", "stats", "progress", "timeline", "bento", "badge_text", "cta_bar"] as const;
/** 129.16 A person's or a place's card: its cover, avatar, name and role, then what it holds (badges, two buttons), then its social links. */
export const STUDIO_PREMIUM_CARD_TYPES = ["profile_card"] as const;
// ——— end 129.11–129.20 ———
/**
 * 209 Elements a shop type needs and any app can use: `size_finder` (the
 * person chooses the child's age, or the first column of the shop's size
 * chart, and sees the size that fits with its measures and a button to the
 * shop), `swatches` (a row of colour swatches, a shade finder: its entries
 * the shades, each a colour, a name and a line; the one tapped shows its
 * words and the button) and `quiz` (a few questions of 2 to 6 answers each,
 * one at a time; each answer counts for the result in its place, and the
 * result with the most is shown with its words and its button: "Know your
 * skin type", a gift finder).
 */
export const STUDIO_SHOP_HELPER_TYPES = ["size_finder", "swatches", "quiz"] as const;
/**
 * 228 The product page's elements, bound to the product a Studio page drawn
 * for the product screen (`StudioPage.screen` `product`) is opened on: its
 * photos, name, price, choices (sizes, colours, shades), quantity, Add to
 * cart and Buy now, description, specs, reviews, the products that go with
 * it, and delivery and returns. Each has its looks (`StudioNode.product_part`).
 * Anywhere else (a home) the app draws nothing for them; an app before them
 * skips them, and shows its own product screen.
 */
export const STUDIO_PRODUCT_TYPES = [
  "product_gallery",
  "product_title",
  "product_price",
  "product_variants",
  "product_quantity",
  "product_buy",
  "product_description",
  "product_specs",
  "product_reviews",
  "product_related",
  "product_delivery",
] as const;
export type StudioProductType = (typeof STUDIO_PRODUCT_TYPES)[number];
/** 228 The looks each product element can take; the first is what it starts as. */
export const STUDIO_PRODUCT_LOOKS = {
  // A full-bleed pager, an inset card, a photo with its thumbnails under it, the photos one under the other.
  // 313 And the flower looks' frames, the photo without its plain backdrop: on a petal, in circles, in a glass frame, in an arch.
  product_gallery: ["pager", "card", "thumbs", "stacked", "petal", "orbit", "glass", "arch"],
  // The name alone, or with its stars and how many rated it.
  // 313 `accent`: as `rating`, its last word in the part's colour.
  product_title: ["plain", "rating", "accent"],
  // Its price; "From" the lowest of its sizes; the sale's price with the one before it struck through and the share off.
  product_price: ["single", "from", "sale"],
  // The options as chips, as colour swatches, or as a grid of equal cells (sizes).
  product_variants: ["chips", "swatches", "grid"],
  // Its words and − / + beside them, or a pill of − n + alone.
  product_quantity: ["stepper", "pill"],
  // Add to cart; Add to cart and Buy now side by side; the price beside Add to cart.
  // 313 `bar`: one capsule with the words and the price, a + at its end.
  product_buy: ["cart", "buy_now", "price", "bar"],
  // Its words open, or under a title that opens them.
  product_description: ["plain", "accordion"],
  // Its specs and facts as a table of two columns, or as a list of lines; 228.8 its size (W × D × H) as the headline figure.
  product_specs: ["table", "list", "dimensions"],
  // The rating and the count with a link to the reviews, or the bars of each star, its customers' photos and first reviews.
  product_reviews: ["summary", "bars"],
  // The products as a row that slides, or a grid of two.
  product_related: ["carousel", "grid"],
  // Lines with an icon each, or a card of them.
  product_delivery: ["rows", "card"],
} as const satisfies Record<StudioProductType, readonly string[]>;
/** 228 What the related products element shows: the shop's "You may also like", or Complete the look (a piece of each other main category). */
/** 313 `addons`: the gift add-ons offered with it, ticked to go in the cart with it. */
export const STUDIO_PRODUCT_RELATED = ["related", "complete_look", "addons"] as const;
/** 228 For the product page's elements (`STUDIO_PRODUCT_TYPES`): their look and options. */
export interface StudioProductPart {
  look?: string;
  /** For `product_related`: which products. */
  related?: (typeof STUDIO_PRODUCT_RELATED)[number];
  /** For `product_specs` the rows shown, for `product_related` the products: 1 to 40; missing, all. */
  rows?: number;
  /** Its highlights' colour (the chosen chip, the price, the button); missing, the app's main colour. */
  accent?: string | null;
  /** In dark mode; missing, `accent`. */
  dark_accent?: string | null;
  /** For `product_gallery`: its corners (the card's, the thumbnails'), 0 to 40. */
  radius?: number;
}
/** 228 The page screen of the product page: not a screen a button opens (it needs its product), so not in `SCREENS`. */
export const STUDIO_PRODUCT_SCREEN = "product" as const;
/** 103R Yallapp Studio: the elements of a page and what they can be (`StudioNode` in the app API). */
/**
 * 129.4 and 129.7 Premium banners that hold what lies over them, as a cover
 * does: a muted looping video (`video_hero`) and a photo that moves slower
 * than the page (`parallax_banner`), each under its `scrim`.
 */
export const STUDIO_PREMIUM_BANNERS = ["video_hero", "parallax_banner"] as const;
export const STUDIO_LAYOUT_TYPES = ["row", "column", "stack", "grid", "slider", "spacer", "accordion", "tabs", ...STUDIO_COVER_TYPES, ...STUDIO_PREMIUM_BANNERS, ...STUDIO_PREMIUM_CARD_TYPES] as const;
/**
 * 311 The store looks with living scenes the app draws itself (mobile/lib/modules/shared/pages/looks), and their scenes:
 * `hero` the home's first screen, `shop` and `cart` the shop's and the bag's top, `product` the product page's stage,
 * `products` a list of products and `categories` the shop's categories, each as the look draws them.
 */
export const STORE_LOOKS = ["sabgha", "asli", "bayt", "dolab", "koshk", "malaab", "tarzi"] as const;
export type StoreLook = (typeof STORE_LOOKS)[number];
export const LOOK_SCENES = ["hero", "shop", "cart", "product", "products", "categories"] as const;
export type LookScene = (typeof LOOK_SCENES)[number];
export const LOOK_SCENE_COUNT = { min: 1, max: 12 } as const;
export interface StudioLookScene {
  look: StoreLook;
  scene: LookScene;
  /** The product on the stage; missing, the shop's own first with colours. */
  product_id?: number;
  /** For `products`: one category's only. */
  category_id?: number;
  /** For `products` and `categories`: the most it shows; missing, 8. */
  count?: number;
}

export const STUDIO_CONTENT_TYPES = [
  "text",
  "image",
  "button",
  "icon",
  "items",
  "categories",
  "video",
  "form",
  "map",
  "ratings",
  "search",
  "divider",
  "countdown",
  "bullets",
  "coupon",
  "market",
  "learning",
  "live_status",
  "school",
  ...STUDIO_LIVE_TYPES,
  // 129 Premium motion & media (stories, a ticker, a gallery, before and after).
  "stories",
  "marquee",
  "gallery",
  "before_after",
  // 129.1 A bar of segments (a course's lessons, a story's progress).
  "segments",
  // 129.11–129.20 Premium content, trust and commerce.
  ...STUDIO_PREMIUM_CONTENT_TYPES,
  // 131 A flash sale: its products at their sale price with a live countdown and a stock bar.
  "flash_sale",
  // 208 The shop's size chart (Store › Delivery & offers › Clothes), as a table.
  "size_chart",
  // 209 The size finder (the age chosen, the size of the shop's chart that fits), shade swatches and a quiz.
  ...STUDIO_SHOP_HELPER_TYPES,
  // 210 The shop's next delivery days and times to pick (and its assembly), kept for the checkout.
  "delivery_slots",
  // 211 An electronics shop's parts (`StudioTech`): a product's specs as a table, two or three products compared,
  // the shop filtered by a spec, the trade-in estimator and Build your PC.
  ...STUDIO_TECH_TYPES,
  // 289 A store's boutiques (its vendors): cards in a rail or a grid, or their logos, each opening the boutique.
  "boutiques",
  // 289.15 The shop's spin wheel as a banner (its `text` the title), opening the wheel's screen; hidden while the wheel isn't open.
  "spin_wheel",
  // 289.17 The shop's live shopping as a banner (its `text` the title): "Live now" or the next live's time, opening the live; hidden while there's none.
  "live_shopping",
  // 311 A living scene of a store look (`look_scene`): the home's, the shop's, the bag's or the product page's top, its products or its categories.
  "look_scene",
  // 212 The listing filters: the shop's sizes (or colours) as chips opening the shop filtered, and its Filters.
  "listing_filters",
  // 313 The flower looks' gift sentence ("Flowers for Nadia, to say I love you, in Cairo, today"), its card and its bar.
  "gift_sentence",
  // 228 The product page's elements, bound to the product it is opened on.
  ...STUDIO_PRODUCT_TYPES,
] as const;
export const STUDIO_NODE_TYPES = [...STUDIO_LAYOUT_TYPES, ...STUDIO_CONTENT_TYPES] as const;
/** 120 `title`: the page's title and its buttons, for the pages after the first. */
/** 123 `greeting`: today's date over a greeting with the person's first name, the buttons beside it. */
export const STUDIO_HEADER_TYPES = ["logo_center", "title_search", "logo_actions", "transparent", "title", "greeting"] as const;
export const STUDIO_HEADER_BUTTONS = ["menu", "search", "cart", "notifications", "chat", "account"] as const;
// ——— 130.20 Premium chrome: the premium page headers ———
/**
 * 130.20 A header's premium style (`StudioHeader.style`): `large` a big title that collapses into a compact bar on
 * scroll, `glass` a frosted bar the page scrolls under, `photo` a photo (or the brand's gradient) cover with a shade
 * and the title that collapses, `brand` the logo or the app's name in the middle between round glass buttons,
 * `search` the title and a search pill. Its buttons are round glass buttons (the bell with a dot while something is
 * unread, the person's photo for the account) and a page opened over the tabs has a round glass back button.
 * Missing, the header is drawn by its `type` exactly as before.
 */
/**
 * 131.21 `petal` (Leqaa's signature, for every app): a soft wash of the main and second colours (or `image_url` under a
 * soft shade) with a curved petal edge at its foot, a fine floral line, the logo or the app's name as a centred wordmark
 * between round glass buttons and the line under it; it folds into a compact bar with the title in the middle.
 */
export const STUDIO_HEADER_STYLES = ["large", "glass", "photo", "brand", "search", "petal", "masthead", "band"] as const;
export type StudioHeaderStyle = (typeof STUDIO_HEADER_STYLES)[number];
// ——— end 130.20 premium chrome ———
export const STUDIO_ALIGNS = ["start", "center", "end", "between", "around"] as const;
export const STUDIO_CROSS = ["start", "center", "end", "stretch"] as const;
export const STUDIO_TEXT_ALIGNS = ["start", "center", "end"] as const;
export const STUDIO_PINS = ["none", "top", "bottom"] as const;
// 258 `soft`: a wide, very light shadow under a card, by day only (Bedo Pro's cards).
export const STUDIO_SHADOWS = ["none", "light", "medium", "strong", "soft"] as const;
export const STUDIO_FITS = ["cover", "contain"] as const;
export const STUDIO_FONT_WEIGHTS = [300, 400, 500, 600, 700, 800, 900] as const;
export const STUDIO_BINDS = [
  "title",
  "subtitle",
  "image",
  "price",
  "badge",
  // 128.8 An entry's rating (a course's): the element's own text, a star and the rating; nothing without one.
  "rating",
  // 131 A product's sale: the share off ("−20%"), and its price before it struck through; nothing when it isn't on sale.
  "sale",
  "was_price",
  // 258 B An entry's first category (a course's PART 2), and shown only when the student is enrolled ("Enrolled" as text).
  "tag",
  "enrolled",
  // 258 B A course's short line under its name (its format).
  "line",
  // 289.14 A product's "Buy X, get Y" offer ("Buy 2, get 1 free"); nothing without one.
  "offer",
  // 289.16 A product's group deal ("Group price ₺350"); nothing without one.
  "group_price",
] as const;
export const STUDIO_ENTERS = ["none", "fade", "slide_up", "slide_down", "slide_start", "slide_end", "zoom"] as const;
export const STUDIO_PRESSES = ["none", "shrink", "bounce"] as const;
export const STUDIO_LOOPS = ["none", "pulse", "float", "shake"] as const;
export const STUDIO_PLATFORMS = ["android", "ios"] as const;
export const STUDIO_VISIBILITY = ["everyone", "signed_in", "signed_out"] as const;
/** 112.4 How a slider shows where it is: dots under it, lines filling over it (stories), or "2 / 5" over it. */
export const STUDIO_INDICATORS = ["dots", "progress", "count"] as const;
// ——— 129.1–129.8 Premium motion & media ———
/** 129.1 A Studio slider's indicators: the block's, and `pill`, the dots in a frosted pill over the slides' foot. */
export const STUDIO_SLIDER_INDICATORS = [...STUDIO_INDICATORS, "pill"] as const;
/** 129 The premium content elements: a row of stories (129.2). */
export const STUDIO_PREMIUM_MOTION_CONTENT = ["stories", "marquee", "gallery", "before_after"] as const;
/**
 * 129.5 How a gallery lays out its photos: `masonry` in columns of
 * different heights, `bento` a big tile beside two small ones over a wide
 * one, `filmstrip` tall tiles in a row that scrolls sideways.
 */
export const STUDIO_GALLERY_LAYOUTS = ["masonry", "bento", "filmstrip"] as const;
/** 129.5 For `gallery`: its layout, its tiles' corners and whether their captions show over them; a tap opens them full screen. */
export interface StudioGallery {
  layout: (typeof STUDIO_GALLERY_LAYOUTS)[number];
  /** 0 to 40; missing, 16. */
  radius?: number;
  captions?: boolean;
}
/** 129.2 How a story's ring is drawn: the second colour into the main one until seen (`auto`), always lit (`highlight`, an offer), quiet (`plain`) or dashed (a tile for all of them). */
export const STUDIO_STORY_RINGS = ["auto", "highlight", "plain", "dashed"] as const;
/**
 * 129.2 One story: a slide (its photo, title, line over the photo and link)
 * and how its round photo is drawn: its ring, the ring's colour, and without
 * a photo a colour with a short `label` (initials) or an `icon`. A story
 * without a photo that has a link opens the link instead of the stories.
 */
export interface StudioStory extends Slide {
  ring?: (typeof STUDIO_STORY_RINGS)[number];
  ring_color?: string;
  color?: string;
  label?: string;
  icon?: string;
  // 165 Served from Dashboard › Stories only (the ring's name is `heading`), shown by the story viewer of apps from release 9.
  /** The small line over the story's title. */
  kicker?: string;
  /** The story's title in the viewer (`heading` is the ring's name). */
  title?: string;
  /** Its line under the title. */
  line?: string;
  /** Its button's words (older apps: "Open"). */
  button_label?: string;
  /** Its video (older apps show its photo). */
  video_url?: string;
}

/**
 * 165 Where a story element's stories come from: Dashboard › Stories
 * (`dashboard`, served into it in the language asked for) or as designed
 * in Studio (`studio`). Missing: as designed, except the flower shop's
 * occasions (Leqaa's template, lib/stories/elements.ts), from the dashboard.
 */
export const STORIES_SOURCES = ["dashboard", "studio"] as const;
export type StoriesSource = (typeof STORIES_SOURCES)[number];
/** 165 What a part of a story's slide (or chip) shows of each story: its kicker, title, line, ring name, icon or button. */
export const STORY_PARTS = ["kicker", "title", "line", "ring", "icon", "button"] as const;
export type StoryPart = (typeof STORY_PARTS)[number];
/** 129.5 A gallery's photo; with a link, a tap opens it instead of the full-screen viewer. */
export interface StudioPhoto extends GalleryImage {
  action?: Action;
}
/** 129.5 How a gallery's captions sit over its photos: on a shade at their foot, or in a frosted pill. */
export const STUDIO_CAPTION_STYLES = ["shade", "pill"] as const;
/**
 * 129.1 Where a slider's lines, dots or pill sit (`at` its top or foot,
 * `inset` from that edge), their colour, and "1/3" or "01/03" beside them.
 */
export interface StudioIndicatorLook {
  at?: "top" | "bottom";
  inset?: number;
  color?: string;
  count?: "plain" | "padded";
}
/**
 * 129.1 For `segments`: a bar of `count` segments, `done` of them filled
 * and the next one filled by `part` (0 to 1), `height` tall; with
 * `source: course`, the app fills it from the signed-in student's course in
 * progress (its lessons, the ones done) and leaves it out without one.
 */
export interface StudioSegments {
  count?: number;
  done?: number;
  part?: number;
  height?: number;
  source?: "course";
}
/** 129 The elements whose photo can grow slowly (Ken Burns): in a slider its open slide's; elsewhere again and again. */
export const STUDIO_KEN_BURNS_TYPES = ["slider", "photo_hero", "image", "video_hero", "parallax_banner"] as const;
/** 130.61 A photo's tone: `mono` its colours drained to black and white (under its own shade, a duotone with the shade's colour). */
export const STUDIO_TONES = ["mono"] as const;
export type StudioTone = (typeof STUDIO_TONES)[number];
/** 130.61 The elements whose photo can take a tone: a picture (a card's bound picture too), a photo hero and a parallax banner. */
export const STUDIO_TONE_TYPES = ["image", "photo_hero", "parallax_banner"] as const;
/** 129 Their bounds. */
export const STUDIO_PREMIUM_LIMITS = { stories: 20, storyTitle: 40, storyLine: 120, ringMin: 52, ringMax: 96, images: 30, caption: 120, speedMin: 10, speedMax: 200, logoMin: 16, logoMax: 120 } as const;
/** 129.3 Which way a ticker runs: toward the start (the left in English, the right in Arabic) or the end. */
export const STUDIO_MARQUEE_DIRECTIONS = ["start", "end"] as const;
/**
 * 129.3 For `marquee`: an endless ticker of its `text`'s lines and its
 * `images` (logos, photos), `speed` points a second toward `direction`;
 * held still while pressed unless `pause_on_press` is false; `size` is
 * how tall its pictures are. Still on phones that reduce motion.
 */
export interface StudioMarquee {
  speed?: number;
  direction?: (typeof STUDIO_MARQUEE_DIRECTIONS)[number];
  pause_on_press?: boolean;
  size?: number;
  /** A band turned this many degrees (-8 to 8), reaching past the screen's sides. */
  tilt?: number;
  /** A small dot between its words when it has no icon. */
  dot?: boolean;
  /** Each word in an outlined pill (routes, tags). */
  chips?: boolean;
}
/** 129.2 For `stories`: how big each round photo is, 52 to 96; missing, 68. */
export interface StudioStories {
  size?: number;
}
// ——— end 129 premium motion & media ———
/** 112.4 How a categories element draws them: chips, tiles, pictures in a grid, or round pictures in a row. */
/** 208 `rows`: the category menu, each main category a row of cards that slides (its own card first, "All …", then its sub-categories). */
export const STUDIO_CATEGORY_STYLES = ["chips", "tiles", "pictures", "circles", "rows"] as const;
/**
 * 208 How the category menu (`rows`) draws its rows: `lead` a tall card of
 * the main category first (its number, name, count and an arrow over its
 * photo) then each sub-category's photo with its name under it; `label` the
 * main category's number, name and count over the row, "All" on its first
 * card, each card its photo with its name over it.
 */
export const STUDIO_CATEGORY_MENU_LOOKS = ["lead", "label"] as const;
export interface StudioCategoryMenu {
  look?: (typeof STUDIO_CATEGORY_MENU_LOOKS)[number];
  /** Each main category's number (01, 02…); false: none. */
  numbers?: boolean;
  /** Each card's corners, 0 to 40; missing, 18. */
  radius?: number;
}
/**
 * 211 What a tech element shows (`STUDIO_TECH_TYPES`).
 * - `spec_table`: `ids` its product (one), else the shop's first featured
 *   product with specs; `rows` at most (missing, all; for `compare` the
 *   specs compared, for `spec_filter` the values shown).
 * - `compare`: `ids` two or three products, else the first two featured
 *   products with specs of `category_id` (or the shop); the specs they
 *   share first.
 * - `spec_filter`: `spec` the spec it filters by (a key of lib/selling/
 *   specs.ts), of `category_id`'s products or the shop's.
 * - `trade_in`: `look` `card` (a card that opens the estimator) or `full`
 *   (the estimator itself); nothing until the shop takes trade-ins.
 * - `pc_builder`: the parts in order and a start button; nothing until the
 *   shop has Build your PC.
 * `accent`: the highlights' colour; missing, the app's main colour.
 */
export const STUDIO_TRADE_IN_LOOKS = ["card", "full"] as const;
export interface StudioTech {
  ids?: string[];
  category_id?: string | null;
  rows?: number;
  spec?: string | null;
  look?: (typeof STUDIO_TRADE_IN_LOOKS)[number];
  accent?: string | null;
}
/** 211 A product as the tech elements get it, with its specs in the page's language. */
export interface StudioTechProduct {
  id: string;
  title: string;
  image_url: string | null;
  price: string;
  was_price: string | null;
  specs: { key: string | null; label: string; value: string }[];
}
/** 211 What the servers fill in a tech element: its products (`spec_table` one, `compare` two or three) or its spec's values with how many products have each (`spec_filter`). */
export interface StudioTechServed {
  products?: StudioTechProduct[];
  spec?: { key: string; label: string; values: { value: string; count: number }[] };
}

/**
 * 174.1 Studio's "Pill" corners: fully rounded. Every renderer (the canvas's
 * CSS, the app's rounded rectangles) caps corners at half the element's side,
 * so the largest corners the server accepts draw a pill on any element up to
 * 1000 px high. Older editors stored 999, above the limit; the page checker
 * brings any larger corners down to this value instead of refusing the save.
 */
export const STUDIO_PILL_RADIUS = 500;
export const STUDIO_LIMITS = {
  maxNodes: 600,
  maxDepth: 12,
  maxChildren: 60,
  maxSize: 4000,
  maxSide: 400,
  maxGap: 200,
  maxRadius: STUDIO_PILL_RADIUS,
  maxBorder: 20,
  minFont: 8,
  maxFont: 120,
  textChars: 2000,
  nameChars: 80,
  maxColumns: 6,
  maxFormFields: 10,
  /** 112.4 A coupon's code. */
  codeChars: 40,
  /** 107.3 A question's or a tab's name. */
  titleChars: 120,
  /** The whole page as JSON. */
  maxBytes: 200 * 1024,
} as const;
/** 101 The header of the pages in the bottom tabs, and the buttons it can have. */
export const HEADER_LAYOUTS = ["title", "centered", "logo", "search"] as const;
export const HEADER_ICONS = ["search", "cart", "notifications", "chat", "account"] as const;
export const MAX_HEADER_ICONS = 4;
/** 43 The languages Yallapp ships its own translations in; an app can offer any of `LOCALES` (lib/i18n/locales.ts). */
export const LANGUAGE_CODES = BUILT_IN_LANGUAGES;
export const ITEM_SOURCES = ["courses", "products", "services", "posts", "listings", "articles", "events", "campaigns", "delivery_services", "restaurants", "vehicle_types", "school_news", "bundles", "hotels", "showroom_cars", "realty_projects", "home_services"] as const;
export const BLOCK_TYPES = [
  "banner",
  "text",
  "image",
  "video",
  "button",
  "items",
  "categories",
  "search",
  "continue_learning",
  "embed",
  "spacer",
  // 33 More blocks.
  "slider",
  "quick_links",
  "testimonials",
  "faq",
  "countdown",
  "contact",
  "hours",
  "social",
  "team",
  "stats",
  "notice",
  // 99.4
  "cards",
  "gallery",
  "map",
  "divider",
  "form",
] as const;
export const VISIBILITIES = ["everyone", "signed_in", "signed_out"] as const;
/** 167 `sign_out`: Studio's Sign out element, asked first, then signed out (the app's account ends with it too). */
export const ACTION_TYPES = ["page", "screen", "course", "item", "url", "sign_out"] as const;
export const SCREENS = [
  "courses",
  "my_courses",
  "search",
  "favorites",
  "messages",
  "account",
  "settings",
  "notifications",
  "cart",
  "orders",
  "services",
  "appointments",
  "articles",
  "bookmarks",
  "classes",
  "memberships",
  // 28 Events & tickets
  "events",
  "tickets",
  "campaigns",
  "my_donations",
  // 104 Delivery and courier companies
  "send_parcel",
  "shipments",
  "courier",
  // 105.1 Food delivery from many restaurants
  "restaurants",
  "food_orders",
  "restaurant",
  // 115 A marketplace's delivery club, with the member's benefits (its Club tab).
  "club",
  // 105.2 Ride hailing
  "ride",
  "my_rides",
  "driver",
  // 105.3 Academies with many teachers
  "teachers",
  "teacher",
  // 105.4 Schools
  "school",
  "classroom",
  // 126 Travel: Explore, the hotels' and flights' searches, the trips, saved hotels and price alerts.
  "explore",
  "stays",
  "flights",
  "trips",
  "saved",
  "price_alerts",
  // 235 A community in the client's app: the feed, Q&A, groups, the member's profile and member-to-member messages ("messages" is the business chat).
  "community_feed",
  "community_questions",
  "community_groups",
  "community_profile",
  "community_messages",
  // 260 A car showroom: its cars (for sale and for rent), the cars for rent, selling your car to it, saved cars and the person's own (rentals, test drives, cars offered, inquiries).
  "showroom_cars",
  "showroom_rent",
  "showroom_sell",
  "showroom_saved",
  "my_showroom",
  // 310 A real estate company: its projects and properties, the search of its homes, the homes a person kept, and their own visits and contracts.
  "realty_home",
  "realty_search",
  "realty_saved",
  "my_realty",
  // 331 Home services: every service with who is nearest, the person's requests, and a professional's work.
  "hs_home",
  "hs_orders",
  "hs_work",
] as const;
/**
 * 120 The app's screens a Studio page can be drawn around (`StudioPage.screen`):
 * every screen but the ones that open one thing (a restaurant, a teacher, a class).
 */
/**
 * 228 And `product`: the product page, drawn for every product the app opens
 * and bound to it, in place of the app's own product screen (a store's).
 */
export const STUDIO_PAGE_SCREENS: readonly (ScreenName | typeof STUDIO_PRODUCT_SCREEN)[] = [...SCREENS.filter((s) => s !== "restaurant" && s !== "teacher" && s !== "classroom"), STUDIO_PRODUCT_SCREEN];
export type StudioPageScreen = (typeof SCREENS)[number] | typeof STUDIO_PRODUCT_SCREEN;
export const ITEMS_LAYOUTS = ["carousel", "grid", "list"] as const;
export const ITEMS_SORTS = ["newest", "popular", "price_asc", "price_desc"] as const;
export const BUTTON_STYLES = ["filled", "outlined", "text"] as const;
export const CATEGORY_STYLES = ["chips", "tiles"] as const;
export const SPACER_SIZES = ["small", "medium", "large"] as const;
/** 1.6 A slider's shapes (width over height): 16:9, 4:3 and square; missing, the design's own. */
export const SLIDER_RATIOS = [1.78, 1.33, 1] as const;
/** 1.6 Seconds a slider waits before it moves on: from 2 to 10, 5 when not chosen. */
export const SLIDER_SECONDS = { min: 2, max: 10, default: 5 } as const;
// 33
export const QUICK_LINK_STYLES = ["grid", "row"] as const;
export const NOTICE_TONES = ["info", "success", "warning"] as const;
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
// 82.5 A block's look within the brand.
export const BLOCK_BACKGROUNDS = ["none", "tint", "primary", "secondary", "surface"] as const;
export const BLOCK_SPACINGS = ["none", "small", "medium", "large"] as const;
export type BlockBackground = (typeof BLOCK_BACKGROUNDS)[number];
export type BlockSpacing = (typeof BLOCK_SPACINGS)[number];

// 99.3 More of a block's look, and a page's background.
export const BLOCK_ALIGNS = ["start", "center", "end"] as const;
export const BLOCK_TEXT_SIZES = ["small", "medium", "large"] as const;
export const BLOCK_CORNERS = ["app", "sharp", "round"] as const;
export const IMAGE_FITS = ["cover", "contain"] as const;
export const PAGE_BACKGROUNDS = ["none", "tint", "surface"] as const;
export const SHOW_PLATFORMS = ["android", "ios"] as const;
export type BlockAlign = (typeof BLOCK_ALIGNS)[number];
export type BlockTextSize = (typeof BLOCK_TEXT_SIZES)[number];
export type BlockCorners = (typeof BLOCK_CORNERS)[number];
export type ImageFit = (typeof IMAGE_FITS)[number];
export type PageBackground = (typeof PAGE_BACKGROUNDS)[number];

/** 82.5 `BlockLook` in the app API; 99.3 the fields after `spacing` are left out when usual. */
export interface BlockLook {
  background: BlockBackground;
  spacing: BlockSpacing;
  align?: BlockAlign;
  text_size?: BlockTextSize;
  corners?: BlockCorners;
  image_fit?: ImageFit;
}

/** 99.3 When a block shows (`LayoutBlock.show` in the platform API); servers leave it out otherwise. */
export interface BlockShow {
  from?: string | null;
  until?: string | null;
  platforms?: (typeof SHOW_PLATFORMS)[number][] | null;
  languages?: LanguageCode[] | null;
}

export const SOCIAL_NETWORKS = ["instagram", "facebook", "x", "tiktok", "youtube", "linkedin", "snapchat", "telegram", "whatsapp_channel"] as const;

export type AppTemplateName = (typeof APP_TEMPLATES)[number];
export type ThemeMode = (typeof THEME_MODES)[number];
export type Corners = (typeof CORNERS)[number];
export type LookMode = (typeof LOOK_MODES)[number];

/**
 * 97.3 The look made from a Figma file, kept apart from the standard look
 * (`appearance`): choosing one never changes the other. In the draft until
 * published, like everything in the layout.
 */
export interface FigmaLook {
  /** #RRGGBB */
  primary_color: string;
  secondary_color: string | null;
  /** A free font or one of the app's own; null: the bundled default. */
  font_family: string | null;
  arabic_font?: string;
  corners: Corners;
  /** An asset (the file's logo), or none. */
  logo_asset_id: string | null;
  /** Pictures from the file, offered in the editor's picture pickers. */
  pictures: FigmaPicture[];
  /** Where it came from: exported files, or (97.4) the file's link. */
  source: { kind: "files" | "link"; name: string; imported_at: string };
}

export interface FigmaPicture {
  asset_id: string;
  name: string;
}
export type CardStyle = (typeof CARD_STYLES)[number];
export type StudioNodeType = (typeof STUDIO_NODE_TYPES)[number];
export type StudioLayoutType = (typeof STUDIO_LAYOUT_TYPES)[number];
export type StudioHeaderType = (typeof STUDIO_HEADER_TYPES)[number];
/** 304 `language` is only served, never saved (lib/pages/language-switch.ts). */
export type StudioHeaderButton = (typeof STUDIO_HEADER_BUTTONS)[number] | "language";
export type StudioAlign = (typeof STUDIO_ALIGNS)[number];
export type StudioCross = (typeof STUDIO_CROSS)[number];
export type StudioTextAlign = (typeof STUDIO_TEXT_ALIGNS)[number];
export type StudioShadow = (typeof STUDIO_SHADOWS)[number];
export type StudioFit = (typeof STUDIO_FITS)[number];
export type StudioFontWeight = (typeof STUDIO_FONT_WEIGHTS)[number];
export type StudioBind = (typeof STUDIO_BINDS)[number];
export type HeaderLayout = (typeof HEADER_LAYOUTS)[number];
export type HeaderIcon = (typeof HEADER_ICONS)[number];
/** 43 A language code from `LOCALES` ("en", "ar", "fr", "fil"). */
export type LanguageCode = string;
export type ItemSource = (typeof ITEM_SOURCES)[number];
export type BlockType = (typeof BLOCK_TYPES)[number];
export type Visibility = (typeof VISIBILITIES)[number];
export type ScreenName = (typeof SCREENS)[number];
export type ItemsSort = (typeof ITEMS_SORTS)[number];
export type Weekday = (typeof WEEKDAYS)[number];
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];
export type NoticeTone = (typeof NOTICE_TONES)[number];

/** Each language's name in English, for the dashboard. */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = Object.fromEntries(LOCALES.map((l) => [l.code, l.name]));
/** Languages written right to left. */
export const RTL_LANGUAGES: readonly LanguageCode[] = RTL_CODES;

/** `Appearance` in the app API. */
export interface Appearance {
  template: AppTemplateName;
  theme_mode: ThemeMode;
  user_can_change_mode: boolean;
  secondary_color: string | null;
  /** One of the fonts bundled with the app: with `font_family`, the one shown until that font is on the phone. */
  font: AppFont;
  /** 97.1 Any free font (lib/fonts/catalog.ts) the app downloads; missing: `font`. */
  font_family?: string;
  /** 97.1 The font of the app's Arabic text (a free font that draws Arabic); missing: Readex Pro, bundled. */
  arabic_font?: string;
  /** 97.1 Added when served, never stored: the files of `font_family` and `arabic_font`. */
  font_files?: FontFile[];
  arabic_font_files?: FontFile[];
  /**
   * 224.10 Added when served, never stored: the other free fonts the
   * project's Studio pages name on their elements (a heading's display face),
   * each with its files, at most `PAGE_FONTS_MAX`, in the order the pages
   * first use them. The app downloads them as it does `font_family`.
   */
  page_fonts?: { family: string; files: FontFile[] }[];
  /** 97.3 Served only, in the Figma look: the file's main color and logo, over Config.branding's. */
  primary_color?: string;
  logo_url?: string;
  corners: Corners;
  cards: CardStyle;
  /** 101 The header of the pages in the bottom tabs; missing: the template's. */
  header?: AppHeader;
  /** 131.29 The background by night on every screen (#RRGGBB); missing: the app's own dark one. */
  dark_background?: string;
  /** 131.29 The cards and bars by night; missing: a little lighter than `dark_background`. */
  dark_surface?: string;
  /** 258 B The background by day on every screen (#RRGGBB), the lines, tracks and fields mixed from it; missing: the app's own. */
  light_background?: string;
  /** 258 B The cards and bars by day; missing: white. */
  light_surface?: string;
  /** 258 B Links and quiet highlights by day (Enrolled, Show), when the page has its own colours; missing: from the second colour. */
  light_link?: string;
}

/** 101 `AppHeader` in the app API: its layout and its buttons, from the start. */
export interface AppHeader {
  layout: HeaderLayout;
  icons: HeaderIcon[];
}

/** 101 A header with its buttons, in the order given. */
export function appHeader(layout: HeaderLayout, buttons: HeaderIcon[]): AppHeader {
  return { layout, icons: buttons };
}

/** `Languages` in the app API. */
export interface Languages {
  default: LanguageCode;
  /** Always includes the default; 43 in the owner's order. */
  available: LanguageCode[];
  /** 43 `AppLanguage` for each available language: added when served, never stored. */
  list?: AppLanguage[];
}

/** 43 `AppLanguage` in the app API: a language's names, direction and the owner's interface strings for it. */
export interface AppLanguage {
  code: LanguageCode;
  name: string;
  native_name: string;
  direction: "ltr" | "rtl";
  /** Where the app gets the owner's interface strings; null without any. */
  strings: { url: string; version: string } | null;
}

/** Texts in other languages: language code, then field name. */
export type Translations = Record<LanguageCode, Record<string, string>>;

/**
 * 156 The key in `Translations` that names, per language, the fields the
 * owner wrote by hand ("text title"): kept even when they are one of the
 * template's words (lib/pages/template-translations.ts). Never a language.
 */
export const OWN_TRANSLATIONS = "_own";

/** 43 The owner's interface strings: language code, then the app's string key (mobile/lib/l10n). */
export type InterfaceStrings = Record<LanguageCode, Record<string, string>>;

/** `Action` in the app API. */
export interface Action {
  type: (typeof ACTION_TYPES)[number];
  page_slug?: string | null;
  screen?: ScreenName | null;
  /**
   * 157 For `screen` (the shop's search): opens it filtered to this category
   * of the shop. Sent by hosted `GET /pages` for a template's lists of the
   * shop's categories (lib/studio/shop-categories.ts), never saved.
   * 165 With the shop's screen (`courses`): the shop opened on this
   * category (or collection) of the store, saved with a story's button in
   * Dashboard › Stories; older apps open the shop.
   */
  category_id?: string | null;
  /**
   * 179.6 With `screen` `teachers`: opens this teacher's page (one of the
   * academy's, by its ID). Sent by hosted `GET /pages` on Rawaq's faculty
   * (lib/teachers/faculty.ts); apps that don't know it open the Teachers list.
   */
  teacher_id?: number | null;
  course_id?: number | null;
  item?: { source: ItemSource; id: string } | null;
  url?: string | null;
  open_in?: "in_app" | "browser";
  /** 122 A web page opened in the app (`url`, `in_app`): as a tab, the page alone, its site's header and footer hidden. */
  web?: WebPageLook;
  /**
   * 162 A store's screen action (the shop, `search`) that opens Build your
   * bouquet when the store has it set up (`StoreConfig.bouquet`); else, and
   * in an older app, its screen. 304 `language`, on `settings`: the app's
   * languages; only served, never saved (lib/pages/language-switch.ts).
   */
  flow?: (typeof ACTION_FLOWS)[number] | "language";
}

/** 162 What a screen action may open first, when the app can: Build your bouquet. */
/** 211 Or the trade-in estimator, or Build your PC, when the shop has it set up (`StoreConfig.trade_in`, `pc_builder`). */
export const ACTION_FLOWS = ["bouquet", "trade_in", "pc_builder"] as const;

/**
 * 122 How the app shows a web page in it (`Action.web`): with no address bar
 * and the link never shown; the site's own header and footer hidden, and
 * anything else the owner names (CSS selectors); the site's links opened in
 * the app too. Missing, the page as it is.
 */
export interface WebPageLook {
  hide_header?: boolean;
  hide_footer?: boolean;
  /** CSS selectors, comma separated, of more parts to hide (`.newsletter, #cookie-banner`). */
  hide?: string | null;
  /** The site's own links stay in the app; links to other sites open in the browser. */
  links_inside?: boolean;
}

/** 122 What the selectors a page hides may hold: a selector list, nothing that ends a rule. */
export const WEB_HIDE_PATTERN = /^[A-Za-z0-9\s.#_\-:,>+~*\[\]="'()^$|]{1,300}$/;

/** What an `items` block lists (`LayoutBlock.query`). */
export interface ItemsQuery {
  category_id: string | null;
  featured: boolean;
  sort: (typeof ITEMS_SORTS)[number];
  limit: number;
  /** Hand-picked entries, in this order; overrides the other filters when not empty. */
  ids: string[];
  /** 112.4 Products on sale only; left out otherwise. */
  on_sale?: boolean;
  /** 209 Products at this price or under, in the shop's currency (as WooCommerce's `max_price`); left out otherwise. */
  max_price?: number;
}

// 33 Entries of a block's list, each with its own translations.

export interface Slide {
  image_url: string | null;
  heading: string | null;
  subheading: string | null;
  action: Action | null;
  translations?: Translations;
}

export interface QuickLink {
  icon: string;
  /** 82.5 The owner's own icon, shown instead of `icon`. */
  icon_url?: string | null;
  label: string;
  action: Action;
  translations?: Translations;
}

export interface Quote {
  text: string;
  name: string;
  role: string | null;
  photo_url: string | null;
  rating: number | null;
  translations?: Translations;
}

export interface FaqEntry {
  question: string;
  answer: string;
  translations?: Translations;
}

export interface Person {
  name: string;
  role: string | null;
  bio: string | null;
  photo_url: string | null;
  action: Action | null;
  translations?: Translations;
}

/** 99.4 A card of a `cards` block. */
export interface Card {
  title: string;
  text: string | null;
  image_url: string | null;
  action: Action | null;
  translations?: Translations;
}

/** 99.4 A photo of a `gallery` block. */
export interface GalleryImage {
  image_url: string;
  caption: string | null;
  translations?: Translations;
}

export const FORM_FIELD_KINDS = ["text", "long_text", "email", "phone", "number", "choice"] as const;
export const FORM_SEND_TO = ["email", "chat"] as const;
export const DIVIDER_STYLES = ["line", "dashed", "dots"] as const;
export const BLOCK_COLUMNS = [2, 3] as const;

/** 99.4 A field of a `form` block. */
export interface FormField {
  id: string;
  kind: (typeof FORM_FIELD_KINDS)[number];
  label: string;
  required: boolean;
  /** For `choice`, 2 to 10; else null. What the person picks is sent as it is here, whatever language they read. */
  options: string[] | null;
  translations?: Translations;
  /**
   * 318.5 The options in other languages: language code, then the option as
   * `options` has it. By its words and not its place, so an option moved or
   * changed later never reads as another.
   */
  option_translations?: Translations;
  /** 318.5 As the app gets it, in a language the options have words in: what each of `options` reads, in their order. Never saved. */
  option_labels?: string[];
}

export interface Stat {
  value: string;
  label: string;
  translations?: Translations;
}

/** An opening period: `closes` earlier than `opens` ends the next day. */
export interface HoursPeriod {
  day: Weekday;
  opens: string;
  closes: string;
}

export interface SocialProfile {
  network: SocialNetwork;
  url: string;
}

/**
 * A block as the dashboard stores it and the plugin receives it
 * (`LayoutBlock`): the app's `Block` without the parts filled in per request.
 */
export interface LayoutBlock {
  id: string;
  type: BlockType;
  visibility: Visibility;
  title?: string | null;
  translations?: Translations;
  /** 82.5 Background and spacing within the brand; missing: none and medium. */
  look?: BlockLook | null;
  /** 99.3 When it shows; missing: always. Never sent to apps. */
  show?: BlockShow | null;
  // banner, image
  image_url?: string;
  heading?: string | null;
  subheading?: string | null;
  aspect_ratio?: number | null;
  action?: Action | null;
  // text
  html?: string;
  // video, embed
  url?: string;
  poster_url?: string | null;
  height?: number | null;
  // button
  label?: string;
  icon?: string | null;
  style?: string;
  // items, categories, search
  source?: ItemSource;
  layout?: (typeof ITEMS_LAYOUTS)[number];
  see_all?: Action | null;
  query?: ItemsQuery;
  placeholder?: string;
  // spacer
  size?: (typeof SPACER_SIZES)[number];
  // 33 slider (and `aspect_ratio`: one of SLIDER_RATIOS)
  slides?: Slide[];
  auto_advance?: boolean;
  /** 1.6 How long each slide shows when it moves on its own, in ms (SLIDER_SECONDS); missing, 5 seconds. */
  interval_ms?: number;
  /** 1.6 How it shows where it is: dots under it, lines filling over it, or "2 / 5"; missing, dots. */
  indicator?: (typeof STUDIO_INDICATORS)[number];
  // quick_links (and `style`: grid or row)
  links?: QuickLink[];
  // testimonials
  quotes?: Quote[];
  // faq
  questions?: FaqEntry[];
  // countdown (and heading, subheading, label, action)
  ends_at?: string;
  ended_text?: string | null;
  // contact
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  // hours
  hours?: HoursPeriod[];
  closed_dates?: string[];
  note?: string | null;
  // social
  profiles?: SocialProfile[];
  // team (and `layout`)
  people?: Person[];
  // stats
  stats?: Stat[];
  // notice (and label, action)
  tone?: NoticeTone;
  text?: string;
  // 99.4 cards and gallery (columns), map (latitude, longitude, address, label), divider (style), form
  columns?: (typeof BLOCK_COLUMNS)[number];
  cards?: Card[];
  images?: GalleryImage[];
  name?: string | null;
  fields?: FormField[];
  submit_label?: string | null;
  success_text?: string | null;
  send_to?: (typeof FORM_SEND_TO)[number];
}

export interface LayoutTab {
  id: string;
  label: string;
  icon: string;
  /** 82.5 The owner's own icon (a picture from Media), shown instead of `icon`. */
  icon_url?: string | null;
  target: Action;
  translations?: Translations;
}

/** 103R `fill` the parent's space, `hug` the content, or logical pixels (`StudioSize`). */
export type StudioSize = "fill" | "hug" | number;

/** 103R Space on each side (`StudioSides`); logical sides, a side left out is 0. */
export interface StudioSides {
  top?: number;
  end?: number;
  bottom?: number;
  start?: number;
}

/** Editor audit 3.3: the project's text styles; an element following one keeps the style's font (apps read the font). */
export const STUDIO_TEXT_STYLES = ["heading", "subheading", "body", "button"] as const;
export type StudioTextStyle = (typeof STUDIO_TEXT_STYLES)[number];

export interface StudioFont {
  family?: string | null;
  weight?: StudioFontWeight;
  size?: number;
  line_height?: number;
  letter_spacing?: number;
  italic?: boolean;
  underline?: boolean;
  /** 107.2 Struck through (an old price). */
  strike?: boolean;
  /** 107.2 In capitals (scripts without capitals are unchanged). */
  uppercase?: boolean;
}

/** 107.2 Each corner rounded on its own (`StudioCorners`), instead of `radius`. */
export interface StudioCorners {
  top_start?: number;
  top_end?: number;
  bottom_end?: number;
  bottom_start?: number;
}

/** 107.2 A colour over the element's picture (`StudioOverlay`). */
export interface StudioOverlay {
  color: string;
  opacity: number;
}

/** 112.4 Where a child of a stack sits, in percent (`StudioPlace`). */
export interface StudioPlace {
  x: number;
  y: number;
}

export interface StudioMotion {
  enter?: (typeof STUDIO_ENTERS)[number];
  duration_ms?: number;
  delay_ms?: number;
  press?: (typeof STUDIO_PRESSES)[number];
  loop?: (typeof STUDIO_LOOPS)[number];
}

export interface StudioForm {
  fields: FormField[];
  submit_label?: string | null;
  success_text?: string | null;
  send_to: (typeof FORM_SEND_TO)[number];
  /**
   * 210 `custom_order`: the answers are a custom-order request (`send_to`
   * `email`): kept as the shop's request (Store › Custom orders in the
   * dashboard and in Yallapp Business) besides the email; the app posts them
   * as any form's, so older apps send them too.
   */
  request?: (typeof FORM_REQUESTS)[number] | null;
  /** 318.5 Its button and the text after sending in other languages; each question has its own (`FormField.translations`). */
  translations?: Translations;
}

/** 210 What a form's answers become besides the email: a custom-order request. */
export const FORM_REQUESTS = ["custom_order"] as const;

/**
 * 210 For `delivery_slots`: the shop's next delivery days (Store › Delivery
 * & offers › Delivery days, `StoreConfig.delivery_date`) as chips and the
 * chosen day's times; what the person picks is the cart's day and time at
 * checkout. `days` how many days it shows (3 to 10; missing, 5); `assembly`
 * a line that the team assembles it on the day (furniture). Older apps
 * leave it out; with no delivery days set, it shows nothing.
 */
export interface StudioDeliverySlots {
  days?: number;
  assembly?: boolean;
}

/** 313 Which part of the gift sentence an element shows: the sentence, the card that writes itself, the bar with the answers over the tabs, how long is left to order for today (`clock`), or the card small at a bouquet's side (`note`). */
export const STUDIO_GIFT_SENTENCE_PARTS = ["sentence", "card", "bar", "clock", "note"] as const;
/**
 * 313 For `gift_sentence`, in a shop: who the flowers are for, what they say
 * (the shop's card messages), where (the cities it lists) and when (its
 * delivery days), each asked only when the shop has it; the answers fill in
 * the checkout. `color` is its ink, `border_color` the ribbons' and the
 * buttons', `background` the bar's fill and the card's paper. Older apps
 * leave it out.
 */
export interface StudioGiftSentence {
  part?: (typeof STUDIO_GIFT_SENTENCE_PARTS)[number];
}

/** 313 How a list of products shows them off: one at a time on a stage under a big word (its `title`), or each a petal of a flower to turn. */
export const STUDIO_SHOWCASE_BUTTONS = ["cart", "open"] as const;
export const STUDIO_ADD_BUTTONS = ["compact", "none"] as const;
export const STUDIO_SHOWCASES = ["stage", "bloom"] as const;
/** 313 For `items` of products: a showcase, the open product's `card` under it. Older apps draw the list by its `layout`. */
export interface StudioShowcase {
  style: (typeof STUDIO_SHOWCASES)[number];
  /** How tall the stage is, how wide the flower: 200 to 640; missing, 400. The card is under it. */
  height?: number;
  /** On the open product's card: Add to cart, or an arrow opening it; missing, Add to cart under the card where the shop's cards carry one. */
  button?: (typeof STUDIO_SHOWCASE_BUTTONS)[number];
  /** A line over its name: how many stems its name says and the price of each (`stage`), its colour (`bloom`). */
  facts?: boolean;
  /** False: no petals drifting over the stage. */
  petals?: boolean;
  /** The word's, the petals' and the pointer's colour; missing, the app's main colour. */
  accent?: string | null;
  dark_accent?: string | null;
}

/**
 * 123 For `learning`, in academies: one card drawn from the signed-in
 * student's own learning (`StudioLearning`): the course they are taking,
 * their streak, their next live class, or this week's learning time.
 */
export const STUDIO_LEARNING_SECTIONS = ["continue", "streak", "live", "week"] as const;
/**
 * 128.8 How the card is drawn: `card` (missing) as 123 drew it; `photo`
 * the course they are taking and their live class over the element's
 * picture (else the course's) with a dark scrim, their place and minutes
 * on one chip, how far they are in gold and a round play button, the
 * live class's time in gold over its name; the streak a compact figure.
 */
/**
 * 130.18 `ring`: the course they are taking as its photo in a round frame,
 * a gold ring round it filled to how far they are (ticks, a knob at its
 * end), the lesson on a chip over the photo's foot, then the kicker, the
 * course's name, the minutes left and how far they are, and a button that
 * opens the lesson, centred; the other cards as on a photo.
 */
export const STUDIO_LEARNING_STYLES = ["card", "photo", "ring", "panel"] as const;
/** 130.18 This week's days under a streak: round letters or short pills, the days learned filled, today ringed. */
export const STUDIO_LEARNING_DAYS = ["letters", "pills"] as const;
export interface StudioLearning {
  section: (typeof STUDIO_LEARNING_SECTIONS)[number];
  style?: (typeof STUDIO_LEARNING_STYLES)[number];
  /** 130.18 For `streak`: this week's days under it; missing, none (the card look keeps its bars). */
  days?: (typeof STUDIO_LEARNING_DAYS)[number];
  /**
   * 258 For `panel`: the kicker's colour over the plate (`continue`), the day's on the ticket's stub (`live`), by day
   * and by night; missing, the app's second colour.
   */
  accent?: string;
  dark_accent?: string;
  /** 258 For `panel` `live`: the ticket's stub, by day and by night; missing, the accent lightened. */
  tint?: string;
  dark_tint?: string;
  /** 258 For `panel` `live`: the dot before the class starts, by day and by night; missing, `accent` (live, the second colour). */
  idle?: string;
  dark_idle?: string;
}

/**
 * 128 For `live_status`: the signed-in person's order on its way, drawn by
 * the app from the engine's own data (`StudioLiveStatus`): a food delivery
 * order, or a marketplace order. Nothing shows signed out, or with no order
 * on its way.
 */
export const STUDIO_LIVE_SOURCES = ["food_order", "market_order"] as const;
// ——— 130 Signature looks: the live cards' premium looks (live_status and tracking) ———
/**
 * 130 The premium looks of a live card, for `live_status` and `tracking`
 * alike: `hero` the minutes left as a hero number beside the state (a live
 * dot), what it is and where, over its four stages as segments, with a
 * round button in the accent when the element has an `icon`; `ring` the
 * element's photo (else the order's own, else its icon) in a ring filled
 * as far as it is, the state, what it is and "step 3 of 4", the minutes
 * large; `pill` one slim line with a live dot, what is on its way, who
 * brings it and a Track button; `steps` the hero's top over the four
 * stages as dots on a line with their names. Words in the element's text
 * colour; the dot, stages and button in `accent` (by night `dark_accent`;
 * missing, the app's main colour).
 */
export const STUDIO_LIVE_LOOKS = ["hero", "ring", "pill", "steps"] as const;
export type StudioLiveLook = (typeof STUDIO_LIVE_LOOKS)[number];
export const STUDIO_LIVE_STATUS_STYLES = ["card", ...STUDIO_LIVE_LOOKS] as const;
// ——— end 130 live looks ———
export interface StudioLiveStatus {
  source: (typeof STUDIO_LIVE_SOURCES)[number];
  /** 130 How it is drawn; missing, `card` (the 128 card). */
  style?: (typeof STUDIO_LIVE_STATUS_STYLES)[number];
  /** 130 The live dot, stages and button (#RRGGBB) by day and by night; missing, the app's main colour. */
  accent?: string;
  dark_accent?: string;
}

/**
 * 128 A shade over the element's picture so the words on it read
 * (`StudioScrim`): its colour at `from` (0 to 1) at the start of `angle`
 * (CSS: 180 top to bottom, 90 start to end), `middle` at `at` percent, and
 * `to` at the end. A photo hero with its words on it, a photo tile's
 * caption; any element's picture, and a `photo_hero`'s photo.
 */
export interface StudioScrim {
  color: string;
  from: number;
  to: number;
  middle?: number;
  /** Where `middle` sits, 1 to 99 (%); missing, half way. */
  at?: number;
  /** 0 to 360; missing, 180 (top to bottom). */
  angle?: number;
}

/**
 * 128 For `school`, in schools: one part of a family's school day drawn
 * from the signed-in parent's own children (`StudioSchool`): the greeting
 * with today's date, the children to switch between, or today's card (the
 * chosen child's check-in at the gate, the class now and next, the bus
 * home). 312 And today's date alone (`date`); the school as a model with
 * its name on a plaque and the chosen child's bus on the road, as far as
 * the stops it passed (`model`, shown signed out too, the bus parked);
 * what the child is doing now with the children to switch between and the
 * way to the bus on the map (`now`); the homework, the fees and the news as
 * a notebook, a card and a bell over their names and what waits there
 * (`homework`, `fees`, `news`; the element's `text` in place of the name).
 */
export const STUDIO_SCHOOL_SECTIONS = ["greeting", "children", "today", "date", "model", "now", "homework", "fees", "news"] as const;
export interface StudioSchool {
  section: (typeof STUDIO_SCHOOL_SECTIONS)[number];
}

/** 115.14 For `market`: which marketplace section it is, drawn from the marketplace's data (`StudioMarket`). */
export const STUDIO_MARKET_SECTIONS = ["address", "kinds", "offers", "cuisines", "club", "vendors", "reorder"] as const;
/**
 * 128 `chips`: places as small chips in a row, the place's photo beside its
 * name, rating and time; `bar`: the address (its section) as a flat bar with
 * the soonest delivery time and the search under it.
 */
/** 130 `deck`: places as a deck of photo cards, the open one in front and the next ones peeking behind it, swiped one at a time, "1 / 3" by the title. */
export const STUDIO_MARKET_STYLES = ["spotlight", "cards", "tiles", "list", "chips", "bar", "deck"] as const;
/** Editor audit 3.4: facts a place's card can leave out. */
export const STUDIO_MARKET_CARD_FACTS = ["offer", "rating", "time", "fee", "min_order"] as const;
export const STUDIO_MARKET_KINDS = ["all", "restaurant", "grocery"] as const;
export const STUDIO_MARKET_SORTS = ["recommended", "fastest", "rating", "nearest", "newest"] as const;

export interface StudioMarket {
  section: (typeof STUDIO_MARKET_SECTIONS)[number];
  /** For `vendors` (and `offers`): how they're drawn; missing, cards. */
  style?: (typeof STUDIO_MARKET_STYLES)[number];
  /** Only restaurants or only groceries; missing, all. */
  kind?: (typeof STUDIO_MARKET_KINDS)[number];
  sort?: (typeof STUDIO_MARKET_SORTS)[number];
  /** Only the vendors with this tag (a cuisine or a department). */
  tag?: string | null;
  free_delivery?: boolean;
  /** 1 to 40; missing, 10. */
  limit?: number;
  /** Editor audit 3.4: how each place's card is drawn; missing, the usual card. */
  card?: StudioMarketCard;
}

/** Editor audit 3.4: the card of a place in a `market` section of places or offers. */
export interface StudioMarketCard {
  /** The card's corners, 0 to 32; missing, the look's own. */
  radius?: number;
  /** Facts the card leaves out; missing or empty, all shown. */
  hide?: (typeof STUDIO_MARKET_CARD_FACTS)[number][];
}

/** 128 For `tracking`: what it follows, and how it is drawn (`StudioTracking`). */
/** 130.11 `trip`: the person's next trip (Studio's travel apps: their stay and flights). */
export const STUDIO_TRACKING_KINDS = ["shipment", "ride", "nearby_taxis", "trip"] as const;
/**
 * `card`: a soft card with the stages; `driver`: the driver's photo, car and a call button; `line`: one line.
 * 130.11 `ticket`: the trip's first flight as a boarding pass under its city, large (other kinds: their card);
 * `headline`: the main number large (the minutes to the pickup, the free taxis around, the days to the trip).
 */
/** 130 And the live cards' premium looks for a shipment or a ride (`STUDIO_LIVE_LOOKS`: hero, ring, pill, steps). */
export const STUDIO_TRACKING_STYLES = ["card", "driver", "line", "ticket", "headline", ...STUDIO_LIVE_LOOKS] as const;
/** 130.11 Each kind's own style, when the element sets none. */
export const STUDIO_TRACKING_DEFAULTS = { shipment: "card", ride: "driver", nearby_taxis: "line", trip: "card" } as const satisfies Record<(typeof STUDIO_TRACKING_KINDS)[number], (typeof STUDIO_TRACKING_STYLES)[number]>;
export interface StudioTracking {
  kind: (typeof STUDIO_TRACKING_KINDS)[number];
  /** Missing, the kind's own (`STUDIO_TRACKING_DEFAULTS`). */
  style?: (typeof STUDIO_TRACKING_STYLES)[number];
  /** 130 The premium looks' accent (#RRGGBB) by day and by night; missing, the app's main colour. */
  accent?: string;
  dark_accent?: string;
}

/** 128 For `map_header`: the markers on the drawn map (`StudioMapDrawing`). */
export interface StudioMapDrawing {
  /** Where each marker is, in percent from the start and the top. */
  markers?: StudioPlace[];
  /** A Material Symbols name; missing, a taxi. */
  icon?: string | null;
  /** The markers' and the person's dot's colour, and the markers' tile; missing, gold on navy. */
  accent?: string | null;
  chip?: string | null;
  /** The person's own dot in the middle. */
  me?: boolean;
  /** In the app, the free taxis near the person instead of the markers (the markers show in Studio). */
  live?: boolean;
  // 129.21–129.24 Premium looks of the drawn map (all optional: missing, the map drawn as before).
  /** How the map is drawn; missing, the plain map (a river, four roads and two parks). */
  style?: StudioMapStyle | null;
  /** How the markers look; missing, the style's own (plain a tile, natural and horizon a car, two-ink a roof sign, lens a token). */
  marker?: (typeof STUDIO_MAP_MARKERS)[number] | null;
  /** The word on a roof-sign marker; missing, "TAXI" in the page's language. */
  sign?: string | null;
  /** Where the person's dot is, in percent from the start and the top; missing, a little under the middle (a lens's centre). */
  me_at?: StudioPlace | null;
  /** Labelled pins: the person's saved places (Home, Office). */
  places?: StudioMapPin[];
  /** Words on the map: districts, a river. */
  labels?: StudioMapLabel[];
  /** A route: done solid, the rest dashed, with the vehicle where it is. */
  route?: StudioMapRoute | null;
}

/** 129.21–129.24 The drawn map's looks: a living map, a horizon in perspective, two inks, a radar lens. */
export const STUDIO_MAP_STYLES = ["natural", "horizon", "two_ink", "lens"] as const;
export type StudioMapStyle = (typeof STUDIO_MAP_STYLES)[number];
/** 129.21 How the map's markers look: a tile with the icon, a car from above, a roof sign, a round token with a trail. */
export const STUDIO_MAP_MARKERS = ["tile", "car", "sign", "token"] as const;
/** 129.24 What a live route follows in the app: the person's ride or shipment on its way. */
export const STUDIO_MAP_ROUTE_LIVE = ["ride", "shipment"] as const;
export const STUDIO_MAP_LIMITS = { places: 6, labels: 8, routePoints: 6, label: 40, sign: 8 } as const;

/** 129.21 A labelled pin, in percent from the start and the top of the map (a lens: of the lens). */
export interface StudioMapPin {
  x: number;
  y: number;
  label: string;
  /** A Material Symbols name; missing, a place. */
  icon?: string | null;
}

/** 129.21 A word on the map, its start at the spot. */
export interface StudioMapLabel {
  x: number;
  y: number;
  text: string;
}

/** 129.24 A route on the map: through its points (from the first to the last), done up to `at` percent of the way. */
export interface StudioMapRoute {
  points: StudioPlace[];
  /** Where the vehicle is along the way, 0 to 100; missing, at the start. */
  at?: number;
  /** A chip over the start, and over the end. */
  from_label?: string | null;
  to_label?: string | null;
  /** The bubble by the vehicle ("3 min", "Karim · 6 min"). */
  eta?: string | null;
  /** The vehicle's icon; missing, the markers'. */
  icon?: string | null;
  /** The line's colour by day and by night; missing, the markers' accent. */
  color?: string | null;
  dark_color?: string | null;
  /** The vehicle drives on along the rest of the way, again and again (a sample; still with reduced motion). */
  moving?: boolean;
  /** In the app, the person's ride or shipment on its way instead (nothing when there is none; Studio shows these points). */
  live?: (typeof STUDIO_MAP_ROUTE_LIVE)[number] | null;
}

export interface StudioMap {
  lat: number;
  lng: number;
  zoom?: number;
  label?: string | null;
}

// ——— 129.11–129.20 Premium content, trust and commerce ———

/** 129.17 A bento tile's size: one cell, two across, two down, or two by two. */
/** 129.17 `full`: across every column (129 Signature boards). */
export const STUDIO_ENTRY_SIZES = ["small", "wide", "tall", "large", "full"] as const;
/** 129.11–129.20 The texts of an entry, each at most this long (and translated, `translations`). */
export const STUDIO_ENTRY_TEXTS = { title: 120, subtitle: 120, text: 600, label: 40, prefix: 8, suffix: 8 } as const;
export const STUDIO_MAX_ENTRIES = 12;

/** 209 A swatch's shape: round, or a rounded square. */
export const STUDIO_SWATCH_SHAPES = ["circle", "square"] as const;
export interface StudioSwatches {
  shape?: (typeof STUDIO_SWATCH_SHAPES)[number];
  /** A swatch's size, 24 to 64; missing, 36. */
  size?: number;
}

/** 209 A quiz's questions are 1 to this many, each with 2 to 6 answers. */
export const STUDIO_QUIZ_LIMITS = { questions: 6, answers: 6 } as const;
export interface StudioQuiz {
  /** Each question's `title` its words, its `text` its answers one per line (each counting for the result in its place). */
  questions: StudioEntry[];
}

/**
 * 129.11–129.20 One entry of a premium element's list (`StudioEntry`): a
 * testimonial (photo, name, role, stars, quote), a plan (name, prices,
 * features, button), a number, a progress, a step, a bento tile. Each
 * element reads the fields it draws (docs/api/openapi.yaml).
 */
export interface StudioEntry {
  title?: string | null;
  subtitle?: string | null;
  text?: string | null;
  /** A button's words (a plan's, a tile's link). */
  label?: string | null;
  image_url?: string | null;
  icon?: string | null;
  /** Stars 0 to 5 (testimonials), a number (stats), a share 0 to 100 (progress). */
  value?: number | null;
  /** 129.12 A plan's price a month and a year, in cents of `pricing.currency`; null: not set yet (the app shows none). */
  price?: number | null;
  price_yearly?: number | null;
  /** 129.13 Before and after a number ("+", "%", "k"). */
  prefix?: string | null;
  suffix?: string | null;
  /** The most popular plan, the active step, a stat drawn in the accent. */
  highlight?: boolean;
  size?: (typeof STUDIO_ENTRY_SIZES)[number];
  gradient?: { from: string; to: string; angle?: number } | null;
  color?: string | null;
  action?: Action | null;
  translations?: Translations;
}

/** 129.11 Quote cards side by side to swipe, or stacked under each other. */
export const STUDIO_TESTIMONIAL_STYLES = ["carousel", "stacked"] as const;
/** 129.11 Whose real reviews the cards can show: a course's or a product's, from the app's own reviews. */
export const STUDIO_REVIEW_SOURCES = ["courses", "products"] as const;
export interface StudioTestimonials {
  style?: (typeof STUDIO_TESTIMONIAL_STYLES)[number];
  /** The approved reviews of this course or product (4 stars and up, with words), in place of the entries when it has any. */
  reviews?: { source: (typeof STUDIO_REVIEW_SOURCES)[number]; id: string } | null;
}

/** 129.12 The currencies of the platform's own prices (lib/catalog/money.ts CATALOG_CURRENCIES). */
export const STUDIO_PRICING_CURRENCIES = ["TRY", "USD", "EUR", "EGP", "SAR", "AED"] as const;
export interface StudioPricing {
  /** Missing, TRY. */
  currency?: (typeof STUDIO_PRICING_CURRENCIES)[number];
  /** A monthly / yearly switch over the plans (their `price_yearly`). */
  yearly?: boolean;
}

export const STUDIO_STATS_STYLES = ["plain", "cards"] as const;
/**
 * 129.13 The numbers take the element's `font` (a hero number of 96 is a
 * stat); from 40 up their text before and after is small beside them
 * ("6 min", "E£ 35"). Centred, or at the start with `start`.
 */
export interface StudioStats {
  style?: (typeof STUDIO_STATS_STYLES)[number];
  /** Thin lines between the numbers. */
  dividers?: boolean;
  /** Shown at their values at once, without counting up. */
  still?: boolean;
  /** At the start instead of centred. */
  start?: boolean;
}

/** 129.14 `segments`: each entry a row of short bars, as many filled as its share (lessons done, an order's stages). */
export const STUDIO_PROGRESS_STYLES = ["bars", "rings", "segments"] as const;
export interface StudioProgress {
  style?: (typeof STUDIO_PROGRESS_STYLES)[number];
  /** A ring's width across, 40 to 320 (missing, 76), and its stroke, 2 to 24 (missing, 8; a bar's height). */
  size?: number;
  stroke?: number;
  /** Tick marks around a ring, 0 to 60. */
  ticks?: number;
  /** A round knob at the ring's end. */
  knob?: boolean;
  /** For `segments`: how many, 2 to 40; missing, 4. */
  segments?: number;
}

/**
 * 129.15 `bars`: across, a bar over each step (filled to the active one)
 * with its icon, title and date, as a trip's legs.
 */
export const STUDIO_TIMELINE_STYLES = ["vertical", "horizontal", "bars"] as const;
/**
 * 132.187 What a timeline's steps follow: `latest_order` the signed-in
 * person's newest order still on its way, its step the active one (ordered or
 * paid, prepared, on its way, delivered: lib/studio/order-journey.ts). Signed
 * out, with no order on its way, and in apps that don't know the source: the
 * steps as drawn.
 */
export const STUDIO_TIMELINE_SOURCES = ["latest_order"] as const;
export interface StudioTimeline {
  /** 132.187 Missing: the steps as drawn. */
  source?: (typeof STUDIO_TIMELINE_SOURCES)[number];
  style?: (typeof STUDIO_TIMELINE_STYLES)[number];
  /** Down the page: each step's date (a time) in a column at its start. */
  times?: boolean;
  /** Dates in a monospaced font ("07:42", "SFR 471"). */
  mono?: boolean;
  /** The active step drawn as a card: its `label` as a chip ("NOW") and its `value` (0 to 100) as a bar. */
  card?: boolean;
}

/** 129.17 How a tile's words sit: on its shade, or on a frosted glass label. */
export const STUDIO_BENTO_CAPTIONS = ["plain", "glass"] as const;
export interface StudioBento {
  caption?: (typeof STUDIO_BENTO_CAPTIONS)[number];
  /** A row's height, 60 to 240; missing, 112. */
  row?: number;
}

/** 129.16 A person's round avatar, or a place's rounded square. */
export const STUDIO_PROFILE_SHAPES = ["round", "square"] as const;
export interface StudioProfile {
  cover_url?: string | null;
  shape?: (typeof STUDIO_PROFILE_SHAPES)[number];
  /** At most 6 links, each its network's mark. */
  socials?: { network: SocialNetwork; url: string }[];
}

/** 129.19 A chip with its words (and icon): filled, outlined, a gradient, frosted, or gradient words without a chip. */
export const STUDIO_BADGE_STYLES = ["pill", "outline", "gradient", "glass", "text"] as const;
export interface StudioBadge {
  style: (typeof STUDIO_BADGE_STYLES)[number];
}

/** 129.20 A bar across the page's foot with a label (a price) and a button, or a round floating button. */
/** 129.20 `card`: a floating rounded card at the foot (a form to sign, the nearest taxi) instead of a bar across it. */
export const STUDIO_CTA_STYLES = ["bar", "fab", "card"] as const;
export interface StudioCta {
  style: (typeof STUDIO_CTA_STYLES)[number];
  /** An icon on a soft tile at the start (a bar or a card). */
  lead?: string | null;
}

// ——— 131 The flower shop: the flash sale element, the sale on product cards, the coupon's looks ———
/**
 * 131 A flash sale's looks: `banner` one wide card (the products in a row
 * under the countdown), `carousel` the products' cards side by side to
 * swipe, `grid` two columns.
 */
export const STUDIO_FLASH_LOOKS = ["banner", "carousel", "grid"] as const;
export interface StudioFlashSale {
  look?: (typeof STUDIO_FLASH_LOOKS)[number];
  /** One of the shop's flash sales (`FlashSale.id`); missing or null: the one ending soonest, else the products on sale now. */
  sale_id?: number | null;
  /** How many products, 1 to 12; missing, 6. */
  limit?: number;
  /** The live countdown to `ends_at`; missing, true. */
  countdown?: boolean;
  /** The stock bar ("only 12 left") when the sale has a number of units; missing, true. */
  stock_bar?: boolean;
  /** The badges', the timer's and the bar's colour; missing, the app's main colour. */
  accent?: string | null;
}
/**
 * 289 How a `boutiques` element draws the store's boutiques: `rail` cards
 * (cover, logo, name, area, rating) in a row that slides, `grid` the cards
 * two or more across, `logos` their round logos with the name under them.
 */
export const STUDIO_BOUTIQUE_STYLES = ["rail", "grid", "logos"] as const;
/** 289 How many boutiques the element shows at most (`StudioBoutiques.count`). */
export const STUDIO_BOUTIQUE_COUNT = { min: 1, max: 20, default: 8 } as const;
/** 289 For `boutiques`: its style, how many and its own title (missing: the element's `text`, else the app's "Boutiques"). */
export interface StudioBoutiques {
  style?: (typeof STUDIO_BOUTIQUE_STYLES)[number];
  count?: number;
  title?: string | null;
}
/** 131 What the servers fill in a flash sale element (`StudioNode.flash`): the sale it shows; its products are its `items`. */
export interface StudioFlashServed {
  id: number | null;
  title: string | null;
  starts_at: string | null;
  ends_at: string | null;
  percent_off: number | null;
  remaining: number | null;
  total: number | null;
}
/** 131 How a products element's built-in cards show a sale: a chip with the share off, a ribbon across the corner, or the price only; and a small countdown. */
export const STUDIO_SALE_BADGES = ["chip", "ribbon", "price"] as const;
export interface StudioSaleBadge {
  style: (typeof STUDIO_SALE_BADGES)[number];
  countdown?: boolean;
  color?: string | null;
}
/** 131 A coupon's looks: `classic` (as before), `ticket` a perforated stub, `glass` a frosted card; `bind: "public"` one of the shop's coupons shown in the app. */
export const STUDIO_COUPON_LOOKS = ["classic", "ticket", "glass"] as const;
export interface StudioCoupon {
  look?: (typeof STUDIO_COUPON_LOOKS)[number];
  bind?: "public";
}
// ——— end 131 ———

/** 129.18 A ticket's perforation: across (a pass, a waybill) or down (a stub beside a photo). */
export const STUDIO_TICKET_AXES = ["horizontal", "vertical"] as const;
/** 129.18 A texture over a layout: fine grain, a dot grid, a square grid or diagonal stripes. */
export const STUDIO_PATTERNS = ["grain", "dots", "grid", "stripes"] as const;

/**
 * 129.18 A premium card style for any layout (`StudioSurface`): frosted
 * glass blurring what is behind it (a photo), a border in two colours, a
 * soft glow inside its edge, and soft shadows in three levels. Combined
 * freely; missing, the layout as it is.
 */
export interface StudioSurface {
  /** The blur behind it, 4 to 40. */
  glass?: number;
  /** How white (dark: how dark) the glass is, 0.05 to 0.9; missing, 0.18. */
  tint?: number;
  border?: { from: string; to: string; width?: number } | null;
  glow?: string | null;
  soft?: 1 | 2 | 3;
  /** A ticket: notches cut from both edges at `at` percent along it, a dashed line between them. */
  ticket?: { at: number; axis?: (typeof STUDIO_TICKET_AXES)[number]; notch?: number } | null;
  /** A texture in the text colour, `pattern_strength` 0.02 to 0.4 (missing, 0.08). */
  pattern?: (typeof STUDIO_PATTERNS)[number];
  pattern_strength?: number;
}
// ——— end 129.11–129.20 ———

/**
 * 103R One element of a Studio page (`StudioNode` in the app API). In the
 * layout an `items` element keeps its `query` (and `categories` its
 * `source`); the servers fill `items` and `categories`. Texts are in the
 * layout's default language with `translations` for the others.
 */
export interface StudioNode {
  id: string;
  type: StudioNodeType;
  name?: string | null;
  children?: StudioNode[];
  width?: StudioSize;
  height?: StudioSize;
  min_height?: number;
  aspect_ratio?: number | null;
  padding?: StudioSides;
  margin?: StudioSides;
  gap?: number;
  align?: StudioAlign;
  cross?: StudioCross;
  self_align?: StudioCross | null;
  columns?: number;
  pin?: (typeof STUDIO_PINS)[number];
  background?: string | null;
  color?: string | null;
  dark_background?: string | null;
  dark_color?: string | null;
  gradient?: { from: string; to: string; angle?: number } | null;
  image_background_url?: string | null;
  radius?: number;
  corners?: StudioCorners | null;
  rotation?: number;
  overlay?: StudioOverlay | null;
  /** 128 A shade over its picture (a `photo_hero`'s photo too), darker at its ends, so words on it read. */
  scrim?: StudioScrim | null;
  border_color?: string | null;
  /** 128.8 The border in dark mode; missing, `border_color`. */
  dark_border_color?: string | null;
  border_width?: number;
  shadow?: StudioShadow;
  opacity?: number;
  font?: StudioFont | null;
  text_align?: StudioTextAlign;
  text?: string | null;
  /** 107.3 A child of an accordion or tabs: its question or its tab's name. */
  title?: string | null;
  /** 107.3 For `countdown`: when the time is up (ISO 8601). */
  ends_at?: string | null;
  max_lines?: number | null;
  image_url?: string | null;
  fit?: StudioFit;
  icon?: string | null;
  icon_position?: "start" | "end";
  icon_size?: number;
  video_url?: string | null;
  autoplay?: boolean;
  interval_ms?: number;
  per_view?: number;
  dots?: boolean;
  /** 107.2 A row that scrolls sideways. */
  scroll?: boolean;
  /** 112.4 For `slider`: how it shows where it is; missing, dots. 129.1 `pill` too. */
  indicator?: (typeof STUDIO_SLIDER_INDICATORS)[number];
  // ——— 129.1–129.8 Premium motion & media ———
  /** 129.1 For `slider`: the open slide's photo grows slowly (Ken Burns); for a photo hero, a picture or a banner, again and again (STUDIO_KEN_BURNS_TYPES). */
  ken_burns?: boolean;
  /** 258 For `icon`: drawn the other way round in a right-to-left language (an arrow that points onwards). */
  mirror?: boolean;
  /** 130.61 For a picture, a photo hero or a parallax banner (STUDIO_TONE_TYPES): its photo in black and white; missing, in colour. */
  tone?: StudioTone;
  /** 129.1 For `slider`: where its indicator sits, its colour and a count beside it. */
  indicator_look?: StudioIndicatorLook | null;
  /** 129.2 For `stories`: each story's photo, title (`heading`), line under it (`subheading`), link (`action`) and ring. */
  slides?: StudioStory[];
  /** 165 For `stories`, a `slider` of story slides and a `row` of story chips: where its stories come from. */
  stories_source?: StoriesSource;
  /** 165 In a story slide or chip: what of each story this part shows. */
  story_part?: StoryPart;
  /** 129.1 For `segments`: how many, how many done. */
  segments?: StudioSegments | null;
  /** 129.5 For `gallery`: how its captions sit over the photos; missing, on a shade. */
  caption_style?: (typeof STUDIO_CAPTION_STYLES)[number];
  /** 129.2 For `stories`: the rings' size. */
  stories?: StudioStories | null;
  /** 129.5 For `gallery`: how it lays them out. */
  gallery?: StudioGallery | null;
  /** 129.6 For `before_after` (its two `images`, before then after, their captions the labels): where the divider starts, 5 to 95 (%) from the start; missing, 50. */
  compare?: { at?: number } | null;
  /** 129.3 For `marquee`: its logos or photos (`caption`: what they show, for screen readers). 129.5 A gallery's photos (with a link each, maybe). */
  images?: StudioPhoto[];
  /** 129.3 For `marquee`: its speed, direction and size. */
  marquee?: StudioMarquee | null;
  /** 129.4 and 129.7 For `video_hero` and `parallax_banner`: what lies over it sits in a frosted panel. */
  glass?: boolean;
  /** 129.7 For `parallax_banner`: how much slower than the page its photo moves, 0.1 to 0.9; missing, 0.5. */
  parallax?: { speed?: number } | null;
  // ——— end 129 premium motion & media ———
  /** 112.4 For a child of `stack`: its place in percent from the start and the top (a shop-the-look spot). */
  place?: StudioPlace | null;
  /** 112.4 For `categories`: how they're drawn; missing, chips. */
  style?: (typeof STUDIO_CATEGORY_STYLES)[number];
  /** 208 For `categories` drawn as `rows` (the category menu): its look. */
  category_menu?: StudioCategoryMenu | null;
  /** 209 A `swatches` element's swatches' shape and size. */
  swatches?: StudioSwatches | null;
  /** 209 A `quiz` element's questions (its results are its `entries`). */
  quiz?: StudioQuiz | null;
  /** 211 For the tech elements (`STUDIO_TECH_TYPES`): what they show; the servers fill `tech_served`. */
  tech?: StudioTech | null;
  tech_served?: StudioTechServed | null;
  /** 311 For `look_scene`: which scene of which look, and of what. Its words are the element's `text` (the scene's) and `title` (its button's), its pictures `images`. */
  look_scene?: StudioLookScene | null;
  /** 228 For the product page's elements (`STUDIO_PRODUCT_TYPES`): their look and options. */
  product_part?: StudioProductPart | null;
  /** 112.4 For `coupon`: the code people copy. */
  code?: string | null;
  // ——— 131 The flower shop ———
  /** 131 For `coupon`: its look, and whether it shows one of the shop's coupons shown in the app (`code` then picks which, else the first). */
  coupon?: StudioCoupon | null;
  /** 131 Filled by the servers for `coupon` bound to the shop's coupons (`PublicCoupon`); the element is left out when there is none. */
  coupon_offer?: Record<string, unknown> | null;
  /** 131 For `flash_sale`: its look and what it shows; the servers fill `flash` and `items`, and leave it out when no sale is on. */
  flash_sale?: StudioFlashSale | null;
  flash?: StudioFlashServed | null;
  /** 289 For `boutiques`: its style, count and title; the app reads the store's boutiques (`GET /store/vendors`) and hides it without any. */
  boutiques?: StudioBoutiques | null;
  /** 131 For `items` of products: how the built-in cards show a sale. */
  sale_badge?: StudioSaleBadge | null;
  // ——— end 131 ———
  /** 112.4 For `items` of products: the ones this person opened lately, kept on the phone (the servers send none). */
  recent?: boolean;
  /** 164 Served only: this element is the title of its sibling list with this ID, and hides with it (lib/hosted/pages/lists.ts). */
  heads?: string;
  source?: ItemSource;
  layout?: (typeof ITEMS_LAYOUTS)[number];
  query?: ItemsQuery;
  card?: StudioNode | null;
  bind?: StudioBind | null;
  form?: StudioForm | null;
  /** 210 For `delivery_slots`: how many days and whether it says the team assembles. */
  delivery_slots?: StudioDeliverySlots | null;
  /** 313 For `gift_sentence`: which part of it. */
  gift_sentence?: StudioGiftSentence | null;
  /** 313 For `items` of products: shown off on a stage or as a flower to turn. */
  showcase?: StudioShowcase | null;
  /** 313 For `items` of products in a shop whose cards carry Add to cart (193): `compact`, a round + beside the card in place of the wide button under it; `none`, no button. */
  add_button?: (typeof STUDIO_ADD_BUTTONS)[number];
  /** 313 For `image`: the app takes a plain white backdrop away from the photo, so what is in it stands on the element's own colour. */
  cutout?: boolean;
  /** 313 For `icon`: how many are in the cart in its place, once there are some. */
  cart_count?: boolean;
  map?: StudioMap | null;
  /** 115.14 For `market`: the marketplace section (its title and text are the element's own). */
  market?: StudioMarket | null;
  /** 123 For `learning`: which of the student's cards it is. */
  learning?: StudioLearning | null;
  /** 128 For `live_status`: whose order it follows. */
  live_status?: StudioLiveStatus | null;
  /** 128 For `tracking`: what it follows. */
  tracking?: StudioTracking | null;
  /** 128 For `map_header`: its markers. */
  map_drawing?: StudioMapDrawing | null;
  /** 128 For `photo_hero` and `map_header`: how far its last element hangs up over the cover's foot. */
  overlap?: number;
  /** 128 For `school`: which part of the family's school day it is. */
  school?: StudioSchool | null;
  rating?: number | null;
  // ——— 129.11–129.20 Premium content: each premium element's list and options, and a layout's card style ———
  entries?: StudioEntry[];
  testimonials?: StudioTestimonials | null;
  pricing?: StudioPricing | null;
  stats?: StudioStats | null;
  progress?: StudioProgress | null;
  timeline?: StudioTimeline | null;
  profile?: StudioProfile | null;
  badge?: StudioBadge | null;
  cta?: StudioCta | null;
  bento?: StudioBento | null;
  surface?: StudioSurface | null;
  // ——— end 129.11–129.20 ———
  action?: Action | null;
  platforms?: (typeof STUDIO_PLATFORMS)[number][];
  visibility?: (typeof STUDIO_VISIBILITY)[number];
  motion?: StudioMotion | null;
  /** 107.2 Kept in the editor, never shown in the app. */
  hidden?: boolean;
  /** Editor audit 3.3: the canvas doesn't select, move or resize it (its layer still does). Apps ignore it. */
  locked?: boolean;
  /** Editor audit 3.3: the project's text style it follows; changing the style changes its font. Apps ignore it. */
  text_style?: StudioTextStyle;
  /** Editor audit 3.3: its sizes, spacing and text on tablets (a screen at least 600 wide on its short side); the font field by field. */
  tablet?: StudioTablet;
  /**
   * 159 Its size was changed by hand, after Studio asked (lib/studio/auto-size.ts): `width` and `height` are then the
   * owner's. It holds the automatic sizes they replaced (null: none of its own, the layout's), which "Back to automatic"
   * puts back. Missing, its size is automatic: as its template or the layout designs it (a cover's top bar spans the cover).
   */
  manual_size?: StudioManualSize | null;
  translations?: Translations;
}

/** 159 The automatic sizes a size set by hand replaced (`StudioNode.manual_size`); null, none of its own. */
export interface StudioManualSize {
  width?: StudioSize | null;
  height?: StudioSize | null;
}

/** Editor audit 3.3: what can be different on tablets. */
export const STUDIO_TABLET_FIELDS = ["width", "height", "min_height", "padding", "margin", "gap", "columns", "per_view", "font", "text_align"] as const;
export type StudioTablet = Partial<Pick<StudioNode, (typeof STUDIO_TABLET_FIELDS)[number]>>;


/** 103R The bar at the top of a Studio page (`StudioHeader`). */
export interface StudioHeader {
  type: StudioHeaderType;
  title?: string | null;
  logo_url?: string | null;
  buttons?: StudioHeaderButton[];
  background?: string | null;
  color?: string | null;
  dark_background?: string | null;
  dark_color?: string | null;
  // ——— 130.20 Premium chrome: the header's premium style ———
  /** 130.20 Its premium style; missing, drawn by `type` as before (apps that don't know it draw `type`). */
  style?: StudioHeaderStyle;
  /** 130.20 A line under the large title (`large`, `photo`, `brand`), translated; missing, none. */
  subtitle?: string | null;
  /** 130.20 The `photo` style's photo; missing, the main to second colour gradient. */
  image_url?: string | null;
  /** 130.20 `large`, `photo` and `search` collapse on scroll; false keeps them open. */
  collapse?: boolean;
  /** 258 The masthead's date, by day and by night; missing, the page's muted text. 258 B The band's line under its title. */
  accent?: string | null;
  dark_accent?: string | null;
  /**
   * 267 The premium title's own face: its family (a free font, downloaded as the pages' are) and weight, on the
   * large, photo, search and glass styles (Nakhla School's look C: its titles in Playfair Display). Missing, the
   * app's font; apps before it and Arabic titles keep the app's.
   */
  font?: Pick<StudioFont, "family" | "weight"> | null;
  // ——— end 130.20 premium chrome ———
  /**
   * 208 The page its menu button opens (a page's address, the category menu's), full screen over
   * the page; missing, the side menu as before (and in apps before it).
   */
  menu_page?: string | null;
  translations?: Translations;
}

/** 103R A page designed in Yallapp Studio (`StudioPage`). */
export interface StudioPage {
  header?: StudioHeader | null;
  body: StudioNode;
  background?: string | null;
  dark_background?: string | null;
  show_tabs?: boolean;
  /**
   * 120 The app's own screen drawn under the page's elements (its list of
   * shipments, the ride map, the orders): the page is that screen's, its
   * header and elements over it. Missing, the page is its elements only.
   * 120.4 Also one of the screens opened from the tabs (lib/pages/inner-screens.ts).
   */
  screen?: StudioPageScreen | string;
}

export interface LayoutPage {
  slug: string;
  title: string;
  show_title: boolean;
  updated_at: string;
  translations?: Translations;
  /** 99.3 The page's background and a picture across its top; missing: none. */
  background?: PageBackground;
  header_image_url?: string | null;
  blocks: LayoutBlock[];
  /** 103R A Studio page: drawn instead of blocks (none). */
  studio?: StudioPage;
}

/** A layout without its version: what the dashboard edits. */
/** 109 How the bottom tabs look (`TabBar` in docs/api/openapi.yaml); a field left out keeps the usual look for it. */
export interface TabBarStyle {
  /** 119 The bar's design; missing, the app template's own (classic, pill or minimal). */
  design?: TabBarDesign;
  background?: string | null;
  dark_background?: string | null;
  /** The open tab's icon and name; null, the app's main colour. */
  active?: string | null;
  inactive?: string | null;
  /** 119 In dark mode; null, `active`/`inactive` made readable on a dark bar. */
  dark_active?: string | null;
  dark_inactive?: string | null;
  /** 258 For `ledger`: the line over the open tab, by day and by night; null, `active`. */
  indicator?: string | null;
  dark_indicator?: string | null;
  /** 0 to 32. */
  radius?: number;
  /** 0 to 24: 0, across the bottom of the screen; more, a floating bar. */
  margin?: number;
  font?: string | null;
  labels?: TabLabels;
  /** A tab's id, drawn as a round button raised in the middle: only when it's the middle one of three or five. */
  center?: string | null;
  /** 119 The account tab shows the person's photo instead of its icon. */
  avatar?: boolean;
}

export const TAB_LABELS = ["always", "active", "never"] as const;

/**
 * 119 The bar's designs: `classic` the icon in a soft pill over its name,
 * `pill` the open tab filled with its name beside the icon, `minimal` small
 * quiet names, `dot` a dot under the open tab, `line` a line over it,
 * `bubble` the open tab in a soft bubble with its name.
 */
export const TAB_BAR_DESIGNS = [
  "classic",
  "pill",
  "minimal",
  "dot",
  "line",
  "bubble",
  // 119 More: a frosted floating bar, a cut for the middle button, the open tab rising in a circle, an outlined pill,
  // a filled square, names only, a dark capsule, a segmented track, a folder's tab, a hanging drop, a glow, a colour per tab.
  "glass",
  "notch",
  "lift",
  "outline",
  "square",
  "text",
  "island",
  "segment",
  "folder",
  "drop",
  "glow",
  "colours",
  // 128 A floating bar with its own colours, the open tab a filled pill with its name, the others icons only.
  "float",
  // 129 A small dock in the middle, icons only, the open tab a filled circle.
  "dock",
  // 131.22 Leqaa's petal (for every app): a floating bar on a soft wash, the open tab a petal-shaped pill, the middle tab a raised bloom.
  "petal",
  // 258 The ledger (Bedo Pro's, for every app): flat on a hairline, a short line in its own colour over the open tab.
  "ledger",
] as const;
export type TabBarDesign = (typeof TAB_BAR_DESIGNS)[number];
export type TabLabels = (typeof TAB_LABELS)[number];

export interface LayoutContent {
  appearance: Appearance;
  languages: Languages;
  /** 109 Up to 10: with more than five, the app shows the first four and a More tab with the rest. */
  tabs: LayoutTab[];
  /** 109 How the bottom tabs look; missing, the app's usual bar. */
  tab_bar?: TabBarStyle;
  /** 82.5 The side menu, shaped like the tabs; missing or empty: none. */
  menu?: LayoutTab[];
  pages: LayoutPage[];
  /** 43 The owner's translations of the app's own interface strings; apps get them as string packs, never in the layout. */
  strings?: InterfaceStrings;
  /** 97.3 The look the app shows; missing: the standard one. */
  look_mode?: LookMode;
  /** 97.3 The look made from a Figma file, kept even while the standard look is shown. */
  figma_look?: FigmaLook;
  /** Editor audit 3.3: Studio text styles; missing ones are the editor's defaults. Apps ignore them. */
  text_styles?: Partial<Record<StudioTextStyle, StudioFont>>;
}

/** `Layout` in docs/api/platform.yaml: a published layout. */
export interface Layout extends LayoutContent {
  /** Changes on every publish, e.g. `2026-10-13T18:00:00Z.4`. */
  version: string;
}

export const LAYOUT_LIMITS = {
  minTabs: 2,
  // 109 With more than `shownTabs`, the app shows the first ones and a More tab with the rest.
  maxTabs: 10,
  shownTabs: 5,
  // 82.5 The side menu.
  maxMenu: 12,
  maxPages: 20,
  // 120.4 Pages drawn around the app's screens count apart, at most one per screen.
  maxScreenPages: 120,
  maxBlocks: 40,
  // 33 Entries in a block's list: each block's definition (lib/pages/blocks.ts).
  maxItems: 30,
  maxHandPicked: 30,
  /** The whole layout as JSON (43 without the interface strings). */
  maxBytes: 512 * 1024,
  /** 43 Interface strings: one string, and one language's as JSON. */
  stringChars: 2000,
  stringsBytes: 400 * 1024,
  htmlChars: 20_000,
} as const;

/** Texts a client writes, per object, that can carry translations. */
export const TRANSLATABLE = {
  page: ["title"],
  tab: ["label"],
  // 103R A Studio element's text, and the header's title.
  studio: ["text", "title"],
  // 130.20 And the premium header's line under its title.
  studioHeader: ["title", "subtitle"],
  // 318.5 A Studio form's button and the text after sending.
  studioForm: ["submit_label", "success_text"],
  block: ["title", "heading", "subheading", "html", "label", "placeholder", "text", "ended_text", "note", "address", "name", "submit_label", "success_text"],
} as const;

/** 33 A block's lists whose entries have texts, and those texts. */
export const TRANSLATABLE_ENTRIES = {
  slides: ["heading", "subheading"],
  links: ["label"],
  quotes: ["text", "name", "role"],
  questions: ["question", "answer"],
  people: ["name", "role", "bio"],
  stats: ["value", "label"],
  // 99.4
  cards: ["title", "text"],
  images: ["caption"],
  fields: ["label"],
} as const;
export type EntryList = keyof typeof TRANSLATABLE_ENTRIES;
export const ENTRY_LISTS = Object.keys(TRANSLATABLE_ENTRIES) as EntryList[];

// 11.9 Defaults for new apps

/** The look and languages a new app's first layout starts with, set in the admin. */
export interface AppDefaultsSetting {
  appearance: Omit<Appearance, "secondary_color">;
  languages: Languages;
}

/** 120.4 The app's own pages, the ones `LAYOUT_LIMITS.maxPages` counts: not those drawn around the app's screens. */
export function ownPageCount(pages: readonly { studio?: { screen?: unknown } | null }[]): number {
  return pages.filter((p) => !p.studio?.screen).length;
}
