import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 290 The business cards an NFC card opens: the team adds a person's card in
 * Admin › Settings › Business cards; /card lists it with Yallapp's own card;
 * its page has the buttons; Save contact gives a vCard with the card's
 * details; Arabic reads right to left; a changed address keeps the old one
 * working; a hidden card is the team's only.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const slug = `nora-${suffix}`;
const photo = path.join(process.cwd(), "public/stories/clothes/clothes-heels.jpg");
const workPicture = path.join(process.cwd(), "public/stories/flowers/flowers-card.jpg");
let admin: Page;

test.beforeAll(async ({ browser }) => {
  admin = await browser.newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.cardsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await admin.close();
});

test("the team adds a person's card", async () => {
  await admin.goto("/admin/settings/cards");
  await expect(admin.getByRole("heading", { name: "Business cards", level: 2 })).toBeVisible();
  await expect(admin.locator('[data-card-row="yallapp"]')).toContainText("Built in");
  await admin.getByRole("button", { name: "Add a card" }).click();

  const form = admin.locator("[data-card-form]");
  await form.getByLabel("Name", { exact: true }).fill("Nora Demir");
  // The address follows the English name until it's changed by hand.
  await expect(form.locator("[data-card-slug]")).toHaveValue("nora-demir");
  await form.locator("[data-card-slug]").fill(slug);
  await form.getByLabel("Title", { exact: true }).fill("Product designer, Istanbul; apps");
  await form.getByLabel("About", { exact: true }).fill("I design calm apps for shops.\nAsk me about yours.");
  await form.getByRole("tab", { name: "العربية" }).click();
  await form.getByLabel("Name", { exact: true }).fill("نورا دمير");
  await form.getByRole("tab", { name: "English" }).click();

  await form.locator('input[type="file"]').first().setInputFiles(photo);
  await expect(form.locator('img[src^="/api/site-images/"]')).toHaveCount(1);

  await form.getByLabel("WhatsApp", { exact: true }).fill("+90 555 123 45 67");
  await form.getByLabel("Phone", { exact: true }).fill("+90 555 765 43 21");
  await form.getByLabel("Email", { exact: true }).fill("nora@example.com");
  await form.getByLabel("Website", { exact: true }).fill("https://nora.example.com");
  await form.getByRole("button", { name: "Add a link" }).click();
  await form.getByLabel("Network", { exact: true }).selectOption("linkedin");
  await form.getByLabel("Link", { exact: true }).fill("https://www.linkedin.com/in/nora-demir");

  await form.getByRole("button", { name: "Add a piece of work" }).click();
  await form.locator('input[type="file"]').nth(1).setInputFiles(workPicture);
  await expect(form.locator('img[src^="/api/site-images/"]')).toHaveCount(2);
  await form.getByLabel("Title · English", { exact: true }).fill("Flower shop app");
  await form.getByLabel("Short line · English", { exact: true }).fill("Delivery slots and card messages");
  await form.getByLabel("Link (optional)", { exact: true }).fill("https://nora.example.com/flowers");

  // Only https addresses: the field says what's wrong, and nothing is saved.
  await form.getByLabel("Booking link", { exact: true }).fill("http://cal.example.com/nora");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(form.getByText("Use a full address starting with https://.")).toBeVisible();
  await expect(form.getByRole("alert")).toContainText("Check the marked fields.");
  await form.getByLabel("Booking link", { exact: true }).fill("");

  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(admin.getByRole("status")).toContainText("Saved.");
  const row = admin.locator(`[data-card-row="${slug}"]`);
  await expect(row).toContainText("Nora Demir");
  await expect(row).toContainText("Published");
  await expect(row.getByRole("link", { name: "Open the card of Nora Demir" })).toHaveAttribute("href", `/card/${slug}`);
});

test("/card lists it after Yallapp's, and its page has the buttons", async ({ page }) => {
  await page.goto("/card");
  const tiles = page.locator("[data-card-tile]");
  await expect(tiles.first()).toHaveAttribute("data-card-tile", "yallapp");
  await expect(page.locator(`[data-card-tile="${slug}"]`)).toContainText("Product designer, Istanbul; apps");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  // No site header or footer: none of their links.
  await expect(page.locator('a[href="/pricing"], a[href="/sign-in"]')).toHaveCount(0);

  await page.locator(`[data-card-tile="${slug}"]`).click();
  await expect(page).toHaveURL(new RegExp(`/card/${slug}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nora Demir");
  await expect(page.locator('[data-card-action="whatsapp"]')).toHaveAttribute("href", "https://wa.me/905551234567");
  await expect(page.locator('[data-card-action="call"]')).toHaveAttribute("href", "tel:+905557654321");
  await expect(page.locator('[data-card-action="email"]')).toHaveAttribute("href", "mailto:nora@example.com");
  // No booking link: "Book a call" is a WhatsApp message.
  await expect(page.locator('[data-card-action="book"]')).toHaveAttribute("href", /^https:\/\/wa\.me\/905551234567\?text=Hello%20Nora%20Demir/);
  await expect(page.locator('[data-card-social="linkedin"]')).toHaveAttribute("href", "https://www.linkedin.com/in/nora-demir");
  await expect(page.getByRole("link", { name: "Open Flower shop app" })).toHaveAttribute("href", "https://nora.example.com/flowers");
  await expect(page.locator("[data-qr]")).toHaveAttribute("data-qr", `${E2E.baseURL}/card/${slug}`);
  await expect(page.locator("[data-card-share]")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/card/${slug}/opengraph-image`));

  // Save contact downloads the card's vCard.
  const download = page.waitForEvent("download");
  await page.locator("[data-card-save]").click();
  expect((await download).suggestedFilename()).toBe(`${slug}.vcf`);
});

test("Save contact is a vCard 3.0 with the card's details", async ({ request }) => {
  const response = await request.get(`/card/${slug}/contact.vcf?lang=en`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("text/vcard; charset=utf-8");
  expect(response.headers()["content-disposition"]).toBe(`attachment; filename="${slug}.vcf"`);
  const text = await response.text();
  expect(text.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
  expect(text.endsWith("END:VCARD\r\n")).toBe(true);
  const lines = text.replace(/\r\n /g, "").split("\r\n");
  expect(lines).toEqual(
    expect.arrayContaining([
      "N:Demir;Nora;;;",
      "FN:Nora Demir",
      "TITLE:Product designer\\, Istanbul\\; apps",
      "TEL;TYPE=CELL,VOICE:+905557654321",
      "item1.TEL;TYPE=CELL:+905551234567",
      "item1.X-ABLabel:WhatsApp",
      "EMAIL;TYPE=INTERNET:nora@example.com",
      "URL:https://nora.example.com/",
      `item2.URL:${E2E.baseURL}/card/${slug}`,
      "X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/nora-demir",
      "NOTE:I design calm apps for shops.\\nAsk me about yours.",
    ]),
  );
  expect(lines.some((l) => /^PHOTO;ENCODING=b;TYPE=JPEG:\/9j\//.test(l))).toBe(true);
  // In Arabic: the Arabic name, the English title where there's no Arabic one.
  const arabic = await (await request.get(`/card/${slug}/contact.vcf?lang=ar`)).text();
  expect(arabic).toContain("FN:نورا دمير\r\n");
  expect(arabic).toContain("TITLE:Product designer\\, Istanbul\\; apps\r\n");
});

test("in Arabic, right to left: by the browser's language and at /ar/card", async ({ browser }) => {
  const context = await browser.newContext({ locale: "ar-EG", extraHTTPHeaders: { "Accept-Language": "ar-EG,ar;q=0.9,en;q=0.5" } });
  const page = await context.newPage();
  await page.goto(`/card/${slug}`);
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("نورا دمير");
  await expect(page.locator("[data-card-save]")).toContainText("حفظ جهة الاتصال");

  await page.goto("/ar/card");
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(`[data-card-tile="${slug}"]`)).toHaveAttribute("href", `/ar/card/${slug}`);
  await page.goto("/tr/card");
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("lang", "tr");
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("dir", "ltr");

  // The switch's choice wins over the browser's language.
  await page.goto(`/card/${slug}`);
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(new RegExp(`/card/${slug}$`));
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("dir", "ltr");
  await page.goto("/card");
  await expect(page.locator("[data-card-lang]")).toHaveAttribute("lang", "en");
  await context.close();
});

test("a new address keeps the old one working, and a hidden card is the team's only", async ({ page, request }) => {
  await admin.goto("/admin/settings/cards");
  await admin.getByRole("button", { name: "Edit the card of Nora Demir" }).click();
  const form = admin.locator("[data-card-form]");
  await form.locator("[data-card-slug]").fill(`${slug}-x`);
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(admin.getByRole("status")).toContainText("Saved.");

  await page.goto(`/card/${slug}`);
  await expect(page).toHaveURL(new RegExp(`/card/${slug}-x$`));
  const moved = await request.get(`/card/${slug}/contact.vcf?lang=en`, { maxRedirects: 0 });
  expect(moved.status()).toBe(308);
  expect(moved.headers().location).toBe(`/card/${slug}-x/contact.vcf?lang=en`);

  await admin.getByRole("button", { name: "Edit the card of Nora Demir" }).click();
  await expect(admin.locator(`[data-card-old="${slug}"]`)).toBeVisible();
  await admin.locator("[data-card-form]").getByRole("button", { name: "Cancel", exact: true }).click();

  await admin.locator(`[data-card-publish="${slug}-x"]`).click();
  await expect(admin.locator(`[data-card-row="${slug}-x"]`)).toContainText("Hidden");
  await page.goto("/card");
  await expect(page.locator(`[data-card-tile="${slug}-x"]`)).toHaveCount(0);
  expect((await request.get(`/card/${slug}-x`)).status()).toBe(404);
  expect((await request.get(`/card/${slug}-x/contact.vcf`)).status()).toBe(404);
  // The team sees it with ?preview=1.
  await admin.goto(`/card/${slug}-x?preview=1`);
  await expect(admin.getByRole("heading", { level: 1 })).toHaveText("Nora Demir");
});
