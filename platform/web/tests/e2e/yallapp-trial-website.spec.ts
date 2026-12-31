import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { startYallappPaypal, startYallappStripe } from "./fake-yallapp-billing";

/**
 * 320 The website says the free trial of an account's first plan once
 * clients pay by card through Yallapp's Stripe account (a fake): on each
 * plan's card, on its button, under the plans and in the questions, in
 * English, Arabic and Turkish; not for the plans for life, and nothing of it
 * once the team turns Stripe off. PayPal is named beside the card only while
 * plans can be paid with it. The terms and the refund policy describe
 * it always. Prices the test types: none of them is Yallapp's.
 */
test.describe.configure({ mode: "serial" });
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.120" };
test.use({ extraHTTPHeaders });

/** Screens for the owner: only when TRIAL_SHOTS_DIR is set. */
const SHOTS = process.env.TRIAL_SHOTS_DIR;
const STUDIO = ["studio_1", "studio_2", "studio_3"] as const;
let stripe: Awaited<ReturnType<typeof startYallappStripe>>;
let admin: Page;

test.beforeAll(async ({ browser }) => {
  stripe = await startYallappStripe(E2E.stripePort);
  admin = await browser.newPage({ extraHTTPHeaders });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.pricingAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await admin.close();
  await stripe.close();
});

/** A regular plan or a Studio one, priced by the year, and for life. */
async function price(id: string, name: string, usd: string, life: string, studio: boolean) {
  await admin.goto(studio ? `/admin/plans?family=studio&plan=${id}` : `/admin/plans?plan=${id}`);
  const plan = studio ? admin.locator(`section[aria-labelledby="h-${id}"]`) : admin.getByRole("region", { name, exact: true });
  if (studio) await plan.getByLabel("Name", { exact: true }).first().fill(name);
  await plan.getByLabel("A price").check();
  await plan.getByLabel("Price in USD").fill(usd);
  await plan.getByLabel("Billed").selectOption("12");
  await plan.getByLabel("Offer lifetime").check();
  await plan.getByLabel("USD for lifetime", { exact: true }).fill(life);
  if (studio) await plan.getByLabel("Offered").check();
  await plan.getByRole("button", { name: "Save plan" }).click();
  await expect(plan.getByText(new RegExp(`^${name} saved`))).toBeVisible();
}

async function pricing(browser: Browser, address: string, phone = false) {
  const page = await browser.newPage({ extraHTTPHeaders, viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
  await page.goto(address);
  return page;
}

test("the team takes cards through Stripe, and prices a plan of each kind", async () => {
  await admin.goto("/admin/settings/payments");
  const card = admin.getByRole("region", { name: "Yallapp's Stripe account" });
  await card.getByLabel("Secret key").fill("sk_test_YallappTrialWebsite0001");
  await card.getByLabel("Webhook signing secret").fill("whsec_YallappTrialWebsiteSecret01");
  await card.getByRole("button", { name: "Save keys" }).click();
  await expect(card.getByText("Stripe account saved (test mode).")).toBeVisible();
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel(/^Card through Stripe/).check();
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).uncheck();
  await billing.getByLabel("EGP for 1 US dollar").fill("50");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Plans are paid through Yallapp's Stripe account.")).toBeVisible();
  await price("growth", "Growth", "99", "299", false);
  await price(STUDIO[0], "Studio Start", "199", "599", true);
});

test("a visitor reads the trial on the cards, on their buttons, under them and in the questions", async ({ browser }) => {
  for (const [lang, address, line, button, note, question] of [
    ["en", "/pricing", "7 days free, then $99 a year", "Try Growth free", "you get only the Android APK, to try the app. If the plan isn't paid then, the app stops until it is.", "How does the free trial work?"],
    ["ar", "/ar/pricing", "7 أيام مجانًا، ثم $99 سنويًا", "جرّب Growth مجانًا", "وإن لم تُدفع الباقة حينها، يتوقف التطبيق حتى تُدفع.", "كيف تعمل الفترة التجريبية المجانية؟"],
    ["tr", "/tr/pricing", "7 gün ücretsiz, ardından yılda $99", "Growth ile ücretsiz başlayın", "Paket ödenmezse uygulama, ödenene kadar durur.", "Ücretsiz deneme nasıl işler?"],
  ] as const) {
    const page = await pricing(browser, address, true);
    const growth = page.locator('#regular [data-plan="growth"]');
    await expect(growth.locator("[data-plan-trial]"), lang).toHaveText(line);
    // The button's words fit it, on a phone too.
    const cta = growth.locator(".pr-plan-cta");
    await expect(cta, lang).toHaveText(button);
    expect(await cta.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight), lang).toBe(true);
    await expect(page.locator(`#studio [data-plan="${STUDIO[0]}"] [data-plan-trial]`), lang).toBeVisible();
    for (const id of ["#studio", "#regular"]) await expect(page.locator(`${id} [data-trial-note]`), `${lang} ${id}`).toContainText(note);
    const asked = page.locator('[data-pricing-faq] [data-faq="trial"]');
    await asked.locator("summary").click();
    await expect(asked.locator("summary"), lang).toContainText(question);
    await expect(asked.locator("p").first(), lang).toBeVisible();
    // Nothing wider than the screen.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), lang).toBe(true);
    // On a desktop, two lines under the plans.
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const id of ["#studio", "#regular"]) {
      const lines = await page.locator(`${id} [data-trial-note]`).evaluate((el) => {
        const style = getComputedStyle(el);
        return Math.round((el.getBoundingClientRect().height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight));
      });
      expect(lines, `${lang} ${id}`).toBeLessThanOrEqual(2);
    }
    await page.close();
  }
});

test("the home page's cards say it too, and the plans for life don't", async ({ browser }) => {
  const home = await pricing(browser, "/");
  await expect(home.locator('#plans [data-plan-trial], [data-plan="growth"] [data-plan-trial]').first()).toHaveText("7 days free, then $99 a year");
  await expect(home.locator("[data-trial-note]")).toHaveCount(2);
  await home.close();
  const life = await pricing(browser, "/pricing?period=lifetime");
  await expect(life.locator('#regular [data-plan="growth"]')).toContainText("$299");
  await expect(life.locator("[data-plan-trial], [data-trial-note]")).toHaveCount(0);
  await life.close();
});

test("the questions name PayPal only while plans can be paid with it", async ({ browser }) => {
  const paypal = await startYallappPaypal(E2E.paypalPort, "8PT597110X687430LKGECATB");
  /** The first two answers, how to pay and what happens at the plan's end, in each language: whether they name PayPal. */
  const named = async (on: boolean) => {
    for (const address of ["/pricing", "/ar/pricing", "/tr/pricing"]) {
      const page = await pricing(browser, address);
      const pay = page.locator('[data-pricing-faq] [data-faq="pay"]');
      await expect(pay.locator("p").first(), address).toBeVisible();
      await expect(pay, address).toContainText("Stripe");
      await expect(pay, address).toContainText("WhatsApp");
      for (const answer of [pay, page.locator('[data-pricing-faq] [data-faq="ends"]')]) {
        if (on) await expect(answer, address).toContainText("PayPal");
        else await expect(answer, address).not.toContainText("PayPal");
      }
      if (SHOTS) {
        mkdirSync(SHOTS, { recursive: true });
        await seen(page);
        await page.locator('[data-faq="ends"] summary').click();
        await part(page, "[data-pricing-faq]", `faq${address.replaceAll("/", "-")}-${on ? "paypal" : "card"}`);
      }
      await page.close();
    }
  };
  try {
    await named(false);
    await admin.goto("/admin/settings/payments");
    const account = admin.getByRole("region", { name: "Yallapp's PayPal account" });
    await account.getByLabel("Client ID").fill("AYallappTrialWebsiteClientId-0123456789");
    await account.getByLabel("Secret", { exact: true }).fill("EYallappTrialWebsiteSecret-0123456789");
    await account.getByLabel("Webhook ID").fill("8PT597110X687430LKGECATB");
    await account.getByRole("button", { name: "Save keys" }).click();
    await expect(account.getByText("PayPal account saved.")).toBeVisible();
    // Its keys alone don't put it on the website.
    await named(false);
    const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
    await billing.getByLabel(/^PayPal, in US dollars/).check();
    await billing.getByRole("button", { name: "Save plan payments" }).click();
    await expect(billing.getByText("Plans are paid through Yallapp's Stripe and PayPal accounts.")).toBeVisible();
    await named(true);
    await billing.getByLabel(/^PayPal, in US dollars/).uncheck();
    await billing.getByRole("button", { name: "Save plan payments" }).click();
    await expect(billing.getByText("Plans are paid through Yallapp's Stripe account.")).toBeVisible();
    await account.getByRole("button", { name: "Remove keys" }).click();
    await expect(account.getByText("Now: not set.")).toBeVisible();
    await named(false);
  } finally {
    await paypal.close();
  }
});

test("the terms and the refund policy describe it, in every language", async ({ page }) => {
  for (const [base, text] of [
    ["", "free trial of 7 days"],
    ["/ar", "فترة تجريبية مجانية مدتها 7 أيام"],
    ["/tr", "7 günlük ücretsiz"],
  ] as const) {
    for (const doc of ["/terms", "/refund"]) {
      await page.goto(`${base}${doc}`);
      await expect(page.getByRole("main"), `${base}${doc}`).toContainText(text);
    }
  }
});

test("screens for the owner: the pricing page, and the home page's plans", async ({ browser }) => {
  test.skip(!SHOTS, "Only when TRIAL_SHOTS_DIR is set.");
  test.setTimeout(300_000);
  mkdirSync(SHOTS!, { recursive: true });
  // More plans, as a visitor would see them; put back with the others below.
  await price("starter", "Starter", "49", "149", false);
  await price("pro", "Pro", "199", "599", false);
  await price(STUDIO[1], "Studio Grow", "399", "1199", true);
  await price(STUDIO[2], "Studio Business", "799", "2399", true);
  for (const [device, viewport] of [
    ["desktop", { width: 1440, height: 900 }],
    ["phone", { width: 390, height: 844 }],
  ] as const) {
    const context = await browser.newContext({ deviceScaleFactor: 2, viewport, extraHTTPHeaders, isMobile: device === "phone", hasTouch: device === "phone" });
    const page = await context.newPage();
    await page.goto("/ar/pricing?period=12");
    await seen(page);
    await part(page, "#studio", `pricing-ar-${device}-studio`);
    await part(page, "#regular", `pricing-ar-${device}-regular`);
    await page.locator('[data-faq="trial"] summary').click();
    await part(page, "[data-pricing-faq]", `pricing-ar-${device}-questions`);
    await page.goto("/ar");
    await seen(page);
    await part(page, "#plans", `home-ar-${device}-plans`);
    // The longest words on the narrowest cards of a row.
    if (device === "desktop") {
      await page.setViewportSize({ width: 1120, height: 900 });
      await page.goto("/tr/pricing?period=12");
      await seen(page);
      await part(page, "#studio", "pricing-tr-narrow-studio");
    }
    await context.close();
  }
  for (const id of ["starter", "pro"]) {
    await admin.goto(`/admin/plans?plan=${id}`);
    await admin.getByRole("button", { name: "Back to the default plan" }).click();
    await expect(admin.getByRole("button", { name: "Back to the default plan" })).toHaveCount(0);
  }
  for (const id of STUDIO.slice(1)) await stopOffering(id);
});

/** Pictures and words come in as the visitor scrolls: through the page once, then back to its top. */
async function seen(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
}

/** One part of the page, as it is with nothing stuck over it. */
async function part(page: Page, selector: string, name: string) {
  const clip = await page.locator(selector).first().evaluate((el) => {
    const box = el.getBoundingClientRect();
    return { x: box.x + window.scrollX, y: box.y + window.scrollY, width: box.width, height: box.height };
  });
  await page.screenshot({ path: path.join(SHOTS!, `${name}.png`), fullPage: true, clip });
}

async function stopOffering(id: string) {
  await admin.goto(`/admin/plans?family=studio&plan=${id}`);
  const plan = admin.locator(`section[aria-labelledby="h-${id}"]`);
  await plan.getByLabel("Offered").uncheck();
  await plan.getByRole("button", { name: "Save plan" }).click();
  await expect(plan.getByText(/It isn't offered: clients don't see it\.$/)).toBeVisible();
}

test("the team turns Stripe off: the website says nothing of a trial", async ({ browser }) => {
  await admin.goto("/admin/settings/payments");
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel(/^Kashier, Fawaterk or iyzico/).check();
  await billing.getByLabel(/^Card through Stripe/).uncheck();
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText(/^Plans are paid through Yallapp's Kashier account\./)).toBeVisible();
  const account = admin.getByRole("region", { name: "Yallapp's Stripe account" });
  await account.getByRole("button", { name: "Remove keys" }).click();
  await expect(account.getByText("Now: not set.")).toBeVisible();
  const page = await pricing(browser, "/pricing");
  await expect(page.locator('#regular [data-plan="growth"]')).toContainText("Start with Growth");
  await expect(page.locator('[data-plan-trial], [data-trial-note], [data-faq="trial"]')).toHaveCount(0);
  await page.close();
  await stopOffering(STUDIO[0]);
  await admin.goto("/admin/plans?plan=growth");
  await admin.getByRole("button", { name: "Back to the default plan" }).click();
  await expect(admin.getByRole("button", { name: "Back to the default plan" })).toHaveCount(0);
});
