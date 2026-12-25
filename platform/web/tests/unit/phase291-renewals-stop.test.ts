import { beforeEach, describe, expect, it } from "vitest";
import { requestAccountDeletion, type DeletionDeps } from "@/lib/account/deletion";
import { carryOutAccountDeletion, type AccountPurgeDeps } from "@/lib/account/purge";
import { activateClient } from "@/lib/admin/clients";
import { deleteApp, purgeApp } from "@/lib/apps/deletion";
import { recordBankTransfer } from "@/lib/billing/bank-transfer";
import { LIFETIME_END } from "@/lib/billing/periods";
import { deliverPaidPlanPayment } from "@/lib/billing/plan-payment";
import { remindRenewalsSoon, scheduleDowngradeOf, stopLeftRenewals } from "@/lib/billing/subscriptions";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { App, PlanPayment, YallappSubscription } from "@/lib/data/types";
import { remindLicense } from "@/lib/notices";
import { PLAN_INFO } from "@/lib/plans";
import { clearPlatformSettingsCache, encryptSetting } from "@/lib/settings/platform";
import { fetcherFor, type FakeRequest } from "./fake-stripe-paypal";
import { days, KEY, NOW } from "./helpers";
import { fakeFiles, PASSWORD, seedAccount } from "./phase73-fixtures";

/**
 * 291 Real money: deleting an app or an account stops its renewals at
 * Stripe (a failed stop is tried again and holds back the purge), a plan
 * paid another way stops the plan subscription it replaces (never a renewal
 * of itself), 291.12 so does a lower plan chosen without paying, and a plan
 * that renews on its own gets no "renew by card" reminder.
 */

/** A fake Stripe: subscriptions stopped at the end of their period; `down` answers 500 to every call. */
function fakeStripe() {
  const calls: FakeRequest[] = [];
  const stopped = new Set<string>();
  const state = { down: false };
  const fetcher = fetcherFor((r) => {
    if (state.down) return { status: 500, json: { error: { message: "Stripe is down" } } };
    const match = /^\/v1\/subscriptions\/([^/?]+)$/.exec(r.path);
    if (!match) return { status: 404, json: { error: { message: "No route" } } };
    if (r.method === "POST" && new URLSearchParams(r.body).get("cancel_at_period_end") === "true") stopped.add(match[1]!);
    return { status: 200, json: { id: match[1], status: "active", cancel_at_period_end: stopped.has(match[1]!), customer: "cus_1", metadata: {}, items: { data: [{ current_period_end: Math.floor(days(20).getTime() / 1000) }] } } };
  }, calls);
  return { calls, stopped, state, fetcher };
}

function subscription(over: Partial<YallappSubscription> & Pick<YallappSubscription, "clientId" | "appId" | "providerRef">): YallappSubscription {
  return {
    id: newId(),
    provider: "stripe",
    customerRef: "cus_1",
    firstPaymentId: newId(),
    purpose: "plan",
    plan: "growth",
    appAddonId: null,
    months: 1,
    amountCents: 2900,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: days(20),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    sandbox: true,
    // Started some days ago: what is paid now comes after it.
    createdAt: days(-10),
    updatedAt: NOW,
    ...over,
  };
}

type Seed = Awaited<ReturnType<typeof seedAccount>>;

/** The frequent job's renewal reminders, with the emails it asked for. */
async function notifyRenewalReminders(store: MemoryStore, now: Date) {
  const mailed: YallappSubscription[] = [];
  const done = await remindRenewalsSoon({ store, now, baseUrl: "https://yallapp.test/", mail: async (s) => void mailed.push(s) });
  return { ...done, mailed };
}

describe("291 deleting stops the renewals", () => {
  let store: MemoryStore;
  let seed: Seed;
  let stripe: ReturnType<typeof fakeStripe>;
  let planA: YallappSubscription;
  let addonA: YallappSubscription;
  let planB: YallappSubscription;

  beforeEach(async () => {
    clearPlatformSettingsCache();
    store = new MemoryStore();
    seed = await seedAccount(store, NOW, "ada@academy.test");
    await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
    stripe = fakeStripe();
    planA = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_planA" });
    addonA = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_addonA", purpose: "addon", plan: null, appAddonId: newId() });
    planB = subscription({ clientId: seed.client.id, appId: seed.appB.id, providerRef: "sub_planB" });
    for (const s of [planA, addonA, planB]) await store.createYallappSubscription(s);
  });

  const asker = () => ({ user: seed.user, staff: null, member: null, client: seed.client });
  const deleteA = () => deleteApp({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, asker(), { app: seed.appA, shownName: "Ada Academy", name: "Ada Academy", password: PASSWORD });
  const renewing = async (s: YallappSubscription) => !(await store.getYallappSubscription(s.id))!.cancelAtPeriodEnd;

  it("stops the deleted app's plan and add-ons at Stripe, and nothing of the other app", async () => {
    expect(await deleteA()).toMatchObject({ ok: true });
    expect([...stripe.stopped].sort()).toEqual(["sub_addonA", "sub_planA"]);
    expect(await renewing(planA)).toBe(false);
    expect(await renewing(addonA)).toBe(false);
    expect(await renewing(planB)).toBe(true);
  });

  it("deletes the app when Stripe can't be reached, tries the stop again, and holds back the purge until it stops", async () => {
    stripe.state.down = true;
    const result = await deleteA();
    expect(result).toMatchObject({ ok: true });
    expect(await renewing(planA)).toBe(true);
    const files = fakeFiles(store, days(9));
    const purgeDeps = { ...files.deps, encryptionKey: KEY, fetcher: stripe.fetcher };
    if (!result.ok) throw new Error("not deleted");
    expect(await purgeApp(purgeDeps, result.deletion, "daily job")).toBe("failed");
    expect(files.calls.mediaApps).toEqual([]);

    stripe.state.down = false;
    // The purge asked again a moment ago: the job waits its 15 minutes after it.
    const job = (minutes: number) => stopLeftRenewals({ store, now: new Date(days(9).getTime() + minutes * 60_000), encryptionKey: KEY, fetcher: stripe.fetcher });
    expect(await job(10)).toEqual({ stopped: 0, failed: 0 });
    expect(await job(20)).toEqual({ stopped: 2, failed: 0 });
    expect(await renewing(planA)).toBe(false);
    expect(await renewing(planB)).toBe(true);
    // Nothing left to stop: no call to Stripe.
    const before = stripe.calls.length;
    expect(await job(40)).toEqual({ stopped: 0, failed: 0 });
    expect(stripe.calls.length).toBe(before);
    expect(await purgeApp(purgeDeps, result.deletion, "daily job")).toBe("purged");
  });

  it("the job stops what a deletion left renewing when the server stopped before it asked Stripe", async () => {
    const list = store.listYallappSubscriptions;
    store.listYallappSubscriptions = async () => {
      throw new Error("The server stopped");
    };
    expect(await deleteA()).toMatchObject({ ok: true });
    store.listYallappSubscriptions = list;
    expect(stripe.calls).toEqual([]);
    expect(await stopLeftRenewals({ store, now: new Date(NOW.getTime() + 60_000), encryptionKey: KEY, fetcher: stripe.fetcher })).toEqual({ stopped: 2, failed: 0 });
    expect([...stripe.stopped].sort()).toEqual(["sub_addonA", "sub_planA"]);
  });

  it("stops every renewal of the account when its deletion is asked, and won't delete it while one still renews", async () => {
    stripe.state.down = true;
    const deps: DeletionDeps = { store, now: NOW, mail: async () => undefined, teamEmail: "team@yallapp.test", baseUrl: "https://yallapp.test", encryptionKey: KEY, fetcher: stripe.fetcher };
    const asked = await requestAccountDeletion(deps, { ...asker(), apps: [seed.appA, seed.appB], licenses: [] }, { password: PASSWORD, confirmEmail: "ada@academy.test", reason: "", lang: "ar" });
    if (!asked.ok) throw new Error("not asked");
    // Stripe was down: still renewing, so the account isn't deleted.
    const files = fakeFiles(store, days(8));
    const purge: AccountPurgeDeps = { ...files.deps, encryptionKey: KEY, fetcher: stripe.fetcher, mail: async () => undefined, receipt: async () => null };
    const refused = await carryOutAccountDeletion(purge, asked.request.id, "daily job");
    expect(refused).toMatchObject({ ok: false });
    expect(refused.ok ? "" : refused.message).toContain("Stripe");
    expect(await store.getClientById(seed.client.id)).not.toBeNull();

    stripe.state.down = false;
    expect(await carryOutAccountDeletion(purge, asked.request.id, "daily job")).toMatchObject({ ok: true });
    expect([...stripe.stopped].sort()).toEqual(["sub_addonA", "sub_planA", "sub_planB"]);
    expect(await store.getClientById(seed.client.id)).toBeNull();
  });

  it("stops the renewals with the request when Stripe answers", async () => {
    const deps: DeletionDeps = { store, now: NOW, mail: async () => undefined, teamEmail: "team@yallapp.test", baseUrl: "https://yallapp.test", encryptionKey: KEY, fetcher: stripe.fetcher };
    expect(await requestAccountDeletion(deps, { ...asker(), apps: [seed.appA, seed.appB], licenses: [] }, { password: PASSWORD, confirmEmail: "ada@academy.test", reason: "", lang: "en" })).toMatchObject({ ok: true });
    expect([...stripe.stopped].sort()).toEqual(["sub_addonA", "sub_planA", "sub_planB"]);
  });
});

describe("291 a plan paid another way stops the plan subscription it replaces", () => {
  let store: MemoryStore;
  let seed: Seed;
  let stripe: ReturnType<typeof fakeStripe>;
  let planA: YallappSubscription;
  let addonA: YallappSubscription;
  let planB: YallappSubscription;

  beforeEach(async () => {
    clearPlatformSettingsCache();
    store = new MemoryStore();
    seed = await seedAccount(store, NOW, "ada@academy.test");
    await activateClient(store, { clientId: seed.client.id, appId: seed.appA.id, plan: "growth", activeUntil: days(20), paymentNote: "" }, KEY, NOW);
    await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
    stripe = fakeStripe();
    planA = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_planA" });
    addonA = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_addonA", purpose: "addon", plan: null, appAddonId: newId() });
    planB = subscription({ clientId: seed.client.id, appId: seed.appB.id, providerRef: "sub_planB" });
    for (const s of [planA, addonA, planB]) await store.createYallappSubscription(s);
  });

  const payment = (app: App, over: Partial<PlanPayment> = {}): PlanPayment => ({
    id: newId(),
    clientId: seed.client.id,
    appId: app.id,
    plan: "pro",
    months: 12,
    amountCents: 1_500_000,
    currency: "EGP",
    status: "paid",
    tokenHash: newId(),
    paymentId: "kashier-1",
    createdAt: NOW,
    paidAt: NOW,
    paymentProvider: "kashier",
    purpose: "plan",
    ...over,
  });

  it("an upgrade paid in pounds: the app's plan subscription stops, its add-on and the other app's plan go on", async () => {
    await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, payment(seed.appA));
    expect([...stripe.stopped]).toEqual(["sub_planA"]);
    expect(await store.getYallappSubscription(planA.id)).toMatchObject({ cancelAtPeriodEnd: true });
    expect(await store.getYallappSubscription(addonA.id)).toMatchObject({ cancelAtPeriodEnd: false });
    expect(await store.getYallappSubscription(planB.id)).toMatchObject({ cancelAtPeriodEnd: false });
  });

  it("a renewal of the subscription doesn't stop it", async () => {
    await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, payment(seed.appA, { plan: "growth", months: 1, amountCents: 2900, currency: "USD", paymentProvider: "stripe", renewalOf: planA.id }));
    expect(stripe.calls).toHaveLength(0);
    expect(await store.getYallappSubscription(planA.id)).toMatchObject({ cancelAtPeriodEnd: false });
  });

  it("the first period of a new subscription keeps it and stops the earlier one", async () => {
    // Later than the account's payment that is there from the start, which is paid NOW.
    const at = new Date(NOW.getTime() + 60_000);
    const first = payment(seed.appA, { plan: "growth", months: 12, amountCents: 29000, currency: "USD", paymentProvider: "stripe", createdAt: at, paidAt: at });
    const kept = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_new", firstPaymentId: first.id, months: 12, createdAt: at });
    await store.createYallappSubscription(kept);
    await deliverPaidPlanPayment({ store, now: at, encryptionKey: KEY, fetcher: stripe.fetcher }, first);
    expect([...stripe.stopped]).toEqual(["sub_planA"]);
  });

  it("a bank transfer recorded by our team stops it too", async () => {
    await recordBankTransfer({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, { client: seed.client, app: seed.appA, plan: "pro", months: 12, amountCents: 1_500_000, currency: "EGP", reference: "TR-1", recordedBy: "admin@yallapp.test" });
    expect([...stripe.stopped]).toEqual(["sub_planA"]);
  });

  it("Stripe down: the payment is delivered all the same, the subscription still shown as renewing", async () => {
    stripe.state.down = true;
    const outcome = await deliverPaidPlanPayment({ store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher }, payment(seed.appA));
    expect(outcome.kind).toBe("paid");
    expect(await store.getYallappSubscription(planA.id)).toMatchObject({ cancelAtPeriodEnd: false });
  });
});

describe("291.12 a lower plan chosen without paying now", () => {
  async function renewingApp() {
    clearPlatformSettingsCache();
    const store = new MemoryStore();
    const seed = await seedAccount(store, NOW, "ada@academy.test");
    await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
    const { license } = await activateClient(store, { clientId: seed.client.id, appId: seed.appA.id, plan: "growth", activeUntil: days(20), paymentNote: "" }, KEY, NOW);
    const stripe = fakeStripe();
    const of = { clientId: seed.client.id, appId: seed.appA.id };
    const plan = subscription({ ...of, providerRef: "sub_planA" });
    const addon = subscription({ ...of, providerRef: "sub_addonA", purpose: "addon", plan: null, appAddonId: newId() });
    const other = subscription({ ...of, appId: seed.appB.id, providerRef: "sub_planB" });
    for (const s of [plan, addon, other]) await store.createYallappSubscription(s);
    const deps = { store, now: NOW, encryptionKey: KEY, fetcher: stripe.fetcher };
    const kept = async () => (await store.getLicenseForApp(seed.client.id, seed.appA.id))!;
    return { store, stripe, license, plan, deps, kept };
  }

  it("stops the plan's renewal, which would charge the higher plan again, then waits for the end of what was paid", async () => {
    const { stripe, license, deps, kept } = await renewingApp();
    expect(await scheduleDowngradeOf(deps, license, "starter")).toEqual({ ok: true, at: days(20), stopped: true });
    // The add-on and the other app's plan go on renewing.
    expect([...stripe.stopped]).toEqual(["sub_planA"]);
    expect(await kept()).toMatchObject({ plan: "growth", expiresAt: days(20), nextPlan: "starter", nextPlanAt: days(20) });
    // Stopped already: chosen again, there's nothing to stop and nothing to tell the client about it.
    const calls = stripe.calls.length;
    expect(await scheduleDowngradeOf(deps, await kept(), "starter")).toEqual({ ok: true, at: days(20), stopped: false });
    expect(stripe.calls.length).toBe(calls);
  });

  it("is scheduled all the same when Stripe doesn't stop the renewal, which is asked again until it does", async () => {
    const { store, stripe, license, plan, deps, kept } = await renewingApp();
    stripe.state.down = true;
    expect(await scheduleDowngradeOf(deps, license, "starter")).toEqual({ ok: true, at: days(20), stopped: true });
    expect(await kept()).toMatchObject({ nextPlan: "starter" });
    expect(await store.getYallappSubscription(plan.id)).toMatchObject({ cancelAtPeriodEnd: false, stopAskedAt: NOW });
    const job = (minutes: number) => stopLeftRenewals({ ...deps, now: new Date(NOW.getTime() + minutes * 60_000) });
    expect(await job(20)).toEqual({ stopped: 0, failed: 1 });
    stripe.state.down = false;
    expect(await job(40)).toEqual({ stopped: 1, failed: 0 });
    expect([...stripe.stopped]).toEqual(["sub_planA"]);
    expect(await store.getYallappSubscription(plan.id)).toMatchObject({ cancelAtPeriodEnd: true, stopAskedAt: null });
  });

  it("stops nothing when the change is refused: a higher plan, the same one, a plan that ended or one for life", async () => {
    const { stripe, license, deps, kept } = await renewingApp();
    const refused = [
      await scheduleDowngradeOf(deps, license, "pro"),
      await scheduleDowngradeOf(deps, license, "growth"),
      await scheduleDowngradeOf(deps, { ...license, expiresAt: days(-1) }, "starter"),
      await scheduleDowngradeOf(deps, { ...license, expiresAt: LIFETIME_END }, "starter"),
    ];
    expect(refused.map((r) => r.ok)).toEqual([false, false, false, false]);
    expect(stripe.calls).toEqual([]);
    expect((await kept()).nextPlan ?? null).toBeNull();
  });
});

describe("291 no \"renew by card\" reminder for a plan that renews on its own", () => {
  it("skips the plan-ending reminders while the plan subscription renews, and sends them once it's stopped", async () => {
    const store = new MemoryStore();
    const seed = await seedAccount(store, NOW, "ada@academy.test");
    const { license } = await activateClient(store, { clientId: seed.client.id, appId: seed.appA.id, plan: "growth", activeUntil: days(5), paymentNote: "" }, KEY, NOW);
    const sub = subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: "sub_planA", currentPeriodEnd: days(5) });
    await store.createYallappSubscription(sub);
    const mailed: string[] = [];
    const deps = { store, baseUrl: "https://yallapp.test", mail: async (key: string) => void mailed.push(key), now: NOW };
    const plans = { ...PLAN_INFO };
    const client = (await store.getClientById(seed.client.id))!;
    expect(await remindLicense(deps, { app: seed.appA, client, license, plans })).toBeNull();
    expect(mailed).toEqual([]);
    await store.updateYallappSubscription(sub.id, { cancelAtPeriodEnd: true });
    expect(await remindLicense(deps, { app: seed.appA, client, license, plans })).toMatchObject({ kind: "plan_ends_7" });
    expect(mailed).toEqual(["plan_ends_in_7_days"]);
  });
});

describe("291 a renewal of a year or more is told 7 days before", () => {
  it("once, for 12, 24 and 36 months only, never for a stopped one", async () => {
    const store = new MemoryStore();
    const seed = await seedAccount(store, NOW, "ada@academy.test");
    const make = (ref: string, over: Partial<YallappSubscription>) => subscription({ clientId: seed.client.id, appId: seed.appA.id, providerRef: ref, ...over });
    const yearly = make("sub_year", { months: 12, amountCents: 29000, currentPeriodEnd: days(7) });
    const twoYears = make("sub_2y", { months: 24, amountCents: 52000, currentPeriodEnd: days(3), provider: "paypal" });
    const monthly = make("sub_month", { months: 1, currentPeriodEnd: days(6) });
    const half = make("sub_half", { months: 6, currentPeriodEnd: days(6) });
    const stopped = make("sub_stopped", { months: 36, currentPeriodEnd: days(6), cancelAtPeriodEnd: true });
    const later = make("sub_later", { months: 12, currentPeriodEnd: days(8) });
    for (const s of [yearly, twoYears, monthly, half, stopped, later]) await store.createYallappSubscription(s);

    const first = await notifyRenewalReminders(store, NOW);
    expect(first.reminded).toBe(2);
    expect(first.mailed.map((s) => s.providerRef).sort()).toEqual(["sub_2y", "sub_year"]);
    const notices = await store.listOwnerNotices({ clientId: seed.client.id, appId: seed.appA.id, open: true, limit: 20 });
    const yearNotice = notices.find((n) => n.dedupeKey.includes(yearly.id))!;
    expect(yearNotice).toMatchObject({ kind: "renewal_soon", linkUrl: `https://yallapp.test/dashboard/open?app=${seed.appA.id}&to=subscription` });
    expect(yearNotice.title).toContain(new Date(days(7)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
    expect(yearNotice.body).toContain("$290");
    expect(yearNotice.emailedAt).not.toBeNull();

    // An hour later: nothing sent twice.
    expect(await notifyRenewalReminders(store, new Date(NOW.getTime() + 3_600_000))).toMatchObject({ reminded: 0, mailed: [] });
    // A day later the next one comes into its 7 days.
    expect((await notifyRenewalReminders(store, days(1))).mailed.map((s) => s.providerRef)).toEqual(["sub_later"]);
  });
});
