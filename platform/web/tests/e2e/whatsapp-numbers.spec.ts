import { expect, test, type Page } from "@playwright/test";

/**
 * 294.8, 294.9 Yallapp's three WhatsApp numbers on the public pages: every
 * link where only one fits opens the number of the place the browser's time
 * zone names (Egypt's in Cairo, Türkiye's in Istanbul, the international one
 * anywhere else), whatever language the browser speaks and whatever country
 * the server was told: Netlify keeps one copy of a page for everyone. The
 * footer's and the contact page's lists keep all three.
 */

const PAGES = ["/", "/pricing", "/yallapp-studio", "/yallapp-studio/school", "/demo/studio", "/black-friday", "/new-year", "/contact", "/ar", "/tr/pricing"];

/** Turkish browsers in different places; `told` is a country the server hears and they aren't in. */
const BROWSERS = [
  { where: "in Cairo", timezoneId: "Africa/Cairo", told: "DE", region: "egypt" },
  { where: "in Istanbul", timezoneId: "Europe/Istanbul", told: "EG", region: "turkiye" },
  { where: "in Berlin", timezoneId: "Europe/Berlin", told: "TR", region: "international" },
  // Only without a time zone that says where does the browser's language count (tr-TR).
  { where: "that only gives UTC", timezoneId: "UTC", told: "EG", region: "turkiye" },
];

/** Until React runs on all of the page's WhatsApp links, and has drawn them again with what the browser says. */
async function live(page: Page) {
  await page.waitForFunction(() => {
    const links = [...document.querySelectorAll("a[data-whatsapp]")];
    return links.length > 0 && links.every((a) => Object.keys(a).some((key) => key.startsWith("__reactProps$")));
  });
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 100)))));
}

/** The page's WhatsApp links: the ones in a list of the three, and the ones alone. */
const linksOf = (page: Page) =>
  page.evaluate(() => {
    const listed = (a: Element) => new Set([...(a.parentElement?.children ?? [])].map((x) => x.getAttribute("data-whatsapp")).filter(Boolean)).size === 3;
    const all = [...document.querySelectorAll<HTMLAnchorElement>("a[data-whatsapp]")].map((a) => ({ href: a.href, region: a.dataset.whatsapp ?? "", listed: listed(a) }));
    return { lists: all.filter((a) => a.listed), alone: all.filter((a) => !a.listed) };
  });

for (const { where, timezoneId, told, region } of BROWSERS) {
  test(`294.9 a Turkish browser ${where} gets one and the same number on every button: ${region}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({ timezoneId, locale: "tr-TR", extraHTTPHeaders: { "x-forwarded-for": "203.0.113.248", "x-country": told } });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(path);
      await live(page);
      const { lists, alone } = await linksOf(page);
      expect([...new Set(lists.map((a) => a.region))].sort(), path).toEqual(["egypt", "international", "turkiye"]);
      expect(alone.length, path).toBeGreaterThanOrEqual(2);
      expect([...new Set(alone.map((a) => a.href))], path).toEqual([lists.find((a) => a.region === region)!.href]);
    }
    await context.close();
  });
}
