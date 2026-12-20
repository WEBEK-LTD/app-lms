import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 289.14 "Buy X, get Y" offers end to end: a flower shop started in Studio
 * adds a product, then Store › Offers' "Buy 2, get 1 free" on every product.
 * The app's products carry its badge and the cart takes the cheapest unit
 * off by itself, without a code; turned off, the badge and the saving go.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Kech Offers", email: `store-offers-${suffix}@studio.test`, password: "kech-offers-strong-password-1" };
/** Its own address, so this spec's sign-up and sign-in don't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.149" };
const PRODUCT = "Offer Roses";
let own: Page;
let api = "";
let headers: Record<string, string> = {};
let productId = 0;
const problems: string[] = [];

interface Product {
  id: number;
  name: string;
  offer?: { buy: number; get: number; percent: number; label: string };
}

interface Cart {
  offers?: { label: string; saving_amount: string; lines: { line: number; product_id: number; units: number }[] }[];
  offers_discount_amount?: string;
  subtotal_amount: string;
  total_amount: string;
}

test.beforeAll(async ({ browser }, info) => {
  info.setTimeout(180_000);
  own = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1360, height: 900 } })).newPage();
  own.on("pageerror", (e) => problems.push(`pageerror on ${own.url()}: ${e.message}`));
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 2891");
  await own.getByLabel("Your website (optional)").fill(`https://store-offers-${suffix}.studio.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.offersAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
  await admin.close();

  // A flower shop from the Rose hour template.
  await own.goto("/studio/new");
  await own.getByRole("radio", { name: /^Store( |$)/ }).first().check();
  await own.getByLabel("Project name").fill("Kech Offers");
  await own.getByRole("button", { name: "Next" }).click();
  await own.getByRole("radio", { name: /Rose hour/ }).first().click();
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
  await own.getByLabel(/^Price \(/).first().fill("300");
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

async function cart(request: APIRequestContext, quantity: number): Promise<Cart> {
  const res = await request.post(`${api}/store/cart?platform=android`, { headers, data: { lines: [{ product_id: productId, quantity }] } });
  expect(res.status()).toBe(200);
  return (await res.json()) as Cart;
}

test("Store › Offers: no offers yet, then “Buy 2, get 1 free” on every product, on now", async ({ request }) => {
  const mine = (await products(request)).find((p) => p.name === PRODUCT);
  expect(mine).toBeDefined();
  productId = mine!.id;
  expect(mine).not.toHaveProperty("offer");

  await own.goto("/studio/project/catalog/offers");
  await expect(own.getByText("No offers yet", { exact: true })).toBeVisible();
  await expect(own.getByText("How offers work")).toBeVisible();
  // The form starts at two and one, free, on every product; its badge as the app shows it.
  const form = own.locator("[data-offer-form]");
  await expect(form.getByLabel("Customers buy")).toHaveValue("2");
  await expect(form.getByLabel("They get")).toHaveValue("1");
  await expect(form.locator("[data-offer-badge] bdi")).toHaveText("Buy 2, get 1 free");
  await form.getByRole("button", { name: "Add an offer" }).click();

  const row = own.locator("[data-offer]");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Buy 2, get 1 free");
  await expect(row).toContainText("On now");
  await expect(row).toContainText("Every product");
  // The Store's tabs: Offers beside Coupons, with its count.
  await expect(own.getByRole("link", { name: /^Offers/ }).first()).toBeVisible();
});

test("the app's products carry its badge and the cart takes the cheapest unit off by itself", async ({ request }) => {
  const mine = (await products(request)).find((p) => p.id === productId)!;
  expect(mine.offer).toMatchObject({ buy: 2, get: 1, percent: 100, label: "Buy 2, get 1 free" });

  const two = await cart(request, 2);
  expect(two).not.toHaveProperty("offers");
  const three = await cart(request, 3);
  expect(three.offers).toHaveLength(1);
  expect(three.offers![0]).toMatchObject({ label: "Buy 2, get 1 free", lines: [{ line: 0, product_id: productId, units: 1 }] });
  expect(Number(three.offers![0]!.saving_amount)).toBe(300);
  expect(Number(three.offers_discount_amount)).toBe(300);
  expect(Number(three.subtotal_amount)).toBe(900);
});

test("turned off, the badge and the saving go; turned on, they're back", async ({ request }) => {
  await own.goto("/studio/project/catalog/offers");
  const row = own.locator("[data-offer]");
  await row.getByRole("button", { name: "Turn off" }).click();
  await expect(row).toContainText("Off");
  await expect(row.getByRole("button", { name: "Turn on" })).toBeVisible();
  expect((await products(request)).find((p) => p.id === productId)).not.toHaveProperty("offer");
  const off = await cart(request, 3);
  expect(off).not.toHaveProperty("offers");
  expect(off).not.toHaveProperty("offers_discount_amount");

  await row.getByRole("button", { name: "Turn on" }).click();
  await expect(row).toContainText("On now");
  const on = await cart(request, 3);
  expect(on.offers).toHaveLength(1);
  // The same cart, its total less the free unit.
  expect(Number(on.subtotal_amount)).toBe(Number(off.subtotal_amount));
  expect(Number(on.total_amount)).toBe(Number(off.total_amount) - 300);
  expect(problems).toEqual([]);
});
