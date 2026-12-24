import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { companyOn, LEGAL_COMPANY } from "../../src/lib/company";
import { startFakeKashier, type FakeGateway } from "./fake-gateways";

/**
 * Roadmap 52: Yallapp's prices in Egyptian pounds for Egypt and US dollars
 * elsewhere, charged in pounds through Kashier. The team sets Growth at
 * EGP 1,500 with a rate of 50 pounds to the dollar; the pricing page shows
 * pounds to a visitor from Egypt and $30 to anyone else; a client signing
 * up from the United Kingdom sees $30, is told the charge is EGP 1,500,
 * pays on (a fake) Kashier in pounds, and gets a receipt in pounds.
 */
test.describe.configure({ mode: "serial" });
// Its own address, so its sign-ups never use up the shared sign-up limit of the other specs.
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.252" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const client = { name: "Thames Tutors", email: `thames-${suffix}@tutors.test`, password: "thames-strong-password-1" };
const CHARGE_LINE = /You'll be charged EGP\s1,500 \(about \$30\); your bank may convert it\./;
let kashier: FakeGateway;
let admin: Page;

async function signIn(page: Page, email: string, password: string) {
  await page.context().clearCookies();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname !== "/sign-in");
}

test.beforeAll(async ({ browser }) => {
  kashier = await startFakeKashier(E2E.kashierPort);
  admin = await browser.newPage({ extraHTTPHeaders });
  await signIn(admin, E2E.pricesAdminEmail, E2E.adminPassword);
});

test.afterAll(async () => {
  await admin.close();
  await kashier.close();
});

test("the team adds Yallapp's Kashier account, the rate, and Growth's price in pounds", async () => {
  await admin.goto("/admin/settings/payments");
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  // Kashier until the team chooses another gateway (other specs may have saved it already).
  await expect(billing).toContainText(/Now: Kashier[,( ]/);
  await expect(billing).toContainText("Yallapp's Kashier account isn't set: card payments for plans are off.");
  const k = admin.getByRole("region", { name: "Yallapp's Kashier account" });
  await k.getByLabel("Merchant ID").fill("MID-5252-525");
  await k.getByLabel("Payment API key").fill("kashier-test-api-key");
  await k.getByLabel("Secret key").fill("kashier-test-secret");
  await k.getByRole("button", { name: "Save keys" }).click();
  await expect(k.getByText("Kashier account saved.")).toBeVisible();

  await billing.getByLabel("Gateway for plans").selectOption("fawaterk");
  await billing.getByLabel(/^PayPal, in US dollars/).check();
  await billing.getByLabel("EGP for 1 US dollar").fill("fifty");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Enter how many Egyptian pounds make one US dollar, like 48.5, or leave it empty.")).toBeVisible();
  // 291.14 A refused save keeps every choice; 291.16 the local gateways' list is there only while its way is ticked.
  await expect(billing.getByLabel("Gateway for plans")).toHaveValue("fawaterk");
  await expect(billing.getByLabel(/^PayPal, in US dollars/)).toBeChecked();
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).uncheck();
  await expect(billing.getByLabel("Gateway for plans")).toHaveCount(0);
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).check();
  await expect(billing.getByLabel("Gateway for plans")).toHaveValue("fawaterk");
  await billing.getByLabel("Gateway for plans").selectOption("kashier");
  await billing.getByLabel(/^PayPal, in US dollars/).uncheck();
  await billing.getByLabel("EGP for 1 US dollar").fill("50");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Plans are paid through Yallapp's Kashier account.")).toBeVisible();

  await admin.goto("/admin/plans?plan=growth");
  const growth = admin.getByRole("region", { name: "Growth" });
  await growth.getByLabel("A price").check();
  await growth.getByRole("button", { name: "Save plan" }).click();
  await expect(growth.getByText("Enter the price in US dollars, or choose On request.")).toBeVisible();
  // The choice stays after the answer.
  await expect(growth.getByLabel("A price")).toBeChecked();
  // 291.1 Dollars first; the pounds as before.
  await growth.getByLabel("Price in USD").fill("30");
  await growth.getByLabel("Price in EGP").fill("1500");
  await growth.getByLabel("Billed").selectOption("12");
  await growth.getByRole("button", { name: "Save plan" }).click();
  await expect(growth.getByText("Growth saved.")).toBeVisible();
  await admin.reload();
  await expect(admin.getByRole("region", { name: "Growth" })).toContainText(/EGP\s1,500 \/ year · \$30/);
});

test("291.2 the pricing page shows dollars for everyone, Egypt included, and each visitor chooses their currency", async ({ browser }) => {
  const egypt = await browser.newPage({ extraHTTPHeaders: { ...extraHTTPHeaders, "x-country": "EG" }, locale: "en-US" });
  const response = await egypt.goto("/pricing");
  // 270 Browsers keep nothing; Netlify's cache keeps it 5 minutes, one copy per Egypt-or-not and per signed-in cookie.
  // 285 And per search, filter and pricing period (`CACHE_VARY_QUERY`).
  expect(response!.headers()["cache-control"]).toMatch(/private.*no-store|no-store.*private/);
  expect(response!.headers()["netlify-vary"]).toBe("query=q|kind|price|sort|designer|period|demo|download,header=X-Yallapp-Client-Country|X-Country|CF-IPCountry,cookie=yallapp_session|yallapp_manage,country=eg");
  expect(response!.headers()["netlify-cdn-cache-control"]).toBe("public, durable, s-maxage=300, stale-while-revalidate=86400");
  const cards = egypt.locator("[data-pricing-plans]");
  await expect(cards).toHaveAttribute("data-currency", "USD");
  await expect(cards.locator('[data-plan="growth"]')).toContainText(/\$30\s*\/ year/);
  await expect(cards.locator('[data-plan="pro"]')).toContainText("On request");
  const picker = egypt.locator("[data-currency-picker]").first();
  await expect(picker).toContainText("Charged in US dollars. Stripe can show the amount in your currency at checkout.");
  expect((await egypt.locator('script[type="application/ld+json"]').allTextContents()).join("")).toContain('"priceCurrency":"USD"');
  // 291.10 Pounds chosen: the dollars at the day's rate, "about", like any currency (never the team's own pounds), and remembered.
  await egypt.route("**/api/rates/EGP", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ currency: "EGP", perDollar: 48.5, date: "2026-12-22" }) }));
  await picker.getByRole("combobox").selectOption("EGP");
  await expect(cards.locator('[data-plan="growth"]')).toContainText(/about\s*EGP\s1,455/);
  await expect(cards.locator('[data-plan="growth"]')).not.toContainText(/EGP\s1,500/);
  await expect(picker).toContainText("About, at today's rate. Charged in US dollars");
  await egypt.reload();
  await expect(picker.getByRole("combobox")).toHaveValue("EGP");
  await expect(cards.locator('[data-plan="growth"]')).toContainText(/about\s*EGP\s1,455/);
  await egypt.close();

  // A browser in Germany starts on euros, "about", at the day's rate (when the rates are saved).
  const germany = await browser.newPage({ extraHTTPHeaders: { ...extraHTTPHeaders, "x-country": "DE" }, locale: "de-DE" });
  await germany.goto("/pricing");
  await expect(germany.locator("[data-currency-picker]").first().getByRole("combobox")).toHaveValue("EUR");
  await germany.close();
});

test("a client outside Egypt sees dollars, pays EGP 1,500 on Kashier and gets a receipt in pounds", async ({ browser }) => {
  const own = await browser.newPage({ extraHTTPHeaders: { ...extraHTTPHeaders, "x-country": "GB" } });
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+44 7700 900 252");
  await own.getByLabel("Your website (optional)").fill(`https://thames-${suffix}.example.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  // 121 Active from the start: the first plan is paid on the Plan page.
  await own.goto("/dashboard/license");

  await expect(own.getByRole("heading", { name: "Choose your plan" })).toBeVisible();
  const growth = own.locator('[data-plan-chooser] [data-plan="growth"]');
  await expect(growth.locator("[data-plan-price]")).toContainText("$30 / year");
  await expect(growth.locator("[data-charge-line]")).toHaveText(CHARGE_LINE);
  await expect(own.getByText("You enter your card on Kashier's secure page.")).toBeVisible();
  // 296 The plan's button goes straight to Kashier's page: no address first.
  await growth.getByRole("button", { name: "Choose Growth" }).click();
  await expect(own.getByText("Total 1500.00 EGP")).toBeVisible();
  // Kashier was asked for pounds, not dollars.
  expect(kashier.started!.at(-1)).toMatchObject({ amount: "1500.00", currency: "EGP" });
  await own.getByRole("button", { name: "Pay with test card" }).click();

  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(own.getByRole("status").first()).toContainText("Payment received.");
  const payments = own.getByRole("region", { name: "Payments" });
  await expect(payments).toContainText(/Growth · 1 year · EGP\s1,500/);
  await payments.getByRole("link", { name: "Receipt" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\/receipts\/[\w-]+$/);
  const receipt = own.getByRole("region", { name: "Yallapp plan payment" });
  await expect(receipt).toContainText(/Amount charged\s*EGP\s1,500\.00/);
  await expect(receipt).toContainText("About $30.00. Your bank may have converted the charge at its own rate.");
  await expect(receipt).toContainText("Card, through Kashier");
  // 292 The company, 292.10 on a payment from its day on.
  await expect(receipt).toContainText(companyOn(new Date()) ? `${LEGAL_COMPANY.name}, company number ${LEGAL_COMPANY.number}` : "Yallapp, Cairo, Egypt");
  await own.close();

  await admin.goto("/admin/payments");
  const row = admin.getByRole("row").filter({ hasText: client.name });
  await expect(row).toContainText(/EGP\s1,500/);
  await expect(row).toContainText("Shown as $30");
});

test("the team puts the settings back", async () => {
  await admin.goto("/admin/plans?plan=growth");
  const reset = admin.getByRole("region", { name: "Growth" }).getByRole("button", { name: "Back to the default plan" });
  await reset.click();
  await expect(reset).toHaveCount(0);
  await admin.goto("/admin/settings/payments");
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel("EGP for 1 US dollar").fill("");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Plans are paid through Yallapp's Kashier account.")).toBeVisible();
  await admin.getByRole("region", { name: "Yallapp's Kashier account" }).getByRole("button", { name: "Remove keys" }).click();
  await expect(admin.getByRole("region", { name: "Yallapp's Kashier account" })).toContainText("Now: not set.");
});
