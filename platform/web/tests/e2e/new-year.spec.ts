import { mkdirSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { startFakeKashier, type FakeGateway } from "./fake-gateways";

/**
 * 253 New Year on Yallapp Studio Business. The team names and prices a
 * Studio plan "Business" (a year, then lifetime: test prices, never
 * Yallapp's), turns the New Year occasion on in Admin › Occasions (two codes
 * on that plan, to the end of 1 January in Istanbul, or 20 days on when the
 * suite runs later), and the page shows its two choices at the prices the
 * checkout charges, the lifetime one only once lifetime is priced, in
 * English, Arabic and Turkish, on a phone and a computer. A new client
 * starts a Studio project and the page's button opens the checkout with the
 * code already applied; the server refuses the yearly code on a month; the
 * client pays a year with it on (a fake) Kashier; the team sees the website
 * owed and is emailed. The team puts everything back at the end.
 *
 * NEW_YEAR_SHOTS_DIR set: screens of the page for the owner (2x).
 */
test.describe.configure({ mode: "serial" });
// Sign-ups are limited to 10 an hour per IP: this spec's own.
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.252", "x-country": "EG" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const client = { name: "Leen Studio", email: `leen-${suffix}@studio.test`, password: "leen-studio-strong-password-1" };
const STUDIO = "studio_3";
const SHOTS = process.env.NEW_YEAR_SHOTS_DIR;
let kashier: FakeGateway;
let admin: Page;
let own: Page;
let occasionUrl = "";

/** Today in Istanbul, and the offer's last day: 1 January 2027, or 20 days on once that has passed. */
const DAY = 24 * 60 * 60 * 1000;
const istanbul = (ms: number) => new Date(ms + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
const today = istanbul(Date.now());
const lastDay = today <= "2027-01-01" ? "2027-01-01" : istanbul(Date.now() + 20 * DAY);

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

async function mailsTo(email: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

test.beforeAll(async ({ browser }) => {
  kashier = await startFakeKashier(E2E.kashierPort);
  admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.newYearAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await admin.close();
  await own?.close();
  await kashier.close();
});

const visitor = (browser: Browser) => browser.newPage({ extraHTTPHeaders });

/** Studio's plan named Business: by the month, a year typed; lifetime switched on and priced when asked. */
async function priceBusiness(lifetime: boolean) {
  await admin.goto(`/admin/plans?family=studio&plan=${STUDIO}`);
  const plan = admin.locator(`section[aria-labelledby="h-${STUDIO}"]`);
  await plan.getByLabel("Name", { exact: true }).first().fill("Business");
  await plan.getByLabel("A price").check();
  // 291.1 Dollars first; the pounds as before.
  await plan.getByLabel("Price in USD").fill("20");
  await plan.getByLabel("Price in EGP").fill("1000");
  await plan.getByLabel("Offer 6 months").uncheck();
  await plan.getByLabel("Offer 1 year").check();
  await plan.getByLabel("USD for 1 year", { exact: true }).fill("200");
  await plan.getByLabel("EGP for 1 year (optional)", { exact: true }).fill("10000");
  if (lifetime) {
    await plan.getByLabel("Offer lifetime").check();
    await plan.getByLabel("USD for lifetime", { exact: true }).fill("1000");
    await plan.getByLabel("EGP for lifetime (optional)", { exact: true }).fill("50000");
  } else {
    await plan.getByLabel("Offer lifetime").uncheck();
  }
  await plan.getByLabel("Offered").check();
  await plan.getByRole("button", { name: "Save plan" }).click();
  await expect(plan.getByText("Business saved and offered. Studio projects can choose it now.")).toBeVisible();
}

test("253 before the team turns it on: the page says so, the tree stands, no tag, countdown or code", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/new-year");
  await expect(page.locator("[data-occasion-state]")).toHaveAttribute("data-occasion-state", "off");
  await expect(page.locator(".ny-tree")).toBeVisible();
  await expect(page.locator(".ny-tag")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.locator("[data-coupon-code]")).toHaveCount(0);
  // 253 Never all the plans: any link to the pricing page is the one plan's card, at its yearly price.
  for (const href of await page.locator('main a[href*="/pricing"]').evaluateAll((links) => links.map((a) => a.getAttribute("href")))) {
    expect(href).toMatch(/^\/pricing\?period=12#plan-[\w-]+$/);
  }
  await page.close();
});

test("the team prices Studio Business by the year and turns New Year on", async () => {
  await admin.goto("/admin/settings/payments");
  const k = admin.getByRole("region", { name: "Yallapp's Kashier account" });
  await k.getByLabel("Merchant ID").fill("MID-2520-252");
  await k.getByLabel("Payment API key").fill("kashier-test-api-key");
  await k.getByLabel("Secret key").fill("kashier-test-secret");
  await k.getByRole("button", { name: "Save keys" }).click();
  await expect(k.getByText("Kashier account saved.")).toBeVisible();
  await priceBusiness(false);

  await admin.goto("/admin/occasions/new");
  await admin.getByLabel("Kind").selectOption("new_year");
  const bundle = admin.locator("[data-bundle-fields]");
  await expect(bundle).toBeVisible();
  // Studio's plan named Business is chosen for it; the regular plans aren't offered.
  await expect(bundle.getByLabel("Yallapp Studio plan")).toHaveValue(STUDIO);
  await expect(bundle.getByLabel("Yallapp Studio plan").locator("option", { hasText: "Starter" })).toHaveCount(0);
  await expect(admin.getByLabel("Yearly code")).toHaveValue("NEWYEAR20");
  await expect(admin.getByLabel("Yearly percent off")).toHaveValue("20");
  await expect(bundle.getByLabel("Lifetime code")).toHaveValue("NEWYEAR40");
  await expect(bundle.getByLabel("Lifetime percent off")).toHaveValue("40");
  await admin.getByLabel("First day").fill(today);
  await admin.getByLabel("Last day").fill(lastDay);
  await admin.getByRole("button", { name: "Create occasion" }).click();
  await expect(admin).toHaveURL(/\/admin\/occasions\/[\w-]+\?done=created$/);
  occasionUrl = new URL(admin.url()).pathname;
  await expect(admin.getByRole("link", { name: /Its coupon NEWYEAR20 \(On, used 0 times\)/ })).toBeVisible();
  await expect(admin.getByRole("link", { name: /Its lifetime coupon NEWYEAR40 \(On, used 0 times\)/ })).toBeVisible();
  // Lifetime isn't priced yet: the team is told the page hides it.
  await expect(admin.getByText("Business's lifetime period isn't switched on and priced")).toBeVisible();
  await expect(admin.getByRole("region", { name: "Websites owed" })).toContainText("No payment with its codes yet.");
});

test("the page shows only the yearly choice until lifetime is priced, then both, at the checkout's prices", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/new-year");
  await expect(page.locator("[data-occasion-state]")).toHaveAttribute("data-occasion-state", "live");
  await expect(page.locator("[data-choices]")).toHaveAttribute("data-choices", "12");
  await expect(page.locator('[data-choice="lifetime"]')).toHaveCount(0);

  await priceBusiness(true);
  await page.reload();
  await expect(page.locator("[data-choices]")).toHaveAttribute("data-choices", "12 lifetime");
  const yearly = page.locator('[data-choice="12"]');
  const lifetime = page.locator('[data-choice="lifetime"]');
  // 291.2 In dollars, Egypt included (the checkout on Kashier charges the pounds).
  await expect(yearly).toContainText("$200");
  await expect(yearly.locator(".ny-choice-amount")).toHaveText("$160");
  await expect(yearly.locator("[data-coupon-code]")).toContainText("NEWYEAR20");
  await expect(lifetime.locator(".ny-choice-amount")).toHaveText("$600");
  await expect(lifetime.locator("[data-coupon-code]")).toContainText("NEWYEAR40");
  // The bundle: the website with webek.org, said plainly.
  const website = page.locator("#website");
  await expect(website.locator("[data-website-group]")).toHaveCount(4);
  await expect(website).toContainText("A full premium website design, up to 12 pages");
  await expect(website).toContainText("A free domain for 1 year");
  await expect(website.locator("[data-website-delivery]")).toHaveText(/3 days to 1 week/);
  await expect(website.locator("[data-website-contact]")).toContainText("webek.org's team contacts you");
  await expect(website.locator("[data-website-renewal]")).toContainText("50% off");
  // 253 WABEK Business in the bundle, for as long as the plan; and what each choice saves.
  await expect(page.locator(".ny-part-otp")).toContainText("WABEK Business: WhatsApp CRM and automation");
  const wabek = page.locator("#wabek");
  await expect(wabek.locator("[data-wabek-group]")).toHaveCount(5);
  await expect(wabek).toContainText("Bulk campaigns with Meta-approved templates");
  await expect(wabek).toContainText("Your app's sign-in codes (OTP) by WhatsApp");
  await expect(wabek.locator("[data-wabek-period]")).toContainText("for as long as your Yallapp plan");
  await expect(page.locator("[data-otp-period]")).toContainText("a year with the yearly choice, for life with the lifetime one");
  const savings = page.locator("#savings");
  await expect(savings.locator("[data-savings]")).toHaveCount(2);
  const yearSaves = savings.locator('[data-savings="12"]');
  await expect(yearSaves).toContainText(/The code's discount\s*\$40/);
  await expect(yearSaves).toContainText("WABEK Business, 1 year");
  await expect(yearSaves).toContainText("The website by webek.org, 1 year");
  await expect(savings).toContainText("$1,908 a year (waabek.com)");
  // The countdown runs to the last second of the last day in Istanbul.
  const timer = page.getByRole("timer");
  await expect(timer).toBeVisible();
  const target = await timer.getAttribute("data-target");
  expect(target).toBe(new Date(Date.parse(`${lastDay}T00:00:00Z`) - 3 * 60 * 60 * 1000 + DAY).toISOString());
  // Only Studio Business: no regular plan or other Studio plan on the page.
  await expect(page.locator("main [data-plan]")).toHaveCount(0);
  await expect(page.locator("main [data-choice]")).toHaveCount(2);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"FAQPage"');
  expect(ld.join("")).toContain('"price":"160.00"');
  // 253 While the offer is on, one plan only: no link to the plans, only "See the offer choices" (hero and closing).
  await expect(page.locator("[data-plan-pricing]")).toHaveCount(0);
  await expect(page.locator('main a[href*="/pricing"]')).toHaveCount(0);
  await expect(page.locator(".ny-hero .ny-cta-row a")).toHaveCount(1);
  await expect(page.locator(".ny-hero .ny-cta-row a")).toHaveAttribute("href", "#choices");
  await expect(page.locator(".ny-final .ny-cta-row a")).toHaveCount(1);
  await expect(page.locator(".ny-final .ny-cta-row a")).toHaveAttribute("href", "#choices");
  await expect(page.locator("#bundle")).toContainText("What Yallapp Studio Business does for you:");
  // The footer links to the offer while it's on.
  await expect(page.locator("footer [data-occasion-link]", { hasText: "New Year" })).toBeVisible();
  await page.close();
});

for (const width of [360, 1280]) {
  test(`at ${width} px in English, Arabic and Turkish, without sideways scroll`, async ({ browser }) => {
    const page = await visitor(browser);
    await page.setViewportSize({ width, height: 900 });
    for (const [url, lang, dir, title] of [
      ["/new-year", "en", "ltr", /Yallapp's Christmas gift: 6 exclusive services, one subscription, zero extra fees/],
      ["/ar/new-year", "ar", "rtl", /هدية الكريسماس من يلا\s?آب: 6 خدمات حصرية، اشتراك واحد، وصفر رسوم\s?إضافية/],
      ["/tr/new-year", "tr", "ltr", /Yallapp'tan Noel hediyesi: 6 özel hizmet/],
    ] as const) {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(page.locator("[data-choice]")).toHaveCount(2);
      // 253 The six services the title counts.
      await expect(page.locator("[data-services] li")).toHaveCount(6);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, url).toBeLessThanOrEqual(0);
      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(og).toContain("/new-year/opengraph-image");
    }
    await page.close();
  });
}

test("253 with reduced motion: no snow, nothing hidden, everything still", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 }, extraHTTPHeaders });
  const page = await context.newPage();
  await page.goto("/ar/new-year");
  await expect(page.locator("[data-ny]")).toHaveAttribute("data-motion", "reduced");
  const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-reveal]")].filter((el) => Number(getComputedStyle(el).opacity) < 1).length);
  expect(hidden).toBe(0);
  const moving = await page.evaluate(() => [...document.querySelectorAll(".ny-bulb-glass, .ny-ornament, .ny-calendar")].filter((el) => getComputedStyle(el).animationName !== "none").length);
  expect(moving).toBe(0);
  await context.close();
});

test("253 light by default, dark with the system or the site's switch, live", async ({ browser }) => {
  const bg = (page: Page, selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
  const light = await browser.newContext({ extraHTTPHeaders, colorScheme: "light" });
  const page = await light.newPage();
  await page.goto("/new-year");
  // Light: the opening and the choices on paper, the website and the closing on a pale pine, dark ink.
  expect(await bg(page, ".ny-hero")).toBe("rgb(251, 246, 236)");
  expect(await bg(page, ".ny-choices-band")).toBe("rgb(251, 246, 236)");
  expect(await bg(page, ".ny-website-band")).toBe("rgb(234, 241, 234)");
  expect(await bg(page, ".ny-final")).toBe("rgb(234, 241, 234)");
  expect(await page.locator(".ny-h1").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(14, 13, 36)");
  // The site's switch turns the page dark at once, and back.
  await page.locator("header [data-theme-switch]").first().click();
  await expect.poll(() => bg(page, ".ny-hero")).toBe("rgb(14, 13, 36)");
  expect(await bg(page, ".ny-website-band")).toBe("rgb(12, 42, 34)");
  expect(await page.locator(".ny-h1").evaluate((el) => getComputedStyle(el).color)).toBe("rgb(255, 255, 255)");
  await page.locator("header [data-theme-switch]").first().click();
  await expect.poll(() => bg(page, ".ny-hero")).toBe("rgb(251, 246, 236)");
  await light.close();
  // The system's dark, with no choice made on the site.
  const dark = await browser.newContext({ extraHTTPHeaders, colorScheme: "dark" });
  const night = await dark.newPage();
  await night.goto("/ar/new-year");
  expect(await bg(night, ".ny-hero")).toBe("rgb(14, 13, 36)");
  expect(await bg(night, ".ny-final")).toBe("rgb(12, 42, 34)");
  await dark.close();
});

test("253 with motion: what rises into view is shown once scrolled to", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/new-year");
  await expect(page.locator("[data-ny]")).toHaveAttribute("data-motion", "on");
  // Snow over the opening, the website and the closing.
  await expect(page.locator(".ny-snow")).toHaveCount(3);
  const total = page.locator('#savings [data-savings="12"]');
  await total.scrollIntoViewIfNeeded();
  await expect(total).toHaveAttribute("data-shown", "");
  await expect.poll(() => total.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await page.close();
});

test("the share image is a PNG", async ({ request }) => {
  for (const url of ["/new-year/opengraph-image", "/ar/new-year/opengraph-image", "/tr/new-year/opengraph-image"]) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
  }
});

test("a new client's button opens the checkout with the code applied; a month is refused; a year is paid with it", async ({ browser }) => {
  own = await visitor(browser);
  await own.goto("/new-year");
  // Signed out, the button creates an account.
  await expect(own.locator('[data-choice="12"]').getByRole("link", { name: "Create an account" })).toBeVisible();
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 2520");
  await own.getByLabel("Your website (optional)").fill(`https://leen-${suffix}.studio.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await own.goto("/studio/new");
  await own.getByRole("radio", { name: /^Store( |$)/ }).check();
  await own.getByLabel("Project name").fill("Leen Studio");
  await own.getByRole("button", { name: "Next" }).click();
  await own.getByRole("radio", { name: "Blank page" }).click();
  await own.getByRole("button", { name: "Next" }).click();
  await expect(own).toHaveURL(/\/studio\/project$/);

  // The server refuses the yearly code on a month, whatever the browser sends.
  await own.goto(`/studio/project/license?plan=${STUDIO}&period=1&coupon=NEWYEAR20#renew`);
  const pay = own.locator("#renew");
  await expect(pay.locator("#f-coupon")).toHaveValue("NEWYEAR20");
  await pay.getByLabel("City").fill("Alexandria");
  await pay.getByLabel("Billing address").fill("3 Corniche Road, Raml Station");
  await pay.getByRole("button", { name: "Pay and activate" }).click();
  await expect(pay.getByText("This coupon doesn't apply to monthly billing.")).toBeVisible();
  expect(kashier.started ?? []).toHaveLength(0);

  // From the page: signed in, the button goes to the checkout with the code already in and applied.
  await own.goto("/new-year");
  const get = own.locator('[data-choice="12"]').getByRole("link", { name: "Get it with the code" });
  await expect(get).toBeVisible();
  await get.click();
  await expect(own).toHaveURL(new RegExp(`/studio/project/license\\?plan=${STUDIO}&period=12&coupon=NEWYEAR20#renew$`));
  await expect(pay.locator("#f-coupon")).toHaveValue("NEWYEAR20");
  await expect(pay.locator('[data-period-choice] [data-period="12"] input')).toBeChecked();
  await expect(pay.getByText(/^Coupon applied/)).toBeVisible();
  await expect(pay).toContainText(/EGP\s8,000/);
  await pay.getByLabel("City").fill("Alexandria");
  await pay.getByLabel("Billing address").fill("3 Corniche Road, Raml Station");
  await pay.getByRole("button", { name: "Pay and activate" }).click();
  await expect(own.getByText("Total 8000.00 EGP")).toBeVisible();
  expect(kashier.started!.at(-1)).toMatchObject({ amount: "8000.00", currency: "EGP" });
  await own.getByRole("button", { name: "Pay with test card" }).click();
  await expect(own).toHaveURL(/\/(studio\/project|dashboard)\/license\?payment=paid$/);

  // The code is used: once per account.
  await own.goto(`/studio/project/license?plan=${STUDIO}&period=12&coupon=NEWYEAR20#renew`);
  await pay.getByLabel("City").fill("Alexandria");
  await pay.getByLabel("Billing address").fill("3 Corniche Road, Raml Station");
  const started = kashier.started!.length;
  await pay.getByRole("button", { name: /^Pay/ }).click();
  await expect(pay.getByText("You've already used this coupon.")).toBeVisible();
  expect(kashier.started!.length).toBe(started);

  // 253 One offer use per account: after NEWYEAR20, NEWYEAR40 is refused with plain words, at the form and on paying.
  await own.goto(`/studio/project/license?plan=${STUDIO}&period=lifetime&coupon=NEWYEAR40#renew`);
  await expect(pay.locator("#f-coupon")).toHaveValue("NEWYEAR40");
  await expect(pay.getByText("This offer is once per account, and you've already used its other code.")).toBeVisible();
  await pay.getByLabel("City").fill("Alexandria");
  await pay.getByLabel("Billing address").fill("3 Corniche Road, Raml Station");
  await pay.getByRole("button", { name: /^Pay/ }).click();
  await expect(pay.getByText("This offer is once per account, and you've already used its other code.")).toBeVisible();
  expect(kashier.started!.length).toBe(started);
});

test("the team sees the website owed, is emailed, and sets where it is", async () => {
  await admin.goto(occasionUrl);
  const websites = admin.getByRole("region", { name: "Websites owed" });
  const row = websites.locator("[data-website-row]");
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(client.name);
  await expect(row).toContainText(client.email);
  await expect(row).toContainText("Yearly with NEWYEAR20");
  await expect(row).toContainText("To start");
  await row.getByLabel(`Website for ${client.name}`).selectOption("in_progress");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row.getByRole("status")).toHaveText("Saved.");
  await admin.reload();
  await expect(websites.locator("[data-website-row]")).toContainText("In progress");
  await expect(admin.getByRole("link", { name: /Its coupon NEWYEAR20 \(On, used 1 time\)/ })).toBeVisible();

  await expect.poll(async () => (await mailsTo(E2E.newYearAdminEmail)).filter((m) => m.subject === `Website owed: ${client.name} (New Year 2027)` || m.subject.startsWith(`Website owed: ${client.name}`)).length).toBe(1);
  const mail = (await mailsTo(E2E.newYearAdminEmail)).find((m) => m.subject.startsWith(`Website owed: ${client.name}`))!;
  expect(mail.text).toContain("webek.org's team contacts the buyer");
  expect(mail.text).toContain("NEWYEAR20");
});

test("screens of the page for the owner", async ({ browser }) => {
  test.skip(!SHOTS, "Only when NEW_YEAR_SHOTS_DIR is set.");
  test.setTimeout(300_000);
  mkdirSync(SHOTS!, { recursive: true });
  for (const lang of ["en", "ar", "tr"] as const) {
    for (const [device, viewport, scheme] of [
      ["desktop", { width: 1440, height: 900 }, "light"],
      ["phone", { width: 390, height: 844 }, "light"],
      ["desktop", { width: 1440, height: 900 }, "dark"],
      ["phone", { width: 390, height: 844 }, "dark"],
    ] as const) {
      const context = await browser.newContext({ deviceScaleFactor: 2, viewport, extraHTTPHeaders, colorScheme: scheme, isMobile: device === "phone", hasTouch: device === "phone" });
      const page = await context.newPage();
      await page.goto(lang === "en" ? "/new-year" : `/${lang}/new-year`);
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");
      // Let what rises into view and the numbers counting up come to rest.
      await page.waitForTimeout(2500);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(SHOTS!, `new-year-${lang}-${device}-${scheme}-top.png`) });
      await page.screenshot({ path: path.join(SHOTS!, `new-year-${lang}-${device}-${scheme}-full.png`), fullPage: true });
      await context.close();
    }
    const og = await (await browser.newContext()).request.get(`${E2E.baseURL}${lang === "en" ? "" : `/${lang}`}/new-year/opengraph-image`, { headers: extraHTTPHeaders });
    const { writeFile } = await import("node:fs/promises");
    await writeFile(path.join(SHOTS!, `new-year-${lang}-share.png`), await og.body());
  }
});

test("253 once the offer isn't on: one link, to Studio Business's card at its yearly price, never all the plans", async ({ browser }) => {
  await admin.goto(occasionUrl);
  admin.once("dialog", (d) => void d.accept());
  await admin.getByRole("button", { name: "Delete occasion" }).click();
  await expect(admin).toHaveURL(/\/admin\/occasions\?done=deleted$/);
  const page = await visitor(browser);
  await page.goto("/new-year");
  await expect(page.locator("[data-occasion-state]")).toHaveAttribute("data-occasion-state", "off");
  await expect(page.locator(".ny-hero")).toContainText("Yallapp Studio Business is at its usual price.");
  const links = page.locator("[data-plan-pricing]");
  await expect(links).toHaveCount(2);
  for (const href of await page.locator('main a[href*="/pricing"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")))) {
    expect(href).toBe(`/pricing?period=12#plan-${STUDIO}`);
  }
  await expect(links.first()).toHaveText(/See Yallapp Studio Business/);
  await links.first().click();
  await expect(page).toHaveURL(new RegExp(`/pricing\\?period=12#plan-${STUDIO}$`));
  await expect(page.locator(`#plan-${STUDIO}`)).toBeInViewport();
  await expect(page.locator(`#plan-${STUDIO}`)).toContainText("Business");
  await page.close();
});

test("the team puts everything back: Business back to its default, Kashier removed", async () => {
  await admin.goto(`/admin/plans?family=studio&plan=${STUDIO}`);
  const plan = admin.locator(`section[aria-labelledby="h-${STUDIO}"]`);
  await plan.getByLabel("Offered").uncheck();
  await plan.getByRole("button", { name: "Save plan" }).click();
  await expect(plan.getByText("Business saved. It isn't offered: clients don't see it.")).toBeVisible();
  const reset = admin.getByRole("button", { name: "Back to the default plan" });
  if (await reset.count()) {
    await reset.click();
    await expect(reset).toHaveCount(0);
  }
  await admin.goto("/admin/settings/payments");
  await admin.getByRole("region", { name: "Yallapp's Kashier account" }).getByRole("button", { name: "Remove keys" }).click();
  await expect(admin.getByRole("region", { name: "Yallapp's Kashier account" })).toContainText("Now: not set.");
});
