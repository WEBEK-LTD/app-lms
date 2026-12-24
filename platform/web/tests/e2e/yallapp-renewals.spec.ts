import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { LEGAL_COMPANY } from "../../src/lib/company";
import { startYallappPaypal, startYallappStripe, stripeSignature } from "./fake-yallapp-billing";
import { expectReceiptAttached, mailsWithFiles } from "./receipts";

/**
 * 291.12 A client's plan renewing on its own through Yallapp's own Stripe
 * and PayPal accounts (fakes), end to end: the team saves both accounts, the
 * client pays a month by card, Stripe's signed webhook gives the next one
 * once, the card is changed, a declined renewal is paid, the renewal stops,
 * then PayPal renews it until our team suspends the account.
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

const day = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const renewals = () => own.getByRole("region", { name: "Renewing on their own" });

/** One webhook of Yallapp's Stripe account, signed with its endpoint's secret. */
async function stripeSays(request: APIRequestContext, type: string, object: Record<string, unknown>, secret = WHSEC) {
  const body = JSON.stringify({ id: `evt_${Date.now()}`, object: "event", type, livemode: false, data: { object } });
  return request.post("/api/pay/stripe/yallapp", { data: body, headers: { "content-type": "application/json", "stripe-signature": stripeSignature(body, secret) } });
}

async function payAMonth(way: "Card, in US dollars" | "PayPal, in US dollars") {
  await own.goto("/dashboard/license");
  const form = own.locator("#renew");
  await form.getByRole("radio", { name: way }).check();
  await expect(form.getByText("$20 / month")).toBeVisible();
  await expect(form.getByText("Renews on its own each period until you stop it.")).toBeVisible();
  // 292 Who the money goes to: the name a bank statement shows.
  await expect(form.getByText(`The payment goes to ${LEGAL_COMPANY.name}, the company that runs Yallapp.`)).toBeVisible();
  await form.getByLabel("City").fill("Beirut");
  await form.getByLabel("Billing address").fill("Hamra Street 24");
  await form.getByRole("button", { name: /Pay/ }).last().click();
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
});

test("a client pays a month by card, and the plan renews on its own", async () => {
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+961 71 000 151");
  await own.getByLabel("Your website (optional)").fill(`https://cedar-${suffix}.yoga.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  await payAMonth("Card, in US dollars");
  await expect(own.getByText("Total 20.00")).toBeVisible();
  await own.getByRole("button", { name: "Pay with test card" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(own.getByRole("status").first()).toContainText("Payment received.");
  await expect(renewals()).toContainText("The Growth plan");
  await expect(renewals()).toContainText(`Renews on ${day(stripe.last().periodEnd)} ($20), through Stripe`);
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
  await expect(renewals()).toContainText(`Renews on ${day(sub.periodEnd)} ($20), through Stripe`);
  await expect(own.getByRole("region", { name: "Payments" }).getByRole("link", { name: "Receipt" })).toHaveCount(2);
  await expectReceiptAttached(client.email, /has been renewed/);
  expect((await mailsWithFiles(client.email)).filter((m) => /has been renewed/.test(m.subject))).toHaveLength(1);
});

test("changing the card changes the one the renewals are charged to", async ({ request }) => {
  const sub = stripe.last();
  const before = sub.card;
  await renewals().getByRole("button", { name: "Change the card" }).click();
  await expect(own.getByText("Give another card. Nothing is charged now.")).toBeVisible();
  expect(sub.card).toBe(before);
  await own.getByRole("button", { name: "Save card" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=card#renewals$/);
  await expect(own.getByRole("status").first()).toContainText("the next renewals are charged to the new card");
  expect(sub.card).not.toBe(before);
  // Stripe's webhook of the same page changes nothing more.
  const session = [...stripe.sessions.values()].at(-1)!;
  const after = sub.card;
  expect((await stripeSays(request, "checkout.session.completed", { id: session.id, mode: "setup", metadata: { subscription_id: sub.id } })).status()).toBe(200);
  expect(sub.card).toBe(after);
  // Someone else's page for it, or a made-up one, changes nothing.
  await own.goto("/api/pay/stripe/card?session_id=cs_test_unknown123");
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=failed#renewals$/);
  expect(sub.card).toBe(after);
});

test("a declined renewal is told once, paid on Stripe's page, and the plan goes on", async ({ request }) => {
  const sub = stripe.last();
  const invoice = stripe.decline(sub.id);
  for (let i = 0; i < 2; i++) expect(await (await stripeSays(request, "invoice.payment_failed", { id: invoice.id })).json()).toEqual({ received: true, failure: "noted" });
  await own.goto("/dashboard/license");
  const pay = renewals().getByRole("link", { name: "Pay now" });
  await expect(pay).toHaveAttribute("href", `http://localhost:${E2E.stripePort}/i/${invoice.id}`);
  await expect.poll(async () => (await mailsWithFiles(client.email)).filter((m) => /the renewal didn't go through/.test(m.subject)).length).toBe(1);

  // Paid there with another card, which the next renewals keep.
  const card = stripe.settle(invoice.id);
  expect(sub.card).toBe(card);
  expect(await (await stripeSays(request, "invoice.paid", { id: invoice.id })).json()).toEqual({ received: true, renewal: "renewed" });
  await own.reload();
  await expect(pay).toHaveCount(0);
  await expect(renewals()).toContainText(`Renews on ${day(sub.periodEnd)} ($20), through Stripe`);
});

test("the client stops the renewal: Stripe charges nothing more, and the plan runs to its end", async () => {
  const sub = stripe.last();
  await renewals().getByRole("button", { name: "Stop renewing" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?renewal=stopped#renewals$/);
  await expect(own.getByRole("status").first()).toContainText("it won't renew again");
  expect(sub).toMatchObject({ stopping: true, status: "active" });
  // It runs to the end of what the app has: the last paid period, and the few days a renewing plan runs past it.
  const line = await renewals().innerText();
  const until = Date.parse(`${/Won't renew\. It runs until (\d{1,2} \w{3} \d{4})\./.exec(line)?.[1]} UTC`);
  expect(until, line).toBeGreaterThanOrEqual(Date.parse(`${day(sub.periodEnd)} UTC`));
  expect(until, line).toBeLessThanOrEqual(sub.periodEnd.getTime() + 6 * 86_400_000);
  // Only the section's own help stays.
  for (const name of ["Stop renewing", "Change the card"]) await expect(renewals().getByRole("button", { name })).toHaveCount(0);
});

test("a month through PayPal renews by PayPal, and suspending the account stops it", async ({ request }) => {
  await payAMonth("PayPal, in US dollars");
  await expect(own.getByText("Total 20.00 each month")).toBeVisible();
  await own.getByRole("button", { name: "Agree and subscribe" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(renewals()).toContainText("through PayPal");
  const sub = paypal.last();
  expect(sub.status).toBe("ACTIVE");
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

test("the team turns Stripe and PayPal off again", async () => {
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
