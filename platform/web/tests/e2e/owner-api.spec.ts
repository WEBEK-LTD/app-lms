import { createHmac } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import path from "node:path";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { solidPng } from "./png";

/**
 * 58 Yallapp Business, the owners' own app, through the Owner API
 * (docs/api/owner.yaml): a shop, an academy and an events app set up on the
 * dashboard; the owner signs in on a phone with the dashboard's account,
 * reads today's numbers, completes a paid order (and its push reached the
 * phone), checks a ticket in at the door, adds a lesson, sends a
 * notification to the app's users, sees the phone on Dashboard › Your
 * phones, and signs out.
 */
test.describe.configure({ mode: "serial" });
// Its own address, so the sign-up and sign-in limits per IP don't reach the other specs.
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.158" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const client = { name: "Selin Arslan", email: `selin-${suffix}@academy.test`, password: "selin-strong-password-1" };
const owner = `${E2E.baseURL}/api/owner/v1`;
let own: Page;
let admin: Page;
let shopApi = "";
let academyApi = "";
let eventsApi = "";
let shopId = "";
let academyId = "";
let eventsId = "";
let courseId = 0;
let topicId = 0;
let access = "";
let refresh = "";
let deviceId = "";
let customer: Record<string, string> = {};
const codes = new Map<string, string>();
const payments = new Map<string, { callbackUrl: string; basketId: string; price: string }>();
let otp: Server;
let iyzico: Server;

const appIdOf = (api: string) => api.split("/").pop()!;
// The app sends the phone's language with every request (it decides the API's words when the person chose none).
const bearer = () => ({ authorization: `Bearer ${access}`, "accept-language": "en-GB" });

async function setUpApp(kind: string, website: string | null) {
  if (website) await own.getByText(website).click();
  await own.getByRole("button", { name: "Save & continue" }).click();
  await expect(own.getByRole("heading", { name: "Branding" })).toBeVisible();
  await own.getByLabel("App name").fill(kind);
  await own.getByLabel("Name under the app icon").fill(kind.split(" ")[1]!);
  await own.locator("#upload-icon").setInputFiles({ name: "icon.png", mimeType: "image/png", buffer: solidPng(1024, 1024, [40, 90, 200]) });
  await expect(own.getByText("Replace file")).toBeVisible();
  await own.getByRole("button", { name: "Save & continue" }).click();
  await expect(own.getByLabel("Android package name")).toBeVisible();
  await own.goto("/dashboard/setup?step=website");
  return (await own.locator("code").filter({ hasText: "/api/app/" }).textContent())!.trim();
}

/** 64 The 63 test's student, for the next one. */
let monaHeaders: Record<string, string> = {};

async function signInCustomer(request: APIRequestContext, api: string, phone: string, name = "Mona Adel"): Promise<Record<string, string>> {
  const device = { id: `install-${phone}-${suffix}`, platform: "android", name: "Pixel 8", app_version: "1.0.0" };
  const requested = await request.post(`${api}/auth/otp/request`, { data: { country_code: "+90", phone } });
  expect(requested.status()).toBe(200);
  const { request_id } = (await requested.json()) as { request_id: string };
  const e164 = `+90${phone.replace(/\s/g, "")}`;
  await expect.poll(() => codes.get(e164)).toBeTruthy();
  const verified = (await (await request.post(`${api}/auth/otp/verify`, { data: { request_id, code: codes.get(e164), device } })).json()) as { signup_token?: string; access_token?: string };
  if (verified.access_token) return { authorization: `Bearer ${verified.access_token}` };
  const registered = await request.post(`${api}/auth/register`, { data: { signup_token: verified.signup_token, name, device } });
  expect(registered.status()).toBe(201);
  return { authorization: `Bearer ${((await registered.json()) as { access_token: string }).access_token}` };
}

async function ownerPushes(): Promise<{ to: string[]; message: { title: string; body: string; data: Record<string, string> } }[]> {
  const dir = path.resolve(E2E.ownerPushDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  return Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8"))));
}

test.beforeAll(async ({ browser }) => {
  // Sign-in codes for the app's customers, as in hosted-api.spec.ts.
  otp = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk: Buffer) => (body += chunk.toString()));
    request.on("end", () => {
      if (request.headers["x-yallapp-signature"] !== `sha256=${createHmac("sha256", E2E.otpWebhookSecret).update(body).digest("base64url")}`) return void response.writeHead(401).end();
      const { phone, code } = JSON.parse(body) as { phone: string; code: string };
      codes.set(phone, code);
      response.writeHead(204).end();
    });
  });
  await new Promise<void>((resolve) => otp.listen(E2E.otpWebhookPort, resolve));
  // A fake iyzico, as in catalog.spec.ts.
  const base = `http://localhost:${E2E.iyzicoPort}`;
  iyzico = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk: Buffer) => (body += chunk.toString()));
    request.on("end", () => {
      const url = new URL(request.url ?? "/", base);
      const send = (json: unknown) => response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(json));
      if (url.pathname === "/payment/bin/check") return send({ status: "success" });
      if (url.pathname.endsWith("/checkoutform/initialize/auth/ecom")) {
        const input = JSON.parse(body) as { callbackUrl: string; basketId: string; price: string };
        const token = `iyzi-o-${payments.size + 1}`;
        payments.set(token, input);
        return send({ status: "success", token, paymentPageUrl: `${base}/pay?token=${token}` });
      }
      if (url.pathname.endsWith("/checkoutform/auth/ecom/detail")) {
        const { token } = JSON.parse(body) as { token: string };
        const payment = payments.get(token)!;
        return send({ status: "success", paymentStatus: "SUCCESS", paymentId: "958", paidPrice: Number(payment.price), basketId: payment.basketId });
      }
      if (url.pathname === "/pay") {
        const token = url.searchParams.get("token")!;
        return void response
          .writeHead(200, { "content-type": "text/html" })
          .end(`<!doctype html><title>iyzico</title><form method="post" action="${payments.get(token)!.callbackUrl}"><input type="hidden" name="token" value="${token}"><button>Pay with test card</button></form>`);
      }
      response.writeHead(404).end();
    });
  });
  await new Promise<void>((resolve) => iyzico.listen(E2E.iyzicoPort, resolve));

  own = await browser.newPage({ extraHTTPHeaders });
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 01 58");
  await own.getByLabel("Your website (optional)").fill(`https://selin-${suffix}.academy.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.ownerApiAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  await admin.goto(`/admin?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: `Activate ${client.name}` }).click();
  await admin.getByRole("complementary").getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status")).toContainText("Activated");
});

test.afterAll(async () => {
  await own.close();
  await admin.close();
  await new Promise((resolve) => otp.close(resolve));
  await new Promise((resolve) => iyzico.close(resolve));
});

test("the owner runs a shop, an academy and an events app with a free ticket", async () => {
  await own.goto("/dashboard/app-type");
  await own.getByText("Store", { exact: true }).click();
  await own.getByRole("button", { name: "Continue" }).click();
  shopApi = await setUpApp("Selin Shop", "I don't have a website");
  shopId = appIdOf(shopApi);
  // 132.120 Payments have one page.
  await own.goto("/dashboard/payments");
  // 132.180 Nothing connected yet: the gateway's keys open from its row.
  await own.getByRole("region", { name: "Card payments" }).getByRole("button", { name: "Connect", exact: true }).click();
  await own.getByLabel("API key").fill("sandbox-api-key");
  await own.getByLabel("Secret key").fill("sandbox-secret-key");
  await own.getByText("Sandbox keys").click();
  await own.getByRole("button", { name: "Save keys" }).click();
  await expect(own.getByText("iyzico keys saved.")).toBeVisible();
  await own.goto("/dashboard/catalog/new");
  await own.getByLabel("Name", { exact: true }).fill("Tea set");
  await own.getByLabel("Price (TRY)", { exact: true }).fill("450");
  await own.getByLabel("Stock").fill("5");
  await own.getByRole("button", { name: "Add product" }).click();
  await expect(own.getByRole("status").filter({ hasText: "Saved" })).toContainText("Saved “Tea set”.");

  await own.goto("/dashboard/app-type?new=1");
  await own.getByText("Academy", { exact: true }).click();
  await own.getByRole("button", { name: "Add the app" }).click();
  await expect(own).toHaveURL(/\/dashboard\/setup\?step=website$/);
  academyApi = await setUpApp("Selin Academy", "I don't have a website");
  academyId = appIdOf(academyApi);
  await own.getByRole("link", { name: "Courses", exact: true }).click();
  const add = own.getByRole("region", { name: "Add a course" });
  await add.getByLabel("Title").fill("Turkish for Beginners");
  await add.getByLabel("Description").fill("Speak from day one.");
  await add.getByRole("button", { name: "Add course" }).click();
  await expect(own.getByRole("heading", { level: 1, name: "Turkish for Beginners" })).toBeVisible();
  courseId = Number(new URL(own.url()).pathname.split("/").pop());
  // 132.14 The curriculum's tab.
  await own.getByRole("tab", { name: /^Curriculum/ }).click();
  const curriculum = own.getByRole("region", { name: "Sections and lessons" });
  await curriculum.getByLabel("New section").fill("Hello");
  await curriculum.getByRole("button", { name: "Add section" }).click();
  await expect(curriculum.getByRole("heading", { name: "Hello" })).toBeVisible();

  await own.goto("/dashboard/app-type?new=1");
  await own.getByText("Events & tickets", { exact: true }).click();
  await own.getByRole("button", { name: "Add the app" }).click();
  await expect(own).toHaveURL(/\/dashboard\/setup\?step=website$/);
  eventsApi = await setUpApp("Selin Events", null);
  eventsId = appIdOf(eventsApi);
  await own.getByRole("link", { name: "Events", exact: true }).click();
  await own.getByRole("link", { name: "Add an event" }).click();
  const soon = (hours: number) => new Date(Date.now() + hours * 3_600_000 + 3 * 3_600_000).toISOString().slice(0, 16);
  await own.getByLabel("Title").fill("Language Café");
  await own.getByLabel("Description").fill("Practise Turkish over tea.");
  await own.getByLabel("Starts").fill(soon(1));
  await own.getByLabel("Ends").fill(soon(3));
  await own.getByLabel("Venue").fill("Studio 2");
  await own.getByLabel("Address").fill("Moda Cd. 120, Kadıköy");
  await own.getByRole("button", { name: "Publish" }).click();
  await expect(own.getByRole("status")).toContainText("Saved.");
  const types = own.getByRole("region", { name: "Ticket types" });
  await types.getByLabel("Ticket name").fill("Free seat");
  await types.getByLabel("Price (TRY)").fill("0");
  await types.getByLabel("How many").fill("20");
  await types.getByLabel("Most per person").fill("2");
  await types.getByRole("button", { name: "Add ticket type" }).click();
  await expect(types.getByText("Added “Free seat”.")).toBeVisible();

  // The team activates the two new apps, each on its own plan.
  await admin.goto(`/admin/clients?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: client.name, exact: true }).click();
  await admin.waitForURL(/\/admin\/clients\/[0-9a-f-]{36}$/);
  for (const name of ["Selin Academy", "Selin Events"]) {
    // Each app's card shows its panel.
    await admin.getByRole("button", { name: new RegExp(`^${name}`) }).click();
    await admin.getByRole("region", { name }).getByRole("region", { name: "Plan and license" }).getByRole("button", { name: "Activate & send license" }).click();
    await expect(admin.getByRole("status")).toContainText("Activated");
  }
});

test("Yallapp Business signs in with the dashboard's account and registers its push token", async ({ request }) => {
  const wrong = await request.post(`${owner}/auth/sign-in`, { data: { email: client.email, password: "not-it", device: { name: "Pixel 8", platform: "android" } }, headers: { "accept-language": "tr" } });
  expect(wrong.status()).toBe(401);
  expect(await wrong.json()).toEqual({ code: "invalid_credentials", message: "E-posta veya şifre hatalı." });
  // Yallapp's own team uses the website.
  const staff = await request.post(`${owner}/auth/sign-in`, { data: { email: E2E.ownerApiAdminEmail, password: E2E.adminPassword, device: { name: "Pixel", platform: "android" } } });
  expect(staff.status()).toBe(403);
  expect(await staff.json()).toMatchObject({ code: "use_website" });

  const signedIn = await request.post(`${owner}/auth/sign-in`, { data: { email: client.email, password: client.password, device: { name: "Selin's Pixel", platform: "android", app_version: "1.0.0" } } });
  expect(signedIn.status()).toBe(200);
  const session = (await signedIn.json()) as { access_token: string; refresh_token: string; device_id: string; account_state: string };
  expect(session.account_state).toBe("active");
  ({ access_token: access, refresh_token: refresh, device_id: deviceId } = session);
  expect((await request.put(`${owner}/me/push-token`, { headers: bearer(), data: { token: `fcm-owner-${suffix}` } })).status()).toBe(204);

  const me = await (await request.get(`${owner}/me`, { headers: bearer() })).json();
  expect(me).toMatchObject({ user: { email: client.email }, account: { state: "active" } });
  expect(me.apps.map((a: { id: string; name: string; features: Record<string, boolean> }) => [a.name, a.features.products, a.features.courses, a.features.check_in])).toEqual([
    ["Selin Shop", true, false, false],
    ["Selin Academy", false, true, false],
    ["Selin Events", false, false, true],
  ]);
  // Another client's app, or one that doesn't exist: not found.
  const stranger = await request.get(`${owner}/apps/3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f/today`, { headers: bearer() });
  expect(stranger.status()).toBe(404);
  // A refresh gives a new pair; the old refresh token stops working.
  const renewed = await request.post(`${owner}/auth/refresh`, { data: { refresh_token: refresh } });
  expect(renewed.status()).toBe(200);
  const next = (await renewed.json()) as { access_token: string; refresh_token: string };
  expect((await request.post(`${owner}/auth/refresh`, { data: { refresh_token: refresh } })).status()).toBe(401);
  ({ access_token: access, refresh_token: refresh } = next);
});

test("a customer buys in the shop; the owner's phone hears of it, sees today and completes the order", async ({ request, page }) => {
  customer = await signInCustomer(request, shopApi, "532 765 01 58");
  const products = await (await request.get(`${shopApi}/store/products`)).json();
  const link = await request.post(`${shopApi}/store/checkout-link?platform=android`, { headers: customer, data: { lines: [{ product_id: products.items[0].id, quantity: 1 }] } });
  expect(link.status()).toBe(200);
  await page.goto(((await link.json()) as { url: string }).url);
  await page.getByLabel("Full name").fill("Mona Adel");
  await page.getByLabel("Mobile number").fill("0532 765 01 58");
  await page.getByLabel("Email").fill(`mona-${suffix}@example.com`);
  await page.getByLabel("City").fill("Istanbul");
  await page.getByLabel("Address").fill("Moda Cd. 12");
  await page.getByRole("button", { name: "Pay ₺450" }).click();
  await page.getByRole("button", { name: "Pay with test card" }).click();
  await expect(page.getByRole("heading", { name: "Thank you!" })).toBeVisible();

  await expect.poll(async () => (await ownerPushes()).filter((p) => p.to.includes(deviceId) && p.message.data.kind === "new_order").length).toBe(1);
  const push = (await ownerPushes()).find((p) => p.to.includes(deviceId) && p.message.data.kind === "new_order")!;
  expect(push.message).toMatchObject({ body: "Selin Shop: ₺450", data: { type: "owner", app_id: shopId } });

  const today = await (await request.get(`${owner}/apps/${shopId}/today`, { headers: bearer() })).json();
  expect(today).toMatchObject({ sales: [{ amount_cents: 45000, currency: "TRY", formatted: "₺450" }], counts: { orders: 1 } });
  expect(today.needs_you).toContainEqual(expect.objectContaining({ kind: "orders_in_progress", count: 1 }));

  const orders = await (await request.get(`${owner}/apps/${shopId}/orders`, { headers: bearer() })).json();
  expect(orders).toMatchObject({ total: 1, items: [{ status: "processing", next_statuses: ["completed", "cancelled"], lines: [{ name: "Tea set" }], customer: { name: "Mona Adel" } }] });
  const orderId = orders.items[0].id as number;
  expect(Number(push.message.data.order_id)).toBe(orderId);
  // 132 Who ordered, where it goes and what the total is made of, as the payment page took them.
  const detail = await (await request.get(`${owner}/apps/${shopId}/orders/${orderId}`, { headers: bearer() })).json();
  expect(detail).toMatchObject({
    customer: { name: "Mona Adel", phone: "+905327650158", email: `mona-${suffix}@example.com`, city: "Istanbul", address: "Moda Cd. 12", source: "checkout" },
    deliver_to: { person: "customer", name: "Mona Adel", address: "Moda Cd. 12", city: "Istanbul" },
    lines: [{ product_id: products.items[0].id, name: "Tea set", quantity: 1, total: { amount_cents: 45000 }, flash_sale: null }],
    amounts: { subtotal: { amount_cents: 45000 }, discount: null, total: { amount_cents: 45000, formatted: "₺450" } },
  });
  // The order is the shop's only: through another app, or an app that isn't the owner's, it isn't found.
  expect((await request.get(`${owner}/apps/${academyId}/orders/${orderId}`, { headers: bearer() })).status()).toBe(404);
  const elsewhere = await request.get(`${owner}/apps/3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f/orders/${orderId}`, { headers: bearer() });
  expect(elsewhere.status()).toBe(404);
  expect(await elsewhere.text()).not.toContain("Mona");
  // 132 Its delivery in stages: shipped with the courier, postponed with why (the team's note stays the team's), then delivered.
  expect(detail).toMatchObject({ stage: null, stage_history: [], next_stages: ["preparing", "shipped", "postponed", "delivered"] });
  const shipped = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/stage`, { headers: bearer(), data: { stage: "shipped", courier_name: "Ali", courier_phone: "+90 532 000 11 22" } });
  expect(shipped.status()).toBe(200);
  expect(await shipped.json()).toMatchObject({ status: "processing", stage: { stage: "shipped", by: "Selin Arslan", courier: { name: "Ali" } }, next_stages: ["delivered", "postponed", "failed"] });
  const tomorrow = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(Date.now() + 86_400_000));
  const postponed = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/stage`, { headers: bearer(), data: { stage: "postponed", reason: "weather", note: "Storm on the coast road", date: tomorrow } });
  expect(postponed.status()).toBe(200);
  expect(await postponed.json()).toMatchObject({ stage: { stage: "postponed", reason: { code: "weather" }, note: "Storm on the coast road", date: tomorrow }, delivery: { date: tomorrow } });
  const followed = await request.get(`${shopApi}/me/orders/${orderId}`, { headers: customer });
  expect(await followed.json()).toMatchObject({ status: "processing", stage: { code: "postponed", reason: "Because of the weather", date: tomorrow } });
  expect(JSON.stringify(await followed.json())).not.toContain("Storm");
  const done = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/stage`, { headers: bearer(), data: { stage: "delivered" } });
  expect(done.status()).toBe(200);
  expect(await done.json()).toMatchObject({ status: "completed", next_statuses: [], next_stages: [], refund: { refundable: true } });
  // Delivered can't go back to shipped.
  const back = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/stage`, { headers: bearer(), data: { stage: "shipped" } });
  expect(back.status()).toBe(409);
  expect(await back.json()).toMatchObject({ code: "invalid_stage" });
  // A delivered order owes nothing back.
  expect(await done.json()).toMatchObject({ refund_due: null });
  const owed = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/refund-done`, { headers: bearer() });
  expect(owed.status()).toBe(409);
  expect(await owed.json()).toMatchObject({ code: "no_refund_due" });
  const again = await request.post(`${owner}/apps/${shopId}/orders/${orderId}/status`, { headers: bearer(), data: { status: "cancelled" } });
  expect(again.status()).toBe(409);
  // The customer's app shows it completed too: the same order in the same store.
  expect((await (await request.get(`${shopApi}/me/orders/${orderId}`, { headers: customer })).json()).status).toBe("completed");
});

test("the door checks a ticket in once from the phone", async ({ request }) => {
  const visitor = await signInCustomer(request, eventsApi, "533 111 01 58");
  const list = await (await request.get(`${eventsApi}/events`)).json();
  const event = list.items[0] as { id: number };
  const detail = await (await request.get(`${eventsApi}/events/${event.id}?platform=android`)).json();
  const taken = await request.post(`${eventsApi}/events/${event.id}/register`, { headers: visitor, data: { ticket_type_id: detail.ticket_types[0].id, quantity: 1, attendee_names: ["Ali Adel"] } });
  expect(taken.status()).toBe(201);
  const tickets = (await (await request.get(`${eventsApi}/me/tickets`, { headers: visitor })).json()) as { items: { qr_payload: string }[] };
  const code = tickets.items[0]!.qr_payload;

  const events = await (await request.get(`${owner}/apps/${eventsId}/events`, { headers: bearer() })).json();
  expect(events.items[0]).toMatchObject({ id: event.id, title: "Language Café", tickets: { valid: 1, used: 0 } });
  const first = await (await request.post(`${owner}/apps/${eventsId}/check-in`, { headers: bearer(), data: { code, event_id: event.id } })).json();
  expect(first).toMatchObject({ outcome: "admitted", admitted: true, ticket: { holder_name: "Ali Adel", event_title: "Language Café" } });
  const second = await (await request.post(`${owner}/apps/${eventsId}/check-in`, { headers: { ...bearer(), "accept-language": "ar" }, data: { code } })).json();
  expect(second).toMatchObject({ outcome: "used", admitted: false });
  // The shop has no door.
  expect((await request.post(`${owner}/apps/${shopId}/check-in`, { headers: bearer(), data: { code } })).status()).toBe(404);
});

test("the owner adds a lesson from the phone, and the app has it", async ({ request }) => {
  const courses = await (await request.get(`${owner}/apps/${academyId}/courses`, { headers: bearer() })).json();
  expect(courses.items[0]).toMatchObject({ id: courseId, published: true, students: 0, topics: [{ title: "Hello", lessons: [] }] });
  topicId = courses.items[0].topics[0].id;
  const refused = await request.post(`${owner}/apps/${academyId}/courses/${courseId}/topics/${topicId}/lessons`, { headers: bearer(), data: { title: "Greetings" } });
  expect(refused.status()).toBe(400);
  expect(await refused.json()).toMatchObject({ errors: { text: "Add a video address or some text." } });
  const added = await request.post(`${owner}/apps/${academyId}/courses/${courseId}/topics/${topicId}/lessons`, {
    headers: bearer(),
    data: { title: "Greetings", video_url: "https://www.youtube.com/watch?v=abc123", duration_minutes: 8, preview: true },
  });
  expect(added.status()).toBe(201);
  expect(await added.json()).toMatchObject({ topics: [{ lessons: [{ title: "Greetings", video: "link", duration_minutes: 8, preview: true }] }] });
  const curriculum = await (await request.get(`${academyApi}/courses/${courseId}/curriculum`)).json();
  expect(curriculum.topics[0].items[0]).toMatchObject({ title: "Greetings", preview: true });
});

test("63 a student asks and reviews; the owner's phone hears of it, answers and replies; the dashboard shows them", async ({ request }) => {
  const student = await signInCustomer(request, academyApi, "534 222 01 58");
  monaHeaders = student;
  const config = await (await request.get(`${academyApi}/config?platform=android&app_version=1.0.0`)).json();
  expect(config.features).toMatchObject({ reviews: true, qna: true });
  // Only students of the course ask.
  expect((await request.post(`${academyApi}/courses/${courseId}/questions`, { headers: student, data: { text: "Is there homework?" } })).status()).toBe(403);
  expect((await request.post(`${academyApi}/courses/${courseId}/enroll`, { headers: student })).status()).toBe(200);
  const asked = await request.post(`${academyApi}/courses/${courseId}/questions`, { headers: student, data: { text: "Is there homework?" } });
  expect(asked.status()).toBe(201);
  const questionId = ((await asked.json()) as { id: number }).id;
  const reviewed = await request.put(`${academyApi}/courses/${courseId}/reviews/mine`, { headers: student, data: { rating: 4, text: "Clear and friendly." } });
  expect(await reviewed.json()).toMatchObject({ rating: 4, status: "approved", reply: null });

  // The owner's phone hears of both.
  await expect.poll(async () => (await ownerPushes()).filter((p) => p.to.includes(deviceId) && p.message.data.question_id === String(questionId)).length).toBe(1);
  const pushes = (await ownerPushes()).filter((p) => p.to.includes(deviceId));
  expect(pushes.find((p) => p.message.data.question_id === String(questionId))!.message).toMatchObject({ title: "New question in Turkish for Beginners", data: { kind: "new_message", app_id: academyId } });
  await expect.poll(async () => (await ownerPushes()).some((p) => p.to.includes(deviceId) && p.message.data.kind === "new_review" && p.message.data.app_id === academyId)).toBe(true);

  const me = await (await request.get(`${owner}/me`, { headers: bearer() })).json();
  expect(me.apps.find((a: { id: string }) => a.id === academyId).features).toMatchObject({ questions: true, reviews: true });
  const today = await (await request.get(`${owner}/apps/${academyId}/today`, { headers: bearer() })).json();
  expect(today.needs_you).toContainEqual(expect.objectContaining({ kind: "questions_to_answer", count: 1, title: "1 course question to answer" }));
  const questions = await (await request.get(`${owner}/apps/${academyId}/questions?status=open`, { headers: bearer() })).json();
  expect(questions).toMatchObject({ open: 1, items: [{ id: questionId, course_title: "Turkish for Beginners", person: "Mona Adel", text: "Is there homework?" }] });
  const answered = await request.post(`${owner}/apps/${academyId}/questions/${questionId}/answers`, { headers: bearer(), data: { text: "A short one after each lesson." } });
  expect(answered.status()).toBe(201);
  // The student reads it under the question, in the business's name, and was told.
  const thread = await (await request.get(`${academyApi}/questions/${questionId}`, { headers: student })).json();
  expect(thread).toMatchObject({ answer_count: 1, answers: [{ text: "A short one after each lesson.", author: { instructor: true }, mine: false }] });
  const inbox = await (await request.get(`${academyApi}/me/notifications`, { headers: student })).json();
  expect(inbox.items.map((n: { title: string }) => n.title)).toContain("Your question was answered");

  const reviews = await (await request.get(`${owner}/apps/${academyId}/reviews`, { headers: bearer() })).json();
  expect(reviews).toMatchObject({ rating: 4, rating_count: 1, items: [{ person: "Mona Adel", rating: 4, hidden: false }] });
  const reviewId = reviews.items[0].id as number;
  const replied = await request.put(`${owner}/apps/${academyId}/reviews/${reviewId}/reply`, { headers: bearer(), data: { text: "Thank you, Mona!" } });
  expect(await replied.json()).toMatchObject({ reply: { text: "Thank you, Mona!" } });
  expect(await (await request.get(`${academyApi}/courses/${courseId}/reviews`)).json()).toMatchObject({ items: [{ text: "Clear and friendly.", reply: { text: "Thank you, Mona!" } }], summary: { rating: 4, rating_count: 1 } });

  // The dashboard: Questions (answered now), Reviews with the reply; hiding it takes it out of the app.
  await own.goto(`/dashboard/open/${academyId}?to=questions`);
  await expect(own.getByRole("heading", { level: 1, name: "Questions" })).toBeVisible();
  await expect(own.getByText("No questions here yet.")).toBeVisible();
  await own.getByRole("link", { name: "Answered" }).click();
  await own.getByTestId("course-questions").getByText("Is there homework?").click();
  await expect(own.getByTestId("question-thread")).toContainText("A short one after each lesson.");
  await own.getByLabel("Your answer").fill("And the answers are in lesson 2.");
  await own.getByRole("button", { name: "Send answer" }).click();
  await expect(own.getByText("Your answer is in the app. The student was told.")).toBeVisible();
  await own.goto("/dashboard/courses/reviews");
  await expect(own.getByTestId("reviews-average")).toContainText("4 out of 5 from 1 review");
  await expect(own.getByTestId("course-reviews")).toContainText("Thank you, Mona!");
  await own.getByRole("button", { name: "Hide the review of Mona Adel" }).click();
  await expect(own.getByTestId("course-reviews")).toContainText("Hidden from others");
  expect(await (await request.get(`${academyApi}/courses/${courseId}/reviews`)).json()).toMatchObject({ total: 0, summary: { rating_count: 0 } });
  expect(await (await request.get(`${academyApi}/courses/${courseId}/reviews`, { headers: student })).json()).toMatchObject({ mine: { status: "hidden" } });
  await own.getByRole("button", { name: "Show again the review of Mona Adel" }).click();
  await expect(own.getByTestId("course-reviews")).not.toContainText("Hidden from others");
});

test("64 the business hides a question and a student's answer: their authors still see them, others don't", async ({ request }) => {
  const mona = monaHeaders;
  const kerem = await signInCustomer(request, academyApi, "534 222 01 59", "Kerem");
  expect((await request.post(`${academyApi}/courses/${courseId}/enroll`, { headers: kerem })).status()).toBe(200);
  const spam = ((await (await request.post(`${academyApi}/courses/${courseId}/questions`, { headers: kerem, data: { text: "Cheap followers here!" } })).json()) as { id: number }).id;
  const first = ((await (await request.get(`${academyApi}/courses/${courseId}/questions`, { headers: mona })).json()) as { items: { id: number; text: string }[] }).items.find((q) => q.text === "Is there homework?")!;
  const rude = await request.post(`${academyApi}/questions/${first.id}/answers`, { headers: kerem, data: { text: "Rude words" } });
  expect(rude.status()).toBe(201);
  // 60.14: the push names the business it is about.
  await expect.poll(async () => (await ownerPushes()).some((p) => p.to.includes(deviceId) && p.message.data.question_id === String(spam) && !!p.message.data.business_id)).toBe(true);

  // The dashboard hides the question and the answer.
  await own.goto(`/dashboard/open/${academyId}?to=questions`);
  await own.getByTestId("course-questions").getByText("Cheap followers here!").click();
  await own.getByRole("button", { name: "Hide the question" }).click();
  await expect(own.getByTestId("question-thread")).toContainText("Hidden from others");
  await own.goto(`/dashboard/courses/questions/${first.id}`);
  await own.getByRole("button", { name: "Hide the answer of Kerem" }).click();
  await expect(own.getByTestId("question-thread").locator("[data-hidden]")).toContainText("Rude words");
  await own.goto("/dashboard/courses/questions?status=hidden");
  await expect(own.getByTestId("course-questions")).toContainText("Cheap followers here!");

  // Mona doesn't see either; Kerem sees both, told they're hidden.
  const forMona = await (await request.get(`${academyApi}/courses/${courseId}/questions`, { headers: mona })).json();
  expect(forMona.items.map((q: { id: number }) => q.id)).not.toContain(spam);
  expect((await request.get(`${academyApi}/questions/${spam}`, { headers: mona })).status()).toBe(404);
  const thread = await (await request.get(`${academyApi}/questions/${first.id}`, { headers: mona })).json();
  expect(thread.answers.map((a: { text: string }) => a.text)).not.toContain("Rude words");
  expect(thread.answer_count).toBe(thread.answers.length);
  expect(await (await request.get(`${academyApi}/questions/${spam}`, { headers: kerem })).json()).toMatchObject({ hidden: true, mine: true });
  const forKerem = await (await request.get(`${academyApi}/questions/${first.id}`, { headers: kerem })).json();
  expect(forKerem.answers).toContainEqual(expect.objectContaining({ text: "Rude words", hidden: true, mine: true }));

  // The owner's phone lists it with the hidden ones and shows it again.
  const hidden = await (await request.get(`${owner}/apps/${academyId}/questions?status=hidden`, { headers: bearer() })).json();
  expect(hidden).toMatchObject({ total: 1, items: [{ id: spam, hidden: true }] });
  const shown = await request.patch(`${owner}/apps/${academyId}/questions/${spam}`, { headers: bearer(), data: { hidden: false } });
  expect(await shown.json()).toMatchObject({ hidden: false });
  expect((await request.get(`${academyApi}/questions/${spam}`, { headers: mona })).status()).toBe(200);
  await own.goto("/dashboard/team");
  await expect(own.getByTestId("team-activity")).toContainText('Showed a question in "Turkish for Beginners" again');
  await expect(own.getByTestId("team-activity")).toContainText('Hid an answer in "Turkish for Beginners"');
});

test("the owner sends a notification to the app's users from the phone", async ({ request }) => {
  const sent = await request.post(`${owner}/apps/${shopId}/notifications`, { headers: bearer(), data: { title: "New tea sets", body: "Fresh from the kiln this week." } });
  expect(sent.status()).toBe(201);
  expect(await sent.json()).toMatchObject({ pushed: 0 });
  const inbox = await (await request.get(`${shopApi}/me/notifications`, { headers: customer })).json();
  expect(inbox.items.map((n: { title: string }) => n.title)).toContain("New tea sets");
  const listed = await (await request.get(`${owner}/apps/${shopId}/notifications`, { headers: bearer() })).json();
  expect(listed).toMatchObject({ push: false, items: [{ title: "New tea sets" }] });
});

test("132 Yallapp's team gives Prime as a gift from Admin, and takes it back", async ({ request }) => {
  const shopOf = async () => {
    const me = await (await request.get(`${owner}/me`, { headers: bearer() })).json();
    return me.apps.find((a: { id: string }) => a.id === shopId) as { features: { prime: boolean }; prime_gift: { until: string | null } | null };
  };
  expect(await shopOf()).toMatchObject({ features: { prime: false }, prime_gift: null });
  expect((await request.get(`${owner}/apps/${shopId}/prime/insights`, { headers: bearer() })).status()).toBe(404);

  await admin.goto(`/admin/clients?q=${encodeURIComponent(client.email)}`);
  await admin.getByRole("link", { name: client.name, exact: true }).click();
  await admin.waitForURL(/\/admin\/clients\/[0-9a-f-]{36}$/);
  await admin.getByRole("tab", { name: "Overview" }).click();
  const card = admin.getByRole("region", { name: "Prime as a gift" });
  await expect(card).toContainText("Selin Shop · No Prime");
  await card.getByLabel("App").selectOption({ label: "Selin Shop" });
  await card.getByLabel("Note for the team (optional)").fill("Launch week");
  await card.getByRole("button", { name: "Give Prime as a gift" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Prime given as a gift." })).toBeVisible();
  await expect(card).toContainText("Selin Shop · Prime as a gift until removed · Launch week");

  // The phone has Prime on the shop now, its plan untouched.
  expect(await shopOf()).toMatchObject({ features: { prime: true }, prime_gift: { until: null } });
  expect((await request.get(`${owner}/apps/${shopId}/prime/insights`, { headers: bearer() })).status()).toBe(200);
  await admin.goto("/admin/audit");
  await expect(admin.getByText("Prime given as a gift to Selin Shop until removed")).toBeVisible();

  await admin.goBack();
  await admin.getByRole("button", { name: "Remove the Prime gift of Selin Shop" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Prime gift removed." })).toBeVisible();
  expect(await shopOf()).toMatchObject({ features: { prime: false }, prime_gift: null });
});

test("the dashboard lists the phone and signs it out; the app signs out too", async ({ request }) => {
  await own.goto("/dashboard/phones");
  await expect(own.getByRole("heading", { name: "Your phones", level: 1 })).toBeVisible();
  const phone = own.locator(`[data-device="${deviceId}"]`);
  await expect(phone).toContainText("Selin's Pixel");
  await expect(phone).toContainText("Notifications on");
  // A second phone, signed out from the dashboard.
  const other = (await (await request.post(`${owner}/auth/sign-in`, { data: { email: client.email, password: client.password, device: { name: "Old iPhone", platform: "ios" } } })).json()) as {
    access_token: string;
    device_id: string;
  };
  await own.reload();
  // 132.178 A phone's Sign out is in its inspector, opened from its row.
  await own.locator(`[data-device="${other.device_id}"]`).getByRole("button", { name: /^Old iPhone/ }).click();
  await own.getByRole("region", { name: "Old iPhone" }).getByRole("button", { name: "Sign out Old iPhone" }).click();
  await expect(own.getByRole("status")).toContainText("Old iPhone is signed out.");
  expect((await request.get(`${owner}/me`, { headers: { authorization: `Bearer ${other.access_token}` } })).status()).toBe(401);

  expect((await request.post(`${owner}/auth/sign-out`, { headers: bearer() })).status()).toBe(204);
  const after = await request.get(`${owner}/me`, { headers: bearer() });
  expect(after.status()).toBe(401);
  expect(await after.json()).toMatchObject({ code: "invalid_token" });
  expect((await request.post(`${owner}/auth/refresh`, { data: { refresh_token: refresh } })).status()).toBe(401);
  await own.reload();
  await expect(own.getByText("No phones are signed in.")).toBeVisible();
});
