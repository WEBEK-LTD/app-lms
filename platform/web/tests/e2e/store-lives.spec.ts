import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 289.17 Live shopping end to end: a flower shop started in Studio adds a
 * product, then plans a live in Store › Live with a YouTube link. The app's
 * API lists it with YouTube's player and its product; moved to 10 minutes
 * from now it is ready, and live once the owner presses Go live (not by the
 * clock); the owner shows the product ("Now showing") and ends it. A second
 * live is cancelled: the app sees it cancelled, its products still there. A
 * guest can't ask to be reminded. Nothing is fetched from YouTube.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Kech Lives", email: `store-lives-${suffix}@studio.test`, password: "kech-lives-strong-password-1" };
/** Its own address, so this spec's sign-up and sign-in don't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.167" };
const PRODUCT = "Live Roses";
const TITLE = "Spring roses live";
const VIDEO = "dQw4w9WgXcQ";
let own: Page;
let api = "";
let headers: Record<string, string> = {};
let productId = 0;
let liveId = 0;
/** How far the app's clock is ahead of UTC, in milliseconds. */
let offset = 0;
const problems: string[] = [];

interface Product {
  id: number;
  name: string;
}

interface LiveSummary {
  id: number;
  title: string;
  status: "scheduled" | "live" | "ended" | "cancelled";
  starts_at: string;
  started_at: string | null;
  platform: string;
  platform_name: string;
  product_count: number;
  reminded: boolean;
}

interface Live extends LiveSummary {
  embed_url: string;
  watch_url: string;
  signed_in: boolean;
  products: Product[];
  pinned_product: Product | null;
}

test.beforeAll(async ({ browser }, info) => {
  info.setTimeout(180_000);
  own = await (await browser.newContext({ extraHTTPHeaders, viewport: { width: 1360, height: 900 } })).newPage();
  own.on("pageerror", (e) => problems.push(`pageerror on ${own.url()}: ${e.message}`));
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 2917");
  await own.getByLabel("Your website (optional)").fill(`https://store-lives-${suffix}.studio.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  const admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.livesAdminEmail);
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
  await own.getByLabel("Project name").fill("Kech Lives");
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

async function lives(request: APIRequestContext): Promise<LiveSummary[]> {
  const res = await request.get(`${api}/store/lives?platform=android`, { headers });
  expect(res.status()).toBe(200);
  return ((await res.json()) as { lives: LiveSummary[] }).lives;
}

async function live(request: APIRequestContext): Promise<Live> {
  const res = await request.get(`${api}/store/lives/${liveId}?platform=android`, { headers });
  expect(res.status()).toBe(200);
  return (await res.json()) as Live;
}

/** A day and time on the app's clock, as the form takes them. */
function local(at: number): { date: string; time: string } {
  const iso = new Date(at + offset).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

test("Store › Live: no lives yet, then one planned with a YouTube link and a product", async ({ request }) => {
  expect(await lives(request)).toEqual([]);

  await own.goto("/studio/project/catalog/lives");
  await expect(own.getByText("No lives yet", { exact: true })).toBeVisible();
  // The Store's tabs: Live beside Coupons, Offers and Spin wheel.
  await expect(own.locator(`a[href$="/catalog/lives"]`).first()).toBeVisible();
  const form = own.locator("[data-live-form]").first();
  await form.getByLabel("Title").fill(TITLE);
  await expect(form.locator("[data-live-platform]")).toContainText("Paste a YouTube or Facebook link");
  // Not YouTube's or Facebook's: refused.
  await form.getByLabel("Link to the live or video").fill("https://vimeo.com/123456");
  await expect(form.locator("[data-live-platform]")).toContainText("Paste a YouTube or Facebook link");
  await form.getByLabel("Link to the live or video").fill(`https://www.youtube.com/live/${VIDEO}?si=share`);
  await expect(form.locator("[data-live-platform]")).toContainText("Plays from YouTube");
  // What the video needs, under the link.
  await expect(form.locator("[data-live-link-note]")).toHaveText("The video must be public and allow embedding.");
  await expect(form).toContainText("For Facebook, a full facebook.com video link plays best in the app.");
  const day = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
  await form.getByLabel("Day", { exact: true }).fill(day);
  await form.getByLabel("Time", { exact: true }).fill("18:30");
  await form.getByRole("checkbox", { name: PRODUCT }).check();
  await form.getByRole("button", { name: "Add a live" }).click();
  await expect(own.getByRole("status").filter({ hasText: "Live added." })).toBeVisible();

  const row = own.locator("[data-live]");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(TITLE);
  await expect(row).toContainText("Planned");
  await expect(row).toContainText("YouTube");
  await expect(row).toContainText("1 product");
  await expect(row.locator("[data-live-reminders]")).toHaveAttribute("data-live-reminders", "0");
  await expect(row).toContainText("No reminders yet");

  // The app's API: planned, its start in the app's time zone.
  const [planned] = await lives(request);
  expect(planned).toMatchObject({ title: TITLE, status: "scheduled", started_at: null, platform: "youtube", platform_name: "YouTube", product_count: 1, reminded: false });
  liveId = planned!.id;
  offset = Date.parse(`${day}T18:30:00Z`) - Date.parse(planned!.starts_at);
});

test("the app's API: YouTube's player built from the link, the product, and a guest can't ask to be reminded", async ({ request }) => {
  const one = await live(request);
  expect(one.embed_url).toBe(`https://www.youtube.com/embed/${VIDEO}?playsinline=1`);
  expect(one.watch_url).toBe(`https://www.youtube.com/watch?v=${VIDEO}`);
  expect(one.signed_in).toBe(false);
  expect(one.pinned_product).toBeNull();
  expect(one.products.map((p) => p.name)).toEqual([PRODUCT]);
  productId = one.products[0]!.id;

  const remind = await request.post(`${api}/me/lives/${liveId}/reminder?platform=android`, { headers });
  expect(remind.status()).toBe(401);
  const missing = await request.get(`${api}/store/lives/999999?platform=android`, { headers });
  expect(missing.status()).toBe(404);
  expect(await missing.json()).toMatchObject({ code: "not_found", message: "Live not found." });
});

test("moved to 10 minutes from now it is ready; Go live puts it live, the owner shows the product, the app sees it, then ends the live", async ({ request }) => {
  await own.goto("/studio/project/catalog/lives");
  await own.locator(`[data-live="${liveId}"]`).getByRole("button", { name: "Edit" }).click();
  const sheet = own.getByRole("dialog");
  const soon = local(Date.now() + 10 * 60_000);
  await sheet.getByLabel("Day", { exact: true }).fill(soon.date);
  await sheet.getByLabel("Time", { exact: true }).fill(soon.time);
  await sheet.getByRole("button", { name: "Save the live" }).click();
  await expect(own.getByRole("status").filter({ hasText: "Live saved." })).toBeVisible();

  // Ready: its panel with Go live; still planned in the app until the owner presses it.
  await own.goto("/studio/project/catalog/lives");
  const control = own.locator(`[data-live-control="${liveId}"]`);
  await expect(control).toBeVisible();
  await expect(control).toHaveAttribute("data-live-ready", "");
  await expect(control).toContainText("Ready to go live");
  await expect(control.locator(`[data-live-product="${productId}"]`)).toContainText(PRODUCT);
  expect((await lives(request))[0]).toMatchObject({ id: liveId, status: "scheduled", started_at: null });

  await control.getByRole("button", { name: "Go live" }).click();
  await expect(control).toContainText("On now");
  await expect(control).not.toHaveAttribute("data-live-ready");
  const [started] = await lives(request);
  expect(started).toMatchObject({ id: liveId, status: "live" });
  expect(Date.now() - Date.parse(started!.started_at!)).toBeLessThan(5 * 60_000);

  await control.getByRole("button", { name: `Show ${PRODUCT} now` }).click();
  const product = control.locator(`[data-live-product="${productId}"]`);
  await expect(product).toContainText("Now showing");
  await expect(product.getByRole("button", { name: "Stop showing" })).toBeVisible();
  const on = await live(request);
  expect(on.status).toBe("live");
  expect(on.pinned_product).toMatchObject({ id: productId, name: PRODUCT });

  await control.getByRole("button", { name: "End the live" }).click();
  await expect(own.locator(`[data-live-control="${liveId}"]`)).toHaveCount(0);
  const past = own.locator(`[data-live="${liveId}"]`);
  await expect(past).toContainText("Ended");
  const ended = await live(request);
  expect(ended.status).toBe("ended");
  expect(ended.pinned_product).toBeNull();
  // Its products stay for the app's "This live has ended".
  expect(ended.products.map((p) => p.id)).toEqual([productId]);
  expect(problems).toEqual([]);
});

test("a planned live cancelled: the app sees it cancelled, its products still there", async ({ request }) => {
  await own.goto("/studio/project/catalog/lives");
  await own.getByRole("button", { name: "Add a live" }).first().click();
  const sheet = own.getByRole("dialog");
  await sheet.getByLabel("Title").fill("Summer roses live");
  await sheet.getByLabel("Link to the live or video").fill(`https://youtu.be/${VIDEO}`);
  await expect(sheet.locator("[data-live-platform]")).toContainText("Plays from YouTube");
  const later = local(Date.now() + 2 * 86_400_000);
  await sheet.getByLabel("Day", { exact: true }).fill(later.date);
  await sheet.getByLabel("Time", { exact: true }).fill(later.time);
  await sheet.getByRole("checkbox", { name: PRODUCT }).check();
  await sheet.getByRole("button", { name: "Add a live" }).click();
  await expect(own.getByRole("status").filter({ hasText: "Live added." })).toBeVisible();
  const summer = (await lives(request)).find((l) => l.title === "Summer roses live")!;
  expect(summer).toMatchObject({ status: "scheduled", started_at: null });

  await own.goto("/studio/project/catalog/lives");
  const row = own.locator(`[data-live="${summer.id}"]`);
  await expect(row).toContainText("Planned");
  await row.getByRole("button", { name: "Cancel the live" }).click();
  await expect(own.locator(`[data-live="${summer.id}"]`)).toContainText("Cancelled");
  const res = await request.get(`${api}/store/lives/${summer.id}?platform=android`, { headers });
  expect(res.status()).toBe(200);
  const cancelled = (await res.json()) as Live;
  expect(cancelled).toMatchObject({ status: "cancelled", started_at: null, pinned_product: null });
  expect(cancelled.products.map((p) => p.id)).toEqual([productId]);
  expect(problems).toEqual([]);
});
