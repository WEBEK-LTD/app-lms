import type { NewRequest } from "../owner/requests-push";
import { courierWho } from "../delivery/service";
import { currencyCodeOf, currencyDigits, currencyOptions } from "../money/currencies";
import { cleanPrices } from "../money/clean";
import { addDisplayPrices, customerCurrencyAllowed, customerCurrencyConfigJson, customerCurrencyRule, DISPLAY_CONNECTORS, requestedCurrency, type DisplayCurrency } from "../money/display";
import { currentRates } from "../money/rates";
import { catalogSettings } from "../catalog/settings";
import { appZone } from "../analytics/zone";
import { courseSetup } from "../courses/setup";
import { encryptionKey } from "../env";
import { MEDIA_CHUNK_BYTES } from "../media/signing";
import { handleTeachersRoute } from "../teachers/hosted";
import { handleSchoolRoute } from "../school/hosted";
import { loadUniSettings, universityOn } from "../university/settings";
import { schoolPartsConfig, schoolRolesOf } from "../school/bus-hosted";
import { schoolConfig, schoolMemberOf } from "../school/service";
import { feesByCardReady, schoolOn, schoolSettingsOf } from "../school/settings";
import { notifyGraded, notifyNewLesson } from "./auto-notifications";
import { teacherOf, teachersOn } from "../teachers/service";
import { reviewCourierFor } from "../delivery/review";
import { reviewRestaurantFor } from "../food/review";
import { isDriver } from "./connectors/rides";
import { appSwitches } from "../app/switches";
import { watchOrdersAfterCheckout } from "./order-watch";
import { randomInt } from "node:crypto";
import { hostedScreenProtection } from "../app/screen-protection";
import { hidesVideoBranding } from "../app/video-branding";
import { toVertical } from "../app/kinds";
import { hmacSha256, newId, randomToken, safeEqual, sha256Hex } from "../crypto/tokens";
import { appAreas } from "../app/areas";
import { yallappLinkBase } from "../links/table";
import { staffAppPlaceOf } from "../school/staff-app";
import type { DataStore } from "../data/store";
import {
  DEFAULT_HOSTED_SETTINGS,
  HOSTED_APP_ROLES,
  type App,
  type ChatMember,
  type DeliverySettings,
  type HostedAppRole,
  type HostedDevice,
  type HostedNotification,
  type HostedSettings,
  type HostedUser,
  type PushProvider,
} from "../data/types";
import { hubCourierAt } from "../courier-hub/access";
import { hitRateLimit, type RateLimitRule } from "../rate-limit";
import type { Connector } from "./connectors/types";
import { decodeJwt, encodeJwt } from "./jwt";
import { handlePages } from "./pages";
import { handleFormAnswers, type FormLine } from "./pages/forms";
import { handleTradeIn } from "./trade-in";
import { draftLayout, lookAndLanguages, publishedLayout } from "../pages/layout";
import { withServedScreens } from "../pages/served-words";
import { withLanguageButton } from "../pages/language-switch";
import { screenTextForms } from "../demo/screen-text-forms";
import type { OtpSender } from "./otp-sender";
import { parseReviewPhone, parseSignInPhone, type Phone } from "./phone";
import { hasFeature, type PlanInfo } from "../plans";
import { DEMO_LIMITS, DEMO_SIGN_IN, DEMO_USER_NAME } from "../demo/constants";
import { recordDemoVisit } from "../live-activity/demo";
import { hostedSignInMethods, normalizeEmail, normalizeUsername, PASSWORD_MIN_LENGTH, passwordProblem, passwordSignIn } from "./sign-in-methods";
import { hashPassword, verifyPassword } from "../auth/password";
import { appCountryCode, appPhoneCode } from "./country-code";
import { personClaims, yallappSignsIn, type AppSignIn } from "./app-auth";
import { localizedError, requestLanguage } from "../i18n/builtin";
import { chatConfig, chatSessionKind } from "../chat/access";
import { handleChatRoute, type HostedChatDeps } from "../chat/hosted";
import { forgetChatMember, memberForChatToken, memberForHostedUser } from "../chat/service";
import { errorOfBody, noteAppError } from "../watch/app-errors";
import { handleBillingRoute, readyIn } from "../store-billing/hosted";
import { storeBillingOn, storeBillingSource } from "../store-billing/access";
import { storeBillingConfig } from "../store-billing/config";
import type { PurchaseDeps } from "../store-billing/purchases";
import { accountForBillingToken } from "../store-billing/sessions";
import { usesPlugin } from "../app/label";
import { reviewModeSide, reviewSignInConfig } from "../publishing/review-mode";
import { reviewUser } from "./test-token";
import { screensConfig } from "../studio/screens";
import { trialEnded } from "../license/trial-ended";

/**
 * The hosted API: the app contract's configuration, sign-in, account,
 * devices, push token and notifications endpoints (docs/api/openapi.yaml),
 * for apps whose backend is "hosted". Same behaviour as the plugin's.
 *
 * 34 Also for an app on its own API when Yallapp signs people in: then only
 * sign-in, the account and its devices (the client's API serves the rest),
 * with ES256 access tokens the client's API checks (lib/hosted/app-auth.ts).
 */

export const ACCESS_TTL_SECONDS = 900;
export const REFRESH_TTL_DAYS = 30;
export const CODE_LENGTH = 6;
export const CODE_TTL_SECONDS = 300;
export const RESEND_SECONDS = 60;
export const SIGNUP_TTL_SECONDS = 900;
export const MAX_CODE_ATTEMPTS = 5;
export const NOTIFICATION_DAYS = 90;

export const HOSTED_LIMITS = {
  resend: { name: "hosted-otp:resend", limit: 1, windowSeconds: RESEND_SECONDS },
  phone: { name: "hosted-otp:phone", limit: 5, windowSeconds: 3600 },
  ip: { name: "hosted-otp:ip", limit: 30, windowSeconds: 3600 },
  verifyIp: { name: "hosted-verify:ip", limit: 60, windowSeconds: 900 },
  // 18 Email codes: the same limits per address as per number.
  emailResend: { name: "hosted-email:resend", limit: 1, windowSeconds: RESEND_SECONDS },
  email: { name: "hosted-email:address", limit: 5, windowSeconds: 3600 },
  // 69 The store review number and address skip the limits above (reviewers sign in again and
  // again), but their fixed code is 6 digits: 30 tries an hour per app keep it from being guessed.
  review: { name: "hosted-otp:review", limit: 30, windowSeconds: 3600 },
  // 118 Passwords: 10 tries per account and 50 per IP in 15 minutes, then a wait.
  passwordAccount: { name: "hosted-password:account", limit: 10, windowSeconds: 900 },
  passwordIp: { name: "hosted-password:ip", limit: 50, windowSeconds: 900 },
} satisfies Record<string, RateLimitRule>;

export interface HostedResult {
  status: number;
  body?: unknown;
  /** Extra response headers, e.g. ETag and Vary on /pages. */
  headers?: Record<string, string>;
}

export interface HostedContext {
  store: DataStore;
  app: App;
  /** Whether this app's own license is active (each app has its own plan); requests fail with license_inactive otherwise. */
  active: boolean;
  /** 13.5 The owner's account is suspended: requests fail with account_suspended. */
  suspended?: boolean;
  /**
   * 13.1 The app's plan (features and limits, switches applied). Left out
   * (older callers and tests): nothing is limited.
   */
  plan?: PlanInfo | null;
  /** 13.2 Called with the app's number of users after a sign-up, or a sign-up refused at the limit (owner notices). */
  onUsersCounted?: (count: number) => Promise<void>;
  /** 315 What a customer sent without an order (a device to trade in): a push to the business. */
  onRequest?: (request: NewRequest) => Promise<void>;
  now: Date;
  ip: string;
  /** 85.1 The country the request came from (lib/geo.ts), kept on the phone for campaigns' audiences. */
  country?: string | null;
  /** 160.8 The owner's account's country (ISO alpha-2): the app's default country code after the shop's. */
  ownerCountry?: string | null;
  /** Signs access tokens and hashes codes. */
  secret: string;
  sender: OtpSender | null;
  /**
   * 18 Emails a sign-in code (the "Sign-in code" email template, through the
   * platform's SMTP). Missing: email codes fail with provider_error.
   */
  sendEmailCode?: (input: { to: string; code: string; appName: string; minutes: number; purpose?: "sign_in" | "reset" }) => Promise<void>;
  /** 199 The welcome email after someone signs up with an email address (never on signing in). Failing it never fails the sign-up. */
  sendWelcome?: (input: { to: string; name: string }) => Promise<void>;
  /** Whether push can be sent (a Firebase service account is saved). */
  push: boolean;
  /** 136.21 iPhones register APNs tokens (`provider: apns`, `features.apns`): Yallapp mode with the client's APNs key saved. */
  apns?: boolean;
  /** Public URL of an uploaded asset. */
  assetUrl: (assetId: string) => string;
  /** Used when the app has no website of its own. */
  platformUrl: string;
  /** Serves the content endpoints (Shopify for Store apps); null until one is connected. */
  connector?: Connector | null;
  /**
   * 17 The request comes from the app preview in the dashboard, with a valid
   * preview token for this app (`X-Yallapp-Preview`). The API then answers
   * while the app isn't active yet (never while the account is suspended),
   * signs in only the store review number, and with `draft` serves the Pages
   * & look draft instead of the published pages.
   */
  preview?: { draft: boolean } | null;
  /**
   * 34 Signs and checks the access tokens of an app on its own API that
   * Yallapp signs people in to. Without it such an app answers not_found.
   */
  yallappSignIn?: AppSignIn | null;
  /**
   * 49 A person deleted their account in an app Yallapp signs people in to:
   * tells the client's API (`account.deleted`, lib/hosted/api-webhooks.ts).
   * Called after the account is gone; a failure never undoes the deletion.
   */
  onAccountDeleted?: (sub: string) => Promise<void>;
  /** 99.4 A form's answers to email to the business (POST /forms/...). Missing: they go nowhere. */
  onFormAnswers?: (input: { title: string; lines: FormLine[]; user: HostedUser | null; replyTo: string | null }) => Promise<void>;
  /**
   * 77 The chat's media server and pushes. Missing: the app has no chat
   * (`chat_not_available`), whatever its plan.
   */
  chat?: HostedChatDeps | null;
  /** 100.3 Store billing: the encryption key (the store keys), and how the stores and the WordPress site are reached. Missing: feature_disabled. */
  billing?: Pick<PurchaseDeps, "key" | "fetcher" | "appleRoots" | "site"> | null;
}

export interface HostedRequest {
  method: string;
  /** Path segments after the app ID, e.g. ["auth", "otp", "request"]. */
  path: string[];
  query: URLSearchParams;
  body: unknown;
  /** The bearer token, if any. */
  token: string | null;
  /** The request headers (Accept-Language, If-None-Match). */
  headers?: Headers;
}

interface Session {
  user: HostedUser;
  device: HostedDevice;
}

const error = (status: number, code: string, message: string, extra: Record<string, unknown> = {}): HostedResult => ({
  status,
  body: { code, message, ...extra },
});
const ok = (body: unknown, status = 200): HostedResult => ({ status, body });
const noContent: HostedResult = { status: 204 };

const unauthorized = () => error(401, "invalid_token", "Your session has ended. Please sign in again.");
const notFound = () => error(404, "not_found", "This isn't available in this app.");
const badRequest = (message: string) => error(400, "invalid_request", message);

export function hostedSettings(app: App): HostedSettings {
  return { ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}) };
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** How app users reach the app's owner (`OwnerContact`): the app's support WhatsApp and email. */
export function ownerContact(app: App): { name: string; whatsapp: string | null; email: string | null } {
  return { name: app.appName?.trim() || "This app", whatsapp: hostedSettings(app).supportWhatsapp, email: app.supportEmail };
}

/** The app is paused (its plan isn't active, or the owner's account is suspended): the owner can bring it back. 320 `trial` when what ended is a free trial, never paid for. */
async function pausedError({ store, app, suspended, now, platformUrl }: HostedContext): Promise<HostedResult> {
  const contact = ownerContact(app);
  const owner = app.appName?.trim() || "the app's owner";
  const trial = suspended ? null : await trialEnded(store, app, await store.getLicenseForApp(app.clientId, app.id), now, platformUrl);
  return error(503, suspended ? "account_suspended" : "license_inactive", `${contact.name} is paused right now. Please contact ${owner} to bring it back.`, { contact, ...(trial ? { trial } : {}) });
}

/** 13.2 A new user past the plan's limit. */
function userLimitError(app: App): HostedResult {
  const contact = ownerContact(app);
  return error(403, "app_user_limit", `${contact.name} isn't taking new members right now. Please contact ${app.appName?.trim() || "the app's owner"}.`, { contact });
}

/** Whether a new user would go past the plan's app users (store reviewers always get in). */
async function userLimitReached(ctx: HostedContext, phone: string | null, email: string | null = null): Promise<boolean> {
  const limit = ctx.plan?.limits.appUsers ?? null;
  if (limit === null) return false;
  const settings = hostedSettings(ctx.app);
  if (phone && settings.reviewPhone && parseReviewPhone(settings.reviewPhone, appPhoneCode(ctx.app, ctx.ownerCountry))?.e164 === phone) return false;
  if (email && isReviewEmail(settings, email)) return false;
  const count = await ctx.store.countHostedUsers(ctx.app.id);
  if (count < limit) return false;
  try {
    await ctx.onUsersCounted?.(count);
  } catch (e) {
    console.error("[hosted] app users notice failed", e);
  }
  return true;
}

/** 34 The account endpoints Yallapp serves for an app on its own API; everything else is the client's API's. */
const SIGN_IN_ONLY_ROUTES = new Set(["POST /auth/logout", "GET /me", "PATCH /me", "DELETE /me", "GET /me/devices"]);

/**
 * 68 What answers while the app is paused (its plan ended, or the owner's
 * account is suspended): a person who is signed in can always delete their
 * account (the stores require it), so the session can be renewed, ended, and
 * the account deleted. Signing in stays paused with everything else.
 */
export const OPEN_WHILE_PAUSED: ReadonlySet<string> = new Set(["POST /auth/refresh", "POST /auth/logout", "DELETE /me"]);

/**
 * The hosted API. 43 An error's message comes in the language the app asks
 * in when Yallapp has it (Arabic, Turkish), else in English.
 */
export async function handleHosted(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  const result = await route(ctx, req);
  if (result.status < 400 || result.body === undefined) return result;
  return { ...result, body: localizedError(result.body, requestLanguage(req.headers?.get("accept-language"))) };
}

/**
 * 135.5 The customer's currency the app asked for, with the saved rates
 * (never fetched here); null: none asked. 149 Also null when the owner
 * turned prices in the customer's currency off for the app, or the one
 * asked for isn't among the app's: the answer is then exactly as for an
 * app that asked for none (no `display`, nothing charged in it), whatever
 * the app's version.
 */
async function displayOf(ctx: HostedContext, req: HostedRequest): Promise<DisplayCurrency | null> {
  const currency = requestedCurrency(req.query, req.headers);
  if (!currency || !customerCurrencyAllowed(customerCurrencyRule(ctx.app.catalogSettings), currency)) return null;
  return { currency, rates: await currentRates(ctx.store) };
}

/** 149 The shop's own currency (a shop or menu, food, events, bookings), for `/currencies`; null when the app sells nothing of Yallapp's. */
async function shopCurrencyOf(ctx: HostedContext): Promise<string | null> {
  if (ctx.app.connector?.kind === "catalog") return catalogSettings(ctx.app).currency;
  if (!ctx.connector) return null;
  try {
    const extra = (await ctx.connector.config()) as Record<string, { currency?: unknown } | undefined>;
    // 180.12–180.13 travel, listings and donations too.
    return currencyCodeOf(extra.store?.currency ?? extra.food?.currency ?? extra.events?.currency ?? extra.bookings?.currency ?? extra.travel?.currency ?? extra.showroom?.currency ?? extra.listings?.currency ?? extra.donations?.currency);
  } catch {
    return null;
  }
}

/**
 * 135.5 GET /currencies: every currency the app can show prices in (the
 * ones with a day's rate), named in the app's language, the usual ones
 * first, then A–Z; and the rates' day. The app lists them in its currency
 * picker, the shop's own first.
 */
async function currenciesList(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  const rates = await currentRates(ctx.store);
  const lang = requestLanguage(req.headers?.get("accept-language")) ?? "en";
  // 149 The app's own list (the shop's first), or the shop's alone with the switch off.
  const rule = customerCurrencyRule(ctx.app.catalogSettings);
  const limited = !rule.enabled || rule.currencies.length > 0;
  const shop = limited ? await shopCurrencyOf(ctx) : null;
  const options = currencyOptions(lang).filter((o) => (o.code === shop || rates.perDollar[o.code]) && (!limited || customerCurrencyAllowed(rule, o.code, shop)));
  const items = [...options.filter((o) => o.code === shop), ...options.filter((o) => o.code !== shop)].map((o) => ({
    code: o.code,
    name: o.name,
    symbol: o.symbol,
    digits: currencyDigits(o.code),
    usual: o.usual,
  }));
  return ok({ rate_date: rates.date, items });
}

async function route(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  // 77 The chat, for every app that has it (WordPress apps too, with their site's chat token).
  if (req.path[0] === "chat") return chatRequest(ctx, req);
  // 100.3 Store billing, for every app that sells in the app (WordPress apps with their site's billing token).
  if (req.path[0] === "billing") return billingRequest(ctx, req);
  // 34 An app on its own API reaches the hosted API only for Yallapp's sign-in.
  const signInOnly = signsForOwnApi(ctx);
  if (ctx.app.backend !== "hosted" && !signInOnly) return notFound();
  const route = `${req.method} /${req.path.join("/")}`;
  // 17 The owner's preview works before activation and after the plan ended; real users see the app paused.
  // 68 Except what a signed-in person needs to delete their account (store rules): renewing the session, signing out, DELETE /me.
  const paused = ctx.suspended || (!ctx.active && !ctx.preview);
  if (paused && !OPEN_WHILE_PAUSED.has(route)) return pausedError(ctx);
  switch (route) {
    case "GET /config":
      return signInOnly ? signInConfig(ctx, req) : config(ctx, req);
    // 135.5 The currencies prices can be shown in (those with a day's rate).
    case "GET /currencies":
      return currenciesList(ctx, req);
    case "POST /auth/otp/request":
      return requestCode(ctx, record(req.body));
    case "POST /auth/email/request":
      return requestEmailCode(ctx, record(req.body));
    // 259 The store reviewers' own button, while the team has reviewer sign-in on.
    case "POST /auth/review":
      return reviewerSignIn(ctx, record(req.body));
    case "POST /auth/otp/verify":
      return verifyCode(ctx, record(req.body));
    case "POST /auth/register":
      return register(ctx, record(req.body));
    // 118 Studio apps' password sign-in, and a forgotten password set again after a code.
    case "POST /auth/password":
      return passwordLogin(ctx, record(req.body));
    case "POST /auth/password/reset":
      return resetPassword(ctx, record(req.body));
    case "POST /auth/refresh":
      return refresh(ctx, record(req.body));
  }

  const session = await authenticate(ctx, req.token);
  if (signInOnly) {
    const deviceRoute = req.path.length === 3 && req.path[0] === "me" && req.path[1] === "devices" && req.method === "DELETE";
    if (!SIGN_IN_ONLY_ROUTES.has(route) && !deviceRoute) return notFound();
  }
  // 10.6 Pages
  // 161 Its lists' prices in the customer's currency too.
  const page = signInOnly ? null : await handlePages(ctx, req, session?.user ?? null, () => displayOf(ctx, req));
  if (page) return page;
  // 99.4 A form's answers, by email.
  const form = signInOnly ? null : await handleFormAnswers(ctx, req, session?.user ?? null);
  if (form) return form;
  // 211 A trade-in request, signed in or not.
  const tradeIn = signInOnly ? null : await handleTradeIn(ctx, req, session?.user ?? null);
  if (tradeIn) return tradeIn;
  if (req.path[0] === "me" || route === "POST /auth/logout") {
    if (!session) return unauthorized();
    if (req.path[1] === "devices" && req.path.length === 3 && req.method === "DELETE") {
      return removeDevice(ctx, session, req.path[2]!);
    }
    switch (route) {
      case "POST /auth/logout":
        await ctx.store.deleteHostedDevice(ctx.app.id, session.device.id);
        return noContent;
      case "GET /me":
        return ok(await meJson(ctx, session.user));
      case "PATCH /me":
        // 16 Everyone shares the demo account: nobody can rename it for the others.
        if (ctx.app.demo) return error(403, "feature_disabled", "The demo account can't be changed. In your own app, people edit their details here.");
        return updateMe(ctx, session, record(req.body));
      case "DELETE /me":
        // 16 Deleting the shared demo account would sign everyone out: it signs out this phone only.
        if (ctx.app.demo) await ctx.store.deleteHostedDevice(ctx.app.id, session.device.id);
        else {
          await ctx.store.deleteHostedUser(ctx.app.id, session.user.id);
          // 77 Their chat goes with them: their messages and the files they sent.
          const member = await ctx.store.findChatMember(ctx.app.id, "hosted", String(session.user.id));
          if (member) await forgetChatMember({ store: ctx.store, storage: ctx.chat?.storage ?? null }, ctx.app, member);
          // 49 The client's API hears of it, signed, even when the app couldn't reach its DELETE /me.
          if (signInOnly) {
            try {
              await ctx.onAccountDeleted?.(String(session.user.id));
            } catch (e) {
              console.error(`[hosted] app ${ctx.app.id}: the account deletion notice failed: ${errorText(e)}`);
            }
          }
        }
        return noContent;
      case "GET /me/devices":
        return listDevices(ctx, session);
      case "PUT /me/password":
        return changePassword(ctx, session, record(req.body));
      case "PUT /me/push-token":
        return setPushToken(ctx, session, record(req.body));
      case "PUT /me/cart": {
        // 85.3 How many items the cart holds, for "You left something in your cart"; kept for shops only.
        const items = record(req.body).items;
        if (typeof items !== "number" || !Number.isInteger(items) || items < 0 || items > 999) return badRequest("items must be a whole number from 0 to 999.");
        if (appAreas(ctx.app).products) await ctx.store.saveHostedCart(ctx.app.id, session.user.id, items, ctx.now);
        return noContent;
      }
      case "GET /me/notifications":
        return listNotifications(ctx, session, req.query);
      case "POST /me/notifications/read":
        await ctx.store.updateHostedUser(ctx.app.id, session.user.id, { notificationsReadAt: ctx.now }, ctx.now);
        return noContent;
    }
  }
  // 105.3 Academies with many teachers: the Teachers and Teacher endpoints.
  if (req.path[0] === "teachers" || req.path[0] === "teacher") {
    if (!teachersOn(ctx.app, ctx.plan)) return error(403, "feature_disabled", "This app has no teachers.");
    const answer = await handleTeachersRoute(
      {
        store: ctx.store,
        app: ctx.app,
        plan: ctx.plan,
        now: ctx.now,
        assetUrl: ctx.assetUrl,
        platformUrl: ctx.platformUrl,
        connector: ctx.connector,
        storage: ctx.chat?.storage ?? null,
        chunkBytes: ctx.chat?.chunkBytes ?? MEDIA_CHUNK_BYTES,
        onNewLesson: async (course, lesson) => {
          await notifyNewLesson({ store: ctx.store, key: encryptionKey(), now: ctx.now }, ctx.app, course, lesson).catch(() => undefined);
        },
        // 112.5 A teacher graded an assignment in the app: its student hears of it.
        onGraded: async (course, assignment, submission) => {
          await notifyGraded({ store: ctx.store, key: encryptionKey(), now: ctx.now }, ctx.app, course, assignment, { ...submission, gradedAt: submission.gradedAt ?? ctx.now }).catch(() => undefined);
        },
      },
      { method: req.method, path: req.path, query: req.query, body: req.body, user: session?.user ?? null, now: ctx.now, lang: requestLanguage(req.headers?.get("accept-language")) },
    );
    return answer ?? notFound();
  }
  // 105.4 Schools: the School endpoints (students and parents) and the Classroom endpoints (teachers).
  // 113.3 And the Staff endpoints (teachers and staff); 113.4 the Parent endpoints (parents).
  if (req.path[0] === "school" || req.path[0] === "classroom" || req.path[0] === "staff" || req.path[0] === "parent") {
    if (!schoolOn(ctx.app, ctx.plan)) return error(403, "feature_disabled", "This app has no school.");
    const answer = await handleSchoolRoute(
      {
        store: ctx.store,
        app: ctx.app,
        plan: ctx.plan,
        now: ctx.now,
        assetUrl: ctx.assetUrl,
        platformUrl: ctx.platformUrl,
        storage: ctx.chat?.storage ?? null,
        chunkBytes: ctx.chat?.chunkBytes ?? MEDIA_CHUNK_BYTES,
        secret: ctx.secret,
        chat: ctx.chat ? { onMessage: ctx.chat.onMessage } : null,
      },
      { method: req.method, path: req.path, query: req.query, body: req.body, user: session?.user ?? null, now: ctx.now, lang: requestLanguage(req.headers?.get("accept-language")) },
    );
    return answer ?? notFound();
  }
  if (ctx.connector) {
    const result = await ctx.connector.handle({
      method: req.method,
      path: req.path,
      query: req.query,
      body: req.body,
      user: session?.user ?? null,
      now: ctx.now,
      // 43 Labels the connector writes (an event's price) in the app's language.
      lang: requestLanguage(req.headers?.get("accept-language")),
      // 135.5 Prices in the customer's currency too, when the app asks for one.
      display: await displayOf(ctx, req),
    });
    // 135.5 Yallapp's own prices in the customer's currency too (never a connected platform's).
    if (result && result.status === 200 && DISPLAY_CONNECTORS.has(ctx.app.connector?.kind ?? "")) addDisplayPrices(result.body, await displayOf(ctx, req));
    // 229 Every shop's prices read cleanly: whole amounts without ".00", a range from its cheapest.
    if (result && result.status >= 200 && result.status < 300) cleanPrices(result.body, requestLanguage(req.headers?.get("accept-language")));
    // 78.4 The connected platform failing (it can't be reached, it refused): counted for the team.
    if (result && result.status >= 500) {
      const failed = errorOfBody(result.body);
      await noteAppError(ctx.store, { clientId: ctx.app.clientId, appId: ctx.app.id, source: "platform", code: failed?.code ?? `http_${result.status}`, detail: `${req.method} /${req.path.join("/")}: ${failed?.message ?? "no answer"}` }, ctx.now);
    }
    // 100.7 A Teachable or Thinkific course sold in the app: its page offers the store's purchase.
    if (result && result.status === 200 && req.method === "GET" && req.path.length === 2 && req.path[0] === "courses") {
      await offerInStore(ctx, req, result);
    }
    // 91.2 Someone checked out on a connected platform: their orders are watched for updates.
    if (result && result.status === 200 && route === "POST /store/checkout-link" && session) {
      try {
        await watchOrdersAfterCheckout(ctx.store, ctx.app, session.user.id, ctx.now);
      } catch (e) {
        console.error(`[hosted] app ${ctx.app.id}: the order watch couldn't start: ${errorText(e)}`);
      }
    }
    if (result) return result;
    // 91.2 One order on a connected platform (an order update opens it): from the customer's orders.
    if (session && req.method === "GET" && req.path.length === 3 && req.path[0] === "me" && req.path[1] === "orders" && /^\d{1,20}$/.test(req.path[2]!)) {
      const list = await ctx.connector.handle({ method: "GET", path: ["me", "orders"], query: new URLSearchParams({ per_page: "50" }), body: null, user: session.user, now: ctx.now, lang: requestLanguage(req.headers?.get("accept-language")), display: await displayOf(ctx, req) });
      if (list && list.status !== 200) return list;
      const found = ((list?.body as { items?: { id: unknown }[] } | undefined)?.items ?? []).find((o) => String(o.id) === req.path[2]);
      return found ? ok(found) : error(404, "not_found", "Order not found.");
    }
  }
  return notFound();
}

/**
 * 100.7 A Teachable or Thinkific course page when the app sells in the app:
 * a paid course the student hasn't got (`none`) says `store` with its
 * product when it is ready in this platform's store; a course only a
 * membership plan opens names the plans and their products instead
 * (`membership.store_product_ids`, as the plugin does).
 */
async function offerInStore(ctx: HostedContext, req: HostedRequest, result: HostedResult): Promise<void> {
  const source = storeBillingSource(ctx.app);
  if ((source !== "teachable" && source !== "thinkific") || !ctx.billing || !storeBillingOn(ctx.app, ctx.plan)) return;
  const platform = req.query.get("platform");
  if (platform !== "android" && platform !== "ios") return;
  const body = result.body as { id?: unknown; enrolled?: unknown; purchase?: { action?: unknown } } | null;
  const courseId = Number(body?.id);
  if (!body || body.enrolled === true || body.purchase?.action !== "none" || !Number.isSafeInteger(courseId)) return;
  const products = (await ctx.store.listStoreProducts(ctx.app.id)).filter((p) => readyIn(p, platform));
  const own = products.find((p) => p.kind === "course" && p.courseId === courseId);
  if (own) {
    Object.assign(body, { purchase: { action: "store", store_product_id: own.productId } });
    return;
  }
  const plans = products.filter((p) => p.kind === "membership" && p.courseIds.includes(courseId));
  if (plans.length > 0) Object.assign(body, { membership: { has_access: false, plans: plans.map((p) => p.title), store_product_ids: plans.map((p) => p.productId) } });
}

// 77 Chat

async function chatRequest(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  if (ctx.suspended || (!ctx.active && !ctx.preview)) return pausedError(ctx);
  let member: ChatMember | null = null;
  const kind = chatSessionKind(ctx.app);
  if (kind === "access_token" && (ctx.app.backend === "hosted" || signsForOwnApi(ctx))) {
    const session = await authenticate(ctx, req.token);
    if (session) member = await memberForHostedUser(ctx.store, ctx.app, session.user, ctx.now);
  } else if (kind === "site") {
    member = await memberForChatToken(ctx.store, ctx.app, req.token, ctx.now);
  }
  return handleChatRoute({ store: ctx.store, app: ctx.app, plan: ctx.plan, now: ctx.now, assetUrl: ctx.assetUrl, chat: ctx.chat }, req, member);
}

async function billingRequest(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  if (ctx.suspended || (!ctx.active && !ctx.preview)) return pausedError(ctx);
  if (!ctx.billing) return error(403, "feature_disabled", "This app doesn't sell in the app.");
  let account: { source: "hosted" | "wordpress"; id: string } | null = null;
  if (ctx.app.backend === "hosted" || signsForOwnApi(ctx)) {
    const session = await authenticate(ctx, req.token);
    if (session) account = { source: "hosted", id: String(session.user.id) };
  } else if (usesPlugin(ctx.app)) {
    account = await accountForBillingToken(ctx.store, ctx.app, req.token, ctx.now);
  }
  return handleBillingRoute({ ...ctx.billing, store: ctx.store, now: ctx.now, app: ctx.app, plan: ctx.plan }, req, account);
}

// Configuration

/** An error for the server log: its kind and message only (never a request, headers or keys). */
export function errorText(e: unknown): string {
  return e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 300) : "unknown error";
}

async function config(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  const platform = req.query.get("platform");
  if (platform !== "android" && platform !== "ios") return badRequest("Unknown platform.");
  if (!req.query.get("app_version")) return badRequest("The app version is missing.");
  const { app } = ctx;
  const settings = hostedSettings(app);
  let extra: Awaited<ReturnType<Connector["config"]>> = {};
  try {
    extra = ctx.connector ? await ctx.connector.config() : {};
  } catch (e) {
    // 19 One platform failing doesn't keep the app from opening: the config is
    // served without what the platform adds (its screens say it can't be reached).
    console.error(`[hosted] app ${app.id}: the connected platform's config failed: ${errorText(e)}`);
    await noteAppError(ctx.store, { clientId: app.clientId, appId: app.id, source: "platform", code: "config_failed", detail: errorText(e) }, ctx.now);
    extra = {};
  }
  // 10.6 Looks and languages (17: the draft's, in a draft preview)
  // 43 With each language's name, direction and the owner's string pack.
  const looks = await lookAndLanguages(ctx.store, app, ctx.preview?.draft ? await draftLayout(ctx.store, app, ctx.now) : undefined, ctx.plan ?? null, {
    platformUrl: ctx.platformUrl,
    draft: Boolean(ctx.preview?.draft),
  });
  return ok({
    site: {
      name: app.appName ?? "App",
      url: app.siteUrl ?? ctx.platformUrl,
      terms_url: settings.termsUrl,
      privacy_url: app.privacyUrl,
      support_whatsapp: settings.supportWhatsapp,
      support_email: app.supportEmail,
    },
    branding: {
      logo_url: app.logoAssetId ? ctx.assetUrl(app.logoAssetId) : null,
      primary_color: app.primaryColor,
    },
    features: {
      lms: null,
      lms_version: "",
      pro: false,
      certificates: false,
      quizzes: false,
      wishlist: false,
      reviews: false,
      qna: false,
      // 13.1 Push and offline mode come with the plan.
      push: ctx.push && (ctx.plan === undefined || hasFeature(ctx.plan, "push")),
      // 136.21 iPhones send their APNs token: their pushes go straight to Apple.
      ...(ctx.apns ? { apns: true } : {}),
      orders: false,
      ...extra.features,
      offline: ctx.plan === undefined ? false : hasFeature(ctx.plan, "offline_downloads"),
      // 45 Lessons saved for offline viewing: the connector offers them (courses managed in
      // Yallapp, when the owner left them on) and the plan has offline mode.
      downloads: extra.features?.downloads === true && ctx.plan !== undefined && hasFeature(ctx.plan, "offline_downloads"),
    },
    auth: authConfig(app, ctx.ownerCountry, await ctx.store.getDeliverySettings(app.id), { platform, now: ctx.now }),
    // 118.3 Studio apps: the sign-in screen's look and the account menu.
    // 156 Without the template's words in other languages for a text the owner changed in the main one.
    // 304 With Yallapp's French of the template's words, in an app that offers it.
    ...withServedScreens(withLanguageButton(screensConfig(app, { language: looks.languages.default, words: screenTextForms() }), app), looks.languages.available),
    // Paid courses never show "Enroll now" on iOS, nor without card payments in the plan (13.1).
    purchases: {
      ...(extra.purchases ?? { enroll_button: false, free_enrollment: false }),
      ...(platform === "ios" || (ctx.plan !== undefined && !hasFeature(ctx.plan, "card_payments")) ? { enroll_button: false } : {}),
    },
    // 53 Screenshots and screen recording, as the owner chose (apps built before it read `block_screen_capture`).
    content: { block_screen_capture: hostedScreenProtection(app) !== "off", watermark: "off", embed_fullscreen_button: true, embed_height: "auto" },
    // 46 The owner's switches: the store's rating prompt and crash reports.
    app: {
      update_required: false,
      maintenance: false,
      maintenance_message: null,
      review_prompt: app.reviewPrompt !== false,
      crash_reports: app.crashReports !== false,
      screen_protection: hostedScreenProtection(app),
      // 72 The video sites' own players unless the owner hides them, at their own risk.
      hide_video_branding: hidesVideoBranding(app),
    },
    // 46 Links that open the app: on Yallapp's link domain for apps without WordPress.
    links: { share_base_url: yallappLinkBase(ctx.platformUrl, app.id) },
    // 20 The kind of business: wording and defaults in the app, never its screens.
    vertical: toVertical(app.vertical),
    // 77 Chat with the business (and course groups).
    ...chatField(ctx),
    ...(await storeBillingField(ctx, platform)),
    // 83.3 The team's switches for the app's modules and new features.
    switches: appSwitches(app),
    // 149 Prices in the customer's currency: on or off for this app, and in which (empty: any).
    ...(DISPLAY_CONNECTORS.has(app.connector?.kind ?? "") ? { customer_currency: customerCurrencyConfigJson(customerCurrencyRule(app.catalogSettings)) } : {}),
    // 161 Its fees and thresholds also in the customer's currency (`display`), as the shop's answers are.
    // 229 Its prices as clean as the shop's.
    ...(extra.store ? { store: cleanPrices(DISPLAY_CONNECTORS.has(app.connector?.kind ?? "") ? addDisplayPrices(extra.store, await displayOf(ctx, req)) : extra.store, requestLanguage(req.headers?.get("accept-language"))) } : {}),
    ...(extra.bookings ? { bookings: extra.bookings } : {}),
    ...(extra.listings ? { listings: extra.listings } : {}),
    // 28 Events & tickets
    ...(extra.events ? { events: extra.events } : {}),
    // 23 Breaking news needs push set up and in the app's plan too.
    ...(extra.news
      ? { news: { ...extra.news, breaking_news_push: extra.news.breaking_news_push && ctx.push && (ctx.plan === undefined || hasFeature(ctx.plan, "push")) } }
      : {}),
    // 29 Campaign updates the same way.
    ...(extra.donations
      ? { donations: { ...extra.donations, updates_push: extra.donations.updates_push && ctx.push && (ctx.plan === undefined || hasFeature(ctx.plan, "push")) } }
      : {}),
    // 104 Delivery and courier companies
    ...(extra.delivery ? { delivery: extra.delivery } : {}),
    // 105.1 Food delivery from many restaurants
    ...(extra.food ? { food: extra.food } : {}),
    // 115 Marketplaces: restaurants, groceries and shops
    ...(extra.market ? { market: extra.market } : {}),
    // 105.2 Ride hailing
    ...(extra.rides ? { rides: extra.rides } : {}),
    // 126 Travel: hotels and flights
    ...(extra.travel ? { travel: extra.travel } : {}),
    // 260 A car showroom
    ...(extra.showroom ? { showroom: extra.showroom } : {}),
    // 310 A real estate company
    ...(extra.realty ? { realty: extra.realty } : {}),
    // 331 Home services
    ...(extra.home_services ? { home_services: extra.home_services } : {}),
    // 235 A community app: its community is the Community API under this app (/api/app/{app_id}/community/v1).
    ...(app.appType === "community" ? { community: {} } : {}),
    // 105.9 Live taxi on the map
    ...(extra.taxi ? { taxi: extra.taxi } : {}),
    // 105.3 Academies with many teachers
    // 116 `staff_app`: the teachers work in the staff app of the bundle, or in this app.
    ...(teachersOn(app, ctx.plan) ? { instructors: { applications: courseSetup(app).teachersApply === true, timezone: await appZone(ctx.store, app), staff_app: staffAppPlaceOf(app) } } : {}),
    // 105.4 Schools
    ...(schoolOn(app, ctx.plan) ? { school: await schoolConfigOf(ctx) } : {}),
    // 10.6 Looks and languages, read above.
    ...looks,
  });
}

/** 105.4 `Config.school`. */
async function schoolConfigOf(ctx: HostedContext) {
  const settings = schoolSettingsOf(await ctx.store.getSchoolSettings(ctx.app.id), ctx.app);
  // 113.10 and 113.11 The bus and the library; 113.9 whether the school is a university: the app shows its university screens.
  const university = universityOn(ctx.app, ctx.plan, await loadUniSettings(ctx.store, ctx.app.id));
  // 116 Where the teachers and staff work: the staff app of the bundle, or this app.
  return { ...schoolConfig(settings, feesByCardReady(ctx.app, ctx.plan, settings)), ...(await schoolPartsConfig(ctx.store, ctx.app.id)), university, staff_app: staffAppPlaceOf(ctx.app) };
}

/** `Config.auth`: the owner's sign-in choices. 259 With the reviewer sign-in of the platform asking, while the team has it on. */
function authConfig(app: App, ownerCountry: string | null | undefined, delivery: DeliverySettings | null | undefined, asking: { platform: "android" | "ios"; now: Date }) {
  const settings = hostedSettings(app);
  const review = reviewSignInConfig(app, asking.platform, asking.now);
  return {
    signup_allowed: settings.signupAllowed,
    signup_fields: signupFields(settings),
    // 160.8 The owner's choice, else the shop's country, the owner's, then the platform's.
    // 177 A marketplace's (or a delivery app's) own country, from its delivery settings.
    default_country_code: appCountryCode(app, ownerCountry, delivery).code,
    // 18 Phone, email (a code by email) or both, as the owner chose.
    methods: hostedSignInMethods(app),
    ...(hostedSignInMethods(app).includes("email") ? { email_sign_in: "code" } : {}),
    // 118 Studio apps: what a password signs in with, and where a code still does.
    ...passwordConfig(app),
    // 17 `preview: true` at /auth/otp/request signs in only the store review number.
    preview_sign_in: true,
    // 259 "Sign in as reviewer" (`POST /auth/review`) in builds numbered `from_build` or later.
    ...(review ? { review_sign_in: review } : {}),
  };
}

/** 118 `Config.auth.password_sign_in`, when the app offers passwords. */
function passwordConfig(app: App) {
  const passwords = passwordSignIn(app);
  if (!passwords) return {};
  return { password_sign_in: { by: passwords.by, codes: passwords.codes, recovery: passwords.recovery, min_length: PASSWORD_MIN_LENGTH } };
}

/** 118.3 A Studio app on its own API: its screens, 304 with their French and the flower shop's language button. */
async function ownApiScreens(ctx: Pick<HostedContext, "store">, app: App) {
  const languages = (await publishedLayout(ctx.store, app.id))?.languages;
  return withServedScreens(withLanguageButton(screensConfig(app, { language: languages?.default ?? null, words: screenTextForms() }), app), languages?.available ?? []);
}

/**
 * 34 `GET /config` of an app on its own API that Yallapp signs people in to:
 * a valid Config whose `auth` is what counts (`provider: yallapp`, the
 * address of these endpoints and the owner's choices). The app takes only
 * `auth` from it; everything else comes from the client's own /config.
 */
async function signInConfig(ctx: HostedContext, req: HostedRequest): Promise<HostedResult> {
  const platform = req.query.get("platform");
  if (platform !== "android" && platform !== "ios") return badRequest("Unknown platform.");
  if (!req.query.get("app_version")) return badRequest("The app version is missing.");
  const { app } = ctx;
  const settings = hostedSettings(app);
  return ok({
    site: {
      name: app.appName ?? "App",
      url: app.siteUrl ?? ctx.platformUrl,
      terms_url: settings.termsUrl,
      privacy_url: app.privacyUrl,
      support_whatsapp: settings.supportWhatsapp,
      support_email: app.supportEmail,
    },
    branding: { logo_url: app.logoAssetId ? ctx.assetUrl(app.logoAssetId) : null, primary_color: app.primaryColor },
    features: { lms: null, lms_version: "", pro: false, certificates: false, quizzes: false, wishlist: false, reviews: false, qna: false, push: false },
    auth: { ...authConfig(app, ctx.ownerCountry, await ctx.store.getDeliverySettings(app.id), { platform, now: ctx.now }), provider: "yallapp", base_url: ctx.yallappSignIn!.baseUrl },
    // 118.3 A Studio app on its own API: the app takes these with the sign-in rules.
    ...(await ownApiScreens(ctx, app)),
    purchases: { enroll_button: false, free_enrollment: false },
    content: { block_screen_capture: false, watermark: "off", embed_fullscreen_button: true, embed_height: "auto" },
    app: { update_required: false, maintenance: false, maintenance_message: null },
    ...chatField(ctx),
  });
}

/** 100.3 `Config.store_billing` when the app sells in the app and a product is ready in this platform's store. */
async function storeBillingField(ctx: HostedContext, platform: "android" | "ios"): Promise<{ store_billing?: NonNullable<ReturnType<typeof storeBillingConfig>> }> {
  if (!ctx.billing || !storeBillingOn(ctx.app, ctx.plan)) return {};
  const ready = (await ctx.store.listStoreProducts(ctx.app.id)).some((p) => readyIn(p, platform));
  const config = storeBillingConfig(ctx.app, ctx.plan, ctx.platformUrl, { session: "access_token", ready, termsUrl: null });
  return config ? { store_billing: config } : {};
}

/** 77 `Config.chat` when the app has chat. */
function chatField(ctx: HostedContext): { chat?: NonNullable<ReturnType<typeof chatConfig>> } {
  const chat = ctx.chat ? chatConfig(ctx.app, ctx.plan, ctx.platformUrl) : null;
  return chat ? { chat } : {};
}

function signupFields(settings: HostedSettings, byEmail = false): ("name" | "email" | "city")[] {
  // 18 After an email sign-in the address is known: not asked again.
  return ["name", ...settings.signupFields.filter((f) => (f === "email" && !byEmail) || f === "city")];
}

// Sign-in

async function limited(ctx: HostedContext, rule: RateLimitRule, subject: string): Promise<HostedResult | null> {
  const result = await hitRateLimit(ctx.store, rule, `${ctx.app.id}:${subject}`, ctx.now);
  if (result.allowed) return null;
  return error(429, "rate_limited", "Please wait a moment before trying again.", { retry_after_seconds: result.retryAfter });
}

function isReviewPhone(settings: HostedSettings, phone: Phone): boolean {
  if (!settings.reviewPhone || !settings.reviewCode) return false;
  return parseReviewPhone(settings.reviewPhone, settings.defaultCountryCode)?.e164 === phone.e164;
}

/** 19 The store review email address (for apps that sign in by email only), with its code set. */
function isReviewEmail(settings: HostedSettings, email: string): boolean {
  if (!settings.reviewEmail || !settings.reviewCode) return false;
  return normalizeEmail(settings.reviewEmail) === email;
}

/** 38 The account of the store review number or address. */
function isReviewUser(settings: HostedSettings, user: HostedUser): boolean {
  const phone = user.phone ? parseReviewPhone(user.phone, settings.defaultCountryCode) : null;
  return (phone !== null && isReviewPhone(settings, phone)) || (user.email !== null && isReviewEmail(settings, user.email));
}

/** 19 Why a code wasn't sent, for the logs: the provider's answer, never the code or the address. */
async function logSendFailure(ctx: HostedContext, kind: "phone" | "email", e: unknown): Promise<void> {
  const reason = e instanceof Error ? e.message : String(e);
  console.error(`[hosted] ${kind} sign-in code not sent for app ${ctx.app.id}: ${reason.slice(0, 300)}`);
  // 78.4 Counted for the team too.
  await noteAppError(ctx.store, { clientId: ctx.app.clientId, appId: ctx.app.id, source: "sign_in", code: `${kind}_code_not_sent`, detail: reason }, ctx.now);
}

function codeHash(ctx: HostedContext, requestId: string, code: string): string {
  return hmacSha256(ctx.secret, `hosted-code:${ctx.app.id}:${requestId}:${code}`);
}

/**
 * 16 Demo apps: only the public demo number signs in, with its fixed code and
 * no message sent. Everyone shares it, so it's limited per IP and per app
 * instead of per number. Other numbers are refused (no codes, no personal data).
 */
async function requestDemoCode(ctx: HostedContext, phone: Phone): Promise<HostedResult> {
  if (phone.e164 !== DEMO_SIGN_IN.e164) {
    return error(403, "demo_number_only", `This is a demo app. Sign in with the demo number ${DEMO_SIGN_IN.display} and the code shown on yallapp.com.tr/demo.`);
  }
  const wait = (await limited(ctx, DEMO_LIMITS.ip, ctx.ip)) ?? (await limited(ctx, DEMO_LIMITS.app, "all"));
  if (wait) return wait;
  const requestId = randomToken(24);
  await ctx.store.createHostedChallenge({
    tokenHash: sha256Hex(requestId),
    appId: ctx.app.id,
    kind: "otp",
    phone: phone.e164,
    email: null,
    codeHash: null,
    attempts: 0,
    review: true,
    expiresAt: new Date(ctx.now.getTime() + CODE_TTL_SECONDS * 1000),
    createdAt: ctx.now,
  });
  if (Math.random() < 0.05) await ctx.store.purgeHostedExpired(ctx.now);
  return ok({ request_id: requestId, code_length: CODE_LENGTH, resend_after_seconds: RESEND_SECONDS, expires_in_seconds: CODE_TTL_SECONDS });
}

/** 17 A number other than the store review number, in the app preview. */
function previewNumberOnly(): HostedResult {
  return error(
    403,
    "preview_review_number_only",
    "This is a preview, and it never sends codes. Sign in with your app's store review number and its code, set on App sign-in in your Yallapp dashboard.",
  );
}

/** 16 The demo number's code was right: the shared demo account (made again if a visitor deleted it). */
async function demoSession(ctx: HostedContext, rawDevice: Record<string, unknown>): Promise<HostedResult> {
  const user =
    (await ctx.store.getHostedUserByPhone(ctx.app.id, DEMO_SIGN_IN.e164)) ??
    (await ctx.store.createHostedUser({ appId: ctx.app.id, phone: DEMO_SIGN_IN.e164, name: DEMO_USER_NAME, email: null, city: null, now: ctx.now })) ??
    (await ctx.store.getHostedUserByPhone(ctx.app.id, DEMO_SIGN_IN.e164));
  if (!user) return error(409, "account_exists", "Please try again.");
  // The website's live activity card: "Someone from <country> is trying the <demo> demo" (the demo and the country only).
  await recordDemoVisit(ctx.store, ctx.app, ctx.country, ctx.now);
  return session(ctx, user, rawDevice);
}

async function requestCode(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  // 261 The store review number signs in even when it isn't a real number.
  const phone = parseSignInPhone(body.country_code, body.phone, ctx.app.demo ? null : hostedSettings(ctx.app).reviewPhone);
  if (!phone) return error(400, "invalid_phone", "Please enter a valid mobile number.");
  if (ctx.app.demo) return requestDemoCode(ctx, phone);
  const settings = hostedSettings(ctx.app);
  const review = isReviewPhone(settings, phone);
  // 17 The app preview never sends a code: only the store review number signs in there, with its fixed code.
  if ((ctx.preview || body.preview === true) && !review) return previewNumberOnly();
  // 18 Email only: the store review number still signs in (reviewers and the preview use it).
  if (!review && !hostedSignInMethods(ctx.app).includes("phone")) {
    return error(403, "method_not_allowed", "This app signs in with your email address. Use the Email option.");
  }
  const wait = review
    ? await limited(ctx, HOSTED_LIMITS.review, "review")
    : ((await limited(ctx, HOSTED_LIMITS.resend, phone.e164)) ??
      (await limited(ctx, HOSTED_LIMITS.phone, phone.e164)) ??
      (await limited(ctx, HOSTED_LIMITS.ip, ctx.ip)));
  if (wait) return wait;

  const requestId = randomToken(24);
  const code = String(randomInt(0, 10 ** CODE_LENGTH)).padStart(CODE_LENGTH, "0");
  await ctx.store.createHostedChallenge({
    tokenHash: sha256Hex(requestId),
    appId: ctx.app.id,
    kind: "otp",
    phone: phone.e164,
    email: null,
    codeHash: review ? null : codeHash(ctx, requestId, code),
    attempts: 0,
    review,
    expiresAt: new Date(ctx.now.getTime() + CODE_TTL_SECONDS * 1000),
    createdAt: ctx.now,
  });
  if (!review) {
    try {
      if (!ctx.sender) throw new Error("No code sender is configured.");
      await ctx.sender.send({
        phone: phone.e164,
        code,
        appName: ctx.app.appName ?? "Yallapp",
        expiresInSeconds: CODE_TTL_SECONDS,
      });
    } catch (e) {
      await logSendFailure(ctx, "phone", e);
      await ctx.store.deleteHostedChallenge(sha256Hex(requestId));
      return error(502, "provider_error", "We couldn't send the code. Please try again.");
    }
  }
  if (Math.random() < 0.05) await ctx.store.purgeHostedExpired(ctx.now);
  return ok({
    request_id: requestId,
    code_length: CODE_LENGTH,
    resend_after_seconds: RESEND_SECONDS,
    expires_in_seconds: CODE_TTL_SECONDS,
  });
}

/** 18 Emails a 6-digit code, when the app offers email sign-in. Same rules as phone codes. */
async function requestEmailCode(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  if (ctx.app.demo) {
    return error(403, "demo_number_only", `This is a demo app. Sign in with the demo number ${DEMO_SIGN_IN.display} and the code shown on yallapp.com.tr/demo.`);
  }
  const email = normalizeEmail(body.email);
  // 19 The store review address signs in with the review code, like the review number: nothing is sent.
  const review = email !== null && isReviewEmail(hostedSettings(ctx.app), email);
  // 17 The preview never sends a code: only the store review number (or address) signs in there.
  if ((ctx.preview || body.preview === true) && !review) return previewNumberOnly();
  if (!hostedSignInMethods(ctx.app).includes("email")) {
    return error(403, "method_not_allowed", "This app doesn't offer sign-in by email. Sign in with your phone number.");
  }
  if (!email) return error(400, "invalid_email", "Please enter a valid email address.");
  const wait = review
    ? await limited(ctx, HOSTED_LIMITS.review, "review")
    : ((await limited(ctx, HOSTED_LIMITS.emailResend, email)) ??
      (await limited(ctx, HOSTED_LIMITS.email, email)) ??
      (await limited(ctx, HOSTED_LIMITS.ip, ctx.ip)));
  if (wait) return wait;

  const requestId = randomToken(24);
  const code = String(randomInt(0, 10 ** CODE_LENGTH)).padStart(CODE_LENGTH, "0");
  await ctx.store.createHostedChallenge({
    tokenHash: sha256Hex(requestId),
    appId: ctx.app.id,
    kind: "otp",
    phone: null,
    email,
    codeHash: review ? null : codeHash(ctx, requestId, code),
    attempts: 0,
    review,
    expiresAt: new Date(ctx.now.getTime() + CODE_TTL_SECONDS * 1000),
    createdAt: ctx.now,
  });
  if (!review) {
    try {
      if (!ctx.sendEmailCode) throw new Error("No email sender.");
      // 199 `purpose: reset` (a forgotten password) words the email for that; otherwise a sign-in code.
      await ctx.sendEmailCode({ to: email, code, appName: ctx.app.appName ?? "Yallapp", minutes: Math.round(CODE_TTL_SECONDS / 60), purpose: body.purpose === "reset" ? "reset" : "sign_in" });
    } catch (e) {
      await logSendFailure(ctx, "email", e);
      await ctx.store.deleteHostedChallenge(sha256Hex(requestId));
      return error(502, "provider_error", "We couldn't send the code. Please try again.");
    }
  }
  if (Math.random() < 0.05) await ctx.store.purgeHostedExpired(ctx.now);
  return ok({ request_id: requestId, code_length: CODE_LENGTH, resend_after_seconds: RESEND_SECONDS, expires_in_seconds: CODE_TTL_SECONDS });
}

const REVIEW_MODE_OFF = "Reviewer sign-in is off for this app. Sign in with the store review number and its code.";

/**
 * 259 "Sign in as reviewer": the store review account (lib/hosted/test-token.ts
 * `reviewUser`, never a customer's), with no number and no code, while the
 * team has reviewer sign-in on for the device's platform and the build is
 * one it shows in (lib/publishing/review-mode.ts). Limited per app with the
 * review number's code (HOSTED_LIMITS.review).
 */
async function reviewerSignIn(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  const device = record(body.device);
  const platform = device.platform;
  if (platform !== "android" && platform !== "ios") return error(400, "invalid_device", "Device details are missing.");
  // 1. On for this platform and not ended (16 never in a demo app: it keeps the demo number).
  const side = ctx.app.demo ? null : reviewModeSide(ctx.app, platform, ctx.now);
  if (!side) return error(403, "review_mode_off", REVIEW_MODE_OFF);
  // 2. A build Yallapp made since the team turned it on: older versions on the stores never sign in this way.
  const build = typeof body.build === "number" && Number.isSafeInteger(body.build) ? body.build : null;
  if (build === null || build < side.fromBuild) return error(403, "review_mode_off", REVIEW_MODE_OFF);
  // 3. The review number's limit: the button signs in again and again, never past it.
  const wait = await limited(ctx, HOSTED_LIMITS.review, "review");
  if (wait) return wait;
  // 4. The store review account, made when it doesn't exist yet, on this device.
  const user = await reviewUser(ctx.store, ctx.app, ctx.now);
  if (!user) return error(403, "review_mode_off", REVIEW_MODE_OFF);
  return session(ctx, user, device);
}

async function verifyCode(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  // 118 `purpose: reset`: the code proves the address of an account whose password was forgotten.
  const reset = body.purpose === "reset";
  if (reset && !passwordSignIn(ctx.app)) return error(403, "method_not_allowed", "This app doesn't use passwords.");
  const wait = await limited(ctx, HOSTED_LIMITS.verifyIp, ctx.ip);
  if (wait) return wait;
  const requestId = text(body.request_id, 100);
  const hash = sha256Hex(requestId);
  const challenge = requestId ? await ctx.store.getHostedChallenge(hash) : null;
  if (!challenge || challenge.appId !== ctx.app.id || challenge.kind !== "otp" || challenge.expiresAt <= ctx.now) {
    return error(400, "code_expired", "This code has expired. Please request a new one.");
  }
  const attempts = await ctx.store.addHostedChallengeAttempt(hash);
  if (attempts > MAX_CODE_ATTEMPTS) {
    await ctx.store.deleteHostedChallenge(hash);
    return error(400, "code_expired", "Too many wrong codes. Please request a new one.");
  }
  const code = text(body.code, 12);
  const settings = hostedSettings(ctx.app);
  // 16 The demo code only ever works in a demo app, for the demo number; demo apps take no other code.
  const valid = ctx.app.demo
    ? challenge.review && challenge.phone === DEMO_SIGN_IN.e164 && safeEqual(code, DEMO_SIGN_IN.code)
    : challenge.review
      ? Boolean(settings.reviewCode) && safeEqual(code, settings.reviewCode!)
      : challenge.codeHash !== null && safeEqual(codeHash(ctx, requestId, code), challenge.codeHash);
  if (!valid) return error(400, "invalid_code", "That code is not correct.");
  await ctx.store.deleteHostedChallenge(hash);
  if (ctx.app.demo) return demoSession(ctx, record(body.device));

  // 18 An email sign-in finds the account made with that address (only addresses proven by a code are sign-in addresses).
  const user = challenge.email
    ? await ctx.store.getHostedEmailUser(ctx.app.id, challenge.email)
    : await ctx.store.getHostedUserByPhone(ctx.app.id, challenge.phone!);
  const passwords = passwordSignIn(ctx.app);
  const channel = challenge.email ? "email" : "phone";
  if (reset) {
    if (!user) return error(404, "no_account", challenge.email ? "There is no account with this email address." : "There is no account with this number.");
    const resetToken = randomToken(24);
    await ctx.store.createHostedChallenge({
      tokenHash: sha256Hex(resetToken),
      appId: ctx.app.id,
      kind: "reset",
      phone: challenge.phone,
      email: challenge.email,
      codeHash: null,
      attempts: 0,
      review: false,
      expiresAt: new Date(ctx.now.getTime() + SIGNUP_TTL_SECONDS * 1000),
      createdAt: ctx.now,
    });
    return ok({ reset_token: resetToken, expires_in_seconds: SIGNUP_TTL_SECONDS });
  }
  // 118 Where a code doesn't sign in (passwords only), an account signs in with its password; the store review number still does.
  // 160 A password is mandatory there: an account made with a code before has none yet, and sets it with "Forgot password".
  if (user && passwords && !challenge.review && !passwords.codes.includes(channel)) {
    if (!(await ctx.store.getHostedUserPassword(ctx.app.id, user.id))) {
      return error(409, "use_password", "You already have an account. Set your password with “Forgot password”, then sign in with it.");
    }
    return error(409, "use_password", "You already have an account. Sign in with your password, or reset it if you forgot it.");
  }
  if (user) return session(ctx, user, record(body.device));
  if (!settings.signupAllowed) {
    return error(403, "signup_disabled", challenge.email ? "There is no account with this email address." : "There is no account with this number.");
  }
  // 13.2 Existing users keep signing in; a new one is refused past the plan's app users.
  if (await userLimitReached(ctx, challenge.phone, challenge.email)) return userLimitError(ctx.app);
  const signupToken = randomToken(24);
  await ctx.store.createHostedChallenge({
    tokenHash: sha256Hex(signupToken),
    appId: ctx.app.id,
    kind: "signup",
    phone: challenge.phone,
    email: challenge.email,
    codeHash: null,
    attempts: 0,
    review: false,
    expiresAt: new Date(ctx.now.getTime() + SIGNUP_TTL_SECONDS * 1000),
    createdAt: ctx.now,
  });
  return ok({ signup_required: true, signup_token: signupToken, fields: [...signupFields(settings, Boolean(challenge.email)), ...passwordFields(ctx.app, channel)] });
}

async function register(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  // 16 Demo apps have one account, made when the demo number signs in.
  if (ctx.app.demo) return error(403, "signup_disabled", "This is a demo app. Sign in with the demo number shown on yallapp.com.tr/demo.");
  const hash = sha256Hex(text(body.signup_token, 100));
  const challenge = await ctx.store.getHostedChallenge(hash);
  if (!challenge || challenge.appId !== ctx.app.id || challenge.kind !== "signup" || challenge.expiresAt <= ctx.now) {
    return error(400, "code_expired", "Your verification has expired. Please start again.");
  }
  const settings = hostedSettings(ctx.app);
  const byEmail = Boolean(challenge.email);
  const fields = [...signupFields(settings, byEmail), ...passwordFields(ctx.app, byEmail ? "email" : "phone")];
  const name = text(body.name, 120);
  // 18 After an email sign-in, the account's email is the address that got the code.
  const email = challenge.email ?? text(body.email, 191);
  const city = text(body.city, 120);
  if (!name) return badRequest("Please enter your name.");
  if ((fields.includes("email") || email) && !EMAIL.test(email)) return badRequest("Please enter a valid email address.");
  if (fields.includes("city") && !city) return badRequest("Please enter your city.");
  // 118 A username and a password, where the app signs in with them.
  let username: string | null = null;
  if (fields.includes("username")) {
    username = normalizeUsername(body.username);
    if (!username) return error(400, "invalid_username", "Please choose a username of 3 to 30 letters, digits, dots or underscores, starting with a letter.");
    if (await ctx.store.getHostedUserByUsername(ctx.app.id, username)) return error(409, "username_taken", "This username is taken. Please choose another one.");
  }
  const password = typeof body.password === "string" ? body.password : "";
  if (fields.includes("password")) {
    const problem = passwordProblem(password, [email, challenge.phone, username]);
    if (problem) return error(400, "weak_password", problem);
  }
  const device = deviceInput(body.device);
  if (!device) return error(400, "invalid_device", "Device details are missing.");
  if (await userLimitReached(ctx, challenge.phone, challenge.email)) return userLimitError(ctx.app);

  const user = await ctx.store.createHostedUser({
    appId: ctx.app.id,
    phone: challenge.phone,
    name,
    email: email || null,
    city: city || null,
    username,
    now: ctx.now,
  });
  if (!user) {
    if (username && (await ctx.store.getHostedUserByUsername(ctx.app.id, username))) return error(409, "username_taken", "This username is taken. Please choose another one.");
    return error(409, "account_exists", byEmail ? "An account with this email address already exists. Please sign in." : "An account with this number already exists. Please sign in.");
  }
  if (fields.includes("password")) await ctx.store.setHostedUserPassword(ctx.app.id, user.id, await hashPassword(password), ctx.now);
  await ctx.store.deleteHostedChallenge(hash);
  // 199 A welcome to the new account's email address, once: an account is made here only. Never fails the sign-up.
  if (user.email && ctx.sendWelcome) {
    try {
      await ctx.sendWelcome({ to: user.email, name: user.name ?? name });
    } catch (e) {
      console.error(`[hosted] the welcome email failed: ${e instanceof Error ? e.message : String(e)}`.slice(0, 300));
    }
  }
  if (ctx.onUsersCounted && ctx.plan?.limits.appUsers != null) {
    try {
      await ctx.onUsersCounted(await ctx.store.countHostedUsers(ctx.app.id));
    } catch (e) {
      // A notice never fails a sign-up.
      console.error("[hosted] app users notice failed", e);
    }
  }
  const result = await session(ctx, user, record(body.device));
  return result.status === 200 ? { ...result, status: 201 } : result;
}

// 118 Password sign-in (Yallapp Studio apps)

/**
 * 118 What a sign-up after a code asks besides the owner's fields: a password
 * where the channel doesn't sign in with a code, and a username where people
 * sign in with one (on the channel username accounts are verified on).
 * 160 The password is mandatory on a password's channel: `passwordSignIn`
 * keeps no code there, so every account made there sets one.
 */
function passwordFields(app: App, channel: "phone" | "email"): ("username" | "password")[] {
  const passwords = passwordSignIn(app);
  if (!passwords) return [];
  const username = passwords.by.includes("username") && passwords.recovery === channel;
  const password = username || !passwords.codes.includes(channel);
  return [...(username ? (["username"] as const) : []), ...(password ? (["password"] as const) : [])];
}

const wrongDetails = () => error(400, "invalid_credentials", "The details you entered are not correct.");

/**
 * 118 Signs in with a password: the email address, the phone number or the
 * username the app offers, and the account's password. A wrong account and a
 * wrong password get the same answer. The store review number (or address)
 * signs in with the review code as its password.
 */
async function passwordLogin(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  const passwords = passwordSignIn(ctx.app);
  if (!passwords) return error(403, "method_not_allowed", "This app doesn't offer sign-in with a password.");
  const settings = hostedSettings(ctx.app);
  const password = typeof body.password === "string" ? body.password.slice(0, 4096) : "";
  let way: "email" | "phone" | "username";
  let subject: string;
  let review = false;
  let find: () => Promise<HostedUser | null>;
  let phone: Phone | null = null;
  let email: string | null = null;
  if (body.username !== undefined) {
    way = "username";
    const username = normalizeUsername(body.username);
    subject = `u:${username ?? text(body.username, 64).toLowerCase()}`;
    find = async () => (username ? ctx.store.getHostedUserByUsername(ctx.app.id, username) : null);
  } else if (body.email !== undefined) {
    way = "email";
    email = normalizeEmail(body.email);
    if (!email) return error(400, "invalid_email", "Please enter a valid email address.");
    subject = `e:${email}`;
    review = isReviewEmail(settings, email);
    find = () => ctx.store.getHostedEmailUser(ctx.app.id, email!);
  } else if (body.phone !== undefined) {
    way = "phone";
    phone = parseSignInPhone(body.country_code, body.phone, settings.reviewPhone);
    if (!phone) return error(400, "invalid_phone", "Please enter a valid mobile number.");
    subject = `p:${phone.e164}`;
    review = isReviewPhone(settings, phone);
    find = () => ctx.store.getHostedUserByPhone(ctx.app.id, phone!.e164);
  } else {
    return badRequest("Please enter your email, phone number or username.");
  }
  if ((ctx.preview || body.preview === true) && !review) return previewNumberOnly();
  if (!review && !passwords.by.includes(way)) return error(403, "method_not_allowed", "This app doesn't offer this way of signing in.");
  const wait = review
    ? await limited(ctx, HOSTED_LIMITS.review, "review")
    : ((await limited(ctx, HOSTED_LIMITS.passwordAccount, subject)) ?? (await limited(ctx, HOSTED_LIMITS.passwordIp, ctx.ip)));
  if (wait) return wait;
  if (review) {
    if (!settings.reviewCode || !safeEqual(password, settings.reviewCode)) return wrongDetails();
    // The reviewers' account, made the first time they sign in.
    const user =
      (await find()) ??
      (await ctx.store.createHostedUser({ appId: ctx.app.id, phone: phone?.e164 ?? null, name: "App Review", email, city: null, now: ctx.now })) ??
      (await find());
    return user ? session(ctx, user, record(body.device)) : wrongDetails();
  }
  const user = await find();
  const hash = user ? await ctx.store.getHostedUserPassword(ctx.app.id, user.id) : null;
  if (!(await verifyPassword(hash, password)) || !user) return wrongDetails();
  return session(ctx, user, record(body.device));
}

/** 118 Signs out the account's other phones (after its password changed). */
async function signOutOtherDevices(ctx: HostedContext, userId: number, keepDeviceId: string | null): Promise<void> {
  for (const device of await ctx.store.listHostedDevices(ctx.app.id, userId)) {
    if (device.deviceId !== keepDeviceId) await ctx.store.deleteHostedDevice(ctx.app.id, device.id);
  }
}

/**
 * 118 A forgotten password: after `POST /auth/otp/verify` with `purpose:
 * reset`, the token sets a new password and signs this phone in; the
 * account's other phones are signed out.
 */
async function resetPassword(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  if (!passwordSignIn(ctx.app)) return error(403, "method_not_allowed", "This app doesn't use passwords.");
  const wait = await limited(ctx, HOSTED_LIMITS.verifyIp, ctx.ip);
  if (wait) return wait;
  const hash = sha256Hex(text(body.reset_token, 100));
  const challenge = await ctx.store.getHostedChallenge(hash);
  if (!challenge || challenge.appId !== ctx.app.id || challenge.kind !== "reset" || challenge.expiresAt <= ctx.now) {
    return error(400, "code_expired", "Your verification has expired. Please start again.");
  }
  const user = challenge.email ? await ctx.store.getHostedEmailUser(ctx.app.id, challenge.email) : await ctx.store.getHostedUserByPhone(ctx.app.id, challenge.phone!);
  if (!user) return error(400, "code_expired", "Your verification has expired. Please start again.");
  const password = typeof body.password === "string" ? body.password : "";
  const problem = passwordProblem(password, [user.email, user.phone, user.username]);
  if (problem) return error(400, "weak_password", problem);
  const device = deviceInput(body.device);
  if (!device) return error(400, "invalid_device", "Device details are missing.");
  await ctx.store.setHostedUserPassword(ctx.app.id, user.id, await hashPassword(password), ctx.now);
  await ctx.store.deleteHostedChallenge(hash);
  await signOutOtherDevices(ctx, user.id, device.id);
  return session(ctx, user, record(body.device));
}

/** 118 A signed-in person changes their password with the current one; their other phones are signed out. */
async function changePassword(ctx: HostedContext, s: Session, body: Record<string, unknown>): Promise<HostedResult> {
  if (!passwordSignIn(ctx.app)) return error(403, "method_not_allowed", "This app doesn't use passwords.");
  const wait = await limited(ctx, HOSTED_LIMITS.passwordAccount, `user:${s.user.id}`);
  if (wait) return wait;
  const hash = await ctx.store.getHostedUserPassword(ctx.app.id, s.user.id);
  if (!hash) return error(400, "no_password", "You don't have a password yet. Sign out and use “Forgot password” to set one.");
  const current = typeof body.current_password === "string" ? body.current_password.slice(0, 4096) : "";
  if (!(await verifyPassword(hash, current))) return error(400, "invalid_credentials", "Your current password is not correct.");
  const password = typeof body.password === "string" ? body.password : "";
  const problem = passwordProblem(password, [s.user.email, s.user.phone, s.user.username]);
  if (problem) return error(400, "weak_password", problem);
  await ctx.store.setHostedUserPassword(ctx.app.id, s.user.id, await hashPassword(password), ctx.now);
  await signOutOtherDevices(ctx, s.user.id, s.device.deviceId);
  return noContent;
}

interface DeviceFields {
  id: string;
  platform: "android" | "ios";
  name: string;
  appVersion: string;
}

function deviceInput(value: unknown): DeviceFields | null {
  const device = record(value);
  const id = text(device.id, 64);
  const platform = device.platform;
  if (!id || (platform !== "android" && platform !== "ios")) return null;
  return { id, platform, name: text(device.name, 100), appVersion: text(device.app_version, 20) };
}

/** 104.8.2 The Yallapp Courier device a company session is opened from, with its push token. */
export interface CourierHubDevice {
  id: string;
  pushToken: string | null;
  pushProvider: PushProvider;
}

/** 104.8.2 A company session opened from Yallapp Courier: a courier's phone, with Yallapp Courier's push token. */
function hubFields(hub: CourierHubDevice | null) {
  if (!hub) return {};
  return { courierDeviceId: hub.id, appRole: "courier" as const, ...(hub.pushToken ? { pushToken: hub.pushToken, pushProvider: hub.pushProvider } : {}) };
}

/**
 * Signs a customer in on a device: registers it within the device limit and issues tokens.
 * 104.8.2 `hub`: Yallapp Courier opens the session for a courier of the company (lib/courier-hub).
 */
async function session(ctx: HostedContext, user: HostedUser, rawDevice: Record<string, unknown>, hub: CourierHubDevice | null = null): Promise<HostedResult> {
  const input = deviceInput(rawDevice);
  if (!input) return error(400, "invalid_device", "Device details are missing.");
  // 104.8.2 A token moves with the install: forget Yallapp Courier's on the company's other devices first.
  if (hub?.pushToken) await ctx.store.clearHostedPushToken(ctx.app.id, hub.pushToken);
  let device = await ctx.store.findHostedDevice(ctx.app.id, user.id, input.id);
  if (device) {
    await ctx.store.updateHostedDevice(ctx.app.id, device.id, {
      platform: input.platform,
      name: input.name,
      appVersion: input.appVersion,
      lastSeenAt: ctx.now,
      ...(ctx.country ? { country: ctx.country } : {}),
      ...hubFields(hub),
    });
  } else {
    // 16 The shared demo account is on every visitor's phone.
    const limit = ctx.app.demo ? 0 : hostedSettings(ctx.app).deviceLimit;
    const devices = limit > 0 ? await ctx.store.listHostedDevices(ctx.app.id, user.id) : [];
    if (limit > 0 && devices.length >= limit) {
      // 38 The store review account is never locked out (reviewers and the
      // owner's previews each sign in on new devices): its oldest are signed out.
      if (!isReviewUser(hostedSettings(ctx.app), user)) {
        return error(
          403,
          "device_limit_reached",
          "This account is already signed in on the maximum number of devices. Sign out on another device or contact support.",
        );
      }
      const oldest = [...devices].sort((a, b) => a.lastSeenAt.getTime() - b.lastSeenAt.getTime());
      for (const old of oldest.slice(0, devices.length - limit + 1)) await ctx.store.deleteHostedDevice(ctx.app.id, old.id);
    }
    device = {
      id: newId(),
      appId: ctx.app.id,
      userId: user.id,
      deviceId: input.id,
      platform: input.platform,
      name: input.name,
      appVersion: input.appVersion,
      pushToken: null,
      pushPreferences: null,
      language: null,
      country: ctx.country ?? null,
      createdAt: ctx.now,
      lastSeenAt: ctx.now,
      ...hubFields(hub),
    };
    await ctx.store.createHostedDevice(device);
  }
  return ok({ ...(await issueTokens(ctx, user, device.id)), user: await meJson(ctx, user) });
}

/**
 * 104.8.2 `POST /companies/{app_id}/session` of Yallapp Courier (lib/courier-hub):
 * the company's hosted session, as `POST /auth/otp/verify` answers it, for the
 * courier's account at the company, on a device marked as Yallapp Courier's.
 */
export async function courierHubSession(ctx: HostedContext, user: HostedUser, rawDevice: Record<string, unknown>, hub: CourierHubDevice): Promise<HostedResult> {
  return session(ctx, user, rawDevice, hub);
}

/** 104.8.2 A session Yallapp Courier opened ends at its next call once the company left Yallapp Courier or paused or removed the courier. */
async function hubSessionEnded(ctx: HostedContext, user: HostedUser, device: HostedDevice): Promise<boolean> {
  if (!device.courierDeviceId) return false;
  if ((await hubCourierAt({ store: ctx.store, app: ctx.app, plan: ctx.plan ?? null, now: ctx.now }, user)) === "ok") return false;
  await ctx.store.deleteHostedDevice(ctx.app.id, device.id);
  return true;
}

async function issueTokens(ctx: HostedContext, user: HostedUser, deviceRowId: string) {
  const userId = user.id;
  const nowSeconds = Math.floor(ctx.now.getTime() / 1000);
  const refreshToken = randomToken(48);
  await ctx.store.createHostedRefreshToken({
    tokenHash: sha256Hex(refreshToken),
    appId: ctx.app.id,
    userId,
    deviceRowId,
    expiresAt: new Date(ctx.now.getTime() + REFRESH_TTL_DAYS * 86_400_000),
    createdAt: ctx.now,
  });
  const exp = nowSeconds + ACCESS_TTL_SECONDS;
  return {
    // 34 An app on its own API gets ES256 tokens its API can check; the hosted API's own stay HS256.
    access_token: signsForOwnApi(ctx)
      ? await ctx.yallappSignIn!.sign({ sub: String(userId), did: deviceRowId, ...personClaims(user), iat: nowSeconds, exp })
      : encodeJwt({ aud: ctx.app.id, sub: userId, did: deviceRowId, iat: nowSeconds, exp }, ctx.secret),
    refresh_token: refreshToken,
    expires_in: ACCESS_TTL_SECONDS,
  };
}

async function refresh(ctx: HostedContext, body: Record<string, unknown>): Promise<HostedResult> {
  const value = text(body.refresh_token, 200);
  const token = value ? await ctx.store.takeHostedRefreshToken(sha256Hex(value)) : null;
  if (!token || token.appId !== ctx.app.id || token.expiresAt <= ctx.now) return unauthorized();
  const device = await ctx.store.getHostedDevice(ctx.app.id, token.deviceRowId);
  if (!device || device.userId !== token.userId) return unauthorized();
  // 34 The new access token carries the person's current name, phone and email.
  const user = await ctx.store.getHostedUser(ctx.app.id, token.userId);
  if (!user || (await hubSessionEnded(ctx, user, device))) return unauthorized();
  await ctx.store.updateHostedDevice(ctx.app.id, device.id, { lastSeenAt: ctx.now, ...(ctx.country ? { country: ctx.country } : {}) });
  return ok(await issueTokens(ctx, user, device.id));
}

/** 34 Whether this app's tokens are the ES256 ones of Yallapp's sign-in for an own API. */
function signsForOwnApi(ctx: HostedContext): boolean {
  return yallappSignsIn(ctx.app) && Boolean(ctx.yallappSignIn);
}

/** The signed-in person and device: `sub` and `did` of a valid token. */
async function tokenSubject(ctx: HostedContext, token: string): Promise<{ userId: number; deviceRowId: string } | null> {
  if (signsForOwnApi(ctx)) {
    const claims = await ctx.yallappSignIn!.verify(token);
    // A test token (no device) works only on the client's API.
    const userId = claims ? Number(claims.sub) : NaN;
    return claims && typeof claims.did === "string" && Number.isSafeInteger(userId) ? { userId, deviceRowId: claims.did } : null;
  }
  const claims = decodeJwt(token, ctx.secret, ctx.app.id, Math.floor(ctx.now.getTime() / 1000));
  return claims ? { userId: claims.sub, deviceRowId: claims.did } : null;
}

async function authenticate(ctx: HostedContext, token: string | null): Promise<Session | null> {
  if (!token) return null;
  const subject = await tokenSubject(ctx, token);
  if (!subject) return null;
  const device = await ctx.store.getHostedDevice(ctx.app.id, subject.deviceRowId);
  if (!device || device.userId !== subject.userId) return null;
  const user = await ctx.store.getHostedUser(ctx.app.id, subject.userId);
  return user && !(await hubSessionEnded(ctx, user, device)) ? { user, device } : null;
}

// Account

/**
 * 104 The signed-in person with their roles: in delivery apps, `courier` for the company's active couriers.
 * 104.7 The store review account is one too, so reviewers see the courier's screens.
 */
async function meJson(ctx: HostedContext, user: HostedUser) {
  const kind = ctx.app.connector?.kind;
  // 105.3 In academies with many teachers, `teacher` for the academy's active teachers.
  if (kind === "courses") return teachersOn(ctx.app, ctx.plan) && (await teacherOf(ctx.store, ctx.app, user, ctx.now)) ? { ...userJson(user), roles: ["teacher"] } : userJson(user);
  // 105.4 In schools, `student`, `parent` and `teacher` for the people the school added; 113.3 `staff` for its staff; 113.10 `bus` for a bus's crew.
  if (kind === "school") return { ...userJson(user), roles: schoolOn(ctx.app, ctx.plan) ? await schoolRolesOf(ctx, await schoolMemberOf(ctx.store, ctx.app, user, ctx.now)) : [] };
  // 105.2 In ride apps, `driver` for the company's active drivers (and the store review account).
  if (kind === "rides") return { ...userJson(user), roles: (await isDriver({ store: ctx.store, app: ctx.app }, user, ctx.now)) ? ["driver"] : [] };
  if (kind !== "deliveries" && kind !== "restaurants") return userJson(user);
  const courier = (await ctx.store.findCourier(ctx.app.id, courierWho(user))) ?? (await reviewCourierFor(ctx.store, ctx.app, user, ctx.now));
  const roles = courier?.active ? ["courier"] : [];
  // 105.1 In food delivery apps, `restaurant` for an active restaurant's staff (and the store review account).
  if (kind === "restaurants" && (await worksAtRestaurant(ctx, user))) roles.push("restaurant");
  return { ...userJson(user), roles };
}

async function worksAtRestaurant(ctx: HostedContext, user: HostedUser): Promise<boolean> {
  const staff = await ctx.store.findRestaurantStaff(ctx.app.id, courierWho(user));
  if (staff?.active) return (await ctx.store.getRestaurant(ctx.app.id, staff.restaurantId))?.active === true;
  return (await reviewRestaurantFor(ctx.store, ctx.app, user)) !== null;
}

export function userJson(user: HostedUser) {
  return { id: user.id, name: user.name, phone: user.phone, email: user.email, city: user.city, avatar_url: null, ...(user.username ? { username: user.username } : {}) };
}

async function updateMe(ctx: HostedContext, s: Session, body: Record<string, unknown>): Promise<HostedResult> {
  const patch: { name?: string; email?: string | null; city?: string | null } = {};
  if ("name" in body) {
    const name = text(body.name, 120);
    if (!name) return badRequest("Please enter your name.");
    patch.name = name;
  }
  if ("email" in body && s.user.phone === null) {
    // 18 An email account signs in with its address: it changes only by signing up again.
    if (normalizeEmail(body.email) !== s.user.email) return badRequest("You sign in with this email address, so it can't be changed here.");
  } else if ("email" in body) {
    const email = text(body.email, 191);
    if (email && !EMAIL.test(email)) return badRequest("Please enter a valid email address.");
    patch.email = email || null;
  }
  if ("city" in body) patch.city = text(body.city, 120) || null;
  await ctx.store.updateHostedUser(ctx.app.id, s.user.id, patch, ctx.now);
  return ok(userJson({ ...s.user, ...patch }));
}

async function listDevices(ctx: HostedContext, s: Session): Promise<HostedResult> {
  // 16 A visitor of a demo app sees only their own phone, not the other visitors'.
  const devices = ctx.app.demo ? [s.device] : await ctx.store.listHostedDevices(ctx.app.id, s.user.id);
  return ok({
    items: devices.map((d) => ({
      id: d.id,
      platform: d.platform,
      name: d.name,
      last_seen_at: d.lastSeenAt.toISOString(),
      current: d.id === s.device.id,
    })),
    limit: ctx.app.demo ? 0 : hostedSettings(ctx.app).deviceLimit,
  });
}

async function removeDevice(ctx: HostedContext, s: Session, id: string): Promise<HostedResult> {
  const device = await ctx.store.getHostedDevice(ctx.app.id, id);
  if (!device || device.userId !== s.user.id || (ctx.app.demo && device.id !== s.device.id)) return error(404, "not_found", "Device not found.");
  await ctx.store.deleteHostedDevice(ctx.app.id, device.id);
  return noContent;
}

/** 85.1 A language tag as the app sends it: "ar", "tr", "en-GB". */
const LANGUAGE_TAG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

async function setPushToken(ctx: HostedContext, s: Session, body: Record<string, unknown>): Promise<HostedResult> {
  const token = text(body.token, 512);
  if (!token) return badRequest("The push token is missing.");
  const prefs = record(body.preferences);
  const preferences: Record<string, boolean> = {};
  for (const key of ["announcements", "new_lessons", "daily_reminder", "news", "donations", "orders"]) {
    if (typeof prefs[key] === "boolean") preferences[key] = prefs[key] as boolean;
  }
  // 36 Firebase (the default) or Huawei Push Kit, for phones without Google Play.
  // 136.21 Or an iPhone's APNs token, when the app sends iPhone pushes straight to Apple.
  const provider = body.provider ?? "fcm";
  if (provider === "apns" && !ctx.apns) return badRequest("This app sends iPhone pushes through Firebase: send the Firebase token.");
  if (provider !== "fcm" && provider !== "hms" && provider !== "apns") return badRequest("The push provider must be fcm, hms or apns.");
  // 85.1 The app's language on the phone (its first part: "ar" of "ar-EG"), for campaigns' audiences.
  const language = typeof body.language === "string" && LANGUAGE_TAG.test(body.language) ? body.language.split("-")[0]!.toLowerCase() : undefined;
  // 112.3 Which of the company's apps this is (the build's role): each gets its own pushes. Apps built before send none.
  if (body.role !== undefined && !(HOSTED_APP_ROLES as readonly unknown[]).includes(body.role)) return badRequest("The app's role must be customer, courier, driver, vendor or staff.");
  const appRole = body.role as HostedAppRole | undefined;
  // A token moves with the install: forget it on any other device first.
  await ctx.store.clearHostedPushToken(ctx.app.id, token);
  await ctx.store.updateHostedDevice(ctx.app.id, s.device.id, {
    pushToken: token,
    pushProvider: provider,
    pushPreferences: preferences,
    ...(language ? { language } : {}),
    ...(ctx.country ? { country: ctx.country } : {}),
    ...(appRole ? { appRole } : {}),
  });
  return noContent;
}

// Notifications

function pageParam(query: URLSearchParams, name: string, fallback: number, max: number): number {
  const value = Number.parseInt(query.get(name) ?? "", 10);
  return Number.isFinite(value) && value >= 1 ? Math.min(value, max) : fallback;
}

function numberOf(value: string | undefined): number | null {
  const n = Number(value);
  return value !== undefined && Number.isSafeInteger(n) ? n : null;
}

export function notificationJson(n: HostedNotification, readAt: Date | null) {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    // 23 Breaking news opens its article; 28 a change to an event opens the event; 29 a campaign update its campaign; 85.3 an automatic one says.
    type: n.data?.type ?? (n.articleId ? "article" : n.eventId ? "event" : n.campaignId ? "campaign_update" : "announcement"),
    course_id: numberOf(n.data?.course_id),
    lesson_id: numberOf(n.data?.lesson_id),
    question_id: null,
    ...(n.data?.appointment_id ? { appointment_id: numberOf(n.data.appointment_id) } : {}),
    ...(n.data?.event_id && !n.eventId ? { event_id: numberOf(n.data.event_id) } : {}),
    // 91.2 The order an order update opens.
    ...(n.data?.order_id ? { order_id: numberOf(n.data.order_id) } : {}),
    // 104 The shipment a shipment update or a courier's job opens.
    ...(n.data?.shipment_id ? { shipment_id: numberOf(n.data.shipment_id) } : {}),
    // 105.1 The food order, 105.2 the ride, 105.4 the student and the homework they open.
    ...(n.data?.food_order_id ? { food_order_id: numberOf(n.data.food_order_id) } : {}),
    ...(n.data?.ride_id ? { ride_id: numberOf(n.data.ride_id) } : {}),
    // 115.22 The marketplace order and the complaint they open.
    ...(n.data?.market_order_id ? { market_order_id: numberOf(n.data.market_order_id) } : {}),
    ...(n.data?.complaint_id ? { complaint_id: numberOf(n.data.complaint_id) } : {}),
    ...(n.data?.student_id ? { student_id: numberOf(n.data.student_id) } : {}),
    ...(n.data?.homework_id ? { homework_id: numberOf(n.data.homework_id) } : {}),
    // 112.5 The live class and the assignment they open.
    ...(n.data?.live_id ? { live_id: numberOf(n.data.live_id) } : {}),
    ...(n.data?.assignment_id ? { assignment_id: numberOf(n.data.assignment_id) } : {}),
    // 113.5 The teacher's report it opens.
    ...(n.data?.report_id ? { report_id: numberOf(n.data.report_id) } : {}),
    // 113.8 The exam and the behaviour note they are about.
    ...(n.data?.exam_id ? { exam_id: numberOf(n.data.exam_id) } : {}),
    ...(n.data?.note_id ? { note_id: numberOf(n.data.note_id) } : {}),
    // 113.4 The permission slip it opens.
    ...(n.data?.slip_id ? { slip_id: numberOf(n.data.slip_id) } : {}),
    // 126 The trip and the price alert they open.
    ...(n.data?.booking_id ? { booking_id: numberOf(n.data.booking_id) } : {}),
    ...(n.data?.alert_id ? { alert_id: numberOf(n.data.alert_id) } : {}),
    // 260 The showroom's rental, test drive, car offered or inquiry it opens.
    ...(n.data?.rental_id ? { rental_id: numberOf(n.data.rental_id) } : {}),
    ...(n.data?.test_drive_id ? { test_drive_id: numberOf(n.data.test_drive_id) } : {}),
    ...(n.data?.sell_request_id ? { sell_request_id: numberOf(n.data.sell_request_id) } : {}),
    ...(n.data?.inquiry_id ? { inquiry_id: numberOf(n.data.inquiry_id) } : {}),
    // 310 The visit or the contract a real estate company's update is about.
    ...(n.data?.viewing_id ? { viewing_id: numberOf(n.data.viewing_id) } : {}),
    ...(n.data?.contract_id ? { contract_id: numberOf(n.data.contract_id) } : {}),
    ...(n.data?.service_request_id ? { service_request_id: numberOf(n.data.service_request_id) } : {}),
    ...(n.data?.service_about ? { service_about: n.data.service_about } : {}),
    // 289.16 The group a group buying update is about, and what happened.
    ...(n.data?.group_id ? { group_id: numberOf(n.data.group_id) } : {}),
    ...(n.data?.group_event ? { group_event: n.data.group_event } : {}),
    ...(n.articleId ? { article_id: n.articleId } : {}),
    ...(n.eventId ? { event_id: n.eventId } : {}),
    ...(n.campaignId ? { campaign_id: n.campaignId } : {}),
    // 85.2 A campaign's link and picture.
    ...(n.link ? { link: n.link } : {}),
    ...(n.imageUrl ? { image_url: n.imageUrl } : {}),
    created_at: n.createdAt.toISOString(),
    read: readAt !== null && n.createdAt.getTime() <= readAt.getTime(),
  };
}

async function listNotifications(ctx: HostedContext, s: Session, query: URLSearchParams): Promise<HostedResult> {
  const page = pageParam(query, "page", 1, 10_000);
  const perPage = pageParam(query, "per_page", 20, 50);
  const since = new Date(ctx.now.getTime() - NOTIFICATION_DAYS * 86_400_000);
  const readAt = s.user.notificationsReadAt;
  const [list, unread] = await Promise.all([
    ctx.store.listHostedNotifications({ appId: ctx.app.id, userId: s.user.id, since, page, perPage }),
    ctx.store.countHostedNotificationsAfter({
      appId: ctx.app.id,
      userId: s.user.id,
      after: readAt && readAt > since ? readAt : new Date(since.getTime() - 1),
    }),
  ]);
  return ok({
    page,
    per_page: perPage,
    total: list.total,
    total_pages: Math.max(1, Math.ceil(list.total / perPage)),
    items: list.items.map((n) => notificationJson(n, readAt)),
    unread_count: unread,
  });
}
