import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages } from "@/i18n/dashboard";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, User } from "@/lib/data/types";
import { appState } from "@/lib/license/status";
import { PLAN_INFO, type Plan, type PlanInfo } from "@/lib/plans";
import { chooserPeriods } from "@/lib/billing/plan-choices";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { days, KEY, NOW, setupClient } from "./helpers";
import { fakeStripeBilling, saveAccounts } from "./phase291-fakes";

/**
 * 296 The plans and paying for one, in one place (components/plan-chooser.tsx):
 * a plan's button goes straight to the payment page with the period and the
 * way chosen above it. Nothing is asked first but what the gateway needs
 * (iyzico: the city and address), lifetime is one of the periods, and a plan
 * no way can take is asked for on WhatsApp. The same on the page of an
 * account waiting for its first payment.
 */

const state: { store: MemoryStore; clientId: string; appId: string | null; staff: User | null } = { store: null as never, clientId: "", appId: null, staff: null };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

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
  getClientContext: () => contextNow(),
  getAdminRole: async () => null,
  getCurrentUser: async () => (await contextNow()).user,
}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/env", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/env")>()), encryptionKey: () => Buffer.alloc(32, 7) }));
vi.mock("@/components/announcements", () => ({ AnnouncementBanner: () => null }));
vi.mock("@/components/account-deletion", () => ({ AccountDeletion: () => null }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { payPlanAction } = await import("@/app/actions/billing");
const { default: LicensePage } = await import("@/app/dashboard/license/page");
const { default: PendingPage } = await import("@/app/pending/page");

/** A period the team switched off: neither its price nor a suggested one. */
const OFF = { on: false, egpCents: null, usdCents: null };

/** Three plans with a month, a year and a lifetime price, and one of them the team's highlighted one. */
async function client(options: { methods?: string[]; planProvider?: string; plan?: Plan } = {}) {
  const { store, user, client: of } = await setupClient({ activate: false });
  const app: App = { ...newApp(of.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour" };
  await store.createApp(app);
  if (options.plan) await activateClient(store, { clientId: of.id, appId: app.id, plan: options.plan, activeUntil: days(23), paymentNote: "" }, KEY, NOW);
  await saveAccounts(store);
  await store.setPlatformSetting("iyzico", { apiKeyEncrypted: encryptSetting("iyzico", "sandbox-api", KEY), secretKeyEncrypted: encryptSetting("iyzico", "sandbox-secret", KEY), sandbox: true }, "admin", NOW);
  await store.setPlatformSetting("paymentTesters", { emails: [user.email] }, "admin", NOW);
  // 320 What a plan paid today sends and says (phase320-plan-page.test.ts has the free trial's).
  await store.setPlatformSetting("planTrial", { days: 0, publishing: false }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: options.planProvider ?? "kashier", egpPerUsd: 50, methods: options.methods ?? ["stripe"] } as never, "admin", NOW);
  const priced = (usd: number, featured = false) => ({
    version: 2,
    onRequest: false,
    billingMonths: 1,
    priceCents: usd * 5000,
    usdCents: usd * 100,
    featured,
    periods: { "6": OFF, "24": OFF, "36": OFF, "12": { on: true, egpCents: usd * 50000, usdCents: usd * 1000 }, lifetime: { on: true, egpCents: usd * 300000, usdCents: usd * 6000 } },
  });
  await store.setPlatformSetting("plans", { starter: priced(10), growth: priced(20, true), pro: priced(40) } as never, "admin", NOW);
  clearPlatformSettingsCache();
  Object.assign(state, { store, clientId: of.id, appId: app.id, staff: null });
  return { store, user, client: of, app };
}

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

async function html(page: (props: never) => Promise<ReactElement>, query: Record<string, string> = {}): Promise<string> {
  const element = await page({ searchParams: Promise.resolve(query), params: Promise.resolve({}) } as never);
  const props: ComponentProps<typeof DashboardI18n> = { lang: "en", messages: dashboardMessages("en"), knownEnglish: {}, children: element };
  return renderToStaticMarkup(createElement(DashboardI18n, props));
}

const words = (markup: string) =>
  markup
    .replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .replace(/ (?=[.,:])/g, "")
    .trim();

/** The band with the plans, from its heading to the end of its footer. */
const band = (page: string) => /<section[^>]*data-plan-chooser=""[\s\S]*?<\/section>/.exec(page)?.[0] ?? "";
/** Each plan's card, by its plan. */
const cards = (page: string) =>
  Object.fromEntries(
    band(page)
      .split('<li data-plan="')
      .slice(1)
      .map((part) => [part.slice(0, part.indexOf('"')), part]),
  );
/** What a card's button sends, by field. */
const sent = (card: string) => Object.fromEntries([...card.matchAll(/<input type="hidden" name="(\w+)" value="([^"]*)"/g)].map((m) => [m[1], m[2]]));

beforeEach(() => {
  clearPlatformSettingsCache();
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  clearPlatformSettingsCache();
});

describe("296 choosing a plan", () => {
  it("each plan's button sends it, with the period shown, to the payment page: one place, and nothing to fill in", async () => {
    const { app } = await client();
    const page = await html(LicensePage as never);
    expect(page.match(/data-plan-chooser=""/g)).toHaveLength(1);
    const plans = cards(page);
    expect(Object.keys(plans).slice(0, 3)).toEqual(["starter", "growth", "pro"]);
    for (const [plan, usd] of [["starter", 10], ["growth", 20], ["pro", 40]] as const) {
      expect(sent(plans[plan]!), plan).toEqual({ appId: app.id, plan, period: "1", gateway: "stripe", coupon: "", city: "", address: "", showOnSite: "", renewStorage: "" });
      expect(words(plans[plan]!), plan).toContain(`$${usd} / month`);
      expect(words(plans[plan]!), plan).toContain(`Choose ${PLAN_INFO[plan].name}`);
      // 298 With the day and the price of the next charge.
      expect(words(plans[plan]!), plan).toContain(`Renews on its own on 12 Nov 2026 for $${usd}, until you cancel it.`);
    }
    // No second form: neither a list of plans to choose from again, nor an address, nor a way to pay when there is one.
    for (const gone of ["planChoice", "data-pay-address", 'name="way"', "data-lifetime-offer", "Pay and activate"]) expect(page, gone).not.toContain(gone);
    expect(words(band(page))).toContain("Press a plan to pay on Stripe's secure page. Nour starts on it as soon as the payment is confirmed; your other apps keep their own plans.");
    // The team's highlighted plan.
    expect(words(plans.growth!)).toContain("Most popular");
  });

  it("lifetime is one of the periods, and the plans are its price then", async () => {
    await client();
    const page = await html(LicensePage as never, { period: "lifetime" });
    expect([...band(page).matchAll(/data-period="(\w+)"/g)].map((m) => m[1])).toEqual(["1", "12", "lifetime"]);
    expect(words(band(page))).toContain("Pay once, yours for life");
    const plans = cards(page);
    expect(sent(plans.growth!)).toMatchObject({ plan: "growth", period: "lifetime" });
    expect(words(plans.growth!)).toContain("$1,200 Pay once");
    expect(words(plans.growth!)).toContain(`Get ${PLAN_INFO.growth.name} for life`);
    expect(words(plans.growth!)).not.toContain("Renews on its own");
    expect(band(page)).toContain('data-lifetime-note=""');
    // The month's page has the choice, and none of its cards.
    expect(words(band(await html(LicensePage as never)))).not.toContain("for life");
  });

  it("the button opens Stripe's page with the plan's price, no address asked", async () => {
    const { app } = await client();
    const stripe = fakeStripeBilling();
    vi.stubGlobal("fetch", stripe.fetcher);
    const press = (values: Record<string, string>) => payPlanAction({} as never, form({ appId: app.id, plan: "growth", period: "12", gateway: "stripe", coupon: "", city: "", address: "", showOnSite: "", renewStorage: "", ...values }));
    await expect(press({})).rejects.toMatchObject({ url: expect.stringMatching(/^https:\/\/checkout\.stripe\.test\/cs_/) });
    const session = new URLSearchParams(stripe.calls.find((c) => c.path === "/v1/checkout/sessions")!.body);
    expect(session.get("line_items[0][price_data][unit_amount]")).toBe("20000");
    expect(session.get("mode")).toBe("subscription");
    await expect(press({ period: "lifetime" })).rejects.toMatchObject({ url: expect.stringMatching(/cs_/) });
    expect(new URLSearchParams(stripe.calls.filter((c) => c.path === "/v1/checkout/sessions").at(-1)!.body).get("mode")).toBe("payment");
  });

  it("with more than one way to pay, the way is chosen once, above the plans", async () => {
    await client({ methods: ["stripe", "paypal"] });
    const page = band(await html(LicensePage as never));
    expect([...page.matchAll(/<input type="radio"[^>]*name="way"[^>]*value="(\w+)"/g)].map((m) => m[1])).toEqual(["stripe", "paypal"]);
    expect(sent(cards(page).pro!)).toMatchObject({ gateway: "stripe" });
  });

  it("asks for the city and address only where iyzico takes the payment", async () => {
    const { app } = await client({ methods: ["iyzico"], planProvider: "iyzico" });
    const page = band(await html(LicensePage as never));
    expect(sent(cards(page).growth!)).toMatchObject({ plan: "growth", gateway: "iyzico" });
    expect(page).toContain('data-pay-address=""');
    expect(words(page)).toContain("iyzico needs these two for the payment.");
    const answer = await payPlanAction({} as never, form({ appId: app.id, plan: "growth", period: "1", gateway: "iyzico", city: "", address: "" }));
    expect(answer.errors).toEqual({ city: "Enter your city.", address: "Enter your billing address." });
  });

  it("no way to pay turned on: every plan is asked for on WhatsApp", async () => {
    // Kashier alone, without its keys.
    await client({ methods: ["kashier"] });
    const page = band(await html(LicensePage as never));
    for (const plan of ["starter", "growth", "pro"]) {
      expect(cards(page)[plan], plan).not.toContain('name="gateway"');
      expect(words(cards(page)[plan]!), plan).toContain("Ask us on WhatsApp");
    }
    expect(words(page)).toContain("Press a plan to message our team, who start Nour on it.");
    expect(words(page)).not.toContain("Have a coupon code?");
  });

  it("on a plan already: it renews, a higher one upgrades, a lower one waits for the end of the period", async () => {
    await client({ plan: "growth" });
    const plans = cards(await html(LicensePage as never));
    expect(words(plans.growth!)).toContain("Current plan");
    expect(words(plans.growth!)).toContain(`Extend ${PLAN_INFO.growth.name}`);
    expect(words(plans.pro!)).toContain(`Upgrade to ${PLAN_INFO.pro.name}`);
    expect(words(plans.pro!)).toContain("Upgrade: starts today");
    expect(words(plans.starter!)).toContain("Switch when this period ends");
    expect(plans.starter).not.toContain('name="gateway"');
    // For life, the lower one can be bought now.
    expect(sent(cards(await html(LicensePage as never, { period: "lifetime" })).starter!)).toMatchObject({ plan: "starter", period: "lifetime" });
  });

  it("the waiting page of an account not activated yet has the same plans, and an agency's client doesn't", async () => {
    const { store, client: of, app } = await client();
    await store.updateClient(of.id, { status: "pending" } as never, NOW);
    const page = await html(PendingPage as never);
    expect(sent(cards(page).growth!)).toMatchObject({ appId: app.id, plan: "growth", period: "1", gateway: "stripe" });
    expect(words(page)).not.toContain("Pay by card");
    vi.spyOn(store, "getAgency").mockResolvedValue({ id: "ag1", status: "active", name: "Nile Apps", clientId: "other" } as never);
    await store.updateClient(of.id, { agencyId: "ag1" } as never, NOW);
    expect(band(await html(PendingPage as never))).toBe("");
  });

  it("the periods say what they save: the same percent for all the plans, or up to the most", () => {
    const priced = (id: Plan, month: number, year: number): PlanInfo => ({
      ...PLAN_INFO[id],
      onRequest: false,
      priceCents: month * 50,
      usdCents: month,
      billingMonths: 1,
      periods: { "6": OFF, "24": OFF, "36": OFF, lifetime: OFF, "12": { on: true, egpCents: year * 50, usdCents: year } },
    });
    const view = { display: "USD", egpPerUsd: 50 } as const;
    expect(chooserPeriods([priced("starter", 1000, 10800), priced("growth", 2000, 21600)], view, null).periods).toEqual([
      { key: "1", saving: null, upTo: false },
      { key: "12", saving: 10, upTo: false },
    ]);
    expect(chooserPeriods([priced("starter", 1000, 10800), priced("growth", 2000, 19200)], view, null).periods.at(-1)).toEqual({ key: "12", saving: 20, upTo: true });
  });
});
