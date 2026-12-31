import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activateClient, revealLicenseKey } from "@/lib/admin/clients";
import { trialOver } from "@/lib/billing/trial";
import { stopRenewals, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import type { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { handleHosted, type HostedContext, type HostedRequest } from "@/lib/hosted/service";
import { checkLicense, parseSiteInfo } from "@/lib/license/service";
import { appIsActive } from "@/lib/license/status";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { expectContract } from "./contract";
import { days, KEY, licenseOf, NOW } from "./helpers";
import { renewalDeps, STRIPE } from "./phase291-fakes";
import { newcomer, trialing } from "./phase320-helpers";
import { expectPlatformContract } from "./platform-contract";

/**
 * 320 An app whose free trial is over and was never paid for: its 503, and
 * the license status its WordPress site keeps, carry `trial` with the page
 * its owner chooses a plan on. No other app that stopped has it: a plan paid
 * once, one given by hand, a suspended account, an agency's client.
 */

const PLATFORM = "https://platform.example";
const SITE = "https://academy.test";
/** Long after any plan of these tests. */
const LATER = days(400);

interface Owned {
  store: MemoryStore;
  app: App;
}

/** As the route does: the app, its account and its license as they're kept, and the clock. */
async function call({ store, app: { id } }: Owned, now: Date, method = "GET", route = "/config", over: Partial<HostedContext> = {}) {
  const app: App = { ...(await store.getAppById(id))!, backend: "hosted", appName: "Rose Shop", supportEmail: "help@rose.test" };
  const [client, license] = await Promise.all([store.getClientById(app.clientId), store.getLicenseForApp(app.clientId, app.id)]);
  const context: HostedContext = {
    store,
    app,
    active: appIsActive(license, client, now),
    suspended: client?.status === "suspended",
    now,
    ip: "203.0.113.9",
    secret: "test-hosted-secret",
    sender: null,
    push: false,
    assetUrl: (asset) => `${PLATFORM}/api/v1/assets/${asset}`,
    platformUrl: `${PLATFORM}/`,
    ...over,
  };
  const request: HostedRequest = { method, path: route.split("/").filter(Boolean), query: new URLSearchParams(route === "/config" ? { platform: "android", app_version: "1.0.0" } : {}), body: undefined, token: null };
  return handleHosted(context, request);
}

/** The license check of the app's WordPress site. */
async function check({ store, app }: Owned, now: Date) {
  const license = (await store.getLicenseForApp(app.clientId, app.id))!;
  const site = parseSiteInfo({ license_key: revealLicenseKey(license, KEY), site_url: SITE, plugin_version: "0.4.64" });
  if (!site.ok) throw new Error("The site's report isn't valid");
  const result = await checkLicense(store, site.value, now);
  expectPlatformContract("POST", "/licenses/check", result);
  if (result.status !== 200) throw new Error(`The license check answered ${result.status}`);
  return result.body;
}

beforeEach(() => {
  clearPlatformSettingsCache();
  vi.stubEnv("APP_URL", PLATFORM);
});
afterEach(() => {
  clearPlatformSettingsCache();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("320 a free trial that is over", () => {
  it("pauses the app with the page its owner chooses a plan on, at the platform's own address", async () => {
    const t = await trialing();
    const end = (await licenseOf(t.store, t.client.id))!.expiresAt;
    expect((await call(t, days(6))).status).toBe(200);

    const paused = await call(t, end);
    expectContract("GET", "/config", paused);
    expect(paused).toEqual({
      status: 503,
      body: {
        code: "license_inactive",
        // What an app built before reads stays as it was.
        message: "Rose Shop is paused right now. Please contact Rose Shop to bring it back.",
        contact: { name: "Rose Shop", whatsapp: null, email: "help@rose.test" },
        trial: { ended_at: end.toISOString(), plan_url: `${PLATFORM}/dashboard/open/${t.app.id}?to=license` },
      },
    });
    // On every call, the chat's and the store billing's included; deleting one's account still answers.
    for (const route of ["/me", "/chat/conversations", "/billing/products"]) expect((await call(t, end, "GET", route)).body).toMatchObject({ code: "license_inactive", trial: { plan_url: expect.stringContaining(t.app.id) } });
    expect((await call(t, end, "DELETE", "/me")).status).toBe(401);
    // The owner's own preview goes on answering.
    expect((await call(t, end, "GET", "/config", { preview: { draft: false } })).status).toBe(200);
  });

  it("reaches a WordPress site with its license status", async () => {
    const t = await trialing();
    const end = (await licenseOf(t.store, t.client.id))!.expiresAt;
    expect(await check(t, days(6))).toMatchObject({ trial: null });
    expect(await check(t, end)).toMatchObject({
      status: "expired",
      expires_at: end.toISOString(),
      trial: { ended_at: end.toISOString(), plan_url: `${PLATFORM}/dashboard/open/${t.app.id}?to=license` },
    });
  });

  it("comes on the day the trial is over when it was cancelled", async () => {
    const t = await trialing();
    await stopRenewals({ store: t.store, now: days(2), encryptionKey: KEY, fetcher: t.stripe.fetcher }, [t.subscription], "asked by the client");
    expect((await call(t, days(6))).status).toBe(200);
    expect((await call(t, days(7))).body).toMatchObject({ code: "license_inactive", trial: { ended_at: days(7).toISOString() } });
    expect(await check(t, days(7))).toMatchObject({ status: "expired", trial: { ended_at: days(7).toISOString() } });
  });

  it("is gone once the plan is paid", async () => {
    const t = await trialing();
    const late = days(20);
    expect((await call(t, late)).body).toHaveProperty("trial");
    await activateClient(t.store, { clientId: t.client.id, appId: t.app.id, plan: "growth", activeUntil: days(60), paymentNote: "bank transfer" }, KEY, late);
    expect((await call(t, late)).status).toBe(200);
    // And that plan's own end is any plan's.
    expect((await call(t, days(61))).body).not.toHaveProperty("trial");
  });
});

describe("320 every other app that stopped says only that it's paused", () => {
  /** Paused, on both sides, with nothing of a trial. */
  async function onlyPaused(owned: Owned, now = LATER, code = "license_inactive") {
    const { status, body } = await call(owned, now);
    expect({ status, body }).toEqual({ status: 503, body: { code, message: expect.any(String), contact: expect.any(Object) } });
    expect(await check(owned, now)).toMatchObject({ status: code === "license_inactive" ? "expired" : "suspended", trial: null });
  }

  it("a trial whose plan was paid since, and ended", async () => {
    const t = await trialing();
    t.stripe.chargeTrial();
    expect(await stripeInvoicePaid(renewalDeps(t.store, STRIPE, t.stripe.fetcher, { now: days(7) }), "in_charge")).toBe("renewed");
    await onlyPaused(t);
  });

  it("a plan given by hand", async () => {
    const who = await newcomer();
    await activateClient(who.store, { clientId: who.client.id, appId: who.app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    await onlyPaused(who);
  });

  it("a suspended account, though its trial is over too", async () => {
    const t = await trialing();
    await t.store.updateClient(t.client.id, { status: "suspended" }, NOW);
    await onlyPaused(t, LATER, "account_suspended");
  });

  it("an agency's client: its plan is its agency's, also when it joined after a trial of its own", async () => {
    const who = await newcomer();
    const own = await newcomer(who.store, "studio@agency.test");
    const agency = (await who.store.createAgency({ clientId: own.client.id, name: "Nile Studio", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW))!;
    await who.store.updateClient(who.client.id, { agencyId: agency.id }, NOW);
    await activateClient(who.store, { clientId: who.client.id, appId: who.app.id, plan: "growth", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    await onlyPaused(who);

    const joined = await trialing({}, await newcomer(who.store, "joined@academy.test"));
    await who.store.updateClient(joined.client.id, { agencyId: agency.id }, days(5));
    expect(await trialOver(joined.store, joined.app, await licenseOf(joined.store, joined.client.id), LATER)).toBe(true);
    await onlyPaused(joined);
  });

  it("an app that never had a plan", async () => {
    const who = await newcomer();
    expect((await call(who, LATER)).body).not.toHaveProperty("trial");
  });
});
