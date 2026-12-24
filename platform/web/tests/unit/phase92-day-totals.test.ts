import { randomUUID } from "node:crypto";
import { createElement, type ComponentProps, type ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages } from "@/i18n/dashboard";
import { activateClient } from "@/lib/admin/clients";
import { daysToCount } from "@/lib/analytics/aggregate";
import { parseBatch, storeBatch } from "@/lib/analytics/ingest";
import { appZone } from "@/lib/analytics/zone";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { notifyAuto } from "@/lib/hosted/auto-notifications";
import { saveCampaign } from "@/lib/hosted/campaigns";
import { announce, serviceAccountOf } from "@/lib/hosted/notify";
import { appState } from "@/lib/license/status";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { campaignApp, input, PLATFORM, pushRecorder } from "./campaigns-store-suite";
import { days, KEY, NOW, setupClient } from "./helpers";

/**
 * 92.15 The dashboard's pages that show a number counted from the app's
 * visits without being the analytics report: how many opened a notification
 * or a campaign, and the versions people use. The phone app's first screen
 * no longer counts the day, so each of them counts it when it opens: the
 * number is now's, not last night's. An app with nothing to count isn't.
 */
const state: { store: MemoryStore; app: App } = { store: new MemoryStore(), app: null as never };

async function contextNow() {
  const app = (await state.store.getAppById(state.app.id))!;
  const client = (await state.store.getClientById(app.clientId))!;
  const user = (await state.store.getUserById(client.userId))!;
  const licenses = await state.store.listLicensesByClient(client.id);
  const license = licenses.find((l) => l.appId === app.id) ?? null;
  const now = appState(client, license, new Date());
  return { user, client, app, apps: [app], license, licenses, state: now, account: now, staff: null, member: null, access: OWNER_ACCESS, businesses: [], agency: null };
}

vi.mock("@/lib/auth/session", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/auth/session")>()), clientFor: () => contextNow(), requireClient: () => contextNow(), getCurrentUser: async () => null }));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => KEY }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), usePathname: () => "/dashboard", useRouter: () => ({ push() {}, refresh() {}, replace() {} }), useSearchParams: () => new URLSearchParams() }));

const { default: NotificationsPage } = await import("@/app/dashboard/notifications/page");
const { default: CampaignsPage } = await import("@/app/dashboard/notifications/campaigns/page");
const { default: CampaignPage } = await import("@/app/dashboard/notifications/campaigns/[id]/page");
const { default: BuildsPage } = await import("@/app/dashboard/builds/page");
const { renderToReadableStream } = await import("react-dom/server");

/** The page as the server renders it, its words alone, with a bar between one element's and the next's. */
async function words(element: ReactElement): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(createElement(DashboardI18n, { lang: "en", messages: dashboardMessages("en"), knownEnglish: {} } as ComponentProps<typeof DashboardI18n>, element), { onError: (error) => void (failure ??= error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return html.replace(/<!--.*?-->/g, "").replace(/<(script|style|template)\b.*?<\/\1>/gs, "").replace(/<[^>]+>/g, "|").replace(/\s*\|[\s|]*/g, "|");
}
const notifications = async () => words(await NotificationsPage());
const campaigns = async () => words(await CampaignsPage({ searchParams: Promise.resolve({}) }));
const campaign = async (id: number) => words(await CampaignPage({ params: Promise.resolve({ id: String(id) }), searchParams: Promise.resolve({}) }));
const builds = async () => words(await BuildsPage({ params: Promise.resolve({}), searchParams: Promise.resolve({}) } as never));

/** What a phone sends as it is used, stored as the app's address stores it (POST /api/v1/events). */
async function visit(event: Record<string, unknown>, { install = randomUUID() as string, version = "1.0.0" } = {}) {
  const now = new Date();
  const zone = await appZone(state.store, state.app);
  const batch = parseBatch({ install_id: install, platform: "android", app_version: version, events: [{ at: now.toISOString(), ...event }] }, now, zone);
  if (!batch.ok) throw new Error(batch.message);
  await storeBatch(state.store, state.app.id, batch, null, now, zone);
}
/** The days of the app's visits counted from now on (each is about ten reads and writes). */
function counting(): () => string[] {
  const days: string[] = [];
  const read = state.store.listAnalyticsEvents.bind(state.store);
  vi.spyOn(state.store, "listAnalyticsEvents").mockImplementation((appId, day) => (days.push(day), read(appId, day)));
  return () => days.splice(0);
}

/** A Store or News app on Yallapp with a plan that has everything: nothing sent yet, and nobody on it. */
async function plainApp(type: "store" | "news") {
  const { store, client } = await setupClient({ activate: false });
  const app: App = { ...newApp(client.id, null, NOW, type), backend: "hosted", connector: { kind: type === "store" ? "catalog" : "articles" } };
  await store.createApp(app);
  await activateClient(store, { clientId: client.id, appId: app.id, plan: "pro", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
  state.store = store;
  state.app = app;
}
/** The News app of the campaigns' own tests, with push on and three people's phones. */
async function newsApp() {
  state.store = new MemoryStore();
  state.app = (await campaignApp(state.store)).app;
}
/** A minute goes by. */
const later = () => vi.setSystemTime(new Date(Date.now() + 60_000));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  clearPlatformSettingsCache();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  clearPlatformSettingsCache();
});

describe("92.15 a page's number from the day's visits is now's", () => {
  /** A notification to everyone, and a phone opening it. */
  const saleSent = async (send = pushRecorder().send) => {
    const { notification } = await announce({ store: state.store, app: state.app, title: "Big sale", body: "Until Sunday.", account: serviceAccountOf(state.app, KEY), now: NOW, send });
    return () => visit({ type: "push_open", notification_id: String(notification.id), push_type: "announcement" });
  };
  const opened = async () => /\|Opened\|(\d+)\|/.exec(await notifications())?.[1];

  it("Notifications: the phones that opened what went out", async () => {
    await newsApp();
    const open = await saleSent();
    expect(await opened()).toBe("0");
    later();
    await open();
    expect(await opened()).toBe("1");
    // Another phone, after the day was counted.
    later();
    await open();
    expect(await opened()).toBe("2");
  });

  it("Notifications: also when the push broke off after some phones had it, so none is on record", async () => {
    await newsApp();
    const open = await saleSent(async () => {
      throw new Error("Firebase stopped answering.");
    });
    later();
    await open();
    expect(await opened()).toBe("1");
  });

  it("Notifications: the automatic ones' opens", async () => {
    await plainApp("store");
    const person = (await state.store.createHostedUser({ appId: state.app.id, phone: "+905331234567", name: "Reader", email: null, city: null, now: NOW }))!;
    expect(await notifyAuto({ store: state.store, key: KEY, now: NOW, send: pushRecorder().send }, state.app, "cart_left", [{ userId: person.id, ref: "cart-1", values: { product: "Mug", app: "Nour" } }])).toMatchObject({ people: 1 });
    later();
    await visit({ type: "push_open", push_type: "cart_left" });
    expect(await notifications()).toContain("|Last 30 days: 1 people · 1 opened|");
  });

  it("Campaigns: a campaign's opens, on the list and on its own page", async () => {
    await newsApp();
    const deps = { store: state.store, key: KEY, now: NOW, platformUrl: PLATFORM, send: pushRecorder().send };
    const sent = await saveCampaign(deps, state.app, await state.store.getLicenseForApp(state.app.clientId, state.app.id), input({ when: "now" }), { by: "owner@cedar.test", pages: [] });
    if (!sent.ok) throw new Error(sent.message);
    const [send] = await state.store.listCampaignSends(state.app.id, [sent.campaign.id]);
    later();
    await visit({ type: "push_open", notification_id: String(send!.notificationId), push_type: "announcement" });
    expect(await campaign(sent.campaign.id)).toContain("|Opened|1|");
    later();
    await visit({ type: "push_open", notification_id: String(send!.notificationId), push_type: "announcement" });
    const list = await campaigns();
    expect(list).toContain("|Opened|2|");
    // What the pages say about it holds: nothing waits for the night.
    expect(list).toContain("|Opens come from your app's analytics.|".replace("'", "&#x27;"));
  });

  it("Builds: the versions people use, in the app's own day", async () => {
    await plainApp("news");
    // Past midnight in the app's time zone (Istanbul), still the day before in UTC.
    vi.setSystemTime(new Date("2026-10-12T22:30:00.000Z"));
    expect(await builds()).toContain("|No statistics yet: versions in use show here once people open your app.|");
    await visit({ type: "app_open" }, { version: "2.4.0" });
    expect(await builds()).toContain("|2.4.0|1|100%|");
    later();
    await visit({ type: "app_open" }, { version: "2.5.0" });
    expect(await builds()).toContain("|2.5.0|1|50%|2.4.0|1|50%|");
  });

  it("counts no day while there is nothing to show: nothing sent, or nobody on the app", async () => {
    await newsApp();
    const deps = { store: state.store, key: KEY, now: NOW, platformUrl: PLATFORM };
    const draft = await saveCampaign(deps, state.app, await state.store.getLicenseForApp(state.app.clientId, state.app.id), input(), { by: "owner@cedar.test", pages: [] });
    if (!draft.ok) throw new Error(draft.message);
    const counted = counting();
    await builds();
    await visit({ type: "app_open" });
    await notifications();
    await campaigns();
    await campaign(draft.campaign.id);
    expect(counted()).toEqual([]);
  });

  it("counts only the days with visits that came since they were counted", async () => {
    await plainApp("news");
    const counted = counting();
    // The day before yesterday's visits, which no night counted, then today's: not the empty days around them.
    vi.setSystemTime(days(-2));
    await visit({ type: "app_open" }, { version: "2.3.0" });
    vi.setSystemTime(NOW);
    await visit({ type: "app_open" }, { version: "2.4.0" });
    expect(await builds()).toContain("|2.4.0|1|50%|2.3.0|1|50%|");
    expect(counted()).toEqual(["2026-10-10", "2026-10-12"]);
    await builds();
    expect(counted()).toEqual([]);
    later();
    await visit({ type: "app_open" }, { version: "2.4.0" });
    expect(await builds()).toContain("|2.4.0|2|67%|2.3.0|1|33%|");
    expect(counted()).toEqual(["2026-10-12"]);
    // The report still counts the empty days, for its weekly and monthly users.
    expect((await daysToCount(state.store, state.app.id, NOW, [], "Europe/Istanbul"))).toContain("2026-10-11");
  });
});
