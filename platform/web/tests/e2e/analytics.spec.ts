import { createHmac, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { addDays, dayOf } from "../../src/lib/analytics/days";
import { zoneOfPhone } from "../../src/lib/analytics/zone";

/**
 * 44 Analytics for app owners: an app sends its usage events to the
 * platform, the owner reads the numbers on Dashboard › Analytics and exports
 * them, and the team sees the same summary on the client's admin page.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Tulip House", email: `tulip-${suffix}@analytics.test`, whatsapp: "+90 544 000 01 44", password: "tulip-house-strong-password-1" };
/** Its own address, so this spec's sign-up and sign-in don't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.144" };
let own: Page;
let appId = "";
const a = randomUUID();
const b = randomUUID();

/** The app counts its days in the account's zone: Istanbul for a Turkish WhatsApp number (UTC+3, no summer time). */
const ZONE = zoneOfPhone(client.whatsapp)!;
const ISTANBUL = 3 * 3_600_000;
/**
 * The spec's today: Istanbul's date when the events are sent, fixed then, so
 * every event and every day the tests expect comes from that one date. Near
 * midnight the server's today may be the next day by the time the numbers
 * are read: what the tests expect holds on either.
 */
let today = "";
let sentAt = 0;
/** Midday in Istanbul `offset` days before today: well inside that day, and in the past. */
const day = (offset: number) => {
  const at = new Date(Date.parse(`${addDays(today, offset)}T12:00:00Z`) - ISTANBUL);
  expect(dayOf(at, ZONE)).toBe(addDays(today, offset));
  return at.toISOString();
};
/** Today's events: a minute before they are sent, but never before today's midnight, so always today and never ahead of the server. */
const justNow = () => {
  const at = new Date(Math.max(Date.parse(`${today}T00:00:00Z`) - ISTANBUL, sentAt - 60_000));
  expect(dayOf(at, ZONE)).toBe(today);
  return at.toISOString();
};

/** The app's analytics key, as the platform puts it in the build config. */
const keyOf = (id: string) => createHmac("sha256", E2E.signingSecret).update(`analytics:v1:${id}`).digest("base64url").slice(0, 32);

async function send(request: APIRequestContext, body: unknown, key = keyOf(appId)) {
  return request.post(`/api/v1/apps/${appId}/events`, {
    headers: { "x-yallapp-analytics-key": key, "x-country": "TR", "x-forwarded-for": "203.0.113.44" },
    data: body,
  });
}

test.beforeAll(async ({ browser }) => {
  own = await browser.newPage({ extraHTTPHeaders });
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill(client.whatsapp);
  await own.getByLabel("Your website (optional)").fill(`https://tulip-${suffix}.shop.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.analyticsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
  await admin.close();
});

test.afterAll(async () => {
  await own.close();
});

test("Analytics explains when its numbers appear", async () => {
  await own.goto("/dashboard/app-type");
  await own.getByText("Store", { exact: true }).click();
  await own.getByRole("button", { name: "Continue" }).click();
  await own.getByText("I don't have a website").click();
  await own.getByRole("button", { name: "Save & continue" }).click();
  await expect(own.getByRole("heading", { name: "Branding" })).toBeVisible();
  await own.goto("/dashboard/setup?step=website");
  const api = (await own.locator("code").filter({ hasText: "/api/app/" }).textContent())!.trim();
  appId = /\/api\/app\/([0-9a-f-]{36})$/.exec(api)![1]!;

  await own.getByRole("link", { name: "Analytics" }).click();
  await expect(own.getByRole("heading", { name: "Analytics", level: 1 })).toBeVisible();
  await expect(own.getByText("Installs are counted when the app is first opened.")).toBeVisible();
  await expect(own.getByText("No usage in this range yet")).toBeVisible();
  await expect(own.getByText("The app preview in the dashboard isn't counted.")).toBeVisible();
  await expect(own.getByRole("link", { name: "Last 30 days" })).toHaveAttribute("aria-current", "page");
  // 72 How long the plan keeps them, and a range that starts earlier is cut there.
  await expect(own.getByText(/plan keeps daily totals for .+ and single events \(each app open, screen or search\) for 90 days/)).toBeVisible();
  await own.goto("/dashboard/analytics?range=custom&from=2020-01-01&to=2020-02-01");
  await expect(own.getByText(/The range you chose started earlier: it starts on/)).toBeVisible();
  await expect(own.getByRole("textbox", { name: "From" })).toHaveAttribute("min", /^\d{4}-\d{2}-\d{2}$/);
});

test("the app's events arrive, and bad ones are refused", async ({ request }) => {
  sentAt = Date.now();
  today = dayOf(new Date(sentAt), ZONE);
  const batch = (install: string, platform: string, events: Record<string, unknown>[]) => ({
    install_id: install,
    platform,
    app_version: platform === "ios" ? "1.1.0" : "1.2.0",
    os_version: platform === "ios" ? "iOS 18.1" : "Android 14",
    locale: platform === "ios" ? "en-GB" : "tr",
    events,
  });
  const first = await send(
    request,
    batch(a, "android", [
      { type: "app_open", at: day(-2), first_open: true },
      { type: "app_open", at: day(-1) },
      { type: "app_open", at: justNow() },
      { type: "screen_view", at: justNow(), screen: "home" },
      { type: "item_view", at: justNow(), item_kind: "product", item_id: "7", title: "Tulip Bouquet" },
      { type: "add_to_cart", at: justNow(), item_kind: "product", item_id: "7", title: "Tulip Bouquet" },
      { type: "purchase_click", at: justNow(), item_kind: "product", item_id: "7", amount: 350, currency: "TRY" },
      { type: "search", at: justNow(), query: "Tulips" },
      { type: "search", at: justNow(), query: "ada@example.com" },
      { type: "push_open", at: justNow(), push_type: "announcement" },
      { type: "app_open", at: day(-9) },
    ]),
  );
  expect(first.status()).toBe(202);
  expect(await first.json()).toEqual({ accepted: 10, dropped: 1 });
  const second = await send(
    request,
    batch(b, "ios", [
      { type: "app_open", at: justNow(), first_open: true },
      { type: "item_view", at: justNow(), item_kind: "product", item_id: "7", title: "Tulip Bouquet" },
      { type: "search", at: justNow(), query: "tulips " },
    ]),
  );
  expect(second.status()).toBe(202);

  expect((await send(request, batch(a, "android", [{ type: "app_open", at: justNow() }]), keyOf(randomUUID()))).status()).toBe(403);
  const invalid = await send(request, batch(a, "android", [{ type: "app_open", at: justNow(), email: "a@b.c" }]));
  expect(invalid.status()).toBe(400);
  expect((await invalid.json()).code).toBe("invalid_request");
  expect((await request.post(`/api/v1/apps/${randomUUID()}/events`, { data: {} })).status()).toBe(404);
});

test("92.15 Builds shows the versions these phones use at once, before Analytics is opened again or a night has passed", async () => {
  await own.goto("/dashboard/builds");
  await own.locator("summary", { hasText: "Versions in use (last 7 days)" }).click();
  const versions = own.getByRole("table", { name: "Versions in use (last 7 days)" });
  await expect(versions.locator("tr[data-version]")).toHaveCount(2);
  await expect(versions.locator('tr[data-version="1.2.0"]')).toContainText("50%");
  await expect(versions.locator('tr[data-version="1.1.0"]')).toContainText("50%");
});

test("Dashboard › Analytics shows the numbers, compared and split", async () => {
  await own.goto("/dashboard/analytics?range=7");
  await expect(own.getByRole("link", { name: "Last 7 days" })).toHaveAttribute("aria-current", "page");
  const tile = (key: string) => own.locator(`[data-kpi="${key}"] [data-value]`);
  await expect(tile("installs")).toHaveText("2");
  await expect(tile("sessions")).toHaveText("4");
  await expect(tile("weekly")).toHaveText("2");
  await expect(own.locator('[data-kpi="installs"]')).toContainText("New vs previous 7 days");
  // A's first open two days ago came back the next day.
  await expect(own.locator('[data-retention="1"] [data-value]')).toHaveText("100%");
  await expect(own.locator('[data-retention="1"]')).toContainText("1 of 1 came back on day 1");

  await expect(own.getByRole("list", { name: "Platforms" })).toContainText("Android");
  await expect(own.getByRole("list", { name: "Platforms" })).toContainText("iOS");
  await expect(own.getByRole("list", { name: "Countries" })).toContainText(/Türkiye|Turkey/);
  await expect(own.getByRole("list", { name: "Languages" })).toContainText("Turkish");
  await expect(own.getByRole("list", { name: "Languages" })).toContainText("English");
  await expect(own.getByRole("list", { name: "Top screens" })).toContainText("Home");

  const products = own.getByRole("region", { name: "Top products" });
  await expect(products.getByRole("row", { name: /Tulip Bouquet/ })).toContainText("2");
  // 86.1 Sales over the same days: no paid orders yet, so none of the 2 item views converted; a shop has no enrolments.
  const sales = own.getByRole("region", { name: "Sales", exact: true });
  await expect(sales.locator('[data-sales="orders"] [data-value]')).toHaveText("0");
  await expect(sales.locator('[data-sales="revenue"] [data-value]')).toHaveText("0");
  await expect(sales.locator('[data-sales="conversion"] [data-value]')).toHaveText("0.0%");
  await expect(sales.locator('[data-sales="conversion"]')).toContainText("Paid orders over 2 item views");
  await expect(sales.locator('[data-sales="enrolments"]')).toHaveCount(0);
  const funnel = own.getByRole("list", { name: "Conversions" });
  await expect(funnel).toContainText("Viewed");
  await expect(funnel).toContainText("Added to cart");
  await expect(funnel).toContainText("50.0% of views");
  await expect(own.getByText(/Value taken to checkout: ₺350(?![.\d])/)).toBeVisible();
  // A search made twice shows; the one that looked like an email address was never kept.
  const searches = own.getByRole("region", { name: "Top searches" });
  await expect(searches.getByRole("row", { name: /tulips/ })).toContainText("2");
  await expect(searches).not.toContainText("example.com");
  await expect(own.getByRole("region", { name: "Notifications" })).toContainText("Announcements");

  // The chart reads out each day on keyboard focus; its numbers are also in a table.
  const chart = own.getByRole("img", { name: /Daily active users/ });
  // 295.16 Its line is drawn in the period's colour: the page read it out of a client file and got none.
  await expect(chart.locator("path").last()).toHaveCSS("stroke", "rgb(194, 65, 12)");
  await chart.focus();
  await expect(own.locator("[data-chart-tooltip]")).toContainText("Last 7 days");
  await own.getByText("Show as a table").click();
  await expect(own.getByRole("table", { name: "Daily active users, installs and sessions" })).toBeVisible();

  // A custom range.
  const custom = own.getByRole("form", { name: "Custom range" });
  const yesterday = addDays(today, -1);
  await custom.getByLabel("From").fill(yesterday);
  await custom.getByLabel("To").fill(yesterday);
  await custom.getByRole("button", { name: "Apply" }).click();
  await expect(own).toHaveURL(/range=custom/);
  await expect(tile("installs")).toHaveText("0");
  await expect(tile("sessions")).toHaveText("1");
});

test("Export CSV downloads the same totals", async () => {
  await own.goto("/dashboard/analytics?range=7");
  const [download] = await Promise.all([own.waitForEvent("download"), own.getByRole("link", { name: "Export CSV" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^analytics-\d{4}-\d{2}-\d{2}-to-\d{4}-\d{2}-\d{2}\.csv$/);
  const csv = (await readFile((await download.path())!, "utf8")).replace(/^﻿/, "");
  const lines = csv.trim().split("\r\n");
  expect(lines[0]).toBe("section,name,detail,value,previous_period");
  expect(lines).toContain("Summary,Installs (first opens),,2,0");
  expect(lines).toContain("Top items,Tulip Bouquet,Product 7,2,");
  expect(lines).toContain("Searches,tulips,,2,");
  // Totals only: never an install.
  expect(csv).not.toContain(a);
  expect(csv).not.toContain(b);
});

test("the team sees the summary on the client's admin page, and the daily job counts", async ({ browser, request }) => {
  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.analyticsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: client.name, exact: true }).click();
  // The app's panel links to its own page's Analytics (the menu's Analytics is the whole platform's).
  await admin.getByRole("main").getByRole("link", { name: /^Analytics/ }).click();
  const card = admin.getByRole("region", { name: "Analytics, last 30 days" });
  await expect(card.locator('[data-kpi="installs"] [data-value]')).toHaveText("2");
  await expect(card).toContainText("Tulip Bouquet");
  await admin.close();

  const daily = await request.post("/api/internal/daily", { headers: { authorization: `Bearer ${E2E.internalJobSecret}` } });
  expect(daily.status()).toBe(200);
  expect((await daily.json()).analytics).toMatchObject({ finished: true, apps: expect.any(Number) });
});

test("47 days are counted in the owner's time zone, which they change on the page", async ({ request }) => {
  await own.goto("/dashboard/analytics?range=7");
  // The account's WhatsApp number is Turkish: Istanbul's days until the owner picks a zone.
  await expect(own.getByText("Days in Europe/Istanbul (GMT+3), from your account's country · Change")).toBeVisible();
  await own.getByText("Days in Europe/Istanbul").click();
  const form = own.getByRole("form", { name: "Time zone" });
  await form.getByLabel("Time zone").selectOption("Pacific/Kiritimati");
  await form.getByRole("button", { name: "Save time zone" }).click();
  await expect(form.getByRole("status")).toHaveText("Time zone saved: days are counted in Pacific/Kiritimati from now on.");

  // An event sent now is filed under Kiritimati's date (UTC+14), whatever the UTC date is: its time is chosen first, and its date read from it.
  const at = new Date(Date.now() - 30_000);
  const kiritimatiDay = dayOf(at, "Pacific/Kiritimati");
  // Between 21:00 and 10:00 UTC Kiritimati and Istanbul share a date, so the earlier tests' installs may be on that day too: count from what is there.
  const day = `/dashboard/analytics?range=custom&from=${kiritimatiDay}&to=${kiritimatiDay}`;
  await own.goto(day);
  const before = Number((await own.locator('[data-kpi="installs"] [data-value]').innerText()).replace(/\D/g, ""));
  const c = randomUUID();
  expect((await send(request, {
        install_id: c,
        platform: "android",
        app_version: "1.2.0",
        os_version: "Android 14",
        locale: "tr",
        events: [{ type: "app_open", at: at.toISOString(), first_open: true }],
      })).status()).toBe(202);
  await own.goto(day);
  await expect(own.locator('[data-kpi="installs"] [data-value]')).toHaveText(String(before + 1));
  await expect(own.getByText(/Days in Pacific\/Kiritimati \(GMT\+14\) · Change/)).toBeVisible();
});

test("83.2 the page editor says how many people won't see a block until they update the app", async ({ request }) => {
  await own.goto("/dashboard/pages");
  const blocks = own.getByRole("list", { name: "Blocks" }).locator(":scope > li");
  await expect(blocks.first()).toBeVisible();
  // Every phone so far has a version that shows every block.
  await expect(own.getByText(/won't see it until they update the app/)).toHaveCount(0);

  // A phone on a version before the first one's blocks.
  expect((await send(request, {
        install_id: randomUUID(),
        platform: "android",
        app_version: "0.9.0",
        os_version: "Android 13",
        locale: "en",
        events: [{ type: "app_open", at: new Date(Date.now() - 30_000).toISOString(), first_open: true }],
      })).status()).toBe(202);
  await own.reload();
  await expect(blocks.first().getByText("1 person won't see it until they update the app")).toBeVisible();
  await expect(own.getByRole("button", { name: "Add Notice block" })).toContainText("1 person won't see it until they update the app");
});

test("86.2 where people come from, and the app's link and QR code with a campaign name", async ({ request }) => {
  const at = new Date(Date.now() - 30_000).toISOString();
  expect((await send(request, {
        install_id: randomUUID(),
        platform: "android",
        app_version: "1.2.0",
        os_version: "Android 14",
        locale: "tr",
        events: [
          { type: "app_open", at, first_open: true, store: "google_play" },
          { type: "link_open", at, source: "qr", campaign: "spring-menu", referrer: "flyer" },
        ],
      })).status()).toBe(202);
  await own.goto("/dashboard/analytics?range=7");
  const sources = own.getByRole("region", { name: "Where people come from" });
  await expect(sources.getByRole("list", { name: "Installs by store" })).toContainText("Google Play");
  await expect(sources.getByRole("list", { name: "How the app was opened" })).toContainText("From a QR code");
  await expect(sources.getByRole("list", { name: "How the app was opened" })).toContainText("On their own");
  await expect(sources.getByRole("table", { name: "Campaigns" }).getByRole("row", { name: /spring-menu/ })).toContainText("1");

  // The link and QR code to share: a name the links can't carry is refused, then one that fits.
  const share = own.getByRole("region", { name: "Your app's link and QR code" });
  await expect(share.locator('[data-share="link"]')).toHaveText(new RegExp(`/a/${appId}/page/home$`));
  await own.goto("/dashboard/analytics?campaign=Spring%20Menu#share");
  await expect(share.getByText(/Use small letters, numbers, dots, dashes and underscores/)).toBeVisible();
  await share.getByLabel("Campaign name").fill("spring-menu");
  await share.getByRole("button", { name: "Make link" }).click();
  await expect(own).toHaveURL(/campaign=spring-menu/);
  await expect(share.locator('[data-share="link"]')).toHaveText(new RegExp(`/a/${appId}/page/home\\?utm_campaign=spring-menu$`));
  await expect(share.locator('[data-share="qr"]')).toHaveText(new RegExp(`\\?utm_medium=qr&utm_campaign=spring-menu$`));
  await expect(share.getByRole("img", { name: /QR code that opens/ })).toHaveAttribute("data-qr", /utm_medium=qr&utm_campaign=spring-menu$/);
  await expect(share.getByRole("link", { name: "Download QR code" })).toHaveAttribute("download", "qr-spring-menu.svg");
});

test("86.4 the weekly summary email can be turned off and on again", async () => {
  await own.goto("/dashboard/analytics");
  const weekly = own.getByRole("form", { name: "Weekly summary by email" });
  await expect(weekly).toContainText("Every Monday we email you last week's numbers for this app");
  await weekly.getByRole("button", { name: "Turn off" }).click();
  await expect(weekly.getByRole("status")).toHaveText("Weekly summary turned off.");
  await expect(weekly).toContainText("Off: no weekly email for this app.");
  await weekly.getByRole("button", { name: "Turn on" }).click();
  await expect(weekly.getByRole("status")).toHaveText("Weekly summary turned on: the next one comes on Monday.");
  await expect(weekly.locator('[data-weekly="on"]')).toBeVisible();
});
