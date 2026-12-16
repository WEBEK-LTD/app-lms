import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 281 Admin › Site editor, part 3: the pricing page chosen in the page
 * picker, the title of Studio's plans typed on the page, published, and the
 * public pricing page showing it with its plans still Admin › Plans' (and
 * the Arabic page still its built-in Arabic); then the page as it is in
 * code published again, and the site's own pricing page back.
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.siteEditorAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

const EDITED = "Studio plans, as the team wrote them";

test("Site editor: edit a section of the pricing page, publish, and the pricing page shows it", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.goto("/admin/site-editor");
  // The pricing page from the page picker: no longer "coming next".
  await page.getByLabel("Page").selectOption("pricing");
  await expect(page).toHaveURL(/\/admin\/site-editor\?page=pricing/);
  await expect(page.getByLabel("Page")).toHaveValue("pricing");
  const canvas = page.frameLocator('iframe[title^="Pricing page"]');
  const plans = canvas.locator('[data-se-type="pricingPlans"]');
  await expect(plans).toBeVisible({ timeout: 30_000 });
  await expect(canvas.locator("[data-se-id]").first()).toHaveAttribute("data-se-type", "pricingHero");

  // The title of Studio's plans, typed on the page itself; the plans stay Admin › Plans'.
  await plans.locator('[data-se-field="studioTitle"]').first().click();
  await expect(page.getByRole("tab", { name: "Content" })).toBeVisible();
  await expect(page.getByText(/Plans and prices come from Admin › Plans/)).toBeVisible();
  const title = plans.locator('[data-se-field="studioTitle"][contenteditable]').first();
  await expect(title).toBeVisible();
  await title.fill(EDITED);
  await title.press("Enter");
  await expect(page.getByLabel("Studio's plans: title", { exact: true })).toHaveValue(EDITED);

  // The draft saves by itself, then publish.
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this page?" });
  await dialog.getByLabel(/What changed/).fill("Studio's plans, retitled");
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Published\. Visitors see version \d+/ })).toBeVisible();

  // The public pricing page, as visitors see it: the new title over the same plans, no editor on it.
  await page.goto("/pricing");
  const main = page.locator("main");
  await expect(main.locator("#studio-title")).toHaveText(EDITED);
  await expect(main.locator('[data-product-plans="studio"]')).toBeVisible();
  await expect(main.locator('[data-product-plans="regular"]')).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-se-id], [contenteditable]")).toHaveCount(0);
  // Arabic has no title of its own yet: its built-in one shows.
  await page.goto("/ar/pricing");
  await expect(page.locator("main #studio-title")).toBeVisible();
  await expect(page.locator("main #studio-title")).not.toHaveText(EDITED);

  // Back to the page as it is in code, published: the site shows its own pricing page again (and the other checks expect it).
  await page.goto("/admin/site-editor?page=pricing");
  await page.getByRole("button", { name: "Versions" }).click();
  const versions = page.getByRole("dialog", { name: "Versions" });
  await expect(versions).toContainText("Studio's plans, retitled");
  await versions.getByRole("listitem").filter({ hasText: "The page as it is in code" }).getByRole("button", { name: "Use as draft" }).click();
  await expect(page.getByRole("dialog", { name: "Versions" })).toHaveCount(0);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const again = page.getByRole("dialog", { name: "Publish this page?" });
  await again.getByLabel(/What changed/).fill("Back to the page in code");
  await again.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Published\. Visitors see version \d+/ })).toBeVisible();
  await page.goto("/pricing");
  await expect(page.locator("main #studio-title")).toHaveText("Studio's own plans");
  await expect(page.locator("main .se-sec")).toHaveCount(0);
});
