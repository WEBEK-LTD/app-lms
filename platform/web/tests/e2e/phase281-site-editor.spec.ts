import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 281 Admin › Site editor: the home page's hero title typed on the page,
 * a heading added from the widgets, moved above the hero in Layers,
 * published, and the public home page showing both, in that order; then the
 * page as it is in code published again, and the site's own home page back.
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.siteEditorAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

test("Site editor: edit a heading on the page, add a widget, reorder, publish, and the home page shows it", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.getByRole("link", { name: "Site editor" }).first().click();
  await expect(page).toHaveURL(/\/admin\/site-editor/);
  await expect(page.getByLabel("Page")).toHaveValue("home");
  const canvas = page.frameLocator('iframe[title^="Home page"]');
  const hero = canvas.locator('[data-se-type="homeHero"]');
  await expect(hero).toBeVisible({ timeout: 30_000 });

  // The hero's title, typed on the page itself.
  await hero.locator('[data-se-field="title"]').first().click();
  await expect(page.getByRole("tab", { name: "Content" })).toBeVisible();
  const title = hero.locator('[data-se-field="title"][contenteditable]').first();
  await expect(title).toBeVisible();
  await title.fill("Apps your customers keep");
  await title.press("Enter");
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue("Apps your customers keep");

  // A heading from the widgets, under the hero, its text typed in the panel.
  await page.getByRole("button", { name: "Back to the widgets" }).click();
  await page.getByRole("button", { name: "Add Heading" }).click();
  await page.getByLabel("Text", { exact: true }).fill("Fresh from the site editor");
  const added = canvas.locator('[data-se-type="heading"]');
  await expect(added).toContainText("Fresh from the site editor");

  // Moved above the hero in Layers, by dragging.
  await page.getByRole("button", { name: "Back to the widgets" }).click();
  await page.getByRole("tab", { name: "Layers" }).click();
  const layers = page.getByRole("list", { name: "Sections" }).getByRole("listitem");
  await expect(layers.nth(1)).toContainText("Fresh from the site editor");
  await layers.nth(1).dragTo(layers.nth(0));
  await expect(layers.nth(0)).toContainText("Fresh from the site editor");
  await expect(canvas.locator("[data-se-id]").first()).toHaveAttribute("data-se-type", "heading");

  // The draft saves by itself, then publish.
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this page?" });
  await dialog.getByLabel(/What changed/).fill("A new heading on top");
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Published. Visitors see version 1" })).toBeVisible();

  // The public home page, as visitors see it: no editor on it.
  await page.goto("/");
  const main = page.locator("main");
  await expect(main.getByText("Fresh from the site editor")).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toContainText("Apps your customers keep");
  const text = await main.innerText();
  expect(text.indexOf("Fresh from the site editor")).toBeLessThan(text.indexOf("Apps your customers keep"));
  await expect(page.locator("[data-se-id], [contenteditable]")).toHaveCount(0);

  // The version is kept.
  await page.goto("/admin/site-editor");
  await page.getByRole("button", { name: "Versions" }).click();
  const versions = page.getByRole("dialog", { name: "Versions" });
  await expect(versions).toContainText("A new heading on top");

  // Back to the page as it is in code, published: the site shows its own home page again (and the other checks expect it).
  await versions.getByRole("listitem").filter({ hasText: "The page as it is in code" }).getByRole("button", { name: "Use as draft" }).click();
  await expect(page.getByRole("dialog", { name: "Versions" })).toHaveCount(0);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const again = page.getByRole("dialog", { name: "Publish this page?" });
  await again.getByLabel(/What changed/).fill("Back to the page in code");
  await again.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Published. Visitors see version 2" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Your business, as your own mobile app." })).toBeVisible();
  await expect(page.locator("main").getByText("Fresh from the site editor")).toHaveCount(0);
});
