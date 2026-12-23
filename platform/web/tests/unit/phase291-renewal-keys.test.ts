import { randomUUID } from "node:crypto";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { can, type AdminRole } from "@/lib/admin/permissions";
import { keysRefusal, realRenewals, renewalsLeft } from "@/lib/billing/renewal-keys";
import { MemoryStore } from "@/lib/data/memory";
import type { PlatformSettingValues, YallappSubscription } from "@/lib/data/types";
import { initialFormState, type FormState } from "@/lib/forms";
import type { PaymentAccount } from "@/lib/payments/provider";
import { clearPlatformSettingsCache, decryptSetting, encryptSetting, platformSetting } from "@/lib/settings/platform";
import { fetcherFor, type FakeAnswer, type FakeRequest } from "./fake-stripe-paypal";
import { days, KEY, NOW } from "./helpers";

/**
 * 291.12 Other keys for Yallapp's own Stripe or PayPal while clients renew
 * through the ones saved now: another key of the same account passes by
 * itself; another account's, test ones and ones that can't tell are saved
 * only when the team says so; and "Remove keys" asks first.
 */

const state: { store: MemoryStore; role: AdminRole; form: FormState | null } = { store: new MemoryStore(), role: "owner", form: null };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission?: Parameters<typeof can>[1]) => {
    if (permission && !can(state.role, permission)) throw new Redirected(`/admin?denied=${permission}`);
    return { id: "u-team", email: "team@yallapp.test", name: "Team", adminRole: state.role };
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
// A form as it is after its action answered `state.form`.
vi.mock("react", async (importOriginal) => ({ ...(await importOriginal<typeof import("react")>()), useActionState: (action: unknown, initial: FormState) => [state.form ?? initial, action, false] }));
// The question a button asks, in the page's markup.
vi.mock("@/components/studio-market/confirm", () => ({ ConfirmSubmit: ({ confirm, children }: { confirm: string; children: ReactNode }) => createElement("button", { type: "submit", "data-asks": confirm }, children) }));

const { savePaypalSettingAction, saveStripeSettingAction } = await import("@/app/actions/admin-settings");
const { PaypalSettingForm, StripeSettingForm } = await import("@/app/admin/settings/forms");
const { default: PaymentSettingsPage } = await import("@/app/admin/settings/payments/page");

const LIVE = "sk_live_1234567890saved";
const ROLLED = "sk_live_1234567890rolled";
const OTHER = "sk_live_0987654321other";
const TEST = "sk_test_1234567890test";
const WEBHOOK = "whsec_1234567890abcdef1234";

/** What each key's account has: its subscriptions; "down" when it doesn't answer, "refused" when the key may not read them. */
let accounts: Record<string, string[] | "down" | "refused">;
/** Each subscription asked about, with the key that asked. */
let asked: string[];

const ok = (json: unknown): FakeAnswer => ({ status: 200, json });
const fetcher = fetcherFor((r: FakeRequest) => {
  const token = r.headers.authorization!.replace(/^(?:Basic|Bearer) /, "");
  // PayPal's token is "client ID:secret" here, as its keys are in `accounts`.
  if (r.path === "/v1/oauth2/token") return ok({ access_token: Buffer.from(token, "base64").toString("utf8") });
  if (r.path === "/v1/balance") return ok({});
  const ref = /^\/v1\/(?:billing\/)?subscriptions\/([^/?]+)$/.exec(r.path)![1]!;
  asked.push(`${token} ${ref}`);
  const has = accounts[token] ?? [];
  if (has === "down") throw new TypeError("fetch failed");
  if (has === "refused") return { status: 403, json: { error: { message: "This key may not read subscriptions" } } };
  return has.includes(ref) ? ok({ id: ref, status: "active" }) : { status: 404, json: { error: { message: "No such subscription" } } };
});

const stripe = (secretKey: string) => ({ provider: "stripe", keys: { secretKey, sandbox: secretKey.startsWith("sk_test_") } }) satisfies PaymentAccount;
const paypal = (clientId: string, sandbox = false) => ({ provider: "paypal", keys: { clientId, secret: "Secret1", sandbox } }) satisfies PaymentAccount;
const refusal = (account: Parameters<typeof keysRefusal>[1]) => keysRefusal({ store: state.store, encryptionKey: KEY, fetcher }, account);

const saveStripe = (secretKey: string, key = KEY) =>
  state.store.setPlatformSetting("stripe", { secretKeyEncrypted: encryptSetting("stripe", secretKey, key), webhookSecretEncrypted: encryptSetting("stripe", WEBHOOK, key), sandbox: secretKey.startsWith("sk_test_") }, "team@yallapp.test", NOW);
const savePaypal = (clientId: string) => state.store.setPlatformSetting("paypal", { clientId, secretEncrypted: encryptSetting("paypal", "Secret1", KEY), sandbox: false, webhookId: "8PT597110X687430L" }, "team@yallapp.test", NOW);

let made = 0;
/** One client's renewal; each one made is newer than the one before. */
async function renewal(providerRef: string, over: Partial<YallappSubscription> = {}) {
  const at = new Date(NOW.getTime() + ++made * 60_000);
  await state.store.createYallappSubscription({
    id: randomUUID(),
    clientId: "ada",
    appId: null,
    provider: "stripe",
    providerRef,
    customerRef: null,
    firstPaymentId: randomUUID(),
    purpose: "plan",
    plan: "growth",
    appAddonId: null,
    months: 1,
    amountCents: 2000,
    currency: "USD",
    status: "active",
    cancelAtPeriodEnd: false,
    currentPeriodEnd: days(30),
    failedAt: null,
    failedRef: null,
    payUrl: null,
    createdAt: at,
    updatedAt: at,
    ...over,
  });
}

beforeEach(() => {
  Object.assign(state, { store: new MemoryStore(), role: "owner", form: null });
  accounts = {};
  asked = [];
  clearPlatformSettingsCache();
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
  vi.stubGlobal("fetch", fetcher);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const left = (clients: string, gateway = "Stripe") =>
  `${clients} in the ${gateway} account used until now. Without that account's keys they go on being charged there, nobody can stop them from here, and what they pay for isn't given by itself until the keys are back.`;
const ONE = left("1 client has an automatic renewal");
const ANOTHERS = `Nothing was saved. These keys are of another Stripe account: they don't know the renewals going now. ${ONE}`;

describe("291.12 whether other keys can be saved", () => {
  it("the first keys, and any while nothing renews with real money, aren't even tried", async () => {
    for (const account of [stripe(LIVE), stripe(TEST), paypal("AaaClient")]) expect(await refusal(account)).toBeNull();
    await saveStripe(LIVE);
    await renewal("sub_test", { sandbox: true });
    await renewal("sub_stopped", { cancelAtPeriodEnd: true });
    await renewal("sub_over", { status: "canceled", cancelAtPeriodEnd: true });
    await renewal("sub_unpaid", { status: "incomplete" });
    // The other gateway's renewals don't need Stripe's keys.
    await renewal("I-1", { provider: "paypal" });
    for (const account of [stripe(OTHER), stripe(TEST)]) expect(await refusal(account)).toBeNull();
    expect(asked).toEqual([]);
    expect((await realRenewals(state.store)).map((s) => s.providerRef)).toEqual(["I-1"]);
  });

  it("another key of the same account knows the renewals going, and passes with one question", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    await renewal("sub_2", { status: "past_due", stopAskedAt: NOW });
    accounts = { [LIVE]: ["sub_1", "sub_2"], [ROLLED]: ["sub_1", "sub_2"] };
    expect(await refusal(stripe(ROLLED))).toBeNull();
    expect(asked).toEqual([`${ROLLED} sub_2`]);
  });

  it("another account's are refused, with how many clients renew through the one before", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    accounts = { [LIVE]: ["sub_1", "sub_2", "sub_3"] };
    expect(await refusal(stripe(OTHER))).toBe(ANOTHERS);
    await renewal("sub_2");
    await renewal("sub_3", { clientId: "lina" });
    expect(await refusal(stripe(OTHER))).toBe(ANOTHERS.replace(ONE, left("2 clients have automatic renewals")));
    // PayPal's keys the same way, about PayPal's own.
    await savePaypal("AaaClient");
    await renewal("I-1", { provider: "paypal" });
    accounts["AaaClient:Secret1"] = ["I-1"];
    expect(await refusal(paypal("BbbClient"))).toBe(`Nothing was saved. These keys are of another PayPal account: they don't know the renewals going now. ${left("1 client has an automatic renewal", "PayPal")}`);
    accounts["BbbClient:Secret1"] = ["I-1"];
    expect(await refusal(paypal("BbbClient"))).toBeNull();
  });

  it("keys that can't tell are refused too: no answer, or a key that may not read subscriptions", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    for (const has of ["down", "refused"] as const) {
      accounts = { [LIVE]: ["sub_1"], [ROLLED]: has };
      expect(await refusal(stripe(ROLLED))).toBe(`Nothing was saved. The renewals going now couldn't be read with these keys, so they may be another Stripe account's. ${ONE}`);
    }
  });

  it("test keys over live ones are refused without asking anyone", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    expect(await refusal(stripe(TEST))).toBe(`Nothing was saved. These are test keys: they don't know renewals with real money. ${ONE}`);
    await renewal("I-1", { provider: "paypal" });
    expect(await refusal(paypal("AaaClient", true))).toContain("These are test keys");
    expect(asked).toEqual([]);
  });

  it("renewals left in an account before the one saved now don't stand in a rolled key's way", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    await renewal("sub_left", { clientId: "lina" });
    accounts = { [LIVE]: ["sub_1"], [ROLLED]: ["sub_1"] };
    expect(await refusal(stripe(ROLLED))).toBeNull();
    expect(asked).toEqual([`${ROLLED} sub_left`, `${LIVE} sub_left`, `${ROLLED} sub_1`]);
    expect(await refusal(stripe(OTHER))).toContain("of another Stripe account");
    // Only the three newest are tried.
    await renewal("sub_left2");
    await renewal("sub_left3");
    asked = [];
    expect(await refusal(stripe(ROLLED))).toContain("of another Stripe account");
    expect(asked).toHaveLength(6);
  });

  it("going back to the account before passes, unless clients renew through the one saved since", async () => {
    await saveStripe(OTHER);
    await renewal("sub_1");
    accounts = { [LIVE]: ["sub_1"], [OTHER]: ["sub_2"] };
    expect(await refusal(stripe(LIVE))).toBeNull();
    await renewal("sub_2");
    expect(await refusal(stripe(LIVE))).toBe(ANOTHERS);
  });

  it("with no keys saved, or ones that can't be read, the account's own pass and others don't", async () => {
    await renewal("sub_1");
    accounts = { [LIVE]: ["sub_1"] };
    const tryBoth = async () => [await refusal(stripe(LIVE)), await refusal(stripe(OTHER))];
    expect(await tryBoth()).toEqual([null, ANOTHERS]);
    await saveStripe(LIVE, Buffer.alloc(32, 9));
    expect(await tryBoth()).toEqual([null, ANOTHERS]);
  });
});

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const saved = async <K extends keyof PlatformSettingValues>(key: K) => (await platformSetting(state.store, key, { fresh: true }))?.value ?? null;
const savedKey = async () => decryptSetting("stripe", (await saved("stripe"))!.secretKeyEncrypted, KEY);
const log = async () => (await state.store.listAuditEntries({ limit: 10, offset: 0 })).items.map((e) => [e.action, e.targetId, e.summary]);

describe("291.12 saving Yallapp's payment keys", () => {
  it("Stripe: another account's keys aren't saved until “Change it anyway” is ticked, and the log says so", async () => {
    await saveStripe(LIVE);
    await renewal("sub_1");
    accounts = { [LIVE]: ["sub_1"], [ROLLED]: ["sub_1"] };
    const save = (fields: Record<string, string>) => saveStripeSettingAction(initialFormState, form(fields));
    const refused = await save({ secretKey: OTHER });
    expect(refused).toEqual({ message: ANOTHERS, errors: { anyway: "To save them all the same, paste them again and tick this." } });
    expect(await savedKey()).toBe(LIVE);
    expect(await log()).toEqual([]);

    // The same account's: no tick to make, and the webhook's secret stays.
    expect(await save({ secretKey: ROLLED })).toEqual({ ok: true, message: "Stripe account saved (live mode)." });
    expect(await savedKey()).toBe(ROLLED);

    // Another account's endpoint signs with a secret of its own.
    expect(await save({ secretKey: OTHER, anyway: "on" })).toEqual({
      ok: true,
      message: "Stripe account saved (live mode). The signing secret saved before isn't kept with other keys. Add the live webhook's signing secret too: without it, renewals are found by the hourly check only.",
    });
    expect(await savedKey()).toBe(OTHER);
    expect(await saved("stripe")).toMatchObject({ webhookSecretEncrypted: null });
    expect((await log()).map((e) => e[2]).sort()).toEqual(["Saved the Yallapp's Stripe account setting", "Saved the Yallapp's Stripe account setting anyway: the keys don't know the automatic renewals going now"]);
  });

  it("PayPal: the same, and what was typed stays but the secret", async () => {
    await savePaypal("AaaClient");
    await renewal("I-1", { provider: "paypal" });
    accounts = { "AaaClient:Secret1": ["I-1"], "AaaClient:Secret2": ["I-1"] };
    const save = (fields: Record<string, string>) => savePaypalSettingAction(initialFormState, form({ webhookId: "", ...fields }));
    const refused = await save({ clientId: "BbbClient", secret: "Secret1" });
    expect(refused.ok).toBeUndefined();
    expect(refused.message).toContain("These keys are of another PayPal account");
    expect(refused.errors).toEqual({ anyway: "To save them all the same, paste the secret again and tick this." });
    expect(refused.values).toMatchObject({ clientId: "BbbClient" });
    expect(JSON.stringify(refused)).not.toContain("Secret1");
    expect(await saved("paypal")).toMatchObject({ clientId: "AaaClient" });
    expect(await log()).toEqual([]);

    expect((await save({ clientId: "AaaClient", secret: "Secret2" })).message).toBe("PayPal account saved.");
    expect((await save({ clientId: "BbbClient", secret: "Secret1", anyway: "on" })).ok).toBe(true);
    expect(await saved("paypal")).toMatchObject({ clientId: "BbbClient", webhookId: null });
    expect((await log()).map((e) => e[2]).sort()).toEqual(["Saved the Yallapp's PayPal account setting", "Saved the Yallapp's PayPal account setting anyway: the keys don't know the automatic renewals going now"]);
  });

  it("the first keys are saved as before, and only by those who manage payments", async () => {
    expect(await saveStripeSettingAction(initialFormState, form({ secretKey: LIVE, webhookSecret: WEBHOOK }))).toEqual({ ok: true, message: "Stripe account saved (live mode)." });
    expect(asked).toEqual([]);
    state.role = "support";
    for (const save of [saveStripeSettingAction, savePaypalSettingAction]) await expect(save(initialFormState, form({ secretKey: OTHER, anyway: "on" }))).rejects.toThrow("/admin?denied=payments.manage");
    expect(await savedKey()).toBe(LIVE);
  });

  it("the tick is in the form only once keys were refused", () => {
    const forms = () => [renderToStaticMarkup(createElement(StripeSettingForm, { saved: true })), renderToStaticMarkup(createElement(PaypalSettingForm, { clientId: "AaaClient", sandbox: false, webhookId: "" }))];
    for (const html of forms()) expect(html).not.toContain("Change it anyway");
    state.form = { message: ANOTHERS, errors: { anyway: "Paste them again and tick this." } };
    for (const html of forms()) {
      const [box] = /<input type="checkbox"[^>]*>(?=Change it anyway<\/label>)/.exec(html)!;
      expect(box).toContain('name="anyway"');
      expect(box).not.toContain("checked");
      // Read out with why it's there.
      expect(html).toContain(`<span id="${/aria-describedby="([^"]+)"/.exec(box)![1]}" class="text-[13px] font-semibold text-danger">Paste them again and tick this.</span>`);
      expect(html).toContain("of another Stripe account");
    }
    // Saved: it goes again.
    state.form = { ok: true, message: "Stripe account saved (live mode)." };
    for (const html of forms()) expect(html).not.toContain("Change it anyway");
  });
});

describe("291.12 Admin › Settings › Payments", () => {
  const page = async () => {
    clearPlatformSettingsCache();
    return renderToStaticMarkup(await PaymentSettingsPage());
  };
  /** What each "Remove keys" asks before it does (null: nothing), by its gateway. */
  const removes = (html: string) =>
    Object.fromEntries(
      [...html.matchAll(/<input type="hidden" name="key" value="(\w+)"\/>\s*<button([^>]*)>(.*?)<\/button>/gs)].filter(([, , , label]) => label!.includes("Remove keys")).map(([, gateway, attributes]) => [gateway, /data-asks="([^"]*)"/.exec(attributes!)?.[1]?.replaceAll("&#x27;", "'") ?? null]),
    );

  it("“Remove keys” asks first while clients renew through them, with what happens to them", async () => {
    await saveStripe(LIVE);
    await savePaypal("AaaClient");
    await renewal("sub_test", { sandbox: true });
    expect(removes(await page())).toEqual({ stripe: null, paypal: null });
    await renewal("sub_1");
    expect(removes(await page())).toEqual({ stripe: `Remove the keys? ${ONE}`, paypal: null });
    await renewal("I-1", { provider: "paypal" });
    await renewal("I-2", { provider: "paypal", clientId: "lina" });
    expect(removes(await page())).toEqual({ stripe: `Remove the keys? ${ONE}`, paypal: `Remove the keys? ${left("2 clients have automatic renewals", "PayPal")}` });
    expect(renewalsLeft([], "stripe")).toBeNull();
  });

  it("says what a dispute needs in each one's dashboard, and that a price never changes there", async () => {
    const html = (await page()).replaceAll("&#x27;", "'");
    expect(html).toContain("In Stripe's dashboard, turn on cancelling the subscription when a client disputes a payment (Settings › Billing › Subscriptions and emails, under “Manage disputed payments”)");
    expect(html).toContain("Never change a subscription's price or period there");
    expect(html).toContain("In PayPal, a dispute doesn't stop the renewal it's about: press Stop renewing on the client's page, under Payments.");
  });
});
