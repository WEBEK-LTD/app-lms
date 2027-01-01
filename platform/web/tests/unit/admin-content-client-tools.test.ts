import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import type { AccountDeletionRequest, App, AppDeletion, Client, PlanPayment } from "@/lib/data/types";

/** 326 Admin › Calls, Crashes, Account deletion and Deleted apps in Yallapp Business. */

let team: Team;
let now: Date;
let client: Client;
let app: App;
const inDays = (n: number) => new Date(now.getTime() + n * 86_400_000);
const ids = (x: { actions: { id: string }[] }) => x.actions.map((a) => a.id);

async function seed(role: Parameters<typeof teamWith>[0] = "owner") {
  team = await teamWith(role, now);
  client = (await registerClient(team.store, { name: "Ada Bakes", email: "ada@bakes.test", whatsapp: "+905446731942", siteUrl: "", password: null }, now)).client;
  app = { ...newApp(client.id, null, now, "store"), appName: "Ada Shop" };
  await team.store.createApp(app);
}
const call = async () =>
  (await team.store.createAccountManagerCall({ clientId: client.id, managerId: team.user.id, requestedBy: null, requesterName: "Ada", date: inDays(3).toISOString().slice(0, 10), time: "11:00", note: "About the plan", status: "requested", createdAt: now, updatedAt: now }))!;
async function crash() {
  await team.store.recordCrashReports(app.id, [{ fingerprint: "f1", title: "Null check failed", stack: "#0 main", library: "widgets", screen: "Cart", fatal: true, platform: "ios", version: "1.2.0", os: "iOS 19", at: now }], { day: now.toISOString().slice(0, 10), sessions: 1, crashed: 1 });
  return (await team.store.listCrashIssues({ limit: 1 }))[0]!;
}
async function deletion(over: Partial<AccountDeletionRequest> = {}) {
  const request: AccountDeletionRequest = { id: randomUUID(), clientId: client.id, userId: client.userId, email: "ada@bakes.test", name: "Ada Bakes", lang: "en", reason: "Closing the shop", status: "pending", requestedAt: inDays(-2), closedAt: null, closedBy: null, teamNote: null, ...over };
  await team.store.createAccountDeletionRequest(request);
  return request;
}
async function deletedApp() {
  const d: AppDeletion = { id: randomUUID(), appId: app.id, clientId: client.id, appName: "Ada Shop", reason: "owner", deletedBy: "ada@bakes.test", deletedAt: now, purgeAfter: inDays(7), status: "waiting", closedAt: null, closedBy: null, pendingBuilds: [] };
  expect(await team.store.softDeleteApp(d)).toBe(true);
  return d;
}

beforeEach(async () => {
  now = new Date();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
  await seed();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("326 the clients' tools from the phone", () => {
  it("answers the calls clients asked for", async () => {
    const asked = await call();
    expect((await team.menu()).items.find((i) => i.id === "calls")).toMatchObject({ count: 1 });
    expect((await team.list("calls")).items[0]).toMatchObject({ waiting: true, status: { label: "Asked for", tone: "warn" } });
    // The client's own page has the same call.
    expect((await team.list("client-calls", { parent: client.id })).items[0].to).toMatchObject({ collection: "calls", item: String(asked.id) });
    const at = { id: String(asked.id) };
    expect(ids((await team.act("calls", "confirm", at)).body.item)).toEqual(["move", "cancel"]);
    expect(await team.act("calls", "move", { ...at, values: { date: "", time: "" } })).toMatchObject({ status: 409, body: { message: expect.stringContaining("Enter the new day and time") } });
    await team.act("calls", "move", { ...at, values: { date: inDays(5).toISOString().slice(0, 10), time: "14:30" } });
    expect(await team.store.getAccountManagerCall(asked.id)).toMatchObject({ status: "moved", time: "14:30" });
    expect((await team.act("calls", "cancel", at)).body).toMatchObject({ message: "Call saved.", item: { status: { label: "Cancelled" } } });
    expect((await team.list("calls")).items).toEqual([]);
  });

  it("marks a crash resolved and opens it again", async () => {
    const issue = await crash();
    const list = await team.list("crashes", { filter: "open", "pick.app": app.id });
    expect(list.items[0]).toMatchObject({ title: "Null check failed", status: { label: "Stopped the app" } });
    expect(textsOf((await team.item("crashes", issue.id)).sections)).toEqual(expect.arrayContaining(["#0 main", "1.2.0", "Ada Shop"]));
    expect(ids((await team.act("crashes", "resolve", { id: issue.id })).body.item)).toEqual(["reopen"]);
    expect((await team.store.getCrashIssue(issue.id))!.status).toBe("resolved");
    await team.act("crashes", "reopen", { id: issue.id });
    expect((await team.store.getCrashIssue(issue.id))!.status).toBe("open");
  });

  it("carries out a request to delete an account, keeping its bills, or cancels it", async () => {
    const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: app.id, plan: "growth", months: 12, amountCents: 12_000, currency: "USD", status: "paid", tokenHash: "t", paymentId: "p", createdAt: now, paidAt: now };
    await team.store.createPlanPayment(payment);
    const first = await deletion();
    expect((await team.list("account-deletion")).items[0]).toMatchObject({ title: "Ada Bakes", waiting: true, status: { label: "Open" } });
    expect(textsOf((await team.item("account-deletion", first.id)).sections)).toEqual(expect.arrayContaining(["Closing the shop", "1 paid (kept for billing)", client.id]));
    expect((await team.act("account-deletion", "cancel", { id: first.id, values: { note: "Changed their mind" } })).body.message).toBe("The request was cancelled.");
    expect(await team.store.getAccountDeletionRequest(first.id)).toMatchObject({ status: "cancelled", teamNote: "Changed their mind" });

    const second = await deletion();
    expect((await team.act("account-deletion", "delete", { id: second.id, values: {} })).body.errors.confirm).toBe("Tick this to delete the account now.");
    const gone = await team.act("account-deletion", "delete", { id: second.id, values: { confirm: true } });
    expect(gone.body.message).toBe("The account was deleted, its billing records kept, and the person who asked was emailed.");
    expect(await team.store.getClientById(client.id)).toBeNull();
    expect(gone.body.item.children).toEqual([expect.objectContaining({ collection: "kept-payments", count: 1 })]);
    const kept = (await team.list("kept-payments", { parent: second.id })).items[0];
    expect(kept).toMatchObject({ id: payment.id, title: "$120" });
    const file = await team.call("GET", `content/kept-payments/items/${payment.id}/files/receipt`, { query: { parent: second.id } });
    expect(file.file).toMatchObject({ type: "application/pdf" });
    await walk(team, ["account-deletion", "kept-payments"], { parent: { "kept-payments": second.id }, names: [/^Yallapp/] });
  });

  it("restores an app its owner deleted, or deletes it for good", async () => {
    const d = await deletedApp();
    expect((await team.list("deleted-apps")).items[0]).toMatchObject({ title: "Ada Shop", waiting: true });
    expect((await team.act("deleted-apps", "restore", { id: d.id })).body.message).toContain("The app is back, as it was");
    expect(await team.store.getAppById(app.id)).not.toBeNull();
    const again = await deletedApp();
    expect(await team.act("deleted-apps", "purge", { id: again.id, values: {} })).toMatchObject({ status: 409, body: { message: "Tick the box to confirm, then press Delete now." } });
    expect((await team.act("deleted-apps", "purge", { id: again.id, values: { confirm: true } })).body.message).toContain("The app was deleted for good");
    expect((await team.store.getAppDeletion(again.id))!.status).toBe("purged");
  });

  it("is read by every role and changed by who may", async () => {
    await seed("support");
    const request = await deletion();
    const issue = await crash();
    expect(ids(await team.item("account-deletion", request.id))).toEqual([]);
    expect((await team.act("account-deletion", "cancel", { id: request.id })).status).toBe(403);
    expect(ids(await team.item("crashes", issue.id))).toEqual(["resolve"]);
    await seed("viewer");
    const asked = await call();
    expect(ids(await team.item("calls", String(asked.id)))).toEqual([]);
  });

  it("opens in three languages", async () => {
    await call();
    await crash();
    await deletion();
    const other = { ...newApp(client.id, null, now, "store"), appName: "Ada Two" };
    await team.store.createApp(other);
    app = other;
    await deletedApp();
    await walk(team, ["calls", "crashes", "account-deletion", "deleted-apps"], { names: [/^Ada /] });
  });
});
