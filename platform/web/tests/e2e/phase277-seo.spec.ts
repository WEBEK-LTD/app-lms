import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 277 Admin › SEO, the newer tabs: a page's editor (its title with the
 * preview, the lock, hidden from search and out of the sitemap, the undo),
 * redirects (added, followed, a chain straightened, a live page refused),
 * and the Links, Speed, Rankings and Overview pages as this server has them
 * (no Search Console, a local address PageSpeed can't check). Nothing
 * leaves the machine.
 */

async function signIn(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.seoAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
}

const TITLE = "أسعار Yallapp: منشئ تطبيقات الجوال لكل نشاط";

test("Admin › SEO › Pages: a page's title with its preview, the lock, hidden from search and the undo", async ({ page, request }) => {
  test.setTimeout(180_000);
  await signIn(page);
  await page.goto("/admin/seo/pages");
  const tabs = page.getByRole("navigation", { name: "SEO pages" });
  await expect(tabs.getByRole("link", { name: "Pages" })).toHaveAttribute("aria-current", "page");

  // Find the Arabic pricing page.
  const search = page.getByRole("search", { name: "Find pages" });
  await search.getByRole("searchbox", { name: "Search" }).fill("pricing");
  await search.getByLabel("Language").selectOption("ar");
  await search.getByRole("button", { name: "Show" }).click();
  const list = page.getByRole("list", { name: "Pages" });
  await expect(list.getByRole("link", { name: /\/ar\/pricing/ }).first()).toBeVisible();
  await list.getByRole("link", { name: /\/ar\/pricing\s/ }).first().click();
  await expect(page.getByRole("heading", { level: 2, name: "/ar/pricing" })).toBeVisible();
  // Still under the Pages tab.
  await expect(tabs.getByRole("link", { name: "Pages" })).toHaveAttribute("aria-current", "page");

  // The preview follows the title as it's typed.
  const form = page.getByRole("form", { name: "The page's texts" });
  await form.getByLabel("Title").fill(TITLE);
  await expect(page.getByRole("region", { name: "Preview" })).toContainText(TITLE);
  await page.getByRole("radio", { name: "Phone" }).click();
  await expect(page.getByRole("radio", { name: "Phone" })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#seo-title-meter")).toContainText("characters");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await expect(form.getByLabel("Title")).toHaveValue(TITLE);

  // The live page shows it.
  await expect.poll(async () => (await (await request.get("/ar/pricing")).text()).includes(`<title>${TITLE}</title>`), { timeout: 20_000 }).toBe(true);

  // Lock: the bot never changes the page; the list finds it.
  await page.getByRole("button", { name: "Lock the page" }).click();
  await expect(page.getByRole("status")).toContainText("Locked");
  await expect(page.getByRole("button", { name: "Unlock" })).toBeVisible();

  // Hidden from search: noindex on the page and out of the sitemap; then shown again.
  await page.getByRole("button", { name: "Hide from search" }).click();
  await expect(page.getByRole("status")).toContainText("Hidden from search engines");
  await expect.poll(async () => /<meta name="robots" content="noindex, ?follow"/.test(await (await request.get("/ar/pricing")).text()), { timeout: 20_000 }).toBe(true);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toMatch(/\/ar\/pricing<\/loc>/);
  expect(sitemap).toMatch(/\/tr\/pricing<\/loc>/);
  await page.getByRole("button", { name: "Show in search again" }).click();
  await expect(page.getByRole("status")).toContainText("Search engines may show the page again.");

  // The history has each change with an undo; the title goes back.
  const history = page.getByRole("listitem").filter({ hasText: TITLE }).filter({ has: page.getByRole("button", { name: /^Undo/ }) });
  await history.first().getByRole("button", { name: /^Undo/ }).click();
  await expect(page.getByRole("status")).toContainText("Undone.");
  await expect(page.getByRole("form", { name: "The page's texts" }).getByLabel("Title")).toHaveValue("");

  // The list shows the locked page.
  await page.goto("/admin/seo/pages?state=locked");
  await expect(page.getByRole("list", { name: "Pages" }).getByRole("link", { name: /\/ar\/pricing/ })).toBeVisible();
  await page.getByRole("list", { name: "Pages" }).getByRole("link", { name: /\/ar\/pricing/ }).click();
  await page.getByRole("button", { name: "Unlock" }).click();
  await expect(page.getByRole("status")).toContainText("Unlocked");

  // The home page is hidden only with a confirmation.
  await page.goto("/admin/seo/pages/edit?path=%2F&lang=en");
  await expect(page.getByRole("checkbox", { name: /This is the home page/ })).toHaveAttribute("required", "");
});

test("Admin › SEO › Redirects: added, followed with its hits, a chain straightened and a live page refused", async ({ page, request }) => {
  test.setTimeout(120_000);
  await signIn(page);
  await page.goto("/admin/seo/redirects");
  const addOne = async (from: string, to: string) => {
    await page.getByLabel("From").first().fill(from);
    await page.getByLabel("To").first().fill(to);
    await page.getByRole("button", { name: "Add", exact: true }).click();
  };

  await addOne("/old-pricing-page", "/pricing");
  await expect(page.getByRole("status")).toContainText("Redirect added.");
  const old = await request.get("/old-pricing-page", { maxRedirects: 0 });
  expect(old.status()).toBe(308);
  expect(old.headers().location).toBe("/pricing");
  const ar = await request.get("/ar/old-pricing-page", { maxRedirects: 0 });
  expect(ar.status()).toBe(308);
  expect(ar.headers().location).toBe("/ar/pricing");
  // An address with no redirect is still "not found".
  expect((await request.get("/no-such-page-at-all", { maxRedirects: 0 })).status()).toBe(404);

  // The hits are counted after the answer.
  const list = page.getByRole("list", { name: "Redirects" });
  await expect
    .poll(
      async () => {
        await page.reload();
        return list.getByRole("listitem").filter({ hasText: "/old-pricing-page" }).first().textContent();
      },
      { timeout: 20_000 },
    )
    .toContain("last ");

  // A redirect to a redirect is a chain, straightened with one click.
  await addOne("/older-pricing-page", "/old-pricing-page");
  await expect(page.getByRole("status")).toContainText("Redirect added.");
  await page.getByRole("button", { name: "Go straight to /pricing" }).click();
  await expect(page.getByRole("status")).toContainText("goes straight to the end of the chain");

  // Never from a live page, nor twice from one address (each refusal has its own words, so
  // the check waits for the answer to that click).
  await addOne("/pricing", "/features");
  await expect(page.getByRole("status")).toContainText("live page");
  await addOne("/older-pricing-page", "/features");
  await expect(page.getByRole("status")).toContainText("already");

  // Removed, the address is "not found" again.
  const row = list.getByRole("listitem").filter({ hasText: "/older-pricing-page" }).first();
  await row.getByText("Change").click();
  await row.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.getByRole("status")).toContainText("Redirect removed.");
  expect((await request.get("/older-pricing-page", { maxRedirects: 0 })).status()).toBe(404);
});

/**
 * 282.8 The articles, the solutions and the comparisons are made ahead of time: an
 * address that isn't there among them answered "server error", and so did an old
 * address with a redirect.
 */
test("Admin › SEO › Redirects: an old article, solution or comparison is not found, then follows its redirect as soon as it's saved", async ({ page, request }) => {
  test.setTimeout(120_000);
  const status = async (address: string) => (await request.get(address, { maxRedirects: 0 })).status();
  for (const section of ["/docs", "/solutions", "/compare"]) for (const lang of ["", "/ar", "/tr"]) expect(await status(`${lang}${section}/no-such-page`), `${lang}${section}/no-such-page`).toBe(404);
  // The pages that are there, still.
  for (const address of ["/docs/getting-started", "/ar/solutions/store", "/tr/compare/adalo"]) expect(await status(address), address).toBe(200);
  // A visitor sees the site's own page, not an error.
  await page.goto("/docs/no-such-page");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We can't find this page");

  // The answer is kept; a redirect saved for the address takes its place at once, in each language. (New addresses each
  // time: the kept answers are in the build's folder, so a second run on one build would find the first one's.)
  const run = Date.now().toString(36);
  const article = `/docs/old-article-${run}`;
  await signIn(page);
  await page.goto("/admin/seo/redirects");
  for (const [from, to] of [[article, "/docs/getting-started"], [`/solutions/old-solution-${run}`, "/solutions/store"], [`/compare/old-name-${run}`, "/compare"]] as const) {
    expect(await status(from), from).toBe(404);
    expect(await status(`/ar${from}`), `/ar${from}`).toBe(404);
    await page.getByLabel("From").first().fill(from);
    await page.getByLabel("To").first().fill(to);
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByRole("list", { name: "Redirects" }).getByRole("listitem").filter({ hasText: from }).first()).toBeVisible();
    for (const lang of ["", "/ar"]) {
      // Next.js's own server names the page twice the first time it makes a kept redirect (Netlify's adapter leaves the
      // second out, its augment-next-response): a browser goes there either way, and what is kept names it once.
      expect(await status(`${lang}${from}`), `${lang}${from}`).toBe(308);
      const kept = await request.get(`${lang}${from}`, { maxRedirects: 0 });
      expect(kept.status(), `${lang}${from}, again`).toBe(308);
      expect(kept.headers().location).toBe(`${lang}${to}`);
    }
    await page.goto(`/tr${from}`);
    await expect(page).toHaveURL(new RegExp(`/tr${to}$`));
    await page.goto("/admin/seo/redirects");
  }

  // Counted when the answer is made.
  const row = page.getByRole("list", { name: "Redirects" }).getByRole("listitem").filter({ hasText: article }).first();
  await expect
    .poll(
      async () => {
        await page.reload();
        return row.textContent();
      },
      { timeout: 20_000 },
    )
    .toContain("last ");

  // Removed, the address is "not found" again.
  await row.getByText("Change").click();
  await row.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.getByRole("status")).toContainText("Redirect removed.");
  expect(await status(article)).toBe(404);
});

test("Admin › SEO: Links, Speed, Rankings, Keywords, Settings and the Overview without Search Console or a public address", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/seo/links");
  await expect(page.getByText(/^(No link check yet|Broken links)$/).first()).toBeVisible();

  await page.goto("/admin/seo/speed");
  await expect(page.getByText("Google can only check a public https address")).toBeVisible();
  await expect(page.getByText("PAGESPEED_API_KEY")).toBeVisible();

  await page.goto("/admin/seo/rankings");
  await expect(page.getByText("Rankings need Search Console", { exact: true })).toBeVisible();
  await expect(page.getByText(/SEARCH_CONSOLE_CLIENT_ID and SEARCH_CONSOLE_CLIENT_SECRET on Netlify/)).toBeVisible();

  // The weekly email, for oneself.
  await page.goto("/admin/seo/settings");
  await expect(page.getByLabel("Pages checked for speed, a run")).toBeVisible();
  await page.getByRole("button", { name: "Stop emailing it to me" }).click();
  await expect(page.getByRole("status")).toContainText("You won't get the weekly SEO report by email.");
  await page.getByRole("button", { name: "Email it to me" }).click();
  await expect(page.getByRole("status")).toContainText("You'll get the weekly SEO report by email.");

  await page.goto("/admin/seo");
  await expect(page.getByRole("heading", { name: "This week" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Health score over time" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Issues by kind" })).toBeVisible();
});
