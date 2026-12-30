import type { App } from "../data/types";
import { yallappSignsIn } from "../hosted/sign-in-methods";
import { siteLinkProblem } from "../links/selling";
import { ICON_NAME } from "../pages/icons";
import { withoutStaleScreenTexts, type WordForms } from "../pages/template-translations";
import { isLanguageCode } from "../i18n/locales";
// 130.21 The system screens' premium look.
import { parseSystemLook, type SystemScreensLook } from "./premium-chrome";
// 130.52 Studio's course screens.
import { parseCourseScreens, type CourseScreens } from "./course-screens";
// 131 The store checkout's look (131.25 its premium gift look too).
import { parseCheckoutLook, type CheckoutLook } from "./checkout-look";

/**
 * 118.3 Yallapp Studio: the sign-in screen's look and the account menu, as
 * the owner designs them on Studio › Sign-in & account. Kept in the app's
 * hosted settings and served in `Config.screens`; the app shows them at its
 * next start, with no new build. Texts are per language (the app's
 * languages); the app picks its language's, else its own words.
 */

/** 123 `premium`: the premium academy's, the welcome large over the photo (or the app's colours) and the form on a card at the foot. */
export const SIGN_IN_STYLES = ["classic", "photo", "card", "minimal", "premium", "band"] as const;
export type SignInStyle = (typeof SIGN_IN_STYLES)[number];

/** Per language code (en, ar, tr, …): the owner's words. */
export type ScreenTexts = Record<string, string>;

export interface SignInLook {
  style: SignInStyle;
  /** The photo of `photo` and `card` (a Media or https address). */
  image_url: string | null;
  /** Instead of "Welcome", and the line under it. */
  title: ScreenTexts;
  subtitle: ScreenTexts;
  show_logo: boolean;
  /** 258 For `band`: a line with an info icon under the form, per language; missing, none. */
  note?: ScreenTexts;
  /** 258 For `band`: the page under the band, by day and by night; missing, the app's. */
  background?: string | null;
  dark_background?: string | null;
  /** 258 For `band`: its links (Show, Forgot password?), by day and by night; missing, the app's link colour. */
  accent?: string | null;
  dark_accent?: string | null;
  /** 258 For `band`: the first field's name, per language (e.g. "Email or username"); missing, the app's "Email address". With it, a username is taken too where sign-in is by password. */
  email_label?: ScreenTexts;
  /**
   * 258 For `band`: the site's registration page; set, an outlined "Create account" under the button opens it in the app with the site's header and footer hidden. Missing, no button.
   * Always an https page on the app's own site, never one to buy, pay or order (lib/links/selling.ts).
   */
  register_url?: string | null;
  /** The registration page per language code, for a site with a page in each (`ar`: its Arabic one); the app's main language's is served as `register_url`. */
  register_urls?: Record<string, string>;
}

/**
 * 118.3 The account menu's entries the app knows, in its own order. An app
 * shows those that belong to it (its type, its features); a key the app
 * doesn't know is skipped.
 */
export const ACCOUNT_ITEMS = [
  "orders",
  "points",
  // 289.16 My groups (group buying): a shop with group deals, for a signed-in customer.
  "groups",
  "certificates",
  "memberships",
  "quiz_results",
  "live_classes",
  "learning_paths",
  "achievements",
  "wishlist",
  "downloads",
  "my_courses",
  "restaurant",
  "teachers",
  "teacher",
  "teach",
  "shipments",
  "food_orders",
  "rides",
  "chat",
  "notifications",
  // 258 C The account's own pages and the app's choices, as entries of their own (Bedo Pro's groups).
  "edit_profile",
  "password",
  "devices",
  "language",
  "appearance",
  "settings",
  "help",
  "privacy",
  "terms",
] as const;
export type AccountItemKey = (typeof ACCOUNT_ITEMS)[number];

/** 258 C The account's own pages: newer than the menus saved before them. */
const NEWER_ITEMS: ReadonlySet<string> = new Set(["edit_profile", "password", "devices", "language", "appearance"]);

/**
 * The saved entries, then every entry the app knows that isn't there, in its
 * order. A menu saved before the account's own pages were entries gets them
 * off, so the app shows it as before until the owner turns them on.
 */
export function menuWithAllItems(saved: readonly AccountMenuEntry[] | undefined): AccountMenuEntry[] {
  const list: AccountMenuEntry[] = [...(saved ?? [])];
  for (const key of ACCOUNT_ITEMS) {
    if (list.some((e) => e.key === key)) continue;
    list.push({ key, hidden: !!saved?.length && NEWER_ITEMS.has(key), label: {}, icon: null });
  }
  return list;
}

/** 118.3 Always shown: Settings has "Delete account", and the stores ask for the privacy policy and the terms. Sign out is always last. */
export const REQUIRED_ACCOUNT_ITEMS: readonly AccountItemKey[] = ["settings", "privacy", "terms"];

export interface AccountMenuEntry {
  /** One of [ACCOUNT_ITEMS], or `link`: the owner's own entry. */
  key: AccountItemKey | "link";
  hidden: boolean;
  /** The owner's name for it, per language; empty: the app's own. */
  label: ScreenTexts;
  /** A Material Symbols name; null: the app's own. */
  icon: string | null;
  /** `link`: an https address, or a Studio page of the app. */
  url?: string | null;
  page_slug?: string | null;
  /** 258 C A heading that starts a new group at this entry (per language); missing, the entry stays in the group above. */
  section?: ScreenTexts;
}

/** 118.3 The menu's top: the name and photo, a card in the app's colour, a cover with shortcuts, quick tiles, or a dark page with a membership card. */
/** 123 `academy`: the premium academy's card with the courses, certificates and hours, and the dark mode, notifications and language at hand. */
/** 258 C `ledger`: the card in the main colour with the initials, the academy's name, the email and a pencil, and two tiles under it (Bedo Pro's). */
export const ACCOUNT_HEADERS = ["plain", "card", "cover", "tiles", "night", "academy", "ledger"] as const;
export type AccountHeader = (typeof ACCOUNT_HEADERS)[number];

export interface AccountMenu {
  header: AccountHeader;
  /** `night`: the membership card's colour (#RRGGBB); null: gold. */
  accent?: string | null;
  /** In the order shown. Entries the app knows that aren't here follow, in its own order. */
  items: AccountMenuEntry[];
  /** 258 C `tiles`: each icon on a soft tile in the link colour, the headings in small spaced capitals (Bedo Pro's); missing, rows. */
  list?: (typeof ACCOUNT_LISTS)[number];
}
export const ACCOUNT_LISTS = ["rows", "tiles"] as const;

/**
 * 122 How a course shows in the lists (the catalog, My courses, a teacher's
 * and a bundle's courses): `classic` a row, `rich` a larger row with the
 * teacher's photo, `cover` a wide picture with the course over it, `tile`
 * the picture over the course; its corners; and what it leaves out.
 */
/** 123 `premium`: the premium academy's row, the price at its end. */
export const COURSE_CARD_STYLES = ["classic", "rich", "cover", "tile", "premium"] as const;
export const COURSE_CARD_FACTS = ["teacher", "rating", "price", "lessons"] as const;
export type CourseCardStyle = (typeof COURSE_CARD_STYLES)[number];
export type CourseCardFact = (typeof COURSE_CARD_FACTS)[number];
export interface CourseCardLook {
  style: CourseCardStyle;
  /** 0 to 32; missing, the look's own. */
  radius?: number;
  hide: CourseCardFact[];
}

/**
 * 122 A course's page: `classic` its picture over the course, `full` a tall
 * picture with the course's name and facts on it; its purchase bar
 * `classic` or `glass` (frosted over the page); the tab it opens on for
 * people not enrolled; and what it leaves out.
 */
export const COURSE_PAGE_COVERS = ["classic", "full"] as const;
export const COURSE_PAGE_BARS = ["classic", "glass"] as const;
export const COURSE_PAGE_TABS = ["overview", "curriculum"] as const;
export const COURSE_PAGE_FACTS = ["students", "level", "duration", "certificate", "reviews"] as const;
export type CoursePageFact = (typeof COURSE_PAGE_FACTS)[number];
export interface CoursePageLook {
  cover: (typeof COURSE_PAGE_COVERS)[number];
  bar: (typeof COURSE_PAGE_BARS)[number];
  first_tab?: (typeof COURSE_PAGE_TABS)[number];
  hide: CoursePageFact[];
  /** 123 The premium academy's page: the subject and certificate on the cover, the teacher on a card to follow, the tabs as chips, the purchase in gold. */
  look?: "premium";
}

export interface StudioScreens {
  sign_in?: SignInLook | null;
  account_menu?: AccountMenu | null;
  /** 122 The courses' card in the lists (academies). */
  course_card?: CourseCardLook | null;
  /** 122 A course's page (academies). */
  course_page?: CoursePageLook | null;
  /** 123 The screens drawn in a look of their own: the catalog as Explore, the others premium. */
  looks?: ScreenLooks;
  /** 124.15 The screen the app shows while it opens. */
  launch?: LaunchLook | null;
  /** 130.21 The premium look of the app's system screens (lib/studio/premium-chrome.ts); missing, the app's own. */
  system?: SystemScreensLook | null;
  /** 130.52 The academy's course screens in one premium look (lib/studio/course-screens.ts); missing, as above. */
  courses?: CourseScreens | null;
  /** 131 The store checkout's look, and the gift checkout (131.25 its premium five-step look; lib/studio/checkout-look.ts); missing, the app's own. */
  checkout?: CheckoutLook | null;
  /** 258 C Settings as picture cards (the language, the appearance) and the alerts with a line each; missing, the app's rows. */
  settings?: SettingsLook | null;
  /** 258 C The academy's search on a page of its own: the line to type in at the top, then words to try; missing, the catalog's search. */
  search?: SearchLook | null;
  /** 313 The shop and every product's card in a flower look (`SHOP_LOOKS`); missing, the app's own. */
  shop?: { look: ShopLookName } | null;
  /** 304 A language button on the sign-in screen: the flower shop's apps (lib/pages/language-switch.ts `withLanguageButton`); only served, never saved. */
  language_switch?: boolean;
}

/**
 * 313 How the app draws the shop's screen and every product's card in the
 * flower looks: the bouquet without its plain backdrop on a petal (`petal`),
 * on its own colour (`tint`), on glass with an index of names beside the
 * cards (`glass`), or in an arch (`arch`).
 */
export const SHOP_LOOKS = ["petal", "tint", "glass", "arch"] as const;
export type ShopLookName = (typeof SHOP_LOOKS)[number];

/** 258 C The alerts Settings shows in its cards look (academies), in the owner's order, names and lines. */
export const SETTINGS_ALERTS = ["new_lessons", "announcements", "daily_reminder"] as const;
export type SettingsAlertKey = (typeof SETTINGS_ALERTS)[number];
export interface SettingsAlert {
  key: SettingsAlertKey;
  hidden: boolean;
  /** The owner's name and the line under it, per language; empty: the app's own name, no line. */
  title: ScreenTexts;
  line: ScreenTexts;
}
export interface SettingsLook {
  look: "cards";
  alerts: SettingsAlert[];
}
export interface SearchLook {
  /** Words to try under the line, per language (at most [SCREEN_LIMITS.suggestions]). */
  suggestions: ScreenTexts[];
}

/**
 * 123 A screen's own look (`Config.screens.looks`): the catalog as the
 * premium academy's Explore (a large title, the search with the filters in
 * it, the subjects as icons), My courses, a lesson, the code screen and the
 * cart in their premium looks.
 */
// 258 C `notifications: grouped`: the new ones under New, the rest under Earlier, each with its icon on a tile (Bedo Pro's).
export const SCREEN_LOOKS = { catalog: "explore", my_courses: "premium", lesson: "premium", code: "premium", cart: "premium", notifications: "grouped" } as const;
export type ScreenLookKey = keyof typeof SCREEN_LOOKS;
/** 258 B The catalog's other look: a contact sheet (Bedo Pro's Courses). */
export const CATALOG_SHEET = "sheet" as const;
export type ScreenLooks = Partial<{ [K in Exclude<ScreenLookKey, "catalog" | "my_courses">]: (typeof SCREEN_LOOKS)[K] } & { catalog: "explore" | typeof CATALOG_SHEET; my_courses: "premium" | typeof CATALOG_SHEET }>;

/**
 * 124.15 The launch screen: what people see while the app opens, in one of
 * five looks (`signature` the logo on a halo with a sliding bar, `cinema`
 * a large photo with the name at its foot, `aurora` drifting colours round
 * a glass disc, `editorial` an arch picture with the logo over its edge,
 * `monogram` the mark in a turning ring). Each part has the look's own
 * default; the colours follow the project's main and second colours unless
 * changed here. The app keeps it and shows it from its next start.
 */
// 258 `crest` (Bedo Pro's): the logo large as it is, the app's name in spaced capitals, the subtitle, a short line
// filling in the second colour, the title quietly at the foot, a crest's fine lines in a corner.
export const LAUNCH_LOOKS = ["signature", "cinema", "aurora", "editorial", "monogram", "crest"] as const;
export type LaunchStyle = (typeof LAUNCH_LOOKS)[number];
export const LAUNCH_BACKGROUNDS = ["color", "gradient", "photo"] as const;
export type LaunchBackgroundType = (typeof LAUNCH_BACKGROUNDS)[number];
export const LAUNCH_DIRECTIONS = ["vertical", "diagonal", "radial"] as const;
export type LaunchDirection = (typeof LAUNCH_DIRECTIONS)[number];
export const LAUNCH_LOGOS = ["icon", "logo", "picture"] as const;
export type LaunchLogo = (typeof LAUNCH_LOGOS)[number];
export const LAUNCH_LOGO_SIZES = ["s", "m", "l", "xl"] as const;
export type LaunchLogoSize = (typeof LAUNCH_LOGO_SIZES)[number];
export const LAUNCH_LOGO_SHAPES = ["rounded", "circle", "as_is"] as const;
export type LaunchLogoShape = (typeof LAUNCH_LOGO_SHAPES)[number];
export const LAUNCH_LOADERS = ["bar", "ring", "dots", "steps", "none"] as const;
export type LaunchLoader = (typeof LAUNCH_LOADERS)[number];
export const LAUNCH_THEMES = ["system", "light", "dark"] as const;
export type LaunchTheme = (typeof LAUNCH_THEMES)[number];

/** Each look's own loading sign and background. */
export const LAUNCH_DEFAULT_LOADER: Record<LaunchStyle, LaunchLoader> = { signature: "bar", cinema: "bar", aurora: "dots", editorial: "steps", monogram: "ring", crest: "bar" };
export const LAUNCH_DEFAULT_BACKGROUND: Record<LaunchStyle, LaunchBackgroundType> = { signature: "color", cinema: "photo", aurora: "color", editorial: "photo", monogram: "color", crest: "color" };
/** How dark a photo is made under the words, in light and in dark (0 to 80 %). */
export const LAUNCH_DEFAULT_OVERLAY: Record<LaunchStyle, { light: number; dark: number }> = {
  signature: { light: 40, dark: 55 },
  cinema: { light: 0, dark: 25 },
  aurora: { light: 35, dark: 50 },
  editorial: { light: 0, dark: 28 },
  monogram: { light: 45, dark: 60 },
  crest: { light: 40, dark: 55 },
};
export const LAUNCH_LIMITS = { title: 40, subtitle: 80, overlay: 80 } as const;

export interface LaunchBackground {
  type: LaunchBackgroundType;
  /** `color`: #RRGGBB; null, the look's own. */
  color: string | null;
  /** `gradient`: its two colours (#RRGGBB); null, the main and the second colour. */
  from: string | null;
  to: string | null;
  direction: LaunchDirection;
  /** `photo`: an https address; without one, the main to second colour gradient. */
  image_url: string | null;
  /** `photo`: how dark it is made, 0 to 80 (%); null, the look's own. */
  overlay: number | null;
  /** The words on it (#RRGGBB); null, light on a dark background and dark on a light one. */
  text_color: string | null;
}

export interface LaunchLook {
  look: LaunchStyle;
  /** In light, and the photo in dark when `background_dark` is null. */
  background: LaunchBackground;
  /** In dark; null, the look's dark colours (a photo stays, darker). */
  background_dark: LaunchBackground | null;
  /** `icon` the app's icon, `logo` its logo, `picture` `logo_url`; each falls back to the next, then the initials. */
  logo: LaunchLogo;
  logo_url: string | null;
  logo_size: LaunchLogoSize;
  logo_shape: LaunchLogoShape;
  /** Per language; empty, the app's name. */
  title: ScreenTexts;
  /** The line under it, per language; may be empty. */
  subtitle: ScreenTexts;
  loader: LaunchLoader;
  /** `system`: as the phone (and the app's own setting) is. */
  theme: LaunchTheme;
  /** #RRGGBB; null, the project's. */
  main_color: string | null;
  second_color: string | null;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

function hexOrNull(value: unknown, problems: string[]): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && HEX.test(value)) return value.toUpperCase();
  problems.push("A launch screen colour must be like #1D2B4F.");
  return null;
}

function pickOf<T extends string>(list: readonly T[], value: unknown, fallback: T): T {
  return (list as readonly unknown[]).includes(value) ? (value as T) : fallback;
}

/** The look's own background: its colours, or for Cinema and Editorial the photo (the gradient until there is one). */
export function defaultLaunchBackground(style: LaunchStyle): LaunchBackground {
  return { type: LAUNCH_DEFAULT_BACKGROUND[style], color: null, from: null, to: null, direction: "diagonal", image_url: null, overlay: null, text_color: null };
}

function launchBackground(value: unknown, style: LaunchStyle, problems: string[]): LaunchBackground | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const b = value as Record<string, unknown>;
  const image = httpsUrl(b.image_url);
  if (b.image_url && !image) problems.push("The launch screen photo's address isn't one the app can open.");
  let overlay: number | null = null;
  if (b.overlay !== null && b.overlay !== undefined) {
    if (typeof b.overlay === "number" && Number.isFinite(b.overlay) && b.overlay >= 0 && b.overlay <= LAUNCH_LIMITS.overlay) overlay = Math.round(b.overlay);
    else problems.push(`The photo's darkness must be 0 to ${LAUNCH_LIMITS.overlay}%.`);
  }
  return {
    type: pickOf(LAUNCH_BACKGROUNDS, b.type, LAUNCH_DEFAULT_BACKGROUND[style]),
    color: hexOrNull(b.color, problems),
    from: hexOrNull(b.from, problems),
    to: hexOrNull(b.to, problems),
    direction: pickOf(LAUNCH_DIRECTIONS, b.direction, "diagonal"),
    image_url: image,
    overlay,
    text_color: hexOrNull(b.text_color, problems),
  };
}

/** 124.15 The launch screen as saved, checked: unknown values back to the look's own, colours #RRGGBB, addresses https, texts within their lengths. */
export function parseLaunchLook(value: unknown, problems: string[]): LaunchLook | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const l = value as Record<string, unknown>;
  const look = pickOf(LAUNCH_LOOKS, l.look, "signature");
  const logo = pickOf(LAUNCH_LOGOS, l.logo, "logo");
  const logoUrl = httpsUrl(l.logo_url);
  if (l.logo_url && !logoUrl) problems.push("The launch screen picture's address isn't one the app can open.");
  if (logo === "picture" && !logoUrl) problems.push("Choose the picture for the launch screen.");
  return {
    look,
    background: launchBackground(l.background, look, problems) ?? defaultLaunchBackground(look),
    background_dark: launchBackground(l.background_dark, look, problems),
    logo,
    logo_url: logo === "picture" ? logoUrl : null,
    logo_size: pickOf(LAUNCH_LOGO_SIZES, l.logo_size, "l"),
    logo_shape: pickOf(LAUNCH_LOGO_SHAPES, l.logo_shape, "rounded"),
    title: texts(l.title, LAUNCH_LIMITS.title, problems, "The launch screen's title"),
    subtitle: texts(l.subtitle, LAUNCH_LIMITS.subtitle, problems, "The line under the launch screen's title"),
    loader: pickOf(LAUNCH_LOADERS, l.loader, LAUNCH_DEFAULT_LOADER[look]),
    theme: pickOf(LAUNCH_THEMES, l.theme, "system"),
    main_color: hexOrNull(l.main_color, problems),
    second_color: hexOrNull(l.second_color, problems),
  };
}

/** 124.15 The pictures a launch screen uses (a project's file carries them). */
export function launchPictures(launch: LaunchLook | null | undefined): string[] {
  if (!launch) return [];
  return [...new Set([launch.background.image_url, launch.background_dark?.image_url ?? null, launch.logo_url].filter((u): u is string => !!u))];
}

/** 124.15 The launch screen with its pictures at their new addresses; one without a new https address is left out (a photo falls back to the gradient, a picture to the logo). */
export function withLaunchPictures(launch: LaunchLook, moved: ReadonlyMap<string, string>): LaunchLook {
  const to = (url: string | null) => (url ? (moved.get(url) ?? (/^https:\/\//.test(url) ? url : null)) : null);
  const logoUrl = to(launch.logo_url);
  return {
    ...launch,
    background: { ...launch.background, image_url: to(launch.background.image_url) },
    background_dark: launch.background_dark ? { ...launch.background_dark, image_url: to(launch.background_dark.image_url) } : null,
    logo: launch.logo === "picture" && !logoUrl ? "logo" : launch.logo,
    logo_url: logoUrl,
  };
}

/**
 * What the screens are checked against: the app's own website (the
 * sign-in's Create account page must be on it), and whether a link that
 * fails is left out (a template's or a design file's screens) instead of
 * being a problem to fix (the owner's own).
 */
export interface ScreensParseOptions {
  siteUrl?: string | null;
  dropBadLinks?: boolean;
}

export const SCREEN_LIMITS = { title: 60, subtitle: 140, label: 40, links: 8, suggestions: 8, line: 80 } as const;

const LANGUAGE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;

/** An https address (the Media library's included), or null. */
function httpsUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost") ? url.toString() : null;
  } catch {
    return null;
  }
}

function texts(value: unknown, max: number, problems: string[], what: string): ScreenTexts {
  const out: ScreenTexts = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return out;
  for (const [lang, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!LANGUAGE.test(lang) || typeof raw !== "string") continue;
    const text = raw.trim();
    if (!text) continue;
    if ([...text].length > max) {
      problems.push(`${what} can have up to ${max} characters.`);
      continue;
    }
    out[lang] = text;
  }
  return out;
}

/**
 * 118.3 The owner's design as saved, checked: unknown entries dropped, the
 * required entries never hidden, each kind of entry once, links with an
 * address. `problems` lists what to fix (English; the dashboard translates).
 */
export function parseStudioScreens(input: unknown, options: ScreensParseOptions = {}): { screens: StudioScreens; problems: string[] } {
  const problems: string[] = [];
  const v = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const screens: StudioScreens = {};

  const s = v.sign_in && typeof v.sign_in === "object" ? (v.sign_in as Record<string, unknown>) : null;
  if (s) {
    const style = (SIGN_IN_STYLES as readonly string[]).includes(String(s.style)) ? (s.style as SignInStyle) : "classic";
    const image = httpsUrl(s.image_url);
    if (s.image_url && !image) problems.push("The photo's address isn't one the app can open.");
    if ((style === "photo" || style === "card") && !image) problems.push("Choose a photo for this look.");
    screens.sign_in = {
      style,
      image_url: style === "photo" || style === "card" || style === "premium" ? image : null,
      title: texts(s.title, SCREEN_LIMITS.title, problems, "The welcome"),
      subtitle: texts(s.subtitle, SCREEN_LIMITS.subtitle, problems, "The line under the welcome"),
      show_logo: s.show_logo !== false,
    };
    // 258 The band's line under the form and its page colours.
    const note = texts(s.note, SCREEN_LIMITS.subtitle, problems, "The line under the form");
    if (Object.keys(note).length) screens.sign_in.note = note;
    // 258 The band's first field's name and its Create account page.
    const emailLabel = texts(s.email_label, SCREEN_LIMITS.label, problems, "The first field's name");
    if (Object.keys(emailLabel).length) screens.sign_in.email_label = emailLabel;
    // The Create account page: on the app's own site, never a page to buy, pay or order.
    const registerProblem = (raw: unknown): string | null => {
      const url = httpsUrl(raw);
      if (!url) return "The Create account page's address isn't one the app can open.";
      const problem = siteLinkProblem(url, options.siteUrl ?? null);
      if (problem === "site") return "The Create account page must be a page on the app's own website (https).";
      if (problem === "selling") return "The Create account page can't be a page to buy, pay or order.";
      return null;
    };
    const register = s.register_url ? httpsUrl(s.register_url) : null;
    if (s.register_url) {
      const problem = registerProblem(s.register_url);
      if (problem && !options.dropBadLinks) problems.push(problem);
      else if (!problem && register) screens.sign_in.register_url = register;
    }
    if (s.register_urls && typeof s.register_urls === "object" && !Array.isArray(s.register_urls)) {
      const urls: Record<string, string> = {};
      for (const [lang, raw] of Object.entries(s.register_urls as Record<string, unknown>)) {
        if (!LANGUAGE.test(lang) || !raw) continue;
        const problem = registerProblem(raw);
        if (problem && !options.dropBadLinks) problems.push(problem);
        else if (!problem) urls[lang] = httpsUrl(raw)!;
      }
      if (Object.keys(urls).length && screens.sign_in.register_url) screens.sign_in.register_urls = urls;
    }
    for (const key of ["background", "dark_background", "accent", "dark_accent"] as const) {
      const colour = hexOrNull(s[key], problems);
      if (colour) screens.sign_in[key] = colour;
    }
  }

  const m = v.account_menu && typeof v.account_menu === "object" ? (v.account_menu as Record<string, unknown>) : null;
  if (m) {
    const header = (ACCOUNT_HEADERS as readonly string[]).includes(String(m.header)) ? (m.header as AccountHeader) : "plain";
    const seen = new Set<string>();
    const items: AccountMenuEntry[] = [];
    let links = 0;
    for (const raw of Array.isArray(m.items) ? m.items : []) {
      if (!raw || typeof raw !== "object") continue;
      const e = raw as Record<string, unknown>;
      const key = String(e.key);
      const builtIn = (ACCOUNT_ITEMS as readonly string[]).includes(key);
      if (!builtIn && key !== "link") continue;
      if (builtIn && seen.has(key)) continue;
      const icon = typeof e.icon === "string" && ICON_NAME.test(e.icon) ? e.icon : null;
      const label = texts(e.label, SCREEN_LIMITS.label, problems, "A name in the menu");
      // 258 C A group's heading.
      const heading = e.section && typeof e.section === "object" ? texts(e.section, SCREEN_LIMITS.label, problems, "A group's heading in the menu") : {};
      const section = Object.keys(heading).length ? { section: heading } : {};
      if (key === "link") {
        links += 1;
        if (links > SCREEN_LIMITS.links) {
          problems.push(`Keep at most ${SCREEN_LIMITS.links} of your own entries.`);
          continue;
        }
        const url = httpsUrl(e.url);
        const slug = typeof e.page_slug === "string" && SLUG.test(e.page_slug) ? e.page_slug : null;
        if (!url && !slug) {
          problems.push("Give each of your own entries an https address or one of your pages.");
          continue;
        }
        if (!Object.keys(label).length) {
          problems.push("Give each of your own entries a name.");
          continue;
        }
        items.push({ key: "link", hidden: e.hidden === true, label, icon: icon ?? "link", ...(slug ? { page_slug: slug } : { url }), ...section });
        continue;
      }
      seen.add(key);
      const required = (REQUIRED_ACCOUNT_ITEMS as readonly string[]).includes(key);
      items.push({ key: key as AccountItemKey, hidden: required ? false : e.hidden === true, label, icon, ...section });
    }
    const accent = typeof m.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(m.accent) ? m.accent.toUpperCase() : null;
    const list = m.list === "tiles" ? ({ list: "tiles" } as const) : {};
    screens.account_menu = { header, ...(header === "night" && accent ? { accent } : {}), items, ...list };
  }
  // 122 The courses' card.
  const cc = v.course_card && typeof v.course_card === "object" ? (v.course_card as Record<string, unknown>) : null;
  if (cc) {
    const style = (COURSE_CARD_STYLES as readonly string[]).includes(String(cc.style)) ? (cc.style as CourseCardStyle) : "classic";
    const radius = typeof cc.radius === "number" && Number.isFinite(cc.radius) ? Math.round(cc.radius) : null;
    if (radius !== null && (radius < 0 || radius > 32)) problems.push("The card's corners must be 0 to 32.");
    const hide = [...new Set((Array.isArray(cc.hide) ? cc.hide : []).filter((f): f is CourseCardFact => (COURSE_CARD_FACTS as readonly unknown[]).includes(f)))];
    screens.course_card = { style, ...(radius !== null && radius >= 0 && radius <= 32 ? { radius } : {}), hide };
  }
  // 122 A course's page.
  const cp = v.course_page && typeof v.course_page === "object" ? (v.course_page as Record<string, unknown>) : null;
  if (cp) {
    const pick = <T extends string>(list: readonly T[], value: unknown, fallback: T): T => ((list as readonly unknown[]).includes(value) ? (value as T) : fallback);
    const first = (COURSE_PAGE_TABS as readonly unknown[]).includes(cp.first_tab) ? (cp.first_tab as CoursePageLook["first_tab"]) : undefined;
    const hide = [...new Set((Array.isArray(cp.hide) ? cp.hide : []).filter((f): f is CoursePageFact => (COURSE_PAGE_FACTS as readonly unknown[]).includes(f)))];
    screens.course_page = { cover: pick(COURSE_PAGE_COVERS, cp.cover, "classic"), bar: pick(COURSE_PAGE_BARS, cp.bar, "classic"), ...(first ? { first_tab: first } : {}), hide, ...(cp.look === "premium" ? { look: "premium" as const } : {}) };
  }
  // 123 The screens' own looks: the known ones, each with its one look.
  const lk = v.looks && typeof v.looks === "object" ? (v.looks as Record<string, unknown>) : null;
  if (lk) {
    const looks: Record<string, string> = {};
    for (const [key, look] of Object.entries(SCREEN_LOOKS)) if (lk[key] === look) looks[key] = look;
    if (lk.catalog === CATALOG_SHEET) looks.catalog = CATALOG_SHEET;
    if (lk.my_courses === CATALOG_SHEET) looks.my_courses = CATALOG_SHEET;
    if (Object.keys(looks).length) screens.looks = looks as ScreenLooks;
  }
  // 124.15 The launch screen.
  const launch = parseLaunchLook(v.launch, problems);
  if (launch) screens.launch = launch;
  // 130.21 The system screens' premium look.
  const system = parseSystemLook(v.system, problems);
  if (system) screens.system = system;
  // 130.52 The course screens' look.
  const courses = parseCourseScreens(v.courses, problems);
  if (courses) screens.courses = courses;
  // 131 The store checkout's look (131.25 its premium gift look too).
  const checkout = parseCheckoutLook(v.checkout, problems);
  if (checkout) screens.checkout = checkout;
  // 313 The shop in a flower look.
  const shop = v.shop && typeof v.shop === "object" ? (v.shop as Record<string, unknown>).look : null;
  if ((SHOP_LOOKS as readonly unknown[]).includes(shop)) screens.shop = { look: shop as ShopLookName };
  // 258 C Settings' cards and the search page.
  const st = v.settings && typeof v.settings === "object" ? (v.settings as Record<string, unknown>) : null;
  if (st && st.look === "cards") {
    const alerts: SettingsAlert[] = [];
    for (const raw of Array.isArray(st.alerts) ? st.alerts : []) {
      if (!raw || typeof raw !== "object") continue;
      const a = raw as Record<string, unknown>;
      if (!(SETTINGS_ALERTS as readonly unknown[]).includes(a.key) || alerts.some((x) => x.key === a.key)) continue;
      alerts.push({ key: a.key as SettingsAlertKey, hidden: a.hidden === true, title: texts(a.title, SCREEN_LIMITS.label, problems, "An alert's name"), line: texts(a.line, SCREEN_LIMITS.line, problems, "An alert's line") });
    }
    screens.settings = { look: "cards", alerts };
  }
  const se = v.search && typeof v.search === "object" ? (v.search as Record<string, unknown>) : null;
  if (se) {
    const all = (Array.isArray(se.suggestions) ? se.suggestions : []).map((w) => texts(w, SCREEN_LIMITS.label, problems, "A word to try")).filter((w) => Object.keys(w).length);
    if (all.length > SCREEN_LIMITS.suggestions) problems.push(`Keep at most ${SCREEN_LIMITS.suggestions} words to try.`);
    screens.search = { suggestions: all.slice(0, SCREEN_LIMITS.suggestions) };
  }
  return { screens, problems: [...new Set(problems)] };
}

/**
 * 118.3 Whether the app gets Studio's screens: a Studio project on the hosted
 * API, or on its own API that Yallapp signs people in to (the app reads them
 * from Yallapp's `/config` with the sign-in rules), 121 or on a WordPress site
 * (the plugin gets them with its license check, `LicenseStatus.screens`, and
 * serves them in its `/config`). Another own API sends `Config.screens`
 * itself.
 */
export function studioScreensOn(app: Pick<App, "section" | "backend"> & { hostedSettings?: App["hostedSettings"] }): boolean {
  return app.section === "studio" && (app.backend === "hosted" || app.backend === "wordpress" || yallappSignsIn(app));
}

/** 258 The screens Studio shows and edits: a template's waiting for the next publish, else the app's. */
export function draftScreensOf(app: { hostedSettings?: App["hostedSettings"] }): StudioScreens | null {
  return app.hostedSettings?.studioScreensPending ?? app.hostedSettings?.studioScreens ?? null;
}

/** 258 The app's settings with screens the owner saved: live at once, and nothing waiting any more. */
export function withLiveScreens<T extends { studioScreens?: StudioScreens | null; studioScreensPending?: StudioScreens | null }>(settings: T, screens: StudioScreens | null): T {
  return { ...settings, studioScreens: screens, studioScreensPending: null };
}

/**
 * The sign-in screen as the app gets it: its Create account page only when
 * it is on the app's own site and not one to buy or pay (one saved before
 * that check, or a template's for another site, is left out), in the app's
 * main language when the site has a page in it.
 */
export function signInServed(look: SignInLook, siteUrl: string | null, language: string | null): SignInLook {
  const ok = (url: string | null | undefined): url is string => !!url && siteLinkProblem(url, siteUrl) === null;
  const { register_url, register_urls, ...rest } = look;
  if (!ok(register_url)) return rest;
  const urls = Object.fromEntries(Object.entries(register_urls ?? {}).filter(([, url]) => ok(url)));
  const main = language ? (urls[language] ?? urls[language.split("-")[0] ?? language]) : undefined;
  return { ...rest, register_url: main ?? register_url, ...(Object.keys(urls).length ? { register_urls: urls } : {}) };
}

/**
 * 118.3 `Config.screens`, or nothing when the owner hasn't designed them.
 * 156 With the app's main language (`language`), without the template's
 * words in other languages for a text the owner changed in it
 * (lib/pages/template-translations.ts).
 */
export function screensConfig(
  app: Pick<App, "section" | "backend"> & { hostedSettings?: App["hostedSettings"]; appName?: string | null; siteUrl?: string | null },
  options: { language?: string | null; words?: readonly WordForms[] } = {},
): { screens?: StudioScreens } {
  const stored = app.hostedSettings?.studioScreens;
  const saved = stored ? withoutStaleScreenTexts(stored, options.language, isLanguageCode, { appName: app.appName, more: options.words }) : stored;
  if (!saved || !studioScreensOn(app)) return {};
  const screens: StudioScreens = {};
  if (saved.sign_in) screens.sign_in = signInServed(saved.sign_in, app.siteUrl ?? null, options.language ?? null);
  if (saved.account_menu) screens.account_menu = saved.account_menu;
  if (saved.course_card) screens.course_card = saved.course_card;
  if (saved.course_page) screens.course_page = saved.course_page;
  if (saved.looks && Object.keys(saved.looks).length) screens.looks = saved.looks;
  if (saved.launch) screens.launch = saved.launch;
  // 130.21 The system screens' premium look.
  if (saved.system) screens.system = saved.system;
  // 130.52 The course screens' look.
  if (saved.courses) screens.courses = saved.courses;
  // 258 C Settings' cards and the search page.
  if (saved.settings) screens.settings = saved.settings;
  if (saved.search) screens.search = saved.search;
  // 131 The store checkout's look (131.25 its premium gift look too).
  if (saved.checkout) screens.checkout = saved.checkout;
  // 313 The shop in a flower look.
  if (saved.shop) screens.shop = saved.shop;
  return Object.keys(screens).length ? { screens } : {};
}
