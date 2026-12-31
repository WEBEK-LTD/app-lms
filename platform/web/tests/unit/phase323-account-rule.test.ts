import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dashboardMessages, knownTranslator } from "@/i18n/dashboard";
import { KINDS, kindById } from "@/lib/app/kinds";
import { newApp } from "@/lib/app/setup";
import type { BotAnswers } from "@/lib/bot/answers";
import { makeFromAnswers } from "@/lib/bot/create";
import { activateWithFreeCoupon, startPlanPayment } from "@/lib/billing/plan-payment";
import { dashboardNav } from "@/lib/dashboard/nav";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Coupon } from "@/lib/data/types";
import { BUILT_IN_APP_DEFAULTS } from "@/lib/pages/defaults";
import { PLAN_INFO, plansWith, type Plan } from "@/lib/plans";
import { mayUseRegularEditor, planFamilyFor, REGULAR_PLAN_CLOSED, regularEditorOpen, RegularPlanClosedError } from "@/lib/regular-editor";
import { draftFromScan } from "@/lib/scan/draft";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { appWords } from "@/lib/studio/app-words";
import { makeStudioFromSite, studioSourceOf } from "@/lib/studio/from-site";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { scanPage } from "@/lib/scan/site-scan";
import { readFileSync } from "node:fs";
import { days, KEY, NOW, setupClient } from "./helpers";

/**
 * 323 The regular editor closed to new customers: who keeps it, what is
 * refused to the others whatever they send, and what they make instead, a
 * Studio project of every kind.
 */

const realty = vi.hoisted(() => ({}) as { store: RealtyStore });
vi.mock("@/lib/realty/store/get", () => ({ getRealtyStore: async () => realty.store }));

const BLOBS = mkdtempSync(join(tmpdir(), "phase323-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

beforeEach(() => {
  realty.store = new MemoryRealtyStore();
  clearPlatformSettingsCache();
});

async function set(store: MemoryStore, open: boolean) {
  await store.setPlatformSetting("regularEditor", { open }, "x@y.z", new Date());
  clearPlatformSettingsCache();
}

/** An account made today, the regular editor closed. */
async function newcomer(options: Parameters<typeof setupClient>[0] = { activate: false }) {
  const setup = await setupClient(options);
  await set(setup.store, false);
  return setup;
}

const regularApp = (clientId: string, name = "Ada Shop"): App => ({ ...newApp(clientId, null, NOW, "store"), appName: name });
const project = (clientId: string, name = "Ada Studio", at = NOW): App => ({ ...newApp(clientId, null, at, "store"), appName: name, section: "studio" });

const priced = (id: Plan) => ({ ...PLAN_INFO[id], highlights: [...PLAN_INFO[id].highlights], features: [...PLAN_INFO[id].features], priceCents: 30000, onRequest: false, billingMonths: 1 as const });
const PLANS = plansWith({ starter: priced("starter"), studio_1: priced("studio_1") });
const FREE: Coupon = {
  id: "c-1", code: "FREE", note: "", discount: { kind: "percent", percent: 100 }, plans: null, periods: null, validFrom: null, validUntil: null, maxRedemptions: null,
  maxPerClient: null, firstPaymentOnly: false, active: true, createdAt: NOW, updatedAt: NOW, createdBy: "x@y.z",
};
const EGP_300 = { cents: 30000, currency: "EGP" as const };

const give = (setup: Awaited<ReturnType<typeof newcomer>>, plan: Plan) =>
  activateWithFreeCoupon({
    store: setup.store, client: setup.client, plan: PLANS[plan], coupon: { ok: true, coupon: FREE, fullCents: 30000, discountCents: 30000, amountCents: 0 }, charged: EGP_300, encryptionKey: KEY, now: NOW,
  });

describe("323 who keeps the regular editor", () => {
  it("closed: a new account and one with Studio projects only don't", async () => {
    const { store, client } = await newcomer();
    expect(await regularEditorOpen(store)).toBe(false);
    expect(await mayUseRegularEditor(store, client, [])).toBe(false);
    await store.createApp(project(client.id));
    const apps = await store.listAppsByClient(client.id);
    expect(await mayUseRegularEditor(store, client, apps)).toBe(false);
    expect(await planFamilyFor(store, { client, app: null, apps: [] })).toBe("studio");
    // Opened in the admin, everything is back at once.
    await set(store, true);
    expect(await mayUseRegularEditor(store, client, apps)).toBe(true);
    expect(await planFamilyFor(store, { client, app: null, apps: [] })).toBe("regular");
  });

  it("closed: whoever has a regular app keeps it, a team member who sees only Studio projects too, and one just deleted", async () => {
    const { store, client } = await newcomer();
    const shop = regularApp(client.id);
    await store.createApp(shop);
    expect(await mayUseRegularEditor(store, client, [shop])).toBe(true);
    expect(await mayUseRegularEditor(store, client, [project(client.id)])).toBe(true);
    expect(await planFamilyFor(store, { client, app: shop, apps: [shop] })).toBe("regular");
    expect(await planFamilyFor(store, { client, app: project(client.id), apps: [shop] })).toBe("studio");
  });

  it("closed: a regular plan given before the first app, an agency's client and the agency's own account keep it", async () => {
    const paid = await newcomer({ plan: "growth" });
    expect(await mayUseRegularEditor(paid.store, paid.client, [])).toBe(true);
    const { store, client } = await newcomer();
    expect(await mayUseRegularEditor(store, { ...client, agencyId: "agency-1" }, [])).toBe(true);
    const agency = vi.spyOn(store, "getAgencyByClient");
    agency.mockResolvedValue({ status: "active" } as never);
    expect(await mayUseRegularEditor(store, client, [])).toBe(true);
    agency.mockResolvedValue({ status: "ended" } as never);
    expect(await mayUseRegularEditor(store, client, [])).toBe(false);
  });
});

describe("323 paying for a plan", () => {
  const start = (setup: Awaited<ReturnType<typeof newcomer>>, plan: Plan, fetcher: typeof fetch) =>
    startPlanPayment({
      store: setup.store, account: { provider: "iyzico", keys: { apiKey: "yallapp-api", secretKey: "yallapp-secret", sandbox: true } }, fetcher, now: NOW, client: setup.client, user: setup.user, plan: PLANS[plan],
      billing: { city: "Istanbul", address: "Bağdat Caddesi 1, Kadıköy" }, ip: "203.0.113.5", callbackUrls: (t) => ({ returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null }),
      offer: { shown: EGP_300, charged: EGP_300, line: null },
    } as Parameters<typeof startPlanPayment>[0]);

  it("a regular plan is refused before the gateway is asked and nothing is recorded, nor given by a coupon", async () => {
    const setup = await newcomer();
    const fetcher = vi.fn();
    await expect(start(setup, "starter", fetcher as never)).rejects.toThrow(RegularPlanClosedError);
    expect(fetcher).not.toHaveBeenCalled();
    await expect(give(setup, "starter")).rejects.toThrow(REGULAR_PLAN_CLOSED);
    expect(await setup.store.listPlanPayments({ clientId: setup.client.id, deleted: "with", limit: 5 })).toEqual([]);
    expect(await setup.store.listLicensesByClient(setup.client.id)).toEqual([]);
  });

  it("a customer of the regular editor pays its plans as before", async () => {
    const setup = await newcomer();
    await setup.store.createApp(regularApp(setup.client.id));
    expect((await give(setup, "starter"))!.activation.license.plan).toBe("starter");
  });

  it("a Studio plan before the first project is that project's; a regular one still waits for the first regular app", async () => {
    const setup = await newcomer();
    const done = (await give(setup, "studio_1"))!;
    expect(done.activation.license.appId).toBeNull();
    const first = project(setup.client.id);
    await setup.store.createApp(first);
    expect(await setup.store.getLicenseForApp(setup.client.id, first.id)).toMatchObject({ id: done.activation.license.id, plan: "studio_1" });
    expect(await setup.store.listPlanPayments({ appId: first.id, limit: 5 })).toMatchObject([{ id: done.payment.id }]);
    const second = project(setup.client.id, "Second", days(1));
    await setup.store.createApp(second);
    expect(await setup.store.getLicenseForApp(setup.client.id, second.id)).toBeNull();

    const given = await newcomer({ plan: "growth" });
    const studio = project(given.client.id);
    await given.store.createApp(studio);
    expect(await given.store.getLicenseForApp(given.client.id, studio.id)).toBeNull();
    const shop = regularApp(given.client.id);
    await given.store.createApp(shop);
    expect(await given.store.getLicenseForApp(given.client.id, shop.id)).toMatchObject({ plan: "growth" });
  });

  it("the refusal is said in each language", () => {
    for (const lang of ["ar", "tr"] as const) {
      const said = knownTranslator(lang)(REGULAR_PLAN_CLOSED);
      expect(said).not.toBe(REGULAR_PLAN_CLOSED);
      expect(said).toContain("Yallapp Studio");
    }
    expect(knownTranslator("en")(REGULAR_PLAN_CLOSED)).toBe(REGULAR_PLAN_CLOSED);
  });
});

describe("323 what such an account makes", () => {
  const answers = (patch: Partial<BotAnswers>): BotAnswers => ({ kind: "restaurant", university: false, name: "Lokma", colour: null, logoAssetId: null, languages: ["en"], features: [], website: null, ...patch });
  const bot = async (patch: Partial<BotAnswers>, studioOnly: boolean, plan: Plan | null = null) => {
    const { store, client } = await newcomer();
    const a = answers(patch);
    return makeFromAnswers(store, { clientId: client.id, plan: plan ? PLAN_INFO[plan] : null, lang: "en", words: appWords("en", a.name), studioOnly }, a, kindById(a.kind)!, NOW);
  };

  it("the bot makes a Studio project of a kind that is a regular app otherwise", async () => {
    const made = await bot({}, true);
    expect(made).toMatchObject({ open: "/studio/editor", app: { section: "studio", appType: "store", vertical: "restaurant", backend: "hosted", appName: "Lokma" } });
    expect((await bot({}, false)).app.section).not.toBe("studio");
  });

  it("with a website, its address waits on the Website step", async () => {
    const { app } = await bot({ kind: "academy", website: "https://cedar.example" }, true);
    expect(kindById("academy")).toBeTruthy();
    expect(app).toMatchObject({ section: "studio", siteUrl: "https://cedar.example", websiteDoneAt: null });
  });

  it("every kind a regular app has is one Studio makes", () => {
    for (const kind of KINDS) expect(studioSourceOf("other", kind, null), kind.id).toBeTruthy();
  });

  const site = (name: string, url: string) => scanPage({ url, html: readFileSync(join(__dirname, "fixtures/sites", `${name}.html`), "utf8") });

  it("a website starts a Studio project with its name, colour and font, connected to what it's made with", async () => {
    const { store, client } = await newcomer();
    const make = async (name: string, url: string) => {
      const scan = site(name, url);
      const draft = draftFromScan(scan, BUILT_IN_APP_DEFAULTS, NOW);
      const kind = KINDS.find((k) => k.engine === draft.appType && k.vertical === draft.vertical)!;
      const source = studioSourceOf(scan.platform.id, kind, null);
      return { source, app: await makeStudioFromSite(store, { clientId: client.id, draft, source, logoAssetId: null, iconAssetId: null }, NOW) };
    };
    const academy = await make("wordpress-tutor", "https://cedar.example/");
    expect(academy.source).toBe("wordpress");
    expect(academy.app).toMatchObject({ section: "studio", appType: "lms", appName: "Cedar Academy", shortName: "Cedar", primaryColor: "#1F7A5C", font: "Poppins", siteUrl: "https://cedar.example/", websiteDoneAt: null });
    const shop = await make("shopify", "https://harbourbooks.example/");
    expect(shop.source).toBe("shopify");
    expect(shop.app).toMatchObject({ section: "studio", appType: "store", siteUrl: "https://harbourbooks.example/" });
    // The template's pages are there to edit, in the site's language.
    const lezzet = await make("wordpress-woocommerce-restaurant", "https://lezzet.example/");
    const layout = (await store.getAppLayout(lezzet.app.id))!.draft;
    expect(layout.languages.default).toBe("tr");
    expect(layout.pages.some((p) => p.studio)).toBe(true);
  });

  it("content kept in Yallapp for a site we connect to nothing, and for a switched-off way", () => {
    const store = kindById("store") ?? KINDS.find((k) => k.engine === "store" && k.vertical === null)!;
    expect(studioSourceOf("webflow", store, null)).toBe("catalog");
    expect(studioSourceOf("wordpress", store, null)).toBe("wordpress");
  });
});

describe("323 the dashboard's menu", () => {
  const text = { t: ((key: string) => key) as never, k: (v: string) => v };
  const hrefs = (studioOnly: boolean) =>
    dashboardNav({ app: null, text, can: () => true, siteOrders: false, problems: 0, supportUrl: "https://help.test", studioOnly }).flatMap((g) => g.items.map((i) => i.href));

  it("has Studio, a new project and the account's pages only for such an account, and all of it otherwise", () => {
    expect(hrefs(true).slice(0, 3)).toEqual(["/studio", "/start?new=1", "/dashboard/license"]);
    expect(hrefs(true)).not.toContain("/dashboard/pages");
    expect(hrefs(false)).toContain("/dashboard/pages");
    expect(hrefs(false)).not.toContain("/studio");
  });

  it("the closed words name no other editor or plan", () => {
    const start = dashboardMessages("en").start as unknown as Record<string, string>;
    for (const key of ["studioTextOnly", "moreStudioTextOnly"]) expect(start[key]).not.toMatch(/regular|editor|plan/i);
  });
});
