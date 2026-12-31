"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ownContentSetup } from "@/lib/app/own-content";
import { startingCatalogSettings } from "@/lib/app/country-defaults";
import { ownerLang } from "@/lib/app/owner-lang";
import { startDraftIn, startLanguages, wordsLangOf } from "@/lib/app/start-language";
import { inMainLanguage } from "@/lib/pages/builtin";
import { STUDIO_ONLY_KINDS, isStudioProject, studioPathFor } from "@/lib/studio/section";
import { makeStudioFromSite, studioSourceOf } from "@/lib/studio/from-site";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import { applyProjectTemplate, leaveProjectTemplate, projectTemplateOf } from "@/lib/studio/project-templates";
import { appWords } from "@/lib/studio/app-words";
import { dashboardText } from "@/lib/dashboard-lang";
import { checkApi, type ApiCheckResult } from "@/lib/app/api-check";
import { listingLanguages, parseListingExtras } from "@/lib/app/listing-languages";
import { versionSettingsProblems } from "@/lib/app/version-policy";
import { changeRollout, FIRST_SHARES, RolloutError, type RolloutAction } from "@/lib/publishing/rollout";
import { restoreFromBuild } from "@/lib/builds/go-back";
import { apiCheckSignIn } from "@/lib/hosted/test-token";
import { readApnsKeyForm } from "@/lib/integrations/apns-key";
import { appTypeName, connectorFits, ENGINES, hostedOnly, isAppType, kindById, kindOf, defaultKind, ownContentTitle } from "@/lib/app/kinds";
import { isSetupComplete, newApp, queueBuild, STEP_LABEL, type SetupStep } from "@/lib/app/setup";
import { currentPlanId } from "@/lib/billing/plan-change";
import { effectivePlans } from "@/lib/entitlements";
import { hasFeature } from "@/lib/plans";
import { recordStaffChange } from "@/lib/admin/audit";
import { appTypeOn, getSwitches, noWebsiteFor, websiteOf, websiteOn } from "@/lib/switches";
import { startPipeline, startScreenshots } from "@/lib/builds/dispatch";
import { makeAgain, scheduleAutoScreenshots, shotAssetKind, switchedAutoScreenshots, withRemoved, withUpload } from "@/lib/app/auto-screenshots-jobs";
import { freshAutoScreenshots, parseShotKey } from "@/lib/app/auto-screenshots";
import { assetUrl, ICON_MAX_BYTES, LOGO_MAX_BYTES } from "@/lib/assets";
import { chooseApp, clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import type { TeamPermission } from "@/lib/team/permissions";
import { MAX_APPS_PER_CLIENT } from "@/lib/app/label";
import { getBlobStore } from "@/lib/blobs";
import { buildChanges, scheduleAutoBuild } from "@/lib/builds/auto";
import { renderCheck } from "@/lib/builds/preflight";
import { suggestedVersion } from "@/lib/builds/view";
import { preflightDeps } from "@/lib/builds/preflight-env";
import { keyContext } from "@/lib/builds/signing";
import { encrypt } from "@/lib/crypto/encryption";
import { newId } from "@/lib/crypto/tokens";
import { getStore } from "@/lib/data";
import type { AppPatch } from "@/lib/data/store";
import { DEFAULT_HOSTED_SETTINGS, type App, type AssetKind, type BuildPlatform, type BuildVariant, type ConnectorConfig } from "@/lib/data/types";
import { appUrl, encryptionKey, sessionSecret, superAdminEmails } from "@/lib/env";
import { shopifyAdminToken, shopifyConnectorConfig, shopifyToken } from "@/lib/hosted/connectors";
import { oauthRedirectUri, partnerAppCredentials, signOAuthState } from "@/lib/hosted/connectors/partner-apps";
import { PlatformCheckError, platformConnectorConfig, platformValues } from "@/lib/hosted/connectors/platforms";
import { platformDefinition } from "@/lib/hosted/connectors/registry";
import { ShopifyConnector, ShopifyPermissionError } from "@/lib/hosted/connectors/shopify";
import { emailOffWarning, emailOnlyUsersAtRisk, platformKeepsEmail } from "@/lib/hosted/sign-in-methods";
import { sendTemplate } from "@/lib/email/send";
import { choosePublishingMode } from "@/lib/publishing/service";
import { recordApiCheck, resolveApiCheckNotices } from "@/lib/app/api-check-notice";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { refreshSitesSoon } from "@/lib/license/refresh-soon";
import { fieldErrors, formValues, type FormState } from "@/lib/forms";
import { lookFont } from "@/lib/fonts/look";
import { isSvg, readPngInfo } from "@/lib/png";
import {
  checkGoogleServiceInfoPlist,
  checkGoogleServicesJson,
  checkScreenshot,
  FIREBASE_MAX_BYTES,
  SCREENSHOT_LIMITS,
  SCREENSHOT_MAX_BYTES,
  type ScreenshotKind,
} from "@/lib/store-files";
import { bumpPatch } from "@/lib/semver";
import { appDefaults, saveDesignDraft, saveDraft } from "@/lib/pages/layout";
import { draftFromScan } from "@/lib/scan/draft";
import { scanSite, ScanError, type SiteScan } from "@/lib/scan/site-scan";
import { siteImages, siteScanDeps } from "@/lib/scan/start";
import { appStoreKeySchema, brandingSchema, googlePlayKeySchema, listingSchema, startBuildSchema, websiteSchema } from "@/lib/validation";
import { noteMilestones } from "@/lib/milestones/record";
import { designFitsApp, findDesign } from "@/lib/pages/designs/catalog";
import { demoOfDesign } from "@/lib/demo/look";
import { seedForDesign } from "@/lib/samples/server";
import { samplesBlockedMessage } from "@/lib/samples/lists";
import { pushSetupForNewApp, yallappFirebase, yallappFirebaseOffered } from "@/lib/firebase/env";
import { usesYallappFirebase } from "@/lib/firebase/mode";
import { syncAppFirebase } from "@/lib/firebase/register";

/** Active client with an app, or a redirect. Expired plans can still edit their setup but not build. */
async function requireActiveClient(permission: TeamPermission): Promise<ClientContext> {
  const context = await clientFor(permission);
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  return context;
}

async function requireApp(permission: TeamPermission): Promise<ClientContext & { app: App }> {
  const context = await requireActiveClient(permission);
  if (!context.app) redirect("/dashboard/app-type");
  return context as ClientContext & { app: App };
}

const STEP_ORDER: SetupStep[] = ["website", "branding", "listing", "publishing"];

function stepUrl(step: SetupStep): string {
  return `/dashboard/setup?step=${step}`;
}

/** 111 A dashboard address in the app's own section: a Studio project's in Studio's frame, not by way of the dashboard's. */
function inSection(app: Pick<App, "section">, path: string): string {
  return isStudioProject(app) ? (studioPathFor(path) ?? path) : path;
}

/**
 * After a step is saved: go to the next step, or queue the first build when
 * setup is complete. 13.1 With automatic rebuilds in the app's plan, a change
 * after the first build queues a new build (unless one is already running).
 */
async function afterStep(context: ClientContext & { app: App }, step: SetupStep): Promise<never> {
  const store = await getStore();
  const app = (await store.getAppById(context.app.id))!;
  await recordStaffChange(context, `Saved the ${STEP_LABEL[step]} step of the app`, context.app, app);
  const now = new Date();
  // 78 The step (and the setup) done for the first time.
  await noteMilestones(store, context.client.id, now);
  const plans = await effectivePlans(store);
  const plan = context.license ? currentPlanId(context.license, now) : null;
  revalidatePath("/dashboard", "layout");
  if (isStudioProject(app)) revalidatePath("/studio", "layout");
  if (isSetupComplete(app, plan, plans)) {
    const builds = await store.listBuildsByApp(app.id, 1);
    const last = builds[0];
    // 87.4 A change a new build would bring: the build in a few minutes, so more saves join it.
    if (last && plan && hasFeature(plans[plan], "auto_rebuild") && context.state === "active" && buildChanges(app, context.client, last, assetUrl).length > 0) {
      await scheduleAutoBuild(store, app, now);
      redirect(inSection(app, "/dashboard/builds?started=auto"));
    }
    if (builds.length === 0) {
      const result = await queueBuild(
        store,
        { client: context.client, app, license: context.license, versionName: "1.0.0" },
        new Date(),
        assetUrl,
      );
      if (result.ok) {
        await startPipeline();
        redirect(inSection(app, "/dashboard/builds?started=1"));
      }
    }
    if (step === "publishing") redirect(inSection(app, "/dashboard/builds"));
  }
  const next = STEP_ORDER[STEP_ORDER.indexOf(step) + 1];
  redirect(inSection(app, next ? stepUrl(next) : "/dashboard/setup"));
}

/** The app switcher: the dashboard works on another of the client's apps from now on. */
export async function switchAppAction(formData: FormData): Promise<void> {
  const context = await requireActiveClient("dashboard");
  const appId = String(formData.get("appId") ?? "");
  // 127 A new app is chosen from our demos; 323 Studio's alone for an account that makes Studio projects only.
  if (appId === "new") redirect((await mayUseRegularEditor(await getStore(), context.client, context.apps)) ? "/start?new=1&for=editor" : "/start?new=1");
  // Only one of this client's own apps can be chosen.
  const app = context.apps.find((a) => a.id === appId);
  if (app) await chooseApp(app.id);
  revalidatePath("/dashboard", "layout");
  // 103R A Studio project opens in Studio.
  if (app?.section === "studio") redirect("/studio/project");
  // Pages every app has stay open; the others (products, bookings…) belong to one kind of app.
  const from = String(formData.get("from") ?? "");
  const stays = ["/dashboard/setup", "/dashboard/pages", "/dashboard/builds", "/dashboard/publishing", "/dashboard/license", "/dashboard/announcements"];
  redirect(stays.includes(from) ? from : "/dashboard");
}

/**
 * The app type step. For an account's first app, or with `new=1` ("Add an
 * app"), it creates the app, which starts the setup steps and waits for
 * activation (by the team, or its plan paid by card) on its own plan.
 */
export async function chooseAppTypeAction(formData: FormData): Promise<void> {
  const context = await requireActiveClient("apps");
  const adding = formData.get("new") === "1";
  const current = adding ? null : context.app;
  const back = adding ? "/dashboard/app-type?new=1" : "/dashboard/app-type";
  // 323 The regular editor closed: such an account has no regular app to change, and starts Studio projects only.
  if (!(await mayUseRegularEditor(await getStore(), context.client, context.apps))) redirect(context.apps.length ? "/start?new=1" : "/start");
  // 20 The picker sends a kind (an engine with a vertical); a bare engine id means its default kind.
  const rawType = formData.get("appType");
  const kind = kindById(formData.get("kind")) ?? (isAppType(rawType) ? defaultKind(rawType) : null);
  // 104 A delivery company is a Yallapp Studio project, made in Studio.
  if (!kind || STUDIO_ONLY_KINDS.has(kind.id)) redirect(back);
  const appType = kind.engine;
  const vertical = kind.vertical;
  const store = await getStore();
  // 11.5 Switches: a switched-off type can't be chosen (an app keeps its own). A new app has no plan yet.
  if (appType !== current?.appType && !appTypeOn(await getSwitches(store), appType, current ? (context.license?.plan ?? null) : null)) {
    redirect(`${back}${adding ? "&" : "?"}unavailable=1`);
  }
  const now = new Date();
  if (!current) {
    if (context.apps.length >= MAX_APPS_PER_CLIENT) redirect(`${back}${adding ? "&" : "?"}limit=1`);
    // The account's first app starts with the website given at sign-up; the next ones ask for theirs.
    const app = newApp(context.client.id, context.apps.length ? null : context.client.siteUrl, now, appType, vertical);
    // 136 Yallapp sets up its notifications when its Firebase is set up here and has room.
    if (await pushSetupForNewApp(store, app)) app.pushSetup = "yallapp";
    await store.createApp(app);
    // 132.40 An Arabic or Turkish owner's app starts in their language.
    const lang = await ownerLang(context);
    if (lang !== "en") await startDraftIn(store, app, startLanguages(lang, (await appDefaults(store)).languages), now);
    await chooseApp(app.id);
    await recordStaffChange(
      { ...context, app },
      context.apps.length ? `Added an app: ${kind.name}` : `Set the app type to ${kind.name}`,
      { appType: null },
      { appType, vertical },
    );
    revalidatePath("/dashboard", "layout");
    redirect(stepUrl("website"));
  }
  if (current.appType !== appType) {
    await recordStaffChange(context, `Set the app type to ${kind.name}`, { appType: current.appType, vertical: current.vertical ?? null }, { appType, vertical });
    // The next build includes the new module. Content made for the old type (a shop, bookings) needs the Website step again.
    // Real estate apps only run with listings managed in Yallapp.
    const fits = connectorFits(appType, current.connector, (platform) => platformDefinition(platform)?.appType ?? null);
    await store.updateApp(
      current.id,
      fits ? { appType, vertical, appTypeDoneAt: now } : { appType, vertical, appTypeDoneAt: now, backend: "wordpress", connector: null, websiteDoneAt: null },
      now,
    );
    // 31 The plugin reads the type from its license status: ask the site to check now.
    refreshSitesSoon([current.id]);
  } else if ((current.vertical ?? null) !== vertical) {
    // 20 The same engine for another kind of business: only the wording and defaults change.
    await recordStaffChange(context, `Set the app type to ${kind.name}`, { vertical: current.vertical ?? null }, { vertical });
    await store.updateApp(current.id, { vertical, appTypeDoneAt: now }, now);
    refreshSitesSoon([current.id]);
  }
  redirect(stepUrl("website"));
}

/**
 * 81.3 One step to a draft app: the site at the address given is read
 * (lib/scan/site-scan.ts) and a new app made from it (lib/scan/draft.ts):
 * its type, name, colours, font and logo, a design for its kind and the
 * site's menu as pages and tabs in the Pages & look draft, which opens
 * next, with its preview. Nothing is published; the setup steps go on as
 * for any app (the Website step connects the site). 323 An account that
 * makes Studio projects only gets one from its website
 * (lib/studio/from-site.ts), and is told on /start what went wrong.
 */
export async function startFromWebsiteAction(formData: FormData): Promise<void> {
  const context = await requireActiveClient("apps");
  const store = await getStore();
  const regular = await mayUseRegularEditor(store, context.client, context.apps);
  const adding = regular ? formData.get("new") === "1" : context.apps.length > 0;
  const start = regular ? "/dashboard/app-type" : "/start";
  const back = adding ? `${start}?new=1` : start;
  const join = adding ? "&" : "?";
  const address = String(formData.get("site") ?? "").trim().slice(0, 300);
  const fail = (code: string): never => redirect(`${back}${join}site_error=${code}&site=${encodeURIComponent(address)}${regular ? "" : "#not-sure"}`);
  // A new app only: one made already keeps its own look and pages.
  if (!adding && context.app) redirect(back);
  if (context.apps.length >= MAX_APPS_PER_CLIENT) redirect(`${back}${join}limit=1`);
  if (!(await hitRateLimit(store, RATE_LIMITS.siteScan, context.client.id)).allowed) fail("too_many");
  const deps = siteScanDeps();
  let scan: SiteScan | null = null;
  try {
    scan = await scanSite(address, deps);
  } catch (error) {
    if (!(error instanceof ScanError)) console.error("[site scan]", error instanceof Error ? error.message : String(error));
    fail(error instanceof ScanError ? error.code : "unreachable");
  }
  if (!scan) return fail("unreachable");
  // 11.5 A type the team switched off isn't offered; a new app has no plan yet.
  const switches = await getSwitches(store);
  if (!appTypeOn(switches, scan.appType, null)) fail("unavailable");
  const now = new Date();
  // 132.40 In the owner's language, unless the site says its own (lib/scan/draft.ts).
  const defaults = await appDefaults(store);
  const draft = draftFromScan(scan, { ...defaults, languages: startLanguages(await ownerLang(context), defaults.languages) }, now);
  const images = await siteImages(scan, deps);
  const logoAssetId = images.logo ? await saveAsset(context.client.id, "logo", images.logo.data, images.logo.contentType, images.logo.extension) : null;
  const iconAssetId = images.icon ? await saveAsset(context.client.id, "icon", images.icon.data, images.icon.contentType, images.icon.extension) : null;
  if (!regular) {
    const source = studioSourceOf(scan.platform.id, kindOf(draft), switches);
    const project = await makeStudioFromSite(store, { clientId: context.client.id, draft, source, logoAssetId, iconAssetId }, now);
    await chooseApp(project.id);
    await recordStaffChange({ ...context, app: project }, `Started a Studio project from ${new URL(draft.details.siteUrl).hostname} (${appTypeName(project)})`, { appType: null }, { appType: project.appType, vertical: project.vertical, section: "studio" });
    revalidatePath("/studio", "layout");
    // As after /studio/new: a website, or the platform it's on, is connected next; content kept in Yallapp is ready to edit.
    redirect(source === "catalog" ? "/studio/editor" : `/studio/project/setup?step=website&source=${source}`);
  }
  const base = newApp(context.client.id, draft.details.siteUrl, now, draft.appType, draft.vertical);
  const ownContent = ENGINES[base.appType].websites.includes("catalog") && (scan.platform.id !== "wordpress" || hostedOnly(base.appType));
  const app: App = {
    ...base,
    // A WordPress site gets the plugin; any other site keeps its own place, and the app's content
    // is added in the dashboard (the Website step's own content, which the owner can change).
    ...(ownContent ? { siteUrl: null, backend: "hosted" as const, ...ownContentSetup(ENGINES[base.appType].ownContent.kind, base, startingCatalogSettings(context.client)), websiteDoneAt: now } : {}),
    appName: draft.details.appName,
    shortName: draft.details.shortName,
    primaryColor: draft.details.primaryColor,
    splashColor: draft.details.splashColor,
    font: draft.details.font,
    design: draft.design?.id ?? null,
  };
  if (draft.details.template) app.template = draft.details.template;
  if (logoAssetId) app.logoAssetId = logoAssetId;
  if (iconAssetId) app.iconAssetId = iconAssetId;
  // 136 Yallapp sets up its notifications when its Firebase is set up here and has room.
  if (await pushSetupForNewApp(store, app)) app.pushSetup = "yallapp";
  await store.createApp(app);
  await chooseApp(app.id);
  const saved = await saveDraft(store, app, inMainLanguage(draft.layout), now);
  // The default pages for its type then; never seen so far, but the app is made all the same.
  if (!saved.ok) console.error("[site scan] draft", saved.errors.slice(0, 3).join("; "));
  const kind = appTypeName(app);
  await recordStaffChange({ ...context, app }, `Started an app from ${new URL(draft.details.siteUrl).hostname} (${kind})`, { appType: null }, { appType: app.appType, vertical: app.vertical });
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/pages?from=site");
}

export interface WebsiteFormState extends FormState {
  /** 19 The API check run when the owner saved their own API, when it failed. */
  apiCheck?: ApiCheckResult;
}

export async function saveWebsiteAction(_: WebsiteFormState, formData: FormData): Promise<WebsiteFormState> {
  const context = await requireApp("apps");
  const values = formValues(formData);
  const parsed = websiteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const store = await getStore();
  const now = new Date();
  const data = parsed.data;
  // 11.5 Switches: a switched-off website or platform can't be chosen; the app's current one can still be saved.
  const website = data.backend === "catalog" ? noWebsiteFor(context.app.appType) : data.backend === "platform" ? data.platform : data.backend;
  // 19 An app whose WordPress site our team sets up can always move to that site.
  const kept = (context.app.websiteDoneAt && website === websiteOf(context.app)) || (website === "wordpress" && context.app.backend === "setup_requested");
  if (!kept && !websiteOn(await getSwitches(store), website, context.license?.plan ?? null)) {
    return { message: "This choice isn't available. Choose another one, or message us on WhatsApp.", values: { backend: data.backend } };
  }
  // 19 A failed check of the app's own API no longer applies once it uses something else.
  if (data.backend !== "custom_api") await resolveApiCheckNotices(store, context.app.id, now);
  const engine = ENGINES[context.app.appType];
  if (hostedOnly(context.app.appType) && data.backend !== "catalog") {
    // Real estate apps have no website: listings are managed in the dashboard and served by the hosted API.
    return { errors: { backend: `${engine.name} apps run on Yallapp. Choose ${ownContentTitle(context.app.appType)}.` }, values };
  }
  if (data.backend === "catalog") {
    // 20 The engine's own content, managed in the dashboard (lib/app/kinds.ts).
    await store.updateApp(context.app.id, { siteUrl: null, backend: "hosted", ...ownContentSetup(engine.ownContent.kind, context.app, startingCatalogSettings(context.client)), websiteDoneAt: now }, now);
    revalidatePath("/dashboard", "layout");
    return afterStep(context, "website");
  }
  // 19 A connected platform signs in by phone only: customers who signed up by email couldn't sign in any more.
  // 23 A news feed keeps email sign-in: nobody is at risk.
  const keepsEmail = data.backend === "platform" && platformKeepsEmail(data.platform);
  if ((data.backend === "shopify" || data.backend === "platform") && !keepsEmail && formData.get("confirmEmailOff") !== "on") {
    const atRisk = await emailOnlyUsersAtRisk(store, context.app);
    if (atRisk > 0) {
      const secrets = data.backend === "platform" ? (platformDefinition(data.platform)?.fields.filter((f) => f.secret).map((f) => `p_${f.name}`) ?? []) : [];
      return {
        errors: { confirmEmailOff: emailOffWarning(atRisk) + " Tick the box to switch anyway." },
        values: formValues(formData, ["storefrontToken", "adminToken", ...secrets]),
      };
    }
  }
  if (data.backend === "shopify") {
    const result = await connectShopify(context.app, data);
    if ("errors" in result) return { errors: result.errors, values: formValues(formData, ["storefrontToken", "adminToken"]) };
    await store.updateApp(
      context.app.id,
      { siteUrl: data.siteUrl, backend: "hosted", connector: result.connector, websiteDoneAt: now },
      now,
    );
    return afterStep(context, "website");
  }
  if (data.backend === "platform") {
    const result = await connectPlatform(context.app, data.platform, formData);
    if ("errors" in result) return { errors: result.errors, values: result.values };
    await store.updateApp(context.app.id, { backend: "hosted", connector: result.connector, websiteDoneAt: now }, now);
    revalidatePath("/dashboard", "layout");
    return afterStep(context, "website");
  }
  const patch: AppPatch = { siteUrl: data.siteUrl, backend: data.backend, connector: null, websiteDoneAt: now };
  if (data.backend === "custom_api") patch.apiBaseUrl = data.apiBaseUrl.replace(/\/+$/, "");
  if (data.backend === "setup_requested") {
    patch.setupNote = data.setupNote || null;
    if (context.app.backend !== "setup_requested") {
      patch.setupRequestedAt = now;
      await notifySetupRequest(context, data.siteUrl, data.setupNote);
    }
  }
  await store.updateApp(context.app.id, patch, now);
  if (data.backend === "setup_requested") {
    revalidatePath("/dashboard", "layout");
    return { message: "Thanks! Our team will message you on WhatsApp to set up your WordPress site." };
  }
  if (data.backend === "custom_api" && patch.apiBaseUrl) {
    // 19 Saved either way; a failing check is shown here and stays on the overview and Builds until it passes.
    const limited = await hitRateLimit(store, RATE_LIMITS.apiCheck, context.client.id);
    if (limited.allowed) {
      // 34 When Yallapp signs people in, the API checks tokens instead of serving sign-in.
      const saved = (await store.getAppById(context.app.id)) ?? context.app;
      const yallappSignIn = await apiCheckSignIn(store, saved, { encryptionKey: encryptionKey(), platformUrl: appUrl(), now: new Date() });
      const result = await checkApi(patch.apiBaseUrl, context.app.appType, { yallappSignIn });
      await recordApiCheck(store, context.app, result, new Date(), appUrl());
      await keepApiSignIn(context.app, patch.apiBaseUrl, result, new Date());
      if (!result.ok) {
        await recordStaffChange(context, "Saved the Website step of the app (the API check failed)", context.app, (await store.getAppById(context.app.id)) ?? context.app);
        revalidatePath("/dashboard", "layout");
        return {
          ok: true,
          message: "Saved. Your API didn't pass every check below: your app can't load its content until it does. Fix them, then save again.",
          values: formValues(formData),
          apiCheck: result,
        };
      }
    }
  }
  return afterStep(context, "website");
}

/**
 * Checks the shop with its Storefront access token (or the one saved before
 * for the same shop) and returns the connector to save.
 */
async function connectShopify(
  app: App,
  data: { shopDomain: string; storefrontToken: string; adminToken: string; removeAdminToken?: "on" },
): Promise<{ connector: ConnectorConfig } | { errors: Record<string, string> }> {
  if (!ENGINES[app.appType].websites.includes("shopify")) return { errors: { backend: "Shopify works with Store apps. Choose Store as your app type first." } };
  const key = encryptionKey();
  const sameShop = app.connector?.kind === "shopify" && app.connector.shopDomain === data.shopDomain;
  const saved = sameShop ? shopifyToken(app, key) : null;
  const token = data.storefrontToken || saved;
  const adminToken = data.removeAdminToken ? null : data.adminToken || (sameShop ? shopifyAdminToken(app, key) : null);
  if (!token) return { errors: { storefrontToken: "Paste your Storefront API access token." } };
  try {
    await new ShopifyConnector({ shopDomain: data.shopDomain, storefrontToken: token }).check();
  } catch (e) {
    // 19 A token without the products permission is named as such.
    return {
      errors: {
        storefrontToken:
          e instanceof ShopifyPermissionError
            ? e.message
            : "Shopify didn't accept this shop address and token. Check both, and that the token is a Storefront API access token for this shop.",
      },
    };
  }
  if (adminToken) {
    try {
      await new ShopifyConnector({ shopDomain: data.shopDomain, storefrontToken: token, adminToken }).checkAdmin();
    } catch (e) {
      // 19 A token without read_orders or read_customers is named as such.
      return {
        errors: {
          adminToken:
            e instanceof ShopifyPermissionError
              ? e.message
              : "Shopify didn't accept this Admin API token. Check that it's an Admin API access token for this shop, with the read_orders and read_customers permissions.",
        },
      };
    }
  }
  return { connector: shopifyConnectorConfig(app.id, data.shopDomain, token, key, adminToken) };
}

/**
 * Checks the keys of a platform (fields p_<name>; an empty secret keeps the
 * saved one) by asking the platform, and returns the connector to save.
 */
async function connectPlatform(
  app: App,
  platformId: string,
  formData: FormData,
): Promise<{ connector: ConnectorConfig } | { errors: Record<string, string>; values: Record<string, string> }> {
  const definition = platformDefinition(platformId);
  const secrets = definition?.fields.filter((f) => f.secret).map((f) => `p_${f.name}`) ?? [];
  const values = formValues(formData, secrets);
  if (!definition || definition.appType !== app.appType) {
    return { errors: { platform: "This platform doesn't work with this app type. Choose another one, or change the app type." }, values };
  }
  const key = encryptionKey();
  const saved = app.connector?.kind === "platform" && app.connector.platform === definition.id ? (platformValues(app, key) ?? {}) : {};
  const typed: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const field of definition.fields) {
    const raw = formData.get(`p_${field.name}`);
    let value = typeof raw === "string" ? raw.trim() : "";
    if (value.length > 2000) errors[`p_${field.name}`] = "This is too long.";
    if (!value && field.secret) value = saved[field.name] ?? "";
    if (!value && !field.optional) errors[`p_${field.name}`] = `Enter your ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}.`;
    typed[field.name] = value;
  }
  if (Object.keys(errors).length > 0) return { errors, values };
  const normalized = definition.normalize(typed, { siteUrl: app.siteUrl });
  if ("errors" in normalized) {
    return { errors: Object.fromEntries(Object.entries(normalized.errors).map(([name, message]) => [`p_${name}`, message])), values };
  }
  // Values the platform keeps besides its fields (OAuth tokens) stay while the account is the same.
  const sameAccount = definition.fields.filter((f) => !f.secret).every((f) => (saved[f.name] ?? "") === normalized.values[f.name]);
  const kept = sameAccount ? Object.fromEntries(Object.entries(saved).filter(([name]) => !definition.fields.some((f) => f.name === name))) : {};
  const all = { ...kept, ...normalized.values };
  let renewed: Record<string, string> = {};
  try {
    await definition
      .create(all, {
        appId: app.id,
        store: await getStore(),
        fetcher: fetch,
        saveSecrets: async (secrets) => {
          renewed = { ...renewed, ...secrets };
        },
      })
      .check();
  } catch (e) {
    // 22 A reason the client can fix is said as the platform's connector words it;
    // 23 a platform can also say what's wrong itself (a feed that can't be read, for example).
    const message =
      e instanceof PlatformCheckError
        ? e.message
        : (definition.explain?.(e) ?? `${definition.name} didn't accept these details. Check each one, and that the access has the permissions the hints list.`);
    return { errors: { platform: message }, values };
  }
  return { connector: platformConnectorConfig(app.id, definition, { ...all, ...renewed }, key) };
}

/**
 * 25 "Connect with Salla" / "Connect with Zid" on the Website step: the same
 * checks as saving the step (the platform is offered, customers who signed up
 * by email agreed to), then the owner goes to the platform's approval page
 * with the app's ID signed as `state`; src/app/oauth/<platform> saves the
 * connection when they come back.
 */
export async function connectPlatformAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("apps");
  const platformId = String(formData.get("platform") ?? "");
  const definition = platformDefinition(platformId);
  const values = { platform: platformId, confirmEmailOff: formData.get("confirmEmailOff") === "on" ? "on" : "" };
  if (!definition?.oauth || definition.appType !== context.app.appType) {
    return { errors: { platform: "This platform doesn't work with this app type. Choose another one, or change the app type." }, values };
  }
  const store = await getStore();
  const kept = context.app.websiteDoneAt && definition.id === websiteOf(context.app);
  if (!kept && !websiteOn(await getSwitches(store), definition.id, context.license?.plan ?? null)) {
    return { errors: { platform: "This choice isn't available. Choose another one, or message us on WhatsApp." }, values };
  }
  if (values.confirmEmailOff !== "on") {
    const atRisk = await emailOnlyUsersAtRisk(store, context.app);
    if (atRisk > 0) return { errors: { confirmEmailOff: emailOffWarning(atRisk) + " Tick the box to switch anyway." }, values };
  }
  const credentials = await partnerAppCredentials(store, definition.oauth.settingKey, encryptionKey());
  if (!credentials) return { errors: { platform: `Connecting a ${definition.name} store isn't available yet. Choose another platform, or message us on WhatsApp.` }, values };
  const state = signOAuthState({ platform: definition.id, appId: context.app.id }, sessionSecret(), new Date());
  await recordStaffChange(context, `Started connecting a ${definition.name} store`);
  redirect(definition.oauth.authorizeUrl(credentials.clientId, oauthRedirectUri(appUrl(), definition.id), state));
}

/** 25 Disconnects a store connected with OAuth (Salla, Zid): its tokens are deleted and the Website step is open again. */
export async function disconnectPlatformAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("apps");
  const connector = context.app.connector;
  const definition = connector?.kind === "platform" ? platformDefinition(connector.platform) : null;
  if (!definition?.oauth || String(formData.get("platform") ?? "") !== definition.id) return { message: "Nothing to disconnect." };
  const store = await getStore();
  const now = new Date();
  await store.updateApp(context.app.id, { connector: null, websiteDoneAt: null }, now);
  await recordStaffChange(context, `Disconnected the ${definition.name} store`);
  revalidatePath("/dashboard", "layout");
  return {
    ok: true,
    message: `Your ${definition.name} store is disconnected, so your app shows no products. Connect a store again, or choose another option below. To remove Yallapp's access in ${definition.name} too, remove the Yallapp app from your ${definition.name} dashboard.`,
    values: { platform: definition.id },
  };
}

/** Tells the team a client wants their WordPress site set up for them. */
async function notifySetupRequest(context: ClientContext, siteUrl: string | null, note: string): Promise<void> {
  const values = {
    client_name: context.user.name,
    website: siteUrl ?? "None yet",
    whatsapp: context.client.whatsapp,
    email: context.user.email,
    app_type: context.app ? appTypeName(context.app) : ENGINES.lms.name,
    note_line: note ? `Note: ${note}\n` : "",
  };
  await Promise.all(superAdminEmails().map((to) => sendTemplate("setup_request", to, values)));
}

export interface ApiCheckState {
  result: ApiCheckResult | null;
  error?: string;
}

/** 19 Kept for App sign-in, which shows how the API signs people in. */
async function keepApiSignIn(app: App, address: string, result: ApiCheckResult, now: Date): Promise<void> {
  if (!result.signIn) return;
  const apiSignIn = { checkedAt: now.toISOString(), baseUrl: address.replace(/\/+$/, ""), ...result.signIn };
  const current = (await (await getStore()).getAppById(app.id)) ?? app;
  await (await getStore()).updateApp(app.id, { hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...(current.hostedSettings ?? {}), apiSignIn } }, now);
}

/** Runs the API check against the address in the Website form, without saving it. */
export async function checkApiAction(_: ApiCheckState, formData: FormData): Promise<ApiCheckState> {
  const context = await requireApp("apps");
  const limited = await hitRateLimit(await getStore(), RATE_LIMITS.apiCheck, context.client.id);
  if (!limited.allowed) return { result: null, error: "Too many checks. Try again in a few minutes." };
  const address = String(formData.get("apiBaseUrl") ?? "").trim();
  if (!address) return { result: null, error: "Enter your API's address first." };
  // 34 When Yallapp signs people in, the API checks tokens instead of serving sign-in.
  const yallappSignIn = await apiCheckSignIn(await getStore(), context.app, { encryptionKey: encryptionKey(), platformUrl: appUrl(), now: new Date() });
  const result = await checkApi(address, context.app.appType, { yallappSignIn });
  await keepApiSignIn(context.app, address, result, new Date());
  // 19 A check of the saved address is the app's last check: it updates the notice on the overview and Builds.
  if (context.app.backend === "custom_api" && context.app.apiBaseUrl === address.replace(/\/+$/, "")) {
    await recordApiCheck(await getStore(), context.app, result, new Date(), appUrl());
    revalidatePath("/dashboard", "layout");
  }
  return { result };
}

export async function saveBrandingAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const values = formValues(formData);
  const parsed = brandingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    // 124 What the owner entered is kept even while the step isn't finished (an icon still to upload, say): every field that is valid on its own is saved.
    const kept = await keepValidBranding(context, formData);
    return { errors: fieldErrors(parsed.error), values, ...(kept ? { message: "Saved what you entered. To finish this step, fill in what is marked below." } : {}) };
  }
  const store = await getStore();
  // Uploaded files must belong to this client.
  for (const [field, id, kind] of [
    ["iconAssetId", parsed.data.iconAssetId, "icon"],
    ["logoAssetId", parsed.data.logoAssetId, "logo"],
  ] as const) {
    if (!id) continue;
    const asset = await store.getAsset(id);
    if (!asset || asset.clientId !== context.client.id || asset.kind !== kind) {
      return { errors: { [field]: "Upload the file again." }, values };
    }
  }
  // 33 A ready-made design for the app's kind, or "" to keep the pages as they are.
  const designId = String(formData.get("design") ?? "");
  // 124.6 Or a Studio project's template for the whole project (the premium academy).
  const project = projectTemplateOf(context.app, designId);
  const design = designId && !project ? await findDesign(store, designId) : null;
  if (designId && !project && (!design || !(await designFitsApp(store, design, context.app)))) return { errors: { design: "Choose one of the designs shown." }, values };
  const now = new Date();
  const patch: AppPatch = {
    appName: parsed.data.appName,
    shortName: parsed.data.shortName,
    primaryColor: parsed.data.primaryColor.toUpperCase(),
    splashColor: parsed.data.splashColor.toUpperCase(),
    template: parsed.data.template,
    font: parsed.data.font,
    iconAssetId: parsed.data.iconAssetId,
    logoAssetId: parsed.data.logoAssetId,
    brandingDoneAt: now,
  };
  await store.updateApp(context.app.id, patch, now);
  // 139 The app's look shows on its automatic store screenshots: made again in a few minutes.
  await scheduleAutoScreenshots(store, context.app, now);
  // A newly chosen design becomes the Pages & look draft, with this template and font; what's published stays.
  // 99.2 Or only its look, when the owner keeps their pages.
  const mode = formData.get("designMode") === "look" ? "look" : "all";
  if (design && design.id !== context.app.design) {
    // 258 Leaving a template for the whole project: its page colours, Arabic font and screens go.
    await leaveProjectTemplate(store, { ...context.app, ...patch }, now, mode);
    const saved = await saveDesignDraft(store, { ...context.app, ...patch }, design, now, { template: parsed.data.template, ...lookFont(parsed.data.font) }, { mode });
    if (!saved.ok) return { errors: { design: "This design couldn't be applied to your app. Choose another one." }, values };
    // 110.2 The empty lists the design shows get sample entries.
    if (mode === "all") await seedForDesign(store, context.app.id, saved.value.record.draft.pages, now, demoOfDesign(design.id));
    revalidatePath("/dashboard/pages");
  }
  // 124.6 The template's whole project, as a new project from it starts (or its look only), in the colour just chosen.
  // 258 Or the same one again, when the owner asks for it (its pages and screens as new).
  if (project && (project.id !== context.app.design || formData.get("reapply") === "1")) {
    // 132.40 In the project's main language when Studio has words in it, else the dashboard's.
    const lang = wordsLangOf((await store.getAppLayout(context.app.id))?.draft.languages, (await dashboardText()).lang);
    const app = { ...context.app, ...patch };
    const words = { w: appWords(lang, app.appName ?? ""), lang };
    const saved = await applyProjectTemplate(store, app, project, now, words, { mode, look: { template: parsed.data.template, ...lookFont(parsed.data.font) } });
    if (!saved.ok) return { errors: { design: "This design couldn't be applied to your app. Choose another one." }, values };
    // 258 A WordPress site gets the screens with its license status: it asks again now.
    if (context.app.backend === "wordpress") refreshSitesSoon([context.app.id]);
    revalidatePath("/dashboard/pages");
    revalidatePath("/studio", "layout");
  }
  return afterStep(context, "branding");
}

/** 124 The Branding fields that are valid on their own, saved (never the step as done, nor a design); whether any was. */
async function keepValidBranding(context: Awaited<ReturnType<typeof requireApp>>, formData: FormData): Promise<boolean> {
  const store = await getStore();
  const raw = Object.fromEntries(formData);
  const patch: AppPatch = {};
  for (const key of ["appName", "shortName", "primaryColor", "splashColor", "template", "font", "iconAssetId", "logoAssetId"] as const) {
    const field = brandingSchema.shape[key].safeParse(raw[key] ?? "");
    if (!field.success) continue;
    let value = field.data as string | null;
    if (key === "primaryColor" || key === "splashColor") value = String(value).toUpperCase();
    if (key === "iconAssetId" || key === "logoAssetId") {
      if (!value) {
        if (key === "logoAssetId") (patch as Record<string, unknown>)[key] = null;
        continue;
      }
      // Uploaded files must belong to this client.
      const asset = await store.getAsset(value);
      if (!asset || asset.clientId !== context.client.id || asset.kind !== (key === "iconAssetId" ? "icon" : "logo")) continue;
    }
    (patch as Record<string, unknown>)[key] = value;
  }
  if (!Object.keys(patch).length) return false;
  await store.updateApp(context.app.id, patch, new Date());
  revalidatePath("/dashboard/setup");
  revalidatePath("/studio", "layout");
  return true;
}

export async function saveListingAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const values = formValues(formData);
  const parsed = listingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const store = await getStore();
  const screenshots = await readScreenshotIds(formData, context.client.id);
  if (!screenshots.ok) return { errors: screenshots.errors, values };
  // 88.2 The listing in the app's other languages and the framed screenshots' captions.
  const extras = parseListingExtras((name) => String(formData.get(name) ?? ""), await listingLanguages(store, context.app));
  if (!extras.ok) return { errors: extras.errors, values };
  const now = new Date();
  const patch: AppPatch = { ...parsed.data, ...screenshots.patch, ...extras.extras, listingDoneAt: now };
  // 139 "Make them for me": switched on (made soon) or off (the uploads above are the listing's again).
  const autoShots = formData.get("autoScreenshots") === "on";
  if (autoShots || context.app.autoScreenshots) patch.autoScreenshots = switchedAutoScreenshots(context.app, autoShots, now);
  // A Firebase file is made for one package name or bundle ID.
  if (parsed.data.androidPackage !== context.app.androidPackage) patch.firebaseAndroidAssetId = null;
  if (parsed.data.iosBundleId !== context.app.iosBundleId) patch.firebaseIosAssetId = null;
  await store.updateApp(context.app.id, patch, now);
  // 136 In Yallapp's Firebase: the apps for these names are registered now (a changed name's old app removed).
  if (usesYallappFirebase(context.app)) await registerInYallappFirebase(context.app.id);
  return afterStep(context, "listing");
}

const SCREENSHOT_ASSET: Record<ScreenshotKind, { kind: AssetKind; field: string; store: string }> = {
  phone: { kind: "play_screenshot", field: "playScreenshotIds", store: "Google Play" },
  iphone: { kind: "ios_screenshot", field: "iosScreenshotIds", store: "the App Store" },
  // 88.2
  tablet: { kind: "tablet_screenshot", field: "tabletScreenshotIds", store: "Google Play" },
  ipad: { kind: "ipad_screenshot", field: "ipadScreenshotIds", store: "the App Store" },
};

/** 88.2 The upload kind of each screenshot kind. */
const SCREENSHOT_OF_ASSET: Partial<Record<AssetKind, ScreenshotKind>> = { play_screenshot: "phone", ios_screenshot: "iphone", tablet_screenshot: "tablet", ipad_screenshot: "ipad" };

/** The screenshots kept in the form, in order. Each must be this client's upload of the right kind. */
async function readScreenshotIds(
  formData: FormData,
  clientId: string,
): Promise<
  { ok: true; patch: Pick<AppPatch, "phoneScreenshotIds" | "iphoneScreenshotIds" | "tabletScreenshotIds" | "ipadScreenshotIds"> } | { ok: false; errors: Record<string, string> }
> {
  const store = await getStore();
  const errors: Record<string, string> = {};
  const lists: Record<ScreenshotKind, string[]> = { phone: [], iphone: [], tablet: [], ipad: [] };
  for (const kind of ["phone", "iphone", "tablet", "ipad"] as const) {
    const { kind: assetKind, field, store: storeName } = SCREENSHOT_ASSET[kind];
    const ids = [...new Set(formData.getAll(field).map(String).filter(Boolean))];
    const { min, max } = SCREENSHOT_LIMITS[kind];
    if (ids.length > max) errors[field] = `${storeName} takes up to ${max} screenshots.`;
    else if (ids.length > 0 && ids.length < min) errors[field] = `${storeName} needs at least ${min} screenshots.`;
    for (const id of ids) {
      const asset = await store.getAsset(id);
      if (!asset || asset.clientId !== clientId || asset.kind !== assetKind) {
        errors[field] = "A screenshot couldn't be found. Upload it again.";
        break;
      }
    }
    lists[kind] = ids;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, patch: { phoneScreenshotIds: lists.phone, iphoneScreenshotIds: lists.iphone, tabletScreenshotIds: lists.tablet, ipadScreenshotIds: lists.ipad } };
}

async function saveAsset(clientId: string, kind: AssetKind, data: Buffer, contentType: string, extension: string): Promise<string> {
  const id = newId();
  const blobKey = `assets/${clientId}/${id}.${extension}`;
  await getBlobStore().put(blobKey, data, contentType);
  const store = await getStore();
  await store.createAsset({ id, clientId, kind, blobKey, contentType, size: data.length, createdAt: new Date() });
  return id;
}

/** Firebase config files for push notifications. Optional, on every plan. */
async function readFirebaseFiles(formData: FormData, app: App, clientId: string): Promise<{ patch: AppPatch; errors: Record<string, string> }> {
  const patch: AppPatch = {};
  const errors: Record<string, string> = {};
  const android = await fileText(formData.get("firebaseAndroidFile"), FIREBASE_MAX_BYTES);
  if (android !== null) {
    const error = android === "" ? "This file is too large for google-services.json." : checkGoogleServicesJson(android, app.androidPackage ?? "");
    if (error) errors.firebaseAndroidFile = error;
    else patch.firebaseAndroidAssetId = await saveAsset(clientId, "firebase_android", Buffer.from(android), "application/json", "json");
  }
  const ios = await fileText(formData.get("firebaseIosFile"), FIREBASE_MAX_BYTES);
  if (ios !== null) {
    const error = ios === "" ? "This file is too large for GoogleService-Info.plist." : checkGoogleServiceInfoPlist(ios, app.iosBundleId ?? "");
    if (error) errors.firebaseIosFile = error;
    else patch.firebaseIosAssetId = await saveAsset(clientId, "firebase_ios", Buffer.from(ios), "application/xml", "plist");
  }
  return { patch, errors };
}

/**
 * 136 Who sets up the app's notifications, when the Publishing step offers
 * it: "yallapp" (its own files make way for Yallapp's, made next) or "own"
 * (Yallapp's files leave with it, the client's own files are read as
 * always). Not offered: the client's own files, as always; files uploaded
 * then mean their own Firebase.
 */
async function readFirebaseChoice(formData: FormData, app: App, clientId: string): Promise<{ patch: AppPatch; errors: Record<string, string>; yallapp: boolean; leftYallapp: boolean }> {
  const store = await getStore();
  const raw = formData.get("pushSetup");
  const offered = raw === "yallapp" || raw === "own" ? await yallappFirebaseOffered(store, app) : false;
  if (offered && raw === "yallapp") {
    const patch: AppPatch = usesYallappFirebase(app) ? {} : { pushSetup: "yallapp", firebaseAndroidAssetId: null, firebaseIosAssetId: null };
    // 136.45 A WordPress app counts as in Yallapp's Firebase from this choice (offered only once its site's plugin relays).
    if (app.backend === "wordpress" && !app.pushRelayAt) patch.pushRelayAt = new Date();
    return { patch, errors: {}, yallapp: true, leftYallapp: false };
  }
  const own = await readFirebaseFiles(formData, app, clientId);
  if (offered && usesYallappFirebase(app)) {
    return { patch: { firebaseAndroidAssetId: null, firebaseIosAssetId: null, ...own.patch, pushSetup: null, pushRelayAt: null }, errors: own.errors, yallapp: false, leftYallapp: true };
  }
  if (app.pushSetup === "yallapp" && (own.patch.firebaseAndroidAssetId || own.patch.firebaseIosAssetId)) own.patch.pushSetup = null;
  return { ...own, yallapp: false, leftYallapp: false };
}

/** 136 The second app's iPhone file was Yallapp's: it leaves with Yallapp's Firebase. */
async function dropYallappCourierFile(appId: string, now: Date): Promise<void> {
  const store = await getStore();
  const rows = await store.listAppFirebaseApps(appId);
  const settings = await store.getDeliverySettings(appId);
  if (settings?.courierFirebaseIosAssetId && rows.some((r) => r.platform === "ios" && r.variant !== "customer")) {
    await store.saveDeliverySettings(appId, { ...settings, courierFirebaseIosAssetId: null }, now);
  }
}

/** 136 The app registered in Yallapp's Firebase now, as far as a few seconds go; the frequent job does the rest. */
async function registerInYallappFirebase(appId: string): Promise<void> {
  const store = await getStore();
  const firebase = yallappFirebase(store);
  const app = await store.getAppById(appId);
  if (!firebase || !app || !usesYallappFirebase(app)) return;
  try {
    await syncAppFirebase(firebase.registrations(), app);
  } catch (error) {
    console.error(`[firebase] ${appId}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function fileText(value: FormDataEntryValue | null, maxBytes: number): Promise<string | null> {
  if (!value || typeof value === "string" || value.size === 0) return null;
  if (value.size > maxBytes) return "";
  return (await value.text()).trim();
}

/**
 * Reads the App Store Connect key fields. Empty fields keep what was saved
 * before; nothing is returned when none were filled in.
 */
async function readAppStoreKey(
  formData: FormData,
  app: App,
  key: Buffer,
): Promise<{ patch: AppPatch; errors: Record<string, string>; values: Record<string, string> }> {
  const issuerId = String(formData.get("ascIssuerId") ?? "").trim();
  const keyId = String(formData.get("ascKeyId") ?? "").trim().toUpperCase();
  const p8 = await fileText(formData.get("ascPrivateKeyFile"), 10_000);
  const values = { ascIssuerId: issuerId, ascKeyId: keyId };
  const errors: Record<string, string> = {};
  const patch: AppPatch = {};
  if (!issuerId && !keyId && p8 === null) return { patch, errors, values };
  // Without a new file, the saved key stays and only the IDs are checked.
  const schema = p8 === null && app.ascPrivateKeyEncrypted ? appStoreKeySchema.omit({ privateKey: true }) : appStoreKeySchema;
  const parsed = schema.safeParse({
    issuerId: issuerId || app.ascIssuerId || "",
    keyId: keyId || app.ascKeyId || "",
    privateKey: p8 ?? "",
  });
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    if (fields.issuerId) errors.ascIssuerId = fields.issuerId;
    if (fields.keyId) errors.ascKeyId = fields.keyId;
    if (fields.privateKey) errors.ascPrivateKeyFile = p8 === null ? "Upload your .p8 key file." : fields.privateKey;
  } else {
    patch.ascIssuerId = parsed.data.issuerId.toLowerCase();
    patch.ascKeyId = parsed.data.keyId;
    if (p8 !== null) patch.ascPrivateKeyEncrypted = encrypt(p8, key, keyContext.appStore(app.id));
  }
  return { patch, errors, values };
}

/**
 * The setup's Publishing step: "Publish it for me" (our team, through the
 * client's invitations), or the Google Play service account JSON and the App
 * Store Connect key, encrypted, at least one of them. 138 The same on every
 * plan: every plan includes "We publish for you". Fields left empty keep
 * what was saved before.
 */
export async function savePublishingAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const store = await getStore();
  const now = new Date();
  const app = context.app;
  const key = encryptionKey();
  const appStore = await readAppStoreKey(formData, app, key);
  // 136 Or "Yallapp sets up notifications", when it's offered.
  const firebase = await readFirebaseChoice(formData, app, context.client.id);
  // 136.20 The APNs key for iPhone notifications straight to Apple, checked with Apple (lib/integrations/apns-key.ts),
  // for an app in Yallapp mode, including one choosing it in this same save.
  const apns = await readApnsKeyForm({ ...app, ...firebase.patch }, formData, { key });
  const errors: Record<string, string> = { ...appStore.errors, ...firebase.errors, ...apns.errors };
  const patch: AppPatch = { ...appStore.patch, ...firebase.patch, ...apns.patch };
  const values = { ...appStore.values, ...apns.values };
  const pushChanged = async () => {
    if (firebase.leftYallapp) await dropYallappCourierFile(app.id, now);
    if (firebase.leftYallapp || patch.pushSetup === "yallapp") {
      await recordStaffChange(context, firebase.yallapp ? "Chose Yallapp to set up the app's notifications" : "Chose the app's own Firebase for notifications");
    }
    if (firebase.yallapp) await registerInYallappFirebase(app.id);
    // 136.45 A WordPress site reads the push mode from its license status (`push`): ask it to check now.
    if (app.backend === "wordpress" && (firebase.leftYallapp || patch.pushRelayAt)) refreshSitesSoon([app.id]);
  };

  // 19 Who publishes: "managed" (our team, through invitations) or "self" (with the store keys).
  const mode = formData.get("publishingMode");
  const chosen = mode === "managed" || mode === "self" ? mode : null;

  const playJson = (await fileText(formData.get("googlePlayFile"), 20_000)) ?? null;
  if (playJson !== null) {
    const parsed = googlePlayKeySchema.safeParse(playJson);
    if (!parsed.success) errors.googlePlayFile = parsed.error.issues[0]?.message ?? "This file can't be used.";
    else {
      patch.googlePlayKeyEncrypted = encrypt(parsed.data.json, key, keyContext.googlePlay(app.id));
      patch.googlePlayClientEmail = parsed.data.clientEmail;
      // 283.9 What Google said was about the key before this one.
      if (app.rollout?.playKeyWait) patch.rollout = { ...app.rollout, playKeyWait: null };
    }
  }

  if (Object.keys(errors).length > 0) return { errors, values: { ...values, ...(chosen ? { publishingMode: chosen } : {}) } };
  const hasPlay = Boolean(patch.googlePlayKeyEncrypted ?? app.googlePlayKeyEncrypted);
  const hasAppStore = Boolean((patch.ascPrivateKeyEncrypted ?? app.ascPrivateKeyEncrypted) && (patch.ascKeyId ?? app.ascKeyId));
  // When our team publishes the app for them (14.1), we work through their invitations: no key needed.
  if (!hasPlay && !hasAppStore && (chosen ?? app.publishingMode) !== "managed") {
    return { message: "Add your Google Play key, your App Store Connect key, or both. Or choose “Publish it for me”.", values: { ...values, publishingMode: "self" } };
  }
  await store.updateApp(app.id, { ...patch, publishingDoneAt: now }, now);
  await pushChanged();
  // 19 "Publish it for me" or "I'll publish it myself", chosen here: the same as on the Publishing page.
  if (chosen && chosen !== app.publishingMode) {
    await choosePublishingMode(store, { ...context, app: (await store.getAppById(app.id)) ?? app }, chosen, now);
  }
  return afterStep(context, "publishing");
}

export async function removeStoreKeyAction(formData: FormData): Promise<void> {
  const context = await requireApp("settings");
  const store = await getStore();
  const now = new Date();
  if (formData.get("store") === "google-play") {
    await store.updateApp(context.app.id, { googlePlayKeyEncrypted: null, googlePlayClientEmail: null }, now);
  } else if (formData.get("store") === "app-store") {
    await store.updateApp(context.app.id, { ascPrivateKeyEncrypted: null, ascIssuerId: null, ascKeyId: null }, now);
  } else if (formData.get("store") === "firebase-android") {
    await store.updateApp(context.app.id, { firebaseAndroidAssetId: null }, now);
  } else if (formData.get("store") === "firebase-ios") {
    await store.updateApp(context.app.id, { firebaseIosAssetId: null }, now);
  }
  await recordStaffChange(context, `Removed a saved key or file (${String(formData.get("store") ?? "")})`);
  revalidatePath("/dashboard", "layout");
  redirect(inSection(context.app, stepUrl("publishing")));
}

export interface UploadResult {
  ok: boolean;
  id?: string;
  url?: string;
  error?: string;
}

/**
 * Uploads an app icon (PNG, 1024 × 1024, no transparency), a logo (PNG or SVG)
 * or a store screenshot (PNG or JPEG, sizes the store accepts).
 */
/** 139 What the automatic screenshots' actions answer: an error is a key of the dashboard's words (autoShots.*) or an upload's message. */
export type AutoShotResult = { ok: true; id?: string; url?: string } | { ok: false; error: string; known?: boolean };

/** 139 Make again: the whole set made now from the app (the owner's own uploads stay). */
export async function makeScreenshotsAgainAction(): Promise<AutoShotResult> {
  const context = await requireApp("settings");
  const store = await getStore();
  const result = await makeAgain(store, context.app, new Date());
  if (!result.ok) return { ok: false, error: result.reason === "running" ? "errorRunning" : result.reason === "not_ready" ? "errorNotReady" : result.reason === "inactive" ? "errorInactive" : "errorOff" };
  await startScreenshots();
  revalidatePath(inSection(context.app, "/dashboard/setup"));
  return { ok: true };
}

/** 139 The owner's own screenshot in one place of the automatic set: checked like an upload, never made again over. */
export async function replaceAutoShotAction(formData: FormData): Promise<AutoShotResult> {
  const context = await requireApp("settings");
  const key = String(formData.get("key") ?? "");
  const place = parseShotKey(key);
  const file = formData.get("file");
  if (!place || !file || typeof file === "string" || file.size === 0) return { ok: false, error: "errorChoose" };
  if (file.size > SCREENSHOT_MAX_BYTES) return { ok: false, error: `The file is too large. The limit is ${SCREENSHOT_MAX_BYTES / 1024 / 1024} MB.`, known: true };
  const data = Buffer.from(await file.arrayBuffer());
  const checked = checkScreenshot(data, place.device);
  if (!checked.ok) return { ok: false, error: checked.error, known: true };
  const id = await saveAsset(context.client.id, shotAssetKind(place.device), data, checked.contentType, checked.contentType === "image/png" ? "png" : "jpg");
  const store = await getStore();
  const now = new Date();
  // Read again: a run may have changed the set since the page was opened.
  const app = (await store.getAppById(context.app.id)) ?? context.app;
  const next = withUpload(app.autoScreenshots ?? freshAutoScreenshots(true), key, id, now);
  if (!next) return { ok: false, error: "errorChoose" };
  await store.updateApp(app.id, { autoScreenshots: next }, now);
  revalidatePath(inSection(context.app, "/dashboard/setup"));
  return { ok: true, id, url: `/api/v1/assets/${id}` };
}

/** 139 One screenshot of the automatic set left out (the set made again on its own leaves it out too). */
export async function removeAutoShotAction(key: string): Promise<AutoShotResult> {
  const context = await requireApp("settings");
  const store = await getStore();
  const app = (await store.getAppById(context.app.id)) ?? context.app;
  const next = app.autoScreenshots ? withRemoved(app.autoScreenshots, key) : null;
  if (!next) return { ok: false, error: "errorChoose" };
  await store.updateApp(app.id, { autoScreenshots: next }, new Date());
  revalidatePath(inSection(context.app, "/dashboard/setup"));
  return { ok: true };
}

export async function uploadAssetAction(formData: FormData): Promise<UploadResult> {
  const context = await requireActiveClient("settings");
  const kind = formData.get("kind") as AssetKind | null;
  const file = formData.get("file");
  const shot = kind ? SCREENSHOT_OF_ASSET[kind] : undefined;
  if (!kind || !(kind === "icon" || kind === "logo" || shot) || !file || typeof file === "string" || file.size === 0) {
    return { ok: false, error: "Choose a file to upload." };
  }
  if (shot) {
    if (file.size > SCREENSHOT_MAX_BYTES) return { ok: false, error: `The file is too large. The limit is ${SCREENSHOT_MAX_BYTES / 1024 / 1024} MB.` };
    const data = Buffer.from(await file.arrayBuffer());
    const checked = checkScreenshot(data, shot);
    if (!checked.ok) return { ok: false, error: checked.error };
    const id = await saveAsset(context.client.id, kind, data, checked.contentType, checked.contentType === "image/png" ? "png" : "jpg");
    return { ok: true, id, url: `/api/v1/assets/${id}` };
  }
  const max = kind === "icon" ? ICON_MAX_BYTES : LOGO_MAX_BYTES;
  if (file.size > max) return { ok: false, error: `The file is too large. The limit is ${max / 1024 / 1024} MB.` };
  const data = Buffer.from(await file.arrayBuffer());
  const png = readPngInfo(data);
  let contentType: string;
  if (kind === "icon") {
    if (!png) return { ok: false, error: "The icon must be a PNG file." };
    if (png.width !== 1024 || png.height !== 1024) return { ok: false, error: `The icon must be 1024 × 1024 pixels. This one is ${png.width} × ${png.height}.` };
    if (png.hasTransparency) return { ok: false, error: "The icon can't have transparency. Export it with a solid background." };
    contentType = "image/png";
  } else if (png) {
    contentType = "image/png";
  } else if (isSvg(data)) {
    contentType = "image/svg+xml";
  } else {
    return { ok: false, error: "The logo must be a PNG or SVG file." };
  }
  const id = await saveAsset(context.client.id, kind, data, contentType, contentType === "image/png" ? "png" : "svg");
  return { ok: true, id, url: `/api/v1/assets/${id}` };
}

/** Queues a build of the current app, or says in plain words why it can't. */
async function startBuild(
  context: ClientContext & { app: App },
  versionName: string,
  /** 104.6 "courier": the delivery company's courier app. */
  variant: BuildVariant = "app",
  /** 142 Only this platform's app (Android only / iPhone only); missing: both. */
  only?: BuildPlatform,
): Promise<{ ok: true; number: number; versionName: string } | { ok: false; message: string; versionTooLow: boolean }> {
  const store = await getStore();
  const result = await queueBuild(store, { client: context.client, app: context.app, license: context.license, versionName, variant, ...(only ? { only } : {}) }, new Date(), assetUrl, preflightDeps(store));
  if (!result.ok && result.reason === "preflight") {
    // 87.1 The first thing to fix; the Builds page lists them all.
    const first = result.checks.find((c) => c.level === "error")!;
    return { ok: false, message: renderCheck(first), versionTooLow: false };
  }
  if (!result.ok) {
    const messages = {
      setup_incomplete: "Finish every step of the app setup first.",
      license_inactive:
        context.state === "pending"
          ? "This app isn't activated yet. Pay its plan on the License & plugin page, or message us on WhatsApp."
          : context.state === "suspended"
            ? "This account is suspended, so new builds can't start. Message us on WhatsApp."
            : "This app's plan has ended. Renew it on the License & plugin page, then start a new build.",
      build_running: "A build is already in progress. You can start a new one when it finishes.",
      version_too_low: "Use the same or a higher app version than your last build.",
      invalid_config: "Some app details aren't valid. Check the app setup and try again.",
      courier_app_off: "The second app for your couriers or drivers isn't in this app's plan.",
      vendor_app_off: "The vendor app is off: choose \"Their own app\" for the vendors in Marketplace settings, on a plan with food delivery.",
      staff_app_off: "The staff app is off: choose \"In the staff app\" for your staff in Settings, on a plan with schools or academies.",
      ios_unavailable: "The iPhone app needs your App Store Connect key in App setup › Publishing, on a plan with the iOS app.",
    } as const;
    // 110.2 Sample entries left: nothing goes to the stores.
    if (result.reason === "samples") return { ok: false, message: samplesBlockedMessage(result.samples), versionTooLow: false };
    return { ok: false, message: messages[result.reason], versionTooLow: result.reason === "version_too_low" };
  }
  // 87.4 The automatic build that was waiting is this one now.
  if (variant === "app" && context.app.autoBuildDueAt) await store.updateApp(context.app.id, { autoBuildDueAt: null }, new Date());
  await startPipeline();
  await recordStaffChange(context, `Started ${variant === "courier" ? "courier app " : variant === "vendor" ? "vendor app " : variant === "staff" ? "staff app " : ""}build #${result.build.number} (${result.build.versionName})${only === "android" ? ", Android only" : only === "ios" ? ", iPhone only" : ""}`);
  revalidatePath("/dashboard", "layout");
  return { ok: true, number: result.build.number, versionName: result.build.versionName };
}

/** The build's app: the customers' (default), 104.6 the couriers' or drivers', 115.16 the vendors', or 116 the staff's. */
function buildVariantOf(formData: FormData): BuildVariant {
  const v = formData.get("variant");
  return v === "courier" || v === "vendor" || v === "staff" ? v : "app";
}

/** 142 The one platform the owner started the build for (the button pressed), or both. */
function buildOnlyOf(formData: FormData): BuildPlatform | undefined {
  const only = formData.get("only");
  return only === "android" || only === "ios" ? only : undefined;
}

export async function startBuildAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const values = formValues(formData);
  const parsed = startBuildSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const result = await startBuild(context, parsed.data.versionName, buildVariantOf(formData), buildOnlyOf(formData));
  if (!result.ok) return { message: result.message, errors: result.versionTooLow ? { versionName: result.message } : undefined, values };
  return { ok: true, message: `Build #${result.number} is queued.`, values: { versionName: bumpPatch(result.versionName) } };
}

/**
 * "Try again" on a build that didn't finish: the same app version again
 * (nothing of it was published), then back to the page, which says so.
 */
export async function retryBuildAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const parsed = startBuildSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: "This build can't be started again. Use Start new build." };
  // 142 The same app or apps as the build that didn't finish.
  const result = await startBuild(context, parsed.data.versionName, buildVariantOf(formData), buildOnlyOf(formData));
  if (!result.ok) return { message: result.message };
  redirect(`/dashboard/builds?queued=${result.number}`);
}

/**
 * 87.3 "Rebuild as it was": a ready build of this app again, from the same
 * app code and the config and listing it had, with a new version (the
 * stores need a higher one), then back to the page, which says so.
 */
export async function rebuildBuildAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const store = await getStore();
  const from = await store.getBuild(String(formData.get("buildId") ?? ""));
  if (!from || from.appId !== context.app.id || from.status !== "ready" || !from.sourceCommit) return { message: "This build can't be rebuilt as it was." };
  const variant = from.variant ?? "app";
  const latest = (await store.listBuildsByApp(context.app.id, 1, variant))[0] ?? null;
  const result = await queueBuild(
    store,
    { client: context.client, app: context.app, license: context.license, versionName: suggestedVersion(latest), from, variant },
    new Date(),
    assetUrl,
    preflightDeps(store),
  );
  if (!result.ok) return { message: result.reason === "preflight" ? renderCheck(result.checks.find((c) => c.level === "error")!) : result.reason === "samples" ? samplesBlockedMessage(result.samples) : result.reason === "build_running" ? "A build is already in progress. You can start a new one when it finishes." : "This build can't be rebuilt as it was." };
  await startPipeline();
  await recordStaffChange(context, `Rebuilt build #${from.number} as it was (build #${result.build.number})`);
  redirect(`/dashboard/builds?queued=${result.build.number}`);
}

/**
 * 89.1 The versions people may still use: older than the minimum stops at
 * "Update the app"; older than the recommended one is asked to update.
 * Empty clears either. Apps ask Yallapp on every start.
 */
export async function saveVersionsAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const values = { minVersion: String(formData.get("minVersion") ?? "").trim(), recommendedVersion: String(formData.get("recommendedVersion") ?? "").trim() };
  const errors = versionSettingsProblems(values);
  if (Object.keys(errors).length) return { errors, values };
  const patch = { minVersion: values.minVersion || null, recommendedVersion: values.recommendedVersion || null };
  if (patch.minVersion === (context.app.minVersion ?? null) && patch.recommendedVersion === (context.app.recommendedVersion ?? null)) return { ok: true, message: "Nothing changed.", values };
  await (await getStore()).updateApp(context.app.id, patch, new Date());
  await recordStaffChange(context, `Set the minimum version to ${patch.minVersion ?? "none"} and the recommended version to ${patch.recommendedVersion ?? "none"}`);
  revalidatePath("/dashboard/builds");
  return { ok: true, message: "Saved. Apps check these when they open.", values };
}

/**
 * 89.2 How updates are released: the first share of Google Play's
 * production users, and Apple's phased release; 138 every plan, everyone at
 * once on Google Play unless the owner picks a share or internal testing.
 * Taken by the next build.
 */
export async function saveStagedReleaseAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const values = { androidPercent: String(formData.get("androidPercent") ?? ""), iosPhased: formData.get("iosPhased") === "on" ? "on" : "" };
  const internal = values.androidPercent === "internal";
  const androidPercent = values.androidPercent === "" || internal ? null : Number(values.androidPercent);
  if (androidPercent !== null && !(FIRST_SHARES as readonly number[]).includes(androidPercent)) return { errors: { androidPercent: "Choose a share from the list." }, values };
  const store = await getStore();
  const iosPhased = values.iosPhased === "on";
  const stagedRelease = androidPercent === null && !iosPhased && !internal ? null : { androidPercent, iosPhased, ...(internal ? { androidInternal: true } : {}) };
  await store.updateApp(context.app.id, { stagedRelease }, new Date());
  const android = internal ? "internal testing" : `${androidPercent ?? "all"}%`;
  await recordStaffChange(context, stagedRelease ? `Set how updates are released: Google Play ${android}, App Store ${iosPhased ? "phased" : "at once"}` : "Set updates to go to everyone at once");
  revalidatePath("/dashboard/builds");
  return { ok: true, message: "Saved. Your next build is released this way.", values };
}

/** 89.2 Stops, continues, resumes or completes the release in progress on Google Play or the App Store. */
export async function changeRolloutAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const which = formData.get("store") === "ios" ? "ios" : "android";
  const action = String(formData.get("action") ?? "");
  if (!["continue", "stop", "resume", "complete"].includes(action)) return { message: "Choose what to do with the release." };
  try {
    const next = await changeRollout({ store: await getStore(), key: encryptionKey(), now: new Date() }, context.app, which, action as RolloutAction);
    await recordStaffChange(context, `${which === "android" ? "Google Play" : "App Store"} release: ${action}`);
    revalidatePath("/dashboard/builds");
    const android = next.android;
    if (which === "android" && android) {
      return { ok: true, message: android.status === "halted" ? "Stopped. Nobody new gets this version until you resume." : android.status === "completed" ? "Released to everyone on Google Play." : `Now on ${Math.round(android.fraction * 100)}% of Google Play users.` };
    }
    return { ok: true, message: action === "stop" ? "Paused. Apple stops sending this version until you resume." : action === "complete" ? "Released to everyone on the App Store." : "The phased release goes on." };
  } catch (error) {
    if (error instanceof RolloutError) return { message: error.message };
    throw error;
  }
}

/**
 * 89.3 "Go back to this build": the app's look, names and store listing as
 * they were for it, the pages published then as the draft, and the build
 * made again from the same app code with a new version.
 */
export async function goBackToBuildAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireApp("settings");
  const store = await getStore();
  const from = await store.getBuild(String(formData.get("buildId") ?? ""));
  if (!from || from.appId !== context.app.id || from.status !== "ready" || !from.sourceCommit) return { message: "This build can't be gone back to." };
  const now = new Date();
  const restored = await restoreFromBuild(store, context.app, from, now);
  const app = (await store.getAppById(context.app.id)) ?? context.app;
  const latest = (await store.listBuildsByApp(app.id, 1))[0] ?? null;
  const result = await queueBuild(store, { client: context.client, app, license: context.license, versionName: suggestedVersion(latest), from }, now, assetUrl, preflightDeps(store));
  await recordStaffChange(context, `Went back to build #${from.number}${restored.pagesFrom ? ` (pages from publish ${restored.pagesFrom})` : ""}`);
  revalidatePath("/dashboard", "layout");
  if (!result.ok) {
    return {
      ok: true,
      message: result.reason === "samples" ? samplesBlockedMessage(result.samples) : result.reason === "build_running" ? "Settings are back as they were. A build is already in progress: start the new one when it finishes." : "Settings are back as they were. Start a new build when you're ready.",
    };
  }
  await startPipeline();
  redirect(`/dashboard/builds?queued=${result.build.number}&back=${from.number}${restored.pagesFrom ? "&pages=1" : ""}`);
}

/** Releases the license from its website so it can be activated on another one. */
export async function releaseSiteAction(): Promise<void> {
  const context = await requireActiveClient("billing");
  if (context.license) {
    const store = await getStore();
    await store.deleteActivation(context.license.id);
    await recordStaffChange(context, "Released the license from its website");
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/license?released=1");
}
