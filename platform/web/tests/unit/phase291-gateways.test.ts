import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { shownSubscriptions } from "@/lib/billing/subscriptions";
import { chargeCurrencyFor } from "@/lib/billing/prices";
import { MemoryStore } from "@/lib/data/memory";
import type { YallappSubscription } from "@/lib/data/types";
import { isYallappLocalProvider, isYallappProvider } from "@/lib/payments/provider";
import { billingMethods, clearPlatformSettingsCache, encryptSetting, yallappBilling, yallappLocalAccount, yallappPlanAccount, yallappPlanAccounts } from "@/lib/settings/platform";
import { days, KEY, NOW } from "./helpers";

/**
 * 291.3 Yallapp's own Stripe and PayPal beside its local gateway: saved
 * encrypted like Kashier's, offered as the team turned them on (card and
 * PayPal in dollars first, pounds last), the client's choice honoured only
 * among those; pounds stay with Kashier and Fawaterk.
 */

async function withAccounts(methods: string[] | undefined) {
  const store = new MemoryStore();
  await store.setPlatformSetting("kashier", { merchantId: "MID-1", apiKeyEncrypted: encryptSetting("kashier", "api", KEY), secretKeyEncrypted: encryptSetting("kashier", "secret", KEY), sandbox: true }, "admin", NOW);
  await store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", "sk_test_yallapp", KEY), webhookSecretEncrypted: null, sandbox: true }, "admin", NOW);
  await store.setPlatformSetting("paypal", { clientId: "yallapp-client", secretEncrypted: encryptSetting("paypal", "yallapp-secret", KEY), sandbox: true, webhookId: null }, "admin", NOW);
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
    expect((await yallappPlanAccounts(store, KEY)).map((a) => a.provider)).toEqual(["kashier"]);
    expect((await yallappPlanAccount(store, KEY))?.provider).toBe("kashier");
    expect(await yallappPlanAccount(store, KEY, "stripe")).toBeNull();
  });

  it("takes the client's choice among the ways turned on, and the first one without a choice", async () => {
    const store = await withAccounts(["stripe", "paypal", "kashier"]);
    expect((await yallappPlanAccounts(store, KEY)).map((a) => a.provider)).toEqual(["stripe", "paypal", "kashier"]);
    expect(await yallappPlanAccount(store, KEY)).toEqual({ provider: "stripe", keys: { secretKey: "sk_test_yallapp", sandbox: true } });
    expect(await yallappPlanAccount(store, KEY, "paypal")).toEqual({ provider: "paypal", keys: { clientId: "yallapp-client", secret: "yallapp-secret", sandbox: true } });
    expect((await yallappPlanAccount(store, KEY, "kashier"))?.provider).toBe("kashier");
    expect(await yallappPlanAccount(store, KEY, "fawaterk")).toBeNull();
    // What is paid in pounds only (an agency's balance) stays with the local gateway.
    expect((await yallappLocalAccount(store, KEY))?.provider).toBe("kashier");
  });

  it("leaves out a way turned on whose account isn't saved", async () => {
    const store = await withAccounts(["stripe", "kashier"]);
    await store.setPlatformSetting("stripe", null, "admin", NOW);
    clearPlatformSettingsCache();
    expect((await yallappPlanAccounts(store, KEY)).map((a) => a.provider)).toEqual(["kashier"]);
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
