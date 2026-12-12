import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * Yallapp Community's starter content: a Community admin on Yallapp's team
 * opens Admin › Starter content, sees what will be created, imports it, and
 * the official questions, tutorials and free courses show on the site in
 * English, Arabic and Turkish; a second visit has nothing left to import.
 * With SAMPLE_SHOTS=<dir> it also saves the pages as screenshots.
 */
test.describe.configure({ mode: "serial" });
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.237" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const admin = { name: "Lina Starter", email: `lina-starter-${suffix}@community.test`, password: "lina-starter-strong-password-1" };
const shots = process.env.SAMPLE_SHOTS;
let page: Page;

async function shot(name: string) {
  if (!shots) return;
  mkdirSync(shots, { recursive: true });
  await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
}

async function language(lang: "en" | "ar" | "tr") {
  await page.goto("/community");
  await page.locator(".cm-hdr select").first().selectOption(lang);
  await expect(page.locator(".cm")).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
}

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ extraHTTPHeaders, viewport: { width: 1280, height: 900 } });
});

test.afterAll(async () => {
  await page.close();
});

test("a Community admin on Yallapp's team imports the starter content", async () => {
  await page.goto("/community/sign-up");
  await page.getByLabel("Name").fill(admin.name);
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill(admin.password);
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/community");
  await page.goto("/community/settings");
  await page.getByRole("button", { name: "Link account" }).click();
  await page.waitForURL(/\/sign-in$/);
  await page.getByLabel("Email").fill(E2E.communityStarterAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/link-community\?state=/);
  await page.getByRole("button", { name: "Link my account" }).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("linked");

  await page.goto("/community/admin/starter");
  await expect(page.getByRole("heading", { name: "Starter content", level: 2 })).toBeVisible();
  await expect(page.locator("td", { hasText: "How do I create a Yallapp account and start my first app?" })).toBeVisible();
  await page.getByRole("button", { name: /^Import \(\d+\)$/ }).click();
  // The whole starter set is written in one go: on MariaDB in CI it can take longer than the usual 5 seconds.
  await expect(page.getByRole("status")).toContainText("Imported.", { timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Everything is up to date." })).toBeDisabled();
  await shot("admin-starter");
});

for (const [lang, q, t, c] of [
  ["en", "How do I create a Yallapp account and start my first app?", "From sign-up to your first app: a complete walkthrough", "Build your first Studio app"],
  ["ar", "كيف أنشئ حسابًا على Yallapp وأبدأ تطبيقي الأول؟", "من التسجيل إلى تطبيقك الأول: جولة كاملة خطوة بخطوة", "ابنِ تطبيقك الأول في Studio"],
  ["tr", "Yallapp hesabını nasıl açarım ve ilk uygulamama nasıl başlarım?", "Kayıttan ilk uygulamanıza: adım adım tam bir rehber", "İlk Studio uygulamanızı yapın"],
] as const) {
  test(`the official content shows on the site in ${lang}`, async () => {
    await language(lang);
    // Many official items now: each is found by the site's search.
    await page.goto(`/community/search?q=${encodeURIComponent(q)}`);
    await shot(`${lang}-questions`);
    const href = await page.getByRole("link", { name: q }).first().getAttribute("href");
    await page.getByRole("link", { name: q }).first().click();
    await expect(page.getByRole("heading", { name: q, level: 1 }), `${href} → ${page.url()}`).toBeVisible();
    await expect(page.locator(".cm").getByText({ en: "Yallapp Team", ar: "فريق Yallapp", tr: /Yallapp/ }[lang]).first()).toBeVisible();
    await shot(`${lang}-question`);
    await page.goto(`/community/search?q=${encodeURIComponent(t)}`);
    await page.getByRole("link", { name: t }).first().click();
    await expect(page.getByRole("heading", { name: t, level: 1 })).toBeVisible();
    await expect(page.locator("main img").first()).toBeVisible();
    await shot(`${lang}-tutorial`);
    await page.goto("/community/academy");
    await page.getByRole("link", { name: c }).first().click();
    await expect(page.getByRole("heading", { name: c, level: 1 })).toBeVisible();
    await shot(`${lang}-course`);
  });
}
