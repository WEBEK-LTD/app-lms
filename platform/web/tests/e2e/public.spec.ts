import { expect, test } from "@playwright/test";
import { BLOG_POSTS } from "../../src/content/blog";
import { DOCS } from "../../src/content/docs";
import { companyNotice, LEGAL_COMPANY } from "../../src/lib/company";

/** 292.11 "small": the footer of the sign-in, sign-up and password pages, without the company's registered office. */
const PAGES: { path: string; heading: RegExp; footer: true | "small" }[] = [
  { path: "/", heading: /Make a mobile app for your business/, footer: true },
  { path: "/solutions", heading: /An app for the way your business works/, footer: true },
  { path: "/solutions/academy", heading: /A mobile app for your academy and online courses/, footer: true },
  { path: "/solutions/store", heading: /Turn your online store into a mobile app/, footer: true },
  { path: "/solutions/bookings", heading: /Appointments, booked in your own app/, footer: true },
  { path: "/solutions/clinic", heading: /Your clinic, booked from your patients. phones/, footer: true },
  { path: "/docs/clinics", heading: /Clinics: doctors, visits and the intake form/, footer: true },
  { path: "/solutions/restaurant", heading: /Your own restaurant ordering app/, footer: true },
  { path: "/docs/restaurants", heading: /Restaurants and cafés: menu, delivery, kitchen/, footer: true },
  { path: "/solutions/fitness", heading: /Your classes, booked from your members. phones/, footer: true },
  { path: "/docs/fitness", heading: /Gyms and studios: timetable, classes and memberships/, footer: true },
  { path: "/solutions/real-estate", heading: /Your listings, with search, favorites and messages/, footer: true },
  { path: "/solutions/car-showroom", heading: /Your showroom, open on every customer.s phone/, footer: true },
  { path: "/features", heading: /Everything your app needs, built in/, footer: true },
  { path: "/integrations", heading: /Turn your WordPress, Shopify or Wix site into an app/, footer: true },
  { path: "/how-it-works", heading: /From sign-up to the app stores in five steps/, footer: true },
  { path: "/pricing", heading: /What your mobile app costs, plan by plan/, footer: true },
  { path: "/yallapp-studio", heading: /Design your app your way, element by element/, footer: true },
  { path: "/demo/studio", heading: /See what a Studio project looks like/, footer: true },
  { path: "/docs/yallapp-studio", heading: /Yallapp Studio: design your app freely/, footer: true },
  { path: "/faq", heading: /Questions, answered/, footer: true },
  { path: "/contact", heading: /Talk to us/, footer: true },
  { path: "/docs", heading: /Yallapp documentation/, footer: true },
  { path: "/blog", heading: /How to get a mobile app for your business/, footer: true },
  { path: "/blog/turn-wordpress-website-into-an-app", heading: /How to turn your WordPress website into a mobile app/, footer: true },
  { path: "/docs/getting-started", heading: /Welcome to Yallapp/, footer: true },
  { path: "/docs/google-play", heading: /Publish on Google Play/, footer: true },
  { path: "/docs/push-notifications", heading: /Push notifications with Firebase/, footer: true },
  { path: "/docs/shopify", heading: /Connect Shopify/, footer: true },
  { path: "/docs/my-own-api", heading: /Connect your own API/, footer: true },
  { path: "/docs/store-rejections", heading: /If the store rejects your app/, footer: true },
  { path: "/developers", heading: /The Yallapp API reference/, footer: true },
  { path: "/terms", heading: /Terms of service/, footer: true },
  { path: "/privacy", heading: /Privacy policy/, footer: true },
  { path: "/refund", heading: /Refund policy/, footer: true },
  { path: "/sign-in", heading: /Sign in/, footer: "small" },
  { path: "/sign-up", heading: /Create your account/, footer: "small" },
  { path: "/forgot-password", heading: /Reset your password/, footer: "small" },
  { path: "/this-page-does-not-exist", heading: /We can't find this page/, footer: true },
];

for (const width of [360, 1280]) {
  test.describe(`public pages at ${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const page of PAGES) {
      test(`${page.path} renders without horizontal scroll`, async ({ page: tab }) => {
        const response = await tab.goto(page.path);
        expect(response?.status()).toBe(page.path === "/this-page-does-not-exist" ? 404 : 200);
        await expect(tab.getByRole("heading", { level: 1, name: page.heading })).toBeVisible();
        const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        const footer = tab.getByRole("contentinfo");
        await expect(footer).toContainText(`© ${new Date().getFullYear()} Yallapp`);
        // 292 The company that runs Yallapp, with its number.
        await expect(footer).toContainText(companyNotice("en", { office: page.footer !== "small" }));
      });
    }

    // 292.11 The same line on the sign-in and sign-up pages in the other languages.
    for (const lang of ["ar", "tr"] as const) {
      for (const path of ["/sign-in", "/sign-up"]) {
        test(`/${lang}${path} names the company without horizontal scroll`, async ({ page: tab }) => {
          await tab.goto(`/${lang}${path}`);
          await expect(tab.getByRole("contentinfo")).toContainText(companyNotice(lang, { office: false }));
          expect(await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        });
      }
    }
  });
}

// The site's header fits a 1280 px laptop in every language: Turkish's longer labels once pushed it 19 px past the edge,
// so every Turkish page scrolled sideways.
for (const path of ["/", "/ar", "/tr"]) {
  test(`the header of ${path} fits at 1280 px`, async ({ page: tab }) => {
    await tab.setViewportSize({ width: 1280, height: 900 });
    await tab.goto(path);
    const over = await tab.evaluate(() => {
      const width = document.documentElement.clientWidth;
      let most = document.documentElement.scrollWidth - width;
      for (const el of document.querySelectorAll("header *")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) most = Math.max(most, r.right - width, -r.left);
      }
      return most;
    });
    expect(over).toBeLessThanOrEqual(0);
  });
}

test("the landing page has the plans, the steps and the full footer", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  // 54 Home is the first menu entry, marked on the home page; the logo leads home too.
  await expect(nav.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
  await expect(page.getByRole("contentinfo").getByRole("navigation", { name: "Product" }).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Yallapp home" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("banner").getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/sign-up");
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");

  // 32 Four plan cards with prices, limits, highlights and a button each.
  await expect(page.getByRole("heading", { level: 2, name: "A plan for every app" })).toBeVisible();
  // Not "Studio's own plans", which stand on the page too (310 the real estate company's is offered from the start).
  const plans = page.getByRole("list", { name: "Plans", exact: true });
  for (const name of ["Starter", "Growth", "Pro", "Business"]) {
    await expect(plans.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
    // 299.18 The plan goes with the visitor to the sign-up.
    await expect(plans.getByRole("link", { name: `Start with ${name}` })).toHaveAttribute("href", new RegExp(`^/sign-up\\?plan=${name.toLowerCase()}(&period=\\w+)?$`));
  }
  await expect(plans.locator('[data-plan="growth"]')).toContainText("Most popular");
  await expect(plans.locator('[data-plan="starter"]')).toContainText("On request");
  await expect(plans.locator('[data-plan="starter"]')).toContainText("Up to 1,000 users");
  await expect(plans.locator('[data-plan="growth"]')).toContainText("Android and iOS");
  await expect(plans.locator('[data-plan="growth"]')).toContainText("Full page editor");
  await expect(plans.locator('[data-plan="starter"]')).toContainText("Simple page editor");
  await expect(page.getByRole("link", { name: "Compare all features" })).toHaveAttribute("href", "/pricing");
  // Equal heights side by side on a wide screen, once the page's styles are in (a slow runner measured the cards before).
  const heights = () => plans.locator("[data-plan]").evaluateAll((cards) => cards.map((c) => Math.round(c.getBoundingClientRect().height)));
  await expect.poll(async () => new Set(await heights()).size).toBe(1);

  // 41 Every plan card shows the marks of its stores: the Android stores on Starter, the App Store too from Growth.
  const storeNames = ["Google Play", "Apple App Store", "Samsung Galaxy Store", "Huawei AppGallery", "Xiaomi GetApps"];
  for (const [plan, names] of [
    ["starter", storeNames.filter((n) => n !== "Apple App Store")],
    ["growth", storeNames],
    ["pro", storeNames],
    ["business", storeNames],
  ] as const) {
    const marks = plans.locator(`[data-plan="${plan}"]`).getByRole("list", { name: /app stores$/ });
    await expect(marks.getByRole("img")).toHaveCount(names.length);
    for (const name of names) await expect(marks.getByRole("img", { name, exact: true })).toHaveCount(1);
  }
  // 138 Every plan: we publish on Google Play and the App Store.
  await expect(plans.locator('[data-plan="pro"]')).toContainText("5 app stores · We publish for you on Google Play and the App Store");
  await expect(plans.locator('[data-plan="starter"]')).toContainText("4 app stores · We publish for you on Google Play");

  // 41 The Works with strip replaced the numbers strip: real brands, named, never "partners".
  await expect(page.getByRole("region", { name: "Yallapp in numbers" })).toHaveCount(0);
  const strip = page.getByRole("region", { name: "Publish to the stores, connect what you already use" });
  await expect(strip.getByText("Works with", { exact: true })).toBeVisible();
  await expect(strip).not.toContainText(/partner/i);
  await expect(strip).toContainText("are trademarks of their owners and don't mean they endorse Yallapp");
  const stores = strip.getByRole("list", { name: "App stores, payments and messaging" });
  for (const name of [...storeNames, "WhatsApp", "Firebase", "iyzico", "Kashier", "Fawaterk", "Stripe", "PayPal"]) await expect(stores.getByRole("img", { name, exact: true })).toHaveCount(1);
  await expect(stores.getByRole("img", { name: "Xiaomi GetApps" })).toHaveCount(1);
  const platforms = strip.getByRole("list", { name: "Websites and platforms" });
  for (const name of ["WordPress", "WooCommerce", "Shopify", "Wix", "Salla", "Zid", "Tutor LMS", "SimplyBook.me"]) await expect(platforms.getByRole("img", { name, exact: true })).toHaveCount(1);
  // Every logo has a name; the loop's second copy is hidden from assistive technology.
  const labels = await strip.locator("[data-brand]").evaluateAll((chips) => chips.map((c) => c.getAttribute("aria-label") ?? ""));
  expect(labels.length).toBeGreaterThan(20);
  for (const label of labels) expect(label.trim().length).toBeGreaterThan(1);
  expect(await strip.getByRole("img").count()).toBe(labels.length / 2);
  await expect(page.locator("[data-steps-timeline] > li")).toHaveCount(5);
  await expect(page.getByRole("heading", { level: 2, name: "One platform, eleven kinds of Studio apps" })).toBeVisible();
  // Studio's kinds first, each in its own Studio look; the app editor's kinds in one quiet line below.
  // 289 With the multi-boutique fashion app: eleven.
  await expect(page.locator("[data-studio-kind]")).toHaveCount(11);
  await expect(page.locator('[data-studio-kind="fashion_boutiques"]')).toHaveAttribute("href", "/yallapp-studio/fashion-boutiques");
  await expect(page.locator('[data-studio-kind="clothes"] img').first()).toHaveAttribute("src", /clothes-sig-c-home/);
  await expect(page.locator("[data-classic-kinds] a")).toHaveCount(11);

  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} Yallapp`);
  // 292 The company that runs Yallapp, with its number and registered office.
  await expect(footer).toContainText(companyNotice("en"));
  await expect(footer).toContainText("are trademarks of their owners");
  await expect(footer).not.toContainText(/16326894|Shelton/);
  // 72, 294 The three support numbers, each with where it's for.
  for (const [number, link, place] of [
    ["+1 623 887 5265", "https://wa.me/16238875265", "International"],
    ["+90 541 847 79 76", "https://wa.me/905418477976", "In Türkiye"],
    ["+20 104 256 0010", "https://wa.me/201042560010", "In Egypt"],
  ] as const) {
    await expect(footer.getByRole("link", { name: number })).toHaveAttribute("href", link);
    await expect(footer.getByRole("link", { name: number })).toContainText(place);
  }
  await expect(footer.getByRole("link", { name: "Refund policy" })).toHaveAttribute("href", "/refund");
  await expect(footer.getByRole("link", { name: "Documentation" })).toHaveAttribute("href", "/docs");
});

test("the Works with strip scrolls, pauses under the pointer and stands still for less motion", async ({ browser }) => {
  // 41 Moving by default; paused while hovered.
  const moving = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await moving.goto("/");
  const track = moving.locator(".marquee-track").first();
  await expect.poll(() => track.evaluate((t) => getComputedStyle(t).animationName)).toBe("marquee");
  await moving.locator(".marquee").first().hover();
  await expect.poll(() => track.evaluate((t) => getComputedStyle(t).animationPlayState)).toBe("paused");
  await moving.close();
  // Still and wrapped, the loop's copy hidden, when the visitor prefers less motion; nothing overflows a phone.
  const still = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await still.goto("/");
  await expect.poll(() => still.locator(".marquee-track").first().evaluate((t) => getComputedStyle(t).animationName)).toBe("none");
  await expect(still.locator('.marquee-list[aria-hidden="true"]').first()).toBeHidden();
  await expect(still.getByRole("img", { name: "Xiaomi GetApps" }).first()).toBeVisible();
  expect(await still.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await still.close();
});

test("the public site follows dark mode, and (73) the sign-in page too", async ({ browser }) => {
  // 41 Midnight page and Ivory text on public pages; the dark bands stay dark.
  const dark = await browser.newPage({ colorScheme: "dark" });
  await dark.goto("/pricing");
  const colors = await dark.evaluate(() => ({ body: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color }));
  expect(colors).toEqual({ body: "rgb(14, 13, 36)", text: "rgb(244, 239, 230)" });
  await expect(dark.getByRole("contentinfo")).toHaveCSS("background-color", "rgb(14, 13, 36)");
  await dark.goto("/sign-in");
  expect(await dark.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(14, 13, 36)");
  await dark.close();
});

test("the contact page says where the team is, and the legal pages name the company that runs Yallapp", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("main")).toContainText("Our team is in Cairo, Egypt");
  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "17. Disputes and your rights" })).toBeVisible();
  // 77 The business is responsible for its app's chat.
  await expect(page.getByRole("heading", { name: "11. Chat in your app" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText(`a company registered in England and Wales under company number ${LEGAL_COMPANY.number}`);
  await expect(page.getByRole("main")).not.toContainText(/16326894|Shelton/);
  await page.goto("/privacy");
  await expect(page.getByRole("main")).toContainText(`${LEGAL_COMPANY.name} is the data controller`);
});

test("the phones on the landing page have thin bezels that scale with their size", async ({ page }) => {
  // 19 One frame everywhere: the bezel is about 2.6% of the phone's width (3 to 10 px), the corners about 14%.
  await page.goto("/");
  const phones = await page.locator("[data-phone-frame] > .phone-body").evaluateAll((bodies) =>
    bodies
      .filter((b) => (b as HTMLElement).offsetWidth > 0)
      .map((b) => {
        const style = getComputedStyle(b);
        return { width: (b as HTMLElement).offsetWidth, bezel: parseFloat(style.paddingTop), radius: parseFloat(style.borderTopLeftRadius) };
      }),
  );
  expect(phones.length).toBeGreaterThan(3);
  for (const phone of phones) {
    expect(phone.bezel).toBeGreaterThanOrEqual(3);
    expect(phone.bezel).toBeLessThanOrEqual(Math.max(3, phone.width * 0.03));
    expect(phone.radius / phone.width).toBeCloseTo(0.14, 2);
  }
});

test("every menu link opens its own page and marks it", async ({ page }) => {
  const pages = [
    { group: null, name: "Home", path: "/" },
    // 103R Studio has its own list on the bar, with "New": its page, the apps made in it and its demo.
    { group: "Studio", name: "Yallapp Studio", path: "/yallapp-studio" },
    { group: "Studio", name: "School app", path: "/yallapp-studio/school" },
    { group: "Studio", name: "Rides and taxis app", path: "/yallapp-studio/rides" },
    { group: "Studio", name: "Delivery & couriers app", path: "/yallapp-studio/delivery" },
    { group: "Studio", name: "Multi-vendor app", path: "/yallapp-studio/multi-vendor" },
    { group: "Studio", name: "Academy app", path: "/yallapp-studio/academy" },
    { group: "Studio", name: "Flower shop app", path: "/yallapp-studio/flowers" },
    // 208 to 211 Every shop type's story.
    { group: "Studio", name: "Clothes shop app", path: "/yallapp-studio/clothes" },
    { group: "Studio", name: "Cosmetics shop app", path: "/yallapp-studio/beauty" },
    { group: "Studio", name: "Kids' clothes shop app", path: "/yallapp-studio/kids" },
    { group: "Studio", name: "Toy shop app", path: "/yallapp-studio/toys" },
    { group: "Studio", name: "Home decor shop app", path: "/yallapp-studio/decor" },
    { group: "Studio", name: "Crochet shop app", path: "/yallapp-studio/crochet" },
    { group: "Studio", name: "Furniture shop app", path: "/yallapp-studio/furniture" },
    { group: "Studio", name: "Electronics shop app", path: "/yallapp-studio/electronics" },
    { group: "Studio", name: "Phone shop app", path: "/yallapp-studio/mobiles" },
    { group: "Studio", name: "Computers shop app", path: "/yallapp-studio/computers" },
    { group: "Product", name: "Solutions", path: "/solutions" },
    { group: "Product", name: "Features", path: "/features" },
    { group: "Product", name: "Integrations", path: "/integrations" },
    { group: "Product", name: "How it works", path: "/how-it-works" },
    { group: null, name: "Pricing", path: "/pricing" },
    { group: null, name: "Demo", path: "/demo" },
    { group: "Resources", name: "Docs", path: "/docs" },
    { group: "Resources", name: "FAQ", path: "/faq" },
    { group: "Resources", name: "API reference", path: "/developers" },
    { group: null, name: "Contact", path: "/contact" },
  ];
  for (const target of pages) {
    await page.goto(target.path === "/" ? "/pricing" : "/");
    const nav = page.getByRole("navigation", { name: "Main" });
    if (target.group) await nav.getByRole("button", { name: target.group }).click();
    await nav.getByRole("link", { name: new RegExp(`^${target.name}`) }).click();
    await expect(page).toHaveURL(new RegExp(`${target.path}$`));
    const here = page.getByRole("navigation", { name: "Main" });
    if (target.group) {
      // The section's button is marked; its list shows the page as current.
      const button = here.getByRole("button", { name: target.group });
      await expect(button).toHaveAttribute("aria-current", "true");
      await button.click();
      await expect(here.getByRole("link", { name: new RegExp(`^${target.name}`) })).toHaveAttribute("aria-current", "page");
    } else {
      await expect(here.getByRole("link", { name: new RegExp(`^${target.name}`) })).toHaveAttribute("aria-current", "page");
    }
  }
  await page.goto("/pricing");
  // 146 The plans first; every feature folded under "Compare plans".
  await expect(page.getByRole("heading", { name: "Plans for regular apps" })).toBeVisible();
  await expect(page.locator("details[data-compare-all] > summary")).toContainText("Compare plans");
  const nav = page.getByRole("navigation", { name: "Main" });
  const studio = nav.getByRole("button", { name: "Studio New" });
  await studio.click();
  const list = page.locator(`#${await studio.getAttribute("aria-controls")}`);
  await expect(list.getByText("Apps made in Studio")).toBeVisible();
  await expect(list.getByRole("link", { name: /^Studio demo/ })).toHaveAttribute("href", "/demo/studio");
  // Product's list keeps the regular apps' pages.
  await nav.getByRole("button", { name: "Product" }).click();
  await expect(nav.getByRole("link", { name: /^Solutions/ })).toHaveAttribute("href", "/solutions");
  await expect(nav.getByRole("link", { name: /^Yallapp Studio/ })).toHaveCount(0);
});

test("Yallapp Studio's Arabic page plays the Arabic film", async ({ page }) => {
  await page.goto("/ar/yallapp-studio");
  const film = page.locator("[data-studio-video] video");
  await expect(film).toHaveAttribute("src", "/videos/studio-hero-ar.mp4");
  await expect(film).toHaveAttribute("poster", "/videos/studio-hero-ar.jpg");
  await expect(page.locator("[data-studio-video]").getByRole("button", { name: /^(تشغيل|إيقاف) الصوت$/ })).toBeVisible();
});

test("103R Yallapp Studio has its own page: the editor, apps made in it, Studio-only types, the differences and its own plans", async ({ page }) => {
  await page.goto("/yallapp-studio");
  // The team's film plays by itself in the phone frame at the top, with a sound button (with sound where the browser allows it, muted until the first tap elsewhere).
  const film = page.locator("[data-studio-video] video");
  await expect(film).toHaveAttribute("src", "/videos/studio-hero-en.mp4");
  await expect(film).toHaveAttribute("poster", "/videos/studio-hero-en.jpg");
  await expect(page.locator("[data-studio-video]").getByRole("button", { name: /^Turn the sound (on|off)$/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Design your app your way, element by element" })).toBeVisible();
  await expect(page.getByRole("img", { name: /^The Yallapp Studio editor/ }).first()).toBeVisible();
  // 130.49 Real screenshots of the Studio demos in their Signature looks, A and B, light and dark; none of the older pictures anywhere.
  for (const screen of ["sofra-home", "taxi-sig-a-home-dark", "school-sig-b-home", "premium-academy-sig-a-home-dark", "rides-sig-b-home"]) {
    await expect(page.locator(`#apps img[src*="${screen}.png"]`)).toHaveCount(1);
  }
  await expect(page.locator("#apps figcaption").first()).toHaveText("Sofra Eats · Look A · Light");
  for (const screen of ["sahm-job", "lamha-home", "rawaq-home", "nakhla-home"]) await expect(page.locator(`#kinds img[src*="${screen}.png"]`)).toHaveCount(1);
  for (const screen of ["studio-cafe-home", "studio-cafe-home-dark", "delivery-send", "delivery-shipment", "delivery-courier", "food-restaurants", "food-menu", "food-order", "rides-where", "rides-ride", "rides-driver", "taxi-map", "taxi-ride", "taxi-driver", "school-today", "school-homework", "school-classroom", "teachers-list", "teachers-teacher", "teachers-desk", "sahm-send", "sahm-shipment", "sahm-courier"]) {
    await expect(page.locator(`main img[src*="${screen}.png"]`)).toHaveCount(0);
  }
  await expect(page.locator("[data-studio-only]").filter({ hasText: "Delivery & couriers" })).toContainText("Only in Studio");
  await expect(page.locator("[data-studio-only]").filter({ hasText: "Delivery & couriers" })).toContainText("Yallapp Courier");
  // Studio's other project types.
  for (const kind of ["Rides and taxis", "Multi-vendor apps", "Academies with many teachers", "Schools", "Universities", "Travel: hotels and flights", "Car showrooms"]) {
    await expect(page.locator("[data-studio-only]").filter({ has: page.getByRole("heading", { level: 3, name: kind, exact: true }) })).toContainText("Only in Studio");
  }
  // 299.10 Each leads to its story, or to its demo while it has none.
  await expect(page.locator('[data-studio-only="car_showroom"]').getByRole("link")).toHaveAttribute("href", "/yallapp-studio/car-showroom");
  await expect(page.locator('[data-studio-only="travel"]').getByRole("link")).toHaveAttribute("href", "/demo/studio#travel");
  await expect(page.getByRole("link", { name: "Restaurant & café" })).toHaveAttribute("href", "/solutions/restaurant");
  // Regular apps next to Studio projects.
  const differences = page.getByRole("table", { name: "Regular apps and Studio projects" });
  await expect(differences.getByRole("columnheader")).toContainText(["Topic", "Regular apps", "Yallapp Studio"]);
  await expect(differences.getByRole("row", { name: /^Plans/ })).toContainText("Starter, Growth, Pro and Business");
  await expect(differences.getByRole("row", { name: /^Plans/ })).toContainText("a Studio project is paid on a Studio plan only");
  // Studio's own plans: the offered ones, or on request; what every plan has and what changes plan by plan.
  const plans = page.locator("#plans [data-studio-plans]");
  await expect(page.getByRole("heading", { level: 2, name: "Studio's own plans" })).toBeVisible();
  await expect(plans.locator("[data-studio-on-request], [data-plan]").first()).toBeVisible();
  await expect(plans.locator('[data-plan="starter"], [data-plan="growth"], [data-plan="pro"], [data-plan="business"]')).toHaveCount(0);
  await expect(plans.getByRole("heading", { name: "Every Studio plan has" })).toBeVisible();
  // 217 The home page's night band, its link to every plan on the pricing page.
  await expect(page.locator("#plans.pr-night-band").getByRole("link", { name: "See all plans" })).toHaveAttribute("href", "/pricing");
  await expect(page.getByRole("link", { name: "Start a Studio project" })).toHaveAttribute("href", "/sign-up");
  await page.getByRole("link", { name: "See the Studio demo" }).first().click();
  await expect(page).toHaveURL(/\/demo\/studio$/);
});

test("217 a Studio story shows Studio's plans in the home page's night band, in its own words", async ({ page }) => {
  for (const [path, title, all] of [
    ["/yallapp-studio/school", "The Studio plans", "All plans and prices"],
    ["/ar/yallapp-studio/school", "باقات Studio", "كل الباقات والأسعار"],
  ] as const) {
    await page.goto(path);
    const band = page.locator("#plans.pr-night-band");
    await expect(band.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await expect(band.locator("[data-studio-plans] [data-studio-basics]")).toBeVisible();
    await expect(band.getByRole("link", { name: all })).toHaveAttribute("href", path.startsWith("/ar") ? "/ar/pricing" : "/pricing");
  }
  // The story's opening still leads to the band.
  await page.goto("/yallapp-studio/school");
  await page.getByRole("link", { name: "See the plans" }).first().click();
  await expect(page).toHaveURL(/\/yallapp-studio\/school#plans$/);
  await expect(page.locator("#plans.pr-night-band")).toBeInViewport();
});

test("104.8 Yallapp Courier, live maps and schools on the features page, in the FAQ and in its own guide", async ({ page }) => {
  await page.goto("/features");
  await expect(page.getByRole("heading", { level: 2, name: "Live maps, couriers and drivers" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Schools, universities and academies" })).toBeVisible();
  await expect(page.locator("#maps").getByText("Yallapp Courier", { exact: true }).first()).toBeVisible();
  await page.goto("/faq");
  await expect(page.getByText("What is Yallapp Courier?")).toBeVisible();
  await page.goto("/docs/yallapp-courier");
  await expect(page.getByRole("heading", { level: 1, name: "Yallapp Courier for your couriers" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "What a courier does" })).toBeVisible();
  await page.goto("/ar/docs/yallapp-courier");
  await expect(page.getByRole("heading", { level: 1, name: "Yallapp Courier لمناديبك" })).toBeVisible();
});

test("103R the Studio demo has its own page; the regular demo stays as it is", async ({ page }) => {
  await page.goto("/demo/studio");
  await expect(page.getByRole("heading", { level: 1, name: "See what a Studio project looks like" })).toBeVisible();
  // 130.49 Each Studio demo in its two looks, light and dark, in place of the café.
  await expect(page.getByRole("heading", { level: 2, name: "A café designed in Studio" })).toHaveCount(0);
  // 131.20 And Leqaa, the flower shop: ten; 208 and Lujain, the clothes shop: eleven; 209 210 211 and the nine other shop types: twenty.
  // 278 Majd Motors has no looks of its own (its template Majd), 310 nor has Nasma, the real estate company: still twenty.
  await expect(page.locator("[data-studio-looks]")).toHaveCount(20);
  // 299.11 The apps listed at the top, each leading to its own part, and each one's other looks folded under one button.
  await expect(page.locator("[data-demo-list] a")).toHaveCount(22);
  await page.locator("[data-demo-list]").getByRole("link", { name: "Lamha Taxi" }).click();
  await expect(page).toHaveURL(/\/demo\/studio#taxi$/);
  await expect(page.locator("#h-taxi")).toBeInViewport();
  await expect(page.getByRole("heading", { level: 3, name: "Looks to start from" }).first()).toBeHidden();
  for (const button of await page.locator("[data-more-looks] summary").all()) await button.click();
  await expect(page.getByRole("heading", { level: 3, name: "Looks to start from" }).first()).toBeVisible();
  await expect(page.locator('[data-studio-looks="food-delivery"] figcaption')).toHaveText(["Look A · Dark", "Look B · Light", "Look B · Dark"]);
  // Studio's own project types as demo apps, signed in to with the shared demo number.
  await expect(page.getByTestId("demo-phone")).toHaveText("+1 202 555 0123");
  for (const name of ["Sahm Express", "Sofra Eats", "Zad", "Masar Rides", "Lamha Taxi", "Nakhla School", "Rawaq Academy", "Leqaa", "Lujain", "Velours", "Toota", "Toot", "Sakan", "Ghurza", "Rukn", "Madar", "Nova", "Nawah", "Majd Motors"]) await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "The editor behind them" })).toBeVisible();
  for (const screen of [
    "food-delivery-sig-a-home-dark",
    // 124.7 Each Studio demo as its app is: its Studio home and two of its screens.
    "sahm-home",
    "sahm-tracking",
    "sahm-job",
    "sofra-home",
    "sofra-menu",
    "sofra-order",
    "zad-home",
    "zad-market",
    "zad-tracking",
    "masar-home",
    "masar-where",
    "masar-driver",
    "lamha-home",
    "lamha-ride",
    "lamha-driver",
    "nakhla-home",
    "nakhla-parent",
    "nakhla-classroom",
    "rawaq-home",
    "rawaq-teacher",
    "rawaq-desk",
    "premium-home",
    "premium-course",
    "premium-lesson",
    "safra-explore",
    "safra-hotel",
    "safra-trip",
    // 130.49 Their looks A by night and B by day and by night.
    "delivery-sig-a-home-dark",
    "delivery-sig-b-home",
    "delivery-sig-b-home-dark",
    "multi-vendor-sig-b-home-dark",
    "rides-sig-b-home",
    "taxi-sig-b-home-dark",
    "school-sig-a-home-dark",
    "teachers-sig-b-home",
    "premium-academy-sig-b-home-dark",
    "travel-sig-b-home",
    "studio-editor",
    "studio-home",
    "studio-project",
  ]) {
    await expect(page.locator(`main img[src*="${screen}.${/^studio-(editor|home|project)$/.test(screen) ? "webp" : "png"}"]`).first()).toBeVisible();
  }
  // 124.7 None of the pictures drawn with the app's plain defaults; 130.49 nor the café's.
  for (const screen of ["studio-cafe-home", "studio-cafe-home-dark", "food-restaurants", "food-menu", "food-order", "rides-where", "rides-ride", "rides-driver", "taxi-map", "taxi-ride", "taxi-driver", "school-today", "school-homework", "school-classroom", "teachers-list", "teachers-teacher", "teachers-desk", "sahm-send", "sahm-shipment", "sahm-courier"]) {
    await expect(page.locator(`main img[src*="${screen}.png"]`)).toHaveCount(0);
  }
  // 299.5 It is in Studio's list, which is marked (Demo is the regular apps' page), and the regular demo apps are a link away.
  const main = page.getByRole("navigation", { name: "Main" });
  await expect(main.getByRole("link", { name: "Demo", exact: true })).not.toHaveAttribute("aria-current");
  await expect(main.getByRole("button", { name: /^Studio/ })).toHaveAttribute("aria-current", "true");
  await main.getByRole("button", { name: /^Studio/ }).click();
  await expect(main.getByRole("link", { name: /^Studio demo/ })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Demo apps of regular apps" }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByRole("heading", { level: 1, name: "Try a real app on your phone" })).toBeVisible();
  await expect(page.locator("main img[src*=\"studio-\"]")).toHaveCount(0);
});

test("130.49 a Studio kind's solution page shows its demo as it is now, in its two looks, light and dark", async ({ page }) => {
  await page.goto("/solutions/delivery");
  for (const screen of ["sahm-home", "sahm-tracking", "sahm-job"]) await expect(page.locator(`main img[src*="${screen}.png"]`).first()).toBeVisible();
  const looks = page.locator('#looks [data-studio-looks="delivery"]');
  await expect(looks.locator("figcaption")).toHaveText(["Look A · Light", "Look A · Dark", "Look B · Light", "Look B · Dark"]);
  for (const screen of ["delivery-sig-a-home-dark", "delivery-sig-b-home", "delivery-sig-b-home-dark"]) await expect(looks.locator(`img[src*="${screen}.png"]`)).toHaveCount(1);
  await page.goto("/ar/solutions/school");
  // 312 The school's model, its look D, comes first; its other looks after it.
  await expect(page.locator('#looks [data-studio-looks="school"] figcaption').first()).toHaveText("الشكل D · فاتح");
  for (const screen of ["delivery-send", "school-today", "school-homework"]) await expect(page.locator(`main img[src*="${screen}.png"]`)).toHaveCount(0);
});

test("260.8 the car showroom's page shows the app's own screens, its photos, its five templates and (278) its demo, in each language", async ({ page }) => {
  await page.goto("/solutions/car-showroom");
  for (const screen of ["showroom-diwan-home", "showroom-cars", "showroom-car", "showroom-rent"]) await expect(page.locator(`main img[src*="${screen}.webp"]`).first()).toBeVisible();
  const templates = page.locator("#templates");
  await expect(templates.getByRole("heading", { level: 3 })).toHaveText(["Majd", "Diwan", "Mizan", "Layan", "Raya"]);
  for (const screen of ["showroom-majd-home", "showroom-diwan-home", "showroom-mizan-home", "showroom-layan-home", "showroom-raya-home"]) await expect(templates.locator(`img[src*="${screen}.webp"]`)).toHaveCount(1);
  await expect(page.locator('main img[src*="showroom-photos"]')).toHaveCount(3);
  // 278 Its demo app now: the page's demo box leads to Majd Motors on Studio's demo page.
  await expect(page.locator('main a[href="/demo/studio#car-showroom"]')).toHaveCount(1);
  await page.goto("/ar/solutions/car-showroom");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("معرضك مفتوح على هاتف كل عميل");
  await expect(page.locator("#templates").getByRole("heading", { level: 3 })).toHaveText(["مجد", "ديوان", "ميزان", "ليان", "راية"]);
  await page.goto("/tr/solutions/car-showroom");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Galeriniz, her müşterinin telefonunda açık");
});

test("103R pricing keeps the regular plans and Studio's own plans apart, with the differences", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { level: 2, name: "Plans for regular apps" })).toBeVisible();
  const regular = page.locator("#regular [data-pricing-plans]");
  for (const name of ["Starter", "Growth", "Pro", "Business"]) await expect(regular.getByRole("heading", { level: 3, name, exact: true })).toBeVisible();
  await expect(regular.locator('[data-plan^="studio_"]')).toHaveCount(0);
  await expect(page.locator("#regular")).toContainText("Studio projects are paid on Studio's own plans, not on these.");
  const studio = page.locator("#studio");
  await expect(studio.getByRole("heading", { level: 2, name: "Studio's own plans" })).toBeVisible();
  await expect(studio.locator('[data-plan="starter"], [data-plan="growth"], [data-plan="pro"], [data-plan="business"]')).toHaveCount(0);
  await expect(page.getByRole("table", { name: "Regular apps and Studio projects" })).toBeVisible();
  // The home page has its Studio section, and the footer links to the Studio page and its demo.
  await page.goto("/");
  const section = page.locator("[data-home-studio]");
  await expect(section.getByRole("heading", { level: 2, name: "Yallapp Studio: design your app freely" })).toBeVisible();
  await expect(section.getByRole("link", { name: "Discover Yallapp Studio" })).toHaveAttribute("href", "/yallapp-studio");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Yallapp Studio", exact: true })).toHaveAttribute("href", "/yallapp-studio");
  await expect(footer.getByRole("link", { name: "Studio demo", exact: true })).toHaveAttribute("href", "/demo/studio");
  // The footer's own column for the apps made in Studio.
  const apps = footer.getByRole("navigation", { name: "Apps made in Studio" });
  await expect(apps.getByRole("link", { name: "School app" })).toHaveAttribute("href", "/yallapp-studio/school");
  await expect(apps.getByRole("link", { name: "Multi-vendor app" })).toHaveAttribute("href", "/yallapp-studio/multi-vendor");
  await expect(apps.getByRole("link", { name: "Academy app" })).toHaveAttribute("href", "/yallapp-studio/academy");
  await expect(apps.getByRole("link", { name: "Flower shop app" })).toHaveAttribute("href", "/yallapp-studio/flowers");
  // 208 And the clothes shop: seven; 209 210 211 and every other shop type's: sixteen.
  await expect(apps.getByRole("link", { name: "Clothes shop app", exact: true })).toHaveAttribute("href", "/yallapp-studio/clothes");
  for (const [name, slug] of [["Cosmetics shop app", "beauty"], ["Kids' clothes shop app", "kids"], ["Toy shop app", "toys"], ["Home decor shop app", "decor"], ["Crochet shop app", "crochet"], ["Furniture shop app", "furniture"], ["Electronics shop app", "electronics"], ["Phone shop app", "mobiles"], ["Computers shop app", "computers"]]) {
    await expect(apps.getByRole("link", { name, exact: true })).toHaveAttribute("href", `/yallapp-studio/${slug}`);
  }
  // 266.6 And the car showroom's: seventeen.
  await expect(apps.getByRole("link", { name: "Car showroom app", exact: true })).toHaveAttribute("href", "/yallapp-studio/car-showroom");
  // 289 And the multi-boutique fashion app's: eighteen.
  await expect(apps.getByRole("link", { name: "Multi-boutique fashion app", exact: true })).toHaveAttribute("href", "/yallapp-studio/fashion-boutiques");
  await expect(apps.getByRole("link")).toHaveCount(18);
});

test("299.3, 299.5 the header stays inside the page at every laptop width, and Studio's list fits the screen, in three languages", async ({ page }) => {
  for (const lang of ["", "/ar", "/tr"]) {
    for (const width of [1024, 1280, 1400, 1536]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(`${lang}/features`);
      await page.evaluate(() => document.fonts.ready);
      const at = `${lang || "/en"} ${width}`;
      const bar = page.locator("header[data-site-theme] > div");
      // What the bar holds is no wider than the bar, and the page doesn't scroll sideways.
      expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth), at).toBeLessThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), at).toBeLessThanOrEqual(0);
      await bar.getByRole("button", { name: /^Studio/ }).click();
      const list = page.locator("[data-wide-list]");
      await expect(list.getByRole("link")).toHaveCount(22);
      const box = (await list.boundingBox())!;
      expect(box.x, at).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, at).toBeLessThanOrEqual(width);
      expect(box.y + box.height, at).toBeLessThanOrEqual(700);
      await page.keyboard.press("Escape");
      await expect(list).toBeHidden();
    }
  }
});

test("299.13 an icon keeps its place while its font is on the way", async ({ page }) => {
  // Without the fonts an icon is its name in letters: "arrow_forward" pushed what stands beside it, and the page moved when the font came.
  await page.route(/\.woff2(\?|$)/, (route) => route.abort());
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/pricing", "/ar/pricing", "/features"]) {
    await page.goto(path);
    // As wide with its letters as without them.
    const wide = await page.locator(".material-symbols-rounded.flex-none:visible").evaluateAll((icons) =>
      icons
        .filter((icon) => {
          const name = icon.textContent;
          const before = (icon as HTMLElement).offsetWidth;
          icon.textContent = "";
          const own = (icon as HTMLElement).offsetWidth;
          icon.textContent = name;
          return before !== own;
        })
        .map((icon) => icon.textContent),
    );
    expect(wide, path).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${path} sideways`).toBeLessThanOrEqual(0);
  }
});

test("the menu's lists open with the keyboard and close on Escape or a click outside", async ({ page }) => {
  await page.goto("/pricing");
  const nav = page.getByRole("navigation", { name: "Main" });
  const product = nav.getByRole("button", { name: "Product" });
  await expect(product).toHaveAttribute("aria-expanded", "false");
  await product.focus();
  await page.keyboard.press("Enter");
  await expect(product).toHaveAttribute("aria-expanded", "true");
  const list = page.locator(`#${await product.getAttribute("aria-controls")}`);
  await expect(list.getByRole("link", { name: /^Solutions/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(product).toHaveAttribute("aria-expanded", "false");
  await expect(list).toBeHidden();
  await expect(product).toBeFocused();
  // Arrow down opens the list on its first link; arrows move between links.
  await page.keyboard.press("ArrowDown");
  await expect(list.getByRole("link", { name: /^Solutions/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(list.getByRole("link", { name: /^Features/ })).toBeFocused();
  // One list at a time.
  await nav.getByRole("button", { name: "Resources" }).click();
  await expect(product).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("button", { name: "Resources" })).toHaveAttribute("aria-expanded", "true");
  // A click outside the list, on the page below.
  await page.mouse.click(20, 600);
  await expect(nav.getByRole("button", { name: "Resources" })).toHaveAttribute("aria-expanded", "false");
});

test("on a phone the menu opens full screen, keeps focus and closes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/features");
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toBeHidden();
  await toggle.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");
  // The list with the page the visitor is on starts open; 299.5 the others are folded, so the whole menu shows at once.
  await expect(menu.getByRole("link", { name: /^Features/ })).toHaveAttribute("aria-current", "page");
  await expect(menu.getByRole("link", { name: /^API reference/ })).toBeHidden();
  const resources = menu.getByRole("button", { name: "Resources" });
  await expect(resources).toHaveAttribute("aria-expanded", "false");
  await resources.click();
  await expect(menu.getByRole("link", { name: /^API reference/ })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
  await expect(menu.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "/sign-up");
  // Focus stays in the menu: back past the logo to the last link, and on to the first.
  await menu.getByRole("button", { name: "Close menu" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", { name: "Yallapp home" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("link", { name: "Get started" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Yallapp home" })).toBeFocused();
  // Escape closes it and gives focus back to the button.
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(toggle).toBeFocused();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  // A link opens its page and closes the menu.
  await toggle.click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole("dialog", { name: "Menu" })).toHaveCount(0);
});

test("search engines get the sitemap, robots.txt, canonical addresses, link previews and structured data", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>http://localhost:");
  for (const path of ["/pricing", "/solutions/clinic", "/docs/shopify", "/privacy"]) expect(xml).toContain(`${path}</loc>`);
  expect(xml).not.toMatch(/\/(dashboard|admin|api|pay|give|receipts|shop)\b/);
  for (const lang of ["ar", "tr"]) {
    const own = await request.get(`/${lang}/sitemap.xml`, { maxRedirects: 0 });
    expect(own.status()).toBe(308);
    expect(own.headers().location).toMatch(/^(http:\/\/localhost:\d+)?\/sitemap\.xml$/);
  }

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const rules = await robots.text();
  expect(rules).toContain("Disallow: /dashboard");
  expect(rules).toContain("Disallow: /admin");
  expect(rules).toMatch(/Sitemap: http:\/\/localhost:\d+\/sitemap\.xml/);

  await page.goto("/pricing");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pricing$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "App pricing: what an Android and iOS app costs · Yallapp");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/pricing$/);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Yallapp");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toMatch(/\/pricing\/opengraph-image/);
  const png = await request.get(new URL(image!).pathname + new URL(image!).search);
  expect(png.status()).toBe(200);
  expect(png.headers()["content-type"]).toBe("image/png");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

  // Structured data: the home page describes Yallapp, the FAQ its questions, articles their place.
  const ld = async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((t) => [JSON.parse(t)].flat());
  await page.goto("/");
  const home = await ld();
  expect(home.map((d) => d["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication"]);
  expect(home[0].location).toEqual({ "@type": "Place", name: "The Yallapp team", address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" } });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /localhost:\d+\/?$/);
  await page.goto("/faq");
  const faqLd = await ld();
  const faq = faqLd.find((d) => d["@type"] === "FAQPage");
  expect(faq["@type"]).toBe("FAQPage");
  expect(faq.mainEntity.length).toBeGreaterThan(10);
  // Every page one step below the home page has its place in search results.
  expect(faqLd.find((d) => d["@type"] === "BreadcrumbList").itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "FAQ"]);
  await page.goto("/docs/shopify");
  expect((await ld())[0].itemListElement.map((i: { name: string }) => i.name)).toEqual(["Home", "Docs", "Connect Shopify"]);
  await page.goto("/solutions/clinic");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/solutions\/clinic$/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/solutions\/clinic\/opengraph-image/);

  // Sign-in and payment pages stay out of search engines.
  await page.goto("/sign-in");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("67 the home page in every language links favicons Google can use, and each one answers 200 with an image", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  const disallowed = [...robots.matchAll(/^Disallow: (.+)$/gm)].map((m) => m[1]!.trim());
  for (const home of ["/", "/ar", "/tr"]) {
    const response = await page.goto(home);
    expect(response!.headers()["x-robots-tag"], home).toBeUndefined();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const icons = await page.locator('head link[rel="icon"], head link[rel="apple-touch-icon"]').evaluateAll((links) =>
      links.map((l) => ({ rel: l.getAttribute("rel"), href: l.getAttribute("href")!, sizes: l.getAttribute("sizes") ?? "" })),
    );
    expect(icons.map((i) => i.href), home).toEqual([
      "/favicon.ico",
      "/favicon-48x48.png",
      "/favicon-96x96.png",
      "/android-chrome-192x192.png",
      "/favicon.svg",
      "/apple-touch-icon.png",
    ]);
    // A square PNG of at least 48 px, as Google Search asks.
    expect(icons.some((i) => i.rel === "icon" && /^(\d+)x\1$/.test(i.sizes) && Number(i.sizes.split("x")[0]) >= 48)).toBe(true);
    for (const icon of icons) {
      expect(disallowed.some((d) => icon.href.startsWith(d)), icon.href).toBe(false);
      const file = await request.get(icon.href, { maxRedirects: 0 });
      expect(file.status(), icon.href).toBe(200);
      expect(file.headers()["content-type"], icon.href).toMatch(/^image\//);
    }
  }
});

test("the home page shows the app types, the screens and the comparison", async ({ page }) => {
  await page.goto("/");
  // Every app editor type still links to its own page, from the quiet line under Studio's kinds.
  for (const [, path] of [
    ["Academy apps", "/solutions/academy"],
    ["Store apps", "/solutions/store"],
    ["Restaurant & café apps", "/solutions/restaurant"],
    ["Bookings apps", "/solutions/bookings"],
    ["Clinic apps", "/solutions/clinic"],
    ["Gym & fitness apps", "/solutions/fitness"],
    ["Real estate apps", "/solutions/real-estate"],
  ] as const) {
    await expect(page.locator(`[data-classic-kinds] a[href="${path}"]`)).toHaveCount(1);
  }
  await expect(page.getByRole("table", { name: "A typical app builder compared with Yallapp" })).toBeVisible();
  // App screenshots and dashboard screenshots load.
  for (const alt of ["An academy app's home screen with courses", "The pages editor in the Yallapp dashboard"]) {
    const image = page.getByRole("img", { name: alt }).first();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await page.getByRole("link", { name: "All integrations" }).click();
  await expect(page).toHaveURL(/\/integrations$/);
  await expect(page.getByRole("heading", { name: "SimplyBook.me" })).toBeVisible();
  await page.getByRole("link", { name: "How to connect Shopify" }).click();
  await expect(page).toHaveURL(/\/docs\/shopify$/);
  await expect(page.getByRole("heading", { level: 1, name: "Connect Shopify" })).toBeVisible();
});

test("the documentation's menu finds and opens articles", async ({ page }) => {
  await page.goto("/docs");
  const menu = page.getByRole("navigation", { name: "Documentation" });
  await menu.getByRole("searchbox").fill("firebase");
  await expect(menu.getByRole("link", { name: "Push notifications with Firebase" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Connect Shopify" })).toHaveCount(0);
  await menu.getByRole("link", { name: "Push notifications with Firebase" }).click();
  await expect(page).toHaveURL(/\/docs\/push-notifications$/);
  await expect(page.getByRole("heading", { level: 1, name: "Push notifications with Firebase" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Documentation" }).getByRole("link", { name: "Push notifications with Firebase" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  // Headings can be linked to.
  await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Connect Apple push notifications" }).click();
  await expect(page).toHaveURL(/#connect-apple-push-notifications$/);
  // Next article.
  await page.getByRole("link", { name: /^Next: / }).click();
  await expect(page).toHaveURL(/\/docs\/app-users$/);

  // The developer guide links to the reference, which lists the endpoints.
  await page.goto("/docs/my-own-api");
  await expect(page.locator("pre").first()).toContainText("/config?platform=android");
  await page.getByRole("link", { name: "API reference" }).first().click();
  await expect(page).toHaveURL(/\/developers$/);
  await expect(page.getByText("/auth/otp/verify", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download openapi.yaml" })).toHaveAttribute("href", "/developers/openapi.yaml");
});

// 231 The API reference reads in Arabic and Turkish (src/content/api-reference.i18n); paths, anchors and code stay as they are.
for (const [lang, summary, group, groups] of [
  ["ar", "جلب إعدادات التطبيق", "تسجيل الدخول", "مجموعات نقاط الاتصال"],
  ["tr", "Uygulama yapılandırmasını al", "Kimlik doğrulama", "Uç nokta grupları"],
] as const) {
  test(`the API reference in ${lang}: summaries and groups translated, the paths in English`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const response = await page.goto(`/${lang}/developers`);
    expect(response?.status()).toBe(200);
    await expect(page.getByText(summary, { exact: true })).toBeVisible();
    await expect(page.getByText("Get app configuration", { exact: true })).toHaveCount(0);
    await expect(page.getByText("/auth/otp/verify", { exact: true })).toHaveAttribute("dir", "ltr");
    const link = page.getByRole("navigation", { name: groups }).getByRole("link", { name: group, exact: true });
    await expect(link).toHaveAttribute("href", "#auth");
    await link.click();
    await expect(page).toHaveURL(/#auth$/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("every documentation article fits a 360 px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const article of DOCS) {
    const response = await page.goto(`/docs/${article.slug}`);
    expect(response?.status(), article.slug).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, article.slug).toBeLessThanOrEqual(0);
  }
});

test("the documentation's menu folds away on phones", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/docs/setup-steps");
  const menu = page.getByRole("navigation", { name: "Documentation" });
  await expect(menu.getByRole("link", { name: "Connect Shopify" })).toBeHidden();
  await menu.getByRole("button", { name: "Browse the documentation" }).click();
  await menu.getByRole("link", { name: "Connect Shopify" }).click();
  await expect(page).toHaveURL(/\/docs\/shopify$/);
});

test("93.2 the documentation's search finds words inside the articles, in every language", async ({ page }) => {
  await page.goto("/docs/setup-steps");
  const menu = page.getByRole("navigation", { name: "Documentation" });
  await menu.getByPlaceholder("Search the documentation").fill("loyalty points");
  // Enter searches every article's text.
  await menu.getByPlaceholder("Search the documentation").press("Enter");
  await expect(page).toHaveURL(/\/docs\/search\?q=loyalty\+points$/);
  await expect(page.getByRole("status").filter({ hasText: /articles? mentions?/ })).toContainText(/\d+ articles? mentions? “loyalty points”\./);
  const first = page.locator("[data-doc-hit]").first();
  await expect(first).toHaveAttribute("data-doc-hit", "store-orders");
  await expect(first).toContainText("Loyalty points");
  await first.getByRole("link").click();
  await expect(page).toHaveURL(/\/docs\/store-orders$/);

  await page.goto("/docs/search?q=zzqxv");
  await expect(page.getByRole("status").filter({ hasText: "zzqxv" })).toHaveText("No article mentions “zzqxv”. Try other words.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await page.goto(`/ar/docs/search?q=${encodeURIComponent("نقاط الولاء")}`);
  await expect(page.locator("[data-doc-hit]").first()).toHaveAttribute("data-doc-hit", "store-orders");
  await expect(page.locator("[data-doc-hit]").first().getByRole("link")).toHaveAttribute("href", "/ar/docs/store-orders");
  await page.goto("/tr/docs/search?q=sadakat");
  await expect(page.locator("[data-doc-hit]").first()).toHaveAttribute("data-doc-hit", "store-orders");
});

test("the old guide addresses open their documentation article", async ({ page }) => {
  for (const [guide, article] of [
    ["/guides", "/docs"],
    ["/guides/google-play", "/docs/google-play"],
    ["/guides/install-plugin", "/docs/wordpress-plugin"],
    ["/guides/custom-api", "/docs/my-own-api"],
    ["/guides/push-notifications", "/docs/push-notifications"],
    ["/guides/store-rejection", "/docs/store-rejections"],
  ]) {
    await page.goto(guide!);
    await expect(page).toHaveURL(new RegExp(`${article}$`));
  }
});

test("a business signs up without a website", async ({ browser }) => {
  // Sign-ups are limited per address; this one has its own.
  const page = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.88" } });
  await page.goto("/sign-up");
  await expect(page.getByText("Apps can also come from Shopify and other platforms, or from no website at all.")).toBeVisible();
  await page.getByLabel("Full name").fill("Nora Bloom");
  await page.getByLabel("Email").fill(`nora-${Date.now().toString(36)}@bloom.test`);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 00 88");
  await page.getByLabel("Your website (optional)").fill("not a website");
  await page.getByLabel("Password", { exact: true }).fill("nora-strong-password-1");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter a full address, e.g. https://your-site.com, or leave it empty.")).toBeVisible();

  await page.getByLabel("Your website (optional)").fill("");
  await page.getByLabel("Password", { exact: true }).fill("nora-strong-password-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.close();
});

test("the dashboard needs a signed-in user", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("322 the blog, from the footer to an article and back from a guide, in Arabic", async ({ page }) => {
  await page.goto("/ar");
  await page.getByRole("contentinfo").locator('a[href="/ar/blog"]').click();
  await expect(page).toHaveURL(/\/ar\/blog$/);
  const cards = page.locator("[data-blog-card]");
  await expect(cards).toHaveCount(BLOG_POSTS.length);
  await cards.first().getByRole("link").first().click();
  await expect(page).toHaveURL(new RegExp(`/ar/blog/${BLOG_POSTS[0]!.slug}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(BLOG_POSTS[0]!.text.ar.title);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  // Every page of ours the article leads to answers.
  const links = await page.getByRole("main").locator('a[href^="/ar"]').evaluateAll((all) => [...new Set(all.map((a) => (a as HTMLAnchorElement).pathname))]);
  expect(links.length).toBeGreaterThan(5);
  for (const link of links) expect((await page.request.get(link)).status(), link).toBe(200);
  // The guide it names leads back to it, by its Arabic name.
  const guide = BLOG_POSTS[0]!.related.find((path) => path.startsWith("/docs/"))!;
  await expect(page.getByRole("main").locator(`a[href="/ar${guide}"]`).last()).toHaveText(/[\u0600-\u06FF]/);
  await page.goto(`/ar${guide}`);
  await expect(page.getByRole("main").locator(`a[href="/ar/blog/${BLOG_POSTS[0]!.slug}"]`).first()).toBeVisible();
});
