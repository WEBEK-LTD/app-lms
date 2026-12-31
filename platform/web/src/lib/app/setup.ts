import { catalogSettings } from "../catalog/settings";
import { validApplePayMerchantId } from "../payments/owner-keys";
import { blocking, preflightChecks, type PreflightCheck, type PreflightDeps } from "../builds/preflight";
import { newId } from "../crypto/tokens";
import { BuildRunningError, type DataStore } from "../data/store";
import { madeRoom } from "../builds/mac-wait";
import { blocksNext, buildOnly, STALLED_MESSAGE, waitsForMac } from "../builds/view";
import type { App, AppType, AppVertical, Build, BuildPlatform, BuildRelease, BuildStages, BuildVariant, Client, License, StoreListing } from "../data/types";
import { courierBuildConfig, courierListing, firebaseHasCourierApp, hasSecondApp, secondAppRoleOf } from "../delivery/courier-app";
import { isDemoApp } from "../demo/apps";
import { firebaseHasVendorApp, hasVendorApp, vendorBuildConfig, vendorListing } from "../market/vendor-app";
import { firebaseHasStaffApp, hasStaffApp, staffAppOnPlan, staffBuildConfig, staffListing } from "../school/staff-app";
import { deliverySettingsOf } from "../delivery/settings";
import type { BuildConfig } from "../build-config/types";
import { validateBuildConfig, type ConfigError } from "../build-config/validate";
import { lookFont } from "../fonts/look";
import { buildConfigLinks } from "../links/app";
import { hasFeature, isPlan, PLAN_INFO, type Plan, type PlanInfo } from "../plans";
import { currentPlanId } from "../billing/plan-change";
import { trialHolds } from "../billing/trial";
import { effectivePlans } from "../entitlements";
import { compareVersions } from "../semver";
import { appUrl, signingSecret } from "../env";
import { analyticsBuildConfig } from "../analytics/ingest";
import { hostedApiUrl } from "../hosted/urls";
import { yallappSignsIn } from "../hosted/sign-in-methods";
import { hostedOnly } from "./kinds";
import { sampleTotal } from "../samples/lists";
import { autoOn, captionsWithDefaults, freshAutoScreenshots, listingScreenshotIds, shotIds } from "./auto-screenshots";
import { CLIENT_APP_RELEASE } from "../builds/app-release";
import { usesYallappFirebase } from "../firebase/mode";
import { siteRestBase, usesRestRoute } from "./rest-base";
import { customAppKit, customAppOf } from "../custom-apps";
import { listingWithKit } from "../custom-apps/kit";

export const SETUP_STEPS = ["app-type", "website", "branding", "listing", "publishing"] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];

export const STEP_LABEL: Record<SetupStep, string> = {
  "app-type": "App type",
  website: "Website",
  branding: "Branding",
  listing: "Store listing",
  publishing: "Publishing",
};

export function isSetupStep(value: unknown): value is SetupStep {
  return typeof value === "string" && (SETUP_STEPS as readonly string[]).includes(value);
}

export function newApp(clientId: string, siteUrl: string | null, now: Date, appType: AppType = "lms", vertical: AppVertical | null = null): App {
  return {
    id: newId(),
    clientId,
    section: "regular",
    appType,
    vertical,
    // Clients may sign up without a website (stored as ""): the app then starts without one.
    siteUrl: siteUrl || null,
    backend: "wordpress",
    apiBaseUrl: null,
    setupRequestedAt: null,
    setupNote: null,
    appName: null,
    shortName: null,
    iconAssetId: null,
    logoAssetId: null,
    primaryColor: "#0E0D24",
    splashColor: "#F4EFE6",
    template: "classic",
    font: "Bricolage Grotesque",
    androidPackage: null,
    iosBundleId: null,
    storeTitle: null,
    shortDescription: null,
    fullDescription: null,
    supportEmail: null,
    privacyUrl: null,
    phoneScreenshotIds: [],
    iphoneScreenshotIds: [],
    // 139 A new app's store screenshots are made from the app itself ("Make them for me").
    autoScreenshots: freshAutoScreenshots(true),
    firebaseAndroidAssetId: null,
    firebaseIosAssetId: null,
    connector: null,
    hostedSettings: null,
    catalogSettings: null,
    bookingSetup: null,
    courseSetup: null,
    firebaseServiceAccountEncrypted: null,
    googlePlayKeyEncrypted: null,
    googlePlayClientEmail: null,
    ascIssuerId: null,
    ascKeyId: null,
    ascPrivateKeyEncrypted: null,
    androidUploadKeyEncrypted: null,
    iosDistributionEncrypted: null,
    appTypeDoneAt: now,
    websiteDoneAt: null,
    brandingDoneAt: null,
    listingDoneAt: null,
    publishingDoneAt: null,
    publishingMode: null,
    // 116 A new school's or academy's teachers and staff work in the staff app of its bundle (a project made before has none saved: the main app).
    staffApp: "bundle",
    createdAt: now,
    updatedAt: now,
  };
}

export function hasStoreKeys(app: App): { play: boolean; appStore: boolean; galaxy: boolean; appGallery: boolean; xiaomi: boolean } {
  return {
    play: Boolean(app.googlePlayKeyEncrypted),
    appStore: Boolean(app.ascPrivateKeyEncrypted && app.ascIssuerId && app.ascKeyId),
    // 35, 36 Samsung Galaxy Store and Huawei AppGallery upload keys.
    galaxy: Boolean(app.galaxyKeyEncrypted && app.galaxyContentId && app.galaxyServiceAccountId),
    appGallery: Boolean(app.huaweiClientSecretEncrypted && app.huaweiClientId && app.huaweiAppId),
    // 42 Xiaomi GetApps.
    xiaomi: Boolean(app.xiaomiPasswordEncrypted && app.xiaomiUserName && app.xiaomiCertificate),
  };
}

/** Whether we publish the app for the client on this plan ("We publish for you"; 138 every plan includes it). */
export function managedPublishing(plan: Plan | null, plans: Record<Plan, PlanInfo> = PLAN_INFO): boolean {
  return plan !== null && isPlan(plan) && hasFeature(plans[plan], "auto_publish");
}

/**
 * Which steps are complete. Saving the Publishing step asks for a store key
 * or "Publish it for me" (our team, through invitations to the client's
 * store accounts: 14.1, publishingMode "managed"). 138 Once saved, the step
 * stays done: apps that finished it before every plan had "We publish for
 * you" keep building, and their Publishing page offers it.
 */
export function stepStatus(app: App | null, plan: Plan | null, plans: Record<Plan, PlanInfo> = PLAN_INFO): Record<SetupStep, boolean> {
  void plan;
  void plans;
  if (!app) return { "app-type": false, website: false, branding: false, listing: false, publishing: false };
  return {
    "app-type": Boolean(app.appTypeDoneAt),
    website: websiteReady(app),
    branding: Boolean(app.brandingDoneAt && app.appName && app.shortName && app.iconAssetId),
    listing: Boolean(app.listingDoneAt && app.androidPackage && app.iosBundleId && app.storeTitle),
    publishing: Boolean(app.publishingDoneAt),
  };
}

/**
 * The Website step is done when the app has somewhere to get its content:
 * a WordPress site, a custom API or the hosted API. A WordPress set-up our team hasn't
 * finished yet keeps it open, so no build starts against a missing site.
 */
export function websiteReady(app: App): boolean {
  // The hosted API needs no website, but something to serve: content managed here or a connected platform (19).
  // An app our team moved to it without one would build empty.
  if (app.backend === "hosted") return Boolean(app.connector);
  // Real estate apps only run on the hosted API.
  if (hostedOnly(app.appType)) return false;
  if (!app.websiteDoneAt || !app.siteUrl) return false;
  if (app.backend === "custom_api") return Boolean(app.apiBaseUrl);
  return app.backend === "wordpress";
}

export function isSetupComplete(app: App | null, plan: Plan | null, plans: Record<Plan, PlanInfo> = PLAN_INFO): boolean {
  return Object.values(stepStatus(app, plan, plans)).every(Boolean);
}

/** The first incomplete step, or null when setup is done. */
export function nextStep(app: App | null, plan: Plan | null, plans: Record<Plan, PlanInfo> = PLAN_INFO): SetupStep | null {
  const status = stepStatus(app, plan, plans);
  return SETUP_STEPS.find((step) => !status[step]) ?? null;
}

export function storeListingOf(app: App, assetUrl: (assetId: string) => string): StoreListing | null {
  if (!app.storeTitle || !app.shortDescription || !app.fullDescription || !app.supportEmail || !app.privacyUrl) return null;
  // 139 The screenshots made from the app when "Make them for me" is on (each language its own), else the owner's uploads.
  const shots = listingScreenshotIds(app);
  const auto = autoOn(app) ? app.autoScreenshots! : null;
  const ownShots = (language: string) => {
    if (!auto) return {};
    const lists = { phoneScreenshots: shotIds(auto, "phone", language), iphoneScreenshots: shotIds(auto, "iphone", language), tabletScreenshots: shotIds(auto, "tablet", language), ipadScreenshots: shotIds(auto, "ipad", language) };
    return Object.fromEntries(Object.entries(lists).filter(([, ids]) => ids.length > 0).map(([key, ids]) => [key, ids.map(assetUrl)]));
  };
  // 139 Framed automatic screenshots: a place without a caption takes the listing's own title, then its short description.
  const captions = (own: string[], texts: { storeTitle: string; shortDescription: string }) => (auto ? captionsWithDefaults(own, texts) : own);
  const translations = (app.listingTranslations ?? []).map((item) => ({
    ...item,
    ...(app.screenshotFrame ? { captions: captions(item.captions, item) } : {}),
    ...ownShots(item.language),
  }));
  return {
    storeTitle: app.storeTitle,
    shortDescription: app.shortDescription,
    fullDescription: app.fullDescription,
    supportEmail: app.supportEmail,
    privacyUrl: app.privacyUrl,
    phoneScreenshots: shots.phone.map(assetUrl),
    iphoneScreenshots: shots.iphone.map(assetUrl),
    // 88.2 The listing in more languages, tablet and iPad screenshots, framed on the app's main colour;
    // only when set, so a listing without them reads as before (automatic builds compare them).
    ...(app.listingLanguage && app.listingLanguage !== "en" ? { language: app.listingLanguage } : {}),
    ...(translations.length ? { translations } : {}),
    ...(shots.tablet.length ? { tabletScreenshots: shots.tablet.map(assetUrl) } : {}),
    ...(shots.ipad.length ? { ipadScreenshots: shots.ipad.map(assetUrl) } : {}),
    ...(app.screenshotFrame
      ? { frame: { background: app.primaryColor, textColor: readableOn(app.primaryColor), captions: captions(app.screenshotFrame.captions, { storeTitle: app.storeTitle, shortDescription: app.shortDescription }) } }
      : {}),
  };
}

/** 88.2 Dark or white text, whichever reads on the colour (relative luminance). */
export function readableOn(hex: string): string {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  if (!Number.isFinite(n)) return "#FFFFFF";
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.45 ? "#14121F" : "#FFFFFF";
}

/** 188 The Apple Pay merchant ID saved with the app's own Stripe keys, when it's a valid one; null otherwise. */
export function applePayMerchantOf(app: App): string | null {
  const payment = catalogSettings(app).payment;
  const id = payment?.provider === "stripe" ? (payment.applePayMerchantId ?? null) : null;
  return id && validApplePayMerchantId(id) ? id : null;
}

/** Builds the config from the wizard data. Secrets are never part of it. */
export function buildConfigFor(
  app: App,
  client: Pick<Client, "id">,
  version: { name: string; code: number },
  assetUrl: (assetId: string) => string,
): BuildConfig {
  const branding: BuildConfig["branding"] = {
    primary_color: app.primaryColor,
    splash_color: app.splashColor,
    template: app.template,
    // 97.1 A free font comes with the look (Config.appearance); the build keeps the bundled one closest to it.
    font: lookFont(app.font)?.font ?? "Bricolage Grotesque",
  };
  if (app.iconAssetId) branding.icon_url = assetUrl(app.iconAssetId);
  if (app.logoAssetId) branding.logo_url = assetUrl(app.logoAssetId);
  const firebase: NonNullable<BuildConfig["firebase"]> = {};
  if (app.firebaseAndroidAssetId) firebase.android_config_url = assetUrl(app.firebaseAndroidAssetId);
  if (app.firebaseIosAssetId) firebase.ios_config_url = assetUrl(app.firebaseIosAssetId);
  // 36 Huawei Push Kit, for phones without Google Play services.
  const huawei = app.huaweiAgconnectAssetId ? { agconnect_config_url: assetUrl(app.huaweiAgconnectAssetId) } : null;
  const analytics = analyticsBuildConfig(app.id, appUrl(), signingSecret());
  const links = buildConfigLinks(app, appUrl());
  const applePay = applePayMerchantOf(app);
  return {
    schema_version: 1,
    client_id: client.id,
    app_type: app.appType,
    // 20 The kind of business, when the app has one.
    ...(app.vertical ? { vertical: app.vertical } : {}),
    ...(app.backend === "custom_api" && app.apiBaseUrl ? { api_base_url: app.apiBaseUrl } : {}),
    ...(app.backend === "hosted" ? { api_base_url: hostedApiUrl(appUrl(), app.id) } : {}),
    // 34 Yallapp signs people in: sign-in and the account go to the hosted API, content to the client's.
    ...(yallappSignsIn(app) && app.apiBaseUrl ? { auth_base_url: hostedApiUrl(appUrl(), app.id) } : {}),
    // 241 A WordPress site that answers on `?rest_route=` only: the app calls the plugin there (it stays a WordPress app).
    ...(app.backend === "wordpress" && usesRestRoute(app) ? { rest_base: siteRestBase(app) ?? undefined } : {}),
    app_name: app.appName ?? "",
    short_name: app.shortName ?? "",
    // Apps without a website link to the platform.
    site_url: app.siteUrl ?? (app.backend === "hosted" ? appUrl() : ""),
    android_package: app.androidPackage ?? "",
    ios_bundle_id: app.iosBundleId ?? "",
    version_name: version.name,
    version_code: version.code,
    branding,
    ...(Object.keys(firebase).length > 0 ? { firebase } : {}),
    ...(huawei ? { huawei } : {}),
    // 44 Usage statistics go to Yallapp, whatever the app's backend.
    ...(analytics ? { analytics } : {}),
    // 46 Links that open the app, and where crash reports go.
    ...(links ? { links } : {}),
    // 188 Apple Pay in the app's Stripe PaymentSheet: the owner's merchant ID, when Stripe takes the app's payments.
    ...(applePay ? { payments: { apple_pay_merchant_id: applePay } } : {}),
  };
}

/**
 * The stages a new build starts with. Without iOS on the app's plan (13.1),
 * the iOS stages are skipped from the start; 320 `held` (a free trial that
 * keeps the app from the stores) skips every store.
 */
export function initialStages(autoPublish: boolean, app: App, ios = true, only?: BuildPlatform, held = false): BuildStages {
  const saved = hasStoreKeys(app);
  const keys = held ? { ...saved, galaxy: false, appGallery: false, xiaomi: false } : saved;
  // 142 A build of one platform's app only: the other's stages are skipped (Galaxy Store, AppGallery and GetApps take the Android app).
  const android = only !== "ios";
  const apple = ios && keys.appStore && only !== "android";
  return {
    queued: "done",
    android: android ? "pending" : "skipped",
    // No iOS app without iOS on the plan, or without an App Store Connect key (the pipeline skips it): don't show it as waiting.
    ios: apple ? "pending" : "skipped",
    upload_play: android && autoPublish && keys.play ? "pending" : "skipped",
    upload_testflight: apple && autoPublish ? "pending" : "skipped",
    // 138 After TestFlight, the platform sends the version to App Review.
    app_review: apple && autoPublish ? "pending" : "skipped",
    // 35, 36, 42 With the store's keys: the client's own store (138 every plan; our team doesn't publish there).
    upload_galaxy: android && keys.galaxy ? "pending" : "skipped",
    upload_appgallery: android && keys.appGallery ? "pending" : "skipped",
    upload_xiaomi: android && keys.xiaomi ? "pending" : "skipped",
  };
}

/** Whether a build includes the iOS app (its plan had iOS when it was queued). */
export function buildHasIos(build: Pick<Build, "stages">): boolean {
  return build.stages.ios !== "skipped";
}

/** 142 Whether the app can have an iPhone-only build now: iOS in its plan and an App Store Connect key saved. */
export function iosBuildAvailable(app: App, plan: PlanInfo | null): boolean {
  return Boolean(plan && hasFeature(plan, "ios") && hasStoreKeys(app).appStore);
}

export type QueueBuildResult =
  | { ok: true; build: Build; checks: PreflightCheck[] }
  | { ok: false; reason: "setup_incomplete" | "license_inactive" | "build_running" | "version_too_low" | "invalid_config" | "courier_app_off" | "vendor_app_off" | "staff_app_off" | "ios_unavailable"; errors?: ConfigError[] }
  | { ok: false; reason: "preflight"; checks: PreflightCheck[] }
  /** 110.2 The app still has sample entries: they're removed or made the owner's before anything goes to the stores. */
  | { ok: false; reason: "samples"; samples: number };

/** Validates the config against the schema and queues a build with a snapshot of it. `license` is the app's own. */
export async function queueBuild(
  store: DataStore,
  /** 87.3 `from`: an earlier build of the app to rebuild as it was (its config, its listing and its code). */
  input: {
    client: Client;
    app: App;
    license: License | null;
    versionName: string;
    from?: Build;
    /** 104.6 "courier": the delivery company's courier app, built from the same app. */
    variant?: BuildVariant;
    /** 138 Queued because Yallapp's own app changed (lib/builds/app-release.ts), for this release of it (else the current one). */
    /** 314 "no_mac": the iPhone app GitHub had no Mac for, on its own (lib/builds/mac-wait.ts). */
    cause?: "app_release" | "no_mac";
    appRelease?: number;
    /** 142 Only this platform's app (the owner's Android only / iPhone only); a rebuild as it was keeps its build's. Missing: both. */
    only?: BuildPlatform;
  },
  now: Date,
  assetUrl: (assetId: string) => string,
  /** 87.1 The checks before a build (lib/builds/preflight.ts); without them none run. */
  preflight?: PreflightDeps,
): Promise<QueueBuildResult> {
  const { client, license } = input;
  let app = input.app;
  // Each app builds on its own plan: never on another app's license.
  if (
    client.status !== "active" ||
    !license ||
    (license.appId !== null && license.appId !== app.id) ||
    app.clientId !== client.id ||
    license.expiresAt.getTime() <= now.getTime()
  ) {
    return { ok: false, reason: "license_inactive" };
  }
  // 13.1 The app's plan as it is now (a scheduled downgrade counts from its date), without switched-off features.
  const plans = await effectivePlans(store);
  const planId = currentPlanId(license, now);
  const plan = plans[planId];
  if (!isSetupComplete(app, planId, plans)) return { ok: false, reason: "setup_incomplete" };
  // 110.2 Every build is made for the stores (and "We publish for you" sends it there): none while sample entries are left.
  const samples = await sampleTotal(store, app);
  if (samples > 0) return { ok: false, reason: "samples", samples };
  const variant = input.variant ?? "app";
  // 104.6 The courier app: a delivery company (105.1.6 or a food one, 105.2 a ride company's drivers' app), 112.3 always, on a plan with it.
  let delivery = variant === "courier" ? deliverySettingsOf(await store.getDeliverySettings(app.id)) : null;
  // 112.3 Studio's demos (on the Business plan, as every demo) have theirs too, for /demo/studio.
  if (delivery && (!hasSecondApp(app, delivery) || !(hasFeature(plan, "courier_app") || (await isDemoApp(store, app))))) {
    return { ok: false, reason: "courier_app_off" };
  }
  // 115.16 The marketplace's vendor app: a food marketplace whose owner put its places in an app of their own.
  const market = variant === "vendor" ? deliverySettingsOf(await store.getDeliverySettings(app.id)) : null;
  if (market && (!hasVendorApp(app, market) || !(hasFeature(plan, "food") || (await isDemoApp(store, app))))) {
    return { ok: false, reason: "vendor_app_off" };
  }
  // 116 A school's or academy's staff app: when the owner put the staff in an app of their own, on a plan with the kind.
  const staff = variant === "staff";
  if (staff && (!hasStaffApp(app) || !(staffAppOnPlan(app, plan) || (await isDemoApp(store, app))))) {
    return { ok: false, reason: "staff_app_off" };
  }
  // One build at a time per app, whichever of its apps; versions go up within each.
  const running = (await store.listBuildsByApp(app.id, 1, "all"))[0];
  if (blocksNext(running, now)) return { ok: false, reason: "build_running" };
  const last = (await store.listBuildsByApp(app.id, 1, variant))[0];
  if (last && compareVersions(input.versionName, last.versionName) < 0) return { ok: false, reason: "version_too_low" };

  // 136 Yallapp's Firebase: what isn't registered yet is done now (a few seconds at most), so the build has its files.
  if (preflight?.yallappFirebase && usesYallappFirebase(app) && !input.from) {
    app = await preflight.yallappFirebase(app);
    if (delivery) delivery = deliverySettingsOf(await store.getDeliverySettings(app.id));
  }

  // The store assigns the final version code; 1 is a valid placeholder for validation.
  // 87.3 A rebuild takes the earlier build's config as it was, with the new version.
  const base = input.from
    ? ({ ...input.from.config, version_name: input.versionName, version_code: 1 } as typeof input.from.config)
    : buildConfigFor(app, client, { name: input.versionName, code: 1 }, assetUrl);
  const config =
    delivery && !input.from
      ? courierBuildConfig(base, app, delivery, {
          android: await firebaseListsCourierApp(app, preflight),
          iosConfigUrl: delivery.courierFirebaseIosAssetId ? assetUrl(delivery.courierFirebaseIosAssetId) : null,
        }, delivery.courierIconAssetId ? assetUrl(delivery.courierIconAssetId) : null)
      : market && !input.from
        ? vendorBuildConfig(base, app, { android: await firebaseListsVendorApp(app, preflight) })
        : staff && !input.from
          ? staffBuildConfig(base, app, { android: await firebaseListsStaffApp(app, preflight) })
          : base;
  const validation = validateBuildConfig(config);
  if (!validation.ok) return { ok: false, reason: "invalid_config", errors: validation.errors };
  const appListing = input.from ? input.from.storeListing : storeListingOf(app, assetUrl);
  const listing =
    appListing && delivery && !input.from
      ? courierListing(appListing, app, delivery)
      : appListing && market && !input.from
        ? vendorListing(appListing, app)
        : appListing && staff && !input.from
          ? staffListing(appListing, app)
          : appListing;
  if (!listing) return { ok: false, reason: "setup_incomplete" };
  if (input.from && (input.from.appId !== app.id || !input.from.sourceCommit || (input.from.variant ?? "app") !== variant)) return { ok: false, reason: "invalid_config" };

  // "We publish for you" and the iOS app come with the plan (and its switches, 11.5).
  // 320 During the app's free trial a build goes to no store: the files are made and kept, and the app is tried on a phone.
  const held = await trialHolds(store, app);
  const autoPublish = hasFeature(plan, "auto_publish") && !held;
  const ios = hasFeature(plan, "ios");
  // 142 One platform's app alone: the main app only; an iPhone one needs iOS on the plan and the App Store Connect key.
  // 314 And the second apps' iPhone app, when GitHub had no Mac for it.
  const only = variant === "app" || input.cause === "no_mac" ? (input.only ?? (input.from ? buildOnly(input.from) : null) ?? undefined) : undefined;
  if (only === "ios" && !iosBuildAvailable(app, plan)) return { ok: false, reason: "ios_unavailable" };
  // 87.1 What the build would trip over: errors stop it here, with what to do.
  // 142 Android alone: what only the iPhone app would trip over doesn't stop it.
  const checks = preflight ? await preflightChecks(preflight, app, { ios: ios && only !== "android", autoPublish }) : [];
  if (blocking(checks).length > 0) return { ok: false, reason: "preflight", checks };
  // A build that stopped without reporting (a cancelled or crashed run) mustn't block the app for ever: close it.
  if (running && (running.status === "queued" || running.status === "building")) {
    // 314 An iPhone app waiting for a Mac makes room, and is queued again after this one unless this one makes it.
    await store.updateBuild(running.id, waitsForMac(running) ? madeRoom(running, now) : { status: "failed", message: STALLED_MESSAGE, finishedAt: now }, now);
  }
  // 255 The app's custom app, as assigned now (the main app only; a rebuild follows today's assignment too).
  // Its store kit fills what the client's listing doesn't have (screenshots, the Arabic listing); the client's own wins.
  const customApp = variant === "app" ? await customAppOf(store, app) : null;
  const storeListing = customApp && !input.from ? listingWithKit(listing, customAppKit(customApp), appUrl()) : listing;
  let build: Build;
  try {
    build = await store.createBuild(
      {
        id: newId(),
        clientId: client.id,
        appId: app.id,
        variant,
        versionName: input.versionName,
        status: "queued",
        stages: initialStages(autoPublish, app, ios, only, held),
        config: validation.config,
        storeListing,
        autoPublish,
        artifacts: [],
        message: null,
        logUrl: null,
        ...(input.from ? { sourceRef: input.from.sourceCommit, rebuildOf: input.from.number } : {}),
        ...(customApp ? { customApp: customApp.slug } : {}),
        // 89.2 Released in stages when the owner asked for it; 138 else to everyone on Google Play. With the Yallapp app release it's made with.
        // 142 With the one platform it was started for, when the owner chose one.
        release: autoPublish
          ? { ...buildReleaseOf(app), appRelease: input.appRelease ?? CLIENT_APP_RELEASE, ...(input.cause ? { cause: input.cause } : {}), ...(only ? { only } : {}) }
          : only
            ? { androidRollout: null, iosPhased: false, only, ...(input.cause ? { cause: input.cause } : {}) }
            : null,
        createdAt: now,
        startedAt: null,
        finishedAt: null,
        updatedAt: now,
      },
      // Two clicks (or the client and our team) at once queue one build, not two.
      { exclusive: true },
    );
  } catch (error) {
    if (error instanceof BuildRunningError) return { ok: false, reason: "build_running" };
    throw error;
  }
  return { ok: true, build, checks };
}

/** 104.6 Whether the app's google-services.json has the courier app too: its Android build then gets pushes. */
export async function firebaseListsCourierApp(app: App, preflight: PreflightDeps | undefined): Promise<boolean> {
  if (!app.firebaseAndroidAssetId || !app.androidPackage || !preflight) return false;
  const data = await preflight.readAsset(app.firebaseAndroidAssetId);
  return data ? firebaseHasCourierApp(data.toString("utf8"), app.androidPackage, secondAppRoleOf(app)) : false;
}

/** 115.16 Whether the app's google-services.json lists the vendor app's package too. */
export async function firebaseListsVendorApp(app: App, preflight: PreflightDeps | undefined): Promise<boolean> {
  if (!app.firebaseAndroidAssetId || !app.androidPackage || !preflight) return false;
  const data = await preflight.readAsset(app.firebaseAndroidAssetId);
  return data ? firebaseHasVendorApp(data.toString("utf8"), app.androidPackage) : false;
}

/** 116 Whether the app's google-services.json lists the staff app's package too. */
export async function firebaseListsStaffApp(app: App, preflight: PreflightDeps | undefined): Promise<boolean> {
  if (!app.firebaseAndroidAssetId || !app.androidPackage || !preflight) return false;
  const data = await preflight.readAsset(app.firebaseAndroidAssetId);
  return data ? firebaseHasStaffApp(data.toString("utf8"), app.androidPackage) : false;
}

/**
 * 89.2 A build's release from the app's choice. 138 Without one, Google
 * Play's production track for everyone (the pipeline keeps a draft while the
 * app's first release isn't sent by hand) and the App Store at once; the
 * owner may choose a first share or internal testing instead.
 */
export function buildReleaseOf(app: Pick<App, "stagedRelease">): BuildRelease {
  const staged = app.stagedRelease;
  const androidRollout = staged?.androidInternal ? null : staged?.androidPercent != null ? staged.androidPercent / 100 : 1;
  return { androidRollout, iosPhased: Boolean(staged?.iosPhased) };
}
