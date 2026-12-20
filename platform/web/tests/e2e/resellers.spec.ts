import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * 92.11 The resellers page (/resellers, /ar/resellers, /tr/resellers): an
 * agency reads what it gets and applies with the form; a wrong number is
 * named next to its field in the page's language; the application reaches
 * our team (an email, and Admin › Agencies › Applications), where its status
 * changes and "Make it an agency" opens the agencies' form filled in.
 */
test.describe.configure({ mode: "serial" });
// Its own address, so the form's limit per IP doesn't reach the other specs.
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.211" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const agency = { name: "Selin Aydın", agency: `Aydın Dijital ${suffix}`, email: `selin-${suffix}@agency.test` };
const arabic = { name: "نور حسن", agency: `وكالة النيل ${suffix}`, email: `nour-${suffix}@agency.test` };

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

/** The emails the server sent with this text in their subject (YALLAPP_MAIL_DIR). */
async function mailsAbout(text: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.subject.includes(text));
}

async function fill(page: Page, labels: Record<string, string>) {
  const form = page.locator("[data-resellers-form]");
  for (const [label, value] of Object.entries(labels)) await form.getByLabel(label, { exact: true }).fill(value);
  return form;
}

test("an agency reads the page in English and applies; a wrong number is named first", async ({ page }) => {
  await page.goto("/resellers");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Resell Yallapp to your clients, at your own prices");
  await expect(page).toHaveTitle("Become a Yallapp reseller for your agency · Yallapp");
  await expect(page.locator("[data-resellers-benefits] > li")).toHaveCount(8);
  expect((await page.locator("main").innerText()).toLowerCase()).not.toContain("marketplace");
  // The footer links to it.
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Become a reseller" })).toHaveAttribute("href", "/resellers");

  await page.getByRole("link", { name: "Apply now" }).click();
  await expect(page).toHaveURL(/\/resellers#apply$/);
  const form = await fill(page, {
    "Your name": agency.name,
    "Agency name": agency.agency,
    Email: agency.email,
    "Phone or WhatsApp": "12",
    "Website (optional)": "aydin.example",
    "About your agency": "We build websites and run ads for shops in İzmir.",
  });
  await form.getByLabel("Country").selectOption("TR");
  await form.getByLabel("Roughly how many clients do you have?").selectOption({ label: "6 to 20" });
  await form.getByRole("button", { name: "Send my application" }).click();
  await expect(form.getByRole("alert")).toContainText("Please check the fields marked below.");
  await expect(form.locator('[data-resellers-error="phone"]')).toHaveText("Enter the number with its country code, like +90 532 000 00 00.");
  await expect(form.getByLabel("Phone or WhatsApp", { exact: true })).toHaveAttribute("aria-invalid", "true");
  // What was typed is still there.
  await expect(form.getByLabel("Agency name", { exact: true })).toHaveValue(agency.agency);
  await expect(form.getByLabel("Country")).toHaveValue("TR");

  await form.getByLabel("Phone or WhatsApp", { exact: true }).fill("+90 532 000 02 11");
  await form.getByRole("button", { name: "Send my application" }).click();
  const done = page.locator("[data-resellers-done]");
  await expect(done).toContainText("Thank you, your application is in");
  await expect(done).toHaveAttribute("role", "status");

  // Our team is emailed, in English.
  await expect.poll(async () => (await mailsAbout(agency.agency)).length).toBe(1);
  const [mail] = await mailsAbout(agency.agency);
  expect(mail!.subject).toBe(`Agency application: ${agency.agency}`);
  expect(mail!.text).toContain("+905320000211");
  expect(mail!.text).toContain("/admin/agencies/applications");
});

test("the page in Arabic is right to left, and answers in Arabic", async ({ page }) => {
  await page.goto("/ar/resellers");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("أعِد بيع Yallapp لعملائك بأسعارك أنت");
  const form = await fill(page, {
    اسمك: arabic.name,
    "اسم الوكالة": arabic.agency,
    "البريد الإلكتروني": arabic.email,
    "الهاتف أو WhatsApp": "+20 100 000 0211",
  });
  await form.getByLabel("الدولة").selectOption("EG");
  await form.getByLabel("كم عميلًا لديك تقريبًا؟").selectOption("1-5");
  await form.getByRole("button", { name: "أرسل طلبي" }).click();
  // The message is missing: named in Arabic.
  await expect(form.locator('[data-resellers-error="message"]')).toHaveText("أخبرنا قليلًا عن وكالتك.");
  await form.getByLabel("عن وكالتك", { exact: true }).fill("نصمم المواقع للعيادات والمتاجر في القاهرة.");
  await form.getByRole("button", { name: "أرسل طلبي" }).click();
  await expect(page.locator("[data-resellers-done]")).toContainText("شكرًا لك، وصلنا طلبك");
});

test("the page in Turkish", async ({ page }) => {
  await page.goto("/tr/resellers");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yallapp'i müşterilerinize kendi fiyatlarınızla satın");
  await expect(page.locator("[data-resellers-form]").getByRole("button", { name: "Başvurumu gönder" })).toBeVisible();
});

test("our team sees the application, marks it contacted, and makes it an agency from the agencies' form", async ({ browser }) => {
  const admin = await (await browser.newContext({ extraHTTPHeaders })).newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.agenciesAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));

  await admin.goto("/admin/agencies");
  await admin.locator("[data-admin-agency-applications-link]").click();
  await expect(admin).toHaveURL(/\/admin\/agencies\/applications$/);
  const card = admin.locator("[data-admin-application]").filter({ has: admin.getByRole("heading", { name: agency.agency }) });
  await expect(card).toContainText(agency.email);
  await expect(card).toContainText("no Yallapp account yet");
  await expect(card).toContainText("6 to 20");
  await expect(admin.locator("[data-admin-application]").filter({ has: admin.getByRole("heading", { name: arabic.agency }) })).toContainText("from the Arabic page");

  await card.getByLabel(`Status of ${agency.agency}'s application`).selectOption("contacted");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Saved: contacted." })).toBeVisible();
  await admin.goto("/admin/agencies/applications?show=contacted");
  const contacted = admin.locator("[data-admin-application]").filter({ has: admin.getByRole("heading", { name: agency.agency }) });
  await expect(contacted).toContainText("Contacted");

  await contacted.locator("[data-admin-application-make]").click();
  await expect(admin).toHaveURL(/\/admin\/agencies\?.*from=.*#make$/);
  await expect(admin.locator("[data-admin-make-from]")).toContainText(agency.agency);
  const make = admin.locator("[data-admin-make-agency]");
  await expect(make.getByLabel("The account's email")).toHaveValue(agency.email);
  await expect(make.getByLabel("The agency's name")).toHaveValue(agency.agency);
  await admin.context().close();
});
