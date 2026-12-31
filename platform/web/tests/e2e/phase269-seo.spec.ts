import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { DOCS } from "../../src/content/docs";

/**
 * 269 Admin › SEO: the SEO bot's pages. The bot reads no competitor page
 * here (its page budget is set to 0 first), and Search Console isn't set up
 * on the e2e server, so nothing leaves the machine.
 */

/** A guide whose own title is the one search engines show (lib/search-titles.ts has the others'), and which no other test reads by its title. */
const GUIDE = DOCS.find((d) => d.slug === "several-apps")!;

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.seoAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

test("Admin › SEO: settings, competitors, pause, a run, its changes and an undo", async ({ page, request }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.getByRole("link", { name: /^SEO/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "SEO" })).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "SEO pages" });
  await expect(tabs.getByRole("link")).toHaveText(["Overview", "Pages", "Audit", "Links", "Speed", "Rankings", "Keywords", "Redirects", "Changes", "Competitors", "Settings"]);

  // Settings: Search Console isn't set up on this server; the bot reads no competitor pages in this test.
  await tabs.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByText("Not set up on the server")).toBeVisible();
  await expect(page.getByText("SEARCH_CONSOLE_CLIENT_SECRET")).toBeVisible();
  await page.getByLabel("Competitor pages read a run, at most").fill("0");
  // 277 Nor our own pages for links (the e2e server would be read page by page).
  await page.getByLabel("Our pages read for links, a run").fill("0");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Settings saved.");
  await expect(page.getByLabel("Competitor pages read a run, at most")).toHaveValue("0");

  // Competitors: seeded from the compare pages; one added and removed.
  await tabs.getByRole("link", { name: "Competitors" }).click();
  await expect(page.getByRole("heading", { name: /^Competitors \(\d+\)$/ })).toBeVisible();
  await page.getByLabel("Name").fill("Example Builder");
  await page.getByLabel("Address").fill("https://www.example.com/features");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Competitor page added.");
  await expect(page.getByRole("link", { name: "https://www.example.com/features" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Example Builder" }).click();
  await expect(page.getByRole("status")).toContainText("Removed.");
  await expect(page.getByRole("link", { name: "https://www.example.com/features" })).toHaveCount(0);

  // Paused, a run checks and changes nothing.
  await tabs.getByRole("link", { name: "Overview" }).click();
  await page.getByRole("button", { name: "Pause the bot" }).click();
  await expect(page.getByRole("status")).toContainText("paused");
  await expect(page.getByText("Paused: it checks, and changes nothing")).toBeVisible();
  await page.getByRole("button", { name: "Run now" }).click();
  await expect(page.getByRole("status")).toContainText(/The SEO bot (ran|started)/, { timeout: 60_000 });
  while ((await page.getByRole("status").textContent())?.includes("has more to do")) {
    await page.getByRole("button", { name: "Run now" }).click();
    await expect(page.getByRole("status")).toContainText(/The SEO bot (ran|started)/, { timeout: 60_000 });
  }
  await expect(page.getByRole("list", { name: "Last runs" }).getByRole("listitem").first()).toContainText("Done");
  await tabs.getByRole("link", { name: "Changes" }).click();
  await expect(page.getByText("No changes yet.")).toBeVisible();

  // The audit has the pages in three languages.
  await tabs.getByRole("link", { name: "Audit" }).click();
  await expect(page.getByRole("navigation", { name: "Language" })).toBeVisible();
  await page.getByRole("link", { name: "Page by page" }).click();
  await expect(page.getByRole("region", { name: "Pages" }).getByRole("row", { name: /\/pricing/ }).first()).toBeVisible();

  // Keywords: Search Console isn't set up, and no competitor page was read.
  await tabs.getByRole("link", { name: "Keywords" }).click();
  await expect(page.getByText("Search Console isn't set up on the server yet")).toBeVisible();

  // The site's own texts leave it nothing to fix (322): the team makes a guide's title too long to show whole.
  await page.goto(`/admin/content/${encodeURIComponent(GUIDE.key)}`);
  await page.getByLabel("Title", { exact: true }).fill("Everything there is to know about the documents Google Play and the App Store ask every new app for");
  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByText(/ saved\. It shows on the website now\./)).toBeVisible();
  await page.goto("/admin/seo");

  // Working again, a run fixes titles and descriptions and logs each change.
  await tabs.getByRole("link", { name: "Overview" }).click();
  await page.getByRole("button", { name: "Resume the bot" }).click();
  await expect(page.getByText("Working: fixes by itself")).toBeVisible();
  await page.getByRole("button", { name: "Run now" }).click();
  await expect(page.getByRole("status")).toContainText(/The SEO bot (ran|started)/, { timeout: 60_000 });
  while ((await page.getByRole("status").textContent())?.includes("has more to do")) {
    await page.getByRole("button", { name: "Run now" }).click();
    await expect(page.getByRole("status")).toContainText(/The SEO bot (ran|started)/, { timeout: 60_000 });
  }
  await tabs.getByRole("link", { name: "Changes" }).click();
  const changes = page.getByRole("region", { name: "Changes" });
  const first = changes.getByRole("row").nth(1);
  await expect(first).toBeVisible();
  const path = (await first.getByRole("button", { name: /^Undo the change to / }).textContent())!.match(/the change to (\/\S*)/)![1]!;
  await first.getByRole("button", { name: /^Undo the change to / }).click();
  await expect(page.getByRole("status")).toContainText("Undone.");
  await expect(changes.getByRole("row").filter({ hasText: "Undone" }).first()).toBeVisible();

  // The page that was changed answers with its text.
  expect((await request.get(path)).ok()).toBe(true);
  // The guide's own title again, as the other checks expect it.
  await page.goto(`/admin/content/${encodeURIComponent(GUIDE.key)}`);
  await page.getByRole("button", { name: "Back to the default text" }).click();
  await expect(page.getByText("Back to the default text. The website shows it now.")).toBeVisible();

  // The search palette finds the SEO pages.
  await page.goto("/admin/watching");
  const dialog = page.getByRole("dialog", { name: "Find a client" });
  // Once the page is live.
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass();
  await dialog.getByRole("searchbox").fill("seo changes");
  await dialog.getByRole("navigation", { name: "Admin pages" }).getByRole("link", { name: "SEO › Changes" }).click();
  await expect(page).toHaveURL(/\/admin\/seo\/changes$/);

  // The scheduled call needs the job secret; a run happened just now, so it has nothing to do.
  expect((await request.post("/api/internal/seo")).status()).toBe(401);
  const job = await request.post("/api/internal/seo", { headers: { authorization: `Bearer ${E2E.internalJobSecret}` } });
  expect(job.ok()).toBe(true);
  expect(await job.json()).toEqual({ more: false, idle: true });
});
