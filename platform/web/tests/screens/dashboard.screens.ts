import { generateKeyPairSync } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import type { Lang } from "../../src/i18n";
import { activate, keep, makeApp, ownProducts, reviewAccount, say, scrollTo, SHOT_LANGS, signUp, type Account, type Product } from "./kit";

/**
 * 299.14 Takes the pictures of the dashboard shown on yallapp.com.tr
 * (public/screens/dashboard-{pages,setup,builds}[-ar|-tr].webp), in each of
 * the site's languages: a flower shop made from the store demo puts in its
 * own flowers, finishes its setup and has its first build ready. Not part of
 * the test suite; ./kit.ts says how to run it.
 */
test.describe.configure({ mode: "serial" });
if (process.env.PW_CHROMIUM) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM } });

interface Shop {
  account: Account;
  name: string;
  /** The demo's four categories, renamed: bouquets, vases, single flowers, plants. */
  categories: [string, string, string, string];
  products: Product[];
  listing: { short: string; full: string };
}

/** Which of the demo's products each flower takes the place of, and its photo. */
const FLOWERS = [
  { sample: "Blush Rose Bouquet", photo: "blush-bouquet" },
  { sample: "White Orchid in Ceramic Pot", photo: "baby-breath" },
  { sample: "Spring Tulip Bunch", photo: "tulips" },
  { sample: "Birthday Surprise Box", photo: "ceramic-vase" },
  { sample: "Turkish Coffee Gift Set", photo: "sunflowers" },
  { sample: "Rose Turkish Delight Box", photo: "ranunculus" },
  { sample: "Linden Tea Tin", photo: "red-rose" },
  { sample: "Fig & Cedar Candle", photo: "orchid" },
] as const;

type Words = [name: string, description: string, price: string, sale?: string];
const flowers = (words: Words[]): Product[] => words.map(([name, description, price, sale], i) => ({ ...FLOWERS[i]!, name, description, price, sale }));

const SHOPS: Record<Lang, Shop> = {
  en: {
    account: { name: "Lale Flowers", email: "lale@yallapp.com.tr", phone: "+44 7700 900177" },
    name: "Lale Flowers",
    categories: ["Bouquets", "In a vase", "Single flowers", "Plants"],
    products: flowers([
      ["Blush Garden Bouquet", "Roses, lisianthus and eucalyptus, tied this morning.", "48"],
      ["Blue Mist", "Dyed baby's breath in soft white paper. It dries beautifully.", "32"],
      ["An Armful of Tulips", "Thirty tulips in red, orange and white.", "36", "29"],
      ["Tulips & Roses in a Vase", "Arranged and ready to put on the table, vase included.", "58"],
      ["Sunflower Vase", "Sunflowers and carnations, tied with a yellow ribbon.", "45"],
      ["Ranunculus, 10 Stems", "Pink and white, while they are in season.", "24", "19"],
      ["Red Rose", "One long-stemmed rose with a card.", "6"],
      ["Cattleya Orchid", "A flowering orchid in its pot.", "38"],
    ]),
    listing: { short: "Fresh flowers, delivered the same day.", full: "Bouquets, vases and plants from our workshop, delivered to your door. Choose the day, add a card and follow your order." },
  },
  ar: {
    account: { name: "لاله للزهور", email: "laleh@yallapp.com.tr", phone: "+20 100 000 0177" },
    name: "لاله للزهور",
    categories: ["باقات", "في مزهرية", "زهور مفردة", "نباتات"],
    products: flowers([
      ["باقة الحديقة الوردية", "ورد وليزيانثوس وأوراق الكافور، نُسّقت هذا الصباح.", "1450"],
      ["ضباب أزرق", "زهور الجبسوفيلا الزرقاء في ورق أبيض ناعم.", "890"],
      ["حضن من التوليب", "ثلاثون زهرة توليب حمراء وبرتقالية وبيضاء.", "1100", "950"],
      ["توليب وورد في مزهرية", "منسّقة وجاهزة للطاولة، والمزهرية معها.", "1800"],
      ["مزهرية دوّار الشمس", "دوّار الشمس مع القرنفل وشريط أصفر.", "1350"],
      ["رانونكولاس، 10 سيقان", "وردي وأبيض، ما دام في موسمه.", "780", "650"],
      ["وردة حمراء", "وردة واحدة طويلة الساق مع بطاقة.", "120"],
      ["أوركيد كاتليا", "نبتة أوركيد مزهرة في أصيصها.", "1250"],
    ]),
    listing: { short: "زهور طازجة تصلك في اليوم نفسه.", full: "باقات ومزهريات ونباتات من مشغلنا إلى باب بيتك. اختر اليوم، وأضف بطاقة، وتابع طلبك." },
  },
  tr: {
    account: { name: "Lale Çiçek", email: "cicek@yallapp.com.tr", phone: "+90 544 000 01 77" },
    name: "Lale Çiçek",
    categories: ["Buketler", "Vazoda", "Tek çiçekler", "Bitkiler"],
    products: flowers([
      ["Pembe Bahçe Buketi", "Bu sabah hazırlanan gül, lisyantus ve okaliptüs.", "1290"],
      ["Mavi Sis", "Yumuşak beyaz kâğıtta mavi cipso.", "850"],
      ["Bir Kucak Lale", "Kırmızı, turuncu ve beyaz otuz lale.", "990", "790"],
      ["Vazoda Lale ve Gül", "Vazosuyla birlikte, masaya hazır.", "1650"],
      ["Ayçiçeği Vazosu", "Ayçiçeği ve karanfil, sarı kurdeleyle.", "1250"],
      ["Düğün Çiçeği, 10 Dal", "Mevsiminde pembe ve beyaz.", "690", "550"],
      ["Kırmızı Gül", "Kartıyla birlikte uzun saplı tek gül.", "150"],
      ["Katleya Orkide", "Saksısında çiçekli orkide.", "1150"],
    ]),
    listing: { short: "Aynı gün teslim taze çiçekler.", full: "Atölyemizden kapınıza buketler, vazolar ve bitkiler. Günü seçin, kart ekleyin ve siparişinizi takip edin." },
  },
};

const PACKAGE = "com.laleflowers.app";
const pipeline = { authorization: `Bearer ${E2E.pipelineToken}` };
const file = (name: string, mimeType: string, text: string) => ({ name, mimeType, buffer: Buffer.from(text) });

/** The four categories under the shop's own names. */
async function renameCategories(page: Page, names: readonly string[]): Promise<void> {
  await page.goto("/dashboard/catalog/categories");
  const fields = page.locator('form input[id^="cat-"]');
  await expect(fields).toHaveCount(names.length);
  for (const [i, name] of names.entries()) {
    await fields.nth(i).fill(name);
    await fields.nth(i).press("Enter");
    await expect.poll(async () => (await page.locator(`[data-category="${name}"]`).count()) > 0).toBe(true);
  }
}

/** The store listing and the publishing step: the setup is complete. */
async function finishSetup(page: Page, lang: Lang, shop: Shop): Promise<void> {
  const t = say(lang);
  const field = (name: string) => page.locator(`[name="${name}"]`);
  await page.goto("/dashboard/setup?step=listing");
  await field("androidPackage").fill(PACKAGE);
  await field("iosBundleId").fill(PACKAGE);
  await field("storeTitle").fill(shop.name);
  await field("shortDescription").fill(shop.listing.short);
  await field("fullDescription").fill(shop.listing.full);
  await field("supportEmail").fill(shop.account.email);
  await field("privacyUrl").fill("https://yallapp.com.tr/privacy");
  await page.getByRole("button", { name: t("setup.saveContinue") }).click();
  await page.waitForURL(/step=publishing/);
  await page.locator('input[name="publishingModeChoice"][value="managed"]').check();
  await field("ascIssuerId").fill("69a6de7e-1234-4bcd-8ef0-123456789abc");
  await field("ascKeyId").fill("2X9R4HXF34");
  const p8 = String(generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey.export({ type: "pkcs8", format: "pem" }));
  await field("ascPrivateKeyFile").setInputFiles(file("AuthKey_2X9R4HXF34.p8", "application/octet-stream", p8));
  await field("firebaseAndroidFile").setInputFiles(
    file(
      "google-services.json",
      "application/json",
      JSON.stringify({
        project_info: { project_number: "123456789012", project_id: "lale-flowers" },
        client: [{ client_info: { mobilesdk_app_id: "1:123456789012:android:abc", android_client_info: { package_name: PACKAGE } }, api_key: [{ current_key: "AIzaSyTest" }] }],
      }),
    ),
  );
  const plist = { API_KEY: "AIzaSyTest", GCM_SENDER_ID: "123456789012", BUNDLE_ID: PACKAGE, PROJECT_ID: "lale-flowers", GOOGLE_APP_ID: "1:123456789012:ios:abc" };
  const keys = Object.entries(plist).map(([key, value]) => `<key>${key}</key><string>${value}</string>`);
  await field("firebaseIosFile").setInputFiles(file("GoogleService-Info.plist", "application/xml", `<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict>${keys.join("")}</dict></plist>`));
  await page.getByRole("button", { name: t("setup.saveFinish") }).click();
  await page.waitForURL(/\/dashboard\/builds/);
  await page.goto("/dashboard/publishing");
  await field("playCategory").selectOption("Shopping");
  await field("appStoreCategory").selectOption("Shopping");
  await field("contentRatingNotes").fill("A flower shop: no violence, no adult content, and nothing written by other users.");
  await page.getByRole("button", { name: t("publishing.saveListing") }).click();
  await expect(page.locator("form").filter({ has: field("playCategory") }).getByRole("status")).toBeVisible();
}

/** The shop's first build, reported ready by the pipeline. */
async function buildReady(page: Page, lang: Lang, appId: string): Promise<void> {
  // An app with Yallapp's own content can't build against this local server's http address: a WordPress shop's can.
  await page.goto("/dashboard/setup?step=website");
  await page.locator('input[name="backendChoice"][value="wordpress"]').check();
  await page.locator('input[name="siteUrl"]').fill("https://laleflowers.example");
  await page.getByRole("button", { name: say(lang)("setup.saveContinue") }).click();
  await page.waitForURL(/\/dashboard\/builds\?started=1$/);
  const queue = await (await page.request.get("/api/v1/builds/queue?limit=100", { headers: pipeline })).json();
  const build = queue.builds.find((b: { app_id: string }) => b.app_id === appId);
  expect(build, "the first build").toBeTruthy();
  const report = (data: object) => page.request.post(`/api/v1/builds/${build.id}/status`, { headers: pipeline, data });
  await report({ status: "building" });
  const files = "https://files.yallapp.com.tr/lale";
  const ready = await report({
    status: "ready",
    stages: { android: "done", ios: "done", upload_play: "done", upload_testflight: "done", app_review: "done" },
    artifacts: [
      { kind: "apk", url: `${files}/app.apk` },
      { kind: "aab", url: `${files}/app.aab` },
      { kind: "ipa", url: `${files}/app.ipa` },
      { kind: "keystore", url: `${files}/upload-key.zip` },
      { kind: "store_assets", url: `${files}/store-assets.zip` },
    ],
  });
  expect(ready.ok(), await ready.text()).toBe(true);
  // And its content from Yallapp again, as it was: the next build waits a few minutes for more saves.
  await page.goto("/dashboard/setup?step=website");
  await page.locator('input[name="backendChoice"][value="catalog"]').check();
  await page.getByRole("button", { name: say(lang)("setup.saveContinue") }).click();
  await page.waitForURL(/\/dashboard\/builds\?started=auto$/);
}

for (const [i, lang] of SHOT_LANGS.entries()) {
  test(`the dashboard's pictures, ${lang}`, async ({ browser }) => {
    test.setTimeout(420_000);
    const t = say(lang);
    const shop = SHOPS[lang];
    const page = await signUp(browser, lang, shop.account, `198.51.100.${210 + i}`);
    page.setDefaultTimeout(30_000);
    await activate(browser, shop.account, { plan: "pro" });
    await makeApp(page, lang, "store", shop.name);
    await ownProducts(page, lang, shop.products);
    await renameCategories(page, shop.categories);

    // The pages editor, with the real app beside it, as a guest: not its sign-in screen.
    await page.goto("/dashboard/pages");
    // The demo's welcome goes: the block still says it is a sample's.
    await page.getByRole("button", { name: t("pages.blockDelete", { n: 2 }), exact: true }).click();
    await page.getByRole("button", { name: t("pages.saveDraft"), exact: true }).click();
    await expect(page.locator("main").getByRole("status").first()).toBeVisible();
    await page.waitForTimeout(2_000);
    const preview = page.getByTestId("editor-preview");
    const appId = new URL((await preview.getAttribute("src"))!, page.url()).searchParams.get("token")!.split(".")[1]!;
    await page.evaluate((id) => localStorage.setItem(`yallapp.preview.${id}.settings.guest_mode`, "true"), appId);
    await page.reload();
    await page.getByRole("button", { name: t("pages.sizeSmall") }).click();
    // The page's list of blocks beside the phone, which stays in sight.
    await scrollTo(page, page.getByRole("heading", { name: t("pages.blocks"), level: 3, exact: true }), 40);
    // The app draws on a canvas: nothing in the page says when its pictures are in.
    await page.waitForTimeout(10_000);
    // The app a little further down, where its products are: it takes the wheel in the screen's own pixels.
    await preview.hover();
    await page.mouse.wheel(0, 175 * (await page.evaluate(() => window.devicePixelRatio)));
    await page.waitForTimeout(4_000);
    await keep(page, "dashboard-pages", lang);

    await reviewAccount(page, lang, shop.account, "/dashboard");
    await finishSetup(page, lang, shop);
    await page.goto("/dashboard/setup?step=branding");
    await keep(page, "dashboard-setup", lang);

    await buildReady(page, lang, appId);
    await page.goto("/dashboard/builds");
    await keep(page, "dashboard-builds", lang);
    await page.context().close();
  });
}
