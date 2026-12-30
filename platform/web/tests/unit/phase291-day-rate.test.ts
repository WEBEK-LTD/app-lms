import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { cardPlans } from "@/lib/billing/plan-payment";
import { shownPrice } from "@/lib/billing/prices";
import { MemoryStore } from "@/lib/data/memory";
import type { YallappProviderId } from "@/lib/payments/provider";
import { initialFormState, type FormState } from "@/lib/forms";
import { PLAN_INFO, planPriceOf, planSettingOf } from "@/lib/plans";
import { clearPlatformSettingsCache, getPlans, platformSetting, yallappBilling } from "@/lib/settings/platform";
import { KEY, NOW } from "./helpers";

/**
 * 291.16 The team's "EGP for 1 US dollar" left empty: the day's rate stands
 * in for it, so a price saved with pounds only still shows in dollars and can
 * be paid through Stripe or PayPal, and the page says which rate is in use.
 * The list of local gateways is there only while that way is ticked.
 */

const state: { store: MemoryStore; role: AdminRole; form: FormState | null } = { store: new MemoryStore(), role: "owner", form: null };

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission?: Parameters<typeof can>[1]) => {
    if (permission && !can(state.role, permission)) throw new Error(`denied ${permission}`);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
// A form as it is after its action answered `state.form`.
vi.mock("react", async (importOriginal) => ({ ...(await importOriginal<typeof import("react")>()), useActionState: (action: unknown, initial: FormState) => [state.form ?? initial, action, false] }));

const { savePlanBillingAction } = await import("@/app/actions/admin-settings");
const { default: PaymentSettingsPage } = await import("@/app/admin/settings/payments/page");

const table = (egp: number) => ({ rates: { USD: 1, EGP: egp }, date: "2026-12-24", fetchedAt: NOW.toISOString(), source: "test", failedAt: null, failure: null });
const typed = (egpPerUsd: number | null, methods: YallappProviderId[] = ["stripe"]) => state.store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd, methods }, "owner@yallapp.test", NOW);
const dayTable = (egp: number) => state.store.setPlatformSetting("exchangeRates", table(egp), "daily job", NOW);
const rate = async () => (await yallappBilling(state.store, { fresh: true })).egpPerUsd;
/** Growth at EGP 34,999, saved in pounds only; Pro at $99. */
const plans = () =>
  state.store.setPlatformSetting(
    "plans",
    {
      growth: { ...planSettingOf(PLAN_INFO.growth), priceCents: 3_499_900, usdCents: null, onRequest: false, billingMonths: 12 },
      pro: { ...planSettingOf(PLAN_INFO.pro), priceCents: 480_000, usdCents: 9900, onRequest: false, billingMonths: 12 },
    } as never,
    "owner@yallapp.test",
    NOW,
  );

beforeEach(() => {
  state.store = new MemoryStore();
  state.role = "owner";
  state.form = null;
  clearPlatformSettingsCache();
  vi.unstubAllEnvs();
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
});

describe("291.16 the rate for prices saved with pounds only", () => {
  it("is the team's own, else the day's: Currencies' own rate for the pound first, then the table", async () => {
    expect(await rate()).toBeNull();
    await dayTable(47.6213);
    expect(await rate()).toBe(47.6213);
    await state.store.setPlatformSetting("rateOverrides", { rates: { EGP: 50 } }, "owner@yallapp.test", NOW);
    expect(await rate()).toBe(50);
    await typed(54);
    expect(await rate()).toBe(54);
    // Emptied again.
    await typed(null);
    expect(await rate()).toBe(50);
  });

  it("takes no rate that isn't one", async () => {
    for (const wrong of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
      await dayTable(wrong);
      expect(await rate()).toBeNull();
    }
    await state.store.setPlatformSetting("rateOverrides", { rates: { KWD: 0.31 } }, "owner@yallapp.test", NOW);
    expect(await rate()).toBeNull();
  });

  it("keeps such a price in dollars and payable by card with the rate empty", async () => {
    await plans();
    await typed(null);
    const now = async () => {
      clearPlatformSettingsCache();
      const all = await getPlans(state.store);
      const { egpPerUsd } = await yallappBilling(state.store, { fresh: true });
      return { shown: shownPrice(planPriceOf(all.growth)!, "USD", egpPerUsd), byCard: cardPlans(all, "stripe", egpPerUsd).map((p) => p.id) };
    };
    // Before the first table: pounds, and not through Stripe.
    expect(await now()).toEqual({ shown: { cents: 3_499_900, currency: "EGP" }, byCard: ["pro"] });
    // 310.8 With a rate, the real estate company's own plan has its pounds too.
    await dayTable(50);
    expect(await now()).toEqual({ shown: { cents: 70_000, currency: "USD" }, byCard: ["growth", "pro", "studio_9"] });
    await typed(54);
    expect(await now()).toMatchObject({ shown: { cents: 64_800, currency: "USD" } });
  });
});

describe("291.16 saving the plan payments", () => {
  const save = async (fields: Record<string, string>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries({ planProvider: "kashier", egpPerUsd: "", methods: "stripe", ...fields })) data.set(key, value);
    return savePlanBillingAction(initialFormState, data);
  };

  it("says which prices move with the day's rate, and nothing of it once a rate is typed", async () => {
    await plans();
    await dayTable(48.5);
    const empty = await save({});
    expect(empty.ok).toBe(true);
    expect(empty.message).toContain("No rate typed, so the day's is used: 1 US dollar = 48.5 Egyptian pounds. The dollar prices of Growth move with it, since they're saved in pounds only: to keep them still, type a rate here, or enter their dollars on the Plans page.");
    expect(empty.message).not.toContain("can't be paid by card");
    expect((await platformSetting(state.store, "billing", { fresh: true }))?.value.egpPerUsd).toBeNull();
    const kept = await save({ egpPerUsd: "54" });
    expect(kept.message).not.toMatch(/No rate typed|can't be paid by card/);
    expect((await platformSetting(state.store, "billing", { fresh: true }))?.value.egpPerUsd).toBe(54);
  });

  it("says which plans can't be paid by card when there's no rate at all", async () => {
    await plans();
    const { message } = await save({});
    expect(message).toContain("Growth can't be paid by card until they have a dollar price (set the rate, or a dollar price on the Plans page).");
    expect(message).not.toContain("No rate typed");
  });
});

describe("291.16 Admin › Settings › Payments", () => {
  const page = async () => {
    clearPlatformSettingsCache();
    return renderToStaticMarkup(await PaymentSettingsPage()).replaceAll("&#x27;", "'");
  };

  it("says which rate is in use", async () => {
    expect(await page()).toContain("No exchange rate: only prices with their own dollar figure show in dollars.");
    expect(await page()).toContain("Left empty, the day's rate is used once Settings › Currencies has one.");
    await dayTable(47.62134);
    expect(await page()).toContain("No rate typed, so the day's is used: 1 US dollar = 47.6213 Egyptian pounds (Settings › Currencies).");
    expect(await page()).toContain("Left empty, the day's rate is used (47.6213 now), and those dollars move with it.");
    await typed(54);
    const own = await page();
    expect(own).toContain("1 US dollar = 54 Egyptian pounds.");
    expect(own).not.toContain("No rate typed");
  });

  it("lists the local gateways only while that way is ticked, and sends the one saved either way", async () => {
    const LIST = /<select[^>]*name="planProvider"/;
    const HIDDEN = '<input type="hidden" name="planProvider" value="kashier"/>';
    // Nothing saved yet: Kashier alone, as before 291.
    expect(await page()).toMatch(LIST);
    await typed(54, ["stripe", "paypal"]);
    const without = await page();
    expect(without).not.toMatch(LIST);
    expect(without).toContain(HIDDEN);
    await typed(54, ["stripe", "kashier"]);
    const with_ = await page();
    expect(with_).toMatch(LIST);
    expect(with_).not.toContain(HIDDEN);
    // A refused save keeps what was ticked.
    state.form = { errors: { egpPerUsd: "Enter how many Egyptian pounds make one US dollar, like 48.5, or leave it empty." }, values: { planProvider: "kashier", egpPerUsd: "fifty", methods: "stripe" } };
    expect(await page()).not.toMatch(LIST);
  });
});
