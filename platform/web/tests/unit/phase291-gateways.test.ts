import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shownSubscriptions } from "@/lib/billing/subscriptions";
import { chargeCurrencyFor } from "@/lib/billing/prices";
import { MemoryStore } from "@/lib/data/memory";
import type { YallappSubscription } from "@/lib/data/types";
import { isYallappLocalProvider, isYallappProvider } from "@/lib/payments/provider";
import { billingMethods, clearPlatformSettingsCache, encryptSetting, yallappAccountFor, yallappBilling, yallappLocalAccount, yallappPlanAccount, yallappPlanAccounts } from "@/lib/settings/platform";
import { days, KEY, NOW } from "./helpers";

/**
 * 291.3 Yallapp's own Stripe and PayPal beside its local gateway: saved
 * encrypted like Kashier's, offered as the team turned them on (card and
 * PayPal in dollars first, pounds last), the client's choice honoured only
 * among those; pounds stay with Kashier and Fawaterk.
 */

const BUYER = { email: "sara@academy.test" };

async function withAccounts(methods: string[] | undefined, options: { testKeys?: boolean } = {}) {
  const sandbox = options.testKeys === true;
  const store = new MemoryStore();
  await store.setPlatformSetting("kashier", { merchantId: "MID-1", apiKeyEncrypted: encryptSetting("kashier", "api", KEY), secretKeyEncrypted: encryptSetting("kashier", "secret", KEY), sandbox }, "admin", NOW);
  await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox }, "admin", NOW);
  await store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox, webhookId: null }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, ...(methods ? { methods: methods as never } : {}) }, "admin", NOW);
  return store;
}

describe("291.3 Yallapp's ways to pay", () => {
  beforeEach(() => clearPlatformSettingsCache());
  afterEach(() => clearPlatformSettingsCache());

  it("knows Stripe and PayPal as Yallapp's gateways; the local ones stay apart", () => {
    expect(["stripe", "paypal", "kashier", "fawaterk", "iyzico"].every(isYallappProvider)).toBe(true);
    expect(isYallappLocalProvider("stripe")).toBe(false);
    expect(isYallappLocalProvider("paypal")).toBe(false);
    expect(isYallappLocalProvider("kashier")).toBe(true);
  });

  it("charges dollars on Stripe and PayPal, pounds on Kashier and Fawaterk", () => {
    expect(chargeCurrencyFor("stripe")).toBe("USD");
    expect(chargeCurrencyFor("paypal")).toBe("USD");
    expect(chargeCurrencyFor("kashier")).toBe("EGP");
    expect(chargeCurrencyFor("fawaterk")).toBe("EGP");
  });

  it("offers card and PayPal first and the local gateway last; a setting from before offers the local one only", () => {
    expect(billingMethods({ planProvider: "kashier" })).toEqual(["kashier"]);
    expect(billingMethods({ planProvider: "kashier", methods: ["kashier", "paypal", "stripe"] })).toEqual(["stripe", "paypal", "kashier"]);
    // Another local gateway than the one chosen isn't offered.
    expect(billingMethods({ planProvider: "fawaterk", methods: ["stripe", "kashier"] })).toEqual(["stripe"]);
  });

  it("keeps Kashier alone until the team turns the others on", async () => {
    const store = await withAccounts(undefined);
    expect((await yallappBilling(store, { fresh: true })).methods).toEqual(["kashier"]);
    expect((await yallappPlanAccounts(store, KEY, BUYER)).map((a) => a.provider)).toEqual(["kashier"]);
    expect((await yallappPlanAccount(store, KEY, BUYER))?.provider).toBe("kashier");
    expect(await yallappPlanAccount(store, KEY, BUYER, "stripe")).toBeNull();
  });

  it("takes the client's choice among the ways turned on, and the first one without a choice", async () => {
    const store = await withAccounts(["stripe", "paypal", "kashier"]);
    expect((await yallappPlanAccounts(store, KEY, BUYER)).map((a) => a.provider)).toEqual(["stripe", "paypal", "kashier"]);
    expect(await yallappPlanAccount(store, KEY, BUYER)).toEqual({ provider: "stripe", keys: { secretKey: "sk_test_yallapp", sandbox: false } });
    expect(await yallappPlanAccount(store, KEY, BUYER, "paypal")).toEqual({ provider: "paypal", keys: { clientId: "yallapp-client", secret: "yallapp-secret", sandbox: false } });
    expect((await yallappPlanAccount(store, KEY, BUYER, "kashier"))?.provider).toBe("kashier");
    expect(await yallappPlanAccount(store, KEY, BUYER, "fawaterk")).toBeNull();
    // What is paid in pounds only (an agency's balance) stays with the local gateway.
    expect((await yallappLocalAccount(store, KEY, BUYER))?.provider).toBe("kashier");
  });

  it("leaves out a way turned on whose account isn't saved", async () => {
    const store = await withAccounts(["stripe", "kashier"]);
    await store.setPlatformSetting("stripe", null, "admin", NOW);
    clearPlatformSettingsCache();
    expect((await yallappPlanAccounts(store, KEY, BUYER)).map((a) => a.provider)).toEqual(["kashier"]);
  });

  it("291.12 with test keys, only the accounts the team listed can pay: for everyone else that way isn't there", async () => {
    const store = await withAccounts(["stripe", "paypal", "kashier"], { testKeys: true });
    const offered = async (email: string | null) => (await yallappPlanAccounts(store, KEY, { email })).map((a) => a.provider);
    expect(await offered("sara@academy.test")).toEqual([]);
    expect(await yallappPlanAccount(store, KEY, BUYER, "stripe")).toBeNull();
    expect(await yallappLocalAccount(store, KEY, BUYER)).toBeNull();
    await store.setPlatformSetting("paymentTesters", { emails: ["test@yallapp.test"] }, "admin", NOW);
    expect(await offered("sara@academy.test")).toEqual([]);
    expect(await offered(null)).toEqual([]);
    expect(await offered("Test@Yallapp.test")).toEqual(["stripe", "paypal", "kashier"]);
    expect((await yallappLocalAccount(store, KEY, { email: "test@yallapp.test" }))?.provider).toBe("kashier");
    // Live keys for one of them: everyone pays that way, the testers too.
    await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_live_yallapp", KEY), webhookSecretEncrypted: null, sandbox: false }, "admin", NOW);
    expect(await offered("sara@academy.test")).toEqual(["stripe"]);
    expect(await offered("test@yallapp.test")).toEqual(["stripe", "paypal", "kashier"]);
    // A payment already started is still read back with the account it started with.
    expect((await yallappAccountFor(store, "paypal", KEY))?.keys.sandbox).toBe(true);
  });

  it("291.12 where the gateway is a stand-in (local tests), its test keys take everyone's payment", async () => {
    const store = await withAccounts(["stripe", "paypal"], { testKeys: true });
    vi.stubEnv("STRIPE_API_URL", "http://127.0.0.1:4999");
    expect((await yallappPlanAccounts(store, KEY, BUYER)).map((a) => a.provider)).toEqual(["stripe"]);
    vi.unstubAllEnvs();
  });
});

describe("291.6 renewals shown on the plan page", () => {
  const base: YallappSubscription = {
    id: "s1",
    clientId: "c1",
    appId: "a1",
    provider: "stripe",
    providerRef: "sub_1",
    customerRef: "cus_1",
    firstPaymentId: "p1",
    purpose: "plan",
    plan: "growth",
    appAddonId: null,
    months: 1,
    amountCents: 2000,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: days(20),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    createdAt: NOW,
    updatedAt: NOW,
  };

  it("shows what renews, fails or was stopped with time left; never one not started or ended", () => {
    const list = [
      base,
      { ...base, id: "s2", status: "past_due" as const },
      { ...base, id: "s3", status: "canceled" as const, cancelAtPeriodEnd: true },
      { ...base, id: "s4", status: "canceled" as const, currentPeriodEnd: days(-1) },
      { ...base, id: "s5", status: "incomplete" as const },
    ];
    expect(shownSubscriptions(list, NOW).map((s) => s.id)).toEqual(["s1", "s2", "s3"]);
  });
});
