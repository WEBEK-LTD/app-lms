import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { ar as setupAr, en as setupEn, tr as setupTr } from "../../src/i18n/dashboard/setup";
import { E2E } from "../../playwright.config";
import { LEGAL_COMPANY } from "../../src/lib/company";

/**
 * 92 Agencies: our team makes an account an agency; its owner adds a client
 * from the agency's panel (the client gets an email to set a password),
 * opens the client's dashboard as the agency and goes back; our team sees
 * the client on the agency's page and ends the agency: the client becomes
 * Yallapp's own and is told by email, and the panel is gone. 92.14 Under
 * white label the client works at its agency's address, where nothing leads
 * it to Yallapp.
 */
test.describe.configure({ mode: "serial" });
// Its own address, so the sign-up and sign-in limits per IP don't reach the other specs.
const extraHTTPHeaders = { "x-forwarded-for": "203.0.113.192" };
test.use({ extraHTTPHeaders });

const suffix = Date.now().toString(36);
const studio = { name: "Nour Hassan", agency: `Nile Studio ${suffix}`, email: `nour-${suffix}@studio.test`, password: "nour-strong-password-1" };
const customer = { name: "Cairo Café", email: `cafe-${suffix}@cairo.test`, password: "cafe-strong-password-1" };
let own: Page;
let admin: Page;
let agencyUrl = "";

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

/** The emails the server sent to this address, oldest first (YALLAPP_MAIL_DIR). */
async function mailsTo(email: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

/** Every page of a client's dashboard, Studio and "choose your app" with an address of its own, read from the code: a new page is covered as it comes. */
async function clientPages(): Promise<string[]> {
  const pages: string[] = [];
  for (const area of ["dashboard", "studio", "start"]) {
    for (const file of await readdir(path.resolve("src/app", area), { recursive: true })) {
      const route = path.posix.join("/", area, file.split(path.sep).join("/"));
      if (route.endsWith("/page.tsx") && !route.includes("[")) pages.push(route.slice(0, -"/page.tsx".length).replace(/\/\([^)]+\)/g, ""));
    }
  }
  return pages.sort();
}

/** Our own products as people find them outside the dashboard, in its three languages: the only names of ours that a branded page may say. */
const OUR_PRODUCTS = [
  "Yallapp (?:Business|Courier|plugin|API)|the Yallapp (?:box|app)\\b|› Yallapp",
  "(?:إضافة|بلاجين|صندوق|API بتاع) Yallapp|تطبيق Yallapp من لوحة",
  "Yallapp (?:eklentisi|kutusu|uygulaması)",
].join("|");
/**
 * And one sentence: who processes the phones' notification codes, where the law asks for the company itself.
 * 297.4 And one address: the email of ours a client invites to its store accounts, while no publishing account of ours has one without our name (none is saved here).
 */
const OUR_SENTENCES = [...[setupEn, setupAr, setupTr].map((words) => words.pushYallappPrivacy), "info@yallapp.com.tr"];

/**
 * What the client reads on each page as the server sends it (its texts, what
 * its head tells the browser, and the words of its fields, pictures and
 * buttons), with our name, 297.4 our website or our logo in it:
 * "/dashboard/team: Sign in to Yallapp". Asked for by the signed-in page
 * itself, four at a time; a page that sends them elsewhere is read once, and
 * one that isn't for this kind of app is its "Page not found".
 */
async function sayingYallapp(page: Page, pages: string[]): Promise<{ read: string[]; named: string[] }> {
  return page.evaluate(
    async ({ pages, ours, sentences }) => {
      const waiting = [...pages];
      const read = new Set<string>();
      const named: string[] = [];
      const next = async (): Promise<void> => {
        const path = waiting.shift();
        if (!path) return;
        const response = await fetch(path, { headers: { accept: "text/html" } });
        const at = new URL(response.url).pathname;
        if (![200, 404].includes(response.status)) named.push(`${path}: answered ${response.status}`);
        else if (!read.has(at)) {
          read.add(at);
          const doc = new DOMParser().parseFromString(await response.text(), "text/html");
          for (const part of doc.querySelectorAll("script, style, template")) part.remove();
          if (doc.querySelector("link[rel=manifest]")) named.push(`${at}: installs as our app`);
          for (const picture of doc.querySelectorAll('img[src*="/brand/yallapp"]')) named.push(`${at}: ${picture.getAttribute("src")}`);
          const texts = [doc.title, ...[...doc.querySelectorAll("meta[content]")].map((meta) => meta.getAttribute("content") ?? "")];
          const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) texts.push(walk.currentNode.nodeValue ?? "");
          for (const part of doc.querySelectorAll("[alt], [title], [placeholder], [aria-label], [value]")) {
            for (const name of ["alt", "title", "placeholder", "aria-label", "value"]) texts.push(part.getAttribute(name) ?? "");
          }
          for (const text of texts.map((all) => all.trim())) if (/Yallapp|yallapp\.com\.tr/.test(text.replace(new RegExp(ours, "g"), "")) && !sentences.includes(text)) named.push(`${at}: ${text}`);
        }
        return next();
      };
      await Promise.all([next(), next(), next(), next()]);
      return { read: [...read].sort(), named: [...new Set(named)].sort() };
    },
    { pages, ours: OUR_PRODUCTS, sentences: OUR_SENTENCES },
  );
}

async function freshPage(browser: Browser): Promise<Page> {
  return (await browser.newContext({ extraHTTPHeaders })).newPage();
}

test.beforeAll(async ({ browser }) => {
  own = await freshPage(browser);
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(studio.name);
  await own.getByLabel("Email").fill(studio.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 01 92");
  await own.getByLabel("Password", { exact: true }).fill(studio.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);

  admin = await freshPage(browser);
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.agenciesAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  for (const page of [own, admin]) await page?.context().close();
});

test("our team makes the account an agency", async () => {
  await admin.goto("/admin/agencies");
  const form = admin.locator("[data-admin-make-agency]");
  await form.getByLabel("The account's email").fill(studio.email);
  await form.getByLabel("The agency's name").fill(studio.agency);
  await form.getByLabel("Tier").selectOption({ label: "Gold · 30% off" });
  await form.getByRole("button", { name: "Make it an agency" }).click();
  await expect(admin.getByRole("main").getByRole("status")).toContainText("It's an agency now");
  await expect(admin.getByRole("heading", { level: 1 })).toHaveText(studio.agency);
  agencyUrl = new URL(admin.url()).pathname;
  expect(agencyUrl).toMatch(/^\/admin\/agencies\/[0-9a-f-]{36}$/);

  // The same account can't be made an agency twice.
  await admin.goto("/admin/agencies");
  await form.getByLabel("The account's email").fill(studio.email);
  await form.getByLabel("The agency's name").fill("Again");
  await form.getByRole("button", { name: "Make it an agency" }).click();
  await expect(admin.getByRole("main").getByRole("alert")).toBeVisible();
});

test("the agency adds a client, opens its dashboard and goes back", async () => {
  await own.goto("/agency");
  await expect(own.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(studio.agency);
  await expect(own.getByRole("main").getByText("Gold tier")).toBeVisible();
  await expect(own.getByRole("main").getByText("30% off every plan")).toBeVisible();
  // The agency's own dashboard, apart from the app editors: no app setup and no switch to Studio.
  await expect(own.locator("[data-agency-frame]")).toBeVisible();
  await expect(own.getByRole("link", { name: "App setup" })).toHaveCount(0);
  await expect(own.getByRole("link", { name: "Yallapp Studio" })).toHaveCount(0);

  await own.getByRole("link", { name: "Add a client" }).first().click();
  await expect(own).toHaveURL(/\/agency\/clients\/new$/);
  await own.getByLabel("Their name").fill(customer.name);
  await own.getByLabel("Email").fill(customer.email);
  await own.getByLabel("WhatsApp number").fill("+20 100 000 02 92");
  await own.getByRole("button", { name: "Add the client" }).click();
  await expect(own).toHaveURL(/\/agency\/clients\?added=/);
  await expect(own.getByText(`${customer.name} is added.`)).toBeVisible();
  // The client got the email to set their password.
  await expect.poll(async () => (await mailsTo(customer.email)).length).toBeGreaterThan(0);

  await own.getByRole("button", { name: `Open ${customer.name}'s dashboard` }).click();
  await expect(own).toHaveURL(/\/dashboard$/);
  const banner = own.locator("[data-working-as-agency]");
  await expect(banner).toContainText(`You're in ${customer.name}'s account for ${studio.agency}`);
  // 317.9 The panel open in another tab: the browser reads its menu's links ahead, and "Your own apps" changes the account that is open. Only a click may.
  const tab = await own.context().newPage();
  await tab.goto("/agency/clients");
  await tab.getByRole("link", { name: "Your own apps" }).hover();
  await tab.waitForLoadState("networkidle");
  await tab.close();
  await own.reload();
  await expect(banner).toContainText(`You're in ${customer.name}'s account for ${studio.agency}`);
  await banner.getByRole("button", { name: "Back to your agency" }).click();
  await expect(own).toHaveURL(/\/agency$/);
  await expect(own.locator("[data-working-as-agency]")).toHaveCount(0);

  // "Your own apps": the agency's own account, in the regular dashboard (its start, without apps of its own yet), with the way back.
  await own.getByRole("link", { name: "Your own apps" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await expect(own.locator("[data-working-as-agency]")).toHaveCount(0);
  await own.locator("[data-start-agency]").click();
  await expect(own).toHaveURL(/\/agency$/);
});

test("92.13 with \"Don't contact its clients\" on, an announcement of ours isn't for them and the form says so; a maintenance notice reaches them", async () => {
  const dontContact = async (on: boolean) => {
    await admin.goto(agencyUrl);
    await admin.getByRole("checkbox", { name: /^Don't contact its clients/ }).setChecked(on);
    await admin.locator("[data-admin-agency-form]").getByRole("button", { name: "Save" }).click();
    await expect(admin).toHaveURL(/done=saved/);
    await expect(admin.getByRole("checkbox", { name: /^Don't contact its clients/ })).toBeChecked({ checked: on });
  };
  await dontContact(true);
  const [news, maintenance] = [`Our news ${suffix}`, `Planned work ${suffix}`];
  const published: string[] = [];
  for (const [title, kind] of [[news, "Announcement"], [maintenance, "Maintenance"]] as const) {
    await admin.goto("/admin/announcements/new");
    await expect(admin.locator("[data-quiet-agencies]")).toHaveText(/^Clients of \d+ (agency|agencies) we don't contact get only an Update or Maintenance, not an Announcement or Offer\.$/);
    await admin.getByLabel("Title", { exact: true }).fill(title);
    await admin.getByLabel("Message", { exact: true }).fill("The text.");
    await admin.getByRole("radio", { name: "All clients" }).check();
    await admin.getByRole("radio", { name: kind, exact: true }).check();
    await admin.getByRole("radio", { name: /^Bell only/ }).check();
    await admin.getByRole("button", { name: "Publish announcement" }).click();
    await expect(admin.getByText("Announcement published.")).toBeVisible();
    published.push(admin.url().replace(/\?.*$/, ""));
  }

  const rows = (title: string) => own.locator("[data-update]").filter({ hasText: title });
  await own.goto("/agency/clients");
  await own.getByRole("button", { name: `Open ${customer.name}'s dashboard` }).click();
  await expect(own).toHaveURL(/\/dashboard$/);
  await own.goto("/dashboard/announcements");
  await expect(rows(maintenance)).toHaveCount(1);
  await expect(rows(news)).toHaveCount(0);
  // Off again: the announcement is theirs too.
  await dontContact(false);
  await own.goto("/dashboard/announcements");
  await expect(rows(maintenance)).toHaveCount(1);
  await expect(rows(news)).toHaveCount(1);
  await own.locator("[data-working-as-agency]").getByRole("button", { name: "Back to your agency" }).click();
  await expect(own).toHaveURL(/\/agency$/);

  // Deleted, so the other specs' clients don't meet them.
  for (const url of published) {
    await admin.goto(url);
    await admin.getByRole("button", { name: "Delete" }).click();
    await expect(admin.getByText("Announcement deleted.")).toBeVisible();
  }
});

test("92.5 our team turns the balance on and records a bank top-up; the agency reads its balance and statement", async () => {
  await admin.goto("/admin/agencies/tiers");
  const billing = admin.locator("[data-admin-agency-billing]");
  await billing.getByLabel(/From a balance/).check();
  await billing.getByRole("button", { name: "Save" }).click();
  await expect(admin).toHaveURL(/done=billing/);

  await admin.goto(agencyUrl);
  const topUp = admin.locator("[data-admin-agency-topup]");
  await topUp.getByLabel("Amount (EGP)").fill("500");
  await topUp.getByLabel("Reference").fill(`TR-${suffix}`);
  await topUp.getByRole("button", { name: "Add to the balance" }).click();
  await expect(admin.getByRole("main").getByRole("alert")).toContainText("from EGP 1,000");
  await topUp.getByLabel("Amount (EGP)").fill("5,000");
  await topUp.getByLabel("Reference").fill(`TR-${suffix}`);
  await topUp.getByRole("button", { name: "Add to the balance" }).click();
  await expect(admin.getByRole("main").getByRole("status")).toContainText("The top-up is on the agency's balance.");
  const adjust = admin.locator("[data-admin-agency-adjust]");
  await adjust.getByLabel(/Change/).fill("-9000");
  await adjust.getByLabel(/Reason/).fill("Too much");
  await adjust.getByRole("button", { name: "Correct it" }).click();
  await expect(admin.getByRole("main").getByRole("alert")).toContainText("below zero");
  await adjust.getByLabel(/Change/).fill("-250");
  await adjust.getByLabel(/Reason/).fill("Bank fee");
  await adjust.getByRole("button", { name: "Correct it" }).click();
  await expect(admin.locator("[data-admin-agency-balance]")).toContainText("EGP 4,750");

  await own.getByRole("link", { name: "Billing" }).click();
  await expect(own).toHaveURL(/\/agency\/billing$/);
  await expect(own.locator("[data-agency-balance]")).toContainText("EGP 4,750");
  const statement = own.locator("[data-agency-statement]");
  await expect(statement).toContainText(`Bank transfer TR-${suffix}`);
  await expect(statement).toContainText("Bank fee");
  const download = own.waitForEvent("download");
  await own.getByRole("link", { name: "Download CSV" }).click();
  const csv = await readFile((await (await download).path())!, "utf8");
  expect(csv.split("\r\n")[0]).toBe("Date,Kind,Description,Amount,Currency");
  expect(csv).toContain(`topup,"Bank transfer TR-${suffix}",5000.00,EGP`);
  expect(csv).toContain(`adjust,"Bank fee",-250.00,EGP`);

  // Back as it was for the other specs.
  await admin.goto("/admin/agencies/tiers");
  await billing.getByLabel(/From a balance/).uncheck();
  await billing.getByRole("button", { name: "Save" }).click();
  await expect(admin).toHaveURL(/done=billing/);
});

test("92.6 the agency sets how its clients pay it: bank transfer details and its own Stripe keys", async () => {
  await own.goto("/agency");
  await own.getByRole("link", { name: "Selling" }).click();
  await expect(own).toHaveURL(/\/agency\/selling$/);
  await expect(own.getByRole("main").getByRole("heading", { level: 1 })).toHaveText("Selling to your clients");
  await expect(own.locator("[data-agency-sales]")).toContainText("No client has paid you yet.");

  const bank = own.locator("[data-agency-bank-form]");
  await bank.getByLabel("Transfer details").fill(`CIB · ${studio.agency} · EG12 0000 1111 2222`);
  await bank.getByRole("button", { name: "Save" }).click();
  await expect(own).toHaveURL(/saved=bank/);
  await expect(own.getByRole("main").getByRole("status").first()).toContainText("The transfer details are saved.");
  await expect(own.locator("[data-agency-bank-form]").getByLabel("Transfer details")).toHaveValue(`CIB · ${studio.agency} · EG12 0000 1111 2222`);

  // Keys in the wrong shape are refused; the gateway's own keys are kept, never shown again.
  const gateway = own.locator("[data-agency-gateway]");
  await gateway.getByLabel("Gateway").selectOption("stripe");
  await gateway.getByLabel(/Secret key/).fill("not-a-key");
  await gateway.getByRole("button", { name: "Save card payments" }).click();
  await expect(own).toHaveURL(/error=keys/);
  await expect(own.getByRole("main").getByRole("alert")).toContainText("Check the keys");
  await gateway.getByLabel("Gateway").selectOption("stripe");
  await gateway.getByLabel(/Secret key/).fill("sk_test_51AgencyKeyForE2e000000");
  await gateway.getByLabel(/Publishable key/).fill("pk_test_51AgencyKeyForE2e000000");
  await gateway.getByRole("button", { name: "Save card payments" }).click();
  await expect(own).toHaveURL(/saved=gateway/);
  await expect(own.getByRole("main")).not.toContainText("sk_test_51AgencyKeyForE2e000000");
  await expect(own.locator("[data-agency-gateway]").getByLabel(/Secret key/)).toHaveValue("");

  // 92.6b Its own prices for Yalla LMS, beside what it costs it; empty ones aren't sold.
  const extras = own.locator("[data-agency-extras]");
  await expect(extras).toContainText("Add-ons, storage and Yalla LMS");
  await extras.locator('input[name="extra:yalla:yalla_lms"]').fill("1500");
  await own.locator("[data-agency-prices]").getByRole("button", { name: "Save prices" }).click();
  await expect(own).toHaveURL(/saved=prices/);
  await expect(own.locator('[data-agency-extras] input[name="extra:yalla:yalla_lms"]')).toHaveValue(/^1,?500(\.00)?$/);
  await expect(own.locator('[data-agency-extras] input[name="extra:yalla:bundle"]')).toHaveValue("");
});

test("92.7 the agency builds a template in its own account, starts its client's app from it, and copies a client's app back", async () => {
  // A template: an app in the agency's own account.
  await own.goto("/agency");
  await own.getByRole("link", { name: "Your own apps" }).click();
  await expect(own).toHaveURL(/\/start$/);
  await own.goto((await own.locator('a[data-demo="store"]').getAttribute("href"))!);
  await own.getByRole("link", { name: "Start with this app" }).first().click();
  await own.getByLabel("Your app's name").fill("Cairo Menu");
  await own.getByRole("button", { name: /Create my app/ }).click();
  await own.waitForURL((url) => !url.pathname.startsWith("/start"));

  await own.goto("/agency");
  await own.getByRole("link", { name: "Templates" }).click();
  await expect(own).toHaveURL(/\/agency\/templates$/);
  await expect(own.locator("[data-agency-client-apps]")).toContainText("Your clients have no apps yet.");
  const template = own.locator("[data-agency-templates] [data-agency-template]").filter({ hasText: "Cairo Menu" });
  await template.getByRole("link", { name: "Use for a client" }).click();
  const form = own.locator("[data-agency-copy]");
  await expect(form).toContainText("Copy Cairo Menu");
  await form.getByLabel("The copy's name").fill("Cairo Café app");
  await form.getByLabel("Copy to").selectOption({ label: `${customer.name} (${customer.email})` });
  await form.getByRole("button", { name: "Copy the app" }).click();
  await expect(own).toHaveURL(/copied=/);
  await expect(own.getByRole("main").getByRole("status")).toContainText(`Cairo Café app is ready in ${customer.name}'s account.`);
  const clientApp = own.locator("[data-agency-client-apps] [data-agency-client-app]").filter({ hasText: "Cairo Café app" });
  await expect(clientApp).toHaveCount(1);
  // On the clients' list too, without a plan yet.
  await own.goto("/agency/clients");
  await expect(own.locator("[data-agency-clients]")).toContainText("Cairo Café app");

  // A client's app kept as a template.
  await own.locator("[data-agency-clients]").getByRole("link", { name: "Copy" }).first().click();
  await expect(own.locator("[data-agency-copy]")).toContainText("Copy Cairo Café app");
  await own.locator("[data-agency-copy]").getByLabel("The copy's name").fill("Café template");
  await own.locator("[data-agency-copy]").getByLabel("Copy to").selectOption({ label: "Your templates (your own account)" });
  await own.locator("[data-agency-copy]").getByRole("button", { name: "Copy the app" }).click();
  await expect(own.getByRole("main").getByRole("status")).toContainText("Café template is in your templates now.");
  await expect(own.locator("[data-agency-templates] [data-agency-template]")).toHaveCount(2);
});

test("92.8 the agency sets its brand (white label is part of Gold), and its client's dashboard shows it", async () => {
  await own.goto("/agency");
  await own.getByRole("link", { name: "Your brand" }).click();
  await expect(own).toHaveURL(/\/agency\/brand$/);
  await expect(own.locator("[data-white-label]")).toHaveAttribute("data-white-label", "on");
  await expect(own.getByRole("main").getByRole("status").first()).toContainText("White label is on. Save your brand");
  const form = own.locator("[data-agency-brand-form]");
  await form.getByLabel("Brand name").fill("Nile Apps");
  await expect(own.locator("[data-agency-brand-preview]")).toContainText("Nile Apps");
  // How the clients reach the agency: one way at least.
  await form.getByLabel("Support WhatsApp").fill("");
  await form.getByLabel("Support email").fill("");
  await form.getByRole("button", { name: "Save the brand" }).click();
  await expect(form).toContainText("Give your clients a WhatsApp number or an email to reach you.");
  await form.getByLabel("Support WhatsApp").fill("+20 100 111 2222");
  await form.getByRole("button", { name: "Save the brand" }).click();
  await expect(form.getByRole("status")).toContainText("Your brand is saved.");

  // The client's dashboard (as the client sees it): the agency's name and its help, not Yallapp's.
  await own.goto("/agency/clients");
  await own.getByRole("button", { name: `Open ${customer.name}'s dashboard` }).click();
  await expect(own).toHaveURL(/\/dashboard$/);
  const logo = own.locator('[data-brand="agency"]').first();
  await expect(logo).toContainText("Nile Apps");
  await expect(own.locator('a[href="https://wa.me/201001112222"]').first()).toBeAttached();
  await expect(own).toHaveTitle("Overview · Nile Apps");
  // A page under the dashboard: the layout's title.
  await own.goto("/dashboard/setup");
  await expect(own).toHaveURL(/\/dashboard\/setup/);
  await expect(own).toHaveTitle(/· Nile Apps$/);
  await own.locator("[data-working-as-agency]").getByRole("button", { name: "Back to your agency" }).click();
  await expect(own).toHaveURL(/\/agency$/);
});

test("92.14 every page its client opens says the agency's name where it said ours, in the three languages", async ({ browser }) => {
  test.setTimeout(420_000);
  // The client itself, by the link of "Forgot password?" (the one in its first email stays unused).
  const client = await freshPage(browser);
  const before = (await mailsTo(customer.email)).length;
  await client.goto("/forgot-password");
  await client.getByLabel("Email").fill(customer.email);
  await client.getByRole("button", { name: "Send reset link" }).click();
  await expect.poll(async () => (await mailsTo(customer.email)).length).toBeGreaterThan(before);
  await client.goto(/https?:\/\/[^/\s]+(\/\S*reset-password\?token=\S+)/.exec((await mailsTo(customer.email)).at(-1)!.text)![1]!);
  await client.getByLabel("New password", { exact: true }).fill("cairo-strong-password-1");
  await client.getByLabel("Repeat the new password").fill("cairo-strong-password-1");
  await client.getByRole("button", { name: "Save password and sign in" }).click();
  await expect(client).toHaveURL(/\/dashboard$/);
  await expect(client.locator('[data-brand="agency"]').first()).toContainText("Nile Apps");

  // The app editor's pages, with its store open; and "New app": choosing one, a demo's page and its "Make it yours".
  const pages = [...(await clientPages()), "/start?new=1", "/start/rides?new=1", "/start/rides/make?new=1"];
  const editor = await sayingYallapp(client, pages);
  expect(editor.read.length).toBeGreaterThan(40);
  expect(editor.read).toEqual(expect.arrayContaining(["/dashboard/license", "/dashboard/team", "/dashboard/setup", "/start", "/start/rides", "/start/rides/make"]));
  expect.soft(editor.named).toEqual([]);

  // Studio's, with a project of its own: its start, its editor and its pages.
  await client.goto("/start?new=1&for=studio");
  await expect(client.locator('[data-brand="agency"]').first()).toContainText("Nile Apps");
  await client.goto("/start/rides/make?new=1");
  await client.getByLabel("Your app's name").fill("Cairo Rides");
  await client.getByRole("button", { name: "Create my app" }).click();
  await expect(client).toHaveURL(/\/studio\/editor\?from=demo$/);
  await expect(client.locator('[data-brand="agency"]').first()).toContainText("Nile Apps");
  const studioPages = await sayingYallapp(client, pages);
  expect(studioPages.read.length).toBeGreaterThan(40);
  expect.soft(studioPages.named).toEqual([]);

  // In Arabic and Turkish, the pages whose texts name us most. The language is chosen in the account's menu on Studio's bar.
  const account = client.locator("[data-studio-account]");
  const speak = async (language: string, lang: string) => {
    await client.goto("/studio/account");
    await account.locator("summary").click();
    await account.locator("[data-dashboard-languages]").getByRole("button", { name: language }).click();
    await expect(client.locator("html")).toHaveAttribute("lang", lang);
  };
  const most = ["/studio", "/studio/editor", "/studio/project/setup", "/studio/project/publishing", "/studio/project/license", "/studio/project/builds", "/studio/project/notifications", "/studio/project/app-sign-in", "/studio/project/payments", "/studio/team", "/studio/account", "/start?new=1"];
  for (const [language, lang, updates] of [
    ["العربية", "ar", "مستجدات Nile Apps"],
    ["Türkçe", "tr", "Nile Apps'tan haberler"],
  ] as const) {
    await speak(language, lang);
    // The name joined to its sentence as the language joins it.
    await expect(account.locator('a[href="/studio/project/announcements"]')).toContainText(updates);
    expect.soft((await sayingYallapp(client, most)).named, language).toEqual([]);
  }
  await speak("English", "en");
  await client.context().close();
});

test("92.14 the agency's person has the way back in its client's Studio and in \"New app\" too", async () => {
  await own.goto("/agency/clients");
  await own.getByRole("button", { name: `Open ${customer.name}'s dashboard` }).click();
  await expect(own).toHaveURL(/\/dashboard$/);
  const banner = own.locator("[data-working-as-agency]");
  for (const page of ["/start?new=1", "/studio"]) {
    await own.goto(page);
    await expect(banner, page).toHaveCount(1);
    await expect(banner, page).toContainText(`You're in ${customer.name}'s account for ${studio.agency}`);
  }
  await banner.getByRole("button", { name: "Back to your agency" }).click();
  await expect(own).toHaveURL(/\/agency$/);
  // In its own account there is nobody to go back from.
  await own.goto("/studio");
  await expect(banner).toHaveCount(0);
});

test("92.9 the agency chooses its ready address and asks for its domain; our team sets the domain up; its clients sign in there in its brand", async ({ browser }) => {
  const ready = `nile-${suffix}`;
  const domain = `apps-${suffix}.nile.test`;
  await own.goto("/agency");
  await own.getByRole("link", { name: "Your address" }).click();
  await expect(own).toHaveURL(/\/agency\/address$/);
  const readyForm = own.locator("[data-agency-ready]");
  await readyForm.getByLabel("Name").fill("www");
  await readyForm.getByRole("button", { name: "Save the address" }).click();
  await expect(own.getByRole("main").getByRole("alert")).toContainText("not a word we keep");
  await own.locator("[data-agency-ready]").getByLabel("Name").fill(ready);
  await own.locator("[data-agency-ready]").getByRole("button", { name: "Save the address" }).click();
  await expect(own.getByRole("main").getByRole("status")).toContainText("Your ready address is saved.");
  await expect(own.locator("[data-agency-ready-link]")).toHaveText(`${ready}.clients.e2e.test`);

  const domainForm = own.locator("[data-agency-domain]");
  await domainForm.getByLabel("Domain").fill("apps.yallapp.com.tr");
  await domainForm.getByRole("button", { name: "Ask for this domain" }).click();
  await expect(own.getByRole("main").getByRole("alert")).toContainText("That domain is ours.");
  await own.locator("[data-agency-domain]").getByLabel("Domain").fill(`https://${domain}/`);
  await own.locator("[data-agency-domain]").getByRole("button", { name: "Ask for this domain" }).click();
  await expect(own.getByRole("main").getByRole("status")).toContainText("Your domain is saved.");
  await expect(own.locator("[data-agency-domain-state]")).toHaveAttribute("data-agency-domain-state", "waiting");
  await expect(own.locator("[data-agency-domain]")).toContainText("host.webek.org");

  // Our team sets the domain up on the proxy, then marks it live.
  await admin.goto(agencyUrl);
  const address = admin.locator("[data-admin-agency-address]");
  await expect(address).toContainText(`${ready}.clients.e2e.test`);
  await expect(address.locator("pre")).toContainText(`RequestHeader set X-Yallapp-Host "${domain}"`);
  await address.locator("[data-admin-domain-live]").check();
  await admin.locator("[data-admin-agency-form]").getByRole("button", { name: "Save" }).click();
  await expect(admin).toHaveURL(/done=saved/);
  await own.goto("/agency/address");
  await expect(own.locator("[data-agency-domain-state]")).toHaveAttribute("data-agency-domain-state", "live");

  // At each address (through our proxy, which names the host with its secret): the agency's brand, its sign-in only.
  for (const host of [domain, `${ready}.clients.e2e.test`]) {
    const visitor = await (await browser.newContext({ extraHTTPHeaders: { ...extraHTTPHeaders, "x-yallapp-host": host, "x-yallapp-proxy-secret": E2E.proxySecret } })).newPage();
    await visitor.goto("/");
    await expect(visitor).toHaveURL(/\/sign-in$/);
    await expect(visitor.locator('[data-brand="agency"]')).toHaveText("Nile Apps");
    await expect(visitor).toHaveTitle("Sign in · Nile Apps");
    await expect(visitor.getByRole("link", { name: "Create an account" })).toHaveCount(0);
    // 292.11 Our small footer, with the company that runs Yallapp, isn't the agency's: neither here nor on the password page.
    for (const path of ["/sign-in", "/forgot-password"]) {
      await visitor.goto(path);
      await expect(visitor.locator('[data-brand="agency"]')).toHaveText("Nile Apps");
      await expect(visitor.getByRole("contentinfo")).toHaveCount(0);
      await expect(visitor.locator("body")).not.toContainText(LEGAL_COMPANY.number);
    }
    await visitor.goto("/sign-up");
    await expect(visitor).toHaveURL(/\/sign-in$/);
    // 92.9b Its clients' apps' download pages are served there (an address with no app: not found, not the sign-in).
    const missing = await visitor.goto("/get/no-such-app-here");
    expect(missing?.status()).toBe(404);
    await expect(visitor).toHaveURL(/\/get\/no-such-app-here$/);
    await visitor.context().close();
  }
  // Without the secret, the same header is a visitor's own: our site as it is.
  const forged = await (await browser.newContext({ extraHTTPHeaders: { ...extraHTTPHeaders, "x-yallapp-host": domain } })).newPage();
  await forged.goto("/sign-in");
  await expect(forged.locator('[data-brand="agency"]')).toHaveCount(0);
  await expect(forged.getByRole("contentinfo")).toContainText(LEGAL_COMPANY.name);
  await forged.context().close();
});

test("297.2 the agency's panel says in its own menu that a page isn't there", async () => {
  for (const path of ["/agency/nope", "/agency/clients/nope/deeper"]) {
    expect((await own.goto(path))?.status(), path).toBe(404);
    await expect(own.getByRole("heading", { level: 1, name: "This page isn't here" }), path).toBeVisible();
    await expect(own.getByRole("navigation").getByRole("link", { name: "Your brand" }), path).toBeVisible();
    await expect(own.getByRole("contentinfo"), path).toHaveCount(0);
  }
  await own.getByRole("link", { name: "Back to the overview" }).click();
  await expect(own).toHaveURL(/\/agency$/);
});

test("92.14 at its agency's address the client sets its password and works on its app, with the app's preview, and no page leads it to Yallapp", async ({ browser }) => {
  test.setTimeout(180_000);
  const atAgency = { ...extraHTTPHeaders, "x-yallapp-host": `nile-${suffix}.clients.e2e.test`, "x-yallapp-proxy-secret": E2E.proxySecret };
  const client = await (await browser.newContext({ extraHTTPHeaders: atAgency })).newPage();
  // The sign-in page says the agency's name and shows its icon; no description, link preview or address of ours in its head.
  await client.goto("/sign-in");
  await expect(client).toHaveTitle("Sign in · Nile Apps");
  await expect(client.locator('head link[rel="icon"]')).toHaveCount(1);
  await expect(client.locator('head link[rel="icon"]')).toHaveAttribute("href", /^data:image\/svg\+xml,/);
  await expect(client.locator('head meta[name="description"], head meta[property^="og:"], head meta[name^="twitter:"], head link[rel="canonical"], head link[rel="alternate"], head link[rel="manifest"]')).toHaveCount(0);
  const link = /https?:\/\/[^/\s]+(\/\S*reset-password\?token=\S+)/.exec((await mailsTo(customer.email))[0]!.text)![1]!;
  await client.goto(link);
  await client.getByLabel("New password", { exact: true }).fill(customer.password);
  await client.getByLabel("Repeat the new password").fill(customer.password);
  await client.getByRole("button", { name: "Save password and sign in" }).click();
  await expect(client).toHaveURL(/\/dashboard$/);
  await expect(client.locator('[data-brand="agency"]').first()).toContainText("Nile Apps");
  // Whatever these pages load at this address (pictures, the preview's files, pages asked for ahead) is served here, never sent away to signing in.
  const sentAway: string[] = [];
  client.on("response", (response) => {
    const to = response.headers()["location"];
    const opened = response.request().isNavigationRequest() && response.frame() === client.mainFrame();
    if (to && !opened && /\/sign-in$/.test(new URL(to, response.url()).pathname)) sentAway.push(new URL(response.url()).pathname);
  });

  // The app itself in its frame: its files are served at this address too, and it reads the app there.
  const config = client.waitForResponse((r) => /\/api\/preview\/p1\.[^/]+\/config$/.test(new URL(r.url()).pathname), { timeout: 45_000 });
  await client.goto("/dashboard/preview");
  await expect(client.locator("iframe[data-testid=app-preview]")).toHaveAttribute("src", /^\/preview-app\/index\.html\?token=p1\./);
  expect((await config).status()).toBe(200);
  await expect(client.frameLocator("iframe[data-testid=app-preview]").locator("flutter-view, flt-glass-pane").first()).toBeAttached();
  // 297.4 Its link for the team and its QR code for a phone are at the agency's address too (its domain, live since 92.9).
  const preview = new RegExp(`^https://apps-${suffix}\\.nile\\.test/preview-app/index\\.html\\?token=p1\\.`);
  await expect(client.locator("[data-preview-share] input")).toHaveValue(preview);
  await expect(client.locator("[data-qr]").first()).toHaveAttribute("data-qr", preview);
  // And the icons a browser asks for by itself are the agency's here, a picture each; ours at our address.
  for (const icon of ["/favicon.ico", "/apple-touch-icon.png"]) {
    const [here, atOurs] = await Promise.all([client.request.get(icon), own.request.get(icon)]);
    expect(here.headers()["content-type"], icon).toBe("image/png");
    expect((await here.body()).subarray(1, 4).toString(), icon).toBe("PNG");
    expect(atOurs.status(), icon).toBe(200);
    expect((await here.body()).equals(await atOurs.body()), icon).toBe(false);
  }

  // "Help with this page" and every "message us" reach the agency; no link to our guides, our prices, our policies or our number.
  const toUs = /^\/(?:ar\/|tr\/)?(?:docs|guides|developers|pricing|contact|privacy|refund|terms|designers?)\b|yallapp\.com\.tr|wa\.me\/(?!201001112222\b)/;
  const linksToUs = async () => (await client.locator("a[href]").evaluateAll((all) => all.map((a) => a.getAttribute("href")!))).filter((href) => toUs.test(href));
  for (const page of ["/dashboard", "/dashboard/builds", "/dashboard/license", "/dashboard/addons", "/dashboard/setup?step=publishing", "/dashboard/publishing/more-stores", "/dashboard/account"]) {
    await client.goto(page);
    await expect(client.locator('[data-page-help="agency"]'), page).toHaveAttribute("href", "https://wa.me/201001112222");
    expect(await linksToUs(), page).toEqual([]);
  }
  await client.goto("/studio");
  await expect(client.getByRole("link", { name: "Help" }).first()).toHaveAttribute("href", "https://wa.me/201001112222");
  for (const page of ["/studio/market", "/start?new=1", "/start/clothes"]) {
    await client.goto(page);
    await expect(client.locator("h1").first(), page).toBeVisible();
    expect(await linksToUs(), page).toEqual([]);
  }
  expect(sentAway).toEqual([]);
  // 297.2 A page that isn't there is said in the same frames, in the agency's name: our website's "page not found" says ours.
  for (const path of ["/dashboard/nope", "/studio/nope", "/start/nope/deeper"]) {
    expect((await client.goto(path))?.status(), path).toBe(404);
    await expect(client.getByRole("heading", { level: 1, name: "This page isn't here" }), path).toBeVisible();
    await expect(client, path).toHaveTitle(/Nile Apps/);
    expect(await client.locator("body").innerText(), path).not.toMatch(/yallapp/i);
    await expect(client.locator('img[src*="/brand/yallapp"]'), path).toHaveCount(0);
  }
  // Our website isn't at this address, nor anything below signing in: signed in, they lead back to the dashboard.
  for (const path of ["/docs/google-play", "/sign-in/nope", "/pending/nope", "/ar/dashboard/nope"]) {
    await client.goto(path);
    await expect(client, path).toHaveURL(/\/dashboard$/);
  }
  await client.context().close();
});

test("92.10 the agency sets its own email server and WhatsApp number, then goes back to Yallapp's", async () => {
  await own.goto("/agency");
  await own.getByRole("link", { name: "Emails and codes" }).click();
  await expect(own).toHaveURL(/\/agency\/messages$/);
  await expect(own.locator("[data-agency-mail]")).toHaveAttribute("data-agency-mail", "yallapp");
  await expect(own.locator("[data-agency-whatsapp]")).toHaveAttribute("data-agency-whatsapp", "yallapp");

  const fill = async (host: string) => {
    const form = own.locator("[data-agency-mail-form]");
    await form.getByLabel("Server (SMTP)").fill(host);
    await form.getByLabel("Username").fill("mail@nile.test");
    await form.getByLabel("Password").fill("app-password");
    await form.getByLabel("Sender name").fill("Nile Apps");
    await form.getByLabel("Sender address").fill("mail@nile.test");
    await form.getByRole("button", { name: "Save the email server" }).click();
  };
  await fill("localhost");
  await expect(own.locator("[data-agency-mail-form]")).toContainText("This is a local or private address.");
  await fill("smtp.nile.test");
  await expect(own.locator("[data-agency-mail-form]").getByRole("status")).toContainText("Saved. Send a test email");
  await expect(own.locator("[data-agency-mail]")).toHaveAttribute("data-agency-mail", "own");
  await expect(own.locator("[data-agency-mail-state]")).toContainText("Nile Apps <mail@nile.test>, through smtp.nile.test");
  // The password never comes back to the page.
  await expect(own.locator("[data-agency-mail-form]").getByLabel("Password")).toHaveValue("");
  // A server that can't be reached: the test says so, with the reason.
  const test = own.locator("[data-agency-mail-test]");
  await test.getByLabel("Send a test email to").fill("me@nile.test");
  await test.getByRole("button", { name: "Send a test email" }).click();
  await expect(test.getByRole("alert")).toContainText("The test email wasn't sent.", { timeout: 40_000 });

  const whatsapp = own.locator("[data-agency-whatsapp-form]");
  await whatsapp.getByLabel("WABEK API key").fill("wk_e2e_key 1234");
  await whatsapp.getByRole("button", { name: "Save the number" }).click();
  await expect(own.locator("[data-agency-whatsapp-form]")).toContainText("doesn't look like a WABEK API key");
  await own.locator("[data-agency-whatsapp-form]").getByLabel("WABEK API key").fill("wk_e2e_key_1234");
  await own.locator("[data-agency-whatsapp-form]").getByRole("button", { name: "Save the number" }).click();
  await expect(own.locator("[data-agency-whatsapp-form]").getByRole("status")).toContainText("Saved. Send a test code");
  await expect(own.locator("[data-agency-whatsapp-state]")).toContainText("API key ending 1234");
  await expect(own.locator("[data-agency-whatsapp-form]").getByLabel("WABEK API key")).toHaveValue("");

  // Back to Yallapp's server and number.
  await own.getByRole("button", { name: "Use Yallapp's number again" }).click();
  await expect(own.locator("[data-agency-whatsapp]")).toHaveAttribute("data-agency-whatsapp", "yallapp");
  await own.getByRole("button", { name: "Use Yallapp's server again" }).click();
  await expect(own.locator("[data-agency-mail]")).toHaveAttribute("data-agency-mail", "yallapp");
  await expect(own.getByRole("main")).toContainText("Done. Yallapp's server sends your clients' emails again.");
});

test("our team ends the agency: its client is Yallapp's own and told by email", async () => {
  await admin.goto(agencyUrl);
  await expect(admin.locator("[data-admin-agency-clients]")).toContainText(customer.email);
  const end = admin.locator("[data-admin-agency-end]");
  await end.getByRole("textbox").fill("not the name");
  await end.getByRole("button", { name: "End the agency" }).click();
  await expect(admin.getByRole("main").getByRole("alert")).toContainText("Type the agency's name exactly");
  await end.getByRole("textbox").fill(studio.agency);
  await end.getByRole("button", { name: "End the agency" }).click();
  await expect(admin.getByRole("main").getByRole("status")).toContainText("The agency ended. Its client is Yallapp's own now");
  await expect.poll(async () => (await mailsTo(customer.email)).map((m) => m.subject)).toContain("Your apps are now with Yallapp directly");

  // The agency's dashboard is gone: its account is a regular one (without apps yet, it starts at /start).
  await own.goto("/agency");
  await expect(own).toHaveURL(/\/(dashboard|start)$/);
});
