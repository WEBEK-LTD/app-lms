import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ar, en, tr } from "@/i18n/dashboard/working";
import { startAddonPayment } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { newApp } from "@/lib/app/setup";
import { approveMove, performMove, performPlanMove, renewalsNote, requestAppMove, requestPlanMove, type MoveGateway } from "@/lib/apps/move";
import { registerClient } from "@/lib/auth/accounts";
import { stopLeftRenewals, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { sha256Hex } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, YallappSubscription } from "@/lib/data/types";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { days, KEY, NOW, setupClient } from "./helpers";
import { fakePaypalBilling, fakeStripeBilling, OFFER, PAYPAL, PERIOD_END, renewalDeps, saveAccounts, settle, startPaying, STRIPE } from "./phase291-fakes";

/**
 * 291.12 An app, or only its plan, moved to another account, and an account
 * suspended: what its card or PayPal renewed on its own stops at the gateway.
 * What was paid runs to its end wherever the plan is, a plan moved within the
 * account goes on renewing for the app that has it now, and a gateway that
 * doesn't stop a renewal never holds back the move or the suspension: it's
 * asked again until it stops.
 */

const state: { store: MemoryStore | null } = { store: null };
type Entry = { action: string; clientId?: string | null; summary: string };
const audit = vi.fn<(entry: Entry) => Promise<null>>(async () => null);

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", () => ({ requireAdmin: async () => ({ id: "u-admin", email: "sara@yallapp.test", name: "Sara", adminRole: "owner" }) }));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/admin/audit")>()), recordAudit: (entry: Entry) => audit(entry) }));
vi.mock("@/lib/license/refresh-soon", () => ({ refreshSitesSoon: () => undefined, refreshPlanSitesSoon: () => undefined }));
vi.mock("@/lib/apps/move-notify", () => ({ sendMoveDone: async () => undefined }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

const { suspendClientAction, reinstateClientAction } = await import("@/app/actions/admin");
const { finishMove } = await import("@/lib/apps/move-finish");

const MINUTE = 60_000;
const DAY = 86_400_000;
const after = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * MINUTE);
const by = { id: randomUUID(), email: "selin@yallapp.test", name: "Selin" };
const PAGES: AddonDef = { id: "pages-10", kind: "quantity", icon: "note_add", en: { name: "+10 pages", description: "Ten more pages" }, limit: "pages", amount: 10, prices: { "1": { on: true, egpCents: 30000, usdCents: 2000 } }, rule: { family: "both", belowTop: false, plans: null }, repeatable: true, active: true, order: 0 };

/** Ada's app with a month of Growth paid through Stripe, which renews it (sub_1); and Lina, with an account of her own. */
async function payingApp() {
  const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
  const { store, client, user } = setup;
  await saveAccounts(store);
  const app: App = { ...newApp(client.id, null, NOW, "lms"), backend: "hosted", appName: "Lale Academy" };
  await store.createApp(app);
  const stripe = fakeStripeBilling();
  const { payment } = await startPaying(setup, STRIPE, stripe.fetcher, { appId: app.id });
  stripe.pay();
  await settle(setup, STRIPE, stripe.fetcher, payment);
  const { client: lina } = await registerClient(store, { name: "Lina", email: "lina@move.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const gateway: MoveGateway = { encryptionKey: KEY, fetcher: stripe.fetcher };
  return { store, client, user, app, stripe, lina, gateway, plan: await renewalOf(store, "sub_1") };
}
type Paying = Awaited<ReturnType<typeof payingApp>>;

/** Ten more pages for the app, a month at a time, which Stripe renews too (sub_2). */
async function withAddon({ store, client, user, app, stripe }: Paying) {
  let token = "";
  await startAddonPayment({
    store, account: STRIPE, fetcher: stripe.fetcher, now: NOW, client, app, license: { plan: "growth" }, user, addon: PAGES, billing: "1", renews: null, offer: OFFER,
    billingDetails: { city: "Cairo", address: "26 July Street" }, ip: "203.0.113.5",
    callbackUrls: (t) => {
      token = t;
      return { returnUrl: `https://yallapp.test/api/pay/plan/${t}`, webhookUrl: null };
    },
  });
  stripe.pay("cs_2");
  const outcome = await settle({ store }, STRIPE, stripe.fetcher, (await store.getPlanPaymentByToken(sha256Hex(token)))!);
  if (outcome.kind !== "addon_paid") throw new Error("The add-on wasn't paid");
  return outcome.addon;
}

const renewalOf = async (store: MemoryStore, ref: string, provider: "stripe" | "paypal" = "stripe") => (await store.getYallappSubscriptionByRef(provider, ref))!;
const planEnd = async (store: MemoryStore, clientId: string, appId: string) => (await store.getLicenseForApp(clientId, appId))?.expiresAt ?? null;
const newAppOf = async (store: MemoryStore, clientId: string, appName: string) => {
  const app: App = { ...newApp(clientId, null, NOW, "lms"), backend: "hosted", appName };
  await store.createApp(app);
  return app;
};

/** The request to move the app, approved by its owner. */
async function appMove({ store, app, lina }: Paying, options: { moveSubscription: boolean }) {
  const deps = { store, now: NOW, secret: "test-move-secret" };
  const asked = await requestAppMove(deps, { app, toClientId: lina.id, moveData: true, ...options, by });
  if (!asked.ok) throw new Error(asked.reason);
  const approved = await approveMove(deps, asked.request, "owner");
  if (!approved.ok) throw new Error(approved.reason);
  return approved.request;
}

/** The request to move only the plan to `toApp`, approved by its owner. */
async function planMove({ store, app }: Paying, toApp: App) {
  const deps = { store, now: NOW, secret: "test-move-secret" };
  const asked = await requestPlanMove(deps, { app, toApp, by });
  if (!asked.ok) throw new Error(asked.reason);
  const approved = await approveMove(deps, asked.request, "owner");
  if (!approved.ok) throw new Error(approved.reason);
  return approved.request;
}

const performDeps = (store: MemoryStore, gateway?: MoveGateway) => ({ store, now: NOW, secret: "test-move-secret", copyBlob: null, newLicenseKey: async () => undefined, ...(gateway ? { gateway } : {}) });
const jobAt = (paying: Pick<Paying, "store" | "stripe">, minutes: number) => stopLeftRenewals({ store: paying.store, now: after(minutes), encryptionKey: KEY, fetcher: paying.stripe.fetcher });

beforeEach(() => {
  clearPlatformSettingsCache();
  audit.mockClear();
  // What fails at the gateway is logged.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("291.12 an app moved to another account", () => {
  it("with its plan: the plan's and the add-on's renewals stop, the paid time goes with it", async () => {
    const paying = await payingApp();
    const { store, client, app, lina, stripe, gateway } = paying;
    await withAddon(paying);
    // Another app of the account renews on its own too: nothing of it changes.
    const kept: YallappSubscription = { ...paying.plan, id: randomUUID(), appId: (await newAppOf(store, client.id, "Second")).id, providerRef: "sub_9" };
    await store.createYallappSubscription(kept);
    const paidUntil = await planEnd(store, client.id, app.id);

    const result = await performMove(performDeps(store, gateway), await appMove(paying, { moveSubscription: true }));
    if (!result.ok) throw new Error(result.note);
    expect(stripe.stops().sort()).toEqual(["POST sub_1", "POST sub_2"]);
    expect(result.done.renewals.stopped.map((s) => s.providerRef).sort()).toEqual(["sub_1", "sub_2"]);
    expect(result.done.renewals.failed).toEqual([]);
    for (const ref of ["sub_1", "sub_2"]) expect(await renewalOf(store, ref)).toMatchObject({ clientId: client.id, cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await store.getYallappSubscription(kept.id)).toEqual(kept);
    expect((await store.getAppById(app.id))!.clientId).toBe(lina.id);
    expect(await planEnd(store, lina.id, app.id)).toEqual(paidUntil);
  });

  it("without its plan: the renewal of the plan left behind stops too, and the plan runs to its end there", async () => {
    const paying = await payingApp();
    const { store, client, app, lina, stripe, gateway } = paying;
    const paidUntil = await planEnd(store, client.id, app.id);
    const result = await performMove(performDeps(store, gateway), await appMove(paying, { moveSubscription: false }));
    if (!result.ok) throw new Error(result.note);
    expect(stripe.stops()).toEqual(["POST sub_1"]);
    expect(await renewalOf(store, "sub_1")).toMatchObject({ clientId: client.id, appId: result.done.archive.id, cancelAtPeriodEnd: true });
    expect(await planEnd(store, client.id, result.done.archive.id)).toEqual(paidUntil);
    expect(await planEnd(store, lina.id, app.id)).toBeNull();
  });

  it("paid through PayPal: PayPal stops at once, and the paid time still goes with the app", async () => {
    const setup = await setupClient({ plan: "growth", activeUntil: days(30) });
    const { store, client } = setup;
    await saveAccounts(store);
    const app = await newAppOf(store, client.id, "Lale Academy");
    const paypal = fakePaypalBilling();
    const { payment } = await startPaying(setup, PAYPAL, paypal.fetcher, { appId: app.id });
    paypal.approve();
    await settle(setup, PAYPAL, paypal.fetcher, payment);
    const paidUntil = await planEnd(store, client.id, app.id);
    const { client: lina } = await registerClient(store, { name: "Lina", email: "lina@move.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    const request = await appMove({ store, app, lina } as Paying, { moveSubscription: true });
    expect(await performMove(performDeps(store, { encryptionKey: KEY, fetcher: paypal.fetcher }), request)).toMatchObject({ ok: true });
    expect(paypal.state.subscription).toMatchObject({ status: "CANCELLED", nextBilling: null });
    expect(await renewalOf(store, "I-SUB1", "paypal")).toMatchObject({ status: "canceled", cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await planEnd(store, lina.id, app.id)).toEqual(paidUntil);
  });

  for (const moveSubscription of [true, false]) {
    it(`moves when Stripe doesn't answer, ${moveSubscription ? "with" : "without"} its plan: the stop is asked again until it's done`, async () => {
      const paying = await payingApp();
      const { store, app, lina, stripe, gateway } = paying;
      const request = await appMove(paying, { moveSubscription });
      stripe.state.down = true;
      const result = await performMove(performDeps(store, gateway), request);
      if (!result.ok) throw new Error(result.note);
      expect((await store.getAppById(app.id))!.clientId).toBe(lina.id);
      expect(await store.getAppMoveRequest(request.id)).toMatchObject({ status: "moved", resultAppId: app.id });
      expect(result.done.renewals).toMatchObject({ stopped: [], failed: [{ subscription: { providerRef: "sub_1" } }] });
      expect(await renewalOf(store, "sub_1")).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: NOW });

      stripe.state.down = false;
      expect(await jobAt(paying, 5)).toEqual({ stopped: 0, failed: 0 });
      expect(await jobAt(paying, 20)).toEqual({ stopped: 1, failed: 0 });
      expect(await renewalOf(store, "sub_1")).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    });
  }

  it("moves without the gateway's settings, and the frequent job stops the renewal", async () => {
    const paying = await payingApp();
    const result = await performMove(performDeps(paying.store), await appMove(paying, { moveSubscription: true }));
    if (!result.ok) throw new Error(result.note);
    expect(result.done.renewals.failed).toHaveLength(1);
    expect(await jobAt(paying, 20)).toEqual({ stopped: 1, failed: 0 });
  });

  it("a period charged before the stop went through never extends the new account's plan: it waits for our team", async () => {
    const paying = await payingApp();
    const { store, client, app, lina, stripe, gateway } = paying;
    const paidUntil = await planEnd(store, client.id, app.id);
    const request = await appMove(paying, { moveSubscription: true });
    stripe.state.down = true;
    expect(await performMove(performDeps(store, gateway), request)).toMatchObject({ ok: true });
    stripe.state.down = false;
    stripe.renew("in_2", PERIOD_END + 31 * 86_400);
    await expect(stripeInvoicePaid(renewalDeps(store, STRIPE, stripe.fetcher, { now: days(31) }), "in_2")).rejects.toThrow("isn't in the account any more");
    expect(await planEnd(store, lina.id, app.id)).toEqual(paidUntil);
    const charged = (await store.listPlanPayments({ clientId: client.id, limit: 10 })).filter((p) => p.renewalOf === paying.plan.id);
    expect(charged).toMatchObject([{ status: "paid", clientId: client.id, undeliveredSince: days(31) }]);
  });

  it("nothing to stop: no call to the gateway", async () => {
    const paying = await payingApp();
    await paying.store.updateYallappSubscription(paying.plan.id, { status: "canceled", cancelAtPeriodEnd: true });
    const before = paying.stripe.calls.length;
    const result = await performMove(performDeps(paying.store, paying.gateway), await appMove(paying, { moveSubscription: true }));
    if (!result.ok) throw new Error(result.note);
    expect(result.done.renewals).toEqual({ stopped: [], failed: [] });
    expect(paying.stripe.calls.length).toBe(before);
  });
});

describe("291.12 only the plan moved", () => {
  it("to another app of the account: it goes on renewing, for that app, with its add-ons", async () => {
    const paying = await payingApp();
    const { store, client, app, stripe, gateway } = paying;
    const addon = await withAddon(paying);
    const toApp = await newAppOf(store, client.id, "Second");
    const paidUntil = (await planEnd(store, client.id, app.id))!;

    const result = await performPlanMove(performDeps(store, gateway), await planMove(paying, toApp));
    if (!result.ok) throw new Error(result.note);
    expect(result.renewals).toEqual({ stopped: [], failed: [] });
    expect(stripe.stops()).toEqual([]);
    for (const ref of ["sub_1", "sub_2"]) expect(await renewalOf(store, ref)).toMatchObject({ clientId: client.id, appId: toApp.id, status: "active", cancelAtPeriodEnd: false });
    // The add-on's renewal is still its row's, on the app it went to.
    expect(await store.listAppAddons({ appId: app.id })).toEqual([]);
    expect(await store.listAppAddons({ appId: toApp.id })).toMatchObject([{ id: addon.id, clientId: client.id }]);
    expect(await renewalOf(store, "sub_2")).toMatchObject({ appAddonId: addon.id });

    // The next month of each is given to the app that has the plan now.
    const next = PERIOD_END + 31 * 86_400;
    stripe.renew("in_2", next);
    stripe.renew("in_3", next, { subscription: "sub_2" });
    const deps = renewalDeps(store, STRIPE, stripe.fetcher, { now: days(31) });
    expect(await stripeInvoicePaid(deps, "in_2")).toBe("renewed");
    expect(await stripeInvoicePaid(deps, "in_3")).toBe("renewed");
    expect((await planEnd(store, client.id, toApp.id))!.getTime()).toBeGreaterThan(paidUntil.getTime() + 27 * DAY);
    expect(await planEnd(store, client.id, app.id)).toBeNull();
    const [renewed] = await store.listAppAddons({ appId: toApp.id });
    expect(renewed!.activeUntil!.getTime()).toBeGreaterThan(addon.activeUntil!.getTime() + 27 * DAY);
  });

  it("to another account's app: the renewals stop, the paid time goes to that app", async () => {
    const paying = await payingApp();
    const { store, client, app, lina, stripe, gateway } = paying;
    await withAddon(paying);
    const toApp = await newAppOf(store, lina.id, "Lina's");
    const paidUntil = await planEnd(store, client.id, app.id);
    const result = await performPlanMove(performDeps(store, gateway), await planMove(paying, toApp));
    if (!result.ok) throw new Error(result.note);
    expect(stripe.stops().sort()).toEqual(["POST sub_1", "POST sub_2"]);
    expect(result.renewals.stopped).toHaveLength(2);
    // Still the account's that paid them, for the app it keeps.
    for (const ref of ["sub_1", "sub_2"]) expect(await renewalOf(store, ref)).toMatchObject({ clientId: client.id, appId: app.id, cancelAtPeriodEnd: true });
    expect(await planEnd(store, lina.id, toApp.id)).toEqual(paidUntil);
  });

  it("to another account's app when Stripe doesn't answer: moved, and asked again", async () => {
    const paying = await payingApp();
    const { store, lina, stripe, gateway } = paying;
    const toApp = await newAppOf(store, lina.id, "Lina's");
    const request = await planMove(paying, toApp);
    stripe.state.down = true;
    expect(await performPlanMove(performDeps(store, gateway), request)).toMatchObject({ ok: true, renewals: { stopped: [], failed: [{ subscription: { providerRef: "sub_1" } }] } });
    stripe.state.down = false;
    expect(await jobAt(paying, 20)).toEqual({ stopped: 1, failed: 0 });
  });
});

describe("291.12 what the log says", () => {
  /** The server's own settings and calls, answered by the fake Stripe. */
  function serve({ store, stripe }: Pick<Paying, "store" | "stripe">) {
    state.store = store;
    vi.stubEnv("ENCRYPTION_KEY", KEY.toString("hex"));
    vi.stubGlobal("fetch", stripe.fetcher);
  }
  const entries = () => audit.mock.calls.map(([entry]) => entry);

  it("a move: the renewals it stopped, in both accounts' logs", async () => {
    const paying = await payingApp();
    serve(paying);
    const request = await appMove(paying, { moveSubscription: true });
    expect(await finishMove(null, request, "owner")).toEqual({ ok: true, appId: paying.app.id });
    expect(paying.stripe.stops()).toEqual(["POST sub_1"]);
    const summary = "Moved Lale Academy from Ada Academy's account to Lina's (data moved, subscription moved; approved by the owner on their page). 1 automatic renewal stopped";
    expect(entries()).toMatchObject([
      { action: "app.moved", clientId: paying.client.id, summary },
      { action: "app.moved", clientId: paying.lina.id, summary },
    ]);
  });

  it("a plan moved to another account, with Stripe not answering", async () => {
    const paying = await payingApp();
    const toApp = await newAppOf(paying.store, paying.lina.id, "Lina's");
    serve(paying);
    const request = await planMove(paying, toApp);
    paying.stripe.state.down = true;
    expect(await finishMove(null, request, "owner")).toMatchObject({ ok: true });
    expect(entries()[0]!.summary).toBe("Moved the plan of Lale Academy to Lina's (approved by the owner on their page). 1 automatic renewal not stopped yet, asked again until it stops");
  });

  it("a plan moved within the account says nothing of renewals", async () => {
    const paying = await payingApp();
    const toApp = await newAppOf(paying.store, paying.client.id, "Second");
    serve(paying);
    expect(await finishMove(null, await planMove(paying, toApp), "owner")).toMatchObject({ ok: true });
    expect(entries().map((e) => e.summary)).toEqual(["Moved the plan of Lale Academy to Second (approved by the owner on their page)"]);
    expect(paying.stripe.stops()).toEqual([]);
  });

  const form = (clientId: string) => {
    const data = new FormData();
    data.set("clientId", clientId);
    return data;
  };

  it("an account suspended: its renewals stop, and reinstating starts none", async () => {
    const paying = await payingApp();
    const { store, client, app, lina, stripe } = paying;
    await withAddon(paying);
    // Another account's renewal goes on.
    const others: YallappSubscription = { ...paying.plan, id: randomUUID(), clientId: lina.id, appId: (await newAppOf(store, lina.id, "Lina's")).id, providerRef: "sub_9" };
    await store.createYallappSubscription(others);
    const paidUntil = await planEnd(store, client.id, app.id);
    serve(paying);
    await expect(suspendClientAction(form(client.id))).rejects.toThrow(`redirect /admin/clients?client=${client.id}&done=suspended`);
    expect((await store.getClientById(client.id))!.status).toBe("suspended");
    expect(stripe.stops().sort()).toEqual(["POST sub_1", "POST sub_2"]);
    for (const ref of ["sub_1", "sub_2"]) expect(await renewalOf(store, ref)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
    expect(await store.getYallappSubscription(others.id)).toEqual(others);
    expect(entries()).toMatchObject([{ action: "client.suspend", clientId: client.id, summary: "Suspended Ada Academy. 2 automatic renewals stopped" }]);

    const calls = stripe.calls.length;
    await expect(reinstateClientAction(form(client.id))).rejects.toThrow("done=reinstated");
    expect((await store.getClientById(client.id))!.status).toBe("active");
    expect(stripe.calls.length).toBe(calls);
    for (const ref of ["sub_1", "sub_2"]) expect(await renewalOf(store, ref)).toMatchObject({ cancelAtPeriodEnd: true });
    expect(await planEnd(store, client.id, app.id)).toEqual(paidUntil);
  });

  it("an account suspended when Stripe doesn't answer: suspended at once, the renewal asked to stop again", async () => {
    const paying = await payingApp();
    const { store, client, stripe } = paying;
    serve(paying);
    stripe.state.down = true;
    await expect(suspendClientAction(form(client.id))).rejects.toThrow("done=suspended");
    expect((await store.getClientById(client.id))!.status).toBe("suspended");
    expect(entries()).toMatchObject([{ summary: "Suspended Ada Academy. 1 automatic renewal not stopped yet, asked again until it stops" }]);
    const asked = (await renewalOf(store, "sub_1")).stopAskedAt!;
    stripe.state.down = false;
    expect(await stopLeftRenewals({ store, now: after(20, asked), encryptionKey: KEY, fetcher: stripe.fetcher })).toEqual({ stopped: 1, failed: 0 });
  });

  it("an account with nothing renewing on its own: nothing about renewals", async () => {
    const { store, client } = await setupClient();
    serve({ store, stripe: fakeStripeBilling() });
    await expect(suspendClientAction(form(client.id))).rejects.toThrow("done=suspended");
    expect(entries()).toMatchObject([{ summary: "Suspended Ada Academy" }]);
  });

  it("counts them in words", async () => {
    const { plan } = await payingApp();
    const failed = { subscription: plan, error: "Stripe has a problem" };
    expect(renewalsNote({ stopped: [], failed: [] })).toBe("");
    expect(renewalsNote({ stopped: [plan], failed: [] })).toBe(". 1 automatic renewal stopped");
    expect(renewalsNote({ stopped: [plan, plan], failed: [failed] })).toBe(". 2 automatic renewals stopped; 1 automatic renewal not stopped yet, asked again until it stops");
    expect(renewalsNote({ stopped: [], failed: [failed, failed] })).toBe(". 2 automatic renewals not stopped yet, asked again until they stop");
  });
});

describe("291.12 the owner's approval page", () => {
  it("says in each language that what renews on its own stops when the account changes", () => {
    for (const words of [en, ar, tr]) {
      for (const key of ["subMoves", "subStays", "planArrivesOther"] as const) expect(words[key]).toContain("PayPal");
      expect(words.planArrivesOther).toContain("{app}");
      // Within the account the renewal goes with the plan: nothing stops.
      expect(words.planArrives).not.toContain("PayPal");
    }
  });
});
