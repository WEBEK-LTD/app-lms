import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 281 (part 2) Admin › Site editor: a page made from scratch ("+ New
 * page"), published, opened at its address, taken off the site (404) and
 * deleted; and the header's menu edited on the canvas, published, shown on
 * the public pages, then put back as it is in code (later checks share the
 * database and expect the site's own header).
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.siteEditorAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

async function publish(page: Page, note: string, version: number) {
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this page?" });
  await dialog.getByLabel(/What changed/).fill(note);
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: `Published. Visitors see version ${version}` })).toBeVisible({ timeout: 15_000 });
}

test("Site editor: a new page made, published, opened at its address, taken off the site and deleted", async ({ page }) => {
  test.setTimeout(180_000);
  const slug = `e2e-offer-${Date.now().toString(36)}`;
  await signIn(page);
  await page.goto("/admin/site-editor");
  await page.getByLabel("Page").selectOption("+new");
  const dialog = page.getByRole("dialog", { name: "New page" });
  await dialog.getByLabel(/^Title/).fill("Spring offer");
  await expect(dialog.getByLabel("Address")).toHaveValue("spring-offer");
  // The site's own address is refused.
  await dialog.getByLabel("Address").fill("pricing");
  await dialog.locator("label", { hasText: "Simple text" }).click();
  await expect(dialog.getByRole("radio", { name: /Simple text/ })).toBeChecked();
  await dialog.getByRole("button", { name: "Make the page" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("/pricing is one of the site's own addresses. Choose another.");
  await dialog.getByLabel("Address").fill(slug);
  await expect(dialog).toContainText(`/${slug}, /ar/${slug} and /tr/${slug}`);
  await dialog.getByRole("button", { name: "Make the page" }).click();

  await page.waitForURL(/\/admin\/site-editor\?page=page-/);
  const canvas = page.frameLocator('iframe[title^="Spring offer page"]');
  await expect(canvas.locator('[data-se-type="heading"]')).toContainText("Spring offer", { timeout: 30_000 });
  await expect(page.getByLabel("Page").locator("option", { hasText: "Spring offer (not on the site)" })).toHaveCount(1);
  const editor = page.url();
  // Not on the site before it's published.
  expect((await page.request.get(`/${slug}`)).status()).toBe(404);

  // Its description, in Page settings.
  await page.getByRole("button", { name: "Page settings" }).click();
  const settings = page.getByRole("dialog", { name: "Page settings" });
  await settings.getByLabel(/^Description/).fill("Spring prices for a month.");
  await settings.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await publish(page, "First", 1);

  // At its address, in English and Arabic, with its title and description.
  await page.goto(`/${slug}`);
  await expect(page.locator("main").getByRole("heading", { level: 1 })).toHaveText("Spring offer");
  await expect(page).toHaveTitle(/Spring offer/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Spring prices for a month.");
  await expect(page.locator("[data-se-id], [contenteditable]")).toHaveCount(0);
  const ar = await page.request.get(`/ar/${slug}`);
  expect(ar.status()).toBe(200);
  expect(await ar.text()).toContain('dir="rtl"');
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain(`/${slug}</loc>`);

  // Taken off the site, after a confirmation: the address answers 404, the page stays in the editor.
  await page.goto(editor);
  await page.getByRole("button", { name: "Page settings" }).click();
  await page.getByRole("dialog", { name: "Page settings" }).getByRole("button", { name: "Take it off the site" }).click();
  await page.getByRole("dialog", { name: "Take this page off the site?" }).getByRole("button", { name: "Take it off the site" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Taken off the site/ })).toBeVisible();
  await expect.poll(async () => (await page.request.get(`/${slug}`)).status(), { timeout: 20_000 }).toBe(404);

  // Deleted, after a confirmation: back to Home, and gone from the list.
  await page.getByRole("button", { name: "Page settings" }).click();
  await page.getByRole("dialog", { name: "Page settings" }).getByRole("button", { name: "Delete the page" }).click();
  await page.getByRole("dialog", { name: "Delete this page?" }).getByRole("button", { name: "Delete the page" }).click();
  await page.waitForURL(/\/admin\/site-editor\?page=home/);
  await expect(page.getByLabel("Page")).toHaveValue("home");
  await expect(page.getByLabel("Page").locator("option", { hasText: "Spring offer" })).toHaveCount(0);
  expect((await page.request.get(`/${slug}`)).status()).toBe(404);
});

test("Site editor: the header's menu edited once, shown on every page, then put back as it is in code", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.goto("/admin/site-editor");
  await page.getByLabel("Page").selectOption("header");
  await page.waitForURL(/\/admin\/site-editor\?page=header/);
  const canvas = page.frameLocator('iframe[title^="Header page"]');
  const pricing = canvas.locator('[data-se-type="navLink"][data-se-id="pricing"]');
  await expect(pricing).toContainText("Pricing", { timeout: 30_000 });
  await expect(pricing).toBeVisible({ timeout: 30_000 });
  await expect(canvas.locator("[data-se-placeholder]")).toBeVisible();

  await pricing.click();
  await page.getByLabel("Label", { exact: true }).fill("Plans and prices");
  await expect(pricing).toContainText("Plans and prices");
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await publish(page, "Pricing renamed", 1);

  // Every public page's header, in English; the other languages keep their own label.
  for (const path of ["/", "/features"]) {
    await page.goto(path);
    await expect(page.locator("header").getByRole("link", { name: "Plans and prices" }).first()).toBeAttached();
  }
  await page.goto("/tr");
  await expect(page.locator("header").getByRole("link", { name: "Plans and prices" })).toHaveCount(0);

  // Put back as it is in code.
  await page.goto("/admin/site-editor?page=header");
  await page.getByRole("button", { name: "Versions" }).click();
  const versions = page.getByRole("dialog", { name: "Versions" });
  await expect(versions).toContainText("Pricing renamed");
  await versions.getByRole("listitem").filter({ hasText: "As it is in code" }).getByRole("button", { name: "Use as draft" }).click();
  await expect(page.getByRole("dialog", { name: "Versions" })).toHaveCount(0);
  await publish(page, "Back to the header in code", 2);
  await page.goto("/");
  await expect(page.locator("header").getByRole("link", { name: "Pricing", exact: true }).first()).toBeAttached();
  await expect(page.locator("header").getByRole("link", { name: "Plans and prices" })).toHaveCount(0);
});
