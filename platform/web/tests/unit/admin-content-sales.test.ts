import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { receiptNumber } from "@/lib/billing/receipt";
import type { CatalogOrder, CouponRedemption, PlanPayment } from "@/lib/data/types";

/** 326 Admin › Payments and Invoices in Yallapp Business. */

let team: Team;
const NOW = new Date();
const ago = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000);
beforeEach(async () => {
  team = await teamWith("owner", NOW);
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
});

async function account(name: string) {
  const { client } = await registerClient(team.store, { name, email: `${name.toLowerCase()}@clients.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const app = { ...newApp(client.id, null, NOW, "store"), appName: `${name} Store` };
  await team.store.createApp(app);
  return { client, app };
}
type Account = Awaited<ReturnType<typeof account>>;

const pay = async (to: Account, patch: Partial<PlanPayment> = {}): Promise<PlanPayment> => {
  const payment: PlanPayment = { id: randomUUID(), clientId: to.client.id, appId: to.app.id, plan: "growth", months: 12, amountCents: 2900, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: "in_1", createdAt: NOW, paidAt: NOW, paymentProvider: "stripe", ...patch };
  await team.store.createPlanPayment(payment);
  return payment;
};

const sell = (to: Account, patch: Partial<CatalogOrder> = {}) =>
  team.store.createCatalogOrder({ appId: to.app.id, tokenHash: randomUUID(), userId: null, status: "processing", lines: [], subtotalCents: 100_000, shippingCents: 0, totalCents: 100_000, currency: "EGP", customer: null, paymentId: "k1", createdAt: NOW, paidAt: NOW, updatedAt: NOW, commissionCents: 5_000, itemTransactionIds: null, payoutApprovedAt: null, paymentProvider: "iyzico", ...patch });

const ids = (list: { items: { id: string }[] }) => list.items.map((i) => i.id);
const pdf = async (kind: string, id: string, file: string) => team.call("GET", `content/${kind}/items/${encodeURIComponent(id)}/files/${file}`);

async function seeded() {
  const ada = await account("Ada");
  const noor = await account("Noor");
  const card = await pay(ada, { amountCents: 2320, shownCents: 2900, shownCurrency: "EUR", createdAt: ago(1) });
  const left = await pay(ada, { status: "pending", paidAt: null, paymentId: null, createdAt: ago(2) });
  const bank = await pay(noor, { method: "bank_transfer", bankReference: "FT-77", recordedBy: "boss@yallapp.test", currency: "EGP", amountCents: 150_000, paymentProvider: null, createdAt: ago(3) });
  const trial = await pay(noor, { trialDays: 7, amountCents: 0, createdAt: ago(4) });
  const late = await pay(noor, { undeliveredSince: ago(48), paidAt: ago(48), createdAt: ago(48) });
  const redemption: CouponRedemption = { id: randomUUID(), couponId: randomUUID(), code: "WELCOME20", clientId: ada.client.id, paymentId: card.id, plan: "growth", fullCents: 2900, discountCents: 580, currency: "USD", status: "redeemed", createdAt: NOW, redeemedAt: NOW };
  await team.store.createCouponRedemption(redemption);
  return { ada, noor, card, left, bank, trial, late };
}

describe("326 payments from the phone", () => {
  it("lists them newest first, each in full, with the receipt the client got", async () => {
    const { card, left, bank, trial, late, ada } = await seeded();
    const list = await team.list("payments");
    expect(ids(list)).toEqual([card.id, left.id, bank.id, trial.id, late.id]);
    expect(list).toMatchObject({ total: 5, can_search: false, bulk: [{ id: "delete" }], tools: [{ id: "delete-all", label: "Delete all 5 payments" }] });
    expect(list.items.map((i: { status: { label: string } }) => i.status.label)).toEqual(["Paid", "Not completed", "Paid", "Trial", "Paid, not delivered yet"]);
    const page = await team.item("payments", card.id);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["Ada", "Ada Store", "Growth · 1 year", "$23.20", "€29", "WELCOME20, $5.80 off", "Stripe", "in_1", receiptNumber(card)]));
    expect(page.sections[0].facts[0].label).toBe("Client");
    expect(page.sections[0].facts.find((f: { kind: string }) => f.kind === "file")).toMatchObject({ file: "receipt" });
    const file = await pdf("payments", card.id, "receipt");
    expect(file.file).toMatchObject({ type: "application/pdf", name: expect.stringContaining(receiptNumber(card)) });
    expect(file.file!.content.subarray(0, 4).toString()).toBe("%PDF");
    // Nothing was paid: no receipt.
    for (const p of [left, trial]) expect((await pdf("payments", p.id, "receipt")).status).toBe(404);
    expect((await team.item("payments", bank.id)).sections[0].facts.map((f: { value: string }) => f.value)).toEqual(expect.arrayContaining(["Bank transfer", "FT-77", "boss@yallapp.test"]));
    expect(ada.client.id).toBeTruthy();
  });

  it("deletes the chosen, one or all, and brings them back", async () => {
    const { card, left, bank, trial, late } = await seeded();
    const some = await team.act("payments", "delete", { items: [card.id, left.id] });
    expect(some.body.message).toBe("2 payments deleted, and their invoices. The apps keep their plans.");
    expect(ids(await team.list("payments"))).toEqual([bank.id, trial.id, late.id]);
    const gone = await team.list("payments", { "pick.show": "deleted" });
    expect(ids(gone)).toEqual([card.id, left.id]);
    expect(gone).toMatchObject({ bulk: [{ id: "restore" }], tools: [{ id: "restore-all" }], picks: [{ name: "show", value: "deleted" }] });
    const page = await team.item("payments", card.id);
    expect(textsOf(page.sections).join(" ")).toContain("boss@yallapp.test");
    expect((await team.act("payments", "restore", { id: card.id })).body.message).toBe("1 payment is back, and its invoice.");
    expect((await team.act("payments", "delete", { id: bank.id })).body.item.actions.map((a: { id: string }) => a.id)).toEqual(["restore"]);
    expect((await team.act("payments", "restore-all", { picks: { show: "deleted" } })).body.message).toBe("2 payments are back, and their invoices.");
    expect((await team.act("payments", "delete-all")).body.message).toMatch(/^5 payments deleted/);
    expect((await team.list("payments")).items).toEqual([]);
    // Chosen, and deleted meanwhile by someone else.
    expect(await team.act("payments", "delete", { items: [card.id] })).toMatchObject({ status: 409, body: { message: expect.stringContaining("Nothing changed") } });
  });

  it("says one was given by hand", async () => {
    const { late } = await seeded();
    const page = await team.item("payments", late.id);
    expect(page.sections[0]).toMatchObject({ tone: "bad", text: expect.stringContaining("Tried again on its own") });
    const given = await team.act("payments", "given", { id: late.id });
    expect(given.body).toMatchObject({ message: "Marked as given by hand: it isn't given on its own any more.", item: { status: { label: "Paid" } } });
    expect((await team.store.listPlanPayments({ id: late.id, limit: 1 }))[0]!.undeliveredSince ?? null).toBeNull();
  });

  it("shows shops' sales, releases a payout and deletes them", async () => {
    const shop = await account("Shop");
    const order = await sell(shop, { paymentProvider: "kashier" });
    const second = await sell(shop, { paidAt: ago(5) });
    const id = `${shop.app.id}:${order.id}`;
    expect((await team.list("payments")).head[0].facts[0]).toMatchObject({ value: "2", to: { collection: "shop-sales" } });
    const list = await team.list("shop-sales");
    expect(list.items[0]).toMatchObject({ id, title: "Shop Store", status: { label: "Payout not released" } });
    expect(textsOf((await team.item("shop-sales", id)).sections)).toEqual(expect.arrayContaining(["Kashier", "Not released"]));
    expect((await pdf("shop-sales", id, "receipt")).file!.content.subarray(0, 4).toString()).toBe("%PDF");
    // No account to ask: the team is told.
    expect(await team.act("shop-sales", "release", { id })).toMatchObject({ status: 409, body: { message: expect.stringContaining("didn't release the payout") } });

    expect((await team.act("shop-sales", "delete", { items: [id] })).body.message).toMatch(/^1 shop sale deleted/);
    expect(ids(await team.list("shop-sales", { "pick.show": "deleted" }))).toEqual([id]);
    expect((await team.act("shop-sales", "restore", { id })).body.message).toBe("1 shop sale is back.");
    expect((await team.act("shop-sales", "delete-all")).body.message).toMatch(/^2 shop sales deleted/);
    expect((await team.act("shop-sales", "restore-all", { picks: { show: "deleted" } })).body.message).toBe("2 shop sales are back.");
    expect(await team.store.countMarketplaceOrders()).toBe(2);
    expect(second.id).not.toBe(order.id);
  });
});

describe("326 invoices from the phone", () => {
  it("lists the paid ones by how they were paid, with their PDF", async () => {
    const { card, bank, late, ada } = await seeded();
    const free = await pay(ada, { amountCents: 0, paymentId: null, createdAt: ago(6) });
    const renewed = await pay(ada, { renewalOf: card.id, createdAt: ago(7) });
    const list = await team.list("invoices");
    expect(ids(list)).toEqual([card.id, bank.id, free.id, renewed.id, late.id]);
    expect(list.filters.map((f: { value: string; count: number }) => [f.value, f.count])).toEqual([["card", 3], ["bank", 1], ["coupon", 1], ["renewal", 1]]);
    expect(ids(await team.list("invoices", { filter: "bank" }))).toEqual([bank.id]);
    expect(ids(await team.list("invoices", { q: "FT-77" }))).toEqual([bank.id]);
    expect((await pdf("invoices", card.id, "invoice")).file!.content.subarray(0, 4).toString()).toBe("%PDF");
    expect(textsOf((await team.item("invoices", free.id)).sections)).toContain("The coupon covered the whole price: no card payment.");
    expect((await team.act("invoices", "delete", { items: [free.id, renewed.id] })).body.message).toBe("2 invoices deleted, and their payments. The apps keep their plans.");
    expect((await team.act("invoices", "delete", { id: late.id })).body.message).toBe("1 invoice deleted, and its payment. The app keeps its plan.");
    expect((await team.act("invoices", "delete-all")).status).toBe(200);
    // What wasn't paid stays a payment.
    expect((await team.list("payments")).total).toBe(2);
  });

  it("records a bank transfer for a client", async () => {
    const ada = await account("Ada");
    const found = await team.act("invoices", "bank", { values: { client: ada.client.id } });
    expect(found.body.shows[0]).toMatchObject({ title: "Ada", facts: [{ to: { collection: "bank-transfer", as: "single", parent: ada.client.id } }] });
    expect((await team.act("invoices", "bank", { values: { client: randomUUID() } })).body.errors.client).toBe("This client no longer exists.");

    const form = await team.form("bank-transfer", { parent: ada.client.id });
    expect(form.values).toMatchObject({ appId: ada.app.id, currency: "EGP" });
    const values = { plan: "growth", months: "12", amount: "1500", reference: "FT-1001" };
    const bad = await team.save("bank-transfer", { ...values, reference: "", amount: "" }, { single: true, parent: ada.client.id });
    expect(bad.body.errors).toMatchObject({ amount: "Enter the amount that arrived.", reference: "Enter the bank's reference for the transfer." });
    const saved = await team.save("bank-transfer", values, { single: true, parent: ada.client.id });
    expect(saved.body.message).toMatch(/^Invoice YA-[0-9A-F]{8} recorded: .*1,500.* It's on Growth until .* The client got the invoice by email\.$/);
    const [payment] = await team.store.listPlanPayments({ clientId: ada.client.id, limit: 5 });
    expect(payment).toMatchObject({ method: "bank_transfer", bankReference: "FT-1001", amountCents: 150_000, months: 12, recordedBy: "boss@yallapp.test" });
    expect((await team.store.getLicenseForApp(ada.client.id, ada.app.id))?.plan).toBe("growth");
  });
});

describe("326 payments and invoices for every role and language", () => {
  it("are read by every role and changed by who may", async () => {
    team = await teamWith("viewer", NOW);
    const { card } = await seeded();
    const list = await team.list("payments");
    expect(list.bulk).toBeUndefined();
    expect(list.tools).toBeUndefined();
    expect((await team.item("payments", card.id)).actions).toEqual([]);
    expect((await team.act("payments", "delete", { items: [card.id] })).status).toBe(403);
    expect((await team.list("invoices")).head).toHaveLength(1);
    expect((await pdf("invoices", card.id, "invoice")).status).toBe(200);
  });

  it("open in three languages", async () => {
    const { ada, late } = await seeded();
    await sell(ada);
    await walk(team, ["payments", "shop-sales", "invoices"], { names: ["IBAN"] });
    team.speak("ar");
    expect((await team.item("payments", late.id)).sections[0].text).toMatch(/[\u0600-\u06ff]/);
    const form = await team.form("bank-transfer", { parent: ada.client.id });
    for (const f of form.fields) expect(f.label).toMatch(/[\u0600-\u06ff]/);
    const saved = await team.save("bank-transfer", { amount: "1500", reference: "FT-2002", plan: "growth", months: "0" }, { single: true, parent: ada.client.id });
    expect(saved.body.message).toContain("مدى الحياة");
  });
});
