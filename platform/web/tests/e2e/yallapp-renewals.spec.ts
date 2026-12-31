import { expect, test, type APIRequestContext, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { periodEnd } from "../../src/lib/billing/periods";
import { LEGAL_COMPANY } from "../../src/lib/company";
import { startYallappPaypal, startYallappStripe, stripeSignature } from "./fake-yallapp-billing";
import { expectReceiptAttached, mailsWithFiles } from "./receipts";

/**
 * 291.12 A client's plan renewing on its own through Yallapp's own Stripe
 * and PayPal accounts (fakes), end to end: the team saves both accounts, the
 * client pays a month by card, Stripe's signed webhook gives the next one
 * once, the card is changed, a declined renewal is paid, 298 the client
 * cancels the subscription, brings it back and cancels it again, then PayPal
 * renews it with a first month at a coupon's price until our team suspends
 * the account. 320 Those pay from the first day (the free trial is turned off
 * for them); then, with it on, one account starts its plan free, cancels,
 * comes back and starts the plan early, and another is charged at its end.
 */
test.describe.configure({ mode: "serial" });
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.151" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const client = { name: "Cedar Yoga", email: `cedar-${suffix}@yoga.test`, password: "cedar-strong-password-1" };
const WHSEC = "whsec_YallappRenewalsSigningSecret01";
const PAYPAL_WEBHOOK = "8PT597110X687430LKGECATA";
let stripe: Awaited<ReturnType<typeof startYallappStripe>>;
let paypal: Awaited<ReturnType<typeof startYallappPaypal>>;
let admin: Page;
let own: Page;
let couponUrl = "";

const CODE = `FIRST${suffix.slice(-5).toUpperCase()}`;

/** 320 Admin › Plans › Free trial. */
async function trialOf(days: number) {
  await admin.goto("/admin/plans?family=trial");
  const form = admin.getByRole("form", { name: "Free trial" });
  await form.getByLabel("Free days").fill(String(days));
  await form.getByRole("button", { name: "Save the free trial" }).click();
  await expect(form.getByText(days ? "Saved. New accounts' first plan starts with it" : "Saved. No plan starts with a free trial now")).toBeVisible();
}

async function signUp(who: { name: string; email: string; password: string }, phone: string) {
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(who.name);
  await own.getByLabel("Email").fill(who.email);
  await own.getByLabel("WhatsApp number").fill(phone);
  await own.getByLabel("Your website (optional)").fill(`https://${who.email.split("@")[0]}.yoga.test`);
  await own.getByLabel("Password", { exact: true }).fill(who.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
}

/** 320 Someone new, in a browser of their own, starts Growth with its free days; the day Stripe charges it first. */
async function startTrial(browser: Browser, name: string, phone: string) {
  await own.close();
  own = await browser.newPage({ extraHTTPHeaders });
  const who = { name, email: `${name.toLowerCase().replace(" ", "-")}-${suffix}@yoga.test`, password: "trial-strong-password-1" };
  await signUp(who, phone);
  await own.goto("/dashboard/license");
  const plans = own.locator("[data-plan-chooser]");
  await plans.getByRole("radio", { name: "Card, in US dollars" }).check();
  const ends = day(new Date(Date.now() + 7 * 86_400_000));
  await expect(chosen().locator("[data-plan-trial]")).toHaveText(`7 days free, then $20 every month. Cancel before ${ends} and pay nothing.`);
  // PayPal has none: paid today, as ever.
  await plans.getByRole("radio", { name: "PayPal, in US dollars" }).check();
  await expect(chosen().locator("[data-plan-trial]")).toHaveCount(0);
  await plans.getByRole("radio", { name: "Card, in US dollars" }).check();
  await chosen().getByRole("button", { name: "Start 7 days free" }).click();
  await expect(own.getByText("7 days free, then 20.00 each month. Nothing is charged today.")).toBeVisible();
  await own.getByRole("button", { name: "Start trial" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(own.getByRole("status").first()).toContainText(`Your free trial has started, and nothing was charged. $20 is charged on ${ends}`);
  expect(stripe.last()).toMatchObject({ status: "trialing", stopping: false });
  await expectTrial(ends);
  return { who, ends };
}

/** The page while the trial runs: the first charge and its day, nothing paid yet, and the other plans without another. */
async function expectTrial(ends: string) {
  await expect(line()).toContainText(`7 days left of your free trial. $20 is charged on ${ends}, through Stripe, and the plan goes on. Cancel before then and pay nothing.`);
  await expect(line()).toContainText("Until the first payment you have the app as an Android APK file only");
  await expect(plan()).toContainText(new RegExp(`First charge\\s*${ends}`));
  await expect(own.locator("[data-plan-trial]")).toHaveCount(0);
  await expect(own.getByRole("link", { name: "Receipt" })).toHaveCount(0);
}

const mailsAbout = async (email: string, subject: RegExp) => (await mailsWithFiles(email)).filter((m) => subject.test(m.subject)).length;

const day = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** 298 The plan at the top of its page: its facts, and its subscription's line. */
const plan = () => own.getByRole("region", { name: "License", exact: true });
const line = () => plan().locator("[data-plan-subscription]");
const chosen = () => own.locator('[data-plan-chooser] [data-plan="growth"]');

/** The plan renews on this day, for its full price, and nothing asks the client to renew it. */
async function expectRenews(on: Date, provider: "Stripe" | "PayPal") {
  await expect(line()).toHaveAttribute("data-plan-subscription", "renews");
  await expect(line()).toContainText(`It renews on its own, through ${provider}, until you cancel it.`);
  await expect(plan()).toContainText(new RegExp(`Renews on\\s*${day(on)}\\s*\\$20 / month`));
  await expect(own.getByRole("link", { name: /Renew/ })).toHaveCount(0);
}

/** Asks to cancel, and answers the question it opens. */
async function cancelling(answer: "Cancel subscription" | "Keep the subscription") {
  await line().getByRole("button", { name: "Cancel subscription" }).click();
  const asked = own.getByRole("dialog", { name: "Cancel the subscription?" });
  await expect(asked).toContainText("The Growth plan keeps working until");
  const text = await asked.innerText();
  await asked.getByRole("button", { name: answer }).click();
  await expect(asked).toBeHidden();
  return text;
}

/** One webhook of Yallapp's Stripe account, signed with its endpoint's secret. */
async function stripeSays(request: APIRequestContext, type: string, object: Record<string, unknown>, secret = WHSEC) {
  const body = JSON.stringify({ id: `evt_${Date.now()}`, object: "event", type, livemode: false, data: { object } });
  return request.post("/api/pay/stripe/yallapp", { data: body, headers: { "content-type": "application/json", "stripe-signature": stripeSignature(body, secret) } });
}

async function payAMonth(way: "Card, in US dollars" | "PayPal, in US dollars", coupon?: string) {
  await own.goto("/dashboard/license");
  // 298 The next charge: a period from the day it's paid, whatever time the plan has left.
  const next = day(periodEnd(null, 1, new Date()));
  const plans = own.locator("[data-plan-chooser]");
  await plans.getByRole("radio", { name: way }).check();
  const growth = plans.locator('[data-plan="growth"]');
  await expect(growth.locator("[data-plan-price]")).toContainText("$20 / month");
  await expect(growth.locator("[data-renews]")).toHaveText(
    coupon
      ? `Next charge: $20 on ${next}, then every month until you cancel it. Each one adds its time, so no days are lost.`
      : `Renews on its own on ${next} for $20, until you cancel it.`,
  );
  // 292 Who the money goes to: the name a bank statement shows.
  await expect(plans.getByText(`The payment goes to ${LEGAL_COMPANY.name}, the company that runs Yallapp.`)).toBeVisible();
  if (coupon) {
    await plans.getByRole("button", { name: "Have a coupon code?" }).click();
    await plans.getByLabel("Coupon code").fill(coupon);
    await plans.getByRole("button", { name: "Apply" }).click();
    await expect(growth.locator("[data-plan-price]")).toContainText("$10 / month");
    // 298 Said before paying: what comes after the coupon's month.
    await expect(growth.locator("[data-renews]")).toHaveText(`This price is for the first period. On ${next}, $20 is charged, then every month until you cancel.`);
  }
  // 296 Straight to the way's own page.
  await growth.locator('button[type="submit"]').click();
}

test.beforeAll(async ({ browser }) => {
  stripe = await startYallappStripe(E2E.stripePort);
  paypal = await startYallappPaypal(E2E.paypalPort, PAYPAL_WEBHOOK);
  admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.renewalsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  own = await browser.newPage({ extraHTTPHeaders });
});

test.afterAll(async () => {
  await own.close();
  await admin.close();
  await stripe.close();
  await paypal.close();
});

test("the team saves Yallapp's Stripe and PayPal accounts, and clients choose from both", async () => {
  await admin.goto("/admin/settings/payments");
  const card = admin.getByRole("region", { name: "Yallapp's Stripe account" });
  await expect(card).toContainText("checkout.session.async_payment_succeeded");
  await card.getByLabel("Secret key").fill("sk_test_YallappRenewals000001");
  await card.getByLabel("Webhook signing secret").fill(WHSEC);
  await card.getByRole("button", { name: "Save keys" }).click();
  await expect(card.getByText("Stripe account saved (test mode).")).toBeVisible();
  const pal = admin.getByRole("region", { name: "Yallapp's PayPal account" });
  await expect(pal).toContainText("BILLING.SUBSCRIPTION.PAYMENT.FAILED");
  await pal.getByLabel("Client ID").fill("AYallappRenewalsClientId-0123456789");
  await pal.getByLabel("Secret", { exact: true }).fill("EYallappRenewalsSecret-0123456789");
  await pal.getByLabel("Webhook ID").fill(PAYPAL_WEBHOOK);
  await pal.getByRole("button", { name: "Save keys" }).click();
  await expect(pal.getByText("PayPal account saved.")).toBeVisible();
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel(/^Card through Stripe/).check();
  await billing.getByLabel(/^PayPal, in US dollars/).check();
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).uncheck();
  // The plan's prices need it, for its pounds.
  await billing.getByLabel("EGP for 1 US dollar").fill("50");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Plans are paid through Yallapp's Stripe and PayPal accounts.")).toBeVisible();

  await admin.goto("/admin/plans?plan=growth");
  const growth = admin.getByRole("region", { name: "Growth" });
  await growth.getByLabel("A price").check();
  await growth.getByLabel("Price in USD").fill("20");
  await growth.getByLabel("Billed").selectOption("1");
  await growth.getByRole("button", { name: "Save plan" }).click();
  await expect(growth.getByText("Growth saved.")).toBeVisible();
  // 320 The first client below pays from its first day.
  await trialOf(0);

  await admin.goto("/admin/coupons");
  await admin.getByRole("link", { name: "New coupon" }).click();
  await admin.getByLabel("Code").fill(CODE);
  await admin.getByLabel("Percent off").fill("50");
  await admin.getByRole("checkbox", { name: "Growth", exact: true }).check();
  await admin.getByRole("button", { name: "Create coupon" }).click();
  await expect(admin.getByText("Coupon created.")).toBeVisible();
  couponUrl = admin.url();
});

test("a client pays a month by card, and the plan renews on its own", async () => {
  await signUp(client, "+961 71 000 151");
  await payAMonth("Card, in US dollars");
  await expect(own.getByText("Total 20.00")).toBeVisible();
  await own.getByRole("button", { name: "Pay with test card" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(own.getByRole("status").first()).toContainText("Payment received.");
  await expectRenews(stripe.last().periodEnd, "Stripe");
  // Its own card has nothing to pay; another period of it is a change.
  await expect(chosen().locator("[data-plan-own]")).toContainText(`Renews on its own on ${day(stripe.last().periodEnd)}: there's nothing to pay now.`);
  await expect(chosen().locator('button[type="submit"]')).toHaveCount(0);
  // With a coupon its next period can be paid at the lower price.
  const plans = own.locator("[data-plan-chooser]");
  await plans.getByRole("button", { name: "Have a coupon code?" }).click();
  await plans.getByLabel("Coupon code").fill(CODE);
  await plans.getByRole("button", { name: "Apply" }).click();
  await expect(chosen().locator("[data-plan-price]")).toContainText("$10 / month");
  await expect(chosen().getByRole("button", { name: "Extend Growth" })).toBeVisible();
  await plans.getByLabel("Coupon code").fill("");
  await expect(chosen().locator("[data-plan-own]")).toBeVisible();
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(1);
});

test("Stripe charges the next month: given once, with its receipt, whoever says it and how often", async ({ request }) => {
  const sub = stripe.last();
  const invoice = stripe.renew(sub.id);
  // Not signed by Stripe: nothing is read, nothing changes.
  expect((await stripeSays(request, "invoice.paid", { id: invoice.id }, "whsec_someone_else")).status()).toBe(400);
  const first = await stripeSays(request, "invoice.paid", { id: invoice.id });
  expect(first.status()).toBe(200);
  expect(await first.json()).toEqual({ received: true, renewal: "renewed" });
  expect(await (await stripeSays(request, "invoice.paid", { id: invoice.id })).json()).toEqual({ received: true, renewal: "already" });

  await own.goto("/dashboard/license");
  await expectRenews(sub.periodEnd, "Stripe");
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(2);
  await expectReceiptAttached(client.email, /has been renewed/);
  expect((await mailsWithFiles(client.email)).filter((m) => /has been renewed/.test(m.subject))).toHaveLength(1);
});

test("changing the card changes the one the renewals are charged to", async ({ request }) => {
  const sub = stripe.last();
  const before = sub.card;
  await line().getByRole("button", { name: "Change the card" }).click();
  await expect(own.getByText("Give another card. Nothing is charged now.")).toBeVisible();
  expect(sub.card).toBe(before);
  await own.getByRole("button", { name: "Save card" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=card$/);
  await expect(own.getByRole("status").first()).toContainText("the next renewals are charged to the new card");
  expect(sub.card).not.toBe(before);
  // Stripe's webhook of the same page changes nothing more.
  const session = [...stripe.sessions.values()].at(-1)!;
  const after = sub.card;
  expect((await stripeSays(request, "checkout.session.completed", { id: session.id, mode: "setup", metadata: { subscription_id: sub.id } })).status()).toBe(200);
  expect(sub.card).toBe(after);
  // Someone else's page for it, or a made-up one, changes nothing.
  await own.goto("/api/pay/stripe/card?session_id=cs_test_unknown123");
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=failed$/);
  expect(sub.card).toBe(after);
});

test("a declined renewal is told once, paid on Stripe's page, and the plan goes on", async ({ request }) => {
  const sub = stripe.last();
  const invoice = stripe.decline(sub.id);
  for (let i = 0; i < 2; i++) expect(await (await stripeSays(request, "invoice.payment_failed", { id: invoice.id })).json()).toEqual({ received: true, failure: "noted" });
  await own.goto("/dashboard/license");
  await expect(line()).toHaveAttribute("data-plan-subscription", "failed");
  const pay = line().getByRole("link", { name: "Pay now" });
  await expect(pay).toHaveAttribute("href", `http://localhost:${E2E.stripePort}/i/${invoice.id}`);
  await expect.poll(async () => (await mailsWithFiles(client.email)).filter((m) => /the renewal didn't go through/.test(m.subject)).length).toBe(1);

  // Paid there with another card, which the next renewals keep.
  const card = stripe.settle(invoice.id);
  expect(sub.card).toBe(card);
  expect(await (await stripeSays(request, "invoice.paid", { id: invoice.id })).json()).toEqual({ received: true, renewal: "renewed" });
  await own.reload();
  await expect(pay).toHaveCount(0);
  await expectRenews(sub.periodEnd, "Stripe");
});

test("298 the client cancels the subscription: asked once, nothing more is charged, and the plan runs to its end", async () => {
  const sub = stripe.last();
  // Keeping it changes nothing.
  expect(await cancelling("Keep the subscription")).toContain(`You can bring the subscription back with one press until ${day(sub.periodEnd)}.`);
  expect(sub.stopping).toBe(false);
  await cancelling("Cancel subscription");
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=stopped$/);
  await expect(own.getByRole("status").first()).toContainText("the subscription is cancelled");
  expect(sub).toMatchObject({ stopping: true, status: "active" });
  await expect(line()).toHaveAttribute("data-plan-subscription", "stopped");
  // It runs to the end of what the app has: the last paid period, and the few days a renewing plan runs past it.
  const said = await line().innerText();
  const until = Date.parse(`${/the app pauses after (\d{1,2} \w{3} \d{4})\./.exec(said)?.[1]} UTC`);
  expect(until, said).toBeGreaterThanOrEqual(Date.parse(`${day(sub.periodEnd)} UTC`));
  expect(until, said).toBeLessThanOrEqual(sub.periodEnd.getTime() + 6 * 86_400_000);
  for (const name of ["Cancel subscription", "Change the card"]) await expect(own.getByRole("button", { name })).toHaveCount(0);
  await expect.poll(async () => (await mailsWithFiles(client.email)).filter((m) => /the subscription is cancelled/.test(m.subject)).length).toBe(1);
});

test("298 the client brings the subscription back: nothing is charged now, and it renews again", async () => {
  const sub = stripe.last();
  const paid = stripe.invoices.size;
  await expect(line()).toContainText(`Bringing it back charges nothing now: it renews on ${day(sub.periodEnd)} for $20.`);
  // The plan's own card has the same way back.
  await expect(chosen().locator("[data-plan-own]").getByRole("button", { name: "Bring the subscription back" })).toBeVisible();
  await line().getByRole("button", { name: "Bring the subscription back" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=resumed$/);
  await expect(own.getByRole("status").first()).toContainText("the subscription is back");
  expect(sub).toMatchObject({ stopping: false, status: "active" });
  expect(stripe.invoices.size).toBe(paid);
  await expectRenews(sub.periodEnd, "Stripe");

  // Cancelled for good, for the month through PayPal below.
  await cancelling("Cancel subscription");
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=stopped$/);
  expect(sub.stopping).toBe(true);
});

test("a month through PayPal, 298 its first at a coupon's price, renews by PayPal in full, and suspending the account stops it", async ({ request }) => {
  await payAMonth("PayPal, in US dollars", CODE);
  await expect(own.getByText("Total 10.00 for the first month, then 20.00 each month")).toBeVisible();
  await own.getByRole("button", { name: "Agree and subscribe" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  const sub = paypal.last();
  expect(sub.status).toBe("ACTIVE");
  await expectRenews(sub.nextBilling!, "PayPal");
  // PayPal's own webhook of that first payment gives nothing twice.
  const body = JSON.stringify({ id: "WH-1", event_type: "PAYMENT.SALE.COMPLETED", resource: { id: sub.payments[0]!.id, billing_agreement_id: sub.id } });
  const headers = { "content-type": "application/json", "paypal-transmission-id": "t-1", "paypal-transmission-time": new Date().toISOString(), "paypal-transmission-sig": "signed-by-paypal", "paypal-cert-url": "https://api.paypal.com/cert", "paypal-auth-algo": "SHA256withRSA" };
  expect((await request.post("/api/pay/paypal/yallapp", { data: body, headers: { ...headers, "paypal-transmission-sig": "someone-else" } })).status()).toBe(400);
  expect(await (await request.post("/api/pay/paypal/yallapp", { data: body, headers })).json()).toEqual({ received: true, synced: true });
  await own.goto("/dashboard/license");
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(4);

  await admin.goto(`/admin/clients?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: client.name, exact: true }).first().click();
  await admin.waitForURL(/\/admin\/clients\/[0-9a-f-]{36}/);
  const clientUrl = admin.url().split("?")[0]!;
  await admin.getByRole("button", { name: /^Suspend/ }).first().click();
  await expect(admin.getByRole("status")).toBeVisible();
  expect(sub.status).toBe("CANCELLED");
  await admin.goto(`${clientUrl}?tab=payments`);
  const listed = admin.getByRole("region", { name: "Renewals" });
  await expect(listed).toContainText("PayPal I-SUB1");
  await expect(listed).not.toContainText("Renewing");
  await admin.goto(`${clientUrl}?tab=overview`);
  await admin.getByRole("button", { name: /^Reinstate/ }).first().click();
  await expect(admin.getByRole("status")).toBeVisible();
  expect(sub.status).toBe("CANCELLED");
  // The renewals are in the invoices, by themselves.
  await admin.goto("/admin/invoices?method=renewal");
  await expect(admin.getByRole("main")).toContainText("Renewed on its own");
});

test("320 an account's first plan starts with 7 days free: shown, cancelled, brought back and started early", async ({ browser }) => {
  await trialOf(7);
  const { who, ends } = await startTrial(browser, "Olive Yoga", "+961 71 000 152");
  const sub = stripe.last();
  await expect.poll(() => mailsAbout(who.email, /free trial has started/)).toBe(1);

  // Cancelled: nothing is ever charged.
  await line().getByRole("button", { name: "Cancel subscription" }).click();
  const asked = own.getByRole("dialog", { name: "Cancel the free trial?" });
  await expect(asked).toContainText("Nothing is charged, today or later. The Growth plan works until the free trial ends on");
  await asked.getByRole("button", { name: "Cancel subscription" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=stopped$/);
  await expect(own.getByRole("status").first()).toContainText("the free trial is cancelled and nothing will be charged");
  expect(sub).toMatchObject({ status: "trialing", stopping: true });
  await expect(line()).toHaveAttribute("data-plan-subscription", "stopped");
  await expect(line()).toContainText(`The free trial is cancelled: nothing is charged. It ends on ${ends}, and then the app stops until a plan is paid.`);
  await expect(line().getByRole("button", { name: "Start the plan now" })).toHaveCount(0);

  await line().getByRole("button", { name: "Bring the subscription back" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=resumed$/);
  await expectTrial(ends);

  // The plan now, not at the end of the trial: asked once, with the amount.
  const start = async (answer: "Pay $20 now" | "Keep the free trial") => {
    await line().getByRole("button", { name: "Start the plan now" }).click();
    const dialog = own.getByRole("dialog", { name: "Start the plan now?" });
    await expect(dialog).toContainText("The free trial ends now, and $20 is charged to your card today.");
    await dialog.getByRole("button", { name: answer }).click();
    await expect(dialog).toBeHidden();
  };
  await start("Keep the free trial");
  expect(sub.status).toBe("trialing");
  await start("Pay $20 now");
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=start_started$/);
  await expect(own.getByRole("status").first()).toContainText("Done: your plan has started");
  expect(sub.status).toBe("active");
  expect(day(sub.periodEnd)).toBe(day(periodEnd(null, 1, new Date())));
  await expectRenews(sub.periodEnd, "Stripe");
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(1);
});

test("320 a trial left alone is charged at its end, once, and renews from there", async ({ browser, request }) => {
  const { ends } = await startTrial(browser, "Palm Yoga", "+961 71 000 153");
  // Our team reads it as a trial, not as a payment.
  await admin.goto("/admin/payments");
  await expect(admin.getByRole("main")).toContainText("free trial, 7 days");

  const sub = stripe.last();
  const invoice = stripe.renew(sub.id);
  expect(day(invoice.periodStart)).toBe(ends);
  expect(await (await stripeSays(request, "invoice.paid", { id: invoice.id })).json()).toEqual({ received: true, renewal: "renewed" });
  expect(await (await stripeSays(request, "invoice.paid", { id: invoice.id })).json()).toEqual({ received: true, renewal: "already" });
  // The whole month counts from the trial's end, not from today nor from the days after it.
  expect(day(sub.periodEnd)).toBe(day(periodEnd(null, 1, invoice.periodStart)));
  await own.goto("/dashboard/license");
  await expectRenews(sub.periodEnd, "Stripe");
  await expect(line()).not.toContainText("free trial");
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(1);
});

test("the team turns Stripe and PayPal off again", async () => {
  await admin.goto(couponUrl);
  await expect(admin.getByRole("region", { name: "Uses" }).getByRole("row", { name: new RegExp(client.name) })).toContainText("$10");
  await admin.getByRole("button", { name: "Turn off" }).click();
  await expect(admin.getByText("Coupon turned off.")).toBeVisible();
  await admin.goto("/admin/settings/payments");
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).check();
  await billing.getByLabel(/^Card through Stripe/).uncheck();
  await billing.getByLabel(/^PayPal, in US dollars/).uncheck();
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText(/^Plans are paid through Yallapp's Kashier account\./)).toBeVisible();
  for (const name of ["Yallapp's Stripe account", "Yallapp's PayPal account"]) {
    const account = admin.getByRole("region", { name });
    await account.getByRole("button", { name: "Remove keys" }).click();
    await expect(account.getByText("Now: not set.")).toBeVisible();
  }
});
