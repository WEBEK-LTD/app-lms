import type { Server } from "node:http";
import { expect, test } from "@playwright/test";
import type { Lang } from "../../src/i18n";
import { activate, keep, makeApp, nameStudioPlans, ownProducts, removeSamples, reviewAccount, say, serveFonts, SHOT_LANGS, signUp, type Account, type Product } from "./kit";

/**
 * 299.14 Takes the pictures of Yallapp Studio shown on yallapp.com.tr
 * (public/screens/studio-{editor,home,project}[-ar|-tr].webp), in each of the
 * site's languages: an account with three projects made from Studio's
 * designs, two of them published, and the flower shop's in the editor. Not
 * part of the test suite; ./kit.ts says how to run it.
 */
test.describe.configure({ mode: "serial" });
if (process.env.PW_CHROMIUM) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM } });

interface Words {
  account: Account;
  flowers: string;
  furniture: string;
  food: string;
  products: Product[];
  /** The heading of the design's list of products. */
  loved: string;
}

const WORDS: Record<Lang, Words> = {
  en: {
    account: { name: "Leqaa & Co.", email: "leqaa@yallapp.com.tr", phone: "+44 7700 900178" },
    flowers: "Leqaa Flowers",
    furniture: "Rukn Furniture",
    food: "Sofra Eats",
    loved: "Loved most",
    products: [
      { sample: "Blush Garden", name: "Blush Garden", description: "Blush roses, lisianthus and eucalyptus, tied on the day they are delivered." },
      { sample: "Velvet Red Roses", name: "Velvet Red Roses", description: "Deep red roses, nothing else." },
      { sample: "Morning Tulips", name: "Morning Tulips", description: "Tulips in their spring colours." },
    ],
  },
  ar: {
    account: { name: "لقاء", email: "liqaa@yallapp.com.tr", phone: "+20 100 000 0178" },
    flowers: "لقاء للزهور",
    furniture: "ركن للأثاث",
    food: "سفرة",
    loved: "الأكثر حبًّا",
    products: [
      { sample: "Blush Garden", name: "حديقة وردية", description: "ورد وليزيانثوس وأوراق الكافور، تُنسّق يوم التوصيل." },
      { sample: "Velvet Red Roses", name: "ورد أحمر مخملي", description: "ورد أحمر داكن، ولا شيء غيره." },
      { sample: "Morning Tulips", name: "توليب الصباح", description: "زهور توليب بألوان الربيع." },
    ],
  },
  tr: {
    account: { name: "Leqaa", email: "leqaa.tr@yallapp.com.tr", phone: "+90 544 000 01 78" },
    flowers: "Leqaa Çiçek",
    furniture: "Rukn Mobilya",
    food: "Sofra",
    loved: "En sevilenler",
    products: [
      { sample: "Blush Garden", name: "Pembe Bahçe", description: "Teslim günü hazırlanan gül, lisyantus ve okaliptüs." },
      { sample: "Velvet Red Roses", name: "Kadife Kırmızı Güller", description: "Koyu kırmızı güller, başka hiçbir şey." },
      { sample: "Morning Tulips", name: "Sabah Laleleri", description: "Bahar renklerinde laleler." },
    ],
  },
};

let fonts: Server;
test.beforeAll(async ({ browser }) => {
  test.setTimeout(120_000);
  fonts = await serveFonts();
  await nameStudioPlans(browser);
});
test.afterAll(() => {
  fonts.close();
});

for (const [i, lang] of SHOT_LANGS.entries()) {
  test(`Studio's pictures, ${lang}`, async ({ browser }) => {
    test.setTimeout(420_000);
    const t = say(lang);
    const w = WORDS[lang];
    const page = await signUp(browser, lang, w.account, `198.51.100.${220 + i}`);
    page.setDefaultTimeout(30_000);
    const publish = async () => {
      await page.getByRole("button", { name: t("studio.publish"), exact: true }).click();
      await expect(page.getByText(t("studio.published")).first()).toBeVisible();
    };
    await makeApp(page, lang, "food-delivery?look=b", w.food);
    await makeApp(page, lang, "furniture?look=c", w.furniture, true);
    await activate(browser, w.account, { projects: { [w.furniture]: "studio_1" } });
    await page.reload();
    await publish();
    // The flower shop last: it is the project the editor and the project's page open.
    await makeApp(page, lang, "flowers?look=a", w.flowers, true);
    await activate(browser, w.account, { projects: { [w.flowers]: "studio_2" } });
    await ownProducts(page, lang, w.products);

    await page.goto("/studio/editor");
    const screen = page.locator(".studio-screen");
    const product = screen.getByText(w.products[0]!.name).first();
    await expect(product).toBeVisible();
    // The list of products selected (its settings and its layer beside the phone), its heading near the phone's top.
    const list = await product.evaluate((el, heading) => {
      const nodes = [...document.querySelectorAll<HTMLElement>(".studio-screen [data-studio-node]")];
      const outer = nodes.filter((node) => node.contains(el) && !node.textContent!.includes(heading));
      return outer[0]!.dataset.studioNode!;
    }, w.loved);
    await page.goto(`/studio/editor?select=${list}`);
    await expect(product).toBeVisible();
    await page.waitForTimeout(1_000);
    await screen.evaluate((el, id) => {
      const node = el.querySelector<HTMLElement>(`[data-studio-node="${id}"]`)!;
      const scale = el.getBoundingClientRect().height / el.clientHeight;
      el.scrollTop += (node.getBoundingClientRect().top - el.getBoundingClientRect().top) / scale - 68;
    }, list);
    await page.locator('[role="treeitem"][aria-selected="true"]').first().scrollIntoViewIfNeeded();
    await keep(page, "studio-editor", lang);
    await publish();

    await page.goto("/studio");
    await keep(page, "studio-home", lang);

    await reviewAccount(page, lang, w.account, "/studio/project");
    await removeSamples(page, lang, "/studio/project");
    await page.goto("/studio/project");
    await expect(page.getByText(t("studio.allStepsDone"))).toBeVisible();
    await keep(page, "studio-project", lang);
    await page.context().close();
  });
}
