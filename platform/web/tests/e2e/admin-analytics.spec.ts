import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 300 Admin › Analytics: a visitor opens an ad's link on a phone, reads two
 * pages, taps WhatsApp and makes an account; the admin sees that visit page
 * by page, its country, campaign and device, narrows the reports to it and
 * downloads them. Nothing is saved on the visitor's phone to count it, and
 * neither the team's own visits nor a program's are counted.
 */
test.describe.configure({ mode: "serial", timeout: 120_000 });

const suffix = Date.now().toString(36);
const campaign = `visits-${suffix}`;
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.230" };
const PHONE = {
  userAgent: "Mozilla/5.0 (Linux; Android 16; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
  viewport: { width: 412, height: 900 },
  hasTouch: true,
  isMobile: true,
  timezoneId: "Asia/Riyadh",
};

/** The page's message to POST /api/visit, answered. */
const counted = (page: Page) => page.waitForResponse((r) => r.url().endsWith("/api/visit") && r.request().method() === "POST" && r.status() === 204);

test("a visitor's way from an ad to an account is counted, and nothing is kept on their phone", async ({ browser }) => {
  const context = await browser.newContext({ ...PHONE, locale: "ar-SA", extraHTTPHeaders });
  const visitor = await context.newPage();
  const problems: string[] = [];
  visitor.on("console", (m) => m.type() === "error" && /visit|Content Security/i.test(m.text()) && problems.push(m.text()));
  let seen = counted(visitor);
  await visitor.goto(`/ar/pricing?utm_source=facebook&utm_medium=cpc&utm_campaign=${campaign}`);
  await seen;
  expect((await context.cookies()).map((c) => c.name).filter((n) => /visit|analytic/i.test(n))).toEqual([]);
  expect(await visitor.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => /visit|analytic/i.test(k)))).toEqual([]);
  // The WhatsApp link opens another tab: what counts is the tap.
  await visitor.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('a[href*="wa.me"]')!;
    link.addEventListener("click", (e) => e.preventDefault(), { once: true });
    link.click();
  });
  seen = counted(visitor);
  await visitor.goto("/ar/sign-up");
  await seen;
  await visitor.locator('input[name="name"]').fill("Salma Visits");
  await visitor.locator('input[name="email"]').fill(`salma-${suffix}@visits.test`);
  await visitor.locator('input[name="whatsapp"]').fill("+966 50 000 00 41");
  await visitor.locator('input[name="password"]').fill("salma-strong-password-1");
  await visitor.getByRole("checkbox").check();
  await visitor.locator('form button[type="submit"]').first().click();
  await expect(visitor).toHaveURL(/\/start$/);
  expect(problems).toEqual([]);
  await context.close();
});

test("the admin sees it: live, by country, campaign, page and device, and as a CSV", async ({ browser }) => {
  const page = await browser.newPage({ extraHTTPHeaders, userAgent: PHONE.userAgent.replace(" Mobile", "").replace("Linux; Android 16; SM-S938B", "Windows NT 10.0; Win64; x64") });
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.visitsAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));

  await page.getByRole("link", { name: "Analytics", exact: true }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Analytics" })).toBeVisible();
  await expect(page.getByRole("link", { name: /on the site now/ })).toBeVisible();

  await page.goto(`/admin/analytics/live?campaign=${campaign}`);
  const visit = page.getByRole("region", { name: "On the site now" }).locator("li").filter({ hasText: "Saudi Arabia" }).first();
  await expect(visit).toContainText(`Facebook (${campaign})`);
  await expect(visit).toContainText("Account made");
  await visit.locator("summary").click();
  await expect(visit).toContainText("/pricing");
  await expect(visit).toContainText("Clicked: WhatsApp");
  await expect(visit).toContainText("/sign-up");
  await expect(visit).toContainText("Android, Chrome, 390–429 px");

  // The tabs keep what the page is narrowed to.
  await page.getByRole("link", { name: "Sources", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/analytics/sources\\?campaign=${campaign}`));
  await expect(page.getByRole("region", { name: "Channels" })).toContainText("Ads");
  await page.getByRole("link", { name: "Countries and cities" }).click();
  await expect(page.getByRole("table", { name: "Visitors by country" })).toContainText("Saudi Arabia");
  await expect(page.getByRole("table", { name: "Visitors by language" })).toContainText("Arabic");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: /CSV/ }).click()]);
  expect(file.suggestedFilename()).toMatch(/^yallapp-analytics-places-.*\.csv$/);

  // Remove the filter: the page is everyone's again.
  await page.getByRole("link", { name: new RegExp(`Campaign: ${campaign}`) }).click();
  await expect(page).toHaveURL(/\/admin\/analytics\/places$/);
  for (const [tab, heading] of [["Days and hours", "Visitors by hour"], ["Pages", "All pages"], ["Devices", "Systems"], ["Speed", "By device"], ["From visit to payment", "On the website"]] as const) {
    await page.getByRole("link", { name: tab, exact: true }).click();
    await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
  }
  await page.close();
});

test("a page's speed is its own: a page swapped in after it has none", async ({ browser }) => {
  const context = await browser.newContext({ ...PHONE, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.231" } });
  const page = await context.newPage();
  type Said = { t: string; id: string; path?: string; lcp?: number; ttfb?: number; cls?: number; inp?: number };
  const said: Said[] = [];
  page.on("request", (r) => r.url().endsWith("/api/visit") && said.push(...(JSON.parse(r.postData() ?? '{"events":[]}') as { events: Said[] }).events));
  await page.goto("/pricing");
  await page.locator('main a[href="/how-it-works"]').first().click();
  await expect(page).toHaveURL(/\/how-it-works$/);
  await expect.poll(() => said.filter((e) => e.t === "view").map((e) => e.path)).toEqual(["/pricing", "/how-it-works"]);
  await page.waitForTimeout(1200);
  // Leaving the site says how the last page was read.
  await page.goto("about:blank");
  const [first, second] = said.filter((e) => e.t === "view").map((e) => e.id);
  const last = (id: string | undefined) => said.filter((e) => e.t === "end" && e.id === id).at(-1);
  await expect.poll(() => last(second)).toBeTruthy();
  expect(last(first)?.ttfb).toBeGreaterThan(0);
  expect(last(first)?.lcp).toBeGreaterThan(0);
  expect([last(second)?.ttfb, last(second)?.lcp, last(second)?.cls, last(second)?.inp]).toEqual([undefined, undefined, undefined, undefined]);
  await context.close();
});

test("the team's own visits and programs aren't counted, nor another website's messages", async ({ browser, request }) => {
  const send = (headers: Record<string, string>, path: string) => request.post("/api/visit", { headers: { ...extraHTTPHeaders, "x-forwarded-for": "198.51.100.231", ...headers }, data: JSON.stringify({ events: [{ t: "view", id: crypto.randomUUID(), path }] }) });
  const mine = `/docs/nobody-${suffix}`;
  expect((await send({ "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }, mine)).status()).toBe(204);
  expect((await send({ "user-agent": PHONE.userAgent, "sec-fetch-site": "cross-site" }, mine)).status()).toBe(204);
  expect((await request.post("/api/visit", { data: "not a message" })).status()).toBe(204);

  const page = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.232" }, userAgent: PHONE.userAgent });
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.visitsAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
  const seen = counted(page);
  await page.goto(`/pricing?utm_source=team-${suffix}`);
  await seen;
  await page.goto("/admin/analytics/sources");
  await expect(page.getByRole("table", { name: "Visitors by source" })).toBeVisible();
  await expect(page.getByText(`team-${suffix}`)).toHaveCount(0);
  await page.goto("/admin/analytics/pages");
  await expect(page.getByText(mine)).toHaveCount(0);
  await page.close();
});
