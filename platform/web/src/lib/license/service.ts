import { parseSiteSales, saveSiteSales, type SiteSalesDay } from "../analytics/site-sales";
import { giftMessagesStatus, giftOccasionsOf } from "../selling/gift-messages";
import { storeCheckoutStatus } from "../selling/in-app-pay";
import { sectionTitlesJson } from "../selling/addons";
import { appLanguagesOf } from "../selling/store";
import { screenTextForms } from "../demo/screen-text-forms";
import { appSwitches, type AppSwitches } from "../app/switches";
import { licenseStoreBilling } from "../store-billing/config";
import { httpsSiteAddress, moveToWordpress } from "../app/wordpress-ready";
import { isRestRouteBase, parseRestBase } from "../app/rest-base";
import type { DataStore } from "../data/store";
import type { Mailer } from "../notices";
import { DEFAULT_HOSTED_SETTINGS, type App, type AppType, type AppVertical, type Client, type License, type LicenseState, type PluginProduct, type PluginRelease, type SignInMethod, type SiteBrandReport, type StoreProduct } from "../data/types";
import { toVertical } from "../app/kinds";
import { downloadsChoice } from "../courses/downloads";
import { screenProtectionChoice, type ScreenProtection } from "../app/screen-protection";
import { hidesVideoBranding } from "../app/video-branding";
import { chosenEmailSignIn, chosenSignInMethods } from "../hosted/sign-in-methods";
import { type Plan, type PlanFeature, type PlanInfo } from "../plans";
import { currentPlanId } from "../billing/plan-change";
import { effectivePlans, plansForApp } from "../entitlements";
import { compareVersions, parseVersion, VERSION_PATTERN } from "../semver";
import { hashLicenseKey, isWellFormedLicenseKey, normalizeLicenseKey } from "./key";
import { normalizeSiteUrl } from "./site-url";
import { licenseState } from "./status";
import { licenseUsesSite, NOT_FOR_SITE_MESSAGE } from "./site";
import { trialEnded, type TrialEnded } from "./trial-ended";
import { pushSetupOf, type PushSetup } from "./push-setup";
import { appLinkTargetOf, LINK_PATH, MAX_LINK_PATHS } from "../links/app";
import { licenseAppLinks } from "../links/well-known";
import { chatBaseUrl, chatAvailable, chatGroupsOn } from "../chat/access";
import { appUrl } from "../env";
import { screensConfig, type StudioScreens } from "../studio/screens";
import { accountYalla, includedByLicense, ownedOf, type YallaSource } from "../yalla/access";
import { hashYallaCode, releaseYallaSite } from "../yalla/codes";
import { yallaSitesOf } from "../yalla/prices";
import { planIncludedProducts } from "../yalla/rules";
import { platformSetting } from "../settings/platform";
import { isLifetimeEnd } from "../billing/periods";
import { COMES_WITH, comesWith, holdingOf, isYallaProduct, YALLA_PRODUCTS, type YallaCode, type YallaEntitlement, type YallaProduct } from "../yalla/types";
import { templateOf, type YallaTemplate } from "../yalla/templates";

/**
 * The license and update API from docs/api/platform.yaml, independent of HTTP
 * so it can be tested directly. Route handlers turn results into responses.
 */

export interface ApiError {
  code: "invalid_request" | "license_not_found" | "license_in_use" | "license_not_for_site" | "rate_limited";
  message: string;
}

export interface LicenseStatusBody {
  status: LicenseState;
  /** 237 Yalla LMS and 238 the theme only: whether the code has it through its plan, an add-on, or a purchase. */
  source?: YallaSource;
  /** 238 Yalla LMS and the theme only: every product the code has now. */
  products?: YallaProduct[];
  plan: Plan | null;
  features: PlanFeature[];
  /** 13.1 The plan's limits (null: unlimited). */
  limits: { app_users: number | null; languages: number | null; sources: number | null } | null;
  /** 18 How people sign in, as the app's owner chose on App sign-in; null: the plugin's own setting. */
  sign_in_methods: SignInMethod[] | null;
  /** 24 How email sign-in works on WordPress, as the owner chose on App sign-in; null: the plugin's own setting. */
  email_sign_in: "code" | "password" | null;
  /** 45 Offline downloads on or off, as the owner chose on the Courses page; null: the plugin's own setting. */
  offline_downloads: boolean | null;
  /** 53 Screenshots and screen recording, as the owner chose on Screen protection; null: the plugin's own setting. */
  screen_protection: ScreenProtection | null;
  /** 20 The app's engine and kind of business, so the plugin doesn't guess them; null without an app. */
  app_type: AppType | null;
  vertical: AppVertical | null;
  /** 46 What the site's link files say; null when the app has no package, fingerprint or Team ID yet. */
  app_links: ReturnType<typeof licenseAppLinks>;
  /** 46 The owner's switches for the app: the store's rating prompt, crash reports. */
  review_prompt: boolean;
  crash_reports: boolean;
  /** 72 Hide the video sites' own players, as the owner chose (at their own risk); false by default. */
  hide_video_branding: boolean;
  /** 77 Chat in the app (`Config.chat` with `session: site`); null when the plan has none or the owner turned it off. */
  chat: { base_url: string; groups: boolean } | null;
  /** 83.3 The team's switches for the app's modules and new features (`Config.switches`). */
  switches: AppSwitches;
  /** 100.3 Selling courses and memberships in the app through the stores; null when the plan doesn't or nothing is ready in a store. */
  store_billing: ReturnType<typeof licenseStoreBilling>;
  /** 121 A Studio project's sign-in screen and account menu (`Config.screens`), for the plugin to serve; null when none are designed. */
  screens: StudioScreens | null;
  /**
   * 131 A store's card messages by occasion, every language, for the plugin
   * to serve at `GET /store/gift-messages` (the owner manages them in the
   * Yallapp dashboard); null for other apps.
   */
  gift_messages: ReturnType<typeof giftMessagesStatus> | null;
  /** 131 A store's titles of the add-ons, the card and the delivery picker, per language (`StoreConfig.titles`, the plugin serves them); null for other apps. */
  store_titles: ReturnType<typeof sectionTitlesJson> | null;
  /** 134 A WooCommerce store's customers pay inside the app (Demo), through the owner's own gateway; null: on the store's own checkout. */
  store_checkout: ReturnType<typeof storeCheckoutStatus>;
  /** 136.41 How the app's pushes are sent: "yallapp" (the site relays them through `POST /push/send`) or "own" (the site's own Firebase, the default). */
  push: PushSetup;
  expires_at: string | null;
  /** 320 What ended is the app's free trial, never paid for: the plugin passes it on in its 503; null for any other status. */
  trial: TrialEnded | null;
  checked_at: string;
  message: string | null;
}

export interface PluginReleaseBody {
  version: string;
  download_url: string;
  requires: string;
  requires_php: string;
  tested: string;
  changelog_html: string;
}

export type ApiResult<T> =
  | { status: 200; body: T }
  | { status: 204 }
  | { status: 400 | 403 | 404 | 409 | 429; body: ApiError };

export interface SiteInfo {
  licenseKey: string;
  siteUrlRaw: string;
  siteUrl: string;
  pluginVersion: string;
  wpVersion: string | null;
  lms: string | null;
  /** 30 "woocommerce", or "" when the site has no shop; null: the plugin didn't say (before Phase 30). */
  store: string | null;
  /** 30 The booking plugin the plugin reads, or "" for none; null: the plugin didn't say. */
  bookings: string | null;
  /** 48 The site's own paths that open the app on Android (permalink bases); null: the plugin didn't say. */
  linkPaths?: string[] | null;
  /** 81.2 What the site looks like; null: the plugin didn't say (before 0.4.10). */
  brand?: SiteBrandReport | null;
  /** 83.4 The versions of the adapters the site uses; null: the plugin didn't say (before 0.4.11). */
  adapters?: Partial<Record<"lms" | "bookings" | "store", string>> | null;
  /** 86.4 The shop's totals of the last days; null: the plugin didn't say (before 0.4.13, or no shop). */
  sales?: SiteSalesDay[] | null;
  /** 237 The plugin asking: the Yallapp plugin (none), Yalla LMS, or 238 the Yalla theme. */
  product?: YallaProduct;
  /** 241 The plugin's REST base (`rest_url( 'yallapp/v1' )`); null: the plugin didn't say (before 0.4.56). */
  restBase?: string | null;
}

/** 237 Yalla LMS (lms-plugin) asks the license API with this product and a `YLMS-` code. */
export const YALLA_LMS_PRODUCT = "yalla_lms";

/**
 * 237 An app's Yalla LMS code: its license key with the `YLMS-` prefix. The
 * same license, so the plan, the add-ons and the site follow it; the
 * customer sees it next to the license key.
 */
export function yallaLmsCode(licenseKey: string): string {
  return licenseKey.replace(/^YALL-/, "YLMS-");
}

/** 237 The license key behind a Yalla LMS code, or null when it isn't one. */
export function licenseKeyOfYallaLmsCode(code: string): string | null {
  const key = normalizeLicenseKey(code);
  if (!key.startsWith("YLMS-")) return null;
  const licenseKey = `YALL-${key.slice(5)}`;
  return isWellFormedLicenseKey(licenseKey) ? licenseKey : null;
}

/** 83.4 `SiteInfo.adapters`: the known kinds with a version like 1.0.0; null when missing or not an object. */
export function parseSiteAdapters(value: unknown): SiteInfo["adapters"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out: Partial<Record<"lms" | "bookings" | "store", string>> = {};
  for (const kind of ["lms", "bookings", "store"] as const) {
    const version = (value as Record<string, unknown>)[kind];
    if (typeof version === "string" && VERSION_PATTERN.test(version)) out[kind] = version;
  }
  return out;
}

const bad = (message: string): { status: 400; body: ApiError } => ({
  status: 400,
  body: { code: "invalid_request", message },
});

const notFound: { status: 404; body: ApiError } = {
  status: 404,
  body: { code: "license_not_found", message: "This license key doesn't exist. Check it in your Yallapp dashboard." },
};

function optionalString(value: unknown, max: number): string | null | undefined {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.length > max) return undefined;
  return value.trim();
}

/** 30 A plugin the site may run: "" is none, null (missing) is not reported, undefined is not a string. */
function reportedPlugin(value: unknown): string | null | undefined {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || value.length > 64) return undefined;
  return value.trim();
}

/**
 * 48 `SiteInfo.link_paths`: the well-formed ones, at most 20, sorted and without repeats; null
 * when the plugin sent none (older plugins). A malformed list never fails the license check.
 */
export function parseLinkPaths(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const paths = value.filter((p): p is string => typeof p === "string" && p.length <= 100 && LINK_PATH.test(p) && !p.split("/").some((part) => part === "." || part === ".."));
  return [...new Set(paths)].sort().slice(0, MAX_LINK_PATHS);
}

const webUrl = (value: unknown): string | null => {
  if (typeof value !== "string" || !value || value.length > 500) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? value : null;
  } catch {
    return null;
  }
};
const line = (value: unknown, max: number): string => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const linkOf = (value: unknown): { title: string; url: string } | null => {
  const item = value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  const title = line(item?.title, 80);
  const url = webUrl(item?.url);
  return title && url ? { title, url } : null;
};

/**
 * 81.2 `SiteInfo.brand`: kept to its limits (a title and tagline, two addresses, six colours,
 * three menus of 30 items with 15 children each); null when the plugin sent none. A malformed
 * part is left out: it never fails the license check.
 */
export function parseSiteBrand(value: unknown): SiteBrandReport | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const colors = Array.isArray(input.colors) ? input.colors.filter((c): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)).map((c) => c.toLowerCase()) : [];
  const menus = (Array.isArray(input.menus) ? input.menus : [])
    .slice(0, 3)
    .map((menu) => {
      const m = menu && typeof menu === "object" ? (menu as Record<string, unknown>) : {};
      const items = (Array.isArray(m.items) ? m.items : [])
        .slice(0, 30)
        .map((item) => {
          const link = linkOf(item);
          if (!link) return null;
          const children = (Array.isArray((item as Record<string, unknown>).children) ? ((item as Record<string, unknown>).children as unknown[]) : [])
            .slice(0, 15)
            .map(linkOf)
            .filter((c): c is { title: string; url: string } => c !== null);
          return { ...link, children };
        })
        .filter((i): i is { title: string; url: string; children: { title: string; url: string }[] } => i !== null);
      return { location: line(m.location, 64) || "menu", items };
    })
    .filter((menu) => menu.items.length > 0);
  return {
    name: line(input.name, 120),
    tagline: line(input.tagline, 200),
    logoUrl: webUrl(input.logo_url),
    iconUrl: webUrl(input.icon_url),
    colors: [...new Set(colors)].slice(0, 6),
    menus,
  };
}

/** Validates the SiteInfo request body. */
export function parseSiteInfo(body: unknown): { ok: true; value: SiteInfo } | { ok: false; result: { status: 400; body: ApiError } } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, result: bad("Send a JSON object with license_key, site_url and plugin_version.") };
  }
  const input = body as Record<string, unknown>;
  const { site_url: siteUrlRaw, plugin_version: pluginVersion } = input;
  // 237 Yalla LMS (238 and the Yalla theme) send their product and a YLMS- code: an app's license key by another name, or 238 an account's own code.
  if (input.product !== undefined && !isYallaProduct(input.product)) return { ok: false, result: bad("product must be one of ours (yalla_lms, yalla_theme, …) or left out.") };
  const product = isYallaProduct(input.product) ? input.product : undefined;
  const sent = input.license_key;
  if (typeof sent !== "string" || !sent.trim()) return { ok: false, result: bad("license_key is required.") };
  const licenseKey = product ? licenseKeyOfYallaLmsCode(sent) : sent;
  if (!licenseKey) return { ok: false, result: bad("license_key is not a Yalla LMS code (YLMS-XXXX-XXXX-XXXX).") };
  if (!isWellFormedLicenseKey(licenseKey)) return { ok: false, result: bad("license_key is not a Yallapp license key.") };
  if (typeof siteUrlRaw !== "string") return { ok: false, result: bad("site_url is required.") };
  const siteUrl = normalizeSiteUrl(siteUrlRaw);
  if (!siteUrl) return { ok: false, result: bad("site_url must be an http or https URL.") };
  if (typeof pluginVersion !== "string" || !parseVersion(pluginVersion) || pluginVersion.length > 32) {
    return { ok: false, result: bad("plugin_version must be a version like 0.1.0.") };
  }
  const wpVersion = optionalString(input.wp_version, 32);
  const lms = optionalString(input.lms, 64);
  if (wpVersion === undefined) return { ok: false, result: bad("wp_version must be a string.") };
  if (lms === undefined) return { ok: false, result: bad("lms must be a string.") };
  const store = reportedPlugin(input.store);
  const bookings = reportedPlugin(input.bookings);
  if (store === undefined) return { ok: false, result: bad("store must be a string.") };
  if (bookings === undefined) return { ok: false, result: bad("bookings must be a string.") };
  return {
    ok: true,
    value: { ...(product ? { product } : {}), licenseKey, siteUrlRaw: siteUrlRaw.trim(), siteUrl, pluginVersion: pluginVersion.trim(), wpVersion, lms, store, bookings, linkPaths: parseLinkPaths(input.link_paths), brand: parseSiteBrand(input.brand), adapters: parseSiteAdapters(input.adapters), sales: parseSiteSales(input.sales), restBase: typeof input.rest_base === "string" && input.rest_base.length <= 2048 ? input.rest_base.trim() : null },
  };
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** 18, 20 What the license status tells about the license's app. */
interface AppFacts {
  methods: SignInMethod[] | null;
  emailSignIn: "code" | "password" | null;
  appType: AppType | null;
  vertical: AppVertical | null;
  /** 46 */
  appLinks: ReturnType<typeof licenseAppLinks>;
  reviewPrompt: boolean;
  crashReports: boolean;
  /** 45 */
  offlineDownloads: boolean | null;
  /** 53 */
  screenProtection: ScreenProtection | null;
  /** 72 */
  hideVideoBranding: boolean;
  /** 77 The app, for its chat. */
  app: App | null;
  /** 100.3 The app's store products, for `store_billing`. */
  storeProducts?: StoreProduct[];
  /** 131 A store's card messages. */
  giftMessages?: ReturnType<typeof giftMessagesStatus> | null;
  /** 156 The app's main language, for its Studio › Screens texts. */
  mainLanguage?: string;
}

function statusBody(
  facts: AppFacts,
  plans: Record<Plan, PlanInfo>,
  state: LicenseState,
  license: License | null,
  now: Date,
  message: string | null,
  trial: TrialEnded | null = null,
): LicenseStatusBody {
  const plan = license ? plans[currentPlanId(license, now)] : null;
  return {
    status: state,
    plan: plan?.id ?? null,
    features: state === "active" && plan ? [...plan.features] : [],
    limits: plan ? { app_users: plan.limits.appUsers, languages: plan.limits.languages, sources: plan.limits.sources } : null,
    sign_in_methods: facts.methods,
    email_sign_in: facts.emailSignIn,
    offline_downloads: facts.offlineDownloads,
    screen_protection: facts.screenProtection,
    app_type: facts.appType,
    vertical: facts.vertical,
    app_links: facts.appLinks,
    review_prompt: facts.reviewPrompt,
    crash_reports: facts.crashReports,
    hide_video_branding: facts.hideVideoBranding,
    chat: state === "active" && facts.app && chatAvailable(facts.app, plan) ? { base_url: chatBaseUrl(appUrl(), facts.app.id), groups: chatGroupsOn(facts.app) } : null,
    switches: appSwitches(facts.app ?? {}),
    store_billing: state === "active" && facts.app ? licenseStoreBilling(facts.app, plan, facts.storeProducts ?? [], appUrl()) : null,
    // 156 Without the template's words in other languages for a text the owner changed in the main one.
    screens: facts.app ? (screensConfig(facts.app, { language: facts.mainLanguage ?? null, words: screenTextForms() }).screens ?? null) : null,
    gift_messages: facts.giftMessages ?? null,
    store_titles: facts.app?.appType === "store" ? sectionTitlesJson(facts.app.catalogSettings?.titles) : null,
    store_checkout: state === "active" && facts.app ? storeCheckoutStatus(facts.app) : null,
    push: pushSetupOf(facts.app),
    expires_at: license ? license.expiresAt.toISOString() : null,
    trial,
    checked_at: now.toISOString(),
    message,
  };
}

/** 320 The free trial that ended with this license, never paid for; null for any other state. */
async function trialOf(store: DataStore, { app }: AppFacts, state: LicenseState, license: License, now: Date): Promise<TrialEnded | null> {
  return app && state === "expired" ? trialEnded(store, app, license, now, appUrl()) : null;
}

function inactiveMessage(state: LicenseState, license: License): string {
  switch (state) {
    case "expired":
      return `Your Yallapp plan ended on ${formatDate(license.expiresAt)}. Message us on WhatsApp to renew.`;
    case "suspended":
      return "This license is suspended. Contact Yallapp support.";
    default:
      return "This license isn't active yet. Contact Yallapp support.";
  }
}

/** 18 The owner's sign-in methods for the license's app (null until they choose); 24 how email works; 20 its engine and vertical. */
async function appFactsOf(store: DataStore, license: License): Promise<AppFacts> {
  const app = license.appId ? await store.getAppById(license.appId) : null;
  if (!app) return { methods: null, emailSignIn: null, appType: null, vertical: null, appLinks: null, reviewPrompt: true, crashReports: true, offlineDownloads: null, screenProtection: null, hideVideoBranding: false, app: null };
  return {
    methods: chosenSignInMethods(app),
    emailSignIn: chosenEmailSignIn(app),
    appType: app.appType,
    vertical: toVertical(app.vertical),
    // 46 Links that open the app, and the owner's switches.
    appLinks: licenseAppLinks(appLinkTargetOf(app)),
    reviewPrompt: app.reviewPrompt !== false,
    crashReports: app.crashReports !== false,
    offlineDownloads: downloadsChoice(app),
    screenProtection: screenProtectionChoice(app),
    hideVideoBranding: hidesVideoBranding(app),
    app,
    storeProducts: app.storeBilling?.enabled ? await store.listStoreProducts(app.id) : [],
    giftMessages: app.appType === "store" ? giftMessagesStatus(await giftOccasionsOf(store, app, new Date()), (await appLanguagesOf(store, app)).default) : null,
    mainLanguage: (await appLanguagesOf(store, app)).default,
  };
}

async function findLicense(store: DataStore, key: string): Promise<{ license: License; client: Client } | null> {
  const license = await store.getLicenseByHash(hashLicenseKey(key));
  if (!license) return null;
  const client = await store.getClientById(license.clientId);
  return client ? { license, client } : null;
}

/**
 * 19 What an activation may tell the app's owner: when the app waited for the
 * WordPress site our team set up, the plugin activating its license means the
 * site is ready. Without it (tests), the app still moves, without an email.
 */
export interface ActivationOptions {
  mail?: Mailer;
  baseUrl?: string;
  /** 241 Finds which REST base the site answers on (lib/app/api-check.ts findRestBase); without it, the reported one is kept. */
  findRestBase?: RestBaseFinder;
}

/** 241 The REST base a site answers on, or null when it answers on neither form. */
export type RestBaseFinder = (site: string) => Promise<string | null>;

export async function activateLicense(store: DataStore, site: SiteInfo, now: Date, options: ActivationOptions = {}): Promise<ApiResult<LicenseStatusBody>> {
  const found = await findLicense(store, site.licenseKey);
  if (!found) return notFound;
  const { license, client } = found;
  // 133 The app's plan with its add-ons (a feature switched on, more of a limit).
  const plans = await plansForApp(store, await effectivePlans(store), license, now);
  const facts = await appFactsOf(store, license);
  const state = licenseState(client, license, now);
  if (state !== "active") {
    return { status: 200, body: statusBody(facts, plans, state, license, now, inactiveMessage(state, license), await trialOf(store, facts, state, license, now)) };
  }
  if (!(await licenseUsesSite(store, license))) {
    return { status: 403, body: { code: "license_not_for_site", message: NOT_FOR_SITE_MESSAGE } };
  }
  const claim = await store.claimActivation({
    licenseId: license.id,
    siteUrl: site.siteUrl,
    siteUrlRaw: site.siteUrlRaw,
    pluginVersion: site.pluginVersion,
    wpVersion: site.wpVersion,
    lms: site.lms,
    store: site.store,
    bookings: site.bookings,
    activatedAt: now,
    lastCheckedAt: now,
  });
  if (!claim.ok) {
    return {
      status: 409,
      body: {
        code: "license_in_use",
        message: `This license is active on ${claim.existing.siteUrl}. Deactivate it there, or release it from your Yallapp dashboard, then try again.`,
      },
    };
  }
  // 19 The app waited for its WordPress site: this is it.
  const app = license.appId ? await store.getAppById(license.appId) : null;
  if (app) await saveSiteReport(store, app, site, now, options.findRestBase);
  const siteUrl = httpsSiteAddress(site.siteUrlRaw);
  if (app?.backend === "setup_requested" && siteUrl) {
    try {
      await moveToWordpress({ store, now, baseUrl: options.baseUrl ?? "", mail: options.mail ?? (async () => undefined) }, app, siteUrl);
    } catch (error) {
      // The activation stands; our team can still mark the site ready.
      console.error("[license] the app couldn't be moved to its WordPress site", error);
    }
  }
  return { status: 200, body: statusBody(facts, plans, "active", license, now, null) };
}

export async function checkLicense(store: DataStore, site: SiteInfo, now: Date, findRestBase?: RestBaseFinder): Promise<ApiResult<LicenseStatusBody>> {
  const found = await findLicense(store, site.licenseKey);
  if (!found) return notFound;
  const { license, client } = found;
  // 133 The app's plan with its add-ons.
  const plans = await plansForApp(store, await effectivePlans(store), license, now);
  const facts = await appFactsOf(store, license);
  const state = licenseState(client, license, now);
  if (state !== "active") {
    return { status: 200, body: statusBody(facts, plans, state, license, now, inactiveMessage(state, license), await trialOf(store, facts, state, license, now)) };
  }
  if (!(await licenseUsesSite(store, license))) {
    return { status: 200, body: statusBody(facts, plans, "invalid", license, now, NOT_FOR_SITE_MESSAGE) };
  }
  const activation = await store.getActivation(license.id);
  if (!activation) {
    return { status: 200, body: statusBody(facts, plans, "invalid", license, now, "This license isn't activated on this site. Activate it in the plugin settings.") };
  }
  if (activation.siteUrl !== site.siteUrl) {
    return {
      status: 200,
      body: statusBody(facts, plans, "invalid", license, now, `This license is active on ${activation.siteUrl}, not on this site.`),
    };
  }
  await store.touchActivation(license.id, {
    pluginVersion: site.pluginVersion,
    wpVersion: site.wpVersion,
    lms: site.lms,
    store: site.store,
    bookings: site.bookings,
    lastCheckedAt: now,
  });
  const app = license.appId ? await store.getAppById(license.appId) : null;
  if (app) await saveSiteReport(store, app, site, now, findRestBase);
  // 86.4 The shop's totals, for Analytics and the weekly summary.
  if (app && site.sales?.length) await saveSiteSales(store, app, site.sales, now);
  return { status: 200, body: statusBody(facts, plans, "active", license, now, null) };
}

/**
 * 48 Keeps the paths the site reported for the app's next build (`links.site_paths`), only
 * when they changed, so a license check every 12 hours writes nothing.
 */
/**
 * 48, 81.2 Keeps what the site reported for the app (its paths for the next build, its look
 * for a draft), only when it changed: a license check every 12 hours writes nothing.
 */
export async function saveSiteReport(
  store: DataStore,
  app: App,
  site: Pick<SiteInfo, "linkPaths" | "brand" | "adapters" | "restBase">,
  now: Date,
  findRestBase?: RestBaseFinder,
): Promise<boolean> {
  if (app.backend !== "wordpress" && app.backend !== "setup_requested") return false;
  const settings = app.hostedSettings;
  const paths = site.linkPaths ?? null;
  const brand = site.brand ?? null;
  const adapters = site.adapters ?? null;
  const pathsChanged = paths !== null && app.backend === "wordpress" && JSON.stringify(settings?.sitePaths ?? null) !== JSON.stringify(paths);
  const brandChanged = brand !== null && JSON.stringify(settings?.siteBrand ?? null) !== JSON.stringify(brand);
  const adaptersChanged = adapters !== null && JSON.stringify(settings?.siteAdapters ?? null) !== JSON.stringify(adapters);
  const rest = await restBaseReport(app, site.restBase ?? null, findRestBase);
  if (!pathsChanged && !brandChanged && !adaptersChanged && !rest) return false;
  await store.updateApp(
    app.id,
    {
      hostedSettings: {
        ...DEFAULT_HOSTED_SETTINGS,
        ...settings,
        ...(pathsChanged ? { sitePaths: paths } : {}),
        ...(brandChanged ? { siteBrand: brand } : {}),
        ...(adaptersChanged ? { siteAdapters: adapters } : {}),
        ...(rest ?? {}),
      },
    },
    now,
  );
  return true;
}

/**
 * 241 The REST base to keep for the app's site, when the plugin reports a new one (or,
 * the first time, none): a `?rest_route=` base as it is (plain permalinks); otherwise
 * the form the site answers on, found once per report (a host that doesn't serve
 * /wp-json/ answers on `?rest_route=`). Null when nothing changes.
 */
async function restBaseReport(
  app: App,
  reported: string | null,
  findRestBase: RestBaseFinder | undefined,
): Promise<{ siteRestBase: string | null; siteRestReported: string } | null> {
  const site = app.siteUrl ? httpsSiteAddress(app.siteUrl) : null;
  if (!site || !findRestBase) return null;
  const sent = reported ?? "";
  if (app.hostedSettings?.siteRestReported === sent) return null;
  const parsed = parseRestBase(reported, site);
  if (parsed && isRestRouteBase(parsed)) return { siteRestBase: parsed, siteRestReported: sent };
  let found: string | null = null;
  try {
    found = parseRestBase(await findRestBase(site), site);
  } catch {
    found = null;
  }
  // The site answered on neither form (down for a moment): asked again at its next check.
  return found ? { siteRestBase: found, siteRestReported: sent } : null;
}

export async function saveSitePaths(store: DataStore, app: App, paths: string[] | null, now: Date): Promise<boolean> {
  if (paths === null || app.backend !== "wordpress") return false;
  const current = app.hostedSettings?.sitePaths ?? null;
  if (current && current.length === paths.length && current.every((p, i) => p === paths[i])) return false;
  await store.updateApp(app.id, { hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...app.hostedSettings, sitePaths: paths } }, now);
  return true;
}

export async function deactivateLicense(store: DataStore, body: unknown, now: Date = new Date()): Promise<ApiResult<never>> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return bad("Send a JSON object with license_key and site_url.");
  // 237 With an app's code, Yalla LMS never holds the license's site (the Yallapp plugin does), so it has nothing to release;
  // 238 an account's own code lets its site go.
  if (isYallaProduct((body as Record<string, unknown>).product)) return deactivateYallaCode(store, body as Record<string, unknown>, now);
  const { license_key: key, site_url: siteUrlRaw } = body as Record<string, unknown>;
  if (typeof key !== "string" || !isWellFormedLicenseKey(key)) return bad("license_key is not a Yallapp license key.");
  const siteUrl = typeof siteUrlRaw === "string" ? normalizeSiteUrl(siteUrlRaw) : null;
  if (!siteUrl) return bad("site_url must be an http or https URL.");
  const found = await findLicense(store, key);
  if (!found) return notFound;
  const activation = await store.getActivation(found.license.id);
  // Only the site the license is bound to can release it. Anything else is a no-op.
  if (activation && activation.siteUrl === siteUrl) await store.deleteActivation(found.license.id);
  return { status: 204 };
}

export interface UpdateQuery {
  licenseKey: string;
  siteUrl: string;
  version: string;
}

export function parseUpdateQuery(params: URLSearchParams): { ok: true; value: UpdateQuery } | { ok: false; result: { status: 400; body: ApiError } } {
  const licenseKey = params.get("license_key");
  const siteUrlRaw = params.get("site_url");
  const version = params.get("version");
  if (!licenseKey || !siteUrlRaw || !version) {
    return { ok: false, result: bad("license_key, site_url and version are required.") };
  }
  if (!isWellFormedLicenseKey(licenseKey)) return { ok: false, result: bad("license_key is not a Yallapp license key.") };
  const siteUrl = normalizeSiteUrl(siteUrlRaw);
  if (!siteUrl) return { ok: false, result: bad("site_url must be an http or https URL.") };
  if (!parseVersion(version)) return { ok: false, result: bad("version must be a version like 0.1.0.") };
  return { ok: true, value: { licenseKey, siteUrl, version } };
}

/** The newest published release, by version number. */
/** 238 A release zip's file name: yallapp-…, yalla-lms-… or yalla-… (the theme, as WordPress names its folder). */
export function releaseFileBase(product: PluginProduct | null | undefined): string {
  const template = templateOf(product);
  if (template) return template.slug;
  return product === "yalla_lms" ? "yalla-lms" : product === "yalla_theme" ? "yalla" : product === "yalla_exams" ? "yalla-exams" : product === "yalla_seasons" ? "yalla-seasons" : product === "yalla_editor" ? "yalla-editor" : product === "yalla_store" ? "yalla-store" : "yallapp";
}

export function latestRelease(releases: PluginRelease[], product: PluginProduct = "yallapp"): PluginRelease | null {
  return (
    releases
      .filter((release) => release.published && (release.product ?? "yallapp") === product)
      .sort((a, b) => compareVersions(b.version, a.version))[0] ?? null
  );
}

/**
 * 200 with the newer release, or 204 when the site is up to date, the license
 * isn't active, or the license isn't bound to this site.
 */
export async function pluginUpdate(
  store: DataStore,
  query: UpdateQuery,
  now: Date,
  downloadUrl: (release: PluginRelease, license: License) => string,
): Promise<ApiResult<PluginReleaseBody>> {
  const found = await findLicense(store, query.licenseKey);
  if (!found) return { status: 204 };
  const { license, client } = found;
  if (licenseState(client, license, now) !== "active") return { status: 204 };
  const activation = await store.getActivation(license.id);
  if (!activation || activation.siteUrl !== query.siteUrl) return { status: 204 };
  if (!(await licenseUsesSite(store, license))) return { status: 204 };
  const release = latestRelease(await store.listReleases());
  if (!release || compareVersions(release.version, query.version) <= 0) return { status: 204 };
  return {
    status: 200,
    body: {
      version: release.version,
      download_url: downloadUrl(release, license),
      requires: release.requiresWp,
      requires_php: release.requiresPhp,
      tested: release.testedWp,
      changelog_html: changelogToHtml(release.changelog),
    },
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

/** Plain-text changelog to simple HTML: lines starting with "-" or "*" become list items. */
export function changelogToHtml(changelog: string): string {
  const lines = changelog.split(/\r?\n/).map((line) => line.trim());
  const html: string[] = [];
  let inList = false;
  for (const line of lines) {
    const item = /^[-*]\s+(.*)$/.exec(line);
    if (item) {
      if (!inList) html.push("<ul>");
      inList = true;
      html.push(`<li>${escapeHtml(item[1] ?? "")}</li>`);
      continue;
    }
    if (inList) html.push("</ul>");
    inList = false;
    if (line) html.push(`<p>${escapeHtml(line)}</p>`);
  }
  if (inList) html.push("</ul>");
  return html.join("");
}

/** 238 Unknown codes and products a code doesn't have get this same answer (and take as long), so codes can't be found by trying. */
export const YALLA_NOT_FOR_SITE_MESSAGE = "This code doesn't hold this product for this site. Check the code and its site on your Yallapp dashboard (Plugins & themes).";
/** 238 The shortest time a Yalla licence answer takes (unknown code or not), so its timing tells nothing; tests pass 0. */
export const YALLA_ANSWER_FLOOR_MS = 250;

export interface YallaAnswerOptions {
  /** The shortest answer time; default YALLA_ANSWER_FLOOR_MS. */
  floorMs?: number;
}

function notForYallaSite(): ApiResult<never> {
  return { status: 403, body: { code: "license_not_for_site", message: YALLA_NOT_FOR_SITE_MESSAGE } };
}

/** 238 One code, one website: an activation from another site than the one the code is bound to (both products share the binding). */
export const YALLA_IN_USE_MESSAGE = "This code is in use on as many websites as it may be. Release one from your Yallapp dashboard (Plugins & themes) first.";

function yallaInUse(): ApiResult<never> {
  return { status: 403, body: { code: "license_in_use", message: YALLA_IN_USE_MESSAGE } };
}

/** Another site than the code's: an activation is told the code is in use; a check gets the same answer as any code without the product here. */
function otherSite(mode: "activate" | "check"): ApiResult<never> {
  return mode === "activate" ? yallaInUse() : notForYallaSite();
}

async function atLeast<T>(startedAt: number, floorMs: number, value: T): Promise<T> {
  const wait = floorMs - (Date.now() - startedAt);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  return value;
}

const NO_APP_FACTS: AppFacts = { methods: null, emailSignIn: null, appType: null, vertical: null, appLinks: null, reviewPrompt: true, crashReports: true, offlineDownloads: null, screenProtection: null, hideVideoBranding: false, app: null };

function productsOf(...holdings: Partial<Record<YallaProduct, unknown>>[]): YallaProduct[] {
  return YALLA_PRODUCTS.filter((p) => holdings.some((h) => h[p] !== undefined));
}

/** 321 The products an answer names: one that comes with others (Yalla Seasons, Yalla Editor) only when it's what was asked about (so the others' answers are as they were). */
function withAsked(products: YallaProduct[], asked: YallaProduct): YallaProduct[] {
  return comesWith(asked, products) && !products.includes(asked) ? [...products, asked] : products;
}

/**
 * 237 Yalla LMS's and 238 the Yalla theme's activation and check (`product`
 * yalla_lms or yalla_theme, a `YLMS-` code). Two kinds of code:
 *
 * - An app's code (its licence key by another name): the app's plan
 *   (source plan) or an add-on (source addon) gives the product, and so does
 *   anything the account bought (source purchase). It never takes the
 *   licence's site, which stays the Yallapp plugin's.
 * - 238 An account's own code (bought without a plan): what the account
 *   bought, and what its active plans include. Its first activation binds
 *   it to the site; the owner releases it from the dashboard.
 *
 * Active: 200 with the source, the products and when this one ends. One
 * code works on one website: an activation from another site than the
 * code's answers 403 license_in_use (both products share the binding,
 * and only a release frees it). A check from another site, a code that
 * doesn't have the product (and never had it), or an unknown code: the
 * same 403 license_not_for_site. Each refusal takes at least
 * YALLA_ANSWER_FLOOR_MS. A product the code had: 200 with status expired
 * (or suspended).
 */
export async function yallaLicense(store: DataStore, site: SiteInfo, now: Date, mode: "activate" | "check", options: YallaAnswerOptions = {}): Promise<ApiResult<LicenseStatusBody>> {
  const startedAt = Date.now();
  const floorMs = options.floorMs ?? YALLA_ANSWER_FLOOR_MS;
  const product = site.product ?? "yalla_lms";
  // Both lookups always run, so a known code and an unknown one take the same work.
  const [found, own] = await Promise.all([findLicense(store, site.licenseKey), store.getYallaCodeByHash(hashYallaCode(yallaLmsCode(site.licenseKey)))]);
  const answer = own
    ? await ownCodeAnswer(store, own, product, site, now, mode)
    : found
      ? await appCodeAnswer(store, found.license, found.client, product, site, now, mode)
      : notForYallaSite();
  return answer.status === 200 ? answer : atLeast(startedAt, floorMs, answer);
}

/** 237 The earlier name, for Yalla LMS. */
export const yallaLmsLicense = yallaLicense;

/** What the account had of a product, for the answer once it ended (321 one that comes with others: of any of them, the last to end). */
function endedOf(entitlements: readonly YallaEntitlement[], product: YallaProduct): YallaEntitlement | undefined {
  return holdingOf(Object.fromEntries(entitlements.map((e) => [e.product, e])), product);
}

async function appCodeAnswer(store: DataStore, license: License, client: Client, product: YallaProduct, site: SiteInfo, now: Date, mode: "activate" | "check"): Promise<ApiResult<LicenseStatusBody>> {
  const all = await effectivePlans(store);
  const plans = await plansForApp(store, all, license, now);
  const [facts, activation, entitlements, ownCode, setting] = await Promise.all([appFactsOf(store, license), store.getActivation(license.id), store.listYallaEntitlements({ clientId: client.id }), store.getYallaCodeOfClient(client.id), platformSetting(store, "yallaProducts")]);
  // The app's code goes with its licence's site (the Yallapp plugin's); it never moves on its own.
  if (activation && activation.siteUrl !== site.siteUrl) return otherSite(mode);
  const state = licenseState(client, license, now);
  const byLicense = await includedByLicense(store, client, license, all, now, setting?.value ?? null);
  const bought = ownedOf(entitlements, ownCode, client, now);
  const products = withAsked(productsOf(byLicense, bought), product);
  const fromLicense = holdingOf(byLicense, product);
  const purchase = holdingOf(bought, product);
  const source: YallaSource | null = fromLicense ? fromLicense.source : purchase ? "purchase" : null;
  if (source) {
    const until = fromLicense ? license.expiresAt : purchase!.activeUntil;
    return { status: 200, body: { ...statusBody(facts, plans, "active", license, now, null), source, products, expires_at: isLifetimeEnd(until) ? null : until.toISOString() } };
  }
  // Had it: the plan has it but the licence isn't active, or a purchase ended.
  const id = currentPlanId(license, now);
  const ended = endedOf(entitlements, product);
  // 251 The plan's rule (its features until the team saves one) says whether it includes the product.
  const byPlan = planIncludedProducts(setting?.value, all, id);
  if (state !== "active" && (byPlan.includes(product) || comesWith(product, byPlan))) {
    return { status: 200, body: { ...statusBody(facts, plans, state, license, now, inactiveMessage(state, license)), products } };
  }
  if (ended) {
    const message = `Your ${productName(product)} licence ended on ${formatDate(ended.activeUntil)}. Renew it from your Yallapp dashboard (Plugins & themes).`;
    return { status: 200, body: { ...statusBody(facts, plans, "expired", license, now, message), products, expires_at: ended.activeUntil.toISOString() } };
  }
  void mode;
  return notForYallaSite();
}

async function ownCodeAnswer(store: DataStore, code: YallaCode, product: YallaProduct, site: SiteInfo, now: Date, mode: "activate" | "check"): Promise<ApiResult<LicenseStatusBody>> {
  const client = await store.getClientById(code.clientId);
  // 251 A revoked code answers as an unknown one.
  if (!client || code.status === "revoked") return notForYallaSite();
  const [account, plans, setting, rows] = await Promise.all([accountYalla(store, client, now), effectivePlans(store), platformSetting(store, "yallaProducts"), store.listYallaCodeSites(code.id)]);
  const body = (state: LicenseState, message: string | null, until: Date | null): LicenseStatusBody => ({
    ...statusBody(NO_APP_FACTS, plans, state, null, now, message),
    products: withAsked(productsOf(account.included, account.owned), product),
    expires_at: until ? until.toISOString() : null,
  });
  // 251 How many sites the code may be on: the most any product it has may be on (the team's setting, 1 until it's set),
  // and how many this product may be on. With 1 and 1, one website for every product, as in 238.
  const held = productsOf(account.included, account.owned);
  const maxSites = Math.max(1, ...held.map((p) => yallaSitesOf(setting?.value, p)));
  // 321 One that comes with others goes wherever they go.
  const maxProductSites = COMES_WITH[product]?.length ? maxSites : yallaSitesOf(setting?.value, product);
  const onSite = rows.some((r) => r.siteUrl === site.siteUrl);
  // Another site, when the code has no room for one more: only a release frees one.
  if (!onSite && new Set(rows.map((r) => r.siteUrl)).size >= maxSites) return otherSite(mode);
  if (client.status === "suspended" || code.status === "suspended") return { status: 200, body: body("suspended", "This code is suspended. Contact Yallapp support.", null) };
  const included = holdingOf(account.included, product);
  const purchase = holdingOf(account.owned, product);
  if (!included && !purchase) {
    const ended = endedOf(account.entitlements, product);
    if (!ended) return notForYallaSite();
    // 251 Bought for good never ends; one that did end names its date.
    return { status: 200, body: body("expired", `Your ${productName(product)} licence ended on ${formatDate(ended.activeUntil)}. Renew it from your Yallapp dashboard (Plugins & themes).`, ended.activeUntil) };
  }
  if (!rows.some((r) => r.siteUrl === site.siteUrl && r.product === product)) {
    // Only an activation adds a site; a check from a site the code is on takes the product there too (one website for both, as in 238).
    if (mode !== "activate" && !onSite) return notForYallaSite();
    // Atomic in the store: of two first activations at once from two sites, one wins and the other is told the code is in use.
    const bound = await store.bindYallaCodeSite({ codeId: code.id, product, siteUrl: site.siteUrl, now, maxSites, maxProductSites });
    if (bound !== "bound" && bound !== "already") return otherSite(mode);
  }
  const source: YallaSource = included ? included.source : "purchase";
  const until = included ? included.until : purchase!.activeUntil;
  // 251 Bought for good: no end date (the plugin keeps checking every 12 hours, with nothing to renew).
  return { status: 200, body: { ...body("active", null, isLifetimeEnd(until) ? null : until), source } };
}

/** 238 The account behind a `YLMS-` code (an app's or the account's own), for the offer; null for anything else. */
export async function yallaClientOfCode(store: DataStore, code: string): Promise<Client | null> {
  const licenseKey = licenseKeyOfYallaLmsCode(code);
  if (!licenseKey) return null;
  const [found, own] = await Promise.all([findLicense(store, licenseKey), store.getYallaCodeByHash(hashYallaCode(code))]);
  // 251 A revoked code is an unknown one.
  if (own) return own.status === "revoked" ? null : store.getClientById(own.clientId);
  return found?.client ?? null;
}

function productName(product: YallaProduct): string {
  const template = templateOf(product);
  if (template) return template.name;
  return product === "yalla_theme" ? "Yalla theme" : product === "yalla_exams" ? "Yalla Exams" : product === "yalla_seasons" ? "Yalla Seasons" : product === "yalla_editor" ? "Yalla Editor" : product === "yalla_store" ? "Yalla Store" : "Yalla LMS";
}

/**
 * 238 POST /licenses/deactivate with a Yalla product: an account's own code
 * bound to this site lets it go (counted against its releases: 429 when none
 * is left). Anything else (an app's code, another site, an unknown code) is
 * a 204 no-op.
 */
export async function deactivateYallaCode(store: DataStore, input: Record<string, unknown>, now: Date): Promise<ApiResult<never>> {
  const key = typeof input.license_key === "string" ? input.license_key : "";
  const siteUrl = typeof input.site_url === "string" ? normalizeSiteUrl(input.site_url) : null;
  if (!key.trim() || !siteUrl) return bad("Send license_key (a YLMS- code) and site_url.");
  const code = await store.getYallaCodeByHash(hashYallaCode(key));
  if (!code || code.status === "revoked") return { status: 204 };
  const released = await releaseYallaSite(store, code, now, siteUrl);
  if (!released.ok && released.reason === "limit") {
    return { status: 429, body: { code: "rate_limited", message: "This code's site was released 3 times in the last 30 days. Release it again from your Yallapp dashboard later." } };
  }
  return { status: 204 };
}

/**
 * 238 GET /theme/yalla/download: the newest published theme release (null:
 * none yet) for a site whose code has the theme; the same 403 as any code
 * without it, 400 without a `YLMS-` code and site.
 */
export async function yallaThemeDownload(store: DataStore, params: URLSearchParams, now: Date, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginRelease | null>> {
  const siteUrlRaw = params.get("site_url") ?? "";
  const licenseKey = licenseKeyOfYallaLmsCode(params.get("license_key") ?? "");
  const siteUrl = normalizeSiteUrl(siteUrlRaw);
  if (!licenseKey || !siteUrl) return { status: 400, body: { code: "invalid_request", message: "license_key (a YLMS- code) and site_url are required." } };
  const site: SiteInfo = { product: "yalla_theme", licenseKey, siteUrl, siteUrlRaw, pluginVersion: "0.0.0", wpVersion: null, lms: null, store: null, bookings: null };
  const answer = await yallaLicense(store, site, now, "check", options);
  if (answer.status !== 200) return answer;
  if (answer.body.status !== "active") return notForYallaSite();
  return { status: 200, body: latestRelease(await store.listReleases(), "yalla_theme") };
}

/**
 * 238 GET /theme/yalla/info: the same for the Yalla theme (product yalla_theme, its releases in Admin › Plugin releases).
 */
export function yallaThemeUpdate(store: DataStore, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product: "yalla_theme" });
}

/** 251 GET /plugin/yalla-exams/info: the same for Yalla Exams (product yalla_exams). */
export function yallaExamsUpdate(store: DataStore, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product: "yalla_exams" });
}

/** 321 GET /plugin/yalla-seasons/info: the same for Yalla Seasons (product yalla_seasons, which comes with any of the others). */
export function yallaSeasonsUpdate(store: DataStore, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product: "yalla_seasons" });
}

/** 321 GET /plugin/yalla-editor/info: the same for Yalla Editor (product yalla_editor, which comes with the Yalla theme). */
export function yallaEditorUpdate(store: DataStore, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product: "yalla_editor" });
}

/** 321 GET /plugin/yalla-store/info: the same for Yalla Store (product yalla_store). */
export function yallaStoreUpdate(store: DataStore, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product: "yalla_store" });
}

/** 321 GET /theme/{slug}/info: the same for each of the templates (lib/yalla/templates.ts), whose folder's name is the address. */
export function yallaTemplateUpdate(store: DataStore, product: YallaTemplate, params: URLSearchParams, now: Date, downloadUrl: (release: PluginRelease) => string, options: YallaAnswerOptions = {}): Promise<ApiResult<PluginReleaseBody>> {
  return yallaLmsUpdate(store, params, now, downloadUrl, { ...options, product });
}

/**
 * 237 GET /plugin/yalla-lms/info: the newest published Yalla LMS release
 * newer than the site's, as the Yallapp plugin's update answer has it, for
 * a site whose Yalla LMS code is active (its plan or an add-on has
 * `yalla_lms`). Anything else answers 204: no update information.
 */
export async function yallaLmsUpdate(
  store: DataStore,
  params: URLSearchParams,
  now: Date,
  downloadUrl: (release: PluginRelease) => string,
  options: YallaAnswerOptions & { product?: YallaProduct } = {},
): Promise<ApiResult<PluginReleaseBody>> {
  const product = options.product ?? YALLA_LMS_PRODUCT;
  const code = params.get("license_key") ?? "";
  const siteUrlRaw = params.get("site_url") ?? "";
  // The plugin's own version may carry a pre-release (1.0.0-alpha.1): its numbers are compared.
  const version = (params.get("version") ?? "").split("-")[0]!;
  const licenseKey = licenseKeyOfYallaLmsCode(code);
  const siteUrl = normalizeSiteUrl(siteUrlRaw);
  if (!licenseKey || !siteUrl || !parseVersion(version)) {
    return { status: 400, body: { code: "invalid_request", message: "license_key (a YLMS- code), site_url and version are required." } };
  }
  const site: SiteInfo = { product, licenseKey, siteUrl, siteUrlRaw, pluginVersion: version, wpVersion: null, lms: null, store: null, bookings: null };
  const answer = await yallaLicense(store, site, now, "check", options);
  if (answer.status !== 200 || answer.body.status !== "active") return { status: 204 };
  const release = latestRelease(await store.listReleases(), product);
  if (!release || compareVersions(release.version, version) <= 0) return { status: 204 };
  return {
    status: 200,
    body: {
      version: release.version,
      download_url: downloadUrl(release),
      requires: release.requiresWp,
      requires_php: release.requiresPhp,
      tested: release.testedWp,
      changelog_html: changelogToHtml(release.changelog),
    },
  };
}

/**
 * Whether a site may download Yalla LMS's starter-template photos
 * (GET /plugin/yalla-lms/template-photos/{slug}.zip): its Yalla LMS code and
 * site, checked as /plugin/yalla-lms/info checks them. 200 with no body when
 * the licence is active; 400 without a YLMS- code and site; 403 otherwise.
 */
export async function yallaLmsTemplatePhotosAccess(store: DataStore, params: URLSearchParams, now: Date, options: YallaAnswerOptions = {}): Promise<ApiResult<null>> {
  const code = params.get("license_key") ?? "";
  const siteUrlRaw = params.get("site_url") ?? "";
  const licenseKey = licenseKeyOfYallaLmsCode(code);
  const siteUrl = normalizeSiteUrl(siteUrlRaw);
  if (!licenseKey || !siteUrl) {
    return { status: 400, body: { code: "invalid_request", message: "license_key (a YLMS- code) and site_url are required." } };
  }
  const version = (params.get("version") ?? "").split("-")[0]!;
  const site: SiteInfo = { product: YALLA_LMS_PRODUCT, licenseKey, siteUrl, siteUrlRaw, pluginVersion: parseVersion(version) ? version : "0.0.0", wpVersion: null, lms: null, store: null, bookings: null };
  const answer = await yallaLicense(store, site, now, "check", options);
  if (answer.status !== 200 || answer.body.status !== "active") {
    return { status: 403, body: { code: "license_not_for_site", message: "This site has no active Yalla LMS licence." } };
  }
  return { status: 200, body: null };
}
