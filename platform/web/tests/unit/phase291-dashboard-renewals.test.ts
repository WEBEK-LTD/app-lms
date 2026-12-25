import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages, getDashT, knownTranslator } from "@/i18n/dashboard";
import { cleanAddon } from "@/lib/addons/catalog";
import { remindEndingAddons } from "@/lib/addons/notify";
import { newAppAddon } from "@/lib/addons/payment";
import type { AppAddon } from "@/lib/addons/types";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { LIFETIME_END, type PeriodKey } from "@/lib/billing/periods";
import { NEXT_PLAN_PAID_ERROR, PLAN_CHANGED_ERROR, scheduledIsPaid } from "@/lib/billing/plan-change";
import { offerFor } from "@/lib/billing/prices";
import { addonRenewal, planRunsUntil, renewalPayPath, renewalRows, renewsItself } from "@/lib/billing/renewal-rows";
import { newId } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Client, License, PlanPayment, User, YallappSubscription } from "@/lib/data/types";
import { appState } from "@/lib/license/status";
import { remindLicense } from "@/lib/notices";
import { formatDate } from "@/components/ui";
import { PLAN_INFO, planPriceOf, type Plan } from "@/lib/plans";
import { clearPlatformSettingsCache, getPlans } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { days, KEY, NOW, setupClient } from "./helpers";
import { fakePaypalBilling, fakeStripeBilling, PERIOD_END, saveAccounts, settle, startPaying, STRIPE } from "./phase291-fakes";

/**
 * 291.12 What the dashboard says and offers about renewals: "it runs until"
 * is what the app really has; nothing is paid by hand on top of a renewal
 * that works; one that failed has where to pay it; one being stopped has
 * nothing left to press; a lower plan scheduled over a renewal says it is the
 * client's to pay; one paid already can't be cancelled, and the page says
 * what each payment does to it; and an app that came from another account
 * never shows, or is kept quiet by, the old owner's renewals.
 */

const state: { store: MemoryStore; clientId: string; appId: string | null; staff: User | null } = { store: null as never, clientId: "", appId: null, staff: null };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

/** The signed-in owner on the app chosen (or someone of our team in their account), read from the store as the real session does. */
async function contextNow() {
  const client = (await state.store.getClientById(state.clientId))!;
  const user = (await state.store.getUserById(client.userId))!;
  const apps = await state.store.listAppsByClient(client.id);
  const app = apps.find((a) => a.id === state.appId) ?? null;
  const licenses = await state.store.listLicensesByClient(client.id);
  const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
  const now = appState(client, license, new Date());
  return { user, client, app, apps, license, licenses, state: now, account: now, staff: state.staff, member: null, access: OWNER_ACCESS, businesses: [], agency: null };
}

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  clientFor: () => contextNow(),
  requireClient: () => contextNow(),
  getCurrentUser: async () => null,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => Buffer.alloc(32, 7) }));
// The overview's other notices are drawn on the server on their own.
vi.mock("@/components/announcements", () => ({ AnnouncementBanner: () => null }));
vi.mock("@/components/owner-notices", () => ({ OwnerNotices: () => null }));
vi.mock("@/components/two-step-settings", () => ({ TwoStepRecommendation: () => null }));
vi.mock("@/components/app-deletion", () => ({ AppDeletedNotice: () => null }));
vi.mock("@/components/samples", () => ({ AllSamples: () => null }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
/** The emails sent: 298 the cancelled subscription's. */
const mails: { key: string; to: string; values: Record<string, string> }[] = [];
vi.mock("@/lib/email/send", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/email/send")>()),
  sendTemplate: async (key: string, to: string, values: Record<string, string>) => void mails.push({ key, to, values }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { scheduleDowngradeAction, cancelScheduledPlanAction, payPlanAction, checkCouponAction } = await import("@/app/actions/billing");
const { stopRenewingAction, resumeRenewingAction, changeCardAction } = await import("@/app/actions/subscriptions");
const { default: LicensePage } = await import("@/app/dashboard/license/page");
const { default: AddonsPage } = await import("@/app/dashboard/addons/page");
const { default: OverviewPage } = await import("@/app/dashboard/page");

function subscription(over: Partial<YallappSubscription> & Pick<YallappSubscription, "clientId" | "appId">): YallappSubscription {
  return {
    id: newId(),
    provider: "stripe",
    providerRef: `sub_${newId()}`,
    customerRef: "cus_1",
    firstPaymentId: newId(),
    purpose: "plan",
    plan: "pro",
    appAddonId: null,
    months: 1,
    amountCents: 4000,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: days(20),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    stopAskedAt: null,
    sandbox: true,
    createdAt: NOW,
    updatedAt: NOW,
    ...over,
  };
}

const PAGES_10 = cleanAddon({
  id: "pages-10",
  kind: "quantity",
  icon: "layers",
  en: { name: "+10 pages", description: "Ten more pages in your app." },
  limit: "pages",
  amount: 10,
  prices: { "1": { on: true, egpCents: 5000, usdCents: 100 }, "12": { on: true, egpCents: 50000, usdCents: 1000 } },
  rule: { family: "both", belowTop: false, plans: null },
  repeatable: true,
  active: true,
  order: 1,
})!;

/** One Pro is sold: its storage has a limit (its pages have none). */
const STORAGE_10 = cleanAddon({ ...PAGES_10, id: "storage-10", icon: "photo_library", en: { name: "+10 GB", description: "Ten more gigabytes." }, limit: "storageGb" })!;

/** Ada's app on Pro until 23 days from now (the paid month ends in 20), Yallapp's Stripe and PayPal on (test keys, and Ada one of the accounts that pay with them), priced plans and an add-on. */
async function ada(options: { plan?: Plan; activeUntil?: Date } = {}) {
  const { store, user, client } = await setupClient({ activate: false });
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour" };
  await store.createApp(app);
  await activateClient(store, { clientId: client.id, appId: app.id, plan: options.plan ?? "pro", activeUntil: options.activeUntil ?? days(23), paymentNote: "" }, KEY, NOW);
  await saveAccounts(store);
  await store.setPlatformSetting("paymentTesters", { emails: [user.email] }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: ["stripe", "paypal"] as never }, "admin", NOW);
  const priced = (cents: number) => ({ priceCents: cents * 50, usdCents: cents, onRequest: false, billingMonths: 1 });
  await store.setPlatformSetting("plans", { growth: priced(2000), pro: priced(4000) } as never, "admin", NOW);
  await store.setPlatformSetting("addons", { addons: [PAGES_10] } as never, "admin", NOW);
  clearPlatformSettingsCache();
  Object.assign(state, { store, clientId: client.id, appId: app.id, staff: null });
  return { store, user, client, app };
}

/** The account the app came from: another client of ours, whose card used to renew it. */
async function oldOwner(store: MemoryStore): Promise<Client> {
  const user = await store.createUser({ email: "old@academy.test", name: "Omar", passwordHash: null, now: NOW });
  return store.createClient({ userId: user.id, whatsapp: "+201000000002", siteUrl: "", now: NOW });
}

const licenseNow = async (): Promise<License> => (await state.store.getLicenseForApp(state.clientId, state.appId))!;

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function redirectOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Redirected) return error.url;
    throw error;
  }
  throw new Error("no redirect");
}

/** A dashboard page as the client sees it, in English. */
async function html(page: (props: never) => Promise<ReactElement>, query: Record<string, string> = {}): Promise<string> {
  const element = await page({ searchParams: Promise.resolve(query), params: Promise.resolve({}) } as never);
  const props: ComponentProps<typeof DashboardI18n> = { lang: "en", messages: dashboardMessages("en"), knownEnglish: {}, children: element };
  return renderToStaticMarkup(createElement(DashboardI18n, props));
}

/** What a screen reader says: the text, without the icons. */
const words = (markup: string) =>
  markup
    .replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .replace(/ (?=[.,:])/g, "")
    .trim();
/** The rows of the Plan page's renewals: their state with their words and links. */
const renewalRowsIn = (markup: string) =>
  [...markup.matchAll(/<li data-renewal="(\w+)"[\s\S]*?<\/li>/g)].map((m) => ({ state: m[1], text: words(m[0]), links: [...m[0].matchAll(/href="([^"]+)"/g)].map((l) => l[1]!.replaceAll("&amp;", "&")) }));
/** 298 The plan's own subscription at the top of the Plan page: how it stands, its words, its links and its buttons' forms. */
const planLineIn = (markup: string) => {
  const from = markup.indexOf('<div id="subscription"');
  if (from < 0) return null;
  // To its own closing tag.
  let depth = 0;
  const end = [...markup.slice(from).matchAll(/<(\/?)div\b[^>]*>/g)].find((m) => (depth += m[1] ? -1 : 1) === 0)!;
  const line = markup.slice(from, from + end.index);
  // The confirmation is in a dialog, closed.
  const shown = line.replace(/<dialog[\s\S]*?<\/dialog>/g, " ");
  return { state: /data-plan-subscription="(\w+)"/.exec(line)![1], text: words(shown), links: [...shown.matchAll(/href="([^"]+)"/g)].map((l) => l[1]!.replaceAll("&amp;", "&")), asks: words([...line.matchAll(/<dialog[\s\S]*?<\/dialog>/g)].map((m) => m[0]).join(" ")) };
};
const callouts = (markup: string) => [...markup.matchAll(/<div role="(?:status|alert)"[\s\S]*?<\/div>/g)].map((m) => words(m[0]));

beforeEach(() => {
  mails.length = 0;
  clearPlatformSettingsCache();
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  clearPlatformSettingsCache();
});

describe("291.12 how a renewal stands (renewal-rows.ts)", () => {
  const license = (over: Partial<License> = {}) => ({ plan: "pro", expiresAt: days(23), nextPlan: null, nextPlanAt: null, ...over }) as License;
  const sub = (over: Partial<YallappSubscription> = {}) => subscription({ clientId: "c1", appId: "a1", ...over });
  const states = (subs: YallappSubscription[], l: License | null, addons: AppAddon[] = []) => renewalRows(subs, { license: l, addons }, NOW).map((r) => r.state);

  it("renews on its own only while nothing failed and nobody asked to stop it", () => {
    expect(renewsItself(sub())).toBe(true);
    for (const over of [{ status: "past_due" }, { status: "canceled" }, { status: "incomplete" }, { cancelAtPeriodEnd: true }, { stopAskedAt: NOW }] as Partial<YallappSubscription>[]) {
      expect(renewsItself(sub(over)), JSON.stringify(over)).toBe(false);
    }
  });

  it("a plan runs until the day a lower one starts, or the license's end", () => {
    expect(planRunsUntil(license(), "pro", NOW)).toEqual(days(23));
    expect(planRunsUntil(license({ expiresAt: LIFETIME_END }), "pro", NOW)).toEqual(LIFETIME_END);
    // On another plan, over, or never activated: nothing of it is left.
    expect(planRunsUntil(license(), "growth", NOW)).toBeNull();
    expect(planRunsUntil(license({ expiresAt: days(-1) }), "pro", NOW)).toBeNull();
    expect(planRunsUntil(null, "pro", NOW)).toBeNull();
    // A lower plan scheduled and not paid: the license ends on its day.
    const unpaid = license({ nextPlan: "growth", nextPlanAt: days(23) });
    expect(scheduledIsPaid(unpaid, { at: days(23) })).toBe(false);
    expect(planRunsUntil(unpaid, "pro", NOW)).toEqual(days(23));
    expect(planRunsUntil(unpaid, "growth", NOW)).toBeNull();
    // Paid already: Pro to its day, Growth to the end.
    const paid = license({ nextPlan: "growth", nextPlanAt: days(23), expiresAt: days(54) });
    expect(scheduledIsPaid(paid, { at: days(23) })).toBe(true);
    expect(planRunsUntil(paid, "pro", NOW)).toEqual(days(23));
    expect(planRunsUntil(paid, "growth", NOW)).toEqual(days(54));
    // Its day came: the app is on Growth, before the daily job writes it.
    expect(planRunsUntil(license({ nextPlan: "growth", nextPlanAt: days(-1), expiresAt: days(30) }), "growth", NOW)).toEqual(days(30));
  });

  it("says when it is charged, that it failed, that it is being stopped, or until when it runs", () => {
    expect(states([sub()], license())).toEqual([{ kind: "renews", on: days(20) }]);
    // Not said by the gateway, or the charge is on its way.
    expect(states([sub({ currentPeriodEnd: null }), sub({ currentPeriodEnd: days(-1) })], license())).toEqual([
      { kind: "renews", on: null },
      { kind: "renews", on: null },
    ]);
    expect(states([sub({ status: "past_due", payUrl: "https://invoice.stripe.test/in_1" })], license())).toEqual([{ kind: "failed", payUrl: "https://invoice.stripe.test/in_1" }]);
    expect(states([sub({ status: "past_due", provider: "paypal" })], license())).toEqual([{ kind: "failed", payUrl: null }]);
    // Asked to stop: nothing to pay any more, even after a failure.
    expect(states([sub({ stopAskedAt: NOW }), sub({ status: "past_due", stopAskedAt: NOW })], license())).toEqual([{ kind: "stopping" }, { kind: "stopping" }]);
    // The license's end, three days past the gateway's period.
    expect(states([sub({ cancelAtPeriodEnd: true })], license())).toEqual([{ kind: "stopped", until: days(23), replaced: false }]);
    expect(states([sub({ status: "canceled", cancelAtPeriodEnd: true, provider: "paypal" })], license({ expiresAt: LIFETIME_END }))).toEqual([{ kind: "stopped", until: LIFETIME_END, replaced: false }]);
    expect(states([sub({ cancelAtPeriodEnd: true })], license({ expiresAt: days(-2) }))).toEqual([{ kind: "stopped", until: null, replaced: false }]);
  });

  it("one a newer plan or payment took over says so, not a date", () => {
    // Up to Business: the Pro renewal is over, and the app isn't on Pro.
    expect(states([sub({ plan: "business" }), sub({ cancelAtPeriodEnd: true })], license({ plan: "business" }))).toEqual([
      { kind: "renews", on: days(20) },
      { kind: "stopped", until: null, replaced: true },
    ]);
    // The same plan by the year now.
    expect(states([sub({ months: 12, currentPeriodEnd: days(365) }), sub({ cancelAtPeriodEnd: true })], license({ expiresAt: days(390) }))[1]).toEqual({ kind: "stopped", until: days(390), replaced: true });
    // Down to Growth, paid: Pro still runs to its day.
    expect(states([sub({ plan: "growth" }), sub({ cancelAtPeriodEnd: true })], license({ nextPlan: "growth", nextPlanAt: days(23), expiresAt: days(54) }))[1]).toEqual({ kind: "stopped", until: days(23), replaced: false });
    // What replaced it is itself being stopped: both run to the end.
    expect(states([sub({ stopAskedAt: NOW }), sub({ cancelAtPeriodEnd: true })], license())[1]).toEqual({ kind: "stopped", until: days(23), replaced: false });
  });

  it("an add-on runs until its own end", () => {
    const make = (id: string, over: Partial<AppAddon>) => ({ ...newAppAddon({ client: { id: "c1" }, appId: "a1", addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id, ...over });
    const addons = [make("ends", { activeUntil: days(8) }), make("life", { activeUntil: LIFETIME_END }), make("ended", { status: "cancelled", activeUntil: days(8) }), make("renews", { activeUntil: days(34) })];
    const of = (appAddonId: string | null, over: Partial<YallappSubscription> = {}) => sub({ purpose: "addon", plan: null, appAddonId, ...over });
    const rows = renewalRows([of("ends", { cancelAtPeriodEnd: true }), of("life", { cancelAtPeriodEnd: true }), of("ended", { cancelAtPeriodEnd: true }), of(null, { cancelAtPeriodEnd: true }), of("renews"), of("renews", { cancelAtPeriodEnd: true })], { license: license(), addons }, NOW);
    expect(rows.map((r) => r.state)).toEqual([
      { kind: "stopped", until: days(8), replaced: false },
      { kind: "stopped", until: LIFETIME_END, replaced: false },
      { kind: "stopped", until: null, replaced: false },
      { kind: "stopped", until: null, replaced: false },
      { kind: "renews", on: days(20) },
      { kind: "stopped", until: days(34), replaced: true },
    ]);
    // On the add-on's own row: how it renews, not what was stopped.
    expect(addonRenewal(rows, addons[3]!, NOW)).toEqual({ kind: "renews", on: days(20) });
    expect(addonRenewal(rows, addons[0]!, NOW)).toBeNull();
    expect(addonRenewal(rows, make("none", { activeUntil: days(8) }), NOW)).toBeNull();
    // Ended all the same: paid by hand.
    expect(addonRenewal(rows, { ...addons[3]!, activeUntil: days(-1) }, NOW)).toBeNull();
  });

  it("a failed one without the gateway's page is paid on our form, for the same thing", () => {
    const all = { plans: ["growth", "pro"] as Plan[], viaAgency: false };
    expect(renewalPayPath({ section: "regular" }, sub(), all)).toBe("/dashboard/license?plan=pro&period=1#renew");
    expect(renewalPayPath({ section: "studio" }, sub({ months: 12 }), all)).toBe("/studio/project/license?plan=pro&period=12#renew");
    expect(renewalPayPath({ section: "regular" }, sub({ plan: "business" }), all)).toBe("/dashboard/license#renew");
    expect(renewalPayPath({ section: "regular" }, sub(), { plans: [], viaAgency: false })).toBeNull();
    expect(renewalPayPath({ section: "regular" }, sub({ purpose: "addon", plan: null, appAddonId: "ad-1" }), all)).toBe("/dashboard/addons?renew=ad-1#buy");
    expect(renewalPayPath({ section: "studio" }, sub({ purpose: "addon", plan: null, appAddonId: null }), all)).toBe("/studio/project/addons");
    expect(renewalPayPath({ section: "regular" }, sub(), { plans: [], viaAgency: true })).toBe("/dashboard/license#agency-pay");
  });
});

describe("291.12 a lower plan without paying now", () => {
  const down = (plan: string) => redirectOf(() => scheduleDowngradeAction(form({ appId: state.appId!, plan })));

  it("stops the plan's renewal first, and says the lower plan is the client's to pay", async () => {
    const { store, client, app } = await ada();
    const stripe = fakeStripeBilling();
    stripe.startedBefore();
    vi.stubGlobal("fetch", stripe.fetcher);
    const sub = subscription({ clientId: client.id, appId: app.id, providerRef: "sub_1" });
    await store.createYallappSubscription(sub);
    expect(await down("growth")).toBe("/dashboard/license?plan_change=scheduled_stopped#change-plan");
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await licenseNow()).toMatchObject({ plan: "pro", nextPlan: "growth", nextPlanAt: days(23) });
    expect(await store.getYallappSubscription(sub.id)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });

    const page = await html(LicensePage as never, { plan_change: "scheduled_stopped" });
    expect(callouts(page)).toEqual(["Done. Nour moves to Growth on 4 Nov 2026, when your current plan ends. Nothing is charged now, and your plan won't renew on its own any more: pay for Growth by 4 Nov 2026, or the app pauses then until you do."]);
    // And it stays said, with where to pay it.
    expect(words(page)).toContain("Moving to Growth on 4 Nov 2026. It isn't paid yet: pay for Growth by that day, or the app pauses then until you do.");
    expect(page).toContain('href="/dashboard/license?plan=growth#renew"');

    // Keeping Pro doesn't start its renewal again: 298 the client brings its subscription back.
    expect(planLineIn(page)).toBeNull();
    expect(await redirectOf(() => cancelScheduledPlanAction(form({ appId: app.id })))).toBe("/dashboard/license?plan_change=kept#change-plan");
    const kept = await html(LicensePage as never, { plan_change: "kept" });
    expect(callouts(kept)).toEqual(["Nour stays on Pro. Its renewal stopped when you chose the other plan: bring the subscription back to go on after 4 Nov 2026."]);
    expect(planLineIn(kept)).toMatchObject({ state: "stopped", text: expect.stringContaining("Bring the subscription back") });
  });

  it("a PayPal renewal is over at once there, and the plan runs to its own end all the same", async () => {
    const { store, client, app } = await ada();
    const paypal = fakePaypalBilling();
    const sub = subscription({ clientId: client.id, appId: app.id, provider: "paypal", providerRef: "I-SUB1", customerRef: null });
    paypal.state.subscription = { body: { plan_id: "P-1", custom_id: `plan-${sub.firstPaymentId}` }, status: "ACTIVE", cycles: 1, nextBilling: days(20), failedPayments: 0 };
    vi.stubGlobal("fetch", paypal.fetcher);
    await store.createYallappSubscription(sub);
    expect(await down("growth")).toBe("/dashboard/license?plan_change=scheduled_stopped#change-plan");
    expect(paypal.state.subscription.status).toBe("CANCELLED");
    expect(await store.getYallappSubscription(sub.id)).toMatchObject({ status: "canceled", stopAskedAt: null });
    expect(renewalRowsIn(await html(LicensePage as never)).map((r) => r.text)).toEqual(["The Pro plan Won't renew. It runs until 4 Nov 2026."]);
  });

  it("the gateway not answering: scheduled all the same, and asked again until it stops", async () => {
    const { store, client, app } = await ada();
    const stripe = fakeStripeBilling();
    stripe.state.down = true;
    vi.stubGlobal("fetch", stripe.fetcher);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const sub = subscription({ clientId: client.id, appId: app.id, providerRef: "sub_1" });
    await store.createYallappSubscription(sub);
    expect(await down("growth")).toBe("/dashboard/license?plan_change=scheduled_stopped#change-plan");
    expect(await licenseNow()).toMatchObject({ nextPlan: "growth" });
    expect(await store.getYallappSubscription(sub.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: NOW });
    expect(planLineIn(await html(LicensePage as never))!.state).toBe("stopping");
  });

  it("a plan paid by hand: as before, nothing asked of a gateway", async () => {
    const { app } = await ada();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect(await down("growth")).toBe("/dashboard/license?plan_change=scheduled#change-plan");
    expect(fetcher).not.toHaveBeenCalled();
    expect(callouts(await html(LicensePage as never, { plan_change: "scheduled" }))).toEqual(["Done. Nour moves to Growth on 4 Nov 2026, when the current period ends. Nothing is charged now."]);
    expect(words(await html(LicensePage as never))).toContain("It isn't paid yet:");
    // Kept, it never renewed on its own: the words stay as they were.
    expect(await redirectOf(() => cancelScheduledPlanAction(form({ appId: app.id })))).toBe("/dashboard/license?plan_change=kept#change-plan");
    expect(await licenseNow()).toMatchObject({ plan: "pro", expiresAt: days(23), nextPlan: null, nextPlanAt: null });
    expect(callouts(await html(LicensePage as never, { plan_change: "kept" }))).toEqual(["Nour stays on Pro."]);
  });

  it("the plan changed between opening the page and pressing: nothing is done, and the page says so", async () => {
    const { store, app } = await ada();
    // Another payment, or our team, wrote the license first.
    vi.spyOn(store, "changeLicense").mockResolvedValue(false);
    expect(await down("growth")).toBe("/dashboard/license?plan_change=changed#change-plan");
    await store.updateLicense((await licenseNow()).id, { nextPlan: "growth", nextPlanAt: days(23) }, NOW);
    expect(await redirectOf(() => cancelScheduledPlanAction(form({ appId: app.id })))).toBe("/dashboard/license?plan_change=changed#change-plan");
    expect(callouts(await html(LicensePage as never, { plan_change: "changed" }))).toEqual(["Your plan changed in the meantime, so nothing was done. Check it below and try again."]);
  });

  it("refused: a higher plan, and the renewal goes on", async () => {
    const { store, client, app } = await ada();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const sub = subscription({ clientId: client.id, appId: app.id });
    await store.createYallappSubscription(sub);
    expect(await down("business")).toBe("/dashboard/license?plan_change=refused#change-plan");
    expect(fetcher).not.toHaveBeenCalled();
    expect(await store.getYallappSubscription(sub.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: null });
  });
});

describe("291.12 a lower plan already paid", () => {
  const NOV_4 = new Date("2026-11-04T23:59:59.999Z");
  const A_YEAR = new Date("2027-11-04T23:59:59.999Z");

  /** On Pro until 4 November (a month paid, the rest given), then a year of Growth already paid; the four plans sold. */
  async function growthPaid(proUntil = NOV_4, expiresAt = A_YEAR) {
    const setup = await ada({ activeUntil: proUntil });
    const priced = (usd: number) => ({ version: 2, priceCents: usd * 5000, usdCents: usd * 100, onRequest: false, billingMonths: 1 });
    await setup.store.setPlatformSetting("plans", { starter: priced(10), growth: priced(20), pro: priced(40), business: priced(100) } as never, "admin", NOW);
    clearPlatformSettingsCache();
    const paid = (plan: Plan, of: PlanPayment["months"], at: Date): PlanPayment => ({
      id: newId(), clientId: setup.client.id, appId: setup.app.id, plan, months: of, amountCents: 100, currency: "USD", status: "paid", tokenHash: newId(), paymentId: newId(), createdAt: at, paidAt: at, givenAt: at, purpose: "plan", paymentProvider: "stripe",
    });
    await setup.store.createPlanPayment(paid("pro", 1, days(-8)));
    await setup.store.createPlanPayment(paid("growth", 12, days(-1)));
    await setup.store.updateLicense((await licenseNow()).id, { expiresAt, nextPlan: "growth", nextPlanAt: proUntil }, NOW);
    return setup;
  }
  const WAITING = { plan: "pro", expiresAt: A_YEAR, nextPlan: "growth", nextPlanAt: NOV_4 };
  /** The plan's card on the page, up to the next one. */
  const card = (markup: string, id: Plan) => words(`<div ${markup.split('data-plan="').find((part) => part.startsWith(`${id}"`))!}`);
  /** 296 The plans whose button pays them, each with what paying it does. */
  const notes = (markup: string) =>
    Object.fromEntries(
      markup
        .split('<li data-plan="')
        .slice(1)
        .filter((part) => part.includes('name="gateway"'))
        .map((part) => [part.slice(0, part.indexOf('"')), words(/<p[^>]*data-plan-note=""[^>]*>[\s\S]*?<\/p>/.exec(part)?.[0] ?? "")]),
    );

  it("the page says it's paid, until when, and how to stay longer; no Keep, no Switch, no third plan", async () => {
    await growthPaid();
    const page = await html(LicensePage as never);
    expect(words(page)).toContain("Moving to Growth on 4 Nov 2026. It's already paid, and runs until 4 Nov 2027. To stay on Pro longer, pay for Pro again: Growth then starts after it, with all its time.");
    expect(page).toContain('href="/dashboard/license?plan=pro#renew"');
    for (const gone of ["Keep Pro", "Switch when this period ends", "It isn't paid yet"]) expect(words(page), gone).not.toContain(gone);
    // Starter's card has its price and nothing to press; Growth's has its day.
    expect(/<(?:button|a|form)\b/.test(`<div data-plan="${page.split('data-plan="').find((part) => part.startsWith('starter"'))!}`)).toBe(false);
    expect(card(page, "growth")).toContain("From 4 Nov 2026");
    expect(card(page, "business")).toContain("Upgrade to Business");
    expect(words(page)).toContain("Paying for Pro keeps you on it longer: Growth, already paid, then starts after it, with all its time.");
    expect(Object.keys(notes(page))).toEqual(["growth", "pro", "business"]);
  });

  it("among the account's apps, each has its own plan's end, and one for life says so", async () => {
    const { store, client, app } = await growthPaid();
    const other: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Zad" };
    await store.createApp(other);
    await activateClient(store, { clientId: client.id, appId: other.id, plan: "business", activeUntil: LIFETIME_END, paymentNote: "" }, KEY, NOW);
    const page = await html(LicensePage as never);
    const row = (name: string) => words([...page.matchAll(/<tr[\s\S]*?<\/tr>/g)].map((m) => m[0]).find((tr) => words(tr).startsWith(name))!);
    expect(row("Nour")).toContain("Pro 4 Nov 2026");
    expect(row("Zad")).toContain("Business For life");
    expect(app.id).not.toBe(other.id);
  });

  it("not paid, both are there as before", async () => {
    const { store } = await growthPaid();
    await store.updateLicense((await licenseNow()).id, { expiresAt: NOV_4 }, NOW);
    const page = await html(LicensePage as never);
    expect(words(page)).toContain("Keep Pro");
    // A lower plan is chosen first and paid for after: nothing to pay today.
    expect(card(page, "starter")).toContain("Switch when this period ends");
    expect(Object.keys(notes(page))).toEqual(["growth", "pro", "business"]);
  });

  it("Keep and Switch on a page opened before it was paid change nothing, and stop no renewal", async () => {
    const { store, client, app } = await growthPaid();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const sub = subscription({ clientId: client.id, appId: app.id, plan: "growth", months: 12 });
    await store.createYallappSubscription(sub);
    for (const press of [() => cancelScheduledPlanAction(form({ appId: app.id })), () => scheduleDowngradeAction(form({ appId: app.id, plan: "starter" }))]) {
      expect(await redirectOf(press)).toBe("/dashboard/license?plan_change=paid#change-plan");
    }
    expect(await licenseNow()).toMatchObject(WAITING);
    expect(fetcher).not.toHaveBeenCalled();
    expect(await store.getYallappSubscription(sub.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: null });
    expect(callouts(await html(LicensePage as never, { plan_change: "paid" }))).toEqual(["Growth is already paid and starts on 4 Nov 2026, so nothing was changed."]);
    // The same address once nothing waits any more.
    await store.updateLicense((await licenseNow()).id, { plan: "growth", nextPlan: null, nextPlanAt: null }, NOW);
    expect(callouts(await html(LicensePage as never, { plan_change: "paid" }))[0]).toContain("That plan change isn't possible now.");
  });

  it("a third plan isn't paid by card or with a coupon, whatever the page sends", async () => {
    const { store, app } = await growthPaid();
    const send = (plan: string, over: Record<string, string> = {}) => payPlanAction({} as never, form({ appId: app.id, plan, period: "12", city: "Cairo", address: "26 July Street", gateway: "stripe", ...over }));
    await store.createCoupon({ id: newId(), code: "FREE", note: "", discount: { kind: "percent", percent: 100 }, plans: null, periods: null, validFrom: null, validUntil: null, maxRedemptions: null, maxPerClient: null, firstPaymentOnly: false, active: true, createdAt: NOW, updatedAt: NOW, createdBy: "admin" });
    for (const over of [{}, { coupon: "FREE" }] as Record<string, string>[]) expect((await send("starter", over)).errors).toEqual({ plan: NEXT_PLAN_PAID_ERROR });
    expect(await licenseNow()).toMatchObject(WAITING);
    // The others go on to Stripe's page.
    const stripe = fakeStripeBilling();
    vi.stubGlobal("fetch", stripe.fetcher);
    for (const plan of ["pro", "growth", "business"]) expect(await redirectOf(() => send(plan)), plan).toMatch(/^https:\/\/checkout\.stripe\.test\/cs_/);
    vi.unstubAllGlobals();
    // Nor does the coupon show it a price.
    const coupon = await checkCouponAction({}, form({ coupon: "FREE", gateway: "stripe" }));
    expect(new Set(Object.keys(coupon.prices!).map((key) => key.split(":")[0]))).toEqual(new Set(["growth", "pro", "business"]));
    expect(coupon.message).toBe("Coupon applied. The new price is what you pay.");
  });

  it("each plan says what paying for it does", async () => {
    await growthPaid();
    // A month: Pro's 23.6 days and Growth's year, in days of Business at $100 a month.
    expect(notes(await html(LicensePage as never, { period: "1" }))).toEqual({
      growth: "Starts on 4 Nov 2026, when your current plan ends. Active until 4 Dec 2027.",
      pro: "Pro until 4 Dec 2026, then Growth until 4 Dec 2027.",
      business: "Upgrade: starts today, with 69 days credited for what's left of Pro and Growth. Active until 20 Jan 2027.",
    });
    expect(notes(await html(LicensePage as never, { period: "lifetime" }))).toEqual({
      growth: "Starts on 4 Nov 2026, when your current plan ends, for life.",
      pro: "For life. The time already paid for Growth isn't used then, and isn't credited.",
      business: "Upgrade: starts today, for life. The paid days you have left aren't credited.",
    });
  });

  it("what a plan says is what the payment gives", async () => {
    const dates = (text: string) => [...text.matchAll(/\d{1,2} \w{3} \d{4}/g)].map((m) => m[0]);
    // Pro ends tomorrow: Stripe charges the month again on 12 November, so it runs to the 15th, and Growth's year after it.
    const TOMORROW: [Date, Date] = [new Date("2026-10-13T23:59:59.999Z"), new Date("2027-10-13T23:59:59.999Z")];
    await growthPaid(...TOMORROW);
    expect(notes(await html(LicensePage as never, { period: "1" })).pro).toBe("Pro until 15 Nov 2026, then Growth until 15 Nov 2027.");
    const every: [Plan, PeriodKey][] = [["pro", "1"], ["pro", "12"], ["growth", "1"], ["growth", "36"], ["business", "1"], ["business", "12"], ["pro", "lifetime"], ["growth", "lifetime"], ["business", "lifetime"]];
    for (const [[plan, period], until] of [...every.map((x) => [x, [] as unknown as [Date, Date]] as const), ...every.map((x) => [x, TOMORROW] as const)]) {
      const { store, user, client, app } = await growthPaid(...until);
      const said = notes(await html(LicensePage as never, { plan, period }))[plan]!;
      const info = (await getPlans(store))[plan];
      const stripe = fakeStripeBilling();
      const { payment } = await startPaying({ store, user, client }, STRIPE, stripe.fetcher, { plan: info, period, appId: app.id, offer: offerFor(planPriceOf(info, period)!, "USD", "stripe", 50)! as never });
      stripe.pay();
      expect((await settle({ store }, STRIPE, stripe.fetcher, payment)).kind, `${plan} ${period}`).toBe("paid");
      const license = await licenseNow();
      expect(license.plan).toBe(plan === "business" ? "business" : "pro");
      const given = [license.nextPlanAt, license.expiresAt === null || license.expiresAt.getTime() === LIFETIME_END.getTime() ? null : license.expiresAt];
      expect(dates(said), `${plan} ${period}: ${said}`).toEqual(given.filter((d) => d !== null).map((d) => formatDate(d, "en")));
      if (license.expiresAt.getTime() === LIFETIME_END.getTime()) expect(said).toMatch(/for life/i);
    }
  });

  it("paid: which plan runs until when, and for life in words", async () => {
    const { store } = await growthPaid();
    const said = async () => callouts(await html(LicensePage as never, { payment: "paid" }));
    const set = async (over: Partial<License>) => store.updateLicense((await licenseNow()).id, over, NOW);
    expect(await said()).toEqual(["Payment received. Pro runs until 4 Nov 2026, then Growth until 4 Nov 2027. We emailed you the details."]);
    await set({ expiresAt: LIFETIME_END });
    expect(await said()).toEqual(expect.arrayContaining(["Payment received. Pro runs until 4 Nov 2026, then Growth for life. We emailed you the details."]));
    const later = words(await html(LicensePage as never));
    expect(later).toContain("Moving to Growth on 4 Nov 2026. It's already paid, for life.");
    // For life is the team's to change: nothing to pay here.
    expect(later).not.toContain("To stay on Pro longer");
    await set({ nextPlan: null, nextPlanAt: null });
    expect(await said()).toEqual(expect.arrayContaining(["Payment received. Your plan is yours for life, and we emailed you the details."]));
    expect(await html(LicensePage as never)).not.toContain("2999");
    await set({ expiresAt: NOV_4 });
    expect(await said()).toEqual(["Payment received. Your plan is active until 4 Nov 2026, and we emailed you the details."]);
  });
});

describe("291.12 the reminders to renew by hand", () => {
  const deps = (mailed: string[]) => ({ store: state.store, baseUrl: "https://yallapp.test", now: NOW, mail: async (key: string) => void mailed.push(key) });

  it("a plan: the old owner's renewal doesn't keep them quiet, the client's own does until it is asked to stop", async () => {
    const { store, client, app } = await ada({ activeUntil: days(5) });
    const old = await oldOwner(store);
    await store.createYallappSubscription(subscription({ clientId: old.id, appId: app.id }));
    const own = subscription({ clientId: client.id, appId: app.id });
    await store.createYallappSubscription(own);
    const mailed: string[] = [];
    const remind = async () => remindLicense(deps(mailed) as never, { app, client: (await store.getClientById(client.id))!, license: await licenseNow(), plans: PLAN_INFO });
    expect(await remind()).toBeNull();
    // Being stopped: it won't renew, so the client renews by hand.
    await store.updateYallappSubscription(own.id, { stopAskedAt: NOW });
    expect(await remind()).toMatchObject({ kind: "plan_ends_7", clientId: client.id });
    expect(mailed).toEqual(["plan_ends_in_7_days"]);
  });

  it("a plan renewed only by the account it came from is reminded of", async () => {
    const { store, client, app } = await ada({ activeUntil: days(5) });
    await store.createYallappSubscription(subscription({ clientId: (await oldOwner(store)).id, appId: app.id }));
    const mailed: string[] = [];
    await remindLicense(deps(mailed) as never, { app, client: (await store.getClientById(client.id))!, license: await licenseNow(), plans: PLAN_INFO });
    expect(mailed).toEqual(["plan_ends_in_7_days"]);
  });

  it("an add-on: the same", async () => {
    const { store, client, app } = await ada();
    const old = await oldOwner(store);
    const make = (id: string) => ({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id, activeUntil: days(5) });
    for (const id of ["came", "own", "stopping"]) await store.createAppAddon(make(id));
    const renews = (clientId: string, appAddonId: string, over: Partial<YallappSubscription> = {}) => store.createYallappSubscription(subscription({ clientId, appId: app.id, purpose: "addon", plan: null, appAddonId, ...over }));
    await renews(old.id, "came");
    await renews(client.id, "own");
    await renews(client.id, "stopping", { stopAskedAt: NOW });
    const mailed: string[] = [];
    const notices = await remindEndingAddons(deps(mailed) as never);
    expect(notices.map((n) => n.dedupeKey.split(":")[1]).sort()).toEqual(["came", "stopping"]);
    expect(mailed).toEqual(["addon_ends_soon", "addon_ends_soon"]);
  });
});

describe("298 cancelling a subscription and bringing it back, from the page", () => {
  const press = (action: (data: FormData) => Promise<void>, id: string) => redirectOf(() => action(form({ subscription: id })));

  it("cancels the client's own, once, and emails it; then brings it back, charging nothing", async () => {
    const { store, client, app, user } = await ada();
    const stripe = fakeStripeBilling();
    stripe.startedBefore();
    vi.stubGlobal("fetch", stripe.fetcher);
    const own = subscription({ clientId: client.id, appId: app.id, providerRef: "sub_1", currentPeriodEnd: new Date(PERIOD_END * 1000) });
    await store.createYallappSubscription(own);
    expect(await press(stopRenewingAction, own.id)).toBe("/dashboard/license?renewal=stopped");
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(mails.map((m) => [m.key, m.to])).toEqual([["subscription_cancelled", user.email]]);
    expect(mails[0]!.values).toMatchObject({ provider: "Stripe", item: "The Pro plan" });
    // Pressed again (an old tab): nothing more is asked or sent.
    expect(await press(stopRenewingAction, own.id)).toBe("/dashboard/license?renewal=stopped");
    expect([stripe.stops().length, mails.length]).toEqual([1, 1]);

    expect(await press(resumeRenewingAction, own.id)).toBe("/dashboard/license?renewal=resumed");
    expect(stripe.resumes()).toEqual(["POST sub_1"]);
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ status: "active", cancelAtPeriodEnd: false });
    expect(callouts(await html(LicensePage as never, { renewal: "resumed" }))).toEqual(["Done: the subscription is back. It renews on its own when this period ends, and nothing was charged now."]);
    expect(await press(resumeRenewingAction, own.id)).toBe("/dashboard/license?renewal=resumed");
    expect(stripe.resumes()).toHaveLength(1);
  });

  it("Stripe not answering: a cancelling is asked again until it's done, bringing back changes nothing", async () => {
    const { store, client, app } = await ada();
    const stripe = fakeStripeBilling();
    stripe.startedBefore();
    stripe.state.down = true;
    vi.stubGlobal("fetch", stripe.fetcher);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const own = subscription({ clientId: client.id, appId: app.id, providerRef: "sub_1" });
    await store.createYallappSubscription(own);
    expect(await press(stopRenewingAction, own.id)).toBe("/dashboard/license?renewal=asked");
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: NOW });
    expect(mails).toEqual([]);
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await press(resumeRenewingAction, own.id)).toBe("/dashboard/license?renewal=busy");
    expect(callouts(await html(LicensePage as never, { renewal: "busy" }))).toEqual(["We couldn't confirm it with the payment gateway just now. Look here again in a moment: if the subscription isn't back, try once more."]);
    // Over at Stripe since.
    Object.assign(stripe.state, { down: false });
    stripe.state.subscription.status = "canceled";
    expect(await press(resumeRenewingAction, own.id)).toBe("/dashboard/license?renewal=over");
  });

  it("not another client's, and our team in the account neither brings a charge back nor changes a card", async () => {
    const { store, client, app, user } = await ada();
    const stripe = fakeStripeBilling();
    vi.stubGlobal("fetch", stripe.fetcher);
    const theirs = subscription({ clientId: (await oldOwner(store)).id, appId: app.id, providerRef: "sub_9" });
    await store.createYallappSubscription(theirs);
    for (const action of [stopRenewingAction, resumeRenewingAction, changeCardAction]) {
      expect(await press(action, theirs.id)).toBe("/dashboard/license#renewals");
      expect(await press(action, "nothing")).toBe("/dashboard/license#renewals");
    }
    const own = subscription({ clientId: client.id, appId: app.id, providerRef: "sub_1", cancelAtPeriodEnd: true });
    await store.createYallappSubscription(own);
    state.staff = { ...user, id: "staff-1", email: "team@yallapp.test" };
    for (const action of [resumeRenewingAction, changeCardAction]) expect(await press(action, own.id)).toBe("/dashboard/license");
    expect(stripe.calls).toEqual([]);
    expect(await store.getYallappSubscription(own.id)).toMatchObject({ cancelAtPeriodEnd: true });
  });

  it("an add-on's stays in its list, under its own name, with the same two buttons", async () => {
    const { store, client, app } = await ada();
    await store.createAppAddon({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(9) });
    const own = subscription({ clientId: client.id, appId: app.id, purpose: "addon", plan: null, appAddonId: "ad-1", amountCents: 100, currentPeriodEnd: days(6) });
    await store.createYallappSubscription(own);
    const [renews] = renewalRowsIn((await html(LicensePage as never)).replace(/<dialog[\s\S]*?<\/dialog>/g, " "));
    expect(renews).toMatchObject({ state: "renews", text: expect.stringMatching(/Renews on 18 Oct 2026 \(\$1\), through Stripe Change the card Cancel subscription$/) });
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true });
    const page = await html(LicensePage as never);
    expect(renewalRowsIn(page)[0]!.text).toMatch(/Won't renew\. It runs until 21 Oct 2026\. Bring the subscription back$/);
    // The plan itself isn't touched by it.
    expect(planLineIn(page)!.state).toBe("once");
  });

  it("a plan paid before the first regular app, in an account with a Studio project only: said and cancelled on the project's page until that app takes it", async () => {
    const { store, client } = await setupClient({ activate: false });
    await activateClient(store, { clientId: client.id, appId: null, plan: "growth", activeUntil: days(23), paymentNote: "" }, KEY, NOW);
    const project: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Sahm", section: "studio" };
    await store.createApp(project);
    await saveAccounts(store);
    clearPlatformSettingsCache();
    Object.assign(state, { store, clientId: client.id, appId: project.id, staff: null });
    const own = subscription({ clientId: client.id, appId: null, plan: "growth", amountCents: 2000, providerRef: "sub_1", currentPeriodEnd: new Date(PERIOD_END * 1000) });
    await store.createYallappSubscription(own);
    const stripe = fakeStripeBilling();
    stripe.startedBefore();
    vi.stubGlobal("fetch", stripe.fetcher);
    const read = async () => (await html(LicensePage as never)).replace(/<dialog[\s\S]*?<\/dialog>/g, " ");

    const page = await read();
    expect(callouts(page)).toContain("You also have the Growth plan until 4 Nov 2026. Studio projects have their own plans, so it waits for your first regular app. Create the app");
    expect(page).toContain('href="/start?new=1"');
    // The project has no plan of its own: nothing renews at the top of its page.
    expect(planLineIn(page)).toBeNull();
    expect(renewalRowsIn(page)).toEqual([expect.objectContaining({ state: "renews", text: expect.stringMatching(/^The Growth plan, for your first regular app Renews on .*Cancel subscription$/) })]);

    expect(await press(stopRenewingAction, own.id)).toBe("/studio/project/license?renewal=stopped#renewals");
    expect(mails.map((m) => [m.key, m.values.until_line])).toEqual([["subscription_cancelled", "It runs until 4 Nov 2026.\n\n"]]);
    expect(renewalRowsIn(await read())[0]!.text).toMatch(/It runs until 4 Nov 2026\. Bring the subscription back$/);
    expect(await press(resumeRenewingAction, own.id)).toBe("/studio/project/license?renewal=resumed#renewals");

    // The first regular app takes it, and its own page says it from then on.
    const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour" };
    await store.createApp(app);
    const after = await read();
    expect(renewalRowsIn(after)).toEqual([]);
    expect(after).not.toContain("You also have the Growth plan");
    state.appId = app.id;
    expect(planLineIn(await read())!.state).toBe("renews");
  });
});

describe("291.12 the Plan page's renewals", () => {
  it("shows this client's only, until the plan's own end, and doesn't ask to pay a plan that renews", async () => {
    const { store, client, app } = await ada();
    await store.createYallappSubscription(subscription({ clientId: (await oldOwner(store)).id, appId: app.id, amountCents: 9900 }));
    const none = await html(LicensePage as never);
    expect(renewalRowsIn(none)).toEqual([]);
    expect(none).not.toContain("$99");
    // Nothing renews it, and it ends in more than two weeks: nothing to cancel, and nobody is asked to renew.
    expect(planLineIn(none)).toEqual({ state: "once", text: "It doesn't renew on its own: nothing more is charged, and there's nothing to cancel.", links: [], asks: "" });
    expect(words(none)).not.toContain("Renew the plan");
    expect(words(none)).toContain("Active until 4 Nov 2026");
    expect(words(none)).toContain("Extend Pro");

    const own = subscription({ clientId: client.id, appId: app.id });
    await store.createYallappSubscription(own);
    const renews = await html(LicensePage as never);
    expect(renewalRowsIn(renews)).toEqual([]);
    expect(planLineIn(renews)).toEqual({
      state: "renews",
      text: "It renews on its own, through Stripe, until you cancel it. Change the card Cancel subscription",
      links: [],
      asks: "Cancel the subscription? The Pro plan keeps working until 4 Nov 2026, and nothing more is charged. You can bring the subscription back with one press until 1 Nov 2026. Cancel subscription Keep the subscription",
    });
    expect(words(renews)).toContain("Renews on 1 Nov 2026 $40 / month");
    for (const asked of ["Renew the plan", "Extend Pro", "Renew Pro"]) expect(words(renews), asked).not.toContain(asked);
    expect(words(renews)).toContain("Change your plan Your plan renews on its own, so there's nothing to pay now. To change it, press another plan or period: its payment takes that renewal's place, and no days are lost.");
    expect(words(renews)).toContain("Renews on its own on 1 Nov 2026: there's nothing to pay now.");

    // Cancelled: the license's end, not the gateway's period (1 November), and the way back.
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true });
    const stopped = await html(LicensePage as never, { renewal: "stopped" });
    expect(callouts(stopped)).toEqual(["Done: the subscription is cancelled. It won't renew again, and what you paid for runs to its end."]);
    expect(renewalRowsIn(stopped)).toEqual([]);
    expect(planLineIn(stopped)).toEqual({
      state: "stopped",
      text: "The subscription is cancelled: nothing more is charged, and the app pauses after 4 Nov 2026. Bringing it back charges nothing now: it renews on 1 Nov 2026 for $40. Bring the subscription back",
      links: [],
      asks: "",
    });
    expect(words(stopped)).toContain("Active until 4 Nov 2026");
    expect(words(stopped)).not.toContain("Extend Pro");
  });

  it("298 asks to renew only in the last two weeks of a plan nothing renews, or once it ended", async () => {
    const { store } = await ada({ activeUntil: days(14) });
    const soon = await html(LicensePage as never);
    expect(planLineIn(soon)).toEqual({
      state: "once",
      text: "It ends on 26 Oct 2026 and doesn't renew on its own. Renew it before then, or the app pauses. Renew the plan",
      links: ["/dashboard/license?plan=pro#renew"],
      asks: "",
    });
    await store.updateLicense((await licenseNow()).id, { expiresAt: days(-1) }, NOW);
    const ended = await html(LicensePage as never);
    expect(planLineIn(ended)).toBeNull();
    expect(words(ended)).toContain("Renew the plan");
    expect(words(ended)).toContain("Renew Pro");
    // For life: nothing to say.
    await store.updateLicense((await licenseNow()).id, { expiresAt: LIFETIME_END }, NOW);
    expect(planLineIn(await html(LicensePage as never))).toBeNull();
  });

  it("298 one cancelled at PayPal is subscribed to again, as it can't be brought back", async () => {
    const { store, client, app } = await ada();
    const own = subscription({ clientId: client.id, appId: app.id, provider: "paypal", providerRef: "I-SUB1", customerRef: null });
    await store.createYallappSubscription(own);
    const renews = planLineIn(await html(LicensePage as never))!;
    expect(renews.text).toBe("It renews on its own, through PayPal, until you cancel it. Cancel subscription");
    expect(renews.asks).toContain("PayPal doesn't reopen a cancelled subscription: to go on after that, you subscribe again.");
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true, status: "canceled" });
    expect(planLineIn(await html(LicensePage as never))).toEqual({
      state: "stopped",
      text: "The subscription is cancelled: nothing more is charged, and the app pauses after 4 Nov 2026. To go on after that, subscribe again: you pay that day, and the new period starts when this one ends, so no days are lost. Subscribe again",
      links: ["/dashboard/license?plan=pro&period=1#renew"],
      asks: "",
    });
  });

  it("a plan that ended although it renews on its own is paid as any other", async () => {
    const { store, client, app } = await ada({ activeUntil: days(-1) });
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, currentPeriodEnd: days(-4) }));
    const page = await html(LicensePage as never);
    expect(planLineIn(page)).toMatchObject({ state: "renews", text: "Renews each period ($40), through Stripe Change the card Cancel subscription" });
    expect(words(page)).toContain("Renew the plan");
    expect(words(page)).toContain("Renew Pro");
    expect(words(page)).not.toContain("nothing to pay now");
  });

  it("a failed one leads to where it is paid: Stripe's page, or our form for PayPal's", async () => {
    const { store, client, app } = await ada({ activeUntil: days(2) });
    const failed = { status: "past_due", currentPeriodEnd: days(-1), failedAt: NOW } as const;
    await store.createAppAddon({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(2) });
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, createdAt: days(-1), payUrl: "https://invoice.stripe.test/in_2", ...failed }));
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, provider: "paypal", customerRef: null, createdAt: days(-2), ...failed }));
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, provider: "paypal", customerRef: null, purpose: "addon", plan: null, appAddonId: "ad-1", createdAt: days(-3), ...failed }));
    const page = await html(LicensePage as never);
    expect(planLineIn(page)).toMatchObject({ state: "failed", text: "The last renewal didn't go through. Stripe tries again; pay it now to keep it. Pay now Change the card Cancel subscription", links: ["https://invoice.stripe.test/in_2"] });
    expect(renewalRowsIn(page.replace(/<dialog[\s\S]*?<\/dialog>/g, " "))).toEqual([
      { state: "failed", text: "The Pro plan The last renewal didn't go through. Pay it now to keep it. Pay now Cancel subscription", links: ["/dashboard/license?plan=pro&period=1#renew"] },
      { state: "failed", text: "Add-ons The last renewal didn't go through. Pay it now to keep it. Pay now Cancel subscription", links: ["/dashboard/addons?renew=ad-1#buy"] },
    ]);
  });

  it("one being stopped says who we wait for, with nothing to press; the answers of its two buttons", async () => {
    const { store, client, app } = await ada();
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, stopAskedAt: NOW }));
    const asked = await html(LicensePage as never, { renewal: "asked" });
    expect(planLineIn(asked)).toEqual({ state: "stopping", text: "Being stopped: we're waiting for Stripe to confirm. There's nothing more to do.", links: [], asks: "" });
    expect(callouts(asked)).toEqual(["The payment gateway didn't answer just now. We keep asking until the renewal stops, so there's nothing more to do."]);
    expect(callouts(await html(LicensePage as never, { renewal: "card" }))).toEqual(["Done: the next renewals are charged to the new card."]);
    expect(callouts(await html(LicensePage as never, { renewal: "failed" }))).toEqual(["The card wasn't changed. Try again in a moment, or message us on WhatsApp."]);
  });

  it("our team in the client's account cancels a renewal, never enters a card, and 298 doesn't bring a charge back", async () => {
    const { store, client, app, user } = await ada();
    const own = subscription({ clientId: client.id, appId: app.id });
    await store.createYallappSubscription(own);
    state.staff = { ...user, id: "staff-1", email: "team@yallapp.test" };
    expect(planLineIn(await html(LicensePage as never))!.text).toBe("It renews on its own, through Stripe, until you cancel it. Cancel subscription");
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true });
    expect(words(await html(LicensePage as never))).not.toContain("Bring the subscription back");
  });

  it("before the first app, a plan paid for it shows its renewal; another app's never does", async () => {
    const { store, client, app } = await ada();
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id }));
    state.appId = null;
    expect(planLineIn(await html(LicensePage as never))).toBeNull();
    await store.createYallappSubscription(subscription({ clientId: client.id, appId: null, plan: "growth", amountCents: 2000 }));
    expect(planLineIn(await html(LicensePage as never))).toMatchObject({ state: "renews", text: "The Growth plan: Renews on 1 Nov 2026 ($20), through Stripe Change the card Cancel subscription" });
  });
});

describe("291.12 the overview's notice", () => {
  it("says the plan renews on its own by this client's renewal only, and to renew it otherwise", async () => {
    const { store, client, app } = await ada({ activeUntil: days(8) });
    await store.createYallappSubscription(subscription({ clientId: (await oldOwner(store)).id, appId: app.id, currentPeriodEnd: days(5) }));
    const byHand = "Your plan ends on 20 Oct 2026. Renew by card or message us on WhatsApp.";
    expect(words(await html(OverviewPage as never))).toContain(byHand);
    const own = subscription({ clientId: client.id, appId: app.id, currentPeriodEnd: days(5) });
    await store.createYallappSubscription(own);
    const renews = words(await html(OverviewPage as never));
    expect(renews).toContain("Your plan renews on its own on 17 Oct 2026 for $40, through Stripe.");
    expect(renews).not.toContain(byHand);
    await store.updateYallappSubscription(own.id, { stopAskedAt: NOW });
    expect(words(await html(OverviewPage as never))).toContain(byHand);
  });
});

describe("291.12 the overview's plan", () => {
  it("counts the current plan's own days when a lower one, paid already, follows it", async () => {
    const { store } = await ada();
    const set = async (over: Partial<License>) => store.updateLicense((await licenseNow()).id, over, NOW);
    expect(words(await html(OverviewPage as never))).toContain("Pro plan · 23 days left");
    await set({ expiresAt: days(388), nextPlan: "growth", nextPlanAt: days(23) });
    const page = words(await html(OverviewPage as never));
    expect(page).toContain("Pro plan · 23 days left");
    expect(page).toContain("Active until 4 Nov 2027 · 388 days left Moves to Growth on 4 Nov 2026");
    // For life: only the plan that is.
    await set({ expiresAt: LIFETIME_END });
    expect(words(await html(OverviewPage as never))).toContain("Pro plan · 23 days left");
    await set({ nextPlan: null, nextPlanAt: null });
    const life = words(await html(OverviewPage as never));
    expect(life).toContain("Pro plan · for life");
    expect(life).toContain("Pro Active For life");
    expect(life).not.toContain("2999");
  });
});

describe("291.12 the Add-ons page's rows", () => {
  /** An add-on of the app, renewed by this subscription; its row on the page. */
  async function row(over: Partial<YallappSubscription> | null, query: Record<string, string> = {}, activeUntil = days(23)) {
    const { store, client, app } = await ada();
    await store.createAppAddon({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil });
    if (over) await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, purpose: "addon", plan: null, appAddonId: "ad-1", ...over }));
    const page = await html(AddonsPage as never, query);
    const li = /<li data-owned-addon="pages-10"[\s\S]*?<\/li>/.exec(page)![0];
    return { text: words(li), links: [...li.matchAll(/href="([^"]+)"/g)].map((m) => m[1]), buying: page.includes('id="buy"') };
  }

  it("no Renew while it renews on its own: its date, and where it is managed; its old link pays nothing", async () => {
    expect(await row({})).toEqual({ text: "+10 pages 1 month · Renews on its own on 1 Nov 2026 On Manage the renewal", links: ["/dashboard/license#renewals"], buying: false });
    expect((await row({}, { renew: "ad-1" })).buying).toBe(false);
  });

  it("Renew when it failed, is being stopped, was stopped, or never renewed on its own", async () => {
    const link = ["/dashboard/addons?renew=ad-1#buy"];
    expect(await row({ status: "past_due" })).toEqual({ text: "+10 pages 1 month · Until 4 Nov 2026 · The last renewal didn't go through On Renew", links: link, buying: false });
    expect((await row({ status: "past_due" }, { renew: "ad-1" })).buying).toBe(true);
    for (const over of [{ stopAskedAt: NOW }, { cancelAtPeriodEnd: true }, null]) {
      expect(await row(over), JSON.stringify(over)).toEqual({ text: "+10 pages 1 month · Until 4 Nov 2026 On Renew", links: link, buying: false });
    }
    // Ended although it renews on its own (a charge that never came).
    expect(await row({ currentPeriodEnd: days(-4) }, {}, days(-1))).toEqual({ text: "+10 pages 1 month · Ended on 11 Oct 2026 Ended Renew", links: link, buying: false });
    expect((await row({ currentPeriodEnd: days(-4) }, { renew: "ad-1" }, days(-1))).buying).toBe(true);
  });

  it("the form opens on the period its renewal failed for, or the one it was bought for", async () => {
    const opensOn = async (billing: AppAddon["billing"], over: Partial<YallappSubscription> | null, query: Record<string, string> = { renew: "ad-1" }) => {
      const { store, client, app } = await ada();
      await store.setPlatformSetting("addons", { addons: [PAGES_10, STORAGE_10] } as never, "admin", NOW);
      clearPlatformSettingsCache();
      await store.createAppAddon({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing, paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(2) });
      if (over) await store.createYallappSubscription(subscription({ clientId: client.id, appId: app.id, purpose: "addon", plan: null, appAddonId: "ad-1", ...over }));
      return /<input[^>]*name="billing"[^>]*>/.exec(await html(AddonsPage as never, query))![0].match(/value="(\w*)"/)![1];
    };
    expect(await opensOn("1", { status: "past_due", months: 12 })).toBe("12");
    expect(await opensOn("12", null)).toBe("12");
    expect(await opensOn("1", null)).toBe("1");
    // A period not sold any more, or a new add-on: the first one.
    expect(await opensOn("24", null)).toBe("1");
    expect(await opensOn("12", null, { addon: "storage-10" })).toBe("1");
  });

  it("never the renewal of the account the app came from", async () => {
    const { store, client, app } = await ada();
    await store.createAppAddon({ ...newAppAddon({ client, appId: app.id, addon: PAGES_10, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(23) });
    await store.createYallappSubscription(subscription({ clientId: (await oldOwner(store)).id, appId: app.id, purpose: "addon", plan: null, appAddonId: "ad-1" }));
    const page = words(await html(AddonsPage as never));
    expect(page).toContain("1 month · Until 4 Nov 2026 On Renew");
    expect(page).not.toContain("Renews on its own");
  });
});

describe("291.12 the words", () => {
  it("are Egyptian in Arabic, with the gateways' names in Latin letters, and formal in Turkish", () => {
    const ar = getDashT("ar");
    expect(ar("license.renewsOn", { date: "1 نوفمبر 2026", amount: "$40", provider: "PayPal" })).toBe("هتتجدد يوم 1 نوفمبر 2026 (\u200e$40)، عن طريق PayPal");
    expect(ar("license.stopping", { provider: "Stripe" })).toContain("مستنيين Stripe يأكد");
    expect(getDashT("tr")("license.pastDueHere")).toBe("Son yenileme gerçekleşmedi. Devam etmesi için şimdi ödeyin.");
    // A lower plan already paid.
    expect(ar("license.movingToPaid", { date: "4 نوفمبر 2027" })).toBe("مدفوعة خلاص، وشغالة لحد 4 نوفمبر 2027.");
    expect(ar("license.nextPaid", { plan: "Growth", date: "4 نوفمبر 2026" })).toBe("باقة Growth مدفوعة خلاص وهتبدأ يوم 4 نوفمبر 2026، فمفيش حاجة اتغيّرت.");
    expect(ar("license.noteUpgradeCreditBoth", { days: 2, plan: "Pro", next: "Growth", date: "20 يناير 2027" })).toBe("ترقية: بتبدأ النهارده، وبيتحسبلك يومين عن اللي فاضل من Pro وGrowth. شغالة لحد 20 يناير 2027.");
    expect(knownTranslator("ar")(NEXT_PLAN_PAID_ERROR)).toBe("باقتك الجاية مدفوعة خلاص وهتبدأ في يومها. تقدر تدفع لها تاني أو لباقتك الحالية، أو ترقّي.");
    expect(knownTranslator("tr")(PLAN_CHANGED_ERROR)).toBe("Paketiniz bu arada değişti. Sayfayı yenileyip kontrol edin.");
  });
});
