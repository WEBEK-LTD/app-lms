import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages } from "@/i18n/dashboard";
import { activateClient } from "@/lib/admin/clients";
import { cleanAddon } from "@/lib/addons/catalog";
import { newAppAddon } from "@/lib/addons/payment";
import { newApp } from "@/lib/app/setup";
import { nextCharge, periodEnd, RENEWAL_GRACE_DAYS } from "@/lib/billing/periods";
import { newId } from "@/lib/crypto/tokens";
import type { MemoryStore } from "@/lib/data/memory";
import type { App, Coupon, User } from "@/lib/data/types";
import { appState } from "@/lib/license/status";
import type { Plan } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { days, KEY, NOW, setupClient } from "./helpers";
import { fakePaypalBilling, fakeStripeBilling, PAYPAL, saveAccounts, settle, STRIPE } from "./phase291-fakes";

/**
 * 298 What a client reads before paying for a plan or an add-on that renews
 * on its own is what then happens: the day of the next charge (its period
 * from today, whatever time is left) and its amount, with a coupon the full
 * price, the storage packs ticked in it, and that a coupon for the whole
 * price ends the renewal that runs. NOW is 12 October 2026.
 */

const state: { store: MemoryStore; clientId: string; appId: string | null; staff: User | null; coupon: unknown } = { store: null as never, clientId: "", appId: null, staff: null, coupon: null };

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
vi.mock("@/lib/email/send", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/email/send")>()), sendTemplate: async () => undefined }));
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
// The coupon's answer, as the browser has it once "Apply" was pressed (an add-on's form has the code typed too).
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useActionState: (action: { name?: string }, initial: unknown) => {
    const typed = { values: { coupon: (state.coupon as { code?: string } | null)?.code ?? "" } };
    const said = state.coupon ? { checkCouponAction: state.coupon, checkAddonCouponAction: state.coupon, buyAddonAction: typed }[action?.name ?? ""] : null;
    return [said ?? initial, action, false];
  },
}));

const { payPlanAction, checkCouponAction } = await import("@/app/actions/billing");
const { buyAddonAction, checkAddonCouponAction } = await import("@/app/actions/addons");
const { TEAM_CANT_PAY } = await import("@/lib/auth/session");
const { default: LicensePage } = await import("@/app/dashboard/license/page");
const { default: PendingPage } = await import("@/app/pending/page");
const { default: AddonsPage } = await import("@/app/dashboard/addons/page");

const OFF = { on: false, egpCents: null, usdCents: null };
const coupon = (code: string, percent: number): Coupon => ({
  id: `co-${code}`,
  code,
  note: "",
  discount: { kind: "percent", percent },
  plans: null,
  periods: null,
  validFrom: null,
  validUntil: null,
  maxRedemptions: null,
  maxPerClient: null,
  firstPaymentOnly: false,
  active: true,
  createdAt: NOW,
  updatedAt: NOW,
  createdBy: "admin",
});

const ADDON = cleanAddon({
  id: "languages-2",
  kind: "quantity",
  icon: "translate",
  en: { name: "+2 languages", description: "Two more languages in your app." },
  limit: "languages",
  amount: 2,
  prices: { "1": { on: true, egpCents: 50000, usdCents: 1000 }, "12": { on: true, egpCents: 500000, usdCents: 10000 } },
  rule: { family: "both", belowTop: false, plans: null },
  repeatable: true,
  active: true,
  order: 1,
})!;

/** Nour's shop, on `plan` until `until` when it has one: Starter at $10, Growth at $20 and Pro at $40 a month, ten months' price a year. */
async function nour(options: { plan?: Plan; until?: Date; pack?: boolean; methods?: string[] } = {}) {
  const { store, user, client } = await setupClient({ activate: false });
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour" };
  await store.createApp(app);
  if (options.plan) await activateClient(store, { clientId: client.id, appId: app.id, plan: options.plan, activeUntil: options.until ?? days(23), paymentNote: "" }, KEY, NOW);
  await saveAccounts(store);
  // 320 These say what is paid and charged without a free trial first (phase320-plan-page.test.ts has the trial's).
  await store.setPlatformSetting("planTrial", { days: 0, publishing: false }, "admin", NOW);
  await store.setPlatformSetting("paymentTesters", { emails: [user.email] }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: options.methods ?? ["stripe", "paypal"] } as never, "admin", NOW);
  const priced = (usd: number) => ({
    version: 2,
    onRequest: false,
    billingMonths: 1,
    priceCents: usd * 5000,
    usdCents: usd * 100,
    periods: { "6": { on: true, egpCents: usd * 27500, usdCents: usd * 550 }, "24": OFF, "36": OFF, "12": { on: true, egpCents: usd * 50000, usdCents: usd * 1000 }, lifetime: { on: true, egpCents: usd * 300000, usdCents: usd * 6000 } },
  });
  await store.setPlatformSetting("plans", { starter: priced(10), growth: priced(20), pro: priced(40) } as never, "admin", NOW);
  if (options.pack) {
    await store.setPlatformSetting("storagePacks", { offers: [{ id: "gb25", gb: 25, price: { egpCents: 25000, usdCents: 500 } }] } as never, "admin", NOW);
    await store.createStoragePack({ id: newId(), appId: app.id, clientId: client.id, offer: "gb25", gb: 25, activeUntil: options.until ?? days(23), paymentId: null, createdAt: NOW, updatedAt: NOW, endedNoticeAt: null } as never);
  }
  await store.createCoupon({ ...coupon("HALF", 50), addons: [ADDON.id] });
  await store.createCoupon(coupon("FREE", 100));
  clearPlatformSettingsCache();
  Object.assign(state, { store, clientId: client.id, appId: app.id, staff: null, coupon: null });
  return { store, user, client, app };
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

/** What a plan's card says under its button, in its place, and beside the button. */
function card(page: string, plan: Plan) {
  const part = page.split(`<li data-plan="${plan}"`)[1]?.split('<li data-plan="')[0] ?? "";
  const said = (attribute: string, tag: string) => words(new RegExp(`${attribute}=""[^>]*>([\\s\\S]*?)</${tag}>`).exec(part)?.[1] ?? "");
  return {
    after: words(/data-renews=""[^>]*>([\s\S]*?)<\/form>/.exec(part)?.[1] ?? ""),
    wait: said("data-plan-wait", "p"),
    note: said("data-plan-note", "p"),
    own: said("data-plan-own", "p"),
    button: words(/<button type="submit"[\s\S]*?<\/button>/.exec(part)?.[0] ?? ""),
    pays: part.includes('name="gateway"'),
  };
}
const plans = async (query: Record<string, string> = {}, page: unknown = LicensePage) => {
  const markup = await html(page as never, query);
  return (plan: Plan) => card(markup, plan);
};
const applied = async (code: string) => void (state.coupon = await checkCouponAction({}, form({ coupon: code, gateway: "stripe" })));

/** Pays as the client does: the plan's button, the gateway's page, and what they paid is given. */
async function pay(fields: Record<string, string>, gateway: { id: "stripe"; fake: ReturnType<typeof fakeStripeBilling> } | { id: "paypal"; fake: ReturnType<typeof fakePaypalBilling> }) {
  vi.stubGlobal("fetch", gateway.fake.fetcher);
  const url = await payPlanAction({} as never, form({ appId: state.appId!, plan: "pro", period: "1", gateway: gateway.id, ...fields })).then(
    (answer) => {
      throw new Error(`no payment page: ${JSON.stringify(answer)}`);
    },
    (e: unknown) => {
      if (e instanceof Redirected) return e.url;
      throw e;
    },
  );
  const [payment] = await state.store.listPlanPayments({ clientId: state.clientId, status: "pending", limit: 1 });
  if (gateway.id === "stripe") gateway.fake.pay(/cs_\d+/.exec(url)![0]);
  else gateway.fake.approve(new Date());
  await settle({ store: state.store }, gateway.id === "stripe" ? STRIPE : PAYPAL, gateway.fake.fetcher, payment!, new Date());
  const [subscription] = await state.store.listYallappSubscriptions({ clientId: state.clientId, limit: 5 });
  return subscription ?? null;
}

beforeEach(() => {
  clearPlatformSettingsCache();
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  clearPlatformSettingsCache();
});

describe("298 when the gateway charges again (nextCharge)", () => {
  it("is a period from today, and ahead of the time paid for only when more than the few extra days are left", () => {
    expect(nextCharge(1, null, NOW)).toEqual({ on: periodEnd(null, 1, NOW), ahead: false });
    expect(nextCharge(12, null, NOW).on.toISOString().slice(0, 10)).toBe("2027-10-12");
    const day = (n: number) => new Date(periodEnd(null, 1, NOW).getTime() + n * 86_400_000);
    // A renewing plan runs three days past its period: that isn't time left over.
    expect(nextCharge(1, day(RENEWAL_GRACE_DAYS), NOW).ahead).toBe(false);
    expect(nextCharge(1, day(RENEWAL_GRACE_DAYS + 1), NOW).ahead).toBe(true);
    expect(nextCharge(1, day(-5), NOW).ahead).toBe(false);
  });
});

describe("298 what a plan's card says before it's paid", () => {
  it("the first plan: the next charge's day and price, for each period that renews", async () => {
    await nour();
    const month = await plans();
    expect(month("growth").after).toBe("Renews on its own on 12 Nov 2026 for $20, until you cancel it.");
    expect(month("pro").after).toBe("Renews on its own on 12 Nov 2026 for $40, until you cancel it.");
    expect((await plans({ period: "12" }))("growth").after).toBe("Renews on its own on 12 Oct 2027 for $200, until you cancel it.");
    expect((await plans({ period: "lifetime" }))("growth").after).toBe("For life: nothing to renew after it.");
    expect((await plans({ period: "6" }))("growth").after).toBe("Renews on its own on 12 Apr 2027 for $110, until you cancel it.");
    // PayPal renews a month or a year, and six months are paid once.
    await nour({ methods: ["paypal"] });
    expect((await plans())("growth").after).toBe("Renews on its own on 12 Nov 2026 for $20, until you cancel it.");
    expect((await plans({ period: "6" }))("growth").after).toBe("Paid once for this period.");
  });

  it("the same before the account's first plan starts (/pending)", async () => {
    const { store, client } = await nour();
    await store.updateClient(client.id, { status: "pending" } as never, NOW);
    expect((await plans({}, PendingPage))("growth").after).toBe("Renews on its own on 12 Nov 2026 for $20, until you cancel it.");
  });

  it("with time left on the plan: the next charge comes before it ends, and none of it is lost", async () => {
    await nour({ plan: "pro", until: days(90) });
    const month = (await plans())("pro");
    expect(month.after).toBe("Next charge: $40 on 12 Nov 2026, then every month until you cancel it. Each one adds its time, so no days are lost.");
    // What it promises is what Stripe is asked for, and what the plan gets.
    const own = await pay({}, { id: "stripe", fake: fakeStripeBilling() });
    expect(own).toMatchObject({ amountCents: 4000, months: 1 });
    expect(own!.currentPeriodEnd!.toISOString().slice(0, 10)).toBe("2026-11-12");
    expect((await state.store.getLicenseForApp(state.clientId, state.appId!))!.expiresAt.getTime()).toBeGreaterThanOrEqual(days(120).getTime());
  });

  it("a coupon: its price for the first period, and the full one on its day", async () => {
    await nour();
    await applied("HALF");
    const page = await plans({ coupon: "HALF" });
    expect(page("growth").after).toBe("This price is for the first period. On 12 Nov 2026, $20 is charged, then every month until you cancel.");
    expect((await plans({ coupon: "HALF", period: "12" }))("growth").after).toBe("This price is for the first period. On 12 Oct 2027, $200 is charged, then every year until you cancel.");
  });

  it("the storage packs ticked are in the next charge, as they are in the subscription", async () => {
    await nour({ plan: "pro", until: days(1), pack: true });
    expect((await plans())("pro").after).toBe("Renews on its own on 12 Nov 2026 for $45, until you cancel it.");
    await applied("HALF");
    expect((await plans({ coupon: "HALF" }))("pro").after).toBe("This price is for the first period. On 12 Nov 2026, $45 is charged, then every month until you cancel.");
    expect(await pay({ coupon: "HALF", renewStorage: "on" }, { id: "stripe", fake: fakeStripeBilling() })).toMatchObject({ amountCents: 4500 });
  });

  it("a coupon for the whole price: no card, and the subscription that runs stops", async () => {
    await nour();
    await applied("FREE");
    expect((await plans({ coupon: "FREE" }))("pro")).toMatchObject({ after: "The coupon covers the whole price, so there's no card payment.", button: "Activate with the coupon" });
    state.coupon = null;
    const stripe = fakeStripeBilling();
    await pay({}, { id: "stripe", fake: stripe });
    vi.setSystemTime(days(1));
    await applied("FREE");
    const again = (await plans({ coupon: "FREE" }))("pro");
    expect(again.after).toBe("The coupon covers the whole price, so there's no card payment. Your subscription stops with it: nothing renews on its own after this time.");
    // Nothing renews it: it ends on its day, without the renewing plan's extra ones.
    expect(again.note).not.toBe("");
    await expect(payPlanAction({} as never, form({ appId: state.appId!, plan: "pro", period: "1", gateway: "stripe", coupon: "FREE" }))).rejects.toMatchObject({ url: "/dashboard/license?payment=paid" });
    expect(stripe.stops()).toEqual(["POST sub_1"]);
  });

  it("a coupon for the whole plan with a pack ticked is paid by card, once", async () => {
    await nour({ plan: "pro", until: days(1), pack: true });
    await applied("FREE");
    const page = (await plans({ coupon: "FREE" }))("pro");
    expect(page.after).toBe("The coupon covers the plan: only the storage is paid now, once for this period.");
    expect(page.button).not.toContain("Activate with the coupon");
    expect(page.pays).toBe(true);
    const stripe = fakeStripeBilling();
    expect(await pay({ coupon: "FREE", renewStorage: "on" }, { id: "stripe", fake: stripe })).toBeNull();
    expect(stripe.sessions.get("cs_1")!.form.get("mode")).toBe("payment");
  });

  it("a shorter period of the plan that renews isn't sold while it's paid for longer, and is once it's cancelled", async () => {
    const { store } = await nour();
    const stripe = fakeStripeBilling();
    stripe.state.subscription.current_period_end = Math.floor(periodEnd(null, 12, NOW).getTime() / 1000);
    const own = (await pay({ period: "12" }, { id: "stripe", fake: stripe }))!;
    const month = await plans({ period: "1" });
    expect(month("pro")).toMatchObject({
      wait: "Your plan is paid until 15 Oct 2027. To pay every month from then on, cancel the subscription: the plan keeps running to that day, and you choose this then.",
      pays: false,
      button: "",
    });
    expect((await plans({ period: "6" }))("pro").pays).toBe(false);
    // Its own period has nothing to pay, a longer one and for life can be bought.
    expect((await plans({ period: "12" }))("pro")).toMatchObject({ wait: "", pays: false, own: expect.stringContaining("there's nothing to pay now") });
    expect((await plans({ period: "lifetime" }))("pro")).toMatchObject({ wait: "", pays: true });
    // Cancelled: a month more, paid now, is added after what was paid.
    await store.updateYallappSubscription(own.id, { cancelAtPeriodEnd: true });
    expect((await plans({ period: "1" }))("pro")).toMatchObject({ wait: "", pays: true });
  });

  it("moving a monthly subscription to a year stays possible", async () => {
    await nour();
    await pay({}, { id: "stripe", fake: fakeStripeBilling() });
    const year = (await plans({ period: "12" }))("pro");
    expect(year).toMatchObject({ wait: "", pays: true });
    expect(year.after).toMatch(/^Next charge: \$400 on 12 Oct 2027, then every year until you cancel it\./);
  });
});

describe("298 the page a coupon is paid on", () => {
  it("ends with the hour the coupon's use is held for, so it can't be paid later as well", async () => {
    await nour();
    const stripe = fakeStripeBilling();
    await pay({ coupon: "HALF" }, { id: "stripe", fake: stripe });
    expect(Number(stripe.sessions.get("cs_1")!.form.get("expires_at"))).toBe(NOW.getTime() / 1000 + 3600);
    // Without one it stays open as long as before.
    await pay({ plan: "growth" }, { id: "stripe", fake: stripe }).catch(() => undefined);
    expect(Number(stripe.sessions.get("cs_2")!.form.get("expires_at"))).toBe(NOW.getTime() / 1000 + 23 * 3600);
  });
});

describe("298 an add-on's form", () => {
  const after = (page: string) => words(/data-renews=""[^>]*>([\s\S]*?)<\/p>/.exec(page)?.[1] ?? "");
  async function selling(options: Parameters<typeof nour>[0] = { plan: "growth", until: days(90) }) {
    const made = await nour(options);
    await made.store.setPlatformSetting("addons", { version: 1, addons: [ADDON] } as never, "admin", NOW);
    clearPlatformSettingsCache();
    return made;
  }

  it("a new one: the next charge's day and price", async () => {
    await selling();
    expect(after(await html(AddonsPage as never, { addon: ADDON.id }))).toBe("Renews on its own on 12 Nov 2026 for $10, until you cancel it.");
    state.coupon = await checkAddonCouponAction({}, form({ coupon: "HALF", addon: ADDON.id }));
    expect(state.coupon).toMatchObject({ code: "HALF", prices: { "1": { price: "$5", free: false } } });
    expect(after(await html(AddonsPage as never, { addon: ADDON.id }))).toBe("This price is for the first period. On 12 Nov 2026, $10 is charged, then every month until you cancel.");
  });

  it("one paid again while it runs: the next charge comes before it ends", async () => {
    const { store, client, app } = await selling();
    const owned = { ...newAppAddon({ client, appId: app.id, addon: ADDON, billing: "1", paymentId: null, grantedBy: null, now: NOW }), id: "ad-1", activeUntil: days(80) };
    await store.createAppAddon(owned);
    expect(after(await html(AddonsPage as never, { renew: "ad-1" }))).toBe("Next charge: $10 on 12 Nov 2026, then every month until you cancel it. Each one adds its time, so no days are lost.");
    await store.updateAppAddon("ad-1", { activeUntil: days(1) });
    expect(after(await html(AddonsPage as never, { renew: "ad-1" }))).toBe("Renews on its own on 12 Nov 2026 for $10, until you cancel it.");
  });

  it("our team can't pay it in the client's name", async () => {
    const { user } = await selling();
    state.staff = user;
    const answer = await buyAddonAction({} as never, form({ appId: state.appId!, addon: ADDON.id, billing: "1" }));
    expect(answer.message).toBe(TEAM_CANT_PAY);
    expect(await state.store.listPlanPayments({ clientId: state.clientId, limit: 5 })).toEqual([]);
  });
});
