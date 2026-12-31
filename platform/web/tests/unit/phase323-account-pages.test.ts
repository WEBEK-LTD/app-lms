import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement, type ComponentProps, type ReactElement } from "react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages } from "@/i18n/dashboard";
import { registerClient } from "@/lib/auth/accounts";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { appState } from "@/lib/license/status";
import { recordSignUp } from "@/lib/milestones/record";
import type { Plan } from "@/lib/plans";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { REGULAR_PLAN_CLOSED } from "@/lib/regular-editor";
import { scanPage } from "@/lib/scan/site-scan";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { NOW } from "./helpers";
import { saveAccounts } from "./phase291-fakes";

/**
 * 323 The regular editor closed to new customers, on the account's pages
 * and in its actions: a new account finds Studio and its plans only and is
 * led there from every old way in; a customer of the regular editor finds
 * everything as it was.
 */

const state: { store: MemoryStore; clientId: string; realty: RealtyStore; chosen: string | null } = { store: null as never, clientId: "", realty: null as never, chosen: null };

const BLOBS = mkdtempSync(join(tmpdir(), "phase323-pages-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

async function contextNow() {
  const client = (await state.store.getClientById(state.clientId))!;
  const user = (await state.store.getUserById(client.userId))!;
  const apps = await state.store.listAppsByClient(client.id);
  const app = apps.find((a) => a.id === state.chosen) ?? apps[0] ?? null;
  const licenses = await state.store.listLicensesByClient(client.id);
  const license = licenses.find((l) => l.appId === (app?.id ?? null)) ?? null;
  const now = appState(client, license, new Date());
  return { user, client, app, apps, license, licenses, state: now, account: now, staff: null, member: null, access: OWNER_ACCESS, businesses: [], agency: null };
}

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  clientFor: () => contextNow(),
  requireClient: () => contextNow(),
  getClientContext: () => contextNow(),
  getAdminRole: async () => null,
  getCurrentUser: async () => (await contextNow()).user,
  requireUser: async () => (await contextNow()).user,
  chooseApp: async (id: string | null) => void (state.chosen = id),
  sessionPhone: async () => null,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/realty/store/get", () => ({ getRealtyStore: async () => state.realty }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => Buffer.alloc(32, 7) }));
vi.mock("@/components/announcements", () => ({ AnnouncementBanner: () => null }));
vi.mock("@/components/account-deletion", () => ({ AccountDeletion: () => null }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, set: () => undefined }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
  usePathname: () => "/start",
  useRouter: () => ({ push: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", style: { fontFamily: "Cairo" }, variable: "" }) }));
vi.mock("@/lib/scan/site-scan", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/scan/site-scan")>();
  return {
    ...real,
    scanSite: async (address: string) => {
      if (address.includes("gone")) throw new real.ScanError("unreachable", "gone");
      return { ...real.scanPage({ url: "https://harbourbooks.example/", html: readFileSync(join(__dirname, "fixtures/sites/shopify.html"), "utf8") }), logoUrl: null, iconUrl: null };
    },
  };
});

const { default: StartPage } = await import("@/app/start/page");
const { default: PickPage } = await import("@/app/start/[demo]/page");
const { default: LicensePage } = await import("@/app/dashboard/license/page");
const { default: PendingPage } = await import("@/app/pending/page");
const { default: AppTypePage } = await import("@/app/dashboard/app-type/page");
const { default: StudioHome } = await import("@/app/studio/page");
const { default: BuilderPage } = await import("@/app/dashboard/builder/page");
const { startFromDemoAction } = await import("@/app/actions/start");
const { chooseAppTypeAction, startFromWebsiteAction, switchAppAction } = await import("@/app/actions/dashboard");
const { openRegularAppsAction } = await import("@/app/actions/studio-projects");
const { payPlanAction } = await import("@/app/actions/billing");
const { renderToReadableStream } = await import("react-dom/server");

const goes = (run: Promise<unknown>) =>
  run.then(
    () => null,
    (e: unknown) => {
      if (e instanceof Redirected) return e.url;
      throw e;
    },
  );
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};

async function html(page: unknown, query: Record<string, string> = {}, params: Record<string, string> = {}): Promise<string> {
  const element = await (page as (props: never) => Promise<ReactElement>)({ searchParams: Promise.resolve(query), params: Promise.resolve(params) } as never);
  const props: ComponentProps<typeof DashboardI18n> = { lang: "en", messages: dashboardMessages("en"), knownEnglish: {}, children: element };
  let failure: unknown = null;
  const stream = await renderToReadableStream(createElement(DashboardI18n, props), { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const out = await new Response(stream).text();
  if (failure) throw failure;
  return out;
}
const words = (markup: string) => markup.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replace(/\s+/g, " ");
/** What nobody new may read: the other editor, or one of its plans by its price. */
const REGULAR = /app editor|regular (app|plan|editor)|Pages & look|\b(Starter|Growth)\b/i;

const OFF = { on: false, egpCents: null, usdCents: null };
/** Nour's account, made today, with every plan on sale; `closed` as the owner left it. */
async function nour(closed = true) {
  const store = new MemoryStore();
  const { user, client } = await registerClient(store, { name: "Nour", email: "nour@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.updateClient(client.id, { status: "active" }, NOW);
  await saveAccounts(store);
  await store.setPlatformSetting("paymentTesters", { emails: [user.email] }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: ["stripe"] } as never, "admin", NOW);
  const priced = (usd: number) => ({ version: 2, onRequest: false, billingMonths: 1, priceCents: usd * 5000, usdCents: usd * 100, periods: { "6": OFF, "24": OFF, "36": OFF, "12": { on: true, egpCents: usd * 50000, usdCents: usd * 1000 }, lifetime: OFF } });
  await store.setPlatformSetting("plans", { starter: priced(10), growth: priced(20), studio_1: { ...priced(77), name: "Atelier", offered: true }, studio_2: { ...priced(99), name: "Maison", offered: true } } as never, "admin", NOW);
  await store.setPlatformSetting("regularEditor", { open: !closed }, "x@y.z", new Date());
  clearPlatformSettingsCache();
  Object.assign(state, { store, clientId: client.id, realty: new MemoryRealtyStore(), chosen: null });
  return { store, client };
}
async function withApp(who: Awaited<ReturnType<typeof nour>>, section: "studio" | null) {
  const app: App = { ...newApp(who.client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour", ...(section ? { section } : {}) };
  await who.store.createApp(app);
  return app;
}
const chose = (store: MemoryStore, client: Parameters<typeof recordSignUp>[1], plan: Plan) =>
  recordSignUp(store, client, { utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: null, plan, period: "12" } as never);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  clearPlatformSettingsCache();
});
afterEach(() => {
  clearPlatformSettingsCache();
  vi.useRealTimers();
});

describe("323 /start for a new account", () => {
  it("shows Studio's templates only, whatever the link asks for", async () => {
    await nour();
    const page = await html(StartPage, { for: "editor" });
    expect(page).not.toContain("other-types");
    expect(words(page)).not.toMatch(REGULAR);
    expect(page).toContain("not-sure");
    expect(page).toContain("/studio/new");
    // Open again: the types are back.
    await nour(false);
    const open = await html(StartPage, { for: "editor" });
    expect(open).toContain('id="other-types"');
    expect(words(open)).toContain("App editor");
  });

  it("says the plan chosen on the website only when the account may have it", async () => {
    const who = await nour();
    await chose(who.store, who.client, "growth");
    expect(words(await html(StartPage))).not.toMatch(REGULAR);
    const other = await nour();
    await chose(other.store, other.client, "studio_2");
    expect(words(await html(StartPage))).toContain("Maison");
  });

  it("an App editor demo leads back to Studio's templates, and isn't made", async () => {
    await nour();
    const { pickerSections, productOf, slugOf } = await import("@/lib/demo/picker");
    const slug = slugOf(pickerSections().editor[0]!);
    expect(await goes(html(PickPage, {}, { demo: slug }))).toBe("/start");
    expect(await goes(startFromDemoAction(form({ demo: slug, name: "Nour" })))).toBe("/start");
    expect(await state.store.listAppsByClient(state.clientId)).toEqual([]);
    // A Studio demo opens, with nothing about the other editor.
    const { studio } = pickerSections();
    expect(studio.length).toBeGreaterThan(5);
    expect(studio.every((id) => productOf(id) === "studio")).toBe(true);
    for (const id of studio) expect(words(await html(PickPage, {}, { demo: slugOf(id) })), id).not.toMatch(REGULAR);
    await nour(false);
    expect(await goes(html(PickPage, {}, { demo: slug }))).toBeNull();
  });

  it("a website that can't be read says so there, in an open form", async () => {
    await nour();
    const page = await html(StartPage, { site_error: "unreachable", site: "gone.example" });
    expect(words(page)).toContain("Your website couldn't be reached.");
    expect(page).toContain('value="gone.example"');
  });
});

describe("323 the old ways to a regular app", () => {
  it("lead a new account to /start, and one with Studio projects to a new one", async () => {
    const who = await nour();
    expect(await goes(html(AppTypePage))).toBe("/start");
    expect(await goes(chooseAppTypeAction(form({ kind: "store" })))).toBe("/start");
    expect(await goes(switchAppAction(form({ appId: "new" })))).toBe("/start?new=1");
    await withApp(who, "studio");
    expect(await goes(html(AppTypePage, { new: "1" }))).toBe("/start?new=1");
    expect(await goes(chooseAppTypeAction(form({ kind: "store", new: "1" })))).toBe("/start?new=1");
    expect(await goes(openRegularAppsAction())).toBe("/studio");
    expect(await who.store.listAppsByClient(who.client.id)).toHaveLength(1);
  });

  it("stay as they were for a customer of the regular editor, and for everyone once it's open", async () => {
    const who = await nour();
    await withApp(who, null);
    expect(await goes(switchAppAction(form({ appId: "new" })))).toBe("/start?new=1&for=editor");
    expect(await goes(html(AppTypePage, { new: "1" }))).toBeNull();
    expect(await goes(openRegularAppsAction())).toBe("/dashboard");
    await nour(false);
    expect(await goes(html(AppTypePage))).toBeNull();
    expect(await goes(openRegularAppsAction())).toBe("/dashboard/app-type?new=1");
  });

  it("a website starts a Studio project, connected next; what went wrong is said on /start", async () => {
    const who = await nour();
    expect(await goes(startFromWebsiteAction(form({ site: "gone.example" })))).toBe("/start?site_error=unreachable&site=gone.example#not-sure");
    expect(await goes(startFromWebsiteAction(form({ site: "harbourbooks.example" })))).toBe("/studio/project/setup?step=website&source=shopify");
    const [made] = await who.store.listAppsByClient(who.client.id);
    expect(made).toMatchObject({ section: "studio", appType: "store", siteUrl: "https://harbourbooks.example/" });
    expect(state.chosen).toBe(made!.id);
    // Without `new` in the form too: this account has a project already.
    expect(await goes(startFromWebsiteAction(form({ site: "gone.example" })))).toBe("/start?new=1&site_error=unreachable&site=gone.example#not-sure");
  });

  it("the guide and Studio's home name nothing else", async () => {
    const who = await nour();
    expect(words(await html(BuilderPage))).not.toMatch(REGULAR);
    await withApp(who, "studio");
    const home = await html(StudioHome);
    expect(words(home)).not.toMatch(REGULAR);
    await withApp(who, null);
    expect(words(await html(StudioHome))).toContain("Regular apps");
  });
});

describe("323 the plans a new account sees and pays", () => {
  const plansOn = (page: string) => [...page.matchAll(/<li data-plan="([^"]+)"/g)].map((m) => m[1]);

  it("are Studio's, before the first project too, and on the page that waits for a plan", async () => {
    const who = await nour();
    const page = await html(LicensePage);
    expect(plansOn(page)).toContain("studio_1");
    expect(plansOn(page).filter((id) => !id!.startsWith("studio"))).toEqual([]);
    expect(words(page)).not.toMatch(REGULAR);
    await who.store.updateClient(who.client.id, { status: "pending" }, NOW);
    const pending = await html(PendingPage);
    expect(plansOn(pending)).toContain("studio_1");
    expect(plansOn(pending).filter((id) => !id!.startsWith("studio"))).toEqual([]);
    expect(words(pending)).not.toMatch(REGULAR);
  });

  it("are the regular ones, as before, for its customers and once it's open", async () => {
    const who = await nour();
    await withApp(who, null);
    expect(plansOn(await html(LicensePage))).toContain("growth");
    await nour(false);
    const page = plansOn(await html(LicensePage));
    expect(page).toContain("growth");
    expect(page).not.toContain("studio_1");
  });

  it("a regular plan sent anyway is refused with a message, and nothing is recorded", async () => {
    const who = await nour();
    const answer = await payPlanAction({} as never, form({ appId: "", plan: "growth", period: "12", gateway: "stripe" }));
    expect(answer).toMatchObject({ errors: { plan: REGULAR_PLAN_CLOSED } });
    expect(await who.store.listPlanPayments({ clientId: who.client.id, deleted: "with", limit: 5 })).toEqual([]);
  });
});

it("323 the fixtures are what the scan reads", () => {
  expect(scanPage({ url: "https://harbourbooks.example/", html: readFileSync(join(__dirname, "fixtures/sites/shopify.html"), "utf8") }).platform.id).toBe("shopify");
});
