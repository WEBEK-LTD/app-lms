import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * Admin › Clients as a command centre: the clients grouped by what to do
 * next, the search palette (Ctrl K, "/", the header's field), a client's
 * page in tabs with their apps as cards, and an app's own page; the forms
 * that moved there still save; light or dark is kept.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = {
  name: `Sofra Kitchen ${suffix}`,
  email: `sofra-${suffix}@kitchen.test`,
  phone: "+90 544 000 07 21",
  password: "sofra-strong-password-1",
};
let page: Page;
let clientUrl = "";

/** Its own address: sign-ups and sign-ins are limited per IP across the suite. */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.201" };

test.beforeAll(async ({ browser }) => {
  const signUp = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await signUp.goto("/sign-up");
  await signUp.getByLabel("Full name").fill(client.name);
  await signUp.getByLabel("Email").fill(client.email);
  await signUp.getByLabel("WhatsApp number").fill(client.phone);
  await signUp.getByLabel("Your website (optional)").fill(`https://sofra-${suffix}.kitchen.test`);
  await signUp.getByLabel("Password", { exact: true }).fill(client.password);
  await signUp.getByRole("checkbox").check();
  await signUp.getByRole("button", { name: "Create account" }).click();
  await expect(signUp).toHaveURL(/\/start$/);
  await signUp.context().close();

  page = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(E2E.commandCentreAdminEmail);
  await page.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await page.context().close();
});

/** Ctrl K on a page that has just loaded: pressed again until the page is live and the palette opens (a key pressed before that has no one to read it). */
async function openPalette() {
  const dialog = page.getByRole("dialog", { name: "Find a client" });
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 30_000 });
  return dialog;
}

test("the list groups clients by what to do next, with the business at a glance", async () => {
  await page.goto("/admin/clients");
  await expect(page.getByRole("heading", { level: 1, name: "Clients" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Admin");
  const glance = page.getByRole("region", { name: "Business at a glance" });
  await expect(glance).toContainText("Revenue · last 12 months");
  await expect(glance).toContainText("Renewals · next 14 days");
  await expect(glance.getByRole("listitem")).toHaveCount(14);

  // A new client waits to be activated: their row has one action, Activate, and the app count only.
  const waiting = page.locator('[data-group="waiting"]');
  await expect(waiting.getByRole("heading", { name: "Waiting to activate" })).toBeVisible();
  const row = page.locator("[data-client-row]", { hasText: client.name });
  await expect(row).toContainText("No apps yet");
  await expect(row.getByRole("link", { name: `Activate ${client.name}` })).toBeVisible();
  await expect(row.getByRole("link", { name: `WhatsApp ${client.name}` })).toHaveAttribute("href", "https://wa.me/905440000721");
  // A group folds.
  await waiting.locator("summary").click();
  await expect(row).toBeHidden();
  await waiting.locator("summary").click();
  await expect(row).toBeVisible();

  // The filters keep the client when they match.
  await page.getByLabel("Studio or regular").selectOption("studio");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/family=studio/);
  await expect(page.locator("[data-client-row]", { hasText: client.name })).toHaveCount(0);
  await page.getByRole("link", { name: "Clear" }).click();
  await expect(page.locator("[data-client-row]", { hasText: client.name })).toBeVisible();
});

test("the search palette finds a client by phone and opens them with Enter", async () => {
  await page.goto("/admin/watching");
  // From any admin page: the header's field, Ctrl K and "/".
  const dialog = await openPalette();
  await expect(dialog).toContainText("Recent clients");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.keyboard.press("/");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("[data-search-trigger]").click();
  await expect(dialog).toBeVisible();

  await dialog.getByRole("searchbox").fill("0000721");
  const option = dialog.getByRole("option", { name: new RegExp(client.name) });
  await expect(option).toContainText("Matched on Phone: +905440000721");
  await expect(option).toContainText("Pending");
  // Only one scope: nothing matches a name of digits.
  await dialog.getByRole("button", { name: "Name", exact: true }).click();
  await expect(dialog.getByText(/No client matches/)).toBeVisible();
  await dialog.getByRole("button", { name: "All", exact: true }).click();
  await expect(option).toBeVisible();
  await expect(option.getByRole("button", { name: `Activate ${client.name}` })).toBeVisible();
  // The keyboard: down to the results, Enter opens the client.
  await dialog.getByRole("searchbox").press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/admin\/clients\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name: client.name })).toBeVisible();
  clientUrl = page.url();

  // Opened lately: first among the recent clients.
  await page.keyboard.press("Control+k");
  await expect(dialog.getByRole("option").first()).toContainText(client.name);
  await page.keyboard.press("Escape");
});

test("a client's page: the column, the team's note and the tabs keep their forms", async () => {
  await page.goto(clientUrl);
  const column = page.getByRole("region", { name: "Client", exact: true });
  await expect(column).toContainText("Pending activation");
  await expect(column.getByRole("link", { name: `WhatsApp ${client.name}` })).toBeVisible();
  await expect(column.getByRole("link", { name: `Email ${client.name}` })).toHaveAttribute("href", `mailto:${client.email}`);

  // The team's note, never shown to the client.
  await column.getByRole("button", { name: "Add a note" }).click();
  await column.getByRole("textbox", { name: "Note from the team" }).fill("Prefers WhatsApp, evenings.");
  await column.getByRole("button", { name: "Save note" }).click();
  await expect(column).toContainText("Prefers WhatsApp, evenings.");
  await page.reload();
  await expect(column).toContainText("Prefers WhatsApp, evenings.");

  // No app yet: the Overview, with its plan and the profile's forms.
  const tabs = page.getByRole("tablist", { name: "Client sections" });
  await expect(tabs.getByRole("tab")).toHaveText(["Overview", "Apps", "Payments", "Activity", "Errors", "Team"]);
  await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
  const profile = page.getByRole("region", { name: "Profile and contact" });
  await profile.getByText("Edit details").click();
  await profile.getByLabel("WhatsApp number").fill("+90 544 000 07 22");
  await profile.getByRole("button", { name: "Save details" }).click();
  await expect(profile.getByText("Details saved.")).toBeVisible();
  await profile.getByRole("button", { name: "Email a password link" }).click();
  await expect(page.getByRole("status")).toContainText("A password link was emailed to the client.");

  // Each tab: the team's changes, the client's team, payments.
  await page.getByRole("tab", { name: "Activity" }).click();
  await expect(page.getByRole("region", { name: "Changes by the team" })).toContainText("Team note on the client saved");
  await expect(page).toHaveURL(/tab=activity/);
  await page.getByRole("tab", { name: "Team" }).click();
  await expect(page.getByRole("region", { name: "The client's team" })).toContainText("Only the owner works on this account.");
  await page.getByRole("tab", { name: "Payments" }).click();
  await expect(page.getByRole("region", { name: "Payments" })).toContainText("No payments.");
  // The arrow keys move between tabs.
  await page.getByRole("tab", { name: "Payments" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Activity" })).toBeFocused();

  // An old anchor opens its tab.
  await page.goto(`${clientUrl}#h-payments`);
  await expect(page.getByRole("tab", { name: "Payments" })).toHaveAttribute("aria-selected", "true");
});

test("the team makes an app; its card opens the app panel, and the app's page has its sections", async () => {
  await page.goto(`${clientUrl}?tab=apps`);
  const card = page.getByRole("region", { name: "Apps: create, move, copy" });
  // Open already for a client without an app.
  await expect(card.getByLabel("Starts from")).toBeVisible();
  await card.getByLabel("Starts from").selectOption("kind:store");
  await card.getByLabel("App name").fill("Sofra Shop");
  await card.getByRole("button", { name: "Create it and open it as the client" }).click();
  await expect(page.locator("[data-working-in-account]")).toContainText(client.name);
  await page.locator("[data-working-in-account]").getByRole("button", { name: "Back to Admin" }).click();
  await expect(page).toHaveURL(new RegExp(`${clientUrl.replace(/[/.?]/g, "\\$&")}$`));

  // The app's card and its panel: the phone, Manage app, the plan.
  await expect(page.getByRole("tab", { name: /^Apps/ })).toHaveAttribute("aria-selected", "true");
  const tile = page.getByRole("button", { name: /^Sofra Shop/ });
  await expect(tile).toHaveAttribute("aria-pressed", "true");
  await expect(tile).toContainText("No plan yet");
  const panel = page.getByRole("region", { name: "Sofra Shop", exact: true });
  await expect(panel.getByRole("link", { name: /^Manage app/ })).toBeVisible();
  await expect(panel.getByRole("link", { name: /^Builds of Sofra Shop/ })).toBeVisible();
  // Activate it from the panel.
  await panel.getByRole("region", { name: "Plan and license" }).getByRole("button", { name: "Activate & send license" }).click();
  await expect(page.getByRole("status")).toContainText("Activated");
  await expect(page.getByRole("region", { name: "Sofra Shop", exact: true })).toContainText("Active");

  // Its own page, in tabs.
  await page.getByRole("region", { name: "Sofra Shop", exact: true }).getByRole("link", { name: /^App switches/ }).click();
  await expect(page).toHaveURL(/\/apps\/[0-9a-f-]{36}\?tab=switches$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sofra Shop" })).toBeVisible();
  const switches = page.getByRole("form", { name: "App switches" });
  await switches.getByRole("button", { name: "Save switches" }).click();
  await expect(switches.getByRole("status")).toContainText("Saved.");
  await page.getByRole("tab", { name: "Builds" }).click();
  await expect(page.getByRole("region", { name: "Builds" })).toContainText("No builds yet.");
  await page.getByRole("tab", { name: "Media storage" }).click();
  await expect(page.locator("[data-admin-storage]")).toContainText("used of");
  await page.getByRole("tab", { name: "Plan & app" }).click();
  await expect(page.getByRole("region", { name: "Plan and license" })).toContainText("until");
  await expect(page.getByRole("region", { name: "App", exact: true })).toContainText("Store");
  // A form there comes back to the app's page.
  await page.getByRole("region", { name: "Plan and license" }).getByRole("button", { name: "Save & notify client" }).click();
  await expect(page).toHaveURL(/\/apps\/[0-9a-f-]{36}\?done=renewed$/);
  await expect(page.getByRole("status")).toContainText("Saved. The client was emailed the new date.");

  // Old links: an app's anchor on the client's page goes to the app's page; app users with ?app= too.
  const appUrl = page.url().split("?")[0]!;
  const appId = appUrl.split("/").pop()!;
  await page.goto(`${clientUrl}#app-${appId}`);
  await expect(page).toHaveURL(new RegExp(`/apps/${appId}#app-${appId}$`));
  await page.goto(`${clientUrl}?app=${appId}&users=nobody&page=1`);
  await expect(page).toHaveURL(new RegExp(`/apps/${appId}\\?tab=users&users=nobody&page=1$`));

  // The list now shows the app count, never the app's name, and Renew soon or Manage.
  await page.goto(`/admin/clients?q=${encodeURIComponent(client.email)}`);
  const row = page.locator("[data-client-row]", { hasText: client.name });
  await expect(row).toContainText("1 app");
  await expect(row).not.toContainText("Sofra Shop");
  await expect(row.getByRole("link", { name: new RegExp(`^(Renew|Manage) ${client.name}$`) })).toBeVisible();
});

test("light or dark is kept for the team member", async () => {
  await page.goto("/admin/clients");
  const html = page.locator("html");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const before = await toggle.getAttribute("aria-pressed");
  await toggle.click();
  const theme = before === "true" ? "light" : "dark";
  await expect(html).toHaveAttribute("data-theme", theme);
  expect((await page.context().cookies()).find((c) => c.name === "yallapp-theme")?.value).toBe(theme);
  // Without the browser's storage, the cookie keeps it.
  await page.evaluate(() => localStorage.removeItem("yallapp-theme"));
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", theme);
  // The palette and the list are themed: their text stays readable in the theme.
  const dialog = await openPalette();
  const colors = await dialog.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]);
  expect(colors[0]).not.toBe(colors[1]);
  await page.keyboard.press("Escape");
  await toggle.click();
});
