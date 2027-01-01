import { expect, test } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 231 yallapp.com.tr/link-community names the Yallapp account this browser
 * is signed in to, its email first. Our team member working in a client's
 * account from the admin is still signed in as themself: the page says so,
 * names both accounts and can't link, until they stop. "Not you? Use
 * another account" signs out, signs in and comes back to the same request.
 */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.236" };
test.use({ extraHTTPHeaders });

test("the link page names the account; working in a client's account it can't link; Not you? uses another account", async ({ browser }) => {
  const suffix = Date.now().toString(36);
  const client = { name: "Nour Haddad", email: `nour-${suffix}@link-account.test`, password: "nour-strong-password-1" };

  // A client, with an app.
  const own = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 02 36");
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await own.goto((await own.locator('[data-classic] a[href^="/dashboard/app-type"]').getAttribute("href"))!);
  await own.getByRole("button", { name: "Continue" }).click();
  await expect(own.getByRole("heading", { name: "Website", exact: true })).toBeVisible();
  await own.context().close();

  // Our team member signs in to the admin and works in the client's account.
  const page = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.communityLinkAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
  await page.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  const clientId = new URL((await page.getByRole("link", { name: `Activate ${client.name}` }).getAttribute("href"))!, E2E.baseURL).searchParams.get("client");
  expect(clientId).toMatch(/^[0-9a-f-]{36}$/);
  await page.goto(`/admin/clients/${clientId}`);
  await page.getByRole("button", { name: "Open as the client", exact: true }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/dashboard"));

  // In the same browser, a community member links their Yallapp account.
  await page.goto("/community/sign-up?next=%2Fcommunity");
  await page.getByLabel("Name").fill("Link Checker");
  await page.getByLabel("Email").fill(`checker-${suffix}@community.test`);
  await page.getByLabel("Password").fill("checker-strong-password-1");
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  await page.waitForURL(/\/community\/?$/);
  await page.goto("/community/settings");
  await page.getByRole("button", { name: "Link account" }).click();
  await page.waitForURL(/\/link-community\?state=/);
  const confirmUrl = page.url();

  // The account is the team member's own, its email first; both accounts named; no link.
  const account = page.getByTestId("link-account");
  await expect(account.locator("p").nth(1)).toHaveText(E2E.communityLinkAdminEmail);
  await expect(page.getByTestId("link-managing")).toContainText(`You are working in the account of ${client.name} (${client.email}) from Yallapp's admin.`);
  await expect(page.getByTestId("link-managing")).toContainText(`it would link your own account (${E2E.communityLinkAdminEmail})`);
  await expect(page.getByRole("button", { name: "Link my account" })).toHaveCount(0);
  // The server refuses too: Continue with Yallapp's approval comes back to the page instead.
  const refused = await page.request.post("/api/community-link/signin", { form: { request: "any-request", decision: "continue" }, headers: { origin: E2E.baseURL }, maxRedirects: 0 });
  expect(refused.status()).toBe(303);
  expect(refused.headers().location).toBe(`${E2E.baseURL}/link-community?mode=signin&request=any-request`);

  // Stop working in it: the page is the team member's own again, and could link.
  await page.getByRole("button", { name: "Stop working in that account" }).click();
  await expect(page).toHaveURL(confirmUrl);
  await expect(page.getByTestId("link-managing")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Link my account" })).toBeVisible();

  // Not you? Signs out, signs in as the client, and comes back to the same request.
  await page.getByRole("button", { name: "Not you? Use another account" }).click();
  await page.waitForURL(/\/sign-in$/);
  await page.getByLabel("Email").fill(client.email);
  await page.getByLabel("Password", { exact: true }).fill(client.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(confirmUrl);
  await expect(account.locator("p").nth(1)).toHaveText(client.email);
  await page.getByRole("button", { name: "Link my account" }).click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Your Yallapp account is linked. You can go back to Yallapp Community.");
  await page.goto("/community/settings");
  await expect(page.getByTestId("cm-linked-account")).toHaveText(`Linked to the Yallapp account ${client.name} (${client.email}).`);
  await page.context().close();
});
