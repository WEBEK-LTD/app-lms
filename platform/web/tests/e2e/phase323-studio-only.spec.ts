import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { PLAN_INFO, REGULAR_PLANS, STUDIO_PLANS } from "../../src/lib/plans";

/**
 * 323 Admin › Plans › Regular apps closed: a visitor and a new account see
 * Yallapp Studio and its plans only, in each language, and what an old link
 * to the rest opens leads to Studio; opened again, everything is back. The
 * other specs run with it open (REGULAR_EDITOR in playwright.config.ts).
 */
test.describe.configure({ mode: "serial" });
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.183" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const client = { name: "Morning Garden", email: `garden-${suffix}@flowers.test`, password: "garden-strong-password-1" };
let admin: Page;
let own: Page;

async function choose(open: boolean) {
  await admin.goto("/admin/plans");
  const form = admin.locator("form[data-regular-editor]");
  await form.getByRole("radio", { name: open ? "Open" : "Closed", exact: true }).check();
  await form.getByRole("button", { name: /^Save/ }).click();
  await expect(form.getByText(open ? "New customers see the regular editor and its plans again." : "New customers see Yallapp Studio and its plans only.")).toBeVisible();
}

/** The plans whose cards the page has. */
const plansOn = async (page: Page) => page.locator("[data-plan]").evaluateAll((cards) => [...new Set(cards.map((c) => c.getAttribute("data-plan")!))]);

test.beforeAll(async ({ browser }) => {
  admin = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.plansAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

// Open again whatever happened above: the other specs count on it.
test.afterAll(async () => {
  await choose(true);
  await admin.context().close();
  await own?.context().close();
});

test("closed: the public pages show Studio's plans only, and an old address leads to Studio", async ({ page }) => {
  await choose(false);
  await expect(admin.getByText("New customers don't see these plans now.")).toBeVisible();
  for (const lang of ["", "/ar", "/tr"]) {
    for (const path of ["/pricing", "/"]) {
      await page.goto(`${lang}${path}`);
      const plans = await plansOn(page);
      expect(plans.length, `${lang}${path}`).toBeGreaterThan(0);
      expect(plans.filter((p) => !(STUDIO_PLANS as readonly string[]).includes(p)), `${lang}${path}`).toEqual([]);
      await expect(page.locator('a[href*="/compare/regular-vs-studio"]')).toHaveCount(0);
    }
    await page.goto(`${lang}/compare/regular-vs-studio`);
    await expect(page).toHaveURL(new RegExp(`${lang}/yallapp-studio$`));
  }
  await page.goto("/pricing");
  for (const plan of REGULAR_PLANS) await expect(page.getByRole("heading", { name: PLAN_INFO[plan].name, exact: true })).toHaveCount(0);
});

test("closed: a new account starts with Studio's templates, pays Studio's plans, and nothing leads to the regular editor", async ({ browser }) => {
  own = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 01 83");
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await expect(own.locator("#other-types")).toHaveCount(0);

  // The links of the regular editor, typed by hand.
  for (const path of ["/start?new=1&for=editor", "/dashboard/app-type", "/dashboard/app-type?new=1"]) {
    await own.goto(path);
    await expect(own, path).toHaveURL(/\/start(\?new=1)?$|\/start\?/);
    await expect(own.locator("#other-types"), path).toHaveCount(0);
  }

  await own.goto("/dashboard/license");
  const plans = await plansOn(own);
  expect(plans.filter((p) => !(STUDIO_PLANS as readonly string[]).includes(p))).toEqual([]);
  await expect(own.getByRole("button", { name: "Regular apps" })).toHaveCount(0);
  await expect(own.getByRole("link", { name: "Regular apps" })).toHaveCount(0);

  await own.goto("/studio");
  await expect(own.getByRole("button", { name: "Regular apps" })).toHaveCount(0);
});

test("open again: the four plans and the regular apps are back", async ({ page }) => {
  await choose(true);
  await page.goto("/pricing");
  const plans = await plansOn(page);
  expect(plans).toEqual(expect.arrayContaining(["starter", "growth", "pro", "business"]));
  await own.goto("/start");
  await expect(own.locator("#other-types")).toHaveCount(1);
  await page.goto("/compare/regular-vs-studio");
  await expect(page).toHaveURL(/\/compare\/regular-vs-studio$/);
});
