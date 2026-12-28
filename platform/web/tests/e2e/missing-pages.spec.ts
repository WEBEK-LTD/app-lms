import { expect, test, type Locator, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 297.2 An address that isn't there, in each area behind sign-in (the
 * dashboard, Studio, a Studio project, choosing an app, the admin): after
 * signing in, the area says so in its own frame and language, with the way
 * back and a true 404, never on the website's page. An agency's panel and
 * its clients at its own address are in agencies.spec.ts.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Mona Lost", email: `missing-pages-${suffix}@nowhere.test`, password: "mona-lost-strong-password-1" };
/** Its own address, so this spec's sign-up doesn't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.97" };
let own: Page;
let admin: Page;
const problems: string[] = [];

/** The address answers 404, and its page says so in the area's `frame`: the website's page has its own title, header and footer. */
async function isMissing(page: Page, path: string, frame: Locator, title: string, heading = "This page isn't here") {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(404);
  await expect(page.locator("[data-dashboard-not-found]").getByRole("heading", { level: 1, name: heading }), path).toBeVisible();
  await expect(frame, path).toBeVisible();
  await expect(page, path).toHaveTitle(title);
  await expect(page.getByRole("contentinfo"), path).toHaveCount(0);
}

const back = (page: Page, name: string) => page.locator("[data-dashboard-not-found]").getByRole("link", { name });
const dashboard = () => own.getByRole("navigation", { name: "Dashboard" });
const project = () => own.getByRole("navigation", { name: "Project dashboard" });
const picker = () => own.locator("[data-picker-step]").getByRole("list");

test.beforeAll(async ({ browser }) => {
  own = await browser.newPage({ extraHTTPHeaders, viewport: { width: 1440, height: 900 } });
  admin = await browser.newPage({ extraHTTPHeaders, viewport: { width: 1440, height: 900 } });
  for (const page of [own, admin]) {
    // Errors and hydration warnings; not a 404's own, nor a font that can't be fetched here, nor the notes of a browser without fonts or WebGL.
    page.on("console", (m) => {
      if ((m.type() === "error" || m.type() === "warning") && !m.location().url.includes("/api/v1/fonts/") && !/status of 404|was preloaded using link preload|WebGL|GL Driver Message/.test(m.text())) problems.push(`${m.type()} on ${page.url()}: ${m.text()}`);
    });
    page.on("pageerror", (e) => problems.push(`pageerror on ${page.url()}: ${e.message}`));
  }
});

test.afterAll(async () => {
  await own.close();
  await admin.close();
});

test("297.2 signed out, it goes to signing in first", async () => {
  for (const path of ["/dashboard/nope", "/studio/nope", "/studio/project/nope", "/agency/nope", "/admin/nope", "/start/nope", "/start/nope/deeper"]) {
    await own.goto(path);
    await expect(own, path).toHaveURL(/\/sign-in$/);
  }
});

test("297.2 choosing the first app, it is said there, with the way back to every app", async () => {
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 0297");
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  // A demo we don't have, and an address below one.
  await isMissing(own, "/start/nope", picker(), "What does your business do? · Yallapp");
  await isMissing(own, "/start/nope/deeper", picker(), "This page isn't here · Yallapp");
  await expect(own.getByText("Choose your app again from the start.")).toBeVisible();
  await back(own, "Back to every app").click();
  await expect(own).toHaveURL(/\/start$/);
  await expect(own.getByRole("heading", { level: 1, name: "What does your business do?" })).toBeVisible();
});

test("297.2 the admin says it in its menu, in English, for an address and for a record that isn't there", async () => {
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.missingPagesAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  const menu = admin.getByRole("navigation", { name: "Super admin" });
  for (const path of ["/admin/nope", "/admin/nope/deeper"]) await isMissing(admin, path, menu, "Super admin · Yallapp");
  await isMissing(admin, "/admin/coupons/nope", menu, "Coupon · Yallapp admin");
  await back(admin, "Back to the overview").click();
  await expect(admin).toHaveURL(/\/admin$/);

  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
});

test("297.2 the dashboard and Studio say it in their menus, and the way back leads to the area's first page", async () => {
  await own.goto("/start/store/make");
  await own.getByLabel("Your app's name").fill("Lost Store");
  await own.getByRole("button", { name: "Create my app" }).click();
  await expect(own).toHaveURL(/\/dashboard/);
  for (const path of ["/dashboard/nope", "/dashboard/nope/deeper", "/dashboard/catalog/nope/deeper"]) await isMissing(own, path, dashboard(), "Dashboard · Yallapp");
  await back(own, "Back to the overview").click();
  await expect(own).toHaveURL(/\/dashboard$/);

  // Studio outside a project: its first page, the account's and the market's.
  const studio = own.getByRole("navigation", { name: "Your account and team" });
  for (const path of ["/studio/nope", "/studio/account/nope"]) await isMissing(own, path, studio, "Yallapp Studio · Yallapp");
  await isMissing(own, "/studio/market/t/nope", studio, "Studio Market · Yallapp Studio");
  await back(own, "Your projects").click();
  await expect(own).toHaveURL(/\/studio$/);

  // With an app already, every app is where one is added.
  await isMissing(own, "/start/nope/deeper", picker(), "This page isn't here · Yallapp");
  await back(own, "Back to every app").click();
  await expect(own).toHaveURL(/\/start\?new=1$/);
  // Neither the admin nor an agency's panel is theirs.
  for (const path of ["/admin/nope", "/agency/nope"]) {
    await own.goto(path);
    await expect(own, path).toHaveURL(/\/dashboard$/);
  }
});

test("297.2 a Studio project says it in its own menu, in the dashboard's three languages", async () => {
  await own.goto("/studio/new");
  await own.getByRole("radio", { name: /^Store( |$)/ }).check();
  await own.getByLabel("Project name").fill("Lost Project");
  await own.getByRole("button", { name: "Next" }).click();
  await own.getByRole("radio", { name: "Blank page" }).click();
  await own.getByRole("button", { name: "Next" }).click();
  await expect(own).toHaveURL(/\/studio\/project$/);
  for (const path of ["/studio/project/nope", "/studio/project/nope/deeper"]) await isMissing(own, path, project(), "Yallapp Studio · Yallapp");
  await back(own, "Back to the overview").click();
  await expect(own).toHaveURL(/\/studio\/project$/);
  // The dashboard opens a project's pages in Studio, those that aren't there too.
  await isMissing(own, "/dashboard/nope", project(), "Yallapp Studio · Yallapp");
  await expect(own).toHaveURL(/\/studio\/project\/nope$/);

  const account = own.locator("[data-studio-account]");
  for (const [language, lang, heading, menu, ways] of [
    ["العربية", "ar", "الصفحة دي مش موجودة", "لوحة المشروع", ["ارجع للنظرة العامة", "ارجع لكل التطبيقات"]],
    ["Türkçe", "tr", "Bu sayfa burada değil", "Proje paneli", ["Genel bakışa dön", "Tüm uygulamalara dön"]],
  ] as const) {
    await own.goto("/studio/account");
    await account.locator("summary").click();
    await account.locator("[data-dashboard-languages]").getByRole("button", { name: language }).click();
    await expect(own.locator("html")).toHaveAttribute("lang", lang);
    await isMissing(own, "/studio/project/nope", own.getByRole("navigation", { name: menu }), "Yallapp Studio · Yallapp", heading);
    await expect(back(own, ways[0])).toHaveAttribute("href", "/studio/project");
    await isMissing(own, "/start/nope/deeper", picker(), `${heading} · Yallapp`, heading);
    await expect(back(own, ways[1])).toHaveAttribute("href", "/start?new=1");
  }
});

test("297.2 none of these pages has an error in the browser", () => {
  expect(problems).toEqual([]);
});
