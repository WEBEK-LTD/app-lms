import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * Roadmap 251: licences without an app. The team sees 238's defaults in
 * Admin › Yalla LMS & theme (a year each, one site, the rule table from the
 * plans' features and discounts) and saves Growth's rules (20% off) and
 * the sites per code. Someone signs up and goes from the start page to
 * Plugins & themes with no app; a Business holder sees both products
 * included; a Growth holder sees the list price struck through and "20% off
 * with your plan". A signed-out visitor gets no code or link. With
 * LICENCE_SHOTS_DIR set, each page is kept as a JPEG at 2x, in English and
 * Arabic.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const SHOTS = process.env.LICENCE_SHOTS_DIR;
const accounts = {
  free: { name: "Nour Academy", email: `nour-${suffix}@academy.test`, password: "nour-strong-password-1" },
  business: { name: "Basma Academy", email: `basma-${suffix}@academy.test`, password: "basma-strong-password-1" },
  growth: { name: "Ghada Academy", email: `ghada-${suffix}@academy.test`, password: "ghada-strong-password-1" },
};
let admin: Page;

async function shot(page: Page, name: string, locator?: string) {
  if (!SHOTS) return;
  const options = { path: `${SHOTS}/${name}.jpg`, type: "jpeg" as const, quality: 80 };
  if (locator) await page.locator(locator).first().screenshot(options);
  else await page.screenshot({ ...options, fullPage: true });
}

async function newPage(browser: Browser): Promise<Page> {
  // Its own address: sign-ups are limited per IP (rate-limit.ts signUpIp, 10 an hour), and the specs
  // that sign up without one share the default address's allowance in the full run.
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": "203.0.113.250" } });
  return context.newPage();
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname !== "/sign-in");
}

async function signUp(page: Page, who: { name: string; email: string; password: string }) {
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(who.name);
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 2510");
  await page.getByLabel("Password", { exact: true }).fill(who.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
}

/** The page in English, then in Arabic (the dashboard's language buttons), then back. */
async function bothLanguages(page: Page, name: string) {
  await shot(page, `${name}-en`);
  await page.locator("[data-dashboard-languages]").getByRole("button", { name: "العربية" }).click();
  await expect(page.getByRole("heading", { name: "الإضافات والثيمات", level: 1 })).toBeVisible();
  await shot(page, `${name}-ar`);
  await page.locator("[data-dashboard-languages]").getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: "Plugins & themes", level: 1 })).toBeVisible();
}

test.beforeAll(async ({ browser }) => {
  admin = await newPage(browser);
  await signIn(admin, E2E.licencesAdminEmail, E2E.adminPassword);
});

test.afterAll(async () => {
  await admin.context().close();
});

test("the team sees 238's defaults, then saves Growth's rules and the sites per code", async () => {
  await admin.goto("/admin/yalla");
  await expect(admin.getByRole("heading", { name: "Yalla LMS & theme", level: 1 })).toBeVisible();
  const prices = admin.getByRole("form", { name: "Yalla LMS & theme prices" });
  for (const item of ["yalla_lms", "yalla_theme", "yalla_exams", "bundle"]) await expect(prices.locator(`select[name="${item}_billing"]`)).toHaveValue("year");
  await expect(prices.locator('input[name="yalla_exams_usd"]')).toHaveValue("300");
  // Business includes both products and the bundle; Growth has no discount yet.
  const rules = admin.getByRole("form", { name: "Yalla rules per plan" });
  await expect(rules.locator('select[name="business__yalla_lms"]')).toHaveValue("included");
  await expect(rules.locator('select[name="business__bundle"]')).toHaveValue("included");
  await expect(rules.locator('select[name="growth__yalla_lms"]')).toHaveValue("none");
  for (const item of ["yalla_lms", "yalla_theme", "bundle"]) {
    await rules.locator(`select[name="growth__${item}"]`).selectOption("discount");
    await rules.locator(`input[name="growth__${item}__pct"]`).fill("20");
  }
  await rules.locator('select[name="growth__yalla_exams"]').selectOption("discount");
  await rules.locator('input[name="growth__yalla_exams__pct"]').fill("55");
  await rules.getByRole("button", { name: "Save the rules" }).click();
  await expect(rules.getByText("Enter a whole percent from 1 to 40.")).toBeVisible();
  await rules.locator('input[name="growth__yalla_exams__pct"]').fill("15");
  await rules.getByRole("button", { name: "Save the rules" }).click();
  await expect(rules.getByText(/Rules saved for \d+ plans/)).toBeVisible();

  const catalog = admin.getByRole("form", { name: "Yalla bundle and sites" });
  await catalog.locator('input[name="yalla_lms_sites"]').fill("2");
  await catalog.getByRole("button", { name: "Save bundle and sites" }).click();
  await expect(catalog.getByText("Saved. New activations and purchases follow it now.")).toBeVisible();
  await admin.reload();
  await expect(admin.locator('select[name="growth__yalla_lms"]')).toHaveValue("discount");
  await expect(admin.locator('input[name="growth__yalla_lms__pct"]')).toHaveValue("20");
  await shot(admin, "admin-prices-billing", "section:has(#h-prices)");
  await shot(admin, "admin-bundle-sites", "section:has(#h-catalog)");
  await shot(admin, "admin-rule-table", "#rules");

  // Admin › Plans shows the plan's rules and sends the team here.
  await admin.goto("/admin/plans?plan=growth");
  await expect(admin.locator('[data-plan-yalla-rules="growth"]')).toContainText("Yalla LMS 20% off");

  // Releases: a filter per product, Yalla Exams among them.
  await admin.goto("/admin/releases?product=yalla_exams");
  await expect(admin.locator('[data-release-filter="yalla_exams"]')).toHaveAttribute("aria-current", "page");
  await shot(admin, "admin-releases");
});

test("someone signs up with no app and finds Plugins & themes from the start page", async ({ browser }) => {
  const page = await newPage(browser);
  await signUp(page, accounts.free);
  await page.locator("[data-start-yalla]").click();
  await expect(page).toHaveURL(/\/dashboard\/yalla$/);
  await expect(page.getByRole("heading", { name: "Plugins & themes", level: 1 })).toBeVisible();
  await expect(page.locator('[data-yalla-item="yalla_lms"]')).toContainText(/\$300\D* a year/);
  await expect(page.locator('[data-yalla-item="bundle"]')).toContainText(/\$400\D* a year/);
  await expect(page.locator('[data-yalla-item="bundle"]').getByRole("link", { name: "Buy" })).toBeVisible();
  // Yalla Exams has no release: not on sale.
  await expect(page.locator('[data-yalla-item="yalla_exams"]')).toHaveCount(0);
  // 321 Nothing to download, and no code, before the first purchase.
  await expect(page.locator("[data-yalla-download], [data-yalla-codes]")).toHaveCount(0);
  await bothLanguages(page, "downloads-no-app");
  // Buying needs no app either.
  await page.goto("/dashboard/yalla?buy=yalla_lms");
  await expect(page.locator("#buy")).toBeVisible();
  await page.context().close();
});

test("a Business holder sees both included, a Growth holder the plan's 20% off", async ({ browser }) => {
  const pages: Record<"business" | "growth", Page> = { business: await newPage(browser), growth: await newPage(browser) };
  for (const key of ["business", "growth"] as const) {
    await signUp(pages[key], accounts[key]);
    await admin.goto(`/admin?q=${encodeURIComponent(accounts[key].email)}`);
    await admin.getByRole("link", { name: `Activate ${accounts[key].name}` }).click();
    const panel = admin.getByRole("complementary");
    await panel.getByLabel("Plan").selectOption(key);
    await panel.getByRole("button", { name: "Activate & send license" }).click();
    await expect(admin.getByRole("status")).toContainText("Activated");
  }

  const business = pages.business;
  await business.goto("/dashboard/yalla");
  await expect(business.locator('[data-yalla-owned="yalla_lms"]')).toContainText("Included in your plan");
  // 321 No release yet, no button.
  await expect(business.locator('[data-yalla-owned="yalla_lms"]')).toContainText("No version to download yet.");
  await business.getByRole("button", { name: /Your codes/ }).click();
  await expect(business.getByRole("heading", { name: "Your Business plan's code" })).toBeVisible();
  await expect(business.locator("[data-yalla-app-code]")).toHaveText(/^YLMS-••••-••••-[2-9A-Z]{4}$/);
  await bothLanguages(business, "downloads-plan-included");

  const growth = pages.growth;
  await growth.goto("/dashboard/yalla");
  const lms = growth.locator('[data-yalla-item="yalla_lms"]');
  await expect(lms.locator("s")).toContainText("$300");
  await expect(lms).toContainText(/\$240\D* a year/);
  await expect(lms).toContainText("20% off with your plan");
  await expect(growth.locator('[data-yalla-item="bundle"]')).toContainText(/\$320\D* a year/);
  await bothLanguages(growth, "downloads-plan-discount");
  for (const page of Object.values(pages)) await page.context().close();
});

test("the licence API answers 238's shapes, with the period, and a visitor gets no code or link", async ({ request, browser }) => {
  const offer = await request.get("/api/v1/plugin/yalla-exams/offer", { headers: { "x-forwarded-for": "203.0.113.251" } });
  expect(offer.status()).toBe(200);
  const body = (await offer.json()) as { items: { product: string; price: { billing: string } }[] };
  expect(body.items.map((i) => [i.product, i.price.billing])).toEqual([
    ["yalla_lms", "year"],
    ["yalla_theme", "year"],
    ["bundle", "year"],
  ]);
  const claim = await request.post("/api/v1/licenses/claim", { data: { grant: "not-a-grant", product: "yalla_lms", site_url: "https://academy.test" }, headers: { "x-forwarded-for": "203.0.113.252" } });
  expect(claim.status()).toBe(403);
  const visitor = await newPage(browser);
  await visitor.goto("/dashboard/yalla");
  await expect(visitor).toHaveURL(/\/sign-in$/);
  const link = await visitor.request.get("/api/dashboard/yalla/link?product=yalla_lms", { maxRedirects: 0 });
  expect(link.status()).toBe(303);
  expect(link.headers().location).toMatch(/\/sign-in$/);
  // The connect page asks a visitor to sign in first, and refuses a page to go back to on another host.
  await visitor.goto(`/connect/yalla-lms?site=${encodeURIComponent("https://academy.test")}&return=${encodeURIComponent("https://evil.test/x")}&state=abcdefgh12`);
  await expect(visitor.getByText("This connection link isn't valid. Start again from the plugin.")).toBeVisible();
  await visitor.context().close();
});

test("the team issues a code by hand, finds it, and the owner sees it masked", async ({ browser }) => {
  await admin.goto("/admin/yalla?q=nobody-here");
  await expect(admin.getByText("No code matches.")).toBeVisible();
  await admin.goto("/admin/yalla");
  const issue = admin.locator("section:has(#h-issue)");
  await issue.getByLabel("Client ID or email").fill(accounts.free.email);
  await issue.getByLabel("Give").selectOption("yalla_lms");
  await issue.getByRole("button", { name: "Issue the code" }).click();
  await expect(admin.getByText("A code was issued.")).toBeVisible();
  const row = admin.locator("[data-yalla-code-row]").filter({ hasText: accounts.free.email });
  await expect(row).toContainText("Yalla LMS until");
  await expect(row).toContainText("No site yet");
  await shot(admin, "admin-licences", "section:has(#h-codes)");
  const owner = await newPage(browser);
  await signIn(owner, accounts.free.email, accounts.free.password);
  // With Yalla LMS and no app, the dashboard's home is Plugins & themes.
  await owner.goto("/dashboard");
  await expect(owner).toHaveURL(/\/dashboard\/yalla$/);
  await expect(owner.locator("[data-yalla-code]")).toHaveText(/^YLMS-••••-••••-[2-9A-Z]{4}$/);
  await expect(owner.locator("[data-yalla-site]")).toContainText("0 of 2 sites used");
  // The pictures show the code masked, as anyone but its owner sees it.
  await bothLanguages(owner, "downloads-no-app-with-code");
  await owner.getByRole("button", { name: /Your codes/ }).click();
  await owner.locator("[data-yalla-codes]").getByRole("button", { name: "Show" }).click();
  await expect(owner.locator("[data-yalla-code]")).toHaveText(/^YLMS-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
  await owner.context().close();
  // The rules go back to 238's for the other specs: Growth without a discount.
  const rules = admin.getByRole("form", { name: "Yalla rules per plan" });
  for (const item of ["yalla_lms", "yalla_theme", "yalla_exams", "bundle"]) await rules.locator(`select[name="growth__${item}"]`).selectOption("none");
  await rules.getByRole("button", { name: "Save the rules" }).click();
  await expect(rules.getByText(/Rules saved for \d+ plans/)).toBeVisible();
  const catalog = admin.getByRole("form", { name: "Yalla bundle and sites" });
  await catalog.locator('input[name="yalla_lms_sites"]').fill("1");
  await catalog.getByRole("button", { name: "Save bundle and sites" }).click();
  await expect(catalog.getByText("Saved. New activations and purchases follow it now.")).toBeVisible();
});
