import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { browserWords } from "@/lib/dashboard-words";
import { appState } from "@/lib/license/status";
import { newAccount } from "@/lib/publishing/accounts";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { days, KEY, NOW } from "./helpers";

/**
 * 283.13 The email a client adds in Google Play (and the App Store) so our
 * team publishes the app stands on a card of its own on Publishing, with
 * Copy, before the owner has chosen who publishes, when they publish it
 * themselves, and when our team does.
 */
const state: { store: MemoryStore; clientId: string; appId: string } = { store: null as never, clientId: "", appId: "" };

async function contextNow() {
  const client = (await state.store.getClientById(state.clientId))!;
  const user = (await state.store.getUserById(client.userId))!;
  const apps = await state.store.listAppsByClient(client.id);
  const licenses = await state.store.listLicensesByClient(client.id);
  const app = apps.find((a) => a.id === state.appId)!;
  const license = licenses.find((l) => l.appId === app.id) ?? null;
  const now = appState(client, license, new Date());
  return { user, client, app, apps, license, licenses, state: now, account: now, staff: null, member: null, access: OWNER_ACCESS, businesses: [], agency: null };
}

vi.mock("@/lib/auth/session", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/auth/session")>()), clientFor: () => contextNow(), requireClient: () => contextNow(), getClientContext: () => contextNow(), getCurrentUser: async () => (await contextNow()).user, getAdminRole: async () => null }));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => KEY }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-yallapp-path": "/dashboard/publishing" }), cookies: async () => ({ get: () => undefined, has: () => false }) }));
vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), usePathname: () => "/dashboard/publishing", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined, back: () => undefined }) }));

const EMAIL = "publish@example.com";

async function drawn(patch: Partial<App>): Promise<string> {
  await state.store.updateApp(state.appId, patch, NOW);
  const { default: Page } = await import("@/app/dashboard/publishing/page");
  const page = (await (Page as (props: unknown) => Promise<ReactElement>)({ params: Promise.resolve({}), searchParams: Promise.resolve({}) })) as ReactElement;
  const stream = await renderToReadableStream(createElement(DashboardI18n, browserWords({ lang: "en", brand: null }) as ComponentProps<typeof DashboardI18n>, page));
  await stream.allReady;
  return new Response(stream).text();
}

beforeEach(async () => {
  clearPlatformSettingsCache();
  const store = (state.store = new MemoryStore());
  const { client } = await registerClient(store, { name: "Rose Shop", email: "rose@example.com", whatsapp: "+201001234567", siteUrl: "https://rose.example.com", password: null }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), appName: "Rose", siteUrl: "https://rose.example.com" };
  await store.createApp(app);
  state.clientId = client.id;
  state.appId = app.id;
  await activateClient(store, { clientId: client.id, appId: app.id, plan: "pro", activeUntil: days(23, new Date()), paymentNote: "" }, KEY, NOW);
  await store.setPlatformSetting("publishingAccounts", { accounts: [newAccount(EMAIL, NOW)] }, "test", NOW);
});

describe("283.13 the email to add in Google Play", () => {
  it.each([
    ["nobody has chosen who publishes yet", { publishingMode: null, publishingDoneAt: null }],
    ["the owner publishes it", { publishingMode: "self", publishingDoneAt: NOW }],
    ["our team publishes it", { publishingMode: "managed", publishingDoneAt: NOW }],
  ] as [string, Partial<App>][])("shows on its own card when %s", async (_when, patch) => {
    const html = await drawn(patch);
    const card = /<div[^>]*data-team-email="([^"]+)"[\s\S]*?<\/ul>/.exec(html);
    expect(card?.[1]).toBe(EMAIL);
    expect(card![0]).toContain(`>${EMAIL}</code>`);
    expect(card![0]).toContain("Copy");
    expect(card![0]).toMatch(/Google Play/);
    expect(html.match(/data-team-email=/g)).toHaveLength(1);
    // 283.14 Before the stores' links and the download page, which stood over it, two screens long.
    const order = ["data-team-email=", 'id="h-store-links"', 'id="h-download-page"'].map((mark) => html.indexOf(mark));
    expect(Math.min(...order)).toBeGreaterThan(0);
    expect(order).toEqual([...order].sort((x, y) => x - y));
  });
});
