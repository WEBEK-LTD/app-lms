import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 257 Studio for an app built from a custom app: the team assigns Bedo Pro
 * to a client's app; the client's Studio shows the banner, Bedo Pro's fields
 * and the real app live in a phone, which takes a change at once; saving it
 * reaches the app's public look; a link off the site or to a selling page is
 * refused; the team sees the change in Admin › Custom apps and puts it back
 * to the defaults after confirming. With E2E_SHOTS set, it keeps screenshots
 * of Studio before and after a change.
 */
test.describe.configure({ mode: "serial", timeout: 240_000 });

const suffix = Date.now().toString(36);
const ada = { name: "Ada Studio Owner", email: `ada-${suffix}@custom-app-studio.test`, password: "ada-custom-app-studio-strong-password-1" };
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.254" };
const SHOTS = process.env.E2E_SHOTS ?? "";
let admin: Page;

async function signIn(browser: Browser, who: typeof ada): Promise<Page> {
  const page = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1360, height: 980 }, deviceScaleFactor: SHOTS ? 2 : 1 })).newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password", { exact: true }).fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
  return page;
}

const bedo = () => admin.locator('[data-custom-app="bedo-pro"]');
const preview = (page: Page) => page.frameLocator("[data-custom-app-preview]");

test.beforeAll(async ({ browser }) => {
  test.setTimeout(180_000);
  const page = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(ada.name);
  await page.getByLabel("Email").fill(ada.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 02 57");
  await page.getByLabel("Password", { exact: true }).fill(ada.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.context().close();

  admin = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": "203.0.113.254" }, viewport: { width: 1280, height: 860 } })).newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.customAppStudioAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  // The client's app, made by the team, then Bedo Pro assigned to it.
  await admin.goto(`/admin/clients?q=${encodeURIComponent(ada.email)}`);
  await admin.getByRole("link", { name: ada.name, exact: true }).first().click();
  await admin.getByRole("tab", { name: "Apps", exact: true }).click();
  const card = admin.getByRole("region", { name: "Apps: create, move, copy" });
  await card.locator("details", { hasText: "Create an app for this client" }).evaluate((d) => ((d as HTMLDetailsElement).open = true));
  await card.getByLabel("Starts from").selectOption("kind:store");
  await card.getByLabel("App name").fill("Ada Academy");
  await card.getByRole("button", { name: "Create it and open it as the client" }).click();
  await expect(admin).toHaveURL(/\/dashboard\/setup\?step=website$/);
  await admin.locator("[data-working-in-account]").getByRole("button", { name: "Back to Admin" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto("/admin/custom-apps");
  await bedo().getByLabel("Find a client").fill(ada.email);
  await bedo().getByRole("button", { name: "Find" }).click();
  await bedo().getByLabel("Assign to").selectOption({ label: "Ada Academy" });
  await bedo().getByRole("button", { name: "Assign", exact: true }).click();
  await expect(bedo().getByRole("status")).toContainText("Bedo Pro assigned to Ada Academy");
});

test.afterAll(async () => {
  // Bedo Pro back to nobody, as the other specs expect it.
  if (admin) {
    await admin.goto("/admin/custom-apps");
    admin.on("dialog", (dialog) => void dialog.accept());
    const remove = bedo().locator("[data-assignment]").getByRole("button", { name: "Remove" });
    while ((await remove.count()) > 0) {
      await remove.first().click();
      await admin.waitForTimeout(800);
      await admin.goto("/admin/custom-apps");
    }
    await admin.context().close();
  }
});

test("the client's Studio is Bedo Pro's: the banner, its fields, the real app live", async ({ browser }) => {
  const client = await signIn(browser, ada);
  await client.goto("/dashboard/publishing");
  await client.getByRole("link", { name: "Change its colours, texts and sections in Studio" }).click();
  await expect(client).toHaveURL(/\/studio\/editor$/);
  await expect(client.locator("[data-custom-app-banner]")).toContainText("This app is built from its own design: Bedo Pro");
  await expect(client.locator("[data-custom-app-banner]")).toContainText("Bigger changes to the design are made by the Yallapp team.");
  for (const group of ["brand", "texts", "announcement", "home", "tabs", "links"]) await expect(client.locator(`[data-custom-app-group="${group}"]`)).toBeVisible();
  // Defaults: the app as designed.
  await expect(client.locator('[data-field="navy"] input[type="color"]')).toHaveValue("#0a2a47");
  await expect(client.locator('[data-link="mock"] input')).toHaveValue("/mock_exam/");
  // The real app in the phone (its web build from public/custom-apps/bedo-pro/preview).
  const frame = client.locator("[data-custom-app-preview]");
  await expect(frame).toHaveAttribute("src", /\/custom-apps\/bedo-pro\/preview\/index\.html\?lang=en/);
  await expect(preview(client).locator("flutter-view")).toBeAttached({ timeout: 60_000 });
  await client.waitForTimeout(6000);
  if (SHOTS) await client.screenshot({ path: `${SHOTS}/studio-bedo-pro-default.png` });

  // A change shows in the phone at once, before saving.
  await client.locator('[data-field="red"] input[type="color"]').fill("#0a7a3b");
  await client.locator('[data-field="bannerOn"] input').check();
  // Typed letter by letter, as a person does: the phone draws each one and leaves the keyboard in the field.
  await client.locator("#f-banner-en").pressSequentially("Part 2 intake opens Monday", { delay: 40 });
  await client.waitForTimeout(2500);
  await expect(client.locator("#f-banner-en")).toHaveValue("Part 2 intake opens Monday");
  await expect(client.locator("#f-banner-en")).toBeFocused();
  await client.evaluate(() => window.scrollTo(0, 0));
  if (SHOTS) await client.screenshot({ path: `${SHOTS}/studio-bedo-pro-changed.png` });

  // A link that sells is refused, and nothing is saved.
  await client.locator('[data-link="privacy"] input').fill("/checkout/");
  await client.getByRole("button", { name: "Save", exact: true }).click();
  await expect(client.getByText("A link can't open a page to buy, pay, order or call")).toBeVisible();
  await client.locator('[data-link="privacy"] input').fill("");
  await client.getByRole("button", { name: "Save", exact: true }).click();
  await expect(client.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
  await client.context().close();
});

test("the app reads the change live, and the team sees it and puts it back to the defaults", async ({ request }) => {
  await admin.goto("/admin/custom-apps");
  const looks = admin.locator('[data-custom-app-looks="bedo-pro"]');
  await expect(looks.locator("[data-look]")).toHaveCount(1);
  await expect(looks).toContainText("Ada Academy");
  await expect(looks).toContainText('"#0A7A3B"');
  const id = (await looks.locator("[data-look]").getAttribute("data-look"))!;
  const live = await (await request.get(`/api/v1/custom-apps/${id}/look`)).json();
  expect(live.custom_app).toBe("bedo-pro");
  expect(live.values).toEqual({ red: "#0A7A3B", bannerOn: true, banner: { en: "Part 2 intake opens Monday" } });

  let asked = "";
  admin.once("dialog", async (dialog) => {
    asked = dialog.message();
    await dialog.accept();
  });
  await looks.getByRole("button", { name: "Back to defaults" }).click();
  await expect(looks).toContainText("No client has changed anything yet.");
  expect(asked).toContain("back to Bedo Pro as designed");
  expect((await (await request.get(`/api/v1/custom-apps/${id}/look`)).json()).values).toEqual({});
});
