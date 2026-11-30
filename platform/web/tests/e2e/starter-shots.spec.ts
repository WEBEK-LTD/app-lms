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
  // Lazy pictures load once scrolled to: scroll through, back to the top, and wait for every picture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page
    .waitForFunction(() => [...document.images].every((i) => i.complete), undefined, { timeout: 10_000 })
    .catch(() => undefined);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 80 });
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

/** Each Studio demo: its page, a project made from it, the editor, the dashboard and its own pages (at most 14). */
test("each Studio kind: its demo, the editor and its dashboard pages", async () => {
  test.setTimeout(30 * 60_000);
  // The Studio kinds the tutorials cover (lib/demo/constants.ts DEMO_SLUGS), and one shop type.
  const slugs = ["food-delivery", "multi-vendor", "delivery", "rides", "taxi", "school", "teachers", "premium-academy", "travel", "flowers", "clothes"];
  const done: string[] = [];
  for (const slug of process.env.STARTER_KINDS ? process.env.STARTER_KINDS.split(",") : slugs) {
    await own.goto(`/start/${slug}/make?new=1`);
    const name = own.getByLabel("Your app's name");
    if (!(await name.isVisible().catch(() => false))) continue;
    await shot(own, `${slug}-demo`);
    await name.fill(`Starter ${slug}`.slice(0, 30));
    await own.getByRole("button", { name: "Create my app" }).click();
    await own.waitForURL(/\/(studio\/editor|dashboard)/, { timeout: 60_000 }).catch(() => undefined);
    if (!/\/studio\/editor/.test(own.url())) continue;
    await own.waitForTimeout(1500);
    await shot(own, `${slug}-editor`);
    await own.goto("/studio/project");
    await shot(own, `${slug}-project`);
    const pages = [...new Set(await own.locator('a[href^="/studio/project/"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href") ?? "")))]
      .map((h) => h.split(/[?#]/)[0]!)
      .filter((h) => /^\/studio\/project\/[a-z-]+$/.test(h) && !/\/(setup|builds|account|license|languages|analytics|preview|media|stories|notifications|integrations|app-sign-in|command-palette|market|chat|protection|stability|publishing|screens|addons|invoices|in-app-purchases)$/.test(h));
    // Each kind's own pages that the overview doesn't link.
    const extra: Record<string, string[]> = {
      school: ["school/checkin", "school/people", "school/classes", "school/attendance", "school/fees", "school/homework", "school/bus", "school/staff", "school/grades"],
      travel: ["travel/hotels", "travel/flights", "travel/bookings", "travel/settings"],
      "multi-vendor": ["market/joining", "market/offers", "market/orders", "market/statements", "market/complaints", "market/settings"],
    };
    pages.push(...(extra[slug] ?? []).map((p) => `/studio/project/${p}`));
    for (const path of [...new Set(pages)].slice(0, 24)) {
      await own.goto(path);
      await shot(own, `${slug}-${path.replace("/studio/project/", "").replaceAll("/", "-")}`);
    }
    done.push(slug);
  }
  test.info().annotations.push({ type: "kinds", description: done.join(", ") });
});

/** Card payments (a regular store), the WordPress connection step, and Studio Market. */
test("payments, WordPress and Studio Market", async () => {
  await own.goto("/studio/project/payments");
  // A shop's first visit asks the owner to agree that the shop is theirs (shot on its own, clothes-project).
  const agree = own.getByRole("button", { name: "I read it and agree" });
  if (await agree.isVisible().catch(() => false)) await agree.click();
  await shot(own, "payments-project");
  for (const path of ["/studio/market", "/studio/market/sell", "/studio/market/purchases", "/studio/project/market"]) {
    const response = await own.goto(path);
    if (response && response.status() < 400) await shot(own, `market-${path.split("/").filter(Boolean).slice(1).join("-")}`);
  }
  await own.goto("/dashboard/app-type");
  await shot(own, "regular-app-type");
});
