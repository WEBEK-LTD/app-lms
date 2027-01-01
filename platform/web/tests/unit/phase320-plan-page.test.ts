import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { dashboardMessages, knownTranslator } from "@/i18n/dashboard";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { stripeInvoiceFailed, stripeInvoicePaid } from "@/lib/billing/subscriptions";
import { registerClient } from "@/lib/auth/accounts";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Build, Coupon, User } from "@/lib/data/types";
import { appState } from "@/lib/license/status";
import type { OwnerContext } from "@/lib/owner/http";
import type { Plan } from "@/lib/plans";
import { clearPlatformSettingsCache, platformSetting } from "@/lib/settings/platform";
import { OWNER_ACCESS } from "@/lib/team/permissions";
import { getDashT } from "@/i18n/dashboard";
import { days, KEY, licenseOf, NOW } from "./helpers";
import { fakeStripeBilling, renewalDeps, saveAccounts, settle, STRIPE } from "./phase291-fakes";

/**
 * 320 The free trial on the pages: what each plan says before it's chosen,
 * what is asked of Stripe then, the plan page while the trial runs (days
 * left, the first charge and its day, cancelling, starting the plan now),
 * and that nothing of it shows to an account that has none. NOW is 12
 * October 2026, so a trial ends on the 19th.
 */

const state: { store: MemoryStore; clientId: string; appId: string | null; staff: User | null; coupon: unknown } = { store: null as never, clientId: "", appId: null, staff: null, coupon: null };

/** What would be emailed. */
const mails: { key: string; values: Record<string, string> }[] = [];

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
vi.mock("@/lib/email/send", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/email/send")>()), sendTemplate: async (key: string, _: string, values: Record<string, string>) => void mails.push({ key, values }) }));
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
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useActionState: (action: { name?: string }, initial: unknown) => [state.coupon && action?.name === "checkCouponAction" ? state.coupon : initial, action, false],
}));

const { payPlanAction, checkCouponAction } = await import("@/app/actions/billing");
const { resumeRenewingAction, startPlanNowAction, stopRenewingAction } = await import("@/app/actions/subscriptions");
const { default: LicensePage } = await import("@/app/dashboard/license/page");
const { default: YallaPage } = await import("@/app/dashboard/yalla/page");
const { default: PendingPage } = await import("@/app/pending/page");
const { default: InvoicesPage } = await import("@/app/dashboard/invoices/page");
const { GET: buildFile } = await import("@/app/api/dashboard/builds/[id]/files/[kind]/route");
const { license: ownerLicense } = await import("@/lib/owner/insights");
const { sendRenewalFailedMail } = await import("@/lib/billing/subscription-env");

const OFF = { on: false, egpCents: null, usdCents: null };
const coupon = (code: string, percent: number): Coupon => ({ id: `co-${code}`, code, note: "", discount: { kind: "percent", percent }, plans: null, periods: null, validFrom: null, validUntil: null, maxRedemptions: null, maxPerClient: null, firstPaymentOnly: false, active: true, createdAt: NOW, updatedAt: NOW, createdBy: "admin" });

/** Nour's account, which never had a plan: Starter at $10, Growth at $20 and Pro at $40 a month, ten months' price a year, and for life. */
async function nour(options: { plan?: Plan } = {}) {
  const store = new MemoryStore();
  const { user, client } = await registerClient(store, { name: "Nour", email: "nour@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", siteUrl: null, connector: { kind: "catalog" }, appName: "Nour" };
  await store.createApp(app);
  if (options.plan) await activateClient(store, { clientId: client.id, appId: app.id, plan: options.plan, activeUntil: days(23), paymentNote: "" }, KEY, NOW);
  await saveAccounts(store);
  await store.setPlatformSetting("paymentTesters", { emails: [user.email] }, "admin", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods: ["stripe"] } as never, "admin", NOW);
  const priced = (usd: number) => ({
    version: 2,
    onRequest: false,
    billingMonths: 1,
    priceCents: usd * 5000,
    usdCents: usd * 100,
    periods: { "6": { on: true, egpCents: usd * 27500, usdCents: usd * 550 }, "24": OFF, "36": OFF, "12": { on: true, egpCents: usd * 50000, usdCents: usd * 1000 }, lifetime: { on: true, egpCents: usd * 300000, usdCents: usd * 6000 } },
  });
  await store.setPlatformSetting("plans", { starter: priced(10), growth: priced(20), pro: priced(40) } as never, "admin", NOW);
  await store.createCoupon(coupon("HALF", 50));
  await store.createCoupon(coupon("FREE", 100));
  clearPlatformSettingsCache();
  Object.assign(state, { store, clientId: client.id, appId: app.id, staff: null, coupon: null });
  return { store, user, client, app };
}

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};

async function html(page: unknown, query: Record<string, string> = {}): Promise<string> {
  const element = await (page as (props: never) => Promise<ReactElement>)({ searchParams: Promise.resolve(query), params: Promise.resolve({}) } as never);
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

/** What a plan's card says of the trial, its button, and what it promises the server. */
function card(page: string, plan: Plan) {
  const part = page.split(`<li data-plan="${plan}"`)[1]?.split('<li data-plan="')[0] ?? "";
  return {
    trial: words(/data-plan-trial=""[^>]*>([\s\S]*?)<\/p>/.exec(part)?.[1] ?? ""),
    button: words(/<button type="submit"[\s\S]*?<\/button>/.exec(part)?.[0] ?? ""),
    asks: /name="trial" value="(\d*)"/.exec(part)?.[1] ?? null,
    renews: part.includes('data-renews=""'),
  };
}

/** The line under the plan at the top of its page. */
const line = (page: string) => words(/<div id="subscription"[\s\S]*?(?=<\/section>)/.exec(page)?.[0] ?? "");

const press = async (values: Record<string, string>, fetcher: typeof fetch) => {
  vi.stubGlobal("fetch", fetcher);
  return payPlanAction({} as never, form({ appId: state.appId ?? "", plan: "growth", period: "1", gateway: "stripe", ...values })).then(
    (answer) => ({ answer, url: null }),
    (e: unknown) => {
      if (e instanceof Redirected) return { answer: null, url: e.url };
      throw e;
    },
  );
};

/** The trial started as the client starts it: the plan's button, Stripe's page, and the plan is there. */
async function start(who: Awaited<ReturnType<typeof nour>>, values: Record<string, string> = {}) {
  const stripe = fakeStripeBilling();
  expect((await press({ trial: "7", ...values }, stripe.fetcher)).url).toContain("stripe");
  const [payment] = await who.store.listPlanPayments({ clientId: who.client.id, limit: 1 });
  stripe.pay();
  expect((await settle(who, STRIPE, stripe.fetcher, payment!)).kind).toBe("paid");
  const subscription = (await who.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  return { stripe, payment: payment!, subscription };
}

const goes = (run: Promise<unknown>) => run.then(() => null, (e: unknown) => { if (e instanceof Redirected) return e.url; throw e; });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  clearPlatformSettingsCache();
});
afterEach(() => {
  clearPlatformSettingsCache();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("320 before a plan is chosen", () => {
  it("each plan says the free days, what is charged after them and until when it costs nothing, and the button says so", async () => {
    await nour();
    const month = await html(LicensePage, { period: "1" });
    expect(card(month, "growth")).toEqual({ trial: "7 days free, then $20 every month. Cancel before 19 Oct 2026 and pay nothing.", button: "Start 7 days free", asks: "7", renews: false });
    expect(card(month, "pro").trial).toBe("7 days free, then $40 every month. Cancel before 19 Oct 2026 and pay nothing.");
    expect(card(await html(LicensePage, { period: "12" }), "growth").trial).toBe("7 days free, then $200 every year. Cancel before 19 Oct 2026 and pay nothing.");
    expect(card(await html(LicensePage, { period: "6" }), "growth").trial).toContain("then $110 every 6 months");
  });

  it("a plan for life says nothing of it, and is paid as before", async () => {
    await nour();
    const life = card(await html(LicensePage, { period: "lifetime" }), "growth");
    expect(life).toMatchObject({ trial: "", asks: null, renews: true });
    expect(life.button).not.toContain("free");
  });

  it("the first plan's page, for an account that waits for its plan, says the same", async () => {
    const { store, client } = await nour();
    await store.updateClient(client.id, { status: "pending" }, NOW);
    expect(card(await html(PendingPage, { period: "1" }), "growth")).toMatchObject({ trial: "7 days free, then $20 every month. Cancel before 19 Oct 2026 and pay nothing.", button: "Start 7 days free", asks: "7" });
  });

  it("a coupon's price is the first one charged, and one for the whole price starts no trial", async () => {
    await nour();
    state.coupon = await checkCouponAction({} as never, form({ coupon: "HALF", gateway: "stripe" }));
    expect(card(await html(LicensePage, { period: "1", coupon: "HALF" }), "growth").trial).toBe("7 days free, then $10 for the first period and $20 every month after it. Cancel before 19 Oct 2026 and pay nothing.");
    state.coupon = await checkCouponAction({} as never, form({ coupon: "FREE", gateway: "stripe" }));
    expect(card(await html(LicensePage, { period: "1", coupon: "FREE" }), "growth")).toMatchObject({ trial: "", asks: null });
  });

  it("an account that had a plan, and everyone once the team turns it off, sees nothing of it", async () => {
    await nour({ plan: "starter" });
    expect(await html(LicensePage, { period: "1" })).not.toContain("data-plan-trial");
    const { store } = await nour();
    await store.setPlatformSetting("planTrial", { days: 0, publishing: false }, "admin", NOW);
    clearPlatformSettingsCache();
    const page = await html(LicensePage, { period: "1" });
    expect(page).not.toContain("data-plan-trial");
    expect(card(page, "growth")).toMatchObject({ asks: null, renews: true });
  });

  it("starts at Stripe with the days, not with a charge", async () => {
    const who = await nour();
    const { stripe, payment } = await start(who);
    expect(stripe.state.session!.form.get("subscription_data[trial_period_days]")).toBe("7");
    expect(payment).toMatchObject({ amountCents: 0, trialDays: 7 });
  });

  it("a page that offered the trial after it was used charges nothing: it's drawn again with the price", async () => {
    const who = await nour();
    await start(who);
    const stripe = fakeStripeBilling();
    const { answer, url } = await press({ trial: "7", plan: "pro" }, stripe.fetcher);
    expect(url).toBeNull();
    expect(answer!.message).toBe("Your account already had its free trial, so this plan is paid now. Check the price, then press again.");
    for (const lang of ["ar", "tr"] as const) expect(knownTranslator(lang)(answer!.message!)).not.toBe(answer!.message);
    expect(stripe.calls).toEqual([]);
    // Pressed again, from the page as it is now: paid today.
    expect((await press({ plan: "pro" }, stripe.fetcher)).url).toContain("stripe");
    expect(stripe.state.session!.form.get("subscription_data[trial_period_days]")).toBeNull();
  });
});

describe("320 the plan page during the trial", () => {
  it("says the days left, the first charge and its day, and what opens with it", async () => {
    const who = await nour();
    await start(who);
    const page = await html(LicensePage, { payment: "paid" });
    expect(words(page)).toContain("Your free trial has started, and nothing was charged. $20 is charged on 19 Oct 2026, unless you cancel before then.");
    expect(line(page)).toContain("7 days left of your free trial. $20 is charged on 19 Oct 2026, through Stripe, and the plan goes on. Cancel before then and pay nothing.");
    expect(line(page)).toContain("When the free trial is over, the app stops until the plan is paid.");
    expect(line(page)).toContain("Until the first payment you have the app as an Android APK file only");
    // The day the trial ends, not the hours its charge is waited for.
    expect(page).toContain("The Growth plan works until the free trial ends on 19 Oct 2026. Then the app stops until a plan is paid.");
    expect(line(page)).toContain("Start the plan now");
    expect(line(page)).toContain("Cancel subscription");
    expect(words(page)).toContain("Free trial");
    expect(words(page)).toMatch(/First charge 19 Oct 2026/);
    // No receipt of nothing, there or among the invoices.
    expect(page).not.toContain("/license/receipts/");
    expect(await html(InvoicesPage)).not.toContain("/license/receipts/");
    // The other plans are paid today: no second trial.
    expect(page).not.toContain("data-plan-trial");
    expect(words(page)).toContain("it's paid today, without free days");
    vi.setSystemTime(days(5));
    expect(line(await html(LicensePage))).toContain("2 days left of your free trial.");
    vi.setSystemTime(new Date("2026-10-19T08:00:00Z"));
    expect(line(await html(LicensePage))).toContain("Your free trial ends today.");
  });

  it("cancelled: says nothing is charged, until when it runs, and can be brought back", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    vi.stubGlobal("fetch", stripe.fetcher);
    expect(await goes(stopRenewingAction(form({ subscription: subscription.id })))).toBe("/dashboard/license?renewal=stopped");
    const page = await html(LicensePage, { renewal: "stopped" });
    expect(words(page)).toContain("Done: the free trial is cancelled and nothing will be charged.");
    expect(line(page)).toContain("The free trial is cancelled: nothing is charged. It ends on 19 Oct 2026, and then the app stops until a plan is paid.");
    expect(line(page)).toContain("$20 is charged on 19 Oct 2026, when the free trial ends.");
    expect(line(page)).not.toContain("Start the plan now");
    expect(await goes(resumeRenewingAction(form({ subscription: subscription.id })))).toBe("/dashboard/license?renewal=resumed");
    expect(line(await html(LicensePage))).toContain("7 days left of your free trial.");
    // Cancelled again, and over: the app stopped that minute, and any plan brings it back, paid that day.
    await goes(stopRenewingAction(form({ subscription: subscription.id })));
    vi.setSystemTime(new Date("2026-10-19T10:01:00Z"));
    const over = await html(LicensePage, { period: "1" });
    expect(words(over)).toContain("Your free trial ended on 19 Oct 2026, and the app has stopped. It's back as soon as a plan is paid: choose one below");
    expect(over).not.toContain("data-plan-trial");
    expect(over).not.toContain("data-plan-subscription");
  });

  it("320.8 the first charge declined: the app stopped, the amount is there to pay on Stripe's page, and it's back once it is", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    vi.setSystemTime(new Date("2026-10-19T11:05:00Z"));
    stripe.chargeTrial("in_charge", "sub_1", { status: "open" });
    mails.length = 0;
    await stripeInvoiceFailed(renewalDeps(who.store, STRIPE, stripe.fetcher, { now: new Date(), failed: (s) => sendRenewalFailedMail(who.store, s) }), "in_charge");
    // Its own words, not a renewal's: the app stopped.
    expect(mails).toMatchObject([{ key: "trial_unpaid", values: { item: "The Growth plan", amount: "$20", pay_url: "https://invoice.stripe.test/in_charge" } }]);
    expect(await who.store.getYallappSubscription(subscription.id)).toMatchObject({ status: "past_due" });
    const page = await html(LicensePage);
    expect(line(page)).toContain("Your free trial is over and your card was declined for $20, so the app has stopped. Pay it now and the app is back at once.");
    expect(line(page)).toContain("Stripe tries the card again on its own too.");
    expect(page).toContain("https://invoice.stripe.test/in_charge");
    expect(words(page)).not.toContain("The last renewal didn't go through");
    Object.assign(stripe.state.invoices.get("in_charge")!, { status: "paid", amount_paid: 2000 });
    vi.setSystemTime(new Date("2026-10-23T11:05:00Z"));
    await stripeInvoicePaid(renewalDeps(who.store, STRIPE, stripe.fetcher, { now: new Date() }), "in_charge");
    const back = await html(LicensePage);
    expect(words(back)).not.toContain("free trial");
    expect((await licenseOf(who.store, who.client.id))!.expiresAt).toEqual(new Date("2026-11-26T23:59:59.999Z"));
    // A later renewal declined is told as any plan's: it runs its three days.
    vi.setSystemTime(new Date("2026-11-19T11:05:00Z"));
    stripe.chargeTrial("in_next", "sub_1", { status: "open" });
    await stripeInvoiceFailed(renewalDeps(who.store, STRIPE, stripe.fetcher, { now: new Date(), failed: (s) => sendRenewalFailedMail(who.store, s) }), "in_next");
    expect(mails.map((m) => m.key)).toEqual(["trial_unpaid", "renewal_failed"]);
    expect(line(await html(LicensePage))).toContain("The last renewal didn't go through.");
  });

  it("started now: charged what the page said, and an ordinary plan from then on", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    vi.stubGlobal("fetch", stripe.fetcher);
    vi.setSystemTime(days(2));
    expect(await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })))).toBe("/dashboard/license?renewal=start_started");
    const page = await html(LicensePage, { renewal: "start_started" });
    expect(words(page)).toContain("Done: your plan has started");
    expect(line(page)).not.toContain("free trial");
    expect(page).toContain("/license/receipts/");
    const paid = (await who.store.listPlanPayments({ clientId: who.client.id, status: "paid", limit: 10 })).filter((p) => !p.trialDays);
    expect(paid.map((p) => p.amountCents)).toEqual([2000]);
  });

  it("isn't started by our team in the client's account, nor for another amount than the page said, nor for someone else", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    vi.stubGlobal("fetch", stripe.fetcher);
    expect(await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "1000" })))).toBe("/dashboard/license?renewal=start_changed");
    state.staff = who.user;
    expect(await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })))).toBe("/dashboard/license");
    expect(line(await html(LicensePage))).not.toContain("Start the plan now");
    state.staff = null;
    const other = await registerClient(who.store, { name: "Sam", email: "sam@shop.test", whatsapp: "+905446731943", siteUrl: "", password: null }, NOW);
    Object.assign(state, { clientId: other.client.id, appId: null });
    expect(await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })))).toContain("#renewals");
    expect(stripe.starts()).toBe(0);
  });

  it("with a coupon it names the lowered price, and that is what is charged", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who, { coupon: "HALF" });
    expect(line(await html(LicensePage))).toContain("$10 is charged on 19 Oct 2026");
    vi.stubGlobal("fetch", stripe.fetcher);
    expect(await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })))).toContain("start_changed");
  });

  it("the notices: a second trial, and what starting it now came to", async () => {
    const { store, client } = await nour();
    const said = async (query: Record<string, string>) => words(await html(LicensePage, query));
    expect(await said({ payment: "trial_used" })).toContain("Your account already had its free trial, so nothing was charged and this plan wasn't started.");
    expect(await said({ renewal: "start_declined" })).toContain("Your card was declined, so nothing was charged and your free trial goes on.");
    expect(await said({ renewal: "start_pending" })).toContain("The charge isn't confirmed yet.");
    expect(await said({ renewal: "start_over" })).toContain("This free trial isn't running any more");
    await store.updateClient(client.id, { status: "pending" }, NOW);
    expect(words(await html(PendingPage, { payment: "trial_used" }))).toContain("Your account already had its free trial");
  });
});

describe("320 the files to publish, from the dashboard", () => {
  it("wait for the first payment; the APK doesn't", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    const id = newId();
    await who.store.createBuild({
      ...({ id, appId: who.app.id, clientId: who.client.id, versionName: "1.0.0", stages: { android: "done" }, error: null, release: null, sourceCommit: null } as unknown as Build),
      status: "ready",
      artifacts: (["apk", "aab", "ipa", "keystore", "store_assets"] as const).map((kind) => ({ kind, url: `https://files.yallapp.test/${kind}` })) as Build["artifacts"],
      createdAt: NOW,
    });
    const ask = async (kind: string) => (await buildFile(new Request("https://yallapp.test/x"), { params: Promise.resolve({ id, kind }) } as never)).headers.get("location");
    // The addresses are the same whoever copied them, and whenever: each is asked again on the server.
    for (const kind of ["aab", "ipa", "keystore", "store_assets"]) expect(await ask(kind), kind).toContain("/dashboard/builds?download=trial");
    expect((await ask("apk")) ?? "").not.toContain("download=trial");
    vi.stubGlobal("fetch", stripe.fetcher);
    await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })));
    expect((await ask("aab")) ?? "").not.toContain("download=trial");
  });

  it("320.8 the couriers' APK is there too, and no file at all once the trial is over", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    const id = newId();
    await who.store.createBuild({
      ...({ id, appId: who.app.id, clientId: who.client.id, versionName: "1.0.0", variant: "courier", stages: { android: "done" }, error: null, release: null, sourceCommit: null } as unknown as Build),
      status: "ready",
      artifacts: (["apk", "aab"] as const).map((kind) => ({ kind, url: `https://files.yallapp.test/${kind}` })) as Build["artifacts"],
      createdAt: NOW,
    });
    const ask = async (kind: string) => new URL((await buildFile(new Request("https://yallapp.test/x"), { params: Promise.resolve({ id, kind }) } as never)).headers.get("location")!).searchParams.get("download");
    expect([await ask("apk"), await ask("aab")]).toEqual([null, "trial"]);
    vi.stubGlobal("fetch", stripe.fetcher);
    await goes(stopRenewingAction(form({ subscription: subscription.id })));
    vi.setSystemTime(new Date("2026-10-19T10:01:00Z"));
    expect([await ask("apk"), await ask("aab")]).toEqual(["plan", "plan"]);
  });
});

describe("320 the Business app's plan page", () => {
  it("says the trial as the dashboard does, and nothing of it otherwise", async () => {
    const who = await nour();
    const { stripe, subscription } = await start(who);
    const said = async () => {
      const context = await contextNow();
      const ctx = { deps: { store: who.store, now: new Date(), baseUrl: "https://yallapp.test" }, client: context.client, user: context.user, access: OWNER_ACCESS, apps: context.apps, licenses: context.licenses, primeGifts: [], state: context.state, lang: "en", t: getDashT("en"), k: (s: string) => s } as unknown as OwnerContext;
      return (await ownerLicense(ctx, { app_id: who.app.id })).body as { plan: { name: string; expires_at: string; days_left: number }; trial: { days_left: number; first_charge: unknown; text: string } | null };
    };
    const during = await said();
    expect(during.plan).toMatchObject({ name: "Growth · Free trial", days_left: 7 });
    expect(during.plan.expires_at.slice(0, 10)).toBe("2026-10-19");
    expect(during.trial).toMatchObject({ days_left: 7, first_charge: { amount_cents: 2000, currency: "USD" }, text: "7 days left of your free trial. $20 is charged on 19 Oct 2026, through Stripe, and the plan goes on. Cancel before then and pay nothing. When the free trial is over, the app stops until the plan is paid." });
    vi.stubGlobal("fetch", stripe.fetcher);
    await goes(stopRenewingAction(form({ subscription: subscription.id })));
    expect((await said()).trial).toMatchObject({ first_charge: null, text: "The free trial is cancelled: nothing is charged. It ends on 19 Oct 2026, and then the app stops until a plan is paid." });
    await goes(resumeRenewingAction(form({ subscription: subscription.id })));
    await goes(startPlanNowAction(form({ subscription: subscription.id, amount: "2000" })));
    const after = await said();
    expect(after.trial).toBeNull();
    expect(after.plan.name).toBe("Growth");
    expect(after.plan.expires_at).toBe((await licenseOf(who.store, who.client.id))!.expiresAt.toISOString());
  });
});

describe("321 Plugins & themes during the trial", () => {
  it("what the plan has says it opens with the first payment: no price, no Buy and no Download", async () => {
    const who = await nour();
    const plans = (await platformSetting(who.store, "plans"))!.value as Record<string, unknown>;
    await who.store.setPlatformSetting("plans", { ...plans, business: plans.pro } as never, "admin", NOW);
    await who.store.setPlatformSetting("yallaProducts", { prices: { yalla_lms: { usdCents: 4900, egpCents: null }, yalla_theme: { usdCents: 5900, egpCents: null }, yalla_exams: { usdCents: 2900, egpCents: null }, bundle: { usdCents: 9900, egpCents: null } } } as never, "admin", NOW);
    clearPlatformSettingsCache();
    const cardOf = (page: string, product: string) => page.split(`data-product="${product}"`)[1]?.split("</article>")[0] ?? "";
    const before = cardOf(await html(YallaPage), "yalla_lms");
    expect(before).toContain("?buy=yalla_lms");
    await start(who, { plan: "business" });
    const page = await html(YallaPage);
    for (const product of ["yalla_lms", "yalla_theme"]) {
      const card = cardOf(page, product);
      expect(words(card), product).toContain("Opens with the first payment");
      expect(card).not.toMatch(/\?buy=|\/api\/dashboard\/yalla\/link|\$/);
    }
  });
});
