import { createServer, type Server } from "node:http";
import { expect, test, type Page } from "@playwright/test";
import { E2E } from "../../playwright.config";
import { expectReceiptAttached, pdfBehind } from "./receipts";

/**
 * A new client pays their plan by card into Yallapp's iyzico account (a fake
 * iyzico here) and is activated without the team (roadmap 9.4). 52 With
 * iyzico chosen for plans (Kashier is the default), the plan's dollar price
 * is charged: iyzico takes no Egyptian pounds.
 */
test.describe.configure({ mode: "serial" });

const suffix = Date.now().toString(36);
const client = { name: "Linden School", email: `linden-${suffix}@school.test`, password: "linden-strong-password-1" };
const payments = new Map<string, { callbackUrl: string; basketId: string; price: string }>();
let server: Server;
let admin: Page;
let own: Page;

test.beforeAll(async ({ browser }) => {
  const base = `http://localhost:${E2E.iyzicoPort}`;
  server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk: Buffer) => (body += chunk.toString()));
    request.on("end", () => {
      const url = new URL(request.url ?? "/", base);
      const send = (json: unknown) => response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(json));
      if (url.pathname === "/payment/bin/check") return send({ status: "success" });
      if (url.pathname.endsWith("/checkoutform/initialize/auth/ecom")) {
        const input = JSON.parse(body) as { callbackUrl: string; basketId: string; price: string };
        const token = `plan-iyzi-${payments.size + 1}`;
        payments.set(token, input);
        return send({ status: "success", token, paymentPageUrl: `${base}/pay?token=${token}` });
      }
      if (url.pathname.endsWith("/checkoutform/auth/ecom/detail")) {
        const { token } = JSON.parse(body) as { token: string };
        const payment = payments.get(token)!;
        return send({ status: "success", paymentStatus: "SUCCESS", paymentId: "5150", paidPrice: Number(payment.price), basketId: payment.basketId });
      }
      if (url.pathname === "/pay") {
        const token = url.searchParams.get("token")!;
        response.writeHead(200, { "content-type": "text/html" }).end(
          `<!doctype html><title>iyzico</title><p>Total ${payments.get(token)!.price}</p><form method="post" action="${payments.get(token)!.callbackUrl}"><input type="hidden" name="token" value="${token}"><button>Pay with test card</button></form>`,
        );
        return;
      }
      response.writeHead(404).end();
    });
  });
  await new Promise<void>((resolve) => server.listen(E2E.iyzicoPort, resolve));

  own = await browser.newPage();
  await own.goto("/sign-up");
  await own.getByLabel("Full name").fill(client.name);
  await own.getByLabel("Email").fill(client.email);
  await own.getByLabel("WhatsApp number").fill("+90 544 000 00 21");
  await own.getByLabel("Your website (optional)").fill(`https://linden-${suffix}.school.test`);
  await own.getByLabel("Password", { exact: true }).fill(client.password);
  await own.getByRole("checkbox").check();
  await own.getByRole("button", { name: "Create account" }).click();
  await expect(own).toHaveURL(/\/start$/);
  // 121 Active from the start: the first plan is paid on the Plan page.
  await own.goto("/dashboard/license");

  admin = await browser.newPage();
  await admin.goto("/sign-in");
  await admin.getByLabel("Email").fill(E2E.settingsAdminEmail);
  await admin.getByLabel("Password", { exact: true }).fill(E2E.adminPassword);
  await admin.getByRole("button", { name: "Sign in" }).click();
  await admin.waitForURL((url) => url.pathname.startsWith("/admin"));
});

test.afterAll(async () => {
  await own.close();
  await admin.close();
  await new Promise((resolve) => server.close(resolve));
});

test("card payment shows once the team sets the account and a card price", async () => {
  // 296 Until then the plans are asked for on WhatsApp.
  await expect(own.getByRole("heading", { name: "Choose your plan" })).toBeVisible();
  await expect(own.locator('[data-plan-chooser] input[name="gateway"]')).toHaveCount(0);
  await expect(own.locator("[data-plan-chooser]").getByRole("link", { name: "Ask us on WhatsApp" }).first()).toBeVisible();

  await admin.goto("/admin/settings/payments");
  const iyzico = admin.getByRole("region", { name: "Yallapp's iyzico account" });
  await iyzico.getByLabel("API key").fill("sandbox-yallapp-api");
  await iyzico.getByLabel("Secret key").fill("sandbox-yallapp-secret");
  await iyzico.getByRole("button", { name: "Save keys" }).click();
  await expect(iyzico.getByText("iyzico account saved.")).toBeVisible();
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel("Gateway for plans").selectOption("iyzico");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText("Plans are paid through Yallapp's iyzico account.")).toBeVisible();

  await admin.goto("/admin/plans?plan=pro");
  const pro = admin.getByRole("region", { name: "Pro" });
  await pro.getByLabel("A price").check();
  await pro.getByLabel("Price in EGP").fill("4800");
  await pro.getByLabel("Price in USD").fill("96");
  await pro.getByLabel("Billed").selectOption("12");
  await pro.getByRole("button", { name: "Save plan" }).click();
  await expect(pro.getByText("Pro saved.")).toBeVisible();

  await own.reload();
  // 121 On the Plan page.
  const card = own.locator('[data-plan-chooser] [data-plan="pro"]');
  await expect(card.locator("[data-plan-price]")).toContainText("$96 / year");
  await expect(card.getByRole("button", { name: "Choose Pro" })).toBeVisible();
  // Charged in the currency shown: nothing to convert.
  await expect(own.locator("[data-charge-line]")).toHaveCount(0);
});

test("a new client pays by card and is activated", async () => {
  // iyzico's checkout needs the city and the address (296: asked for only with it), and says so where they are.
  const pay = own.locator('[data-plan-chooser] [data-plan="pro"]').getByRole("button", { name: "Choose Pro" });
  await pay.click();
  await expect(own.getByText("Enter your billing address.")).toBeVisible();
  await expect(own.getByLabel("City")).toBeFocused();
  await own.getByLabel("City").fill("Ankara");
  await own.getByLabel("Billing address").fill("Atatürk Bulvarı 10, Çankaya");
  await pay.click();
  await expect(own.getByText("Total 96.00")).toBeVisible();
  await own.getByRole("button", { name: "Pay with test card" }).click();

  await expect(own).toHaveURL(/\/dashboard\/license\?payment=paid$/);
  await expect(own.getByRole("status")).toContainText("Payment received. Your plan is active until");
  await expect(own.getByLabel("License key")).toBeVisible();
  const year = new Date().getUTCFullYear() + 1;
  await expect(own.getByRole("main")).toContainText(String(year));
  await expect(own.getByRole("heading", { name: "Change or extend your plan" })).toBeVisible();
});

test("71 the receipt downloads as a PDF and came with the activation email", async () => {
  // License › Payments, and the receipt page.
  const payments = own.getByRole("region", { name: "Payments" });
  await pdfBehind(own, "Download PDF", payments);
  await payments.getByRole("link", { name: "Receipt" }).click();
  await expect(own).toHaveURL(/\/dashboard\/license\/receipts\/[0-9a-f-]+$/);
  await pdfBehind(own, "Download PDF");
  // Another account's receipt, or one that doesn't exist, is not found; signed out, it asks to sign in.
  expect((await own.request.get(`/dashboard/license/receipts/${crypto.randomUUID()}/pdf`)).status()).toBe(404);
  const signedOut = await own.context().browser()!.newContext({ baseURL: E2E.baseURL });
  const anonymous = await signedOut.request.get(new URL(`${own.url()}/pdf`).pathname, { maxRedirects: 0 });
  expect(anonymous.status()).toBe(303);
  await signedOut.close();
  await expectReceiptAttached(client.email, /^Your Yallapp account is active$/);
});

test("the team sees the payment", async () => {
  await admin.goto("/admin/payments");
  const row = admin.getByRole("row", { name: new RegExp(client.name) });
  await expect(row).toContainText("Paid");
  await expect(row).toContainText("$96");
  await expect(row).toContainText("5150");
  // 71 The receipt the client got, as a PDF.
  await pdfBehind(admin, "Receipt PDF", row);
  await row.getByRole("link", { name: client.name }).click();
  await expect(admin.getByRole("complementary")).toContainText("Card payments");
  await expect(admin.getByRole("complementary")).toContainText("Active");
});

test("291.11 the team deletes the invoice with its payment, brings it back, then deletes them all", async () => {
  await admin.goto("/admin/invoices");
  const invoices = admin.getByRole("region", { name: "All invoices" });
  const invoice = invoices.getByRole("row", { name: new RegExp(client.name) });
  const remove = admin.getByRole("button", { name: "Delete 1", exact: true });
  await expect(remove).toHaveCount(0);
  await invoice.getByRole("checkbox").check();
  await expect(invoices.getByText("1 ticked")).toBeVisible();
  // Asked first: pressed by mistake, nothing changes.
  admin.once("dialog", (dialog) => void dialog.dismiss());
  await remove.click();
  await admin.reload();
  await expect(invoice).toHaveCount(1);
  await invoice.getByRole("checkbox").check();
  admin.once("dialog", (dialog) => void dialog.accept());
  await remove.click();
  await expect(admin).toHaveURL(/\/admin\/invoices\?deleted=1$/);
  await expect(admin.getByText("1 invoice deleted, and its payment. The app keeps its plan.")).toBeVisible();
  await expect(invoice).toHaveCount(0);

  // Gone from the client's page; the plan it paid for stays.
  await own.goto("/dashboard/license");
  await expect(own.getByRole("heading", { name: "Change or extend your plan" })).toBeVisible();
  await expect(own.getByRole("link", { name: "Download PDF" })).toHaveCount(0);

  // Payments › Deleted has it, to bring back.
  await admin.getByRole("link", { name: "See what was deleted" }).click();
  await expect(admin).toHaveURL(/\/admin\/payments\?show=deleted$/);
  const payment = admin.getByRole("region", { name: "Card payments" }).getByRole("row", { name: new RegExp(client.name) });
  await expect(payment).toContainText(E2E.settingsAdminEmail);
  await payment.getByRole("checkbox").check();
  admin.once("dialog", (dialog) => void dialog.accept());
  await admin.getByRole("button", { name: "Bring back 1", exact: true }).click();
  await expect(admin.getByText("1 payment is back, and its invoice.")).toBeVisible();
  await expect(payment).toHaveCount(0);
  await own.reload();
  await expect(own.getByRole("link", { name: "Download PDF" })).toHaveCount(1);

  // Every one at once.
  await admin.goto("/admin/payments");
  await expect(payment).toHaveCount(1);
  const ticked = admin.getByRole("button", { name: /^Delete \d+$/ });
  await admin.getByRole("checkbox", { name: "Tick every payment shown" }).check();
  await expect(ticked).toHaveCount(1);
  await admin.getByRole("button", { name: "Clear" }).click();
  await expect(ticked).toHaveCount(0);
  let asked = "";
  admin.once("dialog", (dialog) => {
    asked = dialog.message();
    void dialog.accept();
  });
  await admin.getByRole("button", { name: /^Delete (the payment|all \d+ payments)$/ }).click();
  await expect(admin.getByText(/payments? deleted, and (its invoice|their invoices)\./)).toBeVisible();
  expect(asked).toContain("you can bring them back from Deleted");
  await expect(admin.getByRole("region", { name: "Card payments" })).toContainText("No payments yet.");
  await admin.goto("/admin/invoices");
  await expect(invoices).toContainText("No invoices yet.");
  await admin.goto("/admin/audit");
  await expect(admin.getByText(/^Deleted 1 payment: YA-[0-9A-F]{8} \(\$96\)$/).first()).toBeVisible();
});

test("the team puts the settings back", async () => {
  await admin.goto("/admin/plans?plan=pro");
  await admin.getByRole("region", { name: "Pro" }).getByRole("button", { name: "Back to the default plan" }).click();
  await admin.goto("/admin/settings/payments");
  const billing = admin.getByRole("region", { name: "Yallapp's plan payments" });
  await billing.getByLabel("Gateway for plans").selectOption("kashier");
  await billing.getByRole("button", { name: "Save plan payments" }).click();
  await expect(billing.getByText(/Plans are paid through Yallapp's Kashier account\./)).toBeVisible();
  const iyzico = admin.getByRole("region", { name: "Yallapp's iyzico account" });
  await iyzico.getByRole("button", { name: "Remove keys" }).click();
  await expect(iyzico).toContainText("Now: not set.");
});
