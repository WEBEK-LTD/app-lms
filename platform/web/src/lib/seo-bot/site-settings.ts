import { LANGS, type Lang } from "@/i18n/config";
import { PRIVATE_PATHS } from "../sitemap";
import { cleanImage } from "./manual";
import { cleanSitePath } from "./redirect-rules";
import { DEFAULT_BRAND, DEFAULT_SEPARATOR, DEFAULT_TITLE_TEMPLATE, DESCRIPTION_VARIABLES, KIND_NAMES, SEO_KINDS, SEPARATORS, TITLE_VARIABLES, type SeoKind } from "./site-template";
import { mentionsRegistration, squash } from "./text";

export { DEFAULT_BRAND, DEFAULT_SEPARATOR, DEFAULT_TITLE_TEMPLATE, DESCRIPTION_VARIABLES, KIND_NAMES, SEO_KINDS, SEPARATORS, TITLE_VARIABLES, type SeoKind };

/**
 * 280 Admin › SEO › Settings: the public website's SEO settings, in sections
 * (stored a row a section, `seo_settings`). Every value is checked here, for
 * the admin's forms, for an import and when read back from the database (a
 * value that doesn't pass is left out, so its default applies). With nothing
 * set, every default is what the site did before these settings: the same
 * titles, structured data, robots.txt and sitemap (lib/seo-bot/site-apply.ts).
 * Never company registration or tax details, in any field.
 */

export const isSeoKind = (value: unknown): value is SeoKind => typeof value === "string" && (SEO_KINDS as readonly string[]).includes(value);

/** The kind of page an English address is. */
export function kindOfPath(path: string): SeoKind {
  if (path === "/") return "home";
  const [first, second] = path.slice(1).split("/");
  if (second) {
    const nested: Record<string, SeoKind> = { solutions: "solution", docs: "doc", templates: "template", designers: "designer", compare: "compare", "yallapp-studio": "story", demo: "demo" };
    return nested[first!] ?? "page";
  }
  if (["terms", "privacy", "refund"].includes(first!)) return "legal";
  return "page";
}

/** Kinds that can be hidden from search engines only with a ticked confirmation: most of the site's visits come through them. */
export const IMPORTANT_KINDS: readonly SeoKind[] = ["home", "page", "solution", "doc", "template"];

/** Crawlers that copy pages to train automated writing tools (they send no visitors). Each can be blocked in robots.txt; none is by default. */
export const TRAINING_CRAWLERS = [
  { agent: "GPTBot", owner: "OpenAI" },
  { agent: "CCBot", owner: "Common Crawl" },
  { agent: "Google-Extended", owner: "Google (training only; Google Search is not affected)" },
  { agent: "PerplexityBot", owner: "Perplexity" },
  { agent: "Applebot-Extended", owner: "Apple (training only; Siri and Spotlight are not affected)" },
  { agent: "Bytespider", owner: "ByteDance" },
  { agent: "Meta-ExternalAgent", owner: "Meta" },
  { agent: "Amazonbot", owner: "Amazon" },
  { agent: "cohere-ai", owner: "Cohere" },
] as const;
const CRAWLER_AGENTS: readonly string[] = TRAINING_CRAWLERS.map((c) => c.agent);

export const CHANGE_FREQUENCIES = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"] as const;
export type ChangeFrequency = (typeof CHANGE_FREQUENCIES)[number];

/** How often the bot starts a new run (the schedule itself calls every 10 minutes, fixed in netlify/functions/seo-bot.mts). */
export const RUN_EVERY = { day: 20, "2days": 44, week: 164 } as const;
export type RunEvery = keyof typeof RUN_EVERY;
export const RUN_EVERY_LABEL: Record<RunEvery, string> = { day: "Once a day", "2days": "Every two days", week: "Once a week" };

export const VERIFICATION_ENGINES = ["google", "bing", "yandex", "baidu", "pinterest"] as const;
export type VerificationEngine = (typeof VERIFICATION_ENGINES)[number];
/** The meta tag each search engine reads. */
export const VERIFICATION_META: Record<VerificationEngine, string> = {
  google: "google-site-verification",
  bing: "msvalidate.01",
  yandex: "yandex-verification",
  baidu: "baidu-site-verification",
  pinterest: "p:domain_verify",
};

// ---------------------------------------------------------------------------
// The settings

export interface SeoTitleLang {
  /** Between a title's parts; null: "·". */
  separator: string | null;
  /** The whole title of a page, like "%title% %sep% %brand%"; null: as before (the page's title, the separator and the brand). */
  template: string | null;
  /** The brand at the end of titles and in share cards; null: "Yallapp". */
  brand: string | null;
  /** For a page without a description of its own. */
  defaultDescription: string | null;
  /** The home page's whole title and description; null: its own. */
  homeTitle: string | null;
  homeDescription: string | null;
}

export interface SeoKindTemplate {
  /** A kind's title template (with %title%); null: the language's. */
  title: string | null;
  /** A kind's description template (with %description%); null: the page's own description. */
  description: string | null;
}

export interface SeoTitlesSetting {
  langs: Record<Lang, SeoTitleLang>;
  kinds: Partial<Record<SeoKind, SeoKindTemplate>>;
}

export interface SeoSocialSetting {
  /** The share image of pages that don't name their own: an https address or a path of the site; null: the site's own. */
  image: string | null;
  /** "@yallapp"; null: none. */
  twitterHandle: string | null;
  /** null: the large image card, as before. */
  twitterCard: "summary_large_image" | "summary" | null;
  facebookAppId: string | null;
  /** The brand's Facebook page (an https address on facebook.com), added to the profiles. */
  facebookPage: string | null;
  /** The brand's profiles (Organization `sameAs`); null: the ones in the code (lib/company.ts). */
  profiles: string[] | null;
}

export interface SeoSchemaSetting {
  /** The Organization's name; null: Yallapp. */
  name: string | null;
  /** The logo: an https address or a path of the site; null: the square logo. */
  logo: string | null;
  /** The contact shown in the structured data; null: the admin's Settings' contact details. */
  email: string | null;
  phone: string | null;
  /** The WebSite's search box (the documentation's search); off by default. */
  searchAction: boolean;
  /** SoftwareApplication's offers (the plans' prices). */
  offers: boolean;
  breadcrumbs: boolean;
  faq: boolean;
}

export type SeoVerificationSetting = Record<VerificationEngine, string | null>;

export interface SeoRobotsSetting {
  /** More lines for every crawler. */
  allow: string[];
  disallow: string[];
  /** Training crawlers kept out of the whole site. */
  blockCrawlers: string[];
  /** Every crawler kept out of the whole site (saved only with a ticked confirmation). */
  blockAll: boolean;
}

export interface SeoSitemapKind {
  include: boolean;
  /** 0 to 1; null: each page's own, as before. */
  priority: number | null;
  /** null: none, as before. */
  changeFrequency: ChangeFrequency | null;
}

export interface SeoSitemapSetting {
  kinds: Partial<Record<SeoKind, SeoSitemapKind>>;
  /** English paths left out (in every language); one ending in * leaves out what starts with it. */
  exclude: string[];
}

export interface SeoIndexingSetting {
  /** Kinds hidden from search engines (noindex, follow) and left out of the sitemap. */
  noindexKinds: SeoKind[];
}

export interface SeoIndexNowSetting {
  enabled: boolean;
  /** Served at /<key>.txt; made when IndexNow is first switched on. */
  key: string | null;
}

export interface SeoAutomationSetting {
  /** What the bot may change on its own. */
  titles: boolean;
  descriptions: boolean;
  /** The link check's redirects: suggested (added with a click, as before), or added by the bot. */
  redirects: "suggest" | "auto";
  /** The languages the bot changes. */
  langs: Lang[];
  /** English paths the bot never changes; one ending in * covers what starts with it. */
  neverPaths: string[];
  /** Words the bot never cuts or changes: a change that would lose one is left out. */
  protectedWords: string[];
  runEvery: RunEvery;
}

export interface SeoSiteSettings {
  titles: SeoTitlesSetting;
  social: SeoSocialSetting;
  schema: SeoSchemaSetting;
  verification: SeoVerificationSetting;
  robots: SeoRobotsSetting;
  sitemap: SeoSitemapSetting;
  indexing: SeoIndexingSetting;
  indexnow: SeoIndexNowSetting;
  automation: SeoAutomationSetting;
}

export type SeoSettingSection = keyof SeoSiteSettings;
export const SEO_SETTING_SECTIONS = ["titles", "social", "schema", "verification", "robots", "sitemap", "indexing", "indexnow", "automation"] as const satisfies readonly SeoSettingSection[];
export const isSettingSection = (value: unknown): value is SeoSettingSection => typeof value === "string" && (SEO_SETTING_SECTIONS as readonly string[]).includes(value);

/** IndexNow's last submissions, kept beside the settings (not exported). */
export const INDEXNOW_LOG = "indexnow_log";
export interface IndexNowLogEntry {
  at: string;
  urls: number;
  status: number;
  error: string | null;
  by: string;
}

const emptyLang = (): SeoTitleLang => ({ separator: null, template: null, brand: null, defaultDescription: null, homeTitle: null, homeDescription: null });

export function defaultSeoSiteSettings(): SeoSiteSettings {
  return {
    titles: { langs: { en: emptyLang(), ar: emptyLang(), tr: emptyLang() }, kinds: {} },
    social: { image: null, twitterHandle: null, twitterCard: null, facebookAppId: null, facebookPage: null, profiles: null },
    schema: { name: null, logo: null, email: null, phone: null, searchAction: false, offers: true, breadcrumbs: true, faq: true },
    verification: { google: null, bing: null, yandex: null, baidu: null, pinterest: null },
    robots: { allow: [], disallow: [], blockCrawlers: [], blockAll: false },
    sitemap: { kinds: {}, exclude: [] },
    indexing: { noindexKinds: [] },
    indexnow: { enabled: false, key: null },
    automation: { titles: true, descriptions: true, redirects: "suggest", langs: [...LANGS], neverPaths: [], protectedWords: [], runEvery: "day" },
  };
}

// ---------------------------------------------------------------------------
// Checks

export interface Parsed<T> {
  value: T;
  /** What was wrong, for people; empty when all of it passed. */
  errors: string[];
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str) : typeof v === "string" ? v.split(/\r?\n/) : []).map((s) => s.trim()).filter(Boolean);
/** Checked boxes come as "1", "on" or true. */
export const truthy = (v: unknown): boolean => v === true || v === "1" || v === "on" || v === "true";

/** Plain text: spaces folded, no markup, no control characters. */
function plain(raw: unknown, max: number): string {
  return squash(str(raw).replace(/[\u0000-\u001f\u007f<>]/g, " ")).slice(0, max);
}

/** A text field: plain, within `max`, never registration details. Null when empty. */
function textField(raw: unknown, max: number, label: string, errors: string[]): string | null {
  const value = plain(raw, max + 1);
  if (!value) return null;
  if (value.length > max) {
    errors.push(`${label}: up to ${max} characters.`);
    return null;
  }
  if (mentionsRegistration(value)) {
    errors.push(`${label}: company registration or tax details don't go here.`);
    return null;
  }
  return value;
}

/** A template with only the variables it may use; `needs` must be in it. */
export function checkTemplate(raw: unknown, allowed: readonly string[], needs: string, max: number, label: string, errors: string[]): string | null {
  const value = textField(raw, max, label, errors);
  if (!value) return null;
  const unknown = (value.match(/%[a-z_]+%/gi) ?? []).filter((v) => !allowed.includes(v.toLowerCase()));
  if (unknown.length) {
    errors.push(`${label}: ${unknown.join(", ")} isn't a variable. Use ${allowed.join(", ")}.`);
    return null;
  }
  if (!value.toLowerCase().includes(needs)) {
    errors.push(`${label}: it needs ${needs}, or every page of its kind would say the same.`);
    return null;
  }
  return value.replace(/%[a-z_]+%/gi, (v) => v.toLowerCase());
}

/** An https address (no user or password). */
export function cleanHttps(raw: unknown, max = 500): string | null | "invalid" {
  const text = str(raw).trim();
  if (!text) return null;
  if (text.length > max) return "invalid";
  try {
    const u = new URL(text);
    return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".") ? u.toString() : "invalid";
  } catch {
    return "invalid";
  }
}

/**
 * A verification code as the search engine gives it: the code alone, or the
 * whole meta tag pasted (its content is kept), or "google-site-verification=…"
 * as for a DNS record. Letters, digits and - _ . = only.
 */
export function cleanVerification(raw: unknown): string | null | "invalid" {
  let text = str(raw).trim();
  if (!text) return null;
  const content = /content\s*=\s*["']([^"']*)["']/i.exec(text);
  if (content) text = content[1]!.trim();
  else if (/^<meta\b/i.test(text)) return "invalid";
  text = text.replace(/^[a-z0-9.:_-]*verif[a-z_.-]*\s*[=:]\s*/i, "").trim();
  return /^[A-Za-z0-9_.=-]{4,128}$/.test(text) ? text : "invalid";
}

/** "@yallapp", from "yallapp", "@yallapp" or a profile address on x.com or twitter.com. */
export function cleanHandle(raw: unknown): string | null | "invalid" {
  let text = str(raw).trim();
  if (!text) return null;
  const fromUrl = /^(?:https?:\/\/)?(?:www\.)?(?:x|twitter)\.com\/@?([A-Za-z0-9_]{1,15})\/?(?:[?#].*)?$/i.exec(text);
  if (fromUrl) text = fromUrl[1]!;
  text = text.replace(/^@/, "");
  return /^[A-Za-z0-9_]{1,15}$/.test(text) ? `@${text}` : "invalid";
}

/** A site path for robots.txt: from /, with the characters robots.txt rules use (* and $ too). */
export function cleanRobotsPath(raw: string): string | null {
  const text = raw.trim();
  if (!/^\/[A-Za-z0-9/_\-.*$~%?=&+,;:@]*$/.test(text) || text.length > 200) return null;
  return text;
}

/** A path rule for the sitemap and the bot: an English path of the site, or one ending in * for everything that starts with it. */
export function cleanPathRule(raw: string): string | null {
  const text = raw.trim();
  if (!text) return null;
  const star = text.endsWith("*");
  const path = cleanSitePath(star ? text.slice(0, -1) || "/" : text);
  if (!path) return null;
  if (star) return path === "/" ? "/*" : `${path}/*`.replace(/\/\/\*$/, "/*");
  return path;
}

/** Whether a path matches a rule (an exact path, or a prefix ending in *). */
export function pathMatches(rule: string, path: string): boolean {
  if (rule.endsWith("/*")) {
    const prefix = rule.slice(0, -2);
    return prefix === "" || path === prefix || path.startsWith(`${prefix}/`);
  }
  return rule === path;
}

/** Whether a robots.txt rule would open one of the private areas (the dashboard, the admin, payments…). */
export function opensPrivatePath(path: string): boolean {
  const clean = path.replace(/[*$].*$/, "");
  return PRIVATE_PATHS.some((p) => {
    const base = p.replace(/\/$/, "");
    return clean === base || clean.startsWith(`${base}/`) || (clean.length > 1 && base.startsWith(clean));
  });
}

const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const PHONE = /^\+?[0-9][0-9 ()-]{5,22}$/;

/** A string list within limits, each checked by `clean` (null: refused). */
function cleanList(raw: unknown, max: number, each: (text: string) => string | null, label: string, errors: string[]): string[] {
  const out: string[] = [];
  for (const item of list(raw)) {
    const value = each(item);
    if (value === null) {
      errors.push(`${label}: "${item.slice(0, 80)}" isn't one.`);
      continue;
    }
    if (!out.includes(value)) out.push(value);
  }
  if (out.length > max) {
    errors.push(`${label}: up to ${max}.`);
    return out.slice(0, max);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Each section from a form or JSON

function parseTitles(raw: unknown): Parsed<SeoTitlesSetting> {
  const errors: string[] = [];
  const value = defaultSeoSiteSettings().titles;
  const input = isObj(raw) ? raw : {};
  const langs = isObj(input.langs) ? input.langs : {};
  for (const lang of LANGS) {
    const l = isObj(langs[lang]) ? (langs[lang] as Obj) : {};
    const name = lang.toUpperCase();
    const separator = plain(l.separator, 4);
    if (separator && !(SEPARATORS as readonly string[]).includes(separator)) errors.push(`${name} separator: one of ${SEPARATORS.join(" ")}.`);
    else value.langs[lang].separator = separator && separator !== DEFAULT_SEPARATOR ? separator : null;
    const template = checkTemplate(l.template, TITLE_VARIABLES, "%title%", 120, `${name} title template`, errors);
    value.langs[lang].template = template && template !== DEFAULT_TITLE_TEMPLATE ? template : null;
    const brand = textField(l.brand, 40, `${name} brand name`, errors);
    value.langs[lang].brand = brand && brand !== DEFAULT_BRAND ? brand : null;
    value.langs[lang].defaultDescription = textField(l.defaultDescription, 300, `${name} default description`, errors);
    value.langs[lang].homeTitle = textField(l.homeTitle, 120, `${name} home page title`, errors);
    value.langs[lang].homeDescription = textField(l.homeDescription, 300, `${name} home page description`, errors);
  }
  const kinds = isObj(input.kinds) ? input.kinds : {};
  for (const kind of SEO_KINDS) {
    if (kind === "home") continue;
    const k = isObj(kinds[kind]) ? (kinds[kind] as Obj) : {};
    const label = KIND_NAMES[kind].en;
    const title = checkTemplate(k.title, TITLE_VARIABLES, "%title%", 120, `${label} title template`, errors);
    const description = checkTemplate(k.description, DESCRIPTION_VARIABLES, "%description%", 300, `${label} description template`, errors);
    if (title || (description && description !== "%description%")) value.kinds[kind] = { title, description: description === "%description%" ? null : description };
  }
  return { value, errors };
}

function parseSocial(raw: unknown, defaults: { profiles: readonly string[] }): Parsed<SeoSocialSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().social;
  const image = cleanImage(str(input.image));
  if (image === "invalid") errors.push("Share image: an https address or a path of the site, like /brand/og.png.");
  else value.image = image;
  const handle = cleanHandle(input.twitterHandle);
  if (handle === "invalid") errors.push("X (Twitter) handle: letters, digits and _ only, up to 15, like @yallapp.");
  else value.twitterHandle = handle;
  const card = str(input.twitterCard);
  value.twitterCard = card === "summary" ? "summary" : null;
  const appId = str(input.facebookAppId).trim();
  if (appId && !/^[0-9]{5,20}$/.test(appId)) errors.push("Facebook app ID: digits only.");
  else value.facebookAppId = appId || null;
  const page = cleanHttps(input.facebookPage);
  if (page === "invalid" || (page && !/^https:\/\/([a-z0-9-]+\.)?facebook\.com\//i.test(page))) errors.push("Facebook page: its https://www.facebook.com/… address.");
  else value.facebookPage = page;
  const profiles = cleanList(
    input.profiles,
    12,
    (text) => {
      const u = cleanHttps(text);
      return u && u !== "invalid" ? u : null;
    },
    "Profiles (https addresses)",
    errors,
  );
  const same = profiles.length === defaults.profiles.length && profiles.every((p, i) => p === new URL(defaults.profiles[i]!).toString());
  value.profiles = input.profiles === undefined || input.profiles === null || same ? null : profiles;
  return { value, errors };
}

function parseSchema(raw: unknown): Parsed<SeoSchemaSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().schema;
  const name = textField(input.name, 80, "Organization name", errors);
  value.name = name && name !== DEFAULT_BRAND ? name : null;
  const logo = cleanImage(str(input.logo));
  if (logo === "invalid") errors.push("Logo: an https address or a path of the site.");
  else value.logo = logo;
  const email = str(input.email).trim();
  if (email && !EMAIL.test(email)) errors.push("Contact email: an email address.");
  else value.email = email ? email.toLowerCase() : null;
  const phone = squash(str(input.phone));
  if (phone && !PHONE.test(phone)) errors.push("Contact phone: digits, spaces, ( ) and -, with + for the country code.");
  else value.phone = phone || null;
  value.searchAction = truthy(input.searchAction);
  // Switches that were on before these settings stay on unless switched off.
  value.offers = input.offers === undefined ? true : truthy(input.offers);
  value.breadcrumbs = input.breadcrumbs === undefined ? true : truthy(input.breadcrumbs);
  value.faq = input.faq === undefined ? true : truthy(input.faq);
  return { value, errors };
}

function parseVerification(raw: unknown): Parsed<SeoVerificationSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().verification;
  for (const engine of VERIFICATION_ENGINES) {
    const code = cleanVerification(input[engine]);
    if (code === "invalid") errors.push(`${engine[0]!.toUpperCase()}${engine.slice(1)}: paste the code (or the whole meta tag) the search engine gives.`);
    else value[engine] = code;
  }
  return { value, errors };
}

function parseRobots(raw: unknown): Parsed<SeoRobotsSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().robots;
  value.allow = cleanList(input.allow, 50, cleanRobotsPath, "Allow lines (paths from /)", errors).filter((p) => {
    if (!opensPrivatePath(p)) return true;
    errors.push(`Allow ${p}: the dashboard, admin, payment and other private areas always stay closed to crawlers.`);
    return false;
  });
  value.disallow = cleanList(input.disallow, 50, cleanRobotsPath, "Disallow lines (paths from /)", errors).filter((p) => {
    if (p !== "/" && p !== "/*") return true;
    errors.push("Disallow /: that blocks the whole site. Use the switch to block every crawler, with its confirmation.");
    return false;
  });
  value.blockCrawlers = list(input.blockCrawlers).filter((agent) => CRAWLER_AGENTS.includes(agent));
  value.blockCrawlers = CRAWLER_AGENTS.filter((a) => value.blockCrawlers.includes(a));
  value.blockAll = truthy(input.blockAll);
  return { value, errors };
}

function parseSitemap(raw: unknown): Parsed<SeoSitemapSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().sitemap;
  const kinds = isObj(input.kinds) ? input.kinds : {};
  for (const kind of SEO_KINDS) {
    const k = isObj(kinds[kind]) ? (kinds[kind] as Obj) : {};
    const include = k.include === undefined ? true : truthy(k.include);
    const rawPriority = str(k.priority).trim();
    let priority: number | null = null;
    if (rawPriority) {
      const n = Number(rawPriority);
      if (!Number.isFinite(n) || n < 0 || n > 1) errors.push(`${KIND_NAMES[kind].en} priority: 0 to 1.`);
      else priority = Math.round(n * 10) / 10;
    }
    const freq = str(k.changeFrequency);
    const changeFrequency = (CHANGE_FREQUENCIES as readonly string[]).includes(freq) ? (freq as ChangeFrequency) : null;
    if (!include || priority !== null || changeFrequency) value.kinds[kind] = { include, priority, changeFrequency };
  }
  value.exclude = cleanList(input.exclude, 100, cleanPathRule, "Left-out paths", errors);
  return { value, errors };
}

function parseIndexing(raw: unknown): Parsed<SeoIndexingSetting> {
  const input = isObj(raw) ? raw : {};
  const wanted = list(input.noindexKinds);
  return { value: { noindexKinds: SEO_KINDS.filter((k) => wanted.includes(k)) }, errors: [] };
}

export const INDEXNOW_KEY = /^[a-f0-9]{32}$/;

function parseIndexNow(raw: unknown): Parsed<SeoIndexNowSetting> {
  const input = isObj(raw) ? raw : {};
  const key = str(input.key).trim().toLowerCase();
  const errors: string[] = [];
  if (key && !INDEXNOW_KEY.test(key)) errors.push("IndexNow key: 32 letters a to f and digits.");
  return { value: { enabled: truthy(input.enabled), key: INDEXNOW_KEY.test(key) ? key : null }, errors };
}

function parseAutomation(raw: unknown): Parsed<SeoAutomationSetting> {
  const errors: string[] = [];
  const input = isObj(raw) ? raw : {};
  const value = defaultSeoSiteSettings().automation;
  value.titles = input.titles === undefined ? true : truthy(input.titles);
  value.descriptions = input.descriptions === undefined ? true : truthy(input.descriptions);
  value.redirects = str(input.redirects) === "auto" ? "auto" : "suggest";
  if (input.langs !== undefined) {
    const langs = list(input.langs);
    value.langs = LANGS.filter((l) => langs.includes(l));
  }
  value.neverPaths = cleanList(input.neverPaths, 100, cleanPathRule, "Paths the bot never changes", errors);
  value.protectedWords = cleanList(
    input.protectedWords,
    60,
    (text) => {
      const word = plain(text, 61);
      return word.length >= 2 && word.length <= 60 ? word : null;
    },
    "Protected words (2 to 60 characters each)",
    errors,
  );
  const every = str(input.runEvery);
  value.runEvery = every in RUN_EVERY ? (every as RunEvery) : "day";
  return { value, errors };
}

/** A section's value from a form or JSON, checked; what didn't pass is reported and left at its default. */
export function parseSection<S extends SeoSettingSection>(section: S, raw: unknown, defaults: { profiles: readonly string[] } = { profiles: [] }): Parsed<SeoSiteSettings[S]> {
  const parsers: { [K in SeoSettingSection]: (raw: unknown) => Parsed<SeoSiteSettings[K]> } = {
    titles: parseTitles,
    social: (r) => parseSocial(r, defaults),
    schema: parseSchema,
    verification: parseVerification,
    robots: parseRobots,
    sitemap: parseSitemap,
    indexing: parseIndexing,
    indexnow: parseIndexNow,
    automation: parseAutomation,
  };
  return parsers[section](raw) as Parsed<SeoSiteSettings[S]>;
}

/** The settings from the stored rows: each section checked, a section that isn't there (or a value that doesn't pass) at its default. */
export function settingsFromRows(rows: readonly { section: string; value: unknown }[], defaults: { profiles: readonly string[] } = { profiles: [] }): SeoSiteSettings {
  const out = defaultSeoSiteSettings();
  for (const row of rows) {
    if (!isSettingSection(row.section)) continue;
    // A stored "profiles: null" stays null (the code's list).
    const parsed = parseSection(row.section, row.value, defaults).value;
    (out as unknown as Record<string, unknown>)[row.section] = parsed;
  }
  return out;
}

/** Whether a section is as it was before these settings. */
export function isDefaultSection(section: SeoSettingSection, value: unknown): boolean {
  return JSON.stringify(value) === JSON.stringify(defaultSeoSiteSettings()[section]);
}

// ---------------------------------------------------------------------------
// Export and import

export const EXPORT_FORMAT = "yallapp-seo-settings";

/** The bot's own settings that go with an export (not Search Console's connection, not anyone's own email choice). */
export interface ExportedBotSetting {
  maxChanges: number;
  pageBudget: number;
  linkPages: number;
  speedPages: number;
  suggestions: boolean;
  weeklyEmail: boolean;
  competitors: { name: string; urls: string[] }[];
}

export interface SeoSettingsExport {
  format: typeof EXPORT_FORMAT;
  version: 1;
  exportedAt: string;
  settings: SeoSiteSettings;
  bot: ExportedBotSetting;
}

export function exportSettings(settings: SeoSiteSettings, bot: ExportedBotSetting, now: Date): SeoSettingsExport {
  return { format: EXPORT_FORMAT, version: 1, exportedAt: now.toISOString(), settings, bot };
}

export interface BotLimits {
  maxChanges: number;
  pageBudget: number;
  linkPages: number;
  speedPages: number;
  competitors: number;
  cleanCompetitorUrl: (url: string) => string | null;
}

/**
 * An export read back: every section checked as the forms check it. Refused
 * (with what's wrong) when it isn't an export of these settings or anything
 * in it doesn't pass; sections it doesn't name are left as they are.
 */
export function parseImport(
  text: string,
  limits: BotLimits,
  defaults: { profiles: readonly string[] } = { profiles: [] },
): { ok: true; settings: Partial<SeoSiteSettings>; bot: Partial<ExportedBotSetting> | null } | { ok: false; errors: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, errors: ["That isn't JSON. Paste the whole file Export gave."] };
  }
  if (!isObj(data) || data.format !== EXPORT_FORMAT) return { ok: false, errors: [`That isn't an export of these settings (its "format" must be "${EXPORT_FORMAT}").`] };
  if (data.version !== 1) return { ok: false, errors: ["This export is of a version these settings don't read."] };
  const errors: string[] = [];
  const settings: Partial<SeoSiteSettings> = {};
  const input = isObj(data.settings) ? data.settings : {};
  for (const key of Object.keys(input)) if (!isSettingSection(key)) errors.push(`"${key.slice(0, 40)}" isn't a section of these settings.`);
  for (const section of SEO_SETTING_SECTIONS) {
    if (!(section in input)) continue;
    const parsed = parseSection(section, input[section], defaults);
    errors.push(...parsed.errors.map((e) => `${section}: ${e}`));
    (settings as Record<string, unknown>)[section] = parsed.value;
  }
  let bot: Partial<ExportedBotSetting> | null = null;
  if (data.bot !== undefined) {
    if (!isObj(data.bot)) errors.push("bot: not an object.");
    else {
      bot = {};
      const b = data.bot;
      const whole = (key: "maxChanges" | "pageBudget" | "linkPages" | "speedPages", max: number) => {
        if (b[key] === undefined) return;
        const n = Number(b[key]);
        if (!Number.isInteger(n) || n < 0 || n > max) errors.push(`bot: ${key} is 0 to ${max}.`);
        else bot![key] = n;
      };
      whole("maxChanges", limits.maxChanges);
      whole("pageBudget", limits.pageBudget);
      whole("linkPages", limits.linkPages);
      whole("speedPages", limits.speedPages);
      if (b.suggestions !== undefined) bot.suggestions = b.suggestions === true;
      if (b.weeklyEmail !== undefined) bot.weeklyEmail = b.weeklyEmail === true;
      if (b.competitors !== undefined) {
        if (!Array.isArray(b.competitors)) errors.push("bot: competitors is a list.");
        else {
          const competitors: { name: string; urls: string[] }[] = [];
          for (const c of b.competitors) {
            const name = isObj(c) ? plain(c.name, 60) : "";
            const urls = isObj(c) && Array.isArray(c.urls) ? c.urls.map((u) => limits.cleanCompetitorUrl(str(u))) : [];
            if (!name || !urls.length || urls.some((u) => !u) || urls.length > 6) {
              errors.push(`bot: competitor "${name || "?"}" needs a name and 1 to 6 public https pages.`);
              continue;
            }
            competitors.push({ name, urls: [...new Set(urls as string[])] });
          }
          if (competitors.length > limits.competitors) errors.push(`bot: up to ${limits.competitors} competitors.`);
          else bot.competitors = competitors;
        }
      }
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, settings, bot };
}

export interface SettingDiff {
  section: string;
  key: string;
  before: string;
  after: string;
}

/** Every leaf of a value, by its dotted name. */
function leaves(value: unknown, prefix: string, out: Map<string, string>): void {
  if (isObj(value)) {
    for (const [k, v] of Object.entries(value)) leaves(v, prefix ? `${prefix}.${k}` : k, out);
    return;
  }
  out.set(prefix, value === null || value === undefined ? "" : Array.isArray(value) ? value.map((v) => (isObj(v) ? JSON.stringify(v) : String(v))).join(", ") : String(value));
}

/** What an import would change: each setting whose value differs, before and after. */
export function diffSettings(current: Record<string, unknown>, next: Record<string, unknown>): SettingDiff[] {
  const out: SettingDiff[] = [];
  for (const section of Object.keys(next)) {
    const a = new Map<string, string>();
    const b = new Map<string, string>();
    leaves(current[section], "", a);
    leaves(next[section], "", b);
    for (const key of new Set([...a.keys(), ...b.keys()])) {
      const before = a.get(key) ?? "";
      const after = b.get(key) ?? "";
      if (before !== after) out.push({ section, key: key || section, before, after });
    }
  }
  return out;
}
