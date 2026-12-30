import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { LEGAL_COMPANY } from "../../src/lib/company";

/**
 * Roadmap 252: contracts. The team saves Yallapp's details, makes a draft
 * from the starting template (marked a draft for a lawyer) for a client's
 * account and sends it. The client opens the emailed link, gets a 6-digit
 * code by email, confirms it and signs with a typed signature; both sides
 * get the signed PDF and the link downloads it. A change makes version 2,
 * emailed at once, signed again with a drawn signature, while version 1
 * stays downloadable. The client sees both in Dashboard › Contracts (read
 * and download only). With CONTRACT_SHOTS_DIR set, the pages are kept as
 * JPEGs.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const SHOTS = process.env.CONTRACT_SHOTS_DIR;
const client = { name: "Nour Academy", email: `nour-contract-${suffix}@academy.test`, password: "nour-contract-password-1" };
const TEAM_EMAIL = `contracts-${suffix}@yallapp.test`;
let admin: Page;
let contractUrl = "";

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
  attachments?: { filename: string; contentType: string; base64: string }[];
}

async function mailsTo(email: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

/** The newest email to `to` whose text matches, once there are `count` of them. */
async function mailMatching(to: string, pattern: RegExp, count: number): Promise<SentMail> {
  await expect.poll(async () => (await mailsTo(to)).filter((m) => pattern.test(m.text)).length, { timeout: 15_000 }).toBe(count);
  return (await mailsTo(to)).filter((m) => pattern.test(m.text)).at(-1)!;
}

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  await page.screenshot({ path: path.join(SHOTS, `${name}.jpg`), type: "jpeg", quality: 80, fullPage: true });
}

async function newPage(browser: Browser, ip: string): Promise<Page> {
  // Each its own address: sign-ups are limited per IP (rate-limit.ts signUpIp, 10 an hour) and so are the email codes.
  const context = await browser.newContext({ deviceScaleFactor: SHOTS ? 2 : 1, viewport: { width: 1280, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": ip } });
  return context.newPage();
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => url.pathname !== "/sign-in");
}

test.beforeAll(async ({ browser }) => {
  admin = await newPage(browser, "203.0.113.252");
  admin.on("dialog", (dialog) => void dialog.accept());
  await signIn(admin, E2E.contractsAdminEmail, E2E.adminPassword);
});

test.afterAll(async () => {
  await admin.context().close();
});

test("a client signs up, and the team saves Yallapp's details and makes a draft from the starting template", async ({ browser }) => {
  const page = await newPage(browser, "198.51.100.252");
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(client.name);
  await page.getByLabel("Email").fill(client.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 2520");
  await page.getByLabel("Password", { exact: true }).fill(client.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.context().close();

  await admin.goto("/admin/contracts");
  await expect(admin.getByRole("heading", { name: "Contracts", level: 1 })).toBeVisible();
  // 317.13 First on the page until they are saved: everyone's contract waits for them.
  await expect(admin.getByText("Save these once, and every subscriber gets their contract by itself.")).toBeVisible();
  await expect(admin.getByRole("button", { name: "Send to everyone now" })).toHaveCount(0);
  const party = admin.getByRole("form", { name: "Yallapp's contract details" });
  // 292 The company that runs Yallapp, until the team saves the details.
  await expect(party.getByLabel("Legal name")).toHaveValue(LEGAL_COMPANY.name);
  await expect(party.getByLabel("Registration (trade register, tax number)")).toHaveValue(`Registered in England and Wales, company number ${LEGAL_COMPANY.number}`);
  await expect(party.getByLabel("Address")).toHaveValue(LEGAL_COMPANY.office);
  await party.getByLabel("Legal name").fill("Yallapp Test Company");
  await party.getByLabel("Registration (trade register, tax number)").fill("Test register 000000");
  await party.getByLabel("Address").fill("Test street 1, Cairo");
  await party.getByLabel("Email for signed copies").fill(TEAM_EMAIL);
  await party.getByRole("button", { name: "Save Yallapp's details" }).click();
  await expect(admin.getByText("Saved. New contracts and new versions use these details")).toBeVisible();

  await admin.getByRole("link", { name: "Templates" }).click();
  await expect(admin.getByRole("heading", { name: "Contract templates", level: 1 })).toBeVisible();
  // A lawyer reviewed the starting agreement.
  await expect(admin.getByText("Reviewed by a lawyer", { exact: true })).toHaveCount(3);

  await admin.goto("/admin/contracts/new");
  const form = admin.getByRole("form", { name: "New contract" });
  // 317.13 The client is chosen from the list, never typed.
  await expect(form.getByLabel("A client on Yallapp")).toBeChecked();
  await form.getByLabel("Client", { exact: true }).fill(client.email);
  await form.getByRole("list", { name: "Clients" }).getByRole("button", { name: client.email }).click();
  await expect(form.getByLabel("Template")).toContainText("Service agreement (English, version 1)");
  await expect(form.getByLabel("Template")).not.toContainText("Draft, have a lawyer review");
  await form.getByLabel("Client company").fill("Nour Academy Ltd");
  await form.getByLabel("Service", { exact: true }).fill("Pro plan app for one academy");
  await form.getByLabel("Price").fill("USD 1,200 a year");
  await form.getByLabel("Period").fill("12 months from 1 January 2027");
  await form.getByLabel("Service details").fill("Android and iOS apps from the academy's WordPress site.");
  await form.getByLabel("More of our duties (one per line)").fill("A monthly check of the store listings");
  await form.getByRole("button", { name: "Create the draft" }).click();
  await expect(admin.getByRole("heading", { name: "Nour Academy Ltd", level: 1 })).toBeVisible();
  contractUrl = admin.url();
  await expect(admin.getByText("Draft, have a lawyer review before sending.")).toHaveCount(0);
  await expect(admin.locator("[data-contract-text]")).toContainText("Apple (the App Store), Google (Google Play) and the other stores are not part of this agreement");
  await expect(admin.locator("[data-contract-text]")).toContainText("A monthly check of the store listings");
  await shot(admin, "admin-draft");
});

test("the team sends it; the client confirms the email with a code and signs; both get the PDF", async ({ browser }) => {
  await admin.goto(contractUrl);
  await admin.getByRole("button", { name: "Send to sign" }).click();
  await expect(admin.getByText("Sent. The client gets an email with the link")).toBeVisible();
  const linkMail = await mailMatching(client.email, /Read and sign it here:/, 1);
  const link = /Read and sign it here:\n(\S+)/.exec(linkMail.text)![1]!;
  const signPath = new URL(link).pathname;

  const page = await newPage(browser, "198.51.100.253");
  await page.goto(signPath);
  await expect(page.getByRole("heading", { name: "Service agreement", level: 1 })).toBeVisible();
  await expect(page.locator("[data-contract-text]")).toContainText("What Yallapp does");
  // Not signed without the code.
  await expect(page.getByRole("button", { name: "Sign the contract" })).toHaveCount(0);
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(page.getByText(/We sent a code to n•••@academy\.test/)).toBeVisible();
  const codeMail = await mailMatching(client.email, /Your code to sign contract/, 1);
  const code = /: (\d{6})/.exec(codeMail.text)![1]!;
  await page.getByLabel("The 6-digit code").fill(code === "000000" ? "111111" : "000000");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText(/That code isn't right\. 4 tries left\./).first()).toBeVisible();
  await page.getByLabel("The 6-digit code").fill(code);
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText(/Email confirmed: n•••@academy\.test/)).toBeVisible();

  await page.getByLabel("Your full name").fill("Nour Hassan");
  await page.getByLabel("Your title (for example: Owner, Manager)").fill("Owner");
  await page.getByLabel("Your signature").fill("Nour Hassan");
  await expect(page.locator("input[name=image]")).toHaveValue(/^data:image\/png;base64,/);
  // Without "I have read and agree", nothing is signed.
  await page.getByRole("button", { name: "Sign the contract" }).click();
  await expect(page.getByText("Tick the box to agree.")).toBeVisible();
  await page.getByLabel(/I have read and agree to this contract/).check();
  await shot(page, "client-sign");
  await page.getByRole("button", { name: "Sign the contract" }).click();
  await expect(page.getByText("Signed. Thank you.")).toBeVisible();
  await shot(page, "client-signed");

  const pdf = await page.request.get(`${signPath}/pdf`);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  const signedMail = await mailMatching(client.email, /signed contract .* The signed PDF is attached/, 1);
  expect(signedMail.attachments?.[0]?.contentType).toBe("application/pdf");
  expect(Buffer.from(signedMail.attachments![0]!.base64, "base64").subarray(0, 5).toString()).toBe("%PDF-");
  const teamMail = await mailMatching(TEAM_EMAIL, /Nour Hassan, Owner .* signed contract/, 1);
  expect(teamMail.attachments?.[0]?.filename).toMatch(/^YC-[A-Z0-9]{6}-v1\.pdf$/);
  await page.context().close();

  await admin.goto(contractUrl);
  await expect(admin.getByRole("heading", { level: 1 }).locator("..").getByText("Signed", { exact: true })).toBeVisible();
  await expect(admin.locator("[data-contract-event=signed]")).toBeVisible();
  const adminPdf = await admin.request.get(await admin.getByRole("link", { name: "Download the signed PDF" }).getAttribute("href").then((h) => h!));
  expect((await adminPdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("a change is version 2, emailed at once and signed again with a drawn signature; version 1 stays", async ({ browser }) => {
  await admin.goto(contractUrl);
  const form = admin.getByRole("form", { name: "Change the contract" });
  await form.getByLabel("Price").fill("USD 1,500 a year");
  await form.getByRole("button", { name: "Save as version 2 and send it to sign" }).click();
  await expect(admin.getByText("The new version is saved and sent.")).toBeVisible();
  await expect(admin.getByText("New version waiting", { exact: true }).first()).toBeVisible();
  await admin.goto("/admin/contracts?status=not_signed");
  await expect(admin.locator("[data-contract-row]").filter({ hasText: "Nour Academy Ltd" })).toBeVisible();

  const linkMail = await mailMatching(client.email, /Read and sign it here:/, 2);
  const signPath = new URL(/Read and sign it here:\n(\S+)/.exec(linkMail.text)![1]!).pathname;
  const page = await newPage(browser, "198.51.100.254");
  await page.goto(signPath);
  await expect(page.getByText(/Version 2/).first()).toBeVisible();
  await expect(page.locator("[data-contract-text]")).toContainText("USD 1,500 a year");
  await page.getByRole("button", { name: "Email me a code" }).click();
  const codeMail = await mailMatching(client.email, /Your code to sign contract/, 2);
  await page.getByLabel("The 6-digit code").fill(/: (\d{6})/.exec(codeMail.text)![1]!);
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByLabel("Your full name").fill("Nour Hassan");
  await page.getByLabel("Your title (for example: Owner, Manager)").fill("Owner");
  await page.locator("label").filter({ has: page.getByRole("radio", { name: "Draw", exact: true }) }).click();
  const pad = page.locator("[data-signature-pad]");
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + 120);
  await page.mouse.down();
  for (const [x, y] of [[90, 60], [140, 130], [200, 70], [260, 120], [320, 80]] as const) await page.mouse.move(box.x + x, box.y + y, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator("input[name=image]")).toHaveValue(/^data:image\/png;base64,/);
  await expect(page.locator("input[name=method]")).toHaveValue("drawn");
  await page.getByLabel(/I have read and agree to this contract/).check();
  await page.getByRole("button", { name: "Sign the contract" }).click();
  await expect(page.getByText("Signed. Thank you.")).toBeVisible();
  await page.context().close();

  await admin.goto(contractUrl);
  await expect(admin.locator("[data-contract-version]")).toHaveCount(2);
  await expect(admin.getByRole("link", { name: "Download the signed PDF" })).toHaveCount(2);
});

test("the client reads and downloads their contracts in the dashboard, and can't change them", async ({ browser }) => {
  const page = await newPage(browser, "198.51.100.255");
  await signIn(page, client.email, client.password);
  await page.goto("/dashboard/contracts");
  await expect(page.getByRole("heading", { name: "Contracts", level: 1 })).toBeVisible();
  const card = page.locator("[data-dashboard-contract]");
  await expect(card).toHaveCount(1);
  await expect(card.getByText("Signed", { exact: true })).toBeVisible();
  const links = card.getByRole("link", { name: "Download the signed PDF" });
  await expect(links).toHaveCount(2);
  const pdf = await page.request.get((await links.first().getAttribute("href"))!);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.getByRole("button", { name: /Save|Edit|Change/ })).toHaveCount(0);
  await shot(page, "dashboard-contracts");
  // The PDF's QR check page: a code that matches nothing says so, with no personal details.
  await page.goto("/contracts/verify/YC-ABCDEF.1.0123456789abcdef0123");
  await expect(page.getByText("No signed contract matches this code.")).toBeVisible();
  // Another account's contract isn't there to download.
  expect((await page.request.get("/api/dashboard/contracts/00000000-0000-0000-0000-000000000000/pdf?version=1")).status()).toBe(404);
  await page.context().close();
});
