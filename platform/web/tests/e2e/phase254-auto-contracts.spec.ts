import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";

/**
 * Roadmap 254: automatic contracts for subscribers. A client pays a plan
 * (a bank transfer the team records in Admin › Invoices): the contract is
 * made from the account's services and emailed at once, with no admin
 * action; the client signs it. The client upgrades (another payment): a
 * new version with the new plan is emailed and signed again, version 1
 * staying signed. The team sees it as automatic, and its manual form only
 * adds a note for a subscriber. 317.13 A plan the team gives by hand gets a
 * contract too, unless the account needs none. With CONTRACT_SHOTS_DIR set, the pages are
 * kept as JPEGs.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const SHOTS = process.env.CONTRACT_SHOTS_DIR;
const client = { name: "Salma Academy", email: `salma-auto-${suffix}@academy.test`, password: "salma-auto-password-1" };
let admin: Page;

interface SentMail {
  to: string;
  subject: string;
  text: string;
  sentAt: string;
}

async function mailsTo(email: string): Promise<SentMail[]> {
  const dir = path.resolve(E2E.mailDir);
  const files = await readdir(dir).catch(() => [] as string[]);
  const mails = await Promise.all(files.map(async (f) => JSON.parse(await readFile(path.join(dir, f), "utf8")) as SentMail));
  return mails.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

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

/** The team records a bank transfer that pays the client's plan (Admin › Invoices). */
async function payByTransfer(plan: string, amount: string, reference: string) {
  await admin.goto("/admin/invoices");
  const bank = admin.getByRole("region", { name: "New invoice for a bank transfer" });
  await bank.getByLabel("Client's email").fill(client.email);
  await bank.getByRole("button", { name: "Find the client" }).click();
  await expect(bank.getByRole("link", { name: client.name })).toBeVisible();
  await bank.getByLabel("Plan").selectOption(plan);
  await bank.getByLabel("Pays for").selectOption("12");
  await bank.getByLabel("Amount that arrived").fill(amount);
  await bank.getByLabel("Currency").selectOption("EGP");
  await bank.getByLabel("Bank reference").fill(reference);
  await bank.getByRole("button", { name: "Record the transfer and send the invoice" }).click();
  await expect(admin).toHaveURL(/\/admin\/invoices\?recorded=/);
}

/** The client signs the version a link is for: the email code, name and title, a typed signature. */
async function sign(browser: Browser, signPath: string, ip: string, codes: number) {
  const page = await newPage(browser, ip);
  await page.goto(signPath);
  await page.getByRole("button", { name: "Email me a code" }).click();
  const codeMail = await mailMatching(client.email, /Your code to sign contract/, codes);
  await page.getByLabel("The 6-digit code").fill(/: (\d{6})/.exec(codeMail.text)![1]!);
  await page.getByRole("button", { name: "Confirm" }).click();
  await page.getByLabel("Your full name").fill("Salma Nabil");
  await page.getByLabel("Your title (for example: Owner, Manager)").fill("Owner");
  await page.getByLabel("Your signature").fill("Salma Nabil");
  await expect(page.locator("input[name=image]")).toHaveValue(/^data:image\/png;base64,/);
  await page.getByLabel(/I have read and agree to this contract/).check();
  await page.getByRole("button", { name: "Sign the contract" }).click();
  await expect(page.getByText("Signed. Thank you.")).toBeVisible();
  await page.context().close();
}

test.beforeAll(async ({ browser }) => {
  admin = await newPage(browser, "203.0.113.254");
  admin.on("dialog", (dialog) => void dialog.accept());
  await signIn(admin, E2E.contractsAutoAdminEmail, E2E.adminPassword);
});

test.afterAll(async () => {
  await admin.context().close();
});

test("a client pays a plan: the contract is made from its services and emailed, with no admin action", async ({ browser }) => {
  const page = await newPage(browser, "198.51.100.241");
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(client.name);
  await page.getByLabel("Email").fill(client.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 2540");
  await page.getByLabel("Password", { exact: true }).fill(client.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.context().close();

  // Yallapp's details (the contract isn't sent without them).
  await admin.goto("/admin/contracts");
  const party = admin.getByRole("form", { name: "Yallapp's contract details" });
  await party.getByLabel("Legal name").fill("Yallapp Test Company");
  await party.getByLabel("Registration (trade register, tax number)").fill("Test register 000000");
  await party.getByRole("button", { name: "Save Yallapp's details" }).click();
  await expect(admin.getByText("Saved. New contracts and new versions use these details")).toBeVisible();
  // No contract yet: none is made before a payment.
  expect((await mailsTo(client.email)).filter((m) => /Read and sign it here:/.test(m.text))).toHaveLength(0);

  await payByTransfer("growth", "1500", `AUTO-${suffix}-1`);
  const link = await mailMatching(client.email, /Read and sign it here:/, 1);
  const signPath = new URL(/Read and sign it here:\n(\S+)/.exec(link.text)![1]!).pathname;

  const view = await newPage(browser, "198.51.100.242");
  await view.goto(signPath);
  const words = view.locator("[data-contract-text]");
  await expect(words).toContainText("Service: Yallapp subscription");
  await expect(words).toContainText("The account's first app: the Growth plan");
  await expect(words).toContainText(/The account's first app includes: Android app, .*Push notifications/);
  await expect(words).toContainText(/Price: The account's first app: (EGP|E£)\s?1,500(\.00)? for 12 months/);
  await expect(words).toContainText("Period: The account's first app: 12 months, until");
  await shot(view, "auto-contract");
  await view.context().close();
  await sign(browser, signPath, "198.51.100.243", 1);

  await admin.goto("/admin/contracts");
  const row = admin.locator("[data-contract-row]").filter({ hasText: client.name });
  await expect(row).toContainText("automatic");
  await expect(row).toContainText("Signed");
});

test("the client upgrades: a new version with the new plan is emailed and signed again; version 1 stays", async ({ browser }) => {
  await payByTransfer("pro", "3000", `AUTO-${suffix}-2`);
  const link = await mailMatching(client.email, /Read and sign it here:/, 2);
  expect(link.text).toContain("version 2");
  const signPath = new URL(/Read and sign it here:\n(\S+)/.exec(link.text)![1]!).pathname;
  const view = await newPage(browser, "198.51.100.244");
  await view.goto(signPath);
  await expect(view.locator("[data-contract-text]")).toContainText("The account's first app: the Pro plan");
  await view.context().close();
  await sign(browser, signPath, "198.51.100.245", 2);

  await admin.goto("/admin/contracts");
  await admin.locator("[data-contract-row]").filter({ hasText: client.name }).getByRole("link").click();
  await expect(admin.getByRole("heading", { name: "Automatic contract" })).toBeVisible();
  await expect(admin.locator("[data-contract-version]")).toHaveCount(2);
  await expect(admin.getByRole("link", { name: "Download the signed PDF" })).toHaveCount(2);
  // The services aren't picked by hand: no change form, only the note.
  await expect(admin.getByRole("form", { name: "Change the contract" })).toHaveCount(0);
  await shot(admin, "auto-admin");
});

test("for a subscriber, the team's new contract only adds a note, in a new version", async () => {
  await admin.goto("/admin/contracts/new");
  const form = admin.getByRole("form", { name: "New contract" });
  await form.getByLabel("Client", { exact: true }).fill(client.email);
  await form.getByRole("list", { name: "Clients" }).getByRole("button", { name: client.email }).click();
  // Nothing to fill: theirs is made from their services.
  await expect(form.getByLabel("Client company")).toHaveCount(0);
  await form.getByLabel("Note on their contract (optional)").fill("Includes an onboarding call");
  await form.getByRole("button", { name: "Send their contract" }).click();
  await expect(admin.getByText("This account has a subscription: its automatic contract")).toBeVisible();
  await expect(admin.locator("[data-contract-version]")).toHaveCount(3);
  await expect(admin.locator("[data-contract-text]")).toContainText("Note: Includes an onboarding call");
  await mailMatching(client.email, /Read and sign it here:/, 3);
});

/** A new account, and the team giving it a plan by hand on its row in Admin › Clients. */
async function givenByHand(browser: Browser, who: { name: string; email: string }, ip: string, contract: boolean) {
  const page = await newPage(browser, ip);
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(who.name);
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("WhatsApp number").fill("+90 544 000 2541");
  await page.getByLabel("Password", { exact: true }).fill(client.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.context().close();
  await admin.goto(`/admin/clients?q=${encodeURIComponent(who.email)}`);
  await admin.getByRole("link", { name: `Activate ${who.name}` }).click();
  const panel = admin.getByRole("complementary");
  await panel.getByLabel("Payment note").fill(contract ? "Paid in cash" : "Test account");
  const tick = panel.getByLabel("Send them the contract to sign");
  await expect(tick).toBeChecked();
  if (!contract) await tick.uncheck();
  await panel.getByRole("button", { name: "Activate & send license" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Activated" })).toBeVisible();
}

test("317.13 a plan given by hand gets its contract too; a test account gets none until the team says so", async ({ browser }) => {
  const cash = { name: "Cash Bakery", email: `cash-${suffix}@bakery.test` };
  const trial = { name: "Review Account", email: `review-${suffix}@test.test` };
  await givenByHand(browser, cash, "198.51.100.246", true);
  const link = await mailMatching(cash.email, /Read and sign it here:/, 1);
  const view = await newPage(browser, "198.51.100.247");
  await view.goto(new URL(/Read and sign it here:\n(\S+)/.exec(link.text)![1]!).pathname);
  await expect(view.locator("[data-contract-text]")).toContainText("Price: The account's first app: as agreed with Yallapp and paid to it directly");
  await expect(view.locator("[data-contract-text]")).toContainText(/Period: The account's first app: until \d{4}-\d{2}-\d{2}/);
  await view.context().close();

  await givenByHand(browser, trial, "198.51.100.248", false);
  await admin.goto("/admin/contracts");
  const waiting = admin.getByRole("list", { name: "Subscribers who will get theirs" });
  const row = admin.locator("[data-contract-waiting]").filter({ hasText: trial.email });
  await expect(admin.getByRole("heading", { name: /^Subscribers who will get theirs/ })).toBeVisible();
  await expect(waiting.filter({ hasText: trial.email })).toHaveCount(0);
  await expect(waiting.filter({ hasText: cash.email })).toHaveCount(0);
  await admin.getByText(/^Not needed \(\d+\)$/).click();
  await expect(row).toContainText("Test account");
  await row.getByRole("button", { name: `${trial.name}: they need one` }).click();
  await expect(admin.getByText("Done: this account gets its contract by itself, like everyone.")).toBeVisible();
  await expect(waiting.filter({ hasText: trial.email })).toHaveCount(1);
  await row.getByRole("button", { name: `${trial.name}: not needed` }).click();
  await expect(admin.getByText("Done: no contract goes to this account")).toBeVisible();
  await expect(waiting.filter({ hasText: trial.email })).toHaveCount(0);
  expect((await mailsTo(trial.email)).filter((m) => /Read and sign it here:/.test(m.text))).toHaveLength(0);
});
