import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { startFakeKashier, type FakeGateway } from "./fake-gateways";

/**
 * Roadmap 238: Yalla LMS & theme sold on their own. The team sets the
 * bundle's price in pounds (Admin › Yalla LMS & theme); someone in Egypt
 * signs up and, without choosing any plan, buys the bundle on Dashboard ›
 * Yalla LMS & theme on (a fake) Kashier. Their code is on the page (shown to
 * them only); the WordPress site activates it (binding the site) and
 * checks Yalla LMS and the theme over the licence API; another site is
 * refused; the owner releases the site; the rest of the dashboard stays
 * closed to an account without a plan. The team sees the code.
 */
test.describe.configure({ mode: "serial" });
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.238", "x-country": "EG" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const buyer = { name: "Delta Academy", email: `delta-${suffix}@academy.test`, password: "delta-strong-password-1" };
const SITE = `https://delta-${suffix}.example.test/`;
let kashier: FakeGateway;
let admin: Page;
let own: Page;
let code = "";
/** Set to a folder to keep the pages' screenshots (the dashboard in English and Arabic, the admin). */
const SCREENS = process.env.YALLA_SCREENS_DIR;
async function shot(page: Page, name: string) {
  if (SCREENS) await page.screenshot({ path: `${SCREENS}/${name}.png`, fullPage: true });
}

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
  await signIn(admin, E2E.yallaSellAdminEmail, E2E.adminPassword);
});

test.afterAll(async () => {
  await admin.close();
  await own?.close();
  await kashier.close();
});

test("the team takes payments on Kashier and prices the bundle in pounds", async () => {
  await admin.goto("/admin/settings/payments");
  const k = admin.getByRole("region", { name: "Yallapp's Kashier account" });
  await k.getByLabel("Merchant ID").fill("MID-2380-238");
  await k.getByLabel("Payment API key").fill("kashier-test-api-key");
  await k.getByLabel("Secret key").fill("kashier-test-secret");
  await k.getByRole("button", { name: "Save keys" }).click();
  await expect(k.getByText("Kashier account saved.")).toBeVisible();

  await admin.goto("/admin/yalla");
  await expect(admin.getByRole("heading", { name: "Yalla LMS & theme", level: 1 })).toBeVisible();
  const prices = admin.getByRole("form", { name: "Yalla LMS & theme prices" });
  await expect(prices.locator('input[name="bundle_usd"]')).toHaveValue("400");
  for (const [item, egp] of [["yalla_lms", "15000"], ["yalla_theme", "15000"], ["bundle", "20000"]] as const) await prices.locator(`input[name="${item}_egp"]`).fill(egp);
  await prices.getByRole("button", { name: "Save prices" }).click();
  await expect(prices.getByText("Prices saved.")).toBeVisible();
});

test("someone without a plan buys the bundle on Kashier and sees their code", async ({ browser }) => {
  own = await browser.newPage({ extraHTTPHeaders });
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(buyer.name);
  await own.getByLabel("Email").fill(buyer.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 2380");
  await own.getByLabel("Password", { exact: true }).fill(buyer.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  // No plan and no app yet: the Yalla page opens all the same.
  await own.goto("/dashboard/yalla");
  // 251 The page is "Downloads and codes" now.
  await expect(own.getByRole("heading", { name: "Downloads and codes", level: 1 })).toBeVisible();
  await expect(own.getByText("You don't need a Yallapp plan for these.")).toBeVisible();
  const bundle = own.locator('[data-yalla-item="bundle"]');
  // 291.2 In dollars, Egypt included; Kashier charges the pounds, said at the checkout.
  await expect(bundle).toContainText("$400");
  await expect(own.getByText("Your code appears here after your first purchase.")).toBeVisible();
  await shot(own, "dashboard-before");

  await bundle.getByRole("link", { name: "Buy" }).click();
  await expect(own).toHaveURL(/\/dashboard\/yalla\?buy=bundle#buy$/);
  const buy = own.locator("#buy");
  await buy.getByLabel("City").fill("Mansoura");
  await buy.getByLabel("Billing address").fill("5 University Street, Mansoura");
  await expect(buy.locator("[data-charge-line]")).toHaveText(/You'll be charged EGP\s20,000 \(about \$400\)/);
  await buy.getByRole("button", { name: "Pay $400" }).click();
  await expect(own.getByText("Total 20000.00 EGP")).toBeVisible();
  expect(kashier.started!.at(-1)).toMatchObject({ amount: "20000.00", currency: "EGP" });
  await own.getByRole("button", { name: "Pay with test card" }).click();
  await expect(own).toHaveURL(/\/dashboard\/yalla\?payment=paid$/);
  await expect(own.getByText("Payment received. Your code is below")).toBeVisible();

  const shown = own.locator("[data-yalla-code]");
  await expect(shown).toHaveText(/^YLMS-••••-••••-[2-9A-Z]{4}$/);
  await own.getByRole("button", { name: "Show" }).click();
  await expect(shown).toHaveText(/^YLMS-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
  code = (await shown.textContent())!.trim();
  await expect(own.locator('[data-yalla-owned="yalla_lms"]')).toContainText("Yours until");
  await expect(own.locator('[data-yalla-owned="yalla_theme"]')).toContainText("Yours until");
  await expect(own.getByRole("link", { name: /Yalla LMS and the Yalla theme · 1 year/ })).toBeVisible();
  await shot(own, "dashboard-paid");
});

test("the site activates the code, checks both products, and another site is refused", async ({ request }) => {
  const body = (product: string, site = SITE) => ({ license_key: code, product, site_url: site, plugin_version: "1.4.0", wp_version: "6.8" });
  const activate = await request.post("/api/v1/licenses/activate", { data: body("yalla_lms") });
  expect(activate.status()).toBe(200);
  expect(await activate.json()).toMatchObject({ status: "active", source: "purchase", products: ["yalla_lms", "yalla_theme"] });
  const theme = await request.post("/api/v1/licenses/check", { data: body("yalla_theme") });
  expect(await theme.json()).toMatchObject({ status: "active", source: "purchase" });
  // One code, one website: another site is refused, for either product.
  const other = await request.post("/api/v1/licenses/activate", { data: body("yalla_theme", "https://elsewhere.example.test/") });
  expect(other.status()).toBe(403);
  expect((await other.json()).code).toBe("license_in_use");
  const otherCheck = await request.post("/api/v1/licenses/check", { data: body("yalla_lms", "https://elsewhere.example.test/") });
  const unknown = await request.post("/api/v1/licenses/check", { data: { ...body("yalla_lms"), license_key: "YLMS-2345-6789-ABCD" } });
  expect([otherCheck.status(), unknown.status()]).toEqual([403, 403]);
  expect(await unknown.json()).toEqual(await otherCheck.json());
  const offer = await request.get(`/api/v1/plugin/yalla-lms/offer?license_key=${encodeURIComponent(code)}`);
  expect((await offer.json()).items.map((i: { product: string; owned: boolean }) => [i.product, i.owned])).toEqual([["yalla_lms", true], ["yalla_theme", true], ["bundle", true]]);
});

test("the owner releases the site, and the team sees the code", async () => {
  await own.goto("/dashboard/yalla");
  const site = own.locator("[data-yalla-site]");
  await expect(site).toContainText(SITE.replace("https://", "").replace(/\/$/, ""));
  await expect(own.getByText("3 of 3 releases left in 30 days")).toBeVisible();
  own.once("dialog", (dialog) => void dialog.accept());
  await own.getByRole("button", { name: "Release site" }).click();
  await expect(own).toHaveURL(/\/dashboard\/yalla\?release=done$/);
  await expect(own.getByText("Site released.")).toBeVisible();
  await expect(site).toContainText("Not used on a site yet.");
  await expect(own.getByText("2 of 3 releases left in 30 days")).toBeVisible();

  await admin.goto("/admin/yalla");
  const row = admin.locator("[data-yalla-code-row]").filter({ hasText: buyer.email });
  await expect(row).toContainText(`YLMS-••••-••••-${code.slice(-4)}`);
  await expect(row).toContainText("Yalla LMS until");
  await shot(admin, "admin");
});

test("the team puts the payment settings back: Kashier removed", async () => {
  // Other specs start from no Kashier account (yallapp-prices.spec.ts checks it).
  await admin.goto("/admin/settings/payments");
  await admin.getByRole("region", { name: "Yallapp's Kashier account" }).getByRole("button", { name: "Remove keys" }).click();
  await expect(admin.getByRole("region", { name: "Yallapp's Kashier account" })).toContainText("Now: not set.");
});
