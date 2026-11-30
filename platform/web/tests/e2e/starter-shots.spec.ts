import { mkdirSync } from "node:fs";
import { test, type Page } from "@playwright/test";

/**
 * Yallapp Community's starter tutorials' screenshots (public/community/starter),
 * shot on a local production build: a new account made here, Yallapp's own
 * demos, and the dashboard; never a customer's data. Off unless
 * STARTER_SHOTS=1 (it writes files instead of checking anything):
 *   STARTER_SHOTS=1 npx playwright test tests/e2e/starter-shots.spec.ts
 */
test.skip(!process.env.STARTER_SHOTS, "Shoots the starter content's screenshots only when asked (STARTER_SHOTS=1).");
test.describe.configure({ mode: "serial" });

const OUT = "public/community/starter";
const suffix = Date.now().toString(36);
const client = { name: "Lina Starter", email: `starter-shots-${suffix}@starter.test`, password: "lina-starter-strong-password-1" };
let own: Page;

async function shot(page: Page, name: string) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test.beforeAll(async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  own = await browser.newPage({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": "203.0.113.231" } });
});

test.afterAll(async () => {
  await own.close();
});

test("start: from sign-up to a project", async () => {
  await own.goto("/sign-up");
  await shot(own, "start-sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("5551234567");
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await own.waitForURL(/\/start$/);
  await shot(own, "start-business");
  await own.goto("/start/food-delivery");
  await shot(own, "start-demo");
  await own.goto("/start/food-delivery/make?new=1");
  await shot(own, "start-make");
  await own.getByLabel("Your app's name").fill("Sofra Kitchen");
  await own.getByRole("button", { name: "Create my app" }).click();
  await own.waitForURL(/\/studio\/editor/);
  await own.waitForTimeout(1500);
  await shot(own, "start-editor");
  await own.goto("/studio/project");
  await shot(own, "start-project");
  await own.goto("/studio/project/setup?step=branding");
  await shot(own, "start-branding");
  await own.goto("/studio/project/builds");
  await shot(own, "start-builds");
});
