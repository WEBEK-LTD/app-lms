import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 281 Admin › Site editor, part 4: Yallapp Studio's page chosen in the page
 * picker, the title of its "only in Studio" section typed on the page,
 * published, and the public Studio page showing it with its kinds still the
 * site's (and the Arabic page still its built-in Arabic); then the page as
 * it is in code published again, and the site's own Studio page back.
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.siteEditorAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

const EDITED = "Kinds of apps, as the team wrote them";

test("Site editor: edit a section of Yallapp Studio's page, publish, and the page shows it", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.goto("/admin/site-editor");
  // Yallapp Studio from the page picker: no longer "coming next".
  await page.getByLabel("Page", { exact: true }).selectOption("yallapp-studio");
  await expect(page).toHaveURL(/\/admin\/site-editor\?page=yallapp-studio/);
  await expect(page.getByLabel("Page", { exact: true })).toHaveValue("yallapp-studio");
  const canvas = page.frameLocator('iframe[title^="Yallapp Studio page"]');
  const kinds = canvas.locator('[data-se-type="studioKinds"]');
  await expect(kinds).toBeVisible({ timeout: 30_000 });
  await expect(canvas.locator("[data-se-id]").first()).toHaveAttribute("data-se-type", "studioTitle");

  // The section's title, typed on the page itself; the kinds stay the site's.
  await kinds.locator('[data-se-field="title"]').first().click();
  await expect(page.getByRole("tab", { name: "Content" })).toBeVisible();
  await expect(page.getByText(/The kinds of apps only Studio makes/)).toBeVisible();
  const title = kinds.locator('[data-se-field="title"][contenteditable]').first();
  await expect(title).toBeVisible();
  await title.fill(EDITED);
  await title.press("Enter");
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(EDITED);

  // The draft saves by itself, then publish.
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this page?" });
  await dialog.getByLabel(/What changed/).fill("Studio's kinds, retitled");
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Published\. Visitors see version \d+/ })).toBeVisible();

  // The public Studio page, as visitors see it: the new title over the same kinds, no editor on it.
  await page.goto("/yallapp-studio");
  const main = page.locator("main");
  await expect(main.locator("#kinds h2").first()).toHaveText(EDITED);
  await expect(main.locator("[data-studio-only]").first()).toBeVisible();
  await expect(main.locator('[data-studio-plans-band="plans"]')).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-se-id], [contenteditable]")).toHaveCount(0);
  // Arabic has no title of its own yet: its built-in one shows.
  await page.goto("/ar/yallapp-studio");
  await expect(page.locator("main #kinds h2").first()).toBeVisible();
  await expect(page.locator("main #kinds h2").first()).not.toHaveText(EDITED);

  // Back to the page as it is in code, published: the site shows its own Studio page again (and the other checks expect it).
  await page.goto("/admin/site-editor?page=yallapp-studio");
  await page.getByRole("button", { name: "Versions" }).click();
  const versions = page.getByRole("dialog", { name: "Versions" });
  await expect(versions).toContainText("Studio's kinds, retitled");
  await versions.getByRole("listitem").filter({ hasText: "The page as it is in code" }).getByRole("button", { name: "Use as draft" }).click();
  await expect(page.getByRole("dialog", { name: "Versions" })).toHaveCount(0);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const again = page.getByRole("dialog", { name: "Publish this page?" });
  await again.getByLabel(/What changed/).fill("Back to the page in code");
  await again.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Published\. Visitors see version \d+/ })).toBeVisible();
  await page.goto("/yallapp-studio");
  await expect(page.locator("main #kinds h2").first()).toHaveText("What you can make in Studio");
  await expect(page.locator("main .se-sec")).toHaveCount(0);
});
