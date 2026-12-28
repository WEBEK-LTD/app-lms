import { mkdirSync } from "node:fs";
import { createServer, type Server } from "node:http";
import path from "node:path";
import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";
import { E2E } from "../../playwright.config";
import { formatMessage, LANGS, lookup, messagesFor, type Lang, type MessageValues } from "../../src/i18n";
import type { DashKey } from "../../src/i18n/dashboard";
import { AREAS } from "../../src/i18n/dashboard/catalogs";

/**
 * 299.14 What the pictures of the dashboard and of Yallapp Studio share
 * (dashboard.screens.ts, studio.screens.ts): an account made in each of the
 * site's languages, the dashboard's own words to find its buttons by, and
 * each picture kept as WebP under its language's name (`dashboard-pages.webp`,
 * `-ar`, `-tr`), as `dashboardSrc` in src/lib/marketing.ts names it.
 *
 * `npm run build`, then
 * `NODE_USE_ENV_PROXY=1 npx playwright test --config playwright.screens.config.ts --trace off dashboard studio.screens`.
 * For a trial: `SHOT_OUT=<folder>` keeps them elsewhere, `SHOT_SCALE=1` makes
 * them small, `SHOT_LANGS=ar` makes one language's, and `PW_CHROMIUM=<path>`
 * runs the machine's own Chromium.
 */

const OUT = process.env.SHOT_OUT ? path.resolve(process.env.SHOT_OUT) : path.resolve(__dirname, "../../public/screens");
export const SCREEN = { width: 1280, height: 800 } as const;
const SCALE = Number(process.env.SHOT_SCALE ?? 1.5);
export const SHOT_LANGS: readonly Lang[] = LANGS.filter((lang) => (process.env.SHOT_LANGS ?? LANGS.join(",")).split(",").includes(lang));

/** The dashboard's words in a language: `say("ar")("start.create")`. */
export function say(lang: Lang): (key: DashKey, values?: MessageValues) => string {
  const words = Object.fromEntries(Object.entries(AREAS).map(([area, languages]) => [area, languages[lang]]));
  return (key, values) => formatMessage(lang, lookup(words, key), values);
}

export interface Account {
  name: string;
  /** Said in Studio's side bar: an address of ours that reads as a shop's, never a test one. */
  email: string;
  /** Its country is the shop's: its currency and its time zone. */
  phone: string;
}

const PASSWORD = "a-long-password-for-the-pictures-1";

async function signedIn(browser: Browser, ip: string, email: string, password: string): Promise<Page> {
  const context = await browser.newContext({ viewport: SCREEN, extraHTTPHeaders: { "x-forwarded-for": ip } });
  const page = await context.newPage();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname !== "/sign-in");
  return page;
}

/** A new account of ours, signed up on the site in `lang`: its dashboard and its apps are in it. */
export async function signUp(browser: Browser, lang: Lang, account: Account, ip: string): Promise<Page> {
  const context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: SCALE, extraHTTPHeaders: { "x-forwarded-for": ip } });
  const page = await context.newPage();
  const words = messagesFor(lang).auth;
  await page.goto(lang === "en" ? "/sign-up" : `/${lang}/sign-up`);
  await page.getByLabel(words.fullName).fill(account.name);
  await page.getByLabel(words.email).fill(account.email);
  await page.getByLabel(words.whatsapp).fill(account.phone);
  await page.getByLabel(words.password, { exact: true }).fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: words.createButton }).click();
  await page.waitForURL(/\/start$/);
  return page;
}

/** The team's own page, signed in once: many sign-ins of one account in a few minutes are refused. */
let team: Promise<Page> | null = null;
async function teamPage(browser: Browser): Promise<Page> {
  const admin = await (team ??= signedIn(browser, "203.0.113.199", E2E.adminEmail, E2E.adminPassword));
  admin.setDefaultTimeout(30_000);
  return admin;
}

/** The names Studio's plans have on the live site: a fresh database calls them "Studio plan 1", "Studio plan 2". */
export const STUDIO_PLAN_NAMES = { studio_1: "Studio App Starter", studio_2: "Studio App Pro", studio_3: "Studio App Business" } as const;

export async function nameStudioPlans(browser: Browser): Promise<void> {
  const admin = await teamPage(browser);
  for (const [id, name] of Object.entries(STUDIO_PLAN_NAMES)) {
    await admin.goto(`/admin/plans?family=studio&plan=${id}`);
    const plan = admin.locator(`section[aria-labelledby="h-${id}"]`);
    await plan.getByLabel("Name", { exact: true }).first().fill(name);
    await plan.getByRole("button", { name: "Save plan" }).click();
    await expect(admin.getByText(`${name} saved. It isn't offered: clients don't see it.`)).toBeVisible();
  }
}

/** The team's side: the plan of the account's app, or of each of its Studio projects named here. */
export async function activate(browser: Browser, account: Account, chosen: { plan: string } | { projects: Readonly<Record<string, string>> }): Promise<void> {
  const admin = await teamPage(browser);
  if ("plan" in chosen) {
    await admin.goto(`/admin?q=${encodeURIComponent(account.email)}`);
    await admin.getByRole("link", { name: `Activate ${account.name}` }).click();
    const panel = admin.getByRole("complementary");
    await panel.getByLabel("Plan").selectOption(chosen.plan);
    await panel.getByRole("button", { name: "Activate & send license" }).click();
    await expect(admin.getByRole("status")).toContainText("Activated");
  } else {
    for (const [project, plan] of Object.entries(chosen.projects)) {
      await admin.goto(`/admin/clients?q=${encodeURIComponent(account.email)}`);
      await admin.getByRole("link", { name: account.name, exact: true }).click();
      await admin.waitForURL(/\/admin\/clients\/[0-9a-f-]{36}$/);
      await admin.locator("[data-app-tile]").filter({ hasText: project }).click();
      const own = admin.locator("[data-app-panel]:visible").getByRole("region", { name: "Plan and license" });
      await own.getByLabel("Plan").selectOption(plan);
      await own.getByRole("button", { name: "Activate & send license" }).click();
      await expect(admin.getByRole("status")).toContainText("Activated");
    }
  }
}

/** An app made from a demo (`store`, `furniture?look=b`), as "Make it yours" makes it, its first steps put away. */
export async function makeApp(page: Page, lang: Lang, demo: string, name: string, adding = false): Promise<void> {
  const t = say(lang);
  const [slug, query] = demo.split("?");
  await page.goto(`/start/${slug}/make?${[query, adding && "new=1"].filter(Boolean).join("&")}`);
  await page.getByLabel(t("start.name")).fill(name);
  await page.getByRole("button", { name: t("start.create") }).click();
  await page.waitForURL(/\?from=demo$/, { timeout: 90_000 });
  await page.getByRole("button", { name: t("start.first.hide") }).first().click();
  await expect(page.getByRole("button", { name: t("start.first.hide") })).toHaveCount(0);
}

export interface Product {
  /** The demo's product it replaces, by its name there. */
  sample: string;
  name: string;
  description: string;
  price?: string;
  sale?: string;
  /** Its photo, one of public/flower-photos; missing: the demo's stays. */
  photo?: string;
}

/** The demo's products made the shop's own: their names, words, prices and photos. */
export async function ownProducts(page: Page, lang: Lang, products: readonly Product[]): Promise<void> {
  for (const product of products) {
    await page.goto("/dashboard/catalog");
    await page.getByRole("button", { name: new RegExp(`^${product.sample}`) }).first().click();
    const edit = page.locator('a[href*="/catalog/"]');
    const address = () => edit.evaluateAll((links) => links.map((a) => a.getAttribute("href")!).find((h) => /\/catalog\/\d+$/.test(h)) ?? null);
    await expect.poll(address).not.toBeNull();
    await page.goto((await address())!);
    const form = page.locator("form").filter({ has: page.locator('input[name="price"]') });
    await form.locator('input[name="name"]').fill(product.name);
    await form.locator('textarea[name="description"]').fill(product.description);
    if (product.price) {
      await form.locator('input[name="price"]').fill(product.price);
      await form.locator('input[name="salePrice"]').fill(product.sale ?? "");
    }
    if (product.photo) {
      const old = await form.locator("[data-photo]").count();
      for (let n = 1; n <= old; n++) await form.getByRole("button", { name: say(lang)("manage.photoRemove", { n }), exact: true }).click();
      await form.locator('input[name="images"]').setInputFiles(path.resolve(__dirname, `../../public/flower-photos/${product.photo}.jpg`));
    }
    await form.locator('button[type="submit"]').last().click();
    await page.waitForURL((url) => /\/catalog$/.test(url.pathname));
  }
}

/** The number, email and fixed code the stores' reviewers sign in with, on the app's sign-in page: Studio's checklist waits for them. */
export async function reviewAccount(page: Page, lang: Lang, account: Account, pages: "/dashboard" | "/studio/project"): Promise<void> {
  await page.goto(`${pages}/app-sign-in`);
  await page.locator('details[data-fold="rules"] > summary').click();
  const form = page.locator("form").filter({ has: page.locator('[name="reviewCode"]') });
  await form.locator('[name="reviewPhone"]').fill(account.phone);
  await form.locator('[name="reviewEmail"]').fill("review@yallapp.com.tr");
  await form.locator('[name="reviewCode"]').fill("204816");
  await form.getByRole("button", { name: say(lang)("common.save"), exact: true }).click();
  await expect(form.getByRole("status").first()).toBeVisible();
}

/** What is left of the demo's things goes, as an owner clears them once the shop's own are in: no build starts with any. */
export async function removeSamples(page: Page, lang: Lang, overview: "/dashboard" | "/studio/project"): Promise<void> {
  await page.goto(overview);
  await page.getByRole("button", { name: say(lang)("samples.removeEverything") }).click();
  await page.waitForURL(/samplesRemoved/);
}

/** Every picture in sight loaded, and every font. */
async function drawn(page: Page): Promise<void> {
  // The app preview goes on asking for its data: idle or not, what is in sight is checked below.
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
  const failed = await page.evaluate(() => [...document.fonts].filter((font) => font.status === "error" && !font.family.endsWith("Fallback")).map((font) => font.family));
  expect(failed, "fonts that did not load").toEqual([]);
  await expect
    .poll(() => page.evaluate(() => [...document.images].filter((img) => img.getBoundingClientRect().height > 0 && img.loading !== "lazy" && !(img.complete && img.naturalWidth > 0)).map((img) => img.src)), { timeout: 20_000 })
    .toEqual([]);
}

/** Keeps what the page shows now as `<name>.webp`, `<name>-ar.webp` or `<name>-tr.webp`. */
export async function keep(page: Page, name: string, lang: Lang): Promise<void> {
  await drawn(page);
  // No field or button lit up by the last press, and no pointer over anything.
  await page.mouse.move(SCREEN.width - 2, SCREEN.height - 2);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.waitForTimeout(700);
  mkdirSync(OUT, { recursive: true });
  const png = await page.screenshot();
  await sharp(png)
    .webp({ quality: 88, smartSubsample: true, effort: 6 })
    .toFile(path.join(OUT, `${name}${lang === "en" ? "" : `-${lang}`}.webp`));
}

/** Scrolls the page until `target` is `top` pixels under the window's top. */
export async function scrollTo(page: Page, target: Locator, top: number): Promise<void> {
  await target.first().evaluate((el, y) => window.scrollBy({ top: el.getBoundingClientRect().top - y, behavior: "instant" }), top);
}

/**
 * Google's fonts for the designs, where the test server asks for them
 * (GOOGLE_FONTS_TEST_URL): each file as github.com/google/fonts has it, once.
 */
export async function serveFonts(): Promise<Server> {
  const files = new Map<string, Promise<Buffer | null>>();
  const read = async (file: string) => {
    const answer = await fetch(`https://raw.githubusercontent.com/google/fonts${file}`);
    return answer.ok ? Buffer.from(await answer.arrayBuffer()) : null;
  };
  const server = createServer((request, response) => {
    const file = request.url ?? "/";
    if (!files.has(file)) files.set(file, read(file).catch(() => null));
    void files.get(file)!.then((data) => {
      if (!data) console.error(`[fonts] ${file} could not be read`);
      response.writeHead(data ? 200 : 404).end(data ?? undefined);
    });
  });
  await new Promise<void>((resolve) => server.listen(E2E.googleFontsPort, resolve));
  return server;
}
