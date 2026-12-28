import { expect, test } from "@playwright/test";

/**
 * 270.8 The home page as Netlify's cache kept it from before an update: one
 * of its scripts is gone. The page is asked for again and works.
 */
test("a page from before an update, whose script is gone, loads again and works", async ({ page, baseURL }) => {
  const asked: string[] = [];
  page.on("request", (r) => {
    if (r.isNavigationRequest()) asked.push(new URL(r.url()).pathname + new URL(r.url()).search);
  });
  await page.route(`${baseURL}/pricing?period=12`, async (route) => {
    const kept = await route.fetch();
    const html = await kept.text();
    const before = html.replace(/\/_next\/static\/chunks\/([^"'\\]+\.js)/g, "/_next/static/chunks/gone-$1");
    expect(before).not.toBe(html);
    await route.fulfill({ response: kept, body: before });
  });
  await page.goto("/pricing?period=12");
  await page.waitForURL((url) => url.pathname === "/pricing" && url.search === "?period=12" && asked.length === 2);
  expect(asked[1]).toMatch(/^\/pricing\?period=12&fresh=\d+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Its scripts run: the page answers a press.
  await expect.poll(() => page.evaluate(() => Object.keys(document.querySelector("main") ?? {}).some((k) => k.startsWith("__react")))).toBe(true);
  expect(asked).toHaveLength(2);
});

/** The style sheets come before the script that looks, and only one of them is gone. */
test("a page from before an update, whose style sheet is gone, loads again", async ({ page, baseURL }) => {
  const asked: string[] = [];
  page.on("request", (r) => {
    if (r.isNavigationRequest()) asked.push(new URL(r.url()).pathname + new URL(r.url()).search);
  });
  await page.route(`${baseURL}/pricing?period=24`, async (route) => {
    const kept = await route.fetch();
    const html = await kept.text();
    const name = html.match(/<link rel="stylesheet" href="\/_next\/static\/chunks\/([^"?]+\.css)/)?.[1];
    expect(name).toBeTruthy();
    await route.fulfill({ response: kept, body: html.replaceAll(name!, `gone-${name}`) });
  });
  await page.goto("/pricing?period=24");
  await page.waitForURL((url) => url.pathname === "/pricing" && url.search === "?period=24" && asked.length === 2);
  expect(asked[1]).toMatch(/^\/pricing\?period=24&fresh=\d+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(asked).toHaveLength(2);
});
