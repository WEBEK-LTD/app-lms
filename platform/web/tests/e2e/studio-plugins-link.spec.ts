import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 330 "Open plugins & themes" on a WordPress project's plan page in Studio
 * opens Plugins & themes. The browser reads the link ahead (in a built
 * platform only), and what it got then was a redirect to the project's own
 * overview, which the click followed.
 */
const suffix = Date.now().toString(36);
const client = { name: "Dina Plugins", email: `studio-plugins-${suffix}@studio.test`, password: "dina-plugins-strong-password-1" };
/** Its own address, so this spec's sign-up and sign-in don't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.230" };
let own: Page;

test.beforeAll(async ({ browser }) => {
  own = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1280, height: 860 } })).newPage();
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 0230");
  await own.getByLabel("Your website (optional)").fill(`https://studio-plugins-${suffix}.studio.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.studioSetupAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
  await admin.close();
});

test("Open plugins & themes, on a WordPress project's plan page, opens that page", async () => {
  test.setTimeout(120_000);
  await own.goto("/studio/new");
  await own.getByRole("radio", { name: /^Store( |$)/ }).first().check();
  await own.getByLabel("Project name").fill("Plugins project");
  await own.getByRole("button", { name: "Next" }).click();
  await own.getByRole("radio", { name: "WordPress" }).click();
  await own.getByRole("radio", { name: "Blank page" }).click();
  await own.getByRole("button", { name: "Next" }).click();
  await expect(own).toHaveURL(/\/studio\/project(\/setup\?step=website)?$/);

  // The link is read ahead as it comes into view: the click comes after.
  const ahead = own.waitForResponse((r) => new URL(r.url()).pathname === "/dashboard/yalla" && !!r.request().headers()["next-router-prefetch"]);
  await own.goto("/studio/project/license");
  const link = own.getByRole("link", { name: "Open plugins & themes" });
  await link.scrollIntoViewIfNeeded();
  await ahead;
  await own.waitForLoadState("networkidle");
  await link.click();
  await expect(own).toHaveURL(/\/dashboard\/yalla$/);
  await expect(own.getByRole("heading", { level: 1 })).toContainText("Plugins & themes");
});
