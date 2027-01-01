import { shopFeaturesOn } from "../selling/shop-features";
import { isLang } from "@/i18n/config";
import { contextFor } from "./auth";
import { accountCountry } from "../account/country";
import { appLabel } from "../app/label";
import { chatAvailable } from "../chat/access";
import { planOfLicense } from "../entitlements";
import { kindOf } from "../app/kinds";
import { contactFrom, DEFAULT_CONTACT } from "../contact";
import type { App, OwnerDevice, OwnerPushPreferences } from "../data/types";
import { OWNER_PUSH_KINDS } from "../data/types";
import { appState, clientAccountState, daysUntil, type AccountState } from "../license/status";
import { getPlans, platformSetting } from "../settings/platform";
import { isPlan, type Plan, type PlanInfo } from "../plans";
import { isLifetimeEnd } from "../billing/periods";
import { loadUpdates, markRead } from "../updates";
import { readerOf, itemWords } from "../updates-view";
import { bellWords, dashboardTextFor } from "../dashboard-words";
import { bodyObject, invalid, notFound, OwnerError, type OwnerContext, type OwnerResult } from "./http";
import { allowedAreas, areasOf, teamCan } from "../team/permissions";
import { changesSiteOrders, sellsOnSite } from "./site-orders";
import { businessName } from "../team/service";
import { isPrimeLicense, ownerAreas, primeGiftOf } from "./sales";
import type { Collection } from "./content/types";
import { primeGiftActive } from "../admin/prime-gift";
import { accountManagerJson } from "./vip";
import { pushSoundsJson, readPushSounds } from "./push-sounds";

/**
 * 58 The account: who is signed in, their apps (with what each has, as the
 * dashboard's menu), their language, devices and push choices, and the
 * dashboard's bell ("Updates from Yallapp") with the same read state.
 */

/** Pending and suspended accounts see their state and nothing else, as the dashboard sends them to its waiting page. */
export function requireActive(ctx: OwnerContext): void {
  if (ctx.client.status === "active") return;
  if (ctx.client.status === "suspended") throw new OwnerError(403, "account_suspended", "Your account is suspended. Message Yallapp on WhatsApp.");
  throw new OwnerError(403, "account_pending", "Your account is waiting for activation. We'll tell you as soon as it's active.");
}

export function planSummary(plans: Record<Plan, PlanInfo>, license: { plan: string; expiresAt: Date } | null, now: Date) {
  if (!license || !isPlan(license.plan)) return null;
  // 133 A plan paid for life: `lifetime`, and its end date is a day no one reaches (show "For life", not the days).
  const lifetime = isLifetimeEnd(license.expiresAt);
  return { id: license.plan, name: plans[license.plan].name, expires_at: license.expiresAt.toISOString(), days_left: Math.max(0, daysUntil(license.expiresAt, now)), lifetime };
}

export function appStateOf(ctx: OwnerContext, app: App): AccountState {
  return appState(ctx.client, ctx.licenses.find((l) => l.appId === app.id) ?? null, ctx.deps.now);
}

/** `AppSummary` in docs/api/owner.yaml. */
export function appSummaryJson(ctx: OwnerContext, app: App, plans: Record<Plan, PlanInfo>, collectionsOf: (ctx: OwnerContext, app: App) => Collection[]) {
  // 60 What the app has and the person's role allows.
  const areas = allowedAreas(ownerAreas(ctx, app), ctx.access, app.id);
  const plan = planOfLicense(plans, ctx.licenses.find((l) => l.appId === app.id) ?? null, ctx.deps.now);
  const license = ctx.licenses.find((l) => l.appId === app.id) ?? null;
  const name = appLabel(app);
  return {
    id: app.id,
    name: ctx.k(name),
    type: app.appType,
    vertical: app.vertical ?? null,
    type_name: ctx.k(kindOf(app).name),
    backend: app.backend ?? null,
    state: appStateOf(ctx, app),
    icon_url: app.iconAssetId ? `${ctx.deps.baseUrl}/api/v1/assets/${app.iconAssetId}` : null,
    plan: planSummary(plans, license, ctx.deps.now),
    features: {
      orders: areas.orders,
      // 272 The website's WooCommerce orders (a WordPress app), for the people with Orders.
      site_orders: sellsOnSite(ctx, app) && teamCan(ctx.access, "orders", app.id),
      // 272.8 …and their status changes from here (the site's plugin 0.4.61 or later).
      site_orders_status: changesSiteOrders(ctx, app) && teamCan(ctx.access, "orders", app.id),
      kitchen: areas.kitchen,
      appointments: areas.appointments,
      events: areas.events,
      check_in: areas.checkIn,
      donations: areas.donations,
      products: areas.products,
      courses: areas.courses,
      articles: areas.articles,
      listings: areas.listings,
      inquiries: areas.inquiries,
      questions: areas.questions,
      reviews: areas.reviews,
      // 212 A store's product reviews with photos, and who waits for what and saved what (Catalog & content).
      product_reviews: shopFeaturesOn(app) && teamCan(ctx.access, "catalog", app.id),
      member_check_in: areas.memberCheckIn,
      // 77 The app's chat: its plan has it, it's on, and the person has the Chat area.
      chat: chatAvailable(app, planOfLicense(plans, license, ctx.deps.now)) && teamCan(ctx.access, "chat", app.id),
      app_users: areas.appUsers,
      notifications: areas.notifications,
      media: areas.media,
      analytics: areas.analytics,
      preview: areas.preview,
      builds: areas.builds,
      // 125 The Studio apps' tools, Prime (a Studio plan) and VIP (a plan with an account manager).
      food_orders: areas.foodOrders,
      restaurants: areas.restaurants,
      shipments: areas.shipments,
      rides: areas.rides,
      market: areas.market,
      school: areas.school,
      // 310 A real estate company's clients (Messages).
      realty: areas.realty,
      prime: areas.prime,
      vip: plan?.limits.accountManager === true,
      // 315 Something of what the app holds can be managed from here (`/content`).
      content: collectionsOf(ctx, app).length > 0,
    },
    // 132 Prime given by Yallapp as a gift (whatever the plan), while it lasts.
    prime_gift: (() => {
      const gift = primeGiftOf(ctx, app);
      return areas.prime && gift && primeGiftActive(gift, ctx.deps.now) && !isPrimeLicense(license, ctx.deps.now) ? { until: gift.until?.toISOString() ?? null } : null;
    })(),
    access: {
      role: ctx.access.role,
      areas: areasOf(ctx.access),
      license: teamCan(ctx.access, "billing", app.id),
      team: teamCan(ctx.access, "team", app.id),
      settings: teamCan(ctx.access, "settings", app.id),
    },
  };
}

/** 60 `Business` in docs/api/owner.yaml. */
async function businessesJson(ctx: OwnerContext, plans: Record<Plan, PlanInfo>) {
  const { store, now } = ctx.deps;
  return Promise.all(
    ctx.businesses.map(async (b) => {
      // 274.7 The business the phone works on is read already (`contextFor`).
      const here = b.client.id === ctx.client.id;
      const [apps, licenses] = here ? [ctx.apps, ctx.licenses] : await Promise.all([store.listAppsByClient(b.client.id), store.listLicensesByClient(b.client.id)]);
      const theirs = apps.filter((a) => b.access.appIds === null || b.access.role === "owner" || b.access.appIds.includes(a.id));
      const name = businessName(b.owner, theirs);
      return {
        id: b.client.id,
        name: name === "Untitled app" ? ctx.k(name) : name,
        role: b.access.role,
        state: clientAccountState(b.client, licenses, now),
        // 125 VIP: the business's account manager.
        account_manager: b.client.status === "active" ? await accountManagerJson(ctx, b.client, theirs, licenses, plans) : null,
      };
    }),
  );
}

export async function meJson(ctx: OwnerContext) {
  const { store, baseUrl } = ctx.deps;
  const active = ctx.client.status === "active";
  const [plans, contact, { collectionsOf }] = await Promise.all([getPlans(store), platformSetting(store, "contact"), import("./content/has")]);
  // 72, 294 The number for the account's country (Egypt's in Egypt, Türkiye's in Türkiye), and all of them for the help screen, which puts that one first.
  const support = contactFrom(contact?.value ?? DEFAULT_CONTACT, accountCountry(ctx.client));
  const businesses = await businessesJson(ctx, plans);
  return {
    user: { id: ctx.user.id, name: ctx.user.name, email: ctx.user.email, language: isLang(ctx.user.language) ? ctx.user.language : null },
    business: businesses.find((b) => b.id === ctx.client.id) ?? null,
    // 125 VIP: the current business's account manager, when one of the person's apps has one.
    account_manager: active ? await accountManagerJson(ctx, ctx.client, ctx.apps, ctx.licenses, plans) : null,
    businesses,
    account: {
      state: ctx.state,
      message: ctx.client.status === "suspended" ? ctx.k("Your account is suspended. Message Yallapp on WhatsApp.") : ctx.client.status === "pending" ? ctx.k("Your account is waiting for activation. We'll tell you as soon as it's active.") : null,
    },
    apps: active ? ctx.apps.map((app) => appSummaryJson(ctx, app, plans, collectionsOf)) : [],
    links: {
      dashboard: `${baseUrl}/dashboard`,
      support_whatsapp: support.whatsappUrl,
      support_whatsapp_egypt: support.lines.egypt.url,
      support_whatsapp_turkiye: support.lines.turkiye.url,
      support_whatsapp_international: support.lines.international.url,
      support_email: support.email,
    },
  };
}

export async function getMe(ctx: OwnerContext): Promise<OwnerResult> {
  return { status: 200, body: await meJson(ctx) };
}

/** 60 `PUT /me/business`: this device works on another business the person is on; its pushes follow. */
export async function setBusiness(ctx: OwnerContext): Promise<OwnerResult> {
  const id = bodyObject(ctx.req.body).business_id;
  if (typeof id !== "string" || !id) throw invalid({ business_id: "The request isn't valid." });
  if (!ctx.businesses.some((b) => b.client.id === id)) throw notFound();
  await ctx.deps.store.updateOwnerDevice(ctx.device.id, { clientId: id });
  const device = { ...ctx.device, clientId: id };
  const client = ctx.businesses.find((b) => b.client.id === id)!.client;
  const next = await contextFor(ctx.deps, ctx.req, ctx.user, client, device);
  return { status: 200, body: await meJson(next) };
}

/** `PUT /me/language`: the dashboard's own choice (`users.language`). */
export async function setLanguage(ctx: OwnerContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const language = body.language;
  if (!("language" in body) || (language !== null && !isLang(language))) throw invalid({ language: "Choose English, Arabic or Turkish." });
  await ctx.deps.store.updateUser(ctx.user.id, { language: language as string | null }, ctx.deps.now);
  const user = { ...ctx.user, language: language as string | null };
  const lang = isLang(language) ? language : ctx.lang;
  const words = dashboardTextFor(lang);
  const next: OwnerContext = { ...ctx, user, lang, t: words.t, k: words.k };
  return { status: 200, body: await meJson(next) };
}

function deviceJson(device: OwnerDevice, current: string) {
  return {
    id: device.id,
    name: device.name,
    platform: device.platform,
    app_version: device.appVersion,
    created_at: device.createdAt.toISOString(),
    last_seen_at: device.lastSeenAt.toISOString(),
    current: device.id === current,
    push: Boolean(device.pushToken),
  };
}

export async function listDevices(ctx: OwnerContext): Promise<OwnerResult> {
  const devices = await ctx.deps.store.listOwnerDevices(ctx.user.id);
  return { status: 200, body: { items: devices.map((d) => deviceJson(d, ctx.device.id)) } };
}

export async function signOutDevice(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  if (!(await ctx.deps.store.deleteOwnerDevice(ctx.user.id, params.device_id ?? ""))) throw notFound();
  return { status: 204 };
}

export async function signOut(ctx: OwnerContext): Promise<OwnerResult> {
  await ctx.deps.store.deleteOwnerDevice(ctx.user.id, ctx.device.id);
  return { status: 204 };
}

export async function signOutAll(ctx: OwnerContext): Promise<OwnerResult> {
  await ctx.deps.store.deleteOwnerDevices(ctx.user.id);
  return { status: 204 };
}

export async function setPushToken(ctx: OwnerContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const provider = body.provider ?? "fcm";
  if (!token || token.length > 512 || /\s/.test(token)) throw invalid({ token: "Send the phone's push token." });
  if (provider !== "fcm" && provider !== "hms") throw invalid({ provider: "The request isn't valid." });
  // A token belongs to one phone: another device (another account signed in on it before) stops getting its pushes.
  await ctx.deps.store.clearOwnerPushToken(token, ctx.device.id);
  // 301 The team's news on this phone was someone else's (this person's own stays).
  await ctx.deps.staff?.clearPushToken(token, ctx.user.id);
  await ctx.deps.store.updateOwnerDevice(ctx.device.id, { pushToken: token, pushProvider: provider });
  return { status: 204 };
}

export async function deletePushToken(ctx: OwnerContext): Promise<OwnerResult> {
  await ctx.deps.store.updateOwnerDevice(ctx.device.id, { pushToken: null });
  return { status: 204 };
}

export function preferencesJson(saved: OwnerPushPreferences | null): Record<string, boolean> {
  return Object.fromEntries(OWNER_PUSH_KINDS.map((kind) => [kind, saved?.[kind] !== false]));
}

export async function getPushPreferences(ctx: OwnerContext): Promise<OwnerResult> {
  return { status: 200, body: preferencesJson(ctx.device.pushPreferences) };
}

export async function setPushPreferences(ctx: OwnerContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const next: OwnerPushPreferences = { ...(ctx.device.pushPreferences ?? {}) };
  for (const [kind, value] of Object.entries(body)) {
    if (!(OWNER_PUSH_KINDS as readonly string[]).includes(kind) || typeof value !== "boolean") throw invalid({ [kind]: "Send true or false for each kind of notification." });
    next[kind as keyof OwnerPushPreferences] = value;
  }
  await ctx.deps.store.updateOwnerDevice(ctx.device.id, { pushPreferences: next });
  return { status: 200, body: preferencesJson(next) };
}

/** 207 This phone's ringtones (Settings › Ringtones); `saved: false` until it chose. */
export async function getPushSounds(ctx: OwnerContext): Promise<OwnerResult> {
  return { status: 200, body: pushSoundsJson(ctx.device.pushSounds ?? null) };
}

/** 207 Saves this phone's ringtones (only the fields sent change); from then on its pushes carry them. */
export async function setPushSounds(ctx: OwnerContext): Promise<OwnerResult> {
  const read = readPushSounds(bodyObject(ctx.req.body), ctx.device.pushSounds ?? null);
  if (!read.ok) throw invalid({ [read.field]: read.error });
  await ctx.deps.store.updateOwnerDevice(ctx.device.id, { pushSounds: read.value });
  return { status: 200, body: pushSoundsJson(read.value) };
}

// 57 The bell: "Updates from Yallapp"

async function updatesOf(ctx: OwnerContext) {
  // 60 The person reads for themselves, and sees what their role on the team allows.
  return loadUpdates(
    ctx.deps.store,
    readerOf({ user: ctx.user, staff: null, member: null, access: ctx.access, client: ctx.client, apps: ctx.apps, account: ctx.state, licenses: ctx.licenses }, ctx.lang),
    ctx.deps.now,
  );
}

export async function listUpdates(ctx: OwnerContext): Promise<OwnerResult> {
  const updates = await updatesOf(ctx);
  const words = bellWords(dashboardTextFor(ctx.lang));
  return {
    status: 200,
    body: {
      unread: updates.unread,
      items: updates.all.map((item) => {
        const text = itemWords(item, words);
        return {
          key: item.key,
          kind: item.kind,
          kind_label: words.kind(item.kind),
          title: text.title,
          body: text.body,
          summary: text.summary,
          link: item.linkUrl ? new URL(item.linkUrl, ctx.deps.baseUrl).toString() : null,
          link_label: text.linkLabel,
          app_name: item.app,
          at: item.at.toISOString(),
          unread: item.unread,
          current: item.current,
        };
      }),
    },
  };
}

export async function markUpdates(ctx: OwnerContext): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const keys = body.keys;
  if (keys !== undefined && (!Array.isArray(keys) || keys.length > 200)) throw invalid({ keys: "The request isn't valid." });
  const updates = await updatesOf(ctx);
  const wanted = body.all === true ? updates.current.map((item) => item.key) : ((keys as unknown[] | undefined) ?? []);
  // Only what is listed for this account; other keys are ignored.
  const listed = new Set(updates.all.map((item) => item.key));
  await markRead(ctx.deps.store, ctx.user.id, wanted.filter((key) => typeof key === "string" && listed.has(key)), ctx.deps.now);
  const after = await updatesOf(ctx);
  return { status: 200, body: { unread: after.unread } };
}

