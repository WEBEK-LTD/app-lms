import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ledgerEntry } from "@/lib/agencies/billing";
import { sealAgencyGateway, startAgencySale } from "@/lib/agencies/sales";
import { addAgencyClient } from "@/lib/agencies/service";
import { kindById } from "@/lib/app/kinds";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { yallappWebhookDeps } from "@/lib/billing/subscription-env";
import { handleYallappStripeWebhook } from "@/lib/billing/subscriptions";
import { communityDeps } from "@/lib/community/deps";
import { startCourseCheckout } from "@/lib/community/engage/checkout";
import { settleCoursePayment } from "@/lib/community/engage/course-payment";
import { MemoryEngageStore, type CourseOrder } from "@/lib/community/engage/store";
import { getCommunityStore } from "@/lib/community/store/server";
import { MemoryStore } from "@/lib/data/memory";
import type { AgencySale, App, PendingPayment, TemplateOrder } from "@/lib/data/types";
import type { EmailTemplateKey } from "@/lib/email/templates";
import type { Mail } from "@/lib/mail";
import { loadLayout } from "@/lib/pages/layout";
import { checkPendingPayments, type Settlers } from "@/lib/payments/pending";
import { callbackUrls } from "@/lib/payments/routes";
import { settleAgencySalePayment, settleOtherPurchase, type Settled } from "@/lib/payments/settle";
import { stripeSignatureHeader } from "@/lib/payments/stripe";
import { PLAN_INFO, planSettingOf } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { en as appEn } from "@/lib/studio/app-words";
import { makeStudioProject } from "@/lib/studio/new-project";
import { TEMPLATES, type SectionWord } from "@/lib/studio/sections";
import { startTemplateCheckout } from "@/lib/studio-market/checkout";
import { joinAsDesigner } from "@/lib/studio-market/designers";
import { deliverDeps, settleTemplatePayment } from "@/lib/studio-market/payment";
import { decideReview } from "@/lib/studio-market/review";
import { sendForReview, startTemplate } from "@/lib/studio-market/templates";
import { joinWithEmail, testCommunity } from "./community-support";
import { KEY, licenseOf, NOW } from "./helpers";
import { fakeStripeBilling, saveAccounts, STRIPE, WHSEC } from "./phase291-fakes";

/**
 * 291.12 What is bought outside the plan payments by a buyer who pays and
 * closes the page: a Studio Market template, a Community course, and a plan
 * from an agency on the agency's own Stripe. Through the server's own settle
 * functions with a stand-in Stripe: Yallapp's one webhook (the first two) or
 * the pending-payments check gives it, once, with one receipt.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "other-purchases-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const mails = vi.hoisted(() => [] as { what: string; to: string }[]);
vi.mock("@/lib/email/send", async (original) => ({
  ...(await original<typeof import("@/lib/email/send")>()),
  sendTemplate: async (key: EmailTemplateKey, to: string) => {
    mails.push({ what: key, to });
    return { subject: "", text: "", html: "" };
  },
}));
vi.mock("@/lib/mail", async (original) => ({
  ...(await original<typeof import("@/lib/mail")>()),
  sendMail: async (mail: Mail) => void mails.push({ what: mail.subject, to: mail.to }),
}));
vi.mock("@/lib/license/refresh-soon", () => ({ refreshSitesSoon: () => undefined, refreshPlanSitesSoon: () => undefined }));

const MINUTE = 60_000;
const HOUR = 60;
const after = (minutes: number, from = NOW) => new Date(from.getTime() + minutes * MINUTE);
const server = globalThis as unknown as { __yallappStore?: Promise<MemoryStore>; __yallappCommunityStores?: unknown };
let logged: ReturnType<typeof vi.spyOn>;

/** The server's clock, which its settle functions read themselves. */
const clock = (now: Date) => vi.useFakeTimers({ now, toFake: ["Date"] });

beforeEach(() => {
  vi.stubEnv("ENCRYPTION_KEY", "07".repeat(32));
  clearPlatformSettingsCache();
  delete server.__yallappCommunityStores;
  mails.length = 0;
  logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
  clock(NOW);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete server.__yallappStore;
  delete server.__yallappCommunityStores;
});

type Stripe = ReturnType<typeof fakeStripeBilling>;

async function platform(): Promise<{ store: MemoryStore; stripe: Stripe }> {
  const store = new MemoryStore();
  await saveAccounts(store);
  const stripe = fakeStripeBilling();
  vi.stubGlobal("fetch", stripe.fetcher);
  server.__yallappStore = Promise.resolve(store);
  return { store, stripe };
}

/** One of each kind, bought by card through Stripe and not paid yet. */
interface Bought {
  store: MemoryStore;
  stripe: Stripe;
  reference: string;
  /** The Checkout Session Stripe opened for it. */
  session: string;
  status(): Promise<string>;
  /** How many times it was given. */
  given(): Promise<number>;
  /** The emails its buyer got. */
  receipts(): string[];
  comesBack(): Promise<Settled>;
}

let people = 0;
async function person(store: MemoryStore, name: string) {
  const { user, client } = await registerClient(store, { name, email: `${name.toLowerCase().replace(/\W+/g, "-")}-${++people}@buyers.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  return { user, client };
}

const WORDS = (name: string) => (word: SectionWord) => String(appEn[word]).replaceAll("{app}", name);
const project = (store: MemoryStore, clientId: string, name: string) =>
  makeStudioProject(store, { clientId, name, kind: kindById("store")!, source: "catalog", template: TEMPLATES.find((t) => t.id === "blank")!, words: WORDS(name), lang: "en" }, NOW);

/** A template on the market at $24 for 3 months. */
async function published(store: MemoryStore) {
  const { client } = await person(store, "Studio Nur");
  const joined = await joinAsDesigner(store, { id: client.id }, { name: "Studio Nur", slug: "", country: "TR", bio: "", terms: true }, NOW);
  if (!joined.ok) throw new Error("join");
  const app = await project(store, client.id, "Nur project");
  const { id } = await startTemplate(store, joined.designer, app, NOW);
  const screen = (await loadLayout(store, app, NOW)).draft.pages.find((p) => p.studio)!.slug;
  await store.updateMarketTemplate(id, { texts: { en: { title: "Rosé Atelier", short: "A soft flower shop.", description: "Photos first." } }, screens: [screen], free: false, plans: [{ period: "3m", cents: 2400 }], afterEnd: "keep" }, NOW);
  const sent = await sendForReview({ store, blobs: deliverDeps(store, NOW).blobs, now: NOW, baseUrl: "https://yallapp.test" }, (await store.getMarketTemplate(id))!, app, { rights: true, note: "" }, "nur@market.test");
  if (!sent.ok) throw new Error(sent.message);
  const decided = await decideReview(store, sent.template, { decision: "approved", notes: "", teamNote: "", checks: [] }, { email: "deniz@yallapp.test", name: "Deniz" }, NOW);
  if (!decided.ok) throw new Error("review");
  return (await store.getMarketTemplate(id))!;
}

async function template(on?: Awaited<ReturnType<typeof platform>>): Promise<Bought & { order: TemplateOrder; app: App }> {
  const { store, stripe } = on ?? (await platform());
  const [offered] = await store.listMarketTemplates({ statuses: ["published"] });
  const { user, client } = await person(store, "Tulip");
  const app = await project(store, client.id, "Tulip Flowers");
  let token = "";
  const started = await startTemplateCheckout(
    { store, account: STRIPE, fetcher: stripe.fetcher, now: new Date(), egpPerUsd: null },
    {
      client,
      user,
      apps: await store.listAppsByClient(client.id),
      template: offered ?? (await published(store)),
      plan: "3m",
      appId: app.id,
      renew: null,
      consent: true,
      city: "Istanbul",
      ip: "198.51.100.7",
      callbackUrls: (t) => callbackUrls("https://yallapp.test", "template", "stripe", (token = t)),
    },
  );
  if (!started.ok) throw new Error(started.message);
  const { order } = started;
  return {
    store,
    stripe,
    order,
    app,
    reference: `tpl-${order.id}`,
    session: order.providerRef!,
    status: async () => (await store.getTemplateOrder(order.id))!.status,
    given: async () => (await store.listTemplateLicences({ clientId: client.id })).length,
    receipts: () => mails.filter((m) => m.to === user.email).map((m) => m.what),
    comesBack: () => settleTemplatePayment(token, { provider: "stripe" }),
  };
}

async function course(on?: Awaited<ReturnType<typeof platform>>): Promise<Bought & { order: CourseOrder }> {
  const { store, stripe } = on ?? (await platform());
  await store.setPlatformSetting("billing", { planProvider: "kashier", methods: ["stripe"], egpPerUsd: null }, "admin", NOW);
  const community = await getCommunityStore();
  const c = await testCommunity({ store: community });
  c.at(NOW);
  c.deps.platform = store;
  const member = await joinWithEmail(c, `Nour ${++people}`);
  // Stripe has test keys here, so only the team's test accounts pay with it.
  await store.setPlatformSetting("paymentTesters", { emails: [member.email] }, "admin", NOW);
  clearPlatformSettingsCache();
  const id = `course-${people}`;
  const lesson = { id, tenant: "yallapp", slug: `studio-${people}`, title: "Studio from zero", summary: "", coverUrl: null, level: "beginner", language: "en", status: "published", free: false, priceMinor: 1900, currency: "USD", createdAt: NOW, updatedAt: NOW, publishedAt: NOW };
  await community.qa.academy.createCourse(lesson as Parameters<typeof community.qa.academy.createCourse>[0]);
  const deps = await communityDeps({ ip: "203.0.113.7" });
  const started = await startCourseCheckout({ deps, store: deps.store, now: deps.now }, member.id, id, { ip: "203.0.113.7" });
  if (!started.ok) throw new Error(started.code);
  const { order } = started;
  mails.length = 0;
  return {
    store,
    stripe,
    order,
    reference: `crs-${order.id}`,
    session: order.providerRef!,
    status: async () => (await community.engage.getOrder(order.id))!.status,
    given: async () => (await community.qa.academy.accessOf(member.id)).filter((a) => a.source === "bought").length,
    receipts: () => mails.filter((m) => m.to === member.email).map((m) => m.what),
    comesBack: async () => settleCoursePayment(tokenOf(stripe, order.providerRef!), { provider: "stripe" }),
  };
}

/** The link's token, from where Stripe sends the buyer back. */
const tokenOf = (stripe: Stripe, session: string) => stripe.sessions.get(session)!.form.get("success_url")!.split("/").at(-1)!;

/** A year of Pro from an agency that pays Yallapp from its balance, on the agency's own Stripe. */
async function agency(on?: Awaited<ReturnType<typeof platform>>): Promise<Bought & { sale: AgencySale }> {
  const { store, stripe } = on ?? (await platform());
  const boss = await person(store, "Nile Studio");
  const made = (await store.createAgency({ clientId: boss.client.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
  const { client, user } = await addAgencyClient(store, made, { name: "Cairo Café", email: `cafe-${++people}@cairo.test`, whatsapp: "+201001234567", siteUrl: "" }, NOW);
  const app: App = { ...newApp(client.id, null, NOW, "store"), appName: "Cairo Café" };
  await store.createApp(app);
  await store.setPlatformSetting("plans", { pro: { ...planSettingOf(PLAN_INFO.pro), priceCents: 480000, usdCents: null, onRequest: false, billingMonths: 12 } } as never, "admin", NOW);
  await store.setPlatformSetting("agencyBilling", { perApp: true, balance: true }, "admin", NOW);
  clearPlatformSettingsCache();
  await store.addAgencyLedgerEntry(ledgerEntry({ agencyId: made.id, kind: "topup", amountCents: 900_000, note: "Bank transfer", createdBy: "admin", createdAt: NOW }));
  await store.updateAgency(made.id, { sales: { currency: "USD", prices: { pro: { "12": 25_000 } }, bank: "", gateway: sealAgencyGateway(made.id, { provider: "stripe", secretKey: "sk_test_agency", sandbox: true }, KEY) } }, NOW);
  let token = "";
  const started = await startAgencySale({
    store,
    agency: await store.getAgency(made.id),
    client,
    app,
    user,
    choice: "plan:pro:12",
    method: "card",
    ip: "203.0.113.7",
    callbackUrls: (t) => callbackUrls("https://yallapp.test", "agency", "stripe", (token = t)),
    encryptionKey: KEY,
    fetcher: stripe.fetcher,
    now: new Date(),
  });
  if (!started.ok) throw new Error(started.refusal);
  const { sale } = started;
  mails.length = 0;
  return {
    store,
    stripe,
    sale,
    reference: `asale-${sale.id}`,
    session: sale.providerRef!,
    status: async () => (await store.getAgencySale(sale.id))!.status,
    // The plan is on once, and the agency's part taken once.
    given: async () => {
      const taken = (await store.listAgencyLedger(made.id, 20)).filter((e) => e.amountCents < 0).length;
      expect(Boolean(await licenseOf(store, client.id))).toBe(taken > 0);
      return taken;
    },
    receipts: () => mails.filter((m) => m.to === user.email).map((m) => m.what),
    comesBack: () => settleAgencySalePayment(token, { provider: "stripe" }),
  };
}

/** The frequent job's check, this many minutes after the purchase. */
async function check(b: Pick<Bought, "store">, minutes: number) {
  clock(after(minutes));
  return checkPendingPayments({ store: b.store, now: new Date() });
}
/** Yallapp's Stripe webhook: the event names the reference and the session. */
const webhook = (b: Bought, reference = b.reference, session = b.session) => settleOtherPurchase(b.store, reference, { provider: "stripe", providerRef: session });

const KINDS = [
  { name: "a Studio Market template", buy: template, receipt: ["market_template_receipt"], webhooks: true },
  { name: "a Community course", buy: course, receipt: ["Your receipt: Studio from zero"], webhooks: true },
  { name: "a plan from an agency", buy: agency, receipt: [], webhooks: false },
] as const;

describe.each(KINDS)("291.12 $name, paid by a buyer who closed the page", ({ buy, receipt, webhooks }) => {
  const paidOnce = async (b: Bought) => {
    expect(await b.status()).toBe("paid");
    expect(await b.given()).toBe(1);
    expect(b.receipts()).toEqual(receipt);
  };

  it("no webhook: the check gives it, ten minutes later", async () => {
    const b = await buy();
    b.stripe.pay(b.session);
    expect(await check(b, 5)).toEqual({ checked: 0, paid: 0, skipped: 0 });
    expect(await b.status()).toBe("pending");
    expect(await check(b, 10)).toEqual({ checked: 1, paid: 1, skipped: 0 });
    await paidOnce(b);
    // Nothing is left to ask about; the buyer who comes back after all sees it paid.
    for (const minutes of [15, 70, 130]) expect(await check(b, minutes)).toEqual({ checked: 0, paid: 0, skipped: 0 });
    expect(await b.comesBack()).toMatchObject({ status: "already_paid" });
    await paidOnce(b);
  });

  if (webhooks)
    it("the webhook gives it at once, also when Stripe sends it twice", async () => {
      const b = await buy();
      // Sent before it is paid (a bank payment on its way): nothing yet.
      expect(await webhook(b)).toMatchObject({ status: "pending" });
      b.stripe.pay(b.session);
      expect(await webhook(b)).toMatchObject({ status: "paid" });
      await paidOnce(b);
      expect(await webhook(b)).toMatchObject({ status: "already_paid" });
      expect(await check(b, 10)).toEqual({ checked: 0, paid: 0, skipped: 0 });
      await paidOnce(b);
    });
  else
    it("Yallapp's webhook doesn't know it: it isn't Yallapp's payment", async () => {
      const b = await buy();
      b.stripe.pay(b.session);
      expect(await webhook(b)).toBeNull();
      expect(await b.status()).toBe("pending");
    });

  it("the webhook, the check and the buyer's return at once: given once, one receipt", async () => {
    const b = await buy();
    b.stripe.pay(b.session);
    clock(after(10));
    const [report, back, told] = await Promise.all([checkPendingPayments({ store: b.store, now: new Date() }), b.comesBack(), webhooks ? webhook(b) : null]);
    expect([report.paid, Number(back.status === "paid"), Number(told?.status === "paid")].reduce((a, c) => a + c)).toBe(1);
    await paidOnce(b);
  });

  it("Stripe can't be reached: it stays pending, and is asked about again", async () => {
    const b = await buy();
    b.stripe.pay(b.session);
    b.stripe.state.down = true;
    if (webhooks) expect(await webhook(b)).toMatchObject({ status: "pending" });
    expect(await check(b, 10)).toEqual({ checked: 1, paid: 0, skipped: 0 });
    expect(await b.status()).toBe("pending");
    expect(await b.given()).toBe(0);
    b.stripe.state.down = false;
    expect(await check(b, 70)).toEqual({ checked: 1, paid: 1, skipped: 0 });
    await paidOnce(b);
  });

  it("never paid: asked about for as long as it can be, and it stays pending", async () => {
    const b = await buy();
    const asked: number[] = [];
    for (let minutes = 0; minutes <= 30 * HOUR; minutes += 5) if ((await check(b, minutes)).checked) asked.push(minutes);
    // Its first turn is in three runs; then every hour, one hour past Stripe's day.
    expect(asked).toEqual([10, 15, 20, ...Array.from({ length: 24 }, (_, i) => 70 + i * 60)]);
    expect(await b.status()).toBe("pending");
    expect(await b.given()).toBe(0);
    expect(b.receipts()).toEqual([]);
  });
});

describe("291.12 the reference Yallapp's Stripe webhook names", () => {
  it.each([
    ["a template", template],
    ["a course", course],
  ] as const)("%s: one that is nobody's, or another payment's, gives nothing", async (_name, buy) => {
    const on = await platform();
    const [mine, other] = [await buy(on), await buy(on)];
    const prefix = mine.reference.slice(0, 4);
    expect(await webhook(mine, `${prefix}3f0c1b52-6f0e-4f4e-9d5f-000000000000`)).toMatchObject({ status: "not_found" });
    // The session of a payment that was made, with the reference of one that wasn't: Stripe is asked, and it is the other's.
    mine.stripe.pay(other.session);
    expect(await webhook(mine, mine.reference, other.session)).toMatchObject({ status: "pending" });
    expect(await mine.status()).toBe("pending");
    expect(await mine.given()).toBe(0);
    expect(await other.status()).toBe("pending");
    expect(await webhook(other)).toMatchObject({ status: "paid" });
    expect([await mine.given(), await other.given()]).toEqual([0, 1]);
  });

  it("the plans', the shops' and the agencies' aren't its own; nor one that isn't a reference at all", async () => {
    const { store } = await platform();
    for (const reference of ["plan-3f0c1b52", "order-12", "donation-4", "asale-3f0c1b52", "tpl-", "crs-", "tpl-a b", "tpl-1/../2", ` tpl-1`, `tpl-${"x".repeat(65)}`, "TPL-1", ""]) {
      expect(await settleOtherPurchase(store, reference, { provider: "stripe", providerRef: "cs_1" })).toBeNull();
    }
  });

  it.each([
    ["a template", template],
    ["a course", course],
  ] as const)("%s bought at another gateway than the one that says so: refused", async (_name, buy) => {
    const b = await buy();
    b.stripe.pay(b.session);
    expect(await settleOtherPurchase(b.store, b.reference, { provider: "paypal", providerRef: b.session })).toMatchObject({ status: "failed" });
    expect(await b.status()).toBe("pending");
    expect(await b.given()).toBe(0);
  });
});

describe("291.12 a template paid and not given", () => {
  /** The server stops after the payment is marked and before the licence, at the first trigger. */
  async function cutShort() {
    const b = await template();
    b.stripe.pay(b.session);
    const real = b.store.createTemplateLicence.bind(b.store);
    b.store.createTemplateLicence = async () => {
      b.store.createTemplateLicence = real;
      throw new Error("The server stopped");
    };
    expect(await webhook(b)).toMatchObject({ status: "pending" });
    expect(await b.status()).toBe("paid");
    expect(await b.given()).toBe(0);
    expect(logged).toHaveBeenCalledWith("[studio-market] paid, not delivered yet", b.order.id, "The server stopped");
    return b;
  }

  it("the check gives it, five minutes after it was paid, with its one receipt", async () => {
    const b = await cutShort();
    // Stripe is answered: nothing sends it again. A second call at once leaves it to the first.
    expect(await webhook(b)).toMatchObject({ status: "already_paid" });
    expect(b.receipts()).toEqual([]);
    expect(await check(b, 5)).toEqual({ checked: 1, paid: 1, skipped: 0 });
    expect(await b.given()).toBe(1);
    expect(b.receipts()).toEqual(["market_template_receipt"]);
    expect(await b.store.getTemplateOrder(b.order.id)).toMatchObject({ appliedAt: after(5) });
    expect(await b.comesBack()).toEqual({ status: "already_paid", path: "/studio/market/mine?done=paidApplied" });
    for (const minutes of [10, 15, 65]) expect(await check(b, minutes)).toEqual({ checked: 0, paid: 0, skipped: 0 });
  });

  it("also once Yallapp's Stripe keys are gone, when no gateway needs asking", async () => {
    const b = await cutShort();
    await b.store.setPlatformSetting("stripe", null, "admin", NOW);
    clearPlatformSettingsCache();
    expect(await check(b, 5)).toEqual({ checked: 1, paid: 1, skipped: 0 });
    expect(await b.given()).toBe(1);
  });

  it("the buyer who comes back while the webhook gives it waits for that, and sees it done", async () => {
    const b = await template();
    b.stripe.pay(b.session);
    const real = b.store.createTemplateLicence.bind(b.store);
    let go = () => undefined as void;
    b.store.createTemplateLicence = async (licence) => {
      await new Promise<void>((resolve) => (go = resolve));
      return real(licence);
    };
    const given = webhook(b);
    await vi.waitFor(async () => expect(await b.status()).toBe("paid"));
    const back = b.comesBack();
    setTimeout(() => go(), 500);
    expect(await back).toEqual({ status: "already_paid", path: "/studio/market/mine?done=paidApplied" });
    expect(await given).toMatchObject({ status: "paid" });
    expect(await b.given()).toBe(1);
    expect(b.receipts()).toEqual(["market_template_receipt"]);
  });

  it("one that stopped: the buyer who comes back isn't told it's done, and one who comes back later gets it", async () => {
    const b = await cutShort();
    expect(await b.comesBack()).toEqual({ status: "pending", path: "/studio/market/mine?error=pending" });
    clock(after(3));
    expect(await b.comesBack()).toEqual({ status: "paid", path: "/studio/market/mine?done=paidApplied" });
    expect(b.receipts()).toEqual(["market_template_receipt"]);
  });

  it("one that can't be given is tried for 14 days, then it's for the team", async () => {
    const b = await cutShort();
    b.store.createTemplateLicence = async () => {
      throw new Error("The server stopped");
    };
    expect(await check(b, 14 * 24 * HOUR)).toEqual({ checked: 0, paid: 0, skipped: 0 });
    expect(await check(b, 14 * 24 * HOUR - 55)).toEqual({ checked: 1, paid: 0, skipped: 0 });
    expect(await check(b, 14 * 24 * HOUR + 5)).toEqual({ checked: 0, paid: 0, skipped: 0 });
  });

  it("bought, but its app couldn't take it: the licence and the receipt all the same, and the page says to apply it", async () => {
    const b = await template();
    b.stripe.pay(b.session);
    b.store.listAppsByClient = async () => {
      throw new Error("The database is away");
    };
    expect(await webhook(b)).toMatchObject({ status: "paid", path: "/studio/market/mine?done=paidNotApplied" });
    expect(await b.given()).toBe(1);
    expect(b.receipts()).toEqual(["market_template_receipt"]);
    expect((await b.store.getTemplateOrder(b.order.id))!.applyError).toBe("Payment received, but the template couldn't go on your app. Apply it from here.");
    expect(await b.comesBack()).toEqual({ status: "already_paid", path: "/studio/market/mine?done=paidNotApplied" });
  });
});

describe("291.12 a course's order", () => {
  it("the server stops between opening the course and marking it paid: the next check finishes it", async () => {
    const b = await course();
    b.stripe.pay(b.session);
    const { engage } = await getCommunityStore();
    const real = engage.settleOrder.bind(engage);
    engage.settleOrder = async () => {
      engage.settleOrder = real;
      throw new Error("The server stopped");
    };
    await expect(webhook(b)).rejects.toThrow("The server stopped");
    // Open already, and still to finish.
    expect([await b.given(), await b.status()]).toEqual([1, "pending"]);
    expect(await check(b, 10)).toEqual({ checked: 1, paid: 1, skipped: 0 });
    expect([await b.given(), await b.status()]).toEqual([1, "paid"]);
    expect(b.receipts()).toEqual(["Your receipt: Studio from zero"]);
  });
});

describe("291.12 Yallapp's Stripe webhook, as Stripe sends it", () => {
  /** The event naming the session, signed with the endpoint's secret. What it says of the payment proves nothing. */
  async function event(b: Bought, over: { type?: string; secret?: string } = {}) {
    const body = Buffer.from(JSON.stringify({ id: "evt_1", type: over.type ?? "checkout.session.completed", livemode: false, data: { object: { id: b.session, client_reference_id: b.reference, payment_status: "paid" } } }));
    return (await handleYallappStripeWebhook(await yallappWebhookDeps(), body, stripeSignatureHeader(body, over.secret ?? WHSEC, Math.floor(Date.now() / 1000)))).status;
  }

  it.each(KINDS.filter((k) => k.webhooks))("$name: given once with its receipt, and only when Stripe says it's paid", async ({ buy, receipt }) => {
    const b = await buy();
    // Its word alone gives nothing: Stripe is asked to send it again.
    expect(await event(b)).toBe(503);
    expect(await b.status()).toBe("pending");
    b.stripe.pay(b.session);
    expect(await event(b, { secret: "whsec_someone_else" })).toBe(400);
    expect(await b.status()).toBe("pending");
    expect(await event(b)).toBe(200);
    expect(await event(b, { type: "checkout.session.async_payment_succeeded" })).toBe(200);
    expect(await b.status()).toBe("paid");
    expect(await b.given()).toBe(1);
    expect(b.receipts()).toEqual(receipt);
  });

  it("an agency's sale: answered, and left to the check", async () => {
    const b = await agency();
    b.stripe.pay(b.session);
    expect(await event(b)).toBe(200);
    expect(await b.status()).toBe("pending");
  });
});

describe("291.12 which ones a run of the check asks about", () => {
  type Report = Awaited<ReturnType<typeof checkPendingPayments>>;
  const at = NOW.getTime();
  const ago = (minutes: number) => new Date(at - minutes * MINUTE);
  const templateOrder = (id: string, provider: string, createdAt: Date, over: Partial<TemplateOrder> = {}) =>
    ({ id, status: "pending", paymentProvider: provider, providerRef: `ref-${id}`, tokenHash: id, createdAt, paidAt: null, startsAt: null, ...over }) as TemplateOrder;
  const agencySale = (id: string, method: string, createdAt: Date, over: Partial<AgencySale> = {}) =>
    ({ id, status: "pending", method, providerRef: `ref-${id}`, tokenHash: id, createdAt, ...over }) as AgencySale;
  const planPayment = (id: string, provider: string, createdAt: Date) =>
    ({ id, clientId: "c", appId: null, plan: "growth", months: 1, amountCents: 100, currency: "USD", status: "pending", tokenHash: id, paymentId: null, createdAt, paidAt: null, paymentProvider: provider, providerRef: `ref-${id}` }) as Extract<PendingPayment, { kind: "plan" }>["record"];

  /** The check with stand-ins that note what they were asked, and say nothing is paid (or fail). */
  function recorder(failing: string[] = []) {
    const asked: string[] = [];
    const note = async (what: string) => {
      asked.push(what);
      if (failing.includes(what)) throw new Error(`${what} can't be read`);
      return { status: "pending", path: "/" } as Settled;
    };
    const settle: Settlers = {
      order: (_s, o) => note(`order ${o.id}`),
      plan: (_s, p) => note(`plan ${p.id}`),
      donation: (_s, d) => note(`donation ${d.id}`),
      template: (_s, o) => note(`template ${o.id}`),
      course: (o) => note(`course ${o.id}`),
      agency: (_s, sale) => note(`agency ${sale.id}`),
    };
    return { asked, settle };
  }
  const run = (store: MemoryStore, settle: Settlers, now = NOW, over: Partial<Parameters<typeof checkPendingPayments>[0]> = {}): Promise<Report> => checkPendingPayments({ store, now, settle, ...over });

  /** The minutes after it started a purchase is asked about, with runs every five minutes that start a few seconds late. */
  async function turnsOf(provider: string, hours: number, started = new Date(at + 133_000)) {
    const store = new MemoryStore();
    await store.createTemplateOrder(templateOrder("t", provider, started));
    const turns: number[] = [];
    for (let m = 0; m <= hours * HOUR; m += 5) {
      const { asked, settle } = recorder();
      // 1 to 23 seconds after the mark, never the same.
      const now = new Date(at + m * MINUTE + 1000 + ((m * 7) % 23) * 1000);
      await run(store, settle, now);
      if (asked.length) turns.push(Math.round((now.getTime() - started.getTime()) / MINUTE));
    }
    return turns;
  }

  it("a purchase: its callback's time first, then every hour, an hour past the last moment it can be paid", async () => {
    const stripe = await turnsOf("stripe", 30);
    expect(stripe.slice(0, 5)).toEqual([13, 18, 23, 73, 133]);
    // Never an hour without one, and none twice in a run's place, whatever the seconds.
    for (let i = 3; i < stripe.length; i++) expect(stripe[i]! - stripe[i - 1]!).toBeLessThanOrEqual(60);
    expect(stripe.at(-1)).toBe(25 * HOUR - 47);
    const iyzico = await turnsOf("iyzico", 8);
    // Its page is open for half an hour, and its "not paid" is final: never before 45 minutes.
    expect(iyzico).toEqual([48, 53, 58, 108, 168, 228]);
    expect((await turnsOf("paypal", 80)).at(-1)).toBe(73 * HOUR - 47);
    expect((await turnsOf("kashier", 60)).at(-1)).toBe(49 * HOUR - 47);
  });

  it("a transfer to the agency, a sale whose page never opened and a gateway nobody knows aren't asked about", async () => {
    const store = new MemoryStore();
    await store.createAgencySale(agencySale("bank", "bank", ago(10), { providerRef: null }));
    await store.createAgencySale(agencySale("typed", "bank", ago(10)));
    await store.createAgencySale(agencySale("closed", "stripe", ago(10), { providerRef: null }));
    await store.createAgencySale(agencySale("old", "stripe", ago(10), { status: "cancelled" }));
    await store.createAgencySale(agencySale("open", "stripe", ago(10)));
    await store.createTemplateOrder(templateOrder("odd", "coins", ago(10)));
    const { asked, settle } = recorder();
    expect(await run(store, settle)).toEqual({ checked: 1, paid: 0, skipped: 0 });
    expect(asked).toEqual(["agency open"]);
  });

  it("purchases and payments in turns, first checks before later ones, as many as the limit", async () => {
    const store = new MemoryStore();
    for (const n of [1, 2, 3]) await store.createPlanPayment(planPayment(`p${n}`, "stripe", ago(40 - n)));
    await store.createTemplateOrder(templateOrder("later", "stripe", ago(10 + 60)));
    await store.createAgencySale(agencySale("new", "stripe", ago(10)));
    await (await getCommunityStore()).engage.addOrder({ tenantId: "yallapp", memberId: "m", courseId: "c", amountCents: 1, currency: "USD", provider: "stripe", providerRef: "cs", tokenHash: "h", status: "pending", createdAt: ago(12), paidAt: null });
    const { asked, settle } = recorder();
    expect(await run(store, settle, NOW, { limit: 5 })).toEqual({ checked: 5, paid: 0, skipped: 0 });
    expect(asked.map((a) => a.split(" ")[0])).toEqual(["course", "plan", "agency", "plan", "template"]);
    // What wasn't reached is next: a payment at the next run, the purchases when their hour comes.
    asked.length = 0;
    await run(store, settle, after(5), { limit: 5 });
    expect(asked).toEqual([expect.stringContaining("course"), "plan p3", "agency new"]);
  });

  it("stops at its budget, and another purchase comes first the next hour", async () => {
    const store = new MemoryStore();
    for (const n of [1, 2, 3]) await store.createTemplateOrder(templateOrder(`t${n}`, "stripe", new Date(ago(10 + 60).getTime() + n)));
    const firsts = new Set<string>();
    for (const hour of [0, 1, 2]) {
      const { asked, settle } = recorder();
      let calls = 0;
      expect((await run(store, settle, after(hour * 60 + 5), { budgetMs: 1000, clock: () => new Date(at + calls++ * 900) })).checked).toBe(2);
      firsts.add(asked[0]!);
    }
    expect(firsts.size).toBe(3);
  });

  it("one that fails, or a list that can't be read, never stops the others", async () => {
    const store = new MemoryStore();
    await store.createPlanPayment(planPayment("p1", "stripe", ago(30)));
    await store.createPlanPayment(planPayment("p2", "stripe", ago(20)));
    await store.createTemplateOrder(templateOrder("t1", "stripe", ago(10)));
    await store.createAgencySale(agencySale("s1", "stripe", ago(10)));
    const { asked, settle } = recorder(["template t1", "plan p1"]);
    expect(await run(store, settle)).toEqual({ checked: 4, paid: 0, skipped: 0 });
    expect(asked.sort()).toEqual(["agency s1", "plan p1", "plan p2", "template t1"]);
    expect(logged).toHaveBeenCalledWith("[payments] pending check", "template t1", "template t1 can't be read");

    // A table not there yet, a store away: the rest is asked about all the same.
    const again = recorder();
    vi.spyOn(MemoryEngageStore.prototype, "listPendingOrders").mockRejectedValue(new Error("no such table"));
    store.listTemplateOrders = async () => {
      throw new Error("the database is away");
    };
    store.markPaymentChecked = async (_kind, id) => {
      if (id === "p1") throw new Error("the database is away");
    };
    expect(await run(store, again.settle, after(5))).toEqual({ checked: 1, paid: 0, skipped: 0 });
    expect(again.asked).toEqual(["agency s1"]);
    expect(await run(store, again.settle, after(60))).toEqual({ checked: 2, paid: 0, skipped: 0 });
    expect(again.asked.slice(1).sort()).toEqual(["agency s1", "plan p2"]);
    expect(logged).toHaveBeenCalledWith("[payments] pending check", "plan p1", "the database is away");
    expect(logged).toHaveBeenCalledWith("[payments] pending check", "courses", "no such table");
    // Not even the payments' own list.
    store.listPendingPayments = async () => {
      throw new Error("the database is away");
    };
    expect(await run(store, again.settle, after(120))).toEqual({ checked: 1, paid: 0, skipped: 0 });
  });

  it("many payments still too young at iyzico don't hold the ones that are due", async () => {
    const store = new MemoryStore();
    for (let n = 0; n < 30; n++) await store.createPlanPayment(planPayment(`young${n}`, "iyzico", new Date(ago(40).getTime() + n)));
    await store.createPlanPayment(planPayment("due", "stripe", ago(15)));
    const { asked, settle } = recorder();
    expect(await run(store, settle)).toEqual({ checked: 1, paid: 0, skipped: 0 });
    expect(asked).toEqual(["plan due"]);
  });

  it("nor do the ones nobody can pay any more: left as they are, and not looked at again", async () => {
    const store = new MemoryStore();
    for (let n = 0; n < 30; n++) await store.createPlanPayment(planPayment(`late${n}`, "iyzico", new Date(ago(5 * HOUR).getTime() + n)));
    await store.createPlanPayment(planPayment("due", "stripe", ago(15)));
    const { asked, settle } = recorder();
    expect(await run(store, settle, NOW, { limit: 5 })).toEqual({ checked: 1, paid: 0, skipped: 30 });
    expect(asked).toEqual(["plan due"]);
    expect(await store.getPlanPaymentByToken("late0")).toMatchObject({ status: "pending" });
    // Over the next eight days: only the other one, once its own day is over.
    const skipped: number[] = [];
    for (let hours = 1; hours <= 24 * 8; hours++) skipped.push((await run(store, settle, after(hours * 60))).skipped);
    expect(skipped.reduce((a, b) => a + b)).toBe(1);
    expect(asked).toEqual(Array.from({ length: 25 }, () => "plan due"));
  });

  it("a new payment is asked about before the ones asked about earlier, however many there are", async () => {
    const store = new MemoryStore();
    for (let n = 0; n < 25; n++) {
      await store.createPlanPayment(planPayment(`old${n}`, "stripe", new Date(ago(300).getTime() + n)));
      await store.markPaymentChecked("plan", `old${n}`, new Date(ago(70).getTime() + n));
    }
    await store.createPlanPayment(planPayment("new", "stripe", ago(10)));
    const { asked, settle } = recorder();
    await run(store, settle, NOW, { limit: 3 });
    expect(asked).toEqual(["plan new", "plan old0", "plan old1"]);
  });
});
