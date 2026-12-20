import { expect, test, type Page } from "@playwright/test";
import { DEMO_COURSES, DEMO_DELIVERY_SERVICES } from "../../src/lib/demo/content";
import { E2E } from "../../playwright.config";
import { solidPng } from "./png";

/**
 * 127 Choosing your app from our real demos, both ways: a new account
 * starts on /start (what does your business do?), sees every demo once in
 * its own product's section (the App editor's light, Yallapp Studio's dark
 * with gold), opens Nour Academy, makes it its own (name, logo, the colour
 * taken from the logo) and lands in the dashboard's editor with the demo's
 * pages, its courses marked "From Nour Academy" and its first steps; then,
 * in Arabic and dark, "New project" in Studio opens the same page with
 * Studio chosen, and Sahm Express becomes a Studio project in Studio's
 * editor, with the demo's own words where its template had brackets. Every
 * page fits a phone.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Selin Kaya", email: `choose-app-${suffix}@choose.test`, password: "selin-choose-strong-password-1" };
/** Its own address, so this spec's sign-up doesn't count against the other specs' per-IP limits. */
const extraHTTPHeaders = { "x-forwarded-for": "198.51.100.127" };
let own: Page;
const problems: string[] = [];

/** The App editor's ten demos and Studio's ten, as the code has them (lib/demo/constants.ts). */
const EDITOR = ["lms", "store", "restaurant", "booking", "clinic", "fitness", "real_estate", "news", "events", "donations"];
// 131.20 Leqaa, the flower shop, last.
// 278 Majd Motors, the car showroom, after Safra (the kinds' order).
const STUDIO = ["premium_academy", "instructors", "food", "marketplace", "delivery", "rides", "taxi", "school", "travel", "car_showroom", "flowers"];
// 208 Studio's shop types with a demo (Lujain, the clothes shop): a shop-type card under its section, after the big cards.
// 209 210 211 Every type has its demo now, in page order (Fashion, Beauty, Home, Kids & toys, Shopping). Kids' clothes is a
// card in Fashion and a shortcut (data-section-demo) in Kids & toys: each demo has exactly one a[data-demo].
const SHOP_TYPES = ["clothes", "kids", "beauty", "furniture", "decor", "crochet", "toys", "electronics", "mobiles", "computers"];

test.beforeAll(async ({ browser }) => {
  // 128.9 The team has made the demo apps (Admin › Demo apps): the demos' pages run them live.
  test.setTimeout(240_000);
  const admin = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": "203.0.113.129" } });
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.demosAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
  // 156 Refreshing demo apps already there asks first: they lose what was changed on them in Studio.
  admin.on("dialog", (dialog) => void dialog.accept());
  await admin.goto("/admin/demos");
  await admin.getByRole("button", { name: /Create the regular demo apps|Refresh all regular demo apps/ }).click();
  await expect(admin.getByRole("status")).toContainText("up to date", { timeout: 90_000 });
  await admin.goto("/admin/demos?family=studio");
  await admin.getByRole("button", { name: /Create Studio's demo apps|Refresh all of Studio's demo apps/ }).click();
  await expect(admin.getByRole("status")).toContainText("up to date", { timeout: 90_000 });
  await admin.close();

  own = await browser.newPage({ extraHTTPHeaders });
  // Not the browser's notes, nor the app preview's own fonts (the Flutter app in Pages & look) cut off when the test moves on.
  const browserNote = /was preloaded using link preload|WebGL|GL Driver Message|Flutter Web engine failed|Failed to load font|^TypeError: Failed to fetch$/;
  own.on("console", (m) => {
    if ((m.type() === "error" || m.type() === "warning") && !m.location().url.includes("/api/v1/fonts/") && !browserNote.test(m.text())) problems.push(`${m.type()} on ${own.url()}: ${m.text()}`);
  });
  own.on("pageerror", (e) => problems.push(`pageerror on ${own.url()}: ${e.message}`));});

test.afterAll(async () => {
  await own.close();
});

/** No sideways scrolling at a phone's width. */
async function fitsPhone(page: Page): Promise<void> {
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.setViewportSize(size);
}

const demosIn = (page: Page, section: "editor" | "studio") => page.locator(`[data-section="${section}"] a[data-demo]`).evaluateAll((links) => links.map((a) => a.getAttribute("data-demo")));

test("a new account chooses Nour Academy and gets the whole demo in the app editor", async () => {
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 532 000 0127");
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  // 1 · What does your business do?
  await expect(own.getByRole("heading", { level: 1, name: "What does your business do?" })).toBeVisible();
  await expect(own.getByText("Welcome, Selin")).toBeVisible();
  // Studio first and large; the app editor's types below it, folded under a quiet "Other app types".
  const order = await own.locator('[data-section="studio"], [data-classic]').evaluateAll((els) => els.map((e) => (e.hasAttribute("data-classic") ? "classic" : "studio")));
  expect(order).toEqual(["studio", "classic"]);
  await expect(own.locator('[data-section="studio"]')).toBeVisible();
  await expect(own.locator('[data-section="editor"]')).toBeHidden();
  await own.getByText("Other app types").click();
  await expect(own.locator('[data-section="editor"]')).toBeVisible();
  // Every demo once, in its own product's section, and nothing else.
  expect(await demosIn(own, "editor")).toEqual(EDITOR);
  expect(await demosIn(own, "studio")).toEqual([...STUDIO, ...SHOP_TYPES]);
  expect(await own.locator("a[data-demo]").count()).toBe(EDITOR.length + STUDIO.length + SHOP_TYPES.length);
  // 208 The big cards, then the shop-type cards; the shop section's shortcuts to the big cards aren't data-demo.
  expect(await own.locator('[data-section="studio"] a[data-demo]:not([data-shop-type])').evaluateAll((links) => links.map((a) => a.getAttribute("data-demo")))).toEqual(STUDIO);
  expect(await own.locator('[data-section="studio"] a[data-shop-type][data-demo]').evaluateAll((links) => links.map((a) => a.getAttribute("data-demo")))).toEqual(SHOP_TYPES);
  // The shortcuts: kids' clothes again under Kids & toys (209), the flower shop and the marketplace under Shopping.
  expect(await own.locator('[data-section="studio"] a[data-section-demo]').evaluateAll((links) => links.map((a) => a.getAttribute("data-section-demo")))).toEqual(["kids", "flowers", "marketplace"]);
  await expect(own.locator('[data-shop-section="kids"] a[data-section-demo="kids"]')).toHaveAttribute("href", "/start/kids");
  for (const id of [...STUDIO, ...SHOP_TYPES]) expect(await own.locator(`a[data-demo="${id}"]`).count(), id).toBe(1);
  await expect(own.locator('[data-section="editor"]').getByText("10 apps")).toBeVisible();
  // 208 Studio's count is every demo it offers, each once: its ten, then the ten shop types (209, 210, 211).
  expect(new Set(SHOP_TYPES).size).toBe(SHOP_TYPES.length);
  // 278 And Majd Motors: twenty-one.
  await expect(own.locator('[data-section="studio"]').getByText("21 apps")).toBeVisible();
  // Each card says its product, and shows the demo's own screenshot.
  for (const id of EDITOR) await expect(own.locator(`[data-section="editor"] a[data-demo="${id}"]`)).toContainText("App editor");
  for (const id of STUDIO) await expect(own.locator(`[data-section="studio"] a[data-demo="${id}"]`)).toContainText("STUDIO");
  await expect(own.locator('a[data-demo="lms"] img')).toHaveAttribute("src", "/screens/academy-home.png");
  // 130 A Studio card's first phone is its look A (the demo, its own picture), look B beside it.
  await expect(own.locator('a[data-demo="premium_academy"] img').first()).toHaveAttribute("src", "/screens/premium-academy-sig-a-home.png");
  // Every card's screenshot is there to load.
  for (const src of await own.locator("a[data-demo] img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")!))) {
    const shot = await own.request.get(src);
    expect(shot.status(), src).toBe(200);
    // 278 Majd Motors' are small WebP pictures.
    expect(shot.headers()["content-type"], src).toMatch(/image\/(png|webp)/);
  }
  // 128.9 Each card's phone plays the demo's short loop while in view, the screenshot its poster.
  expect(await own.locator("a[data-demo] video[data-loop]").count()).toBe(EDITOR.length + STUDIO.length);
  for (const [id, poster, slug] of [
    ["lms", "/screens/academy-home.png", "academy"],
    ["premium_academy", "/screens/premium-academy-sig-a-home.png", "premium-academy"],
  ] as const) {
    const loop = own.locator(`a[data-demo="${id}"] video[data-loop]`);
    await loop.scrollIntoViewIfNeeded();
    await expect(loop).toHaveAttribute("poster", poster);
    await expect(loop).toHaveAttribute("data-loop", "playing");
    for (const type of ["webm", "mp4"]) await expect(loop.locator(`source[type="video/${type}"]`)).toHaveAttribute("src", `/loops/${slug}.${type}`);
    await expect.poll(() => loop.evaluate((v: HTMLVideoElement) => v.muted && !v.paused && v.playsInline)).toBe(true);
  }
  for (const file of ["/loops/academy.webm", "/loops/academy.mp4", "/loops/premium-academy.webm"]) {
    const loop = await own.request.get(file);
    expect(loop.status(), file).toBe(200);
    expect(loop.headers()["content-type"], file).toMatch(/^video\//);
  }
  // Reduced motion: the poster only, nothing plays or loads.
  await own.emulateMedia({ reducedMotion: "reduce" });
  await own.reload();
  const still = own.locator('a[data-demo="premium_academy"] video[data-loop]');
  await still.scrollIntoViewIfNeeded();
  await expect(still).toHaveAttribute("poster", "/screens/premium-academy-sig-a-home.png");
  await own.waitForTimeout(800);
  await expect(still).toHaveAttribute("data-loop", "still");
  await expect(still.locator("source")).toHaveCount(0);
  expect(await still.evaluate((v: HTMLVideoElement) => v.paused && v.autoplay === false)).toBe(true);
  // Nor does the live app start by itself in a demo's phone: it waits for "Try it live".
  await own.getByText("Other app types").click();
  await own.locator('a[data-demo="lms"]').click();
  await expect(own.locator("[data-live-try]")).toHaveAccessibleName("Try it live");
  await own.waitForTimeout(1500);
  await expect(own.locator("[data-live-frame]")).toHaveCount(0);
  await own.emulateMedia({ reducedMotion: "no-preference" });
  await own.goBack();
  await expect(own.getByRole("heading", { level: 1, name: "What does your business do?" })).toBeVisible();

  // The app editor's own "New app" opens its types; Studio still comes first.
  await own.goto("/start?for=editor");
  await expect(own.locator("[data-classic]")).toHaveAttribute("open", "");
  await expect(own.locator('[data-section="studio"]')).toBeVisible();
  // The other ways in stay.
  await expect(own.getByRole("link", { name: "Describe my business" })).toHaveAttribute("href", "/dashboard/builder");
  await expect(own.getByText("Use my website")).toBeVisible();
  await fitsPhone(own);

  // 2 · Try a real app.
  await own.locator('a[data-demo="lms"]').click();
  await expect(own).toHaveURL(/\/start\/[a-z-]+$/);
  await expect(own.getByRole("heading", { level: 1, name: "Nour Academy" })).toBeVisible();
  await expect(own.locator("[data-demo-page]")).toHaveAttribute("data-product", "editor");
  await expect(own.getByText("APP EDITOR", { exact: true })).toBeVisible();
  await expect(own.getByRole("link", { name: "Teaching and courses" })).toBeVisible();
  const shots = await own.locator("[data-demo-page] img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")));
  expect(shots.sort()).toEqual(["/screens/academy-course.png", "/screens/academy-home.png", "/screens/academy-lesson.png"]);
  // 128.9 The middle phone: the demo's screenshot first (as the page comes), then the real demo app
  // running in it (the app preview with the demo app's preview link, in English and light), once it has its pages.
  const served = await (await own.request.get(own.url())).text();
  expect(served).toContain('data-live-phone="shot"');
  expect(served).not.toContain("data-live-frame");
  const phone = own.locator("[data-live-phone]");
  await expect(phone.locator("img")).toHaveAttribute("src", "/screens/academy-home.png");
  await expect(own.locator("[data-live-frame]")).toHaveAttribute("src", /^\/preview-app\/index\.html\?token=p1\.[0-9a-f-]{36}\.\d+\.0\.[\w-]+&lang=en&theme=light$/);
  await expect(own.locator("[data-live-frame]")).toHaveAttribute("title", "Nour Academy, running live");
  await expect(phone).toHaveAttribute("data-live-phone", "live", { timeout: 60_000 });
  await expect(own.locator("[data-live-frame]")).toHaveCSS("opacity", "1");
  await expect(own.locator("[data-live-full]")).toHaveAttribute("href", /^\/preview-app\/index\.html\?token=.+&lang=en$/);
  await expect(own.locator('[data-fact="items"]')).toContainText(`${DEMO_COURSES.length}`);
  await expect(own.locator('[data-fact="items"]')).toContainText("courses inside");
  await expect(own.locator('[data-fact="languages"]')).toContainText("3");
  await expect(own.getByText("Opens in the app editor")).toBeVisible();
  // The teaching apps in Studio, in their dark section.
  expect(await own.locator('[data-section="studio"] [data-demo]').evaluateAll((cards) => cards.map((c) => c.getAttribute("data-demo")))).toEqual(["premium_academy", "instructors"]);
  // Try it on the phone: the demo's number and code, as /demo has them.
  await own.getByText("Try it on your phone").click();
  await expect(own.locator("[data-try-phone]")).toContainText("+1 202 555 0123");
  await fitsPhone(own);

  // 3 · Make it yours.
  await own.getByRole("link", { name: "Start with this app" }).click();
  await expect(own).toHaveURL(/\/start\/[a-z-]+\/make$/);
  await expect(own.getByRole("heading", { level: 1, name: "Make it yours" })).toBeVisible();
  await expect(own.getByText("APP EDITOR · from Nour Academy")).toBeVisible();
  await expect(own.locator("[data-comes]")).toContainText(`${DEMO_COURSES.length} courses with lessons`);
  await expect(own.locator("[data-comes]")).toContainText("Sign-in and the account menu");
  await own.getByLabel("Your app's name").fill("Selin's Academy");
  await expect(own.locator("[data-preview]")).toContainText("Selin's Academy");
  // The logo: its colour is taken, and the icon made from it.
  await own.locator("#logo-file").setInputFiles({ name: "selin-logo.png", mimeType: "image/png", buffer: solidPng(240, 240, [31, 92, 74]) });
  await expect(own.getByText("We made the app's icon from it")).toBeVisible();
  await expect(own.getByRole("radio", { name: "Your logo's colour, chosen" })).toBeVisible();
  await expect(own.locator("[data-preview-bar]")).toHaveAttribute("data-preview-bar", "#1F5C4A");
  await fitsPhone(own);
  await own.getByRole("button", { name: "Create my app" }).click();

  // 4 · The editor on first open: the app editor, with the demo's pages and its first steps.
  await expect(own).toHaveURL(/\/dashboard\/pages\?from=demo$/);
  await expect(own.locator('[data-product="editor"]')).toHaveText("APP EDITOR");
  const steps = own.locator("[data-first-steps]");
  await expect(steps.getByRole("heading", { name: "Your first steps" })).toBeVisible();
  await expect(steps).toContainText("1 of 4 done");
  await expect(steps.locator('[data-step="brand"][data-done]')).toBeVisible();
  await expect(steps).toContainText(`Your app has Nour Academy's ${DEMO_COURSES.length} courses.`);
  await expect(own.getByText("Tap anything in the app to change it")).toBeVisible();
  await expect(steps.getByRole("button", { name: "Remove the demo's things" })).toBeVisible();
  // Its real courses, marked the demo's.
  await steps.getByRole("link", { name: "Open my courses" }).click();
  await expect(own).toHaveURL(/\/dashboard\/courses$/);
  await expect(own.getByText(DEMO_COURSES[0]!.title).first()).toBeVisible();
  await expect(own.locator("[data-from-demo]")).toHaveCount(DEMO_COURSES.length);
  await expect(own.locator("[data-from-demo]").first()).toHaveText("From Nour Academy · change");
  // The app is the demo's kind, named and branded by the owner.
  await own.goto("/dashboard/setup?step=branding");
  await expect(own.getByLabel("App name")).toHaveValue("Selin's Academy");
  await fitsPhone(own);

  // The first steps are kept with the app: a step marked done, the demo's things removed, then hidden.
  await own.goto("/dashboard/pages");
  await steps.getByRole("button", { name: "Remove the demo's things" }).click();
  await expect(own).toHaveURL(/\/dashboard\/pages\?samplesRemoved=all\.\d+$/);
  await expect(steps).toContainText("2 of 4 done");
  await steps.getByRole("button", { name: "I did this" }).click();
  await expect(steps).toContainText("3 of 4 done");
  await steps.getByRole("button", { name: "Hide these steps" }).click();
  await expect(own.locator("[data-first-steps]")).toHaveCount(0);
  await own.reload();
  await expect(own.locator("[data-first-steps]")).toHaveCount(0);
});

test("in Arabic and dark, Studio's New project opens the same page with Studio chosen, and Sahm Express becomes a Studio project", async () => {
  await own.context().addCookies([{ name: "yallapp_lang", value: "ar", url: E2E.baseURL }]);
  await own.emulateMedia({ colorScheme: "dark" });
  await own.goto("/studio");
  await own.locator('a[href="/start?new=1&for=studio"]').first().click();
  await expect(own).toHaveURL(/\/start\?new=1&for=studio$/);
  await expect(own.locator("[data-picker-step]")).toHaveAttribute("dir", "rtl");
  await expect(own.locator("html")).toHaveAttribute("lang", "ar");
  await expect(own.getByRole("heading", { level: 1, name: "شغلك إيه؟" })).toBeVisible();
  // Studio first; the App editor's types folded below it.
  await expect(own.locator('[data-section="studio"]')).toBeVisible();
  await expect(own.locator('[data-section="editor"]')).toBeHidden();
  expect(await demosIn(own, "studio")).toEqual([...STUDIO, ...SHOP_TYPES]);
  // Dark: the page in Midnight, Studio's cards dark with gold.
  await expect.poll(() => own.locator("[data-picker-step]").evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(14, 13, 36)");
  await fitsPhone(own);

  await own.locator('[data-section="studio"] a[data-demo="delivery"]').click();
  await expect(own.getByRole("heading", { level: 1, name: "Sahm Express" })).toBeVisible();
  await expect(own.locator("[data-demo-page]")).toHaveAttribute("data-product", "studio");
  await expect(own.locator("[data-demo-page]").getByText("STUDIO", { exact: true })).toBeVisible();
  await expect(own.getByText("بيفتح في Yallapp Studio")).toBeVisible();
  // 128.9 The live app in Arabic and dark, as the page.
  await expect(own.locator("[data-live-frame]")).toHaveAttribute("src", /&lang=ar&theme=dark$/);
  await expect(own.locator("[data-live-phone]")).toHaveAttribute("data-live-phone", "live", { timeout: 60_000 });
  await fitsPhone(own);
  // On a phone it waits for a tap, the screenshot shown until then.
  await own.setViewportSize({ width: 375, height: 800 });
  await own.reload();
  await expect(own.locator("[data-live-phone]")).toHaveAttribute("data-live-phone", "shot");
  await expect(own.locator("[data-live-phone] img")).toHaveAttribute("src", "/screens/sahm-home.png");
  await expect(own.locator("[data-live-frame]")).toHaveCount(0);
  await own.locator("[data-live-try]").click();
  await expect(own.locator("[data-live-frame]")).toHaveAttribute("src", /&lang=ar&theme=dark$/);
  await expect(own.locator("[data-live-phone]")).toHaveAttribute("data-live-phone", "live", { timeout: 60_000 });
  await expect.poll(() => own.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await own.setViewportSize({ width: 1280, height: 720 });
  await own.getByRole("link", { name: "ابدأ بالتطبيق ده" }).click();
  await expect(own.getByText("STUDIO · من Sahm Express")).toBeVisible();
  await expect(own.locator("[data-comes]")).toContainText(`${DEMO_DELIVERY_SERVICES.length}`);
  await own.getByLabel("اسم تطبيقك").fill("Selin Express");
  // No logo: the icon is made from the name; a colour of the five.
  await own.locator('button[data-colour="#B4235A"]').click();
  await expect(own.locator("[data-preview-bar]")).toHaveAttribute("data-preview-bar", "#B4235A");
  await fitsPhone(own);
  await own.getByRole("button", { name: "اعمل تطبيقي" }).click();

  // Studio's editor, the project marked Studio, its first steps over the canvas.
  await expect(own).toHaveURL(/\/studio\/editor\?from=demo$/);
  await expect(own.locator('header [data-product="studio"]')).toHaveText("STUDIO");
  const steps = own.locator("[data-first-steps]");
  await expect(steps.getByRole("heading", { name: "أول خطواتك" })).toBeVisible();
  await expect(steps).toContainText("دوس على أي حاجة في التطبيق عشان تغيّرها");
  // The demo's own words where its template asked for the owner's: no brackets left.
  // 128 The approved home's route card picks up at the demo's own street, 132.40 in Arabic: the dashboard's language is the project's main one.
  await expect(own.getByText("شارع عباس العقاد", { exact: true })).toBeVisible();
  await expect(own.getByText("[اسم الشارع]")).toHaveCount(0);
  await expect(own.getByText("[Street name]")).toHaveCount(0);
  // Its delivery services, the demo's, marked so.
  await own.goto("/studio/project/delivery");
  await expect(own.locator("[data-from-demo]")).toHaveCount(DEMO_DELIVERY_SERVICES.length);
  await expect(own.locator("[data-from-demo]").first()).toHaveText("من Sahm Express · غيّر");
  // A Studio project, not a regular app: the Studio editor, never the dashboard's.
  await own.goto("/studio");
  await expect(own.getByRole("article").filter({ hasText: "Selin Express" })).toHaveCount(1);
  await own.context().clearCookies({ name: "yallapp_lang" });
  await own.emulateMedia({ colorScheme: "light" });
  expect(problems).toEqual([]);
});

// 130 The Studio demos' two Signature looks.
test("every Studio demo shows its two looks, and Masar Rides started in its look B is the horizon", async () => {
  await own.goto("/start?new=1&for=studio");
  // Each Studio card shows both looks.
  // 267 The school has a third look, The crest, between its A and B.
  // 278 But Majd Motors: no looks of its own (its template Majd), its car beside its home.
  for (const id of STUDIO.filter((d) => d !== "car_showroom")) await expect(own.locator(`[data-section="studio"] a[data-demo="${id}"] [data-looks]`)).toHaveAttribute("data-looks", id === "school" ? "a c b" : "a b");
  await expect(own.locator('[data-section="studio"] a[data-demo="car_showroom"] [data-looks]')).toHaveCount(0);
  await expect(own.locator('[data-section="studio"] a[data-demo="car_showroom"] img').nth(1)).toHaveAttribute("src", "/screens/showroom-majd-car.webp");
  await expect(own.locator('[data-section="studio"] a[data-demo="school"] [data-looks]')).toHaveText("3 looks");
  await own.locator('[data-section="studio"] a[data-demo="rides"]').click();
  await expect(own.getByRole("heading", { level: 1, name: "Masar Rides" })).toBeVisible();
  // Look A (the demo) chosen, its picture and name; look B a tap away.
  const looks = own.locator("[data-looks]");
  await expect(looks.getByRole("heading", { name: "Two looks to start from" })).toBeVisible();
  await expect(looks.locator('[data-look="a"] [aria-current="true"]')).toContainText("Living map");
  await expect(looks.locator('[data-look="a"] img')).toHaveAttribute("src", "/screens/rides-sig-a-home.png");
  await expect(looks.locator('[data-look="b"] img')).toHaveAttribute("src", "/screens/rides-sig-b-home.png");
  await expect(own.locator("[data-start-look]")).toHaveAttribute("data-start-look", "a");
  await looks.locator('[data-look="b"] a').click();
  await expect(own).toHaveURL(/\/start\/rides\?new=1&look=b$/);
  await expect(looks.locator('[data-look="b"] [aria-current="true"]')).toContainText("Horizon");
  await fitsPhone(own);
  await own.getByRole("link", { name: "Start with this app" }).click();
  await expect(own).toHaveURL(/\/start\/rides\/make\?new=1&look=b$/);
  await expect(own.locator("[data-look]")).toHaveText("In the look: Look B · Horizon");
  await own.getByLabel("Your app's name").fill("Selin Rides");
  await own.getByRole("button", { name: "Create my app" }).click();
  // Studio's editor, the home the horizon's: "Where to, …?" large over the tilted city.
  await expect(own).toHaveURL(/\/studio\/editor\?from=demo$/);
  await expect(own.getByText("Where to, Omar?").first()).toBeVisible();
  expect(problems).toEqual([]);
});
