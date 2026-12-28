import { expect, test, type Page } from "@playwright/test";

/**
 * 78.1 The sign-up's source: the first page's campaign values reach the
 * sign-up form's hidden fields while the visitor moves between our pages,
 * a look at the demo apps says "demo", and nothing is kept in the browser
 * (a reload forgets them). 299.18 The plan pressed on the pricing page goes
 * with the sign-up, is said on the start page, and is chosen on the Plan page.
 */

/** Its own address, so this spec's sign-up doesn't count against the other specs' per-IP limits. */
test.use({ extraHTTPHeaders: { "x-forwarded-for": "203.0.113.218" } });

const field = (page: Page, name: string) => page.locator(`form input[type="hidden"][name="src_${name}"]`);

async function toSignUp(page: Page) {
  await page.locator('a[href="/sign-up"]:visible').first().click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("the campaign of the first page goes with the sign-up, and only in the page's memory", async ({ page }) => {
  await page.goto("/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=autumn");
  await toSignUp(page);
  await expect(field(page, "utm_source")).toHaveValue("newsletter");
  await expect(field(page, "utm_medium")).toHaveValue("email");
  await expect(field(page, "utm_campaign")).toHaveValue("autumn");
  await expect(field(page, "from")).toHaveValue("");

  // No cookie and nothing stored for it.
  expect((await page.context().cookies()).map((c) => c.name)).not.toContain(expect.stringMatching(/utm|campaign|source/i));
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).not.toMatch(/newsletter/);
  await page.reload();
  await expect(field(page, "utm_source")).toHaveValue("");
});

test("a sign-up link with its own campaign, and a look at the demo apps", async ({ page }) => {
  await page.goto("/sign-up?utm_source=partner&from=webinar");
  await expect(field(page, "utm_source")).toHaveValue("partner");
  await expect(field(page, "from")).toHaveValue("webinar");

  await page.goto("/demo");
  await toSignUp(page);
  await expect(field(page, "from")).toHaveValue("demo");
  await expect(field(page, "utm_source")).toHaveValue("");
});

test("299.18 the plan pressed on the pricing page is chosen already after signing up", async ({ page }) => {
  await page.goto("/ar/pricing?period=6");
  const start = page.locator('[data-pricing-plans] [data-plan="growth"] a[data-account-link]');
  await expect(start).toHaveAttribute("href", /^\/ar\/sign-up\?plan=growth(&period=\w+)?$/);
  // In English from here, with a period of the plan's own.
  await page.goto("/sign-up?plan=growth&period=12");
  await expect(field(page, "plan")).toHaveValue("growth");
  await expect(field(page, "period")).toHaveValue("12");
  const stamp = Date.now();
  await page.getByLabel("Full name").fill("Chosen Plan");
  await page.getByLabel("Email").fill(`chosen-${stamp}@example.test`);
  await page.getByLabel("WhatsApp number").fill(`+90544${String(stamp).slice(-7)}`);
  await page.getByLabel("Password", { exact: true }).fill("a-long-password-1");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  const said = page.locator("[data-start-plan]");
  await expect(said).toHaveAttribute("data-start-plan", "growth");
  await expect(said).toContainText("You chose Growth, 1 year.");
  // The app editor's own types are open: the plan is one of theirs.
  await expect(page.locator("#other-types")).toHaveAttribute("open", "");
  await page.goto((await page.locator('[data-classic] a[href^="/dashboard/app-type"]').getAttribute("href"))!);
  await page.getByText("Store", { exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL((url) => url.pathname !== "/dashboard/app-type");
  await page.goto("/dashboard/license");
  await expect(page.locator('li[data-plan="growth"]')).toHaveClass(/border-ember/);
  await expect(page.locator('li[data-plan="growth"]')).toHaveCount(1);
  // A link that asks for another plan comes first.
  await page.goto("/dashboard/license?plan=pro");
  await expect(page.locator('li[data-plan="pro"]')).toHaveClass(/border-ember/);
});
