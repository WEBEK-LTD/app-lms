import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 289.16 Group buying end to end: a shop started in Studio adds a product,
 * then Store › Group deals puts it at a group price for a group of three,
 * open two days. The app's product carries the deal (the group price, the
 * share off, nobody in a group yet) and the config says the shop has group
 * deals; edited, the product follows; turned off, the deal goes; turned on,
 * it's back. Joining needs a signed-in customer: the hosted API refuses it
 * without one. With the gift checkout on, the app has no group deals and the
 * tab says why; back on the standard checkout, the deal is back.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Kech Groups", email: `store-groups-${suffix}@studio.test`, password: "kech-groups-strong-password-1" };
/** Its own address, so this spec's sign-up and sign-in don't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.147" };
const PRODUCT = "Group Roses";
let own: Page;
let api = "";
let headers: Record<string, string> = {};
let productId = 0;
const problems: string[] = [];

interface Product {
  id: number;
  name: string;
  group_deal?: {
    id: number;
    price_amount: string;
    regular_price_amount: string;
    percent_off: number;
    size: number;
    members: number;
    group_id: number | null;
    hours: number;
    max_quantity: number;
    label: string;
    needs_place: boolean;
  };
}

test.beforeAll(async ({ browser }, info) => {
  info.setTimeout(180_000);
  own = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1360, height: 900 } })).newPage();
  own.on("pageerror", (e) => problems.push(`pageerror on ${own.url()}: ${e.message}`));
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 2916");
  await own.getByLabel("Your website (optional)").fill(`https://store-groups-${suffix}.studio.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.groupsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
  await admin.close();

  // A shop from a blank page: the standard checkout. (Rose hour's look turns
  // on the gift checkout, where group deals aren't offered: the last test.)
  await own.goto("/studio/new");
  await own.getByRole("radio", { name: /^Store( |$)/ }).first().check();
  await own.getByLabel("Project name").fill("Kech Groups");
  await own.getByRole("button", { name: "Next" }).click();
  await own.getByRole("radio", { name: "Blank page" }).click();
  await own.getByRole("button", { name: "Next" }).click();
  await expect(own).toHaveURL(/\/studio\/project$/);
  await own.goto("/studio/project/setup?step=website");
  api = (await own.locator("code").filter({ hasText: "/api/app/" }).first().textContent())!.trim();
  // The draft token as the preview page's server sends it, without starting the preview's own app.
  const html = await (await own.request.get("/studio/project/preview?pages=draft")).text();
  const src = /<iframe[^>]*\ssrc="([^"]+)"[^>]*data-testid="app-preview"/.exec(html)![1]!.replaceAll("&amp;", "&");
  headers = { "x-yallapp-preview": new URL(src, E2E.baseURL).searchParams.get("token")! };

  // The template's sample flowers removed, as a real shop does, then its own product.
  await own.goto("/studio/project/catalog");
  const samples = own.locator("[data-samples]").getByRole("button", { name: "Remove all samples" });
  await samples.waitFor({ timeout: 15_000 }).catch(() => undefined);
  if (await samples.count()) {
    await samples.click();
    await expect(own.getByRole("status").filter({ hasText: /Removed \d+ sample/ })).toBeVisible();
  }
  await own.goto("/studio/project/catalog/new");
  await own.getByLabel("Name", { exact: true }).fill(PRODUCT);
  await own.getByLabel(/^Price \(/).first().fill("500");
  await own.getByRole("button", { name: "Add product" }).click();
  await expect(own.getByRole("status").filter({ hasText: "Saved" })).toContainText(`Saved “${PRODUCT}”.`);
});

test.afterAll(async () => {
  await own.context().close();
});

async function products(request: APIRequestContext): Promise<Product[]> {
  const res = await request.get(`${api}/store/products?platform=android`, { headers });
  expect(res.status()).toBe(200);
  return ((await res.json()) as { items: Product[] }).items;
}

test("Store › Group deals: none yet, then one on the product, on now", async ({ request }) => {
  const mine = (await products(request)).find((p) => p.name === PRODUCT);
  expect(mine).toBeDefined();
  productId = mine!.id;
  expect(mine).not.toHaveProperty("group_deal");

  await own.goto("/studio/project/catalog/groups");
  await expect(own.getByText("No group deals yet", { exact: true })).toBeVisible();
  await expect(own.getByText("How group deals work")).toBeVisible();
  await expect(own.getByText("No groups yet", { exact: true })).toBeVisible();
  // The Store's tabs: Group deals beside Coupons and Offers.
  await expect(own.getByRole("link", { name: /^Group deals/ }).first()).toBeVisible();

  const form = own.locator("[data-group-form]").first();
  await form.getByLabel("Product").selectOption(String(productId));
  await form.getByLabel("Group price").fill("350");
  // The pill as the app shows it, as the price is typed.
  await expect(form.locator("[data-group-pill]")).toContainText("Group price");
  await expect(form.locator("[data-group-pill]")).toContainText("350");
  await form.getByLabel("People in a group").fill("3");
  await form.getByLabel("A group stays open").fill("2");
  await form.getByRole("button", { name: "Add a group deal" }).click();

  const row = own.locator("[data-group-deal]");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(PRODUCT);
  await expect(row).toContainText("On now");
  await expect(row).toContainText("3 people");
  await expect(row).toContainText("open 2 days");
});

test("the app's product carries the deal, and joining needs a signed-in customer", async ({ request }) => {
  const mine = (await products(request)).find((p) => p.id === productId)!;
  // A new shop ships anywhere at a flat price: joining asks no place.
  expect(mine.group_deal).toMatchObject({ size: 3, members: 0, group_id: null, percent_off: 30, hours: 48, max_quantity: 5, needs_place: false });
  expect(Number(mine.group_deal!.price_amount)).toBe(350);
  expect(Number(mine.group_deal!.regular_price_amount)).toBe(500);
  expect(mine.group_deal!.label).toContain("350");

  const config = await (await request.get(`${api}/config?platform=android&app_version=1.0.0`, { headers })).json();
  expect(config.store.group_deals).toBe(true);

  const join = await request.post(`${api}/me/groups?platform=android`, { headers, data: { deal_id: mine.group_deal!.id, quantity: 1 } });
  expect(join.status()).toBe(401);
  const mineList = await request.get(`${api}/me/groups?platform=android`, { headers });
  expect(mineList.status()).toBe(401);
});

test("edited, the product follows; turned off, the deal goes; turned on, it's back", async ({ request }) => {
  await own.goto("/studio/project/catalog/groups");
  const row = own.locator("[data-group-deal]");
  await row.getByRole("button", { name: "Edit" }).click();
  const sheet = own.getByRole("dialog", { name: PRODUCT });
  await expect(sheet).toBeVisible();
  await sheet.getByLabel("People in a group").fill("4");
  await sheet.getByRole("button", { name: "Save group deal" }).click();
  await expect(sheet).toContainText("Group deal saved.");
  await expect(row).toContainText("4 people");
  await sheet.getByRole("button", { name: "Close" }).click();
  await expect(sheet).toBeHidden();
  expect((await products(request)).find((p) => p.id === productId)!.group_deal).toMatchObject({ size: 4 });

  await row.getByRole("button", { name: "Turn off" }).click();
  await expect(row).toContainText("Off");
  await expect(row.getByRole("button", { name: "Turn on" })).toBeVisible();
  expect((await products(request)).find((p) => p.id === productId)).not.toHaveProperty("group_deal");

  await row.getByRole("button", { name: "Turn on" }).click();
  await expect(row).toContainText("On now");
  expect((await products(request)).find((p) => p.id === productId)!.group_deal).toMatchObject({ size: 4, percent_off: 30 });
  expect(problems).toEqual([]);
});

test("with the gift checkout on, the app has no group deals and the tab says why; back on the standard checkout, the deal is back", async ({ request }) => {
  const config = async () => (await (await request.get(`${api}/config?platform=android&app_version=1.0.0`, { headers })).json()) as { store: { group_deals: boolean; checkout_mode: string } };
  const checkout = async (label: RegExp) => {
    await own.goto("/studio/project/selling");
    const mode = own.locator("[data-checkout-mode]");
    await mode.getByLabel(label).check();
    await mode.getByRole("button", { name: "Save" }).click();
    await expect(mode.getByText("Saved.")).toBeVisible();
  };

  await checkout(/^Gift checkout/);
  expect((await config()).store).toMatchObject({ checkout_mode: "gift", group_deals: false });
  expect((await products(request)).find((p) => p.id === productId)).not.toHaveProperty("group_deal");
  // The tab says why in one line, and keeps the deal as it was.
  await own.goto("/studio/project/catalog/groups");
  await expect(own.locator('[data-group-deals-off="gift"]')).toHaveText(
    "Group deals don't show in the app while the gift checkout is on: it needs each order's recipient and delivery day, which group orders don't have.",
  );
  await expect(own.locator("[data-group-deal]")).toContainText("On now");

  await checkout(/^Standard checkout/);
  expect((await config()).store).toMatchObject({ checkout_mode: "standard", group_deals: true });
  expect((await products(request)).find((p) => p.id === productId)!.group_deal).toMatchObject({ size: 4, percent_off: 30, needs_place: false });
  await own.goto("/studio/project/catalog/groups");
  await expect(own.locator("[data-group-deal]")).toContainText("On now");
  await expect(own.locator("[data-group-deals-off]")).toHaveCount(0);
  expect(problems).toEqual([]);
});
