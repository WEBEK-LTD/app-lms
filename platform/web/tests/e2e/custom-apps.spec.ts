import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 255 Admin › Custom apps: the team sees Bedo Pro (the Australian Dental
 * Academy's app, assigned to nobody), assigns it to one client's app, the
 * client then reads "This app uses its own design: Bedo Pro" on Publishing,
 * and once the team removes it (after confirming) the line is gone. Another
 * client never sees it, and no client can open the page.
 */
test.describe.configure({ mode: "serial", timeout: 180_000 });

const suffix = Date.now().toString(36);
const ada = { name: "Ada Academy Owner", email: `ada-${suffix}@custom-apps.test`, password: "ada-custom-apps-strong-password-1" };
const other = { name: "Other Owner", email: `other-${suffix}@custom-apps.test`, password: "other-custom-apps-strong-password-1" };
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.255" };
const LINE = "This app uses its own design: Bedo Pro";
let admin: Page;

async function signUp(browser: Browser, who: typeof ada) {
  const page = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(who.name);
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 02 55");
  await page.getByLabel("Password", { exact: true }).fill(who.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.context().close();
}

async function signIn(browser: Browser, who: typeof ada): Promise<Page> {
  const page = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password", { exact: true }).fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
  return page;
}

/** The team makes an app for the client from the client's admin page, then comes back to the admin. */
async function makeApp(who: typeof ada, appName: string) {
  await admin.goto(`/admin/clients?q=${encodeURIComponent(who.email)}`);
  await admin.getByRole("link", { name: who.name, exact: true }).first().click();
  await expect(admin).toHaveURL(/\/admin\/clients\/[0-9a-f-]{36}$/);
  const card = admin.getByRole("region", { name: "Apps: create, move, copy" });
  await card.getByText("Create an app for this client").click();
  await card.getByLabel("Starts from").selectOption("kind:store");
  await card.getByLabel("App name").fill(appName);
  await card.getByRole("button", { name: "Create it and open it as the client" }).click();
  await expect(admin).toHaveURL(/\/dashboard\/setup\?step=website$/);
  await admin.locator("[data-working-in-account]").getByRole("button", { name: "Back to Admin" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
}

const bedo = () => admin.locator('[data-custom-app="bedo-pro"]');

test.beforeAll(async ({ browser }) => {
  test.setTimeout(150_000);
  await signUp(browser, ada);
  await signUp(browser, other);
  admin = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": "203.0.113.255" }, viewport: { width: 1280, height: 860 } })).newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.customAppsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await makeApp(ada, "Ada Academy");
  await makeApp(other, "Other Shop");
});

test.afterAll(async () => {
  await admin?.context().close();
});

test("the team sees Bedo Pro with its real website, assigned to nobody", async () => {
  await admin.goto("/admin");
  await admin.getByRole("link", { name: "Custom apps" }).click();
  await expect(admin).toHaveURL(/\/admin\/custom-apps$/);
  await expect(admin.getByRole("heading", { level: 1, name: "Custom apps" })).toBeVisible();
  await expect(bedo().getByRole("heading", { level: 2 })).toHaveText("Bedo Pro · Australian Dental Academy · australiandentalacademy.com");
  await expect(bedo()).toContainText("custom-apps/bedo-pro/");
  await expect(bedo()).toContainText("Nobody yet.");
});

test("assigning it to one client's app shows the line on that client's Publishing only", async ({ browser }) => {
  await admin.goto("/admin/custom-apps");
  await bedo().getByLabel("Find a client").fill(ada.email);
  await bedo().getByRole("button", { name: "Find" }).click();
  await expect(admin).toHaveURL(/assign=.*q=/);
  await bedo().getByLabel("Assign to").selectOption({ label: "Ada Academy" });
  await bedo().getByRole("button", { name: "Assign", exact: true }).click();
  await expect(bedo().getByRole("status")).toContainText("Bedo Pro assigned to Ada Academy");
  await admin.goto("/admin/custom-apps");
  await expect(bedo().locator("[data-assignment]")).toHaveText(new RegExp(`Ada Academy \\(${ada.email.replace(/[.+]/g, "\\$&")}\\)`));

  const client = await signIn(browser, ada);
  await client.goto("/dashboard/publishing");
  await expect(client.getByText(LINE)).toBeVisible();
  // Never the team's page.
  await client.goto("/admin/custom-apps");
  expect(new URL(client.url()).pathname.startsWith("/admin")).toBe(false);
  await client.context().close();

  const stranger = await signIn(browser, other);
  await stranger.goto("/dashboard/publishing");
  await expect(stranger.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(stranger.getByText(LINE)).toHaveCount(0);
  await stranger.context().close();
});

test("removing it asks first, then the app goes back to the Yallapp app", async ({ browser }) => {
  await admin.goto("/admin/custom-apps");
  let asked = "";
  admin.once("dialog", async (dialog) => {
    asked = dialog.message();
    await dialog.accept();
  });
  await bedo().locator("[data-assignment]").getByRole("button", { name: "Remove" }).click();
  await expect(bedo()).toContainText("Nobody yet.");
  expect(asked).toContain("The app goes back to the normal Yallapp app on its next build.");

  const client = await signIn(browser, ada);
  await client.goto("/dashboard/publishing");
  await expect(client.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(client.getByText(LINE)).toHaveCount(0);
  await client.context().close();
});
