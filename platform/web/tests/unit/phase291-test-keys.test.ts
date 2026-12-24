import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminRole } from "@/lib/admin/permissions";
import { can } from "@/lib/admin/permissions";
import { settingsSummary } from "@/app/admin/settings/summary";
import { PAYPAL_WEBHOOK_PATH, STRIPE_WEBHOOK_PATH } from "@/lib/billing/webhook-check";
import { MemoryStore } from "@/lib/data/memory";
import type { PlatformSettingValues } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { initialFormState } from "@/lib/forms";
import { YALLAPP_PAYPAL_EVENTS } from "@/lib/payments/paypal-subscriptions";
import { YALLAPP_STRIPE_EVENTS } from "@/lib/payments/stripe-subscriptions";
import { isPaymentTester, PAYMENT_TESTERS_MAX, readPaymentTesters } from "@/lib/settings/payment-testers";
import { clearPlatformSettingsCache, decryptSetting, platformSetting, platformSettings } from "@/lib/settings/platform";
import { KEY, NOW } from "./helpers";

/**
 * 291.12 Test keys saved in Yallapp's own payment accounts: who can pay with
 * them (Admin › Settings › Payments), and what a change of keys keeps of the
 * webhook saved with the ones before.
 */

const state: { store: MemoryStore; role: AdminRole } = { store: new MemoryStore(), role: "owner" };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission: Parameters<typeof can>[1]) => {
    if (!can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));

const { savePaymentTestersAction, savePaypalSettingAction, saveStripeSettingAction } = await import("@/app/actions/admin-settings");

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const saved = async <K extends keyof PlatformSettingValues>(key: K) => (await platformSetting(state.store, key, { fresh: true }))?.value ?? null;

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "owner";
  clearPlatformSettingsCache();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
  // Stripe and PayPal accept every key asked about, 291.15 and have the webhook as the steps say.
  vi.stubGlobal("fetch", async (input: string | URL | Request) => {
    const { pathname } = new URL(String(input instanceof Request ? input.url : input));
    if (pathname === "/v1/webhook_endpoints") return Response.json({ data: [{ id: "we_1", url: `${appUrl()}${STRIPE_WEBHOOK_PATH}`, status: "enabled", enabled_events: YALLAPP_STRIPE_EVENTS }] });
    if (pathname.startsWith("/v1/notifications/webhooks/")) return Response.json({ url: `${appUrl()}${PAYPAL_WEBHOOK_PATH}`, event_types: YALLAPP_PAYPAL_EVENTS.map((name) => ({ name })) });
    return Response.json({ access_token: "token", expires_in: 3600 });
  });
});

describe("291.12 the accounts that can pay with test keys", () => {
  it("reads the emails as typed: one a line or between commas, once each, in lower case", () => {
    expect(readPaymentTesters(" Test@Yallapp.test \n\n nour@studio.test, test@yallapp.test ;ada@academy.test")).toEqual({ ok: true, emails: ["test@yallapp.test", "nour@studio.test", "ada@academy.test"] });
    expect(readPaymentTesters("")).toEqual({ ok: true, emails: [] });
    expect(readPaymentTesters("ada@academy.test\nada")).toEqual({ ok: false, error: "“ada” isn't an email address." });
    expect(readPaymentTesters(Array.from({ length: PAYMENT_TESTERS_MAX + 1 }, (_, i) => `t${i}@yallapp.test`).join("\n"))).toMatchObject({ ok: false });
  });

  it("knows an account by its email, and nobody without a list or an email", () => {
    const setting = { emails: ["test@yallapp.test"] };
    expect(isPaymentTester(setting, " TEST@yallapp.test")).toBe(true);
    expect(isPaymentTester(setting, "other@yallapp.test")).toBe(false);
    for (const email of [null, undefined, ""]) expect(isPaymentTester(setting, email)).toBe(false);
    for (const none of [null, undefined, { emails: [] }, {} as never]) expect(isPaymentTester(none, "test@yallapp.test")).toBe(false);
  });

  it("is saved and emptied by those who manage payments, and logged", async () => {
    expect(await savePaymentTestersAction(initialFormState, form({ emails: "test@yallapp.test\nnot an email" }))).toMatchObject({ errors: { emails: "“not” isn't an email address." } });
    expect(await saved("paymentTesters")).toBeNull();
    expect(await savePaymentTestersAction(initialFormState, form({ emails: "Test@yallapp.test\nada@academy.test" }))).toMatchObject({ ok: true, message: "Saved. These 2 accounts can pay with test keys.", values: { emails: "test@yallapp.test\nada@academy.test" } });
    expect(await saved("paymentTesters")).toEqual({ emails: ["test@yallapp.test", "ada@academy.test"] });
    expect(await savePaymentTestersAction(initialFormState, form({ emails: " " }))).toMatchObject({ ok: true, message: "Saved. Nobody can pay with test keys." });
    expect(await saved("paymentTesters")).toBeNull();
    expect((await state.store.listAuditEntries({ limit: 10, offset: 0 })).items.map((e) => e.summary)).toEqual(["Removed the accounts that can pay with test keys setting", "Saved the accounts that can pay with test keys setting"]);
    state.role = "support";
    await expect(savePaymentTestersAction(initialFormState, form({ emails: "" }))).rejects.toThrow("/admin?denied=payments.manage");
  });

  it("the settings page says that clients can't pay with test keys", async () => {
    const now = async () => settingsSummary(await platformSettings(state.store, { fresh: true }))["/admin/settings/payments"];
    expect(await now()).toMatchObject({ attention: true, now: expect.stringContaining("Kashier is the gateway for plans, but Yallapp's account isn't set") });
    await state.store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: null, methods: ["stripe", "paypal"] }, "a", NOW);
    const stripe = (sandbox: boolean) => state.store.setPlatformSetting("stripe", { secretKeyEncrypted: "x", webhookSecretEncrypted: null, sandbox }, "a", NOW);
    await stripe(true);
    await state.store.setPlatformSetting("paypal", { clientId: "A", secretEncrypted: "x", webhookId: null, sandbox: false }, "a", NOW);
    expect(await now()).toEqual({ attention: true, now: "Plans are paid through Stripe, PayPal. Stripe has test keys: clients can't pay that way." });
    await stripe(false);
    expect(await now()).toEqual({ attention: false, now: "Plans are paid through Stripe, PayPal (live keys)." });
  });
});

describe("291.12 the webhook saved with other keys", () => {
  const TEST = "sk_test_1234567890abcdef";
  const LIVE = "sk_live_1234567890abcdef";
  const SECRET = "whsec_1234567890abcdef1234";

  const secretNow = async () => {
    const setting = await saved("stripe");
    return setting?.webhookSecretEncrypted ? decryptSetting("stripe", setting.webhookSecretEncrypted, KEY) : null;
  };

  it("Stripe: the signing secret stays with a key of the same mode, and goes with the other mode's", async () => {
    expect((await saveStripeSettingAction(initialFormState, form({ secretKey: TEST }))).message).toMatch(/\(test mode\)\. Add the test webhook's signing secret too/);
    expect((await saveStripeSettingAction(initialFormState, form({ secretKey: TEST, webhookSecret: SECRET }))).message).toBe("Stripe account saved (test mode).");
    // The same key pasted again, then another of the same mode (rolled, or another account's: nothing tells): the secret stays, and the page says so.
    expect((await saveStripeSettingAction(initialFormState, form({ secretKey: TEST }))).message).toBe("Stripe account saved (test mode).");
    expect((await saveStripeSettingAction(initialFormState, form({ secretKey: `${TEST}00` }))).message).toBe(
      "Stripe account saved (test mode). The webhook's signing secret saved before is kept: if this key is another Stripe account's, paste that account's too.",
    );
    expect(await secretNow()).toBe(SECRET);
    // Going live: the test endpoint's secret checks nothing Stripe sends now.
    expect((await saveStripeSettingAction(initialFormState, form({ secretKey: LIVE }))).message).toBe(
      "Stripe account saved (live mode). The signing secret saved was the test webhook's. Add the live webhook's signing secret too: without it, renewals are found by the hourly check only.",
    );
    expect(await saved("stripe")).toMatchObject({ sandbox: false, webhookSecretEncrypted: null });
    await saveStripeSettingAction(initialFormState, form({ secretKey: LIVE, webhookSecret: `${SECRET}live` }));
    expect(await secretNow()).toBe(`${SECRET}live`);
  });

  it("PayPal: the webhook's ID stays with its app, and goes when the app or the mode is another", async () => {
    const save = (fields: Record<string, string>) => savePaypalSettingAction(initialFormState, form({ clientId: "AaaClient1", secret: "Secret1", ...fields }));
    expect((await save({ sandbox: "on", webhookId: "8PT597110X687430L" })).message).toBe("PayPal account saved.");
    expect((await save({ sandbox: "on", secret: "Secret2", webhookId: "" })).message).toBe("PayPal account saved.");
    expect(await saved("paypal")).toMatchObject({ webhookId: "8PT597110X687430L" });
    // Going live with the field left as it was: the sandbox's webhook.
    const live = await save({ clientId: "BbbClient1", webhookId: "8PT597110X687430L" });
    expect(live.message).toBe("PayPal account saved. The webhook ID saved was the other app's. Add this app's webhook ID too: without it, renewals are found by the hourly check only.");
    expect(live.values).toMatchObject({ webhookId: "" });
    expect(await saved("paypal")).toMatchObject({ clientId: "BbbClient1", sandbox: false, webhookId: null });
    await save({ clientId: "BbbClient1", webhookId: "1JE4291016473214C" });
    expect(await saved("paypal")).toMatchObject({ sandbox: false, webhookId: "1JE4291016473214C" });
  });
});

