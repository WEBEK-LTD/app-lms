import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 281 Admin › Site editor, part 5: the solution pages' template chosen in
 * the page picker, shown with one solution and then another, the heading
 * every solution's page shares typed on the page, published, and two
 * solutions' public pages showing it, each with its own solution (Arabic
 * still its built-in Arabic); then the template as it is in code
 * published again, and the solutions' own pages back.
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.siteEditorAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

const EDITED = "More kinds of app, made the same careful way";
const ITEM = "Show the template with this solution";

async function publish(page: Page, note: string) {
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Publish this template?" });
  await expect(dialog).toContainText("Every one of the solution pages gets it");
  await dialog.getByLabel(/What changed/).fill(note);
  await dialog.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Published\. Visitors see version \d+/ })).toBeVisible();
}

test("Site editor: edit the solution pages' template, publish, and two solutions' pages show it", async ({ page }) => {
  test.setTimeout(240_000);
  await signIn(page);
  await page.goto("/admin/site-editor");
  // The template from the page picker, shown with the solution the link names.
  await page.getByLabel("Page").selectOption("solution");
  await expect(page).toHaveURL(/\/admin\/site-editor\?page=solution/);
  await page.goto("/admin/site-editor?page=solution&item=academy");
  await expect(page.getByLabel(ITEM)).toHaveValue("academy");
  let canvas = page.frameLocator('iframe[title^="Solution page ("]');
  await expect(canvas.locator("[data-se-id]").first()).toHaveAttribute("data-se-type", "solutionTitle", { timeout: 30_000 });
  const others = () => canvas.locator('[data-se-type="solutionOthers"]');
  await expect(others()).toBeVisible();

  // The heading every solution's page shares, typed on the page; the solutions it lists stay the site's.
  await others().locator('[data-se-field="title"]').first().click();
  await expect(page.getByText(/The other kinds come from the site's solutions list/)).toBeVisible();
  const title = others().locator('[data-se-field="title"][contenteditable]').first();
  await expect(title).toBeVisible();
  await title.fill(EDITED);
  await title.press("Enter");
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(EDITED);

  // Another solution in the canvas: the same template, with its own solution.
  await page.getByLabel(ITEM).selectOption("school");
  canvas = page.frameLocator('iframe[title^="Solution page ("]');
  await expect(page.locator('iframe[title^="Solution page ("]')).toHaveAttribute("src", /item=school/);
  await expect(others().locator('[data-se-field="title"]').first()).toHaveText(EDITED, { timeout: 30_000 });

  // The draft saves by itself, then publish: every solution's page gets it.
  await expect(page.getByRole("status").filter({ hasText: /Draft saved/ })).toBeVisible({ timeout: 15_000 });
  await publish(page, "The other kinds' heading, retitled");

  // Two solutions' public pages, as visitors see them: the new heading, each its own solution, no editor on them.
  const titles: string[] = [];
  for (const id of ["academy", "school"]) {
    await page.goto(`/solutions/${id}`);
    const main = page.locator("main");
    await expect(main.getByRole("heading", { name: EDITED })).toBeVisible();
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    titles.push(await main.getByRole("heading", { level: 1 }).innerText());
    await expect(page.locator("[data-se-id], [contenteditable]")).toHaveCount(0);
  }
  expect(titles[0]).not.toBe(titles[1]);
  // Arabic has no heading of its own yet: its built-in one shows.
  await page.goto("/ar/solutions/school");
  await expect(page.locator("main")).not.toContainText(EDITED);

  // Back to the template as it is in code, published: the site shows the solutions' own pages again (and the other checks expect them).
  await page.goto("/admin/site-editor?page=solution");
  await page.getByRole("button", { name: "Versions" }).click();
  const versions = page.getByRole("dialog", { name: "Versions" });
  await expect(versions).toContainText("The other kinds' heading, retitled");
  await versions.getByRole("listitem").filter({ hasText: "The page as it is in code" }).getByRole("button", { name: "Use as draft" }).click();
  await expect(page.getByRole("dialog", { name: "Versions" })).toHaveCount(0);
  await publish(page, "Back to the template in code");
  for (const id of ["academy", "school"]) {
    await page.goto(`/solutions/${id}`);
    await expect(page.locator("main").getByRole("heading", { name: "Other app types" })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(EDITED);
    await expect(page.locator("main .se-sec")).toHaveCount(0);
  }
});
