import { expect, test, type Page } from "@playwright/test";
import { DEMO_COURSES, DEMO_DELIVERY_SERVICES } from "../../src/lib/demo/content";
import { E2E } from "../../playwright.config";
import { solidPng } from "./png";

/**
 * 127 Choosing your app from our real demos, both ways: a new account
 * starts on /start (what does your business do?), sees every demo once in
 * its own product's section (the App editor's light, Yallapp Studio's dark
 * with gold, 295 with every template it has), opens Nour Academy, makes it its own (name, logo, the colour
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

/** The App editor's ten demos, as the code has them (lib/demo/constants.ts). */
const EDITOR = ["lms", "store", "restaurant", "booking", "clinic", "fitness", "real_estate", "news", "events", "donations"];
/**
 * 295 Yallapp Studio's twenty-one demos in the page's order, by what a business does (teaching, food, delivery and rides,
 * cars, then the shops' sections), with how many templates stand on each one's shelf: its looks, and those that aren't one
 * (the five showrooms; Maarad and 311 the seven store looks with the clothes shop); 313 the flower shop has six looks. The shelf's first is the demo itself: its only a[data-demo].
 */
const SHELVES: Record<string, number> = {
  premium_academy: 2,
  instructors: 2,
  school: 4,
  food: 2,
  marketplace: 2,
  delivery: 2,
  rides: 2,
  taxi: 2,
  travel: 2,
  car_showroom: 5,
  clothes: 12,
  kids: 4,
  beauty: 4,
  decor: 4,
  crochet: 4,
  furniture: 4,
  toys: 4,
  flowers: 6,
  electronics: 4,
  mobiles: 4,
  computers: 4,
};
const STUDIO = Object.keys(SHELVES);
const TEMPLATES = Object.values(SHELVES).reduce((sum, n) => sum + n, 0);
/** A picture from public/screens at the size it is shown (next/image). */
const shown = (file: string) => new RegExp(`^/_next/image\\?url=%2Fscreens%2F${file.replaceAll(".", "\\.")}&w=\\d+&q=75$`);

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

/** Studio's shelves in view. */
const shelvesShown = (page: Page) => page.locator("[data-shelf]").evaluateAll((shelves) => shelves.filter((s) => (s as HTMLElement).offsetParent).map((s) => s.getAttribute("data-shelf")));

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
  await own.locator("[data-classic] > summary").click();
  await expect(own.locator('[data-section="editor"]')).toBeVisible();
  // Every demo once, in its own product's section, and nothing else.
  expect(await demosIn(own, "editor")).toEqual(EDITOR);
  expect(await demosIn(own, "studio")).toEqual(STUDIO);
  expect(await own.locator("a[data-demo]").count()).toBe(EDITOR.length + STUDIO.length);
  await expect(own.locator('[data-section="editor"]').getByText("10 apps")).toBeVisible();
  // 295 Each of Studio's with every template an app of its kind can start from, each template once.
  for (const [id, count] of Object.entries(SHELVES)) await expect(own.locator(`[data-shelf="${id}"] a[data-template]`), id).toHaveCount(count);
  const templates = await own.locator("a[data-template]").evaluateAll((links) => links.map((a) => a.getAttribute("data-template")));
<<<<<<< HEAD
  expect(TEMPLATES).toBe(68);
  expect(templates).toHaveLength(TEMPLATES);
  expect(new Set(templates).size).toBe(TEMPLATES);
  await expect(own.locator("[data-template-count]")).toHaveText("68 templates");
=======
  expect(TEMPLATES).toBe(79);
  expect(templates).toHaveLength(TEMPLATES);
  expect(new Set(templates).size).toBe(TEMPLATES);
  await expect(own.locator("[data-template-count]")).toHaveText("79 templates");
>>>>>>> origin/main
  // All of them are in the page as it comes, before any script.
  const page = await (await own.request.get("/start")).text();
  expect(page.match(/ data-template="/g)).toHaveLength(TEMPLATES);
  // The buttons show one kind of business, and the address keeps it.
  const kinds = own.getByRole("group", { name: "Show the templates for" });
<<<<<<< HEAD
  await expect(kinds.getByRole("button", { name: "All 68" })).toHaveAttribute("aria-pressed", "true");
=======
  await expect(kinds.getByRole("button", { name: "All 79" })).toHaveAttribute("aria-pressed", "true");
>>>>>>> origin/main
  await kinds.getByRole("button", { name: "Cars 5" }).click();
  await expect.poll(() => shelvesShown(own)).toEqual(["car_showroom"]);
  for (const id of ["majd", "diwan", "mizan", "layan", "raya"]) await expect(own.locator(`a[data-template="showroom_${id}"]`)).toBeVisible();
  await expect(own).toHaveURL(/\/start\?show=cars$/);
  await own.reload();
  await expect.poll(() => shelvesShown(own)).toEqual(["car_showroom"]);
  // Kids' clothes stand under Fashion and under Kids & toys.
  await kinds.getByRole("button", { name: "Kids & toys 8" }).click();
  await expect.poll(() => shelvesShown(own)).toEqual(["kids", "toys"]);
  await fitsPhone(own);
<<<<<<< HEAD
  await kinds.getByRole("button", { name: "All 68" }).click();
=======
  await kinds.getByRole("button", { name: "All 79" }).click();
>>>>>>> origin/main
  await expect.poll(() => shelvesShown(own)).toEqual(STUDIO);
  await expect(own).toHaveURL(/\/start$/);
  await own.locator("[data-classic] > summary").click();
  // Each card says its product, and shows the demo's own screenshot.
  for (const id of EDITOR) await expect(own.locator(`[data-section="editor"] a[data-demo="${id}"]`)).toContainText("App editor");
  await expect(own.locator('[data-section="studio"]').getByText("STUDIO", { exact: true })).toBeVisible();
  await expect(own.locator('a[data-demo="lms"] img')).toHaveAttribute("src", "/screens/academy-home.png");
  // 130 The demo itself is its look A's own picture; 295 at the size it is shown.
  await expect(own.locator('a[data-demo="premium_academy"] img')).toHaveAttribute("src", shown("premium-academy-sig-a-home.png"));
  await expect(own.locator('a[data-template="clothes_maarad"] img')).toHaveAttribute("src", shown("maarad-home.webp"));
  // Every card's and every template's picture is its own, and there to load.
  const pictures = await own.locator("a[data-demo] img, a[data-template] img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")!));
  expect(new Set(pictures).size).toBe(EDITOR.length + TEMPLATES);
  for (let i = 0; i < pictures.length; i += 8) {
    await Promise.all(
      pictures.slice(i, i + 8).map(async (src) => {
        const shot = await own.request.get(src);
        expect(shot.status(), src).toBe(200);
        // 278 Majd Motors' are small WebP pictures.
        expect(shot.headers()["content-type"], src).toMatch(/image\/(png|webp|jpeg)/);
      }),
    );
  }
  // 128.9 The demo's short loop plays while in view on its card, 295 or over the template it was filmed in; the picture its poster.
  expect(await own.locator("video[data-loop]").count()).toBe(EDITOR.length + STUDIO.length);
  for (const id of STUDIO) await expect(own.locator(`[data-shelf="${id}"] video[data-loop]`), id).toHaveCount(1);
  for (const [id, poster, slug] of [
    ["lms", "/screens/academy-home.png", "academy"],
    ["premium_academy", shown("premium-academy-sig-a-home.png"), "premium-academy"],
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
  await expect(still).toHaveAttribute("poster", shown("premium-academy-sig-a-home.png"));
  await own.waitForTimeout(800);
  await expect(still).toHaveAttribute("data-loop", "still");
  await expect(still.locator("source")).toHaveCount(0);
  expect(await still.evaluate((v: HTMLVideoElement) => v.paused && v.autoplay === false)).toBe(true);
  // Nor does the live app start by itself in a demo's phone: it waits for "Try it live".
  await own.locator("[data-classic] > summary").click();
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
  expect(await demosIn(own, "studio")).toEqual(STUDIO);
<<<<<<< HEAD
  await expect(own.locator("[data-template-count]")).toHaveText("68 تمبلت");
=======
  await expect(own.locator("[data-template-count]")).toHaveText("79 تمبلت");
>>>>>>> origin/main
  await expect(own.getByRole("group", { name: "اعرض تمبلتات" }).getByRole("button", { name: "العربيات 5" })).toBeVisible();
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

// 130 The Studio demos' Signature looks, 295 each a template on /start.
test("Masar Rides started in its look B is the horizon", async () => {
  await own.goto("/start?new=1&for=studio");
  // 267 The school has a third look, The crest, between its A and B; 312 a fourth, The model, before them all.
  expect(await own.locator('[data-shelf="school"] a[data-template]').evaluateAll((links) => links.map((a) => a.getAttribute("data-template")))).toEqual(["school_signature_d", "school_signature_a", "school_signature_c", "school_signature_b"]);
  await expect(own.locator('[data-shelf="school"]')).toContainText("4 templates");
  // A look opens its demo's page with it chosen; the demo itself, the page as it is.
  await expect(own.locator('a[data-template="rides_signature_b"]')).toHaveAttribute("href", "/start/rides?new=1&look=b");
  await own.locator('[data-section="studio"] a[data-demo="rides"]').click();
  await expect(own.getByRole("heading", { level: 1, name: "Masar Rides" })).toBeVisible();
  // Look A (the demo) chosen, its picture and name; look B a tap away.
  const looks = own.locator("[data-looks]");
  await expect(looks.getByRole("heading", { name: "Two templates to start from" })).toBeVisible();
  await expect(looks.locator('[data-look="a"] [aria-current="true"]')).toContainText("Living map");
  await expect(looks.locator('[data-look="a"] img')).toHaveAttribute("src", shown("rides-sig-a-home.png"));
  await expect(looks.locator('[data-look="b"] img')).toHaveAttribute("src", shown("rides-sig-b-home.png"));
  await expect(own.locator("[data-start-look]")).toHaveAttribute("data-start-look", "a");
  await expect(own.locator("[data-live-frame]")).toHaveCount(1);
  await looks.locator('[data-look="b"] a').click();
  await expect(own).toHaveURL(/\/start\/rides\?new=1&look=b$/);
  await expect(looks.locator('[data-look="b"] [aria-current="true"]')).toContainText("Horizon");
  // 295 The phones show the look that was chosen, by day and by night, not the demo's live app in look A.
  await expect(own.locator("[data-chosen-text]")).toContainText("Horizon");
  await expect(own.locator("[data-live-frame]")).toHaveCount(0);
  await expect(own.locator('[data-demo-page] img[src="/screens/rides-sig-b-home.png"]')).toBeVisible();
  await expect(own.locator('[data-demo-page] img[src="/screens/rides-sig-b-home-dark.png"]')).toHaveCount(1);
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

// 295 A template that is no demo's look was nowhere on /start: Maarad, the many boutiques.
test("Maarad, shown with the clothes shops, becomes a project with its own boutiques", async () => {
  await own.goto("/start?new=1&for=studio&show=fashion");
  await expect.poll(() => shelvesShown(own)).toEqual(["clothes", "kids"]);
  await own.locator('a[data-template="clothes_maarad"]').click();
  await expect(own).toHaveURL(/\/start\/clothes\?new=1&template=clothes_maarad$/);
  // Its own name, words and screens; the four looks of the clothes demo a tap away.
  await expect(own.getByRole("heading", { level: 1, name: "Maarad" })).toBeVisible();
  // The phone keeps its own picture: the live app and the one to try on a phone are the demo's.
  await expect(own.locator("[data-live-phone]")).toHaveAttribute("data-live-phone", "shot");
  await expect(own.locator("[data-live-frame], [data-live-try], [data-try-phone]")).toHaveCount(0);
  await expect(own.locator('[data-demo-page] img[src="/screens/maarad-home.webp"]')).toBeVisible();
  await expect(own.locator("[data-looks] li")).toHaveCount(SHELVES.clothes!);
  await expect(own.locator('[data-looks] li[data-template="clothes_maarad"] [aria-current="true"]')).toContainText("Maarad");
  await fitsPhone(own);
  await own.getByRole("link", { name: "Start with this app" }).click();
  await expect(own).toHaveURL(/\/start\/clothes\/make\?new=1&template=clothes_maarad$/);
  await expect(own.getByText("STUDIO · from Maarad")).toBeVisible();
  await expect(own.locator('[data-template="clothes_maarad"]')).toHaveText("The template: Maarad");
  await own.getByLabel("Your app's name").fill("Selin Mall");
  await own.getByRole("button", { name: "Create my app" }).click();
  await expect(own).toHaveURL(/\/studio\/editor\?from=demo$/);
  await expect(own.locator("[data-first-steps]")).toContainText("Maarad");
  // Back leads to the group it was chosen in.
  await own.goto("/start?new=1&for=studio&show=fashion");
  await expect(own.locator('[data-show="fashion"]')).toHaveAttribute("aria-pressed", "true");
  expect(problems).toEqual([]);
});

// 311 The seven store looks stand with the clothes shops, beside the looks there were.
test("a store look becomes a project with the garments its scenes draw", async () => {
  await own.goto("/start?new=1&for=studio&show=fashion");
  for (const look of ["sabgha", "asli", "bayt", "dolab", "koshk", "malaab", "tarzi"]) await expect(own.locator(`a[data-template="clothes_${look}"] img`)).toHaveAttribute("src", shown(`look-${look}-home.webp`));
  await own.locator('a[data-template="clothes_sabgha"]').click();
  await expect(own.getByRole("heading", { level: 1, name: "Sabgha" })).toBeVisible();
  await expect(own.locator('[data-demo-page] img[src="/screens/look-sabgha-home.webp"]')).toBeVisible();
  // The five pieces it brings, not the clothes demo's.
  await expect(own.locator("[data-demo-page]")).toContainText("products inside5");
  await fitsPhone(own);
  await own.getByRole("link", { name: "Start with this app" }).click();
  await own.getByLabel("Your app's name").fill("Selin Dye");
  await own.getByRole("button", { name: "Create my app" }).click();
  await expect(own).toHaveURL(/\/studio\/editor\?from=demo$/);
  await expect(own.locator('[data-look-scene="sabgha/hero"]').first()).toBeVisible();
  await expect(own.locator('[data-look-scene="sabgha/hero"] img').first()).toBeVisible();
  await expect(own.locator("[data-first-steps]")).toContainText("Sabgha");
  await expect(own.locator("[data-first-steps]")).toContainText("5 products");
  expect(problems).toEqual([]);
});
