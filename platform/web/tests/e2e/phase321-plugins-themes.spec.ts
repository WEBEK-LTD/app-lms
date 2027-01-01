import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { zip } from "./zip";

/**
 * Roadmap 321: Dashboard › Plugins & themes. The team publishes a release of
 * each product; a Business client on WordPress finds a card each, the plugin
 * that connects the website among them, downloads what the plan includes
 * and sees a price and Buy on the rest; the licence page only leads here;
 * the page reads well in three languages, on a phone and in the dark.
 */
test.describe.configure({ mode: "serial" });
const suffix = Date.now().toString(36);
const SHOTS = process.env.PLUGINS_SHOTS_DIR;
const who = { name: "Salma Academy", email: `salma-${suffix}@academy.test`, password: "salma-strong-password-1" };
const RELEASES = [
  ["yallapp", "yallapp/yallapp.php", "0.3.21"],
  ["yalla_lms", "yalla-lms/yalla-lms.php", "9.3.21"],
  ["yalla_exams", "yalla-exams/yalla-exams.php", "9.3.21"],
  ["yalla_seasons", "yalla-seasons/yalla-seasons.php", "9.3.21"],
  ["yalla_editor", "yalla-editor/yalla-editor.php", "9.3.21"],
  ["yalla_store", "yalla-store/yalla-store.php", "9.3.21"],
  ["yalla_theme", "yalla/style.css", "9.3.21"],
  ["yalla_home", "yalla-home/style.css", "9.3.21"],
  ["yalla_mens_next", "yalla-menswear-next/VERSION.txt", "9.3.21"],
] as const;
let admin: Page;
let own: Page;

async function newPage(browser: Browser): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": "203.0.113.221" } });
  return context.newPage();
}

test.beforeAll(async ({ browser }) => {
  admin = await newPage(browser);
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.licencesAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname !== "/sign-in");
});

test.afterAll(async () => {
  await admin.context().close();
  await own?.context().close();
});

test("the team publishes a release of each product", async () => {
  for (const [product, file, version] of RELEASES) {
    const body = file.endsWith(".txt") ? `Yalla Menswear Next\nVersion: ${version}\n` : file.endsWith(".css") ? `/*\nTheme Name: Yalla\nVersion: ${version}\n*/\n` : `<?php\n/**\n * Plugin Name: ${product}\n * Version: ${version}\n */\n`;
    await admin.goto("/admin/releases");
    await admin.getByLabel("Plugin", { exact: true }).selectOption(product);
    await admin.getByLabel("Plugin .zip").setInputFiles({ name: `${product}.zip`, mimeType: "application/zip", buffer: Buffer.from(zip({ [file]: body })) });
    await admin.getByLabel("Version", { exact: true }).fill(version);
    await admin.getByLabel("Tested up to").fill("6.8");
    await admin.getByLabel("Changelog").fill("- Faster pages");
    await admin.getByLabel(/Publish now/).check();
    await admin.getByRole("button", { name: "Upload release" }).click();
    await expect(admin.getByText(`Version ${version} uploaded and published.`)).toBeVisible({ timeout: 30_000 });
  }
});

test("a Business client finds every product, downloads what is theirs and is offered the rest", async ({ browser }) => {
  own = await newPage(browser);
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(who.name);
  await own.getByLabel("Email").fill(who.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 3210");
  await own.getByLabel("Password", { exact: true }).fill(who.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await admin.goto(`/admin?q=${encodeURIComponent(who.email)}`);
  await admin.getByRole("link", { name: `Activate ${who.name}` }).click();
  const panel = admin.getByRole("complementary");
  await panel.getByLabel("Plan").selectOption("business");
  await panel.getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");

  await own.goto("/dashboard/license");
  await expect(own.getByText("Download plugin")).toHaveCount(0);
  await own.locator("main").getByRole("link", { name: "Open plugins & themes" }).click();
  await expect(own).toHaveURL(/\/dashboard\/yalla$/);
  await expect(own.getByRole("heading", { name: "Plugins & themes", level: 1 })).toBeVisible();

  const plugins = own.getByRole("region", { name: "WordPress plugins" });
  await expect(plugins.locator("[data-product]")).toHaveCount(6);
  await expect(own.getByRole("region", { name: "Themes" }).locator("[data-product]")).toHaveCount(3);

  // The plugin that connects the website: its version, the licence key for its owner, its zip.
  const connector = own.locator('[data-product="yallapp"]');
  await expect(connector).toContainText("0.3.21");
  await expect(connector.locator("[data-product-code]")).toHaveText(/^YALL-••••-••••-[2-9A-Z]{4}$/);
  await connector.getByRole("button", { name: "Show" }).click();
  await expect(connector.locator("[data-product-code]")).toHaveText(/^YALL-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
  const zipOf = async (href: string) => own.request.get(href);
  expect((await zipOf("/api/dashboard/plugin")).headers()["content-type"]).toBe("application/zip");

  // The plan includes Yalla LMS and the theme, and Yalla Seasons and Yalla Editor come with them.
  for (const product of ["yalla_lms", "yalla_theme", "yalla_seasons", "yalla_editor"]) {
    const card = own.locator(`[data-product="${product}"]`);
    await expect(card).toContainText("Included in your plan");
    const file = await zipOf((await card.getByRole("link", { name: "Download" }).getAttribute("href"))!);
    expect(file.status()).toBe(200);
    expect(file.headers()["content-type"]).toBe("application/zip");
  }
  await own.locator('[data-product="yalla_lms"]').getByRole("button", { name: "Show" }).click();
  await expect(own.locator('[data-product="yalla_lms"] [data-product-code]')).toHaveText(/^YLMS-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/);

  // 326 Yalla Store and a template are on sale at their own price from their release on.
  for (const [product, price] of [["yalla_store", /\$149\D* a year/], ["yalla_home", /\$129\D* a year/]] as const) {
    const card = own.locator(`[data-product="${product}"]`);
    await expect(card).toContainText("Not yours yet");
    await expect(card).toContainText(price);
    await expect(card.getByRole("link", { name: "Buy" })).toBeVisible();
    await expect(card.getByRole("link", { name: "Download" })).toHaveCount(0);
  }

  // 328 A website isn't installed in WordPress: its steps are its own.
  const website = own.locator('[data-product="yalla_mens_next"]');
  await expect(website).toContainText("without WordPress");
  await expect(website.getByRole("link", { name: "Buy" })).toBeVisible();
  await website.getByText("How to install").click();
  await expect(website.getByText("put it on Netlify")).toBeVisible();

  // Yalla Exams isn't in it: a price and Buy, and no download, by its address either.
  const exams = own.locator('[data-product="yalla_exams"]');
  await expect(exams).toContainText("Not yours yet");
  await expect(exams).toContainText(/\$300\D* a year/);
  await expect(exams.getByRole("link", { name: "Download" })).toHaveCount(0);
  expect((await own.request.get("/api/dashboard/yalla/link?product=yalla_exams", { maxRedirects: 0 })).headers().location).toMatch(/download=failed$/);
  await exams.getByText("How to install").click();
  await expect(exams.getByText("Download the file and keep it zipped.")).toBeVisible();
  await exams.getByRole("link", { name: "Buy" }).click();
  await expect(own.locator("#buy")).toBeVisible();
});

test("three languages, a phone and the dark: nothing runs off the screen", async () => {
  await own.goto("/dashboard/yalla");
  const names = { English: "Plugins & themes", Türkçe: "Eklentiler ve temalar", العربية: "الإضافات والثيمات" };
  for (const [language, title] of Object.entries(names)) {
    await own.setViewportSize({ width: 1280, height: 900 });
    await own.locator("[data-dashboard-languages]").getByRole("button", { name: language }).click();
    await expect(own.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    for (const width of [1280, 768, 390]) {
      await own.setViewportSize({ width, height: 900 });
      expect(await own.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${language} ${width}`).toBeLessThanOrEqual(0);
      if (SHOTS) await own.screenshot({ path: `${SHOTS}/${title.slice(0, 3)}-${width}.png`, fullPage: true });
    }
  }
  await own.emulateMedia({ colorScheme: "dark" });
  await own.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  if (SHOTS) await own.screenshot({ path: `${SHOTS}/dark-390.png`, fullPage: true });
});

test("the team takes the releases back, as the other specs expect", async () => {
  for (const [product, , version] of RELEASES) {
    await admin.goto(`/admin/releases?product=${product}`);
    const row = admin.locator("li, tr, article").filter({ hasText: version }).last();
    await row.getByRole("button", { name: "Unpublish" }).click();
    await expect(row.getByRole("button", { name: "Publish" })).toBeVisible();
  }
});
