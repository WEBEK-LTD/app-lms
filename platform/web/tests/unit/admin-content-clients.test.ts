import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sent = vi.hoisted(() => ({ code: "" }));
vi.mock("@/lib/apps/move-notify", () => ({ sendMoveApproval: async (_store: unknown, input: { code: string }) => ((sent.code = input.code), true), sendMoveDone: async () => undefined }));

import { newAppAddon } from "@/lib/addons/payment";
import type { AddonDef } from "@/lib/addons/types";
import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { encryptionKey } from "@/lib/env";
import type { App, Build, Client, License, PlanPayment, YallappSubscription } from "@/lib/data/types";
import { fakeStripeBilling, saveAccounts } from "./phase291-fakes";

/** 326 Admin › Clients in Yallapp Business: the list, a client, their apps, and moving and copying them. */

let team: Team;
let now: Date;
let client: Client;
let app: App;
const inDays = (n: number) => new Date(now.getTime() + n * 86_400_000);

async function account(name: string, email: string): Promise<Client> {
  return (await registerClient(team.store, { name, email, whatsapp: "+905446731942", siteUrl: "https://academy.test", password: null }, now)).client;
}
async function appFor(owner: Client, name: string, more: Partial<App> = {}): Promise<App> {
  const made = { ...newApp(owner.id, null, now, "store"), appName: name, backend: "hosted" as const, ...more };
  await team.store.createApp(made);
  return made;
}
async function seed(role: Parameters<typeof teamWith>[0] = "owner") {
  team = await teamWith(role, now);
  client = await account("Ada Bakes", "ada@bakes.test");
  app = await appFor(client, "Ada Shop");
  await activateClient(team.store, { clientId: client.id, appId: app.id, plan: "growth", activeUntil: inDays(20), paymentNote: "bank transfer" }, encryptionKey(), now);
  client = (await team.store.getClientById(client.id))!;
}
const paid = async (over: Partial<PlanPayment> = {}) => {
  const payment: PlanPayment = { id: randomUUID(), clientId: client.id, appId: app.id, plan: "growth", months: 12, amountCents: 12_000, currency: "USD", status: "paid", tokenHash: randomUUID(), paymentId: randomUUID(), createdAt: now, paidAt: now, ...over };
  await team.store.createPlanPayment(payment);
  return payment;
};
const build = (status: Build["status"], over: Partial<Build> = {}) =>
  team.store.createBuild({ id: randomUUID(), clientId: client.id, appId: app.id, versionName: "1.2.0", status, stages: { queued: "done", android: "done", ios: "done" } as Build["stages"], config: {} as Build["config"], storeListing: {} as Build["storeListing"], autoPublish: false, artifacts: [{ kind: "apk", url: "https://files.example.com/builds/1/app.apk" }], message: null, logUrl: null, createdAt: now, startedAt: now, finishedAt: now, updatedAt: now, ...over });
const license = async (): Promise<License> => (await team.store.getLicenseForApp(client.id, app.id))!;
const addon: AddonDef = { id: "extra-pages", kind: "quantity", feature: null, limit: "pages", amount: 10, icon: null, en: { name: "Ten more pages", description: "" }, ar: { name: "عشر صفحات", description: "" }, tr: { name: "On sayfa", description: "" }, prices: {}, rule: {}, published: true } as unknown as AddonDef;
const actions = (x: { actions: { id: string }[]; sections: { actions?: { id: string }[] }[] }) => [...x.actions, ...x.sections.flatMap((s) => s.actions ?? [])].map((a) => a.id);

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

describe("326 the clients from the phone", () => {
  it("lists them by what to do next, with the business's numbers, its filters and its search", async () => {
    await account("Zed New", "zed@new.test");
    await paid();
    const page = await team.list("clients");
    expect(page.items.map((i: { title: string; status: { label: string } }) => [i.title, i.status.label])).toEqual([["Zed New", "Waiting to activate"], ["Ada Bakes", "Renew soon"]]);
    expect(page.items[1].meta).toEqual(["Growth", "20 days left", "1 app", "Hasn't signed in yet"]);
    expect(page.filters.map((f: { label: string }) => f.label).slice(0, 3)).toEqual(["Pending activation (1)", "Active (1)", "Expired (0)"]);
    expect(textsOf(page.head)).toEqual(expect.arrayContaining(["$120", "Revenue, last 12 months", "$120 last paid, due within 30 days"]));
    expect(page.head.find((s: { chart?: unknown }) => s.chart).chart.series[0].values.at(-1)).toBe(120);

    expect((await team.list("clients", { filter: "pending" })).items).toHaveLength(1);
    expect((await team.list("clients", { "pick.plan": "growth" })).items.map((i: { title: string }) => i.title)).toEqual(["Ada Bakes"]);
    expect((await team.list("clients", { q: "ada shop" })).items[0].meta).toContain("App: Ada Shop");
    const key = (await license()).keyLast4;
    expect((await team.list("clients", { q: key, "pick.in": "key" })).items).toHaveLength(1);
    expect((await team.list("clients", { q: key, "pick.in": "name" })).items).toHaveLength(0);
  });

  it("adds one and edits their details, each mistake beside its field", async () => {
    team.speak("ar");
    const bad = await team.save("clients", { name: "x", email: "no", whatsapp: "12" });
    expect(bad.body.errors).toMatchObject({ name: "اكتب اسم العميل.", email: expect.stringContaining("صحيحًا"), whatsapp: "اكتب الرقم مع رمز الدولة، مثل +90 5XX XXX XX XX." });
    team.speak("en");
    const made = await team.save("clients", { name: "Nour Market", email: "nour@market.test", whatsapp: "+201042560010" });
    expect(made).toMatchObject({ status: 201, body: { id: expect.any(String), message: "Client added. They were emailed a link to set their password." } });
    const saved = await team.save("clients", { name: "Nour M", country: "EG", siteUrl: "market.test" }, { item: made.body.id });
    expect(saved.body.message).toBe("Details saved.");
    expect(await team.store.getClientById(made.body.id)).toMatchObject({ country: "EG", siteUrl: "https://market.test" });
    expect((await team.item("clients", made.body.id)).title).toBe("Nour M");
  });

  it("shows one client whole, and keeps the team's note, the key and the account's state", async () => {
    await paid();
    await team.store.recordAppError({ clientId: client.id, appId: app.id, source: "payment", code: "declined", message: "The card was declined" }, now);
    const page = await team.item("clients", client.id);
    expect(page.status).toEqual({ label: "Active", tone: "good" });
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["$120", "1 error in 90 days", "ada@bakes.test", expect.stringContaining("bank transfer"), "Ada Shop"]));
    expect(page.children.map((x: { collection: string }) => x.collection)).toEqual(["client-apps", "client-payments", "client-renewals", "client-addons", "client-timeline", "client-changes", "client-errors", "client-team", "client-calls"]);
    expect(page.picks).toBeUndefined();

    expect((await team.act("clients", "note", { id: client.id, values: { note: "Call after five" } })).body).toMatchObject({ message: "Note saved." });
    expect((await team.store.getClientById(client.id))!.teamNote).toBe("Call after five");

    const shown = await team.act("clients", "key", { id: client.id });
    expect(shown.body.shows[0].facts[0]).toMatchObject({ kind: "code", value: expect.stringMatching(/^YALL-/) });
    expect((await team.act("clients", "password", { id: client.id })).body.message).toBe("A password link was emailed to the client.");

    const off = await team.act("clients", "suspend", { id: client.id });
    expect(off.body).toMatchObject({ message: "Suspended. The plugin now reports the license as suspended.", item: { status: { label: "Suspended" } } });
    expect((await team.act("clients", "reinstate", { id: client.id })).body.item.status.label).toBe("Active");
  });

  it("chooses the account manager and gives and takes back Prime", async () => {
    const boss = team.user;
    expect(actions(await team.item("clients", client.id))).not.toContain("manager");
    await team.store.saveStaffProfile({ userId: boss.id, photo: null, whatsapp: null, phone: null, hours: null, accountManager: true, updatedBy: boss.email, updatedAt: now });
    expect((await team.act("clients", "manager", { id: client.id, values: { managerId: boss.id } })).body.message).toBe("Account manager saved.");
    expect((await team.store.getClientById(client.id))!.accountManagerId).toBe(boss.id);

    const past = await team.act("clients", "gift", { id: client.id, values: { appId: app.id, until: "2020-01-01" } });
    expect(past).toMatchObject({ status: 409, body: { message: "The last day can't be in the past." } });
    await team.act("clients", "gift", { id: client.id, values: { appId: app.id, until: "", note: "A friend" } });
    expect(await team.store.getPrimeGift(app.id)).toMatchObject({ note: "A friend", until: null });
    expect((await team.act("clients", "ungift", { id: client.id, values: { appId: app.id } })).body.message).toBe("Prime gift removed. The app is what its plan makes it.");
    expect(await team.store.getPrimeGift(app.id)).toBeNull();
  });

  it("activates an account before its first app, and makes an app for it", async () => {
    const fresh = await account("Early Bird", "early@bird.test");
    const form = (await team.item("clients", fresh.id)).sections.flatMap((s: { actions?: { id: string; values: Record<string, string> }[] }) => s.actions ?? []).find((a: { id: string }) => a.id === "activate");
    expect(form.values).toMatchObject({ plan: "pro", contract: "on" });
    expect((await team.act("clients", "activate", { id: fresh.id, values: { plan: "pro", activeUntil: "2020-01-01" } })).body.errors.activeUntil).toBe("Choose a date in the future.");
    const done = await team.act("clients", "activate", { id: fresh.id, values: { ...form.values, paymentNote: "cash", contract: false } });
    expect(done.body.message).toBe("Activated. The license key was emailed to the client.");
    expect(await team.store.getClientById(fresh.id)).toMatchObject({ status: "active", contractChoice: "not_needed" });

    const offer = (await team.item("clients", fresh.id)).sections.flatMap((s: { actions?: { id: string }[] }) => s.actions ?? []).find((a: { id: string }) => a.id === "new-app");
    const empty = offer.fields[0].options.findIndex((o: { label: string }) => o.label === "Empty app");
    expect((await team.act("clients", "new-app", { id: fresh.id, values: { start: String(empty), [`start.${empty}`]: "kind:store", name: "" } })).body.errors.name).toContain("name of up to");
    const made = await team.act("clients", "new-app", { id: fresh.id, values: { ...offer.values, start: String(empty), [`start.${empty}`]: "kind:store", name: "Bird Shop" } });
    expect(made.body.message).toBe("The app was created in the client's account.");
    expect((await team.store.listAppsByClient(fresh.id)).map((a) => a.appName)).toEqual(["Bird Shop"]);
  });
});

describe("326 an app of a client from the phone", () => {
  it("renews its plan, and gives it a new key, website and email", async () => {
    const before = await license();
    const until = inDays(400).toISOString().slice(0, 10);
    expect((await team.act("client-apps", "activate", { id: app.id, values: { plan: "business", activeUntil: until } })).body.message).toBe("Saved. The client was emailed the new date.");
    expect(await license()).toMatchObject({ plan: "business", keyHash: before.keyHash });
    await team.act("client-apps", "newkey", { id: app.id });
    expect((await license()).keyHash).not.toBe(before.keyHash);
    expect((await team.act("client-apps", "resend", { id: app.id })).body.message).toBe("The activation email was sent again.");
    await team.store.claimActivation({ licenseId: before.id, siteUrl: "academy.test", siteUrlRaw: "https://academy.test", pluginVersion: "2.1.0", wpVersion: "6.8", lms: "", store: "woocommerce", bookings: "", activatedAt: now, lastCheckedAt: now });
    expect(actions(await team.item("client-apps", app.id))).toContain("release");
    await team.act("client-apps", "release", { id: app.id });
    expect(await team.store.getActivation(before.id)).toBeNull();
  });

  it("changes where its content comes from and checks the connection", async () => {
    const check = await team.act("client-apps", "check", { id: app.id });
    expect(check.body.shows[0]).toMatchObject({ title: "Connection", tone: "bad", text: "The app is on the hosted API but nothing is connected yet." });
    await team.act("client-apps", "unhost", { id: app.id });
    expect((await team.store.getAppById(app.id))!.backend).toBe("wordpress");
    await team.act("client-apps", "host", { id: app.id });
    expect((await team.store.getAppById(app.id))!.backend).toBe("hosted");
    await team.store.updateApp(app.id, { backend: "setup_requested", setupRequestedAt: now, setupNote: "Please hurry" }, now);
    expect(textsOf((await team.list("clients")).head).join()).toContain("Please hurry");
    expect((await team.act("client-apps", "wordpress-ready", { id: app.id, values: { siteUrl: "nonsense" } })).body.errors.siteUrl).toContain("Enter the site's address");
    await team.act("client-apps", "wordpress-ready", { id: app.id, values: { siteUrl: "https://new.academy.test" } });
    expect(await team.store.getAppById(app.id)).toMatchObject({ backend: "wordpress", siteUrl: "https://new.academy.test" });
  });

  it("switches its modules, its storage, its reviewers' sign-in and its travel parts", async () => {
    await team.act("client-apps", "switches", { id: app.id, values: { chat: false, side_menu: true, block_looks: true, own_icons: true } });
    expect((await team.store.getAppById(app.id))!.switches).toEqual({ chat: false });

    expect(await team.act("client-apps", "add-pack", { id: app.id, values: { offer: "plus25", until: "2020-01-01" } })).toMatchObject({ status: 409, body: { message: "The storage pack wasn't changed: check the pack and the date." } });
    await team.act("client-apps", "add-pack", { id: app.id, values: { offer: "plus25", until: inDays(30).toISOString().slice(0, 10) } });
    const [pack] = await team.store.listStoragePacks(app.id);
    expect(pack).toMatchObject({ gb: 25 });
    expect((await team.act("client-apps", "remove-pack", { id: app.id, values: { packId: pack!.id } })).body.message).toBe("Storage pack removed.");

    expect(textsOf(await team.item("client-apps", app.id)).join()).toContain("The owner sets them on App sign-in.");
    await team.store.updateApp(app.id, { hostedSettings: { reviewPhone: "+905000000000", reviewCode: "123456", signInMethods: ["phone"] } as unknown as App["hostedSettings"] }, now);
    await build("ready");
    const on = await team.act("client-apps", "review", { id: app.id, values: { reviewMode: "ios" } });
    expect(on.body.message).toContain("Saved. The app shows “Sign in as reviewer”");
    expect((await team.store.getAppById(app.id))!.hostedSettings!.reviewMode).toMatchObject({ ios: { by: team.user.email } });

    const trips = await appFor(client, "Ada Trips", { appType: "travel" as App["appType"], section: "studio", connector: { kind: "travel" } as App["connector"] });
    expect((await team.act("client-apps", "travel", { id: trips.id, values: { hotels: false, flights: false } })).body.message).toContain("At least one part stays on");
    await team.act("client-apps", "travel", { id: trips.id, values: { hotels: true, flights: false, hotelSource: "dashboard", flightSource: "fixed" } });
    expect(await team.store.getTravelSettings(trips.id)).toMatchObject({ hotels: true, flights: false });
  });

  it("has its builds, people, notifications and use", async () => {
    const failed = await build("failed", { failure: { code: "icon", stage: "android", log: "no icon" } as unknown as Build["failure"] });
    expect((await team.list("client-app-builds", { parent: app.id })).items[0]).toMatchObject({ status: { label: "Didn't finish" } });
    const page = await team.item("client-app-builds", failed.id, { parent: app.id });
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining([expect.stringContaining("icon"), "no icon", "https://files.example.com/builds/1/app.apk"]));
    expect(await team.act("client-app-builds", "rerun", { id: failed.id, parent: app.id })).toMatchObject({ status: 409, body: { message: "The build can't run: the app setup isn't complete." } });

    const person = (await team.store.createHostedUser({ appId: app.id, phone: "+905321234567", name: "Sara", email: "sara@example.com", city: null, now }))!;
    expect((await team.list("client-app-users", { parent: app.id, q: "sara" })).items[0].title).toBe("Sara");
    expect((await team.act("client-app-users", "sign-out", { id: String(person.id), parent: app.id })).body.message).toBe("The app user was signed out of every device.");
    expect((await team.remove("client-app-users", String(person.id), { parent: app.id })).status).toBe(204);
    expect(await team.store.getHostedUser(app.id, person.id)).toBeNull();

    expect((await team.save("client-app-notifications", { title: "" }, { parent: app.id })).body.errors).toMatchObject({ title: "Enter a title.", body: "Enter a message." });
    const note = await team.save("client-app-notifications", { title: "Open late", body: "Until ten tonight" }, { parent: app.id });
    expect(note.body.id).toEqual(expect.any(String));
    expect((await team.list("client-app-notifications", { parent: app.id })).items[0]).toMatchObject({ title: "Open late", subtitle: "Until ten tonight" });
    expect(textsOf(await team.item("client-app-analytics", "page", { parent: app.id })).join()).toContain("No usage yet");
  });

  it("moves it to another account with the owner's code, or cancels", async () => {
    const other = await account("Omar Foods", "omar@foods.test");
    const at = { id: "page", parent: app.id };
    expect((await team.act("client-app-move", "move", { ...at, values: { toClientId: "", moveData: true } })).body.message).toContain("That account wasn't found");
    expect((await team.act("client-app-move", "move", { ...at, values: { toClientId: other.id, moveData: true, moveSubscription: true } })).body).toMatchObject({ message: "Sent. The owner got the approval code by email." });
    expect(actions(await team.item("client-app-move", "page", { parent: app.id }))).toEqual(["code", "cancel"]);
    expect((await team.act("client-app-move", "cancel", at)).body.message).toBe("The request was cancelled: the code no longer works.");

    await team.act("client-app-move", "move", { ...at, values: { toClientId: other.id, moveData: true, moveSubscription: true } });
    const wrong = await team.act("client-app-move", "code", { ...at, values: { code: sent.code === "000000" ? "111111" : "000000" } });
    expect(wrong.body.errors.code).toBe("That code isn't right. 4 tries left.");
    const done = await team.act("client-app-move", "code", { ...at, values: { code: sent.code } });
    expect(done.body.message).toContain("The app moved to the other account.");
    expect((await team.store.getAppById(app.id))!.clientId).toBe(other.id);
  });

  it("copies it, and moves only its plan to another app", async () => {
    const other = await account("Omar Foods", "omar@foods.test");
    const at = { id: "page", parent: app.id };
    expect((await team.act("client-app-copy", "copy", { ...at, values: { name: "" } })).body.errors.name).toContain("Give the copy a name");
    await team.act("client-app-copy", "copy", { ...at, values: { name: "Ada Two" } });
    await team.act("client-app-copy", "copy", { ...at, values: { name: "Omar Two", toClientId: other.id } });
    const two = (await team.store.listAppsByClient(client.id)).find((a) => a.appName === "Ada Two")!;
    expect((await team.store.listAppsByClient(other.id)).map((a) => a.appName)).toEqual(["Omar Two"]);

    // Every account's apps are found for the plan's new place.
    expect((await team.list("client-apps", { q: "omar" })).items[0]).toMatchObject({ title: "Omar Two", subtitle: expect.stringContaining("Omar Foods") });
    expect((await team.act("client-plan-move", "move", { ...at, values: { toAppId: "other", otherApp: "" } })).body.message).toContain("That app wasn't found");
    await team.act("client-plan-move", "move", { ...at, values: { toAppId: two.id } });
    expect((await team.act("client-plan-move", "code", { ...at, values: { code: sent.code } })).body.message).toContain("The plan moved.");
    expect(await license()).toBeNull();
    expect((await team.store.getLicenseForApp(client.id, two.id))!.plan).toBe("growth");
  });
});

describe("326 a client's money and people from the phone", () => {
  it("has the payments with their receipts, and what was given by hand", async () => {
    const payment = await paid();
    const stuck = await paid({ amountCents: 900, paidAt: inDays(-1), undeliveredSince: inDays(-1) });
    const page = await team.item("client-payments", payment.id, { parent: client.id });
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["Growth · 1 year", "Ada Shop", "Receipt PDF"]));
    const file = await team.call("GET", `content/client-payments/items/${payment.id}/files/receipt`, { query: { parent: client.id } });
    expect(file.file).toMatchObject({ type: "application/pdf" });
    expect((await team.item("client-payments", stuck.id, { parent: client.id })).status.label).toBe("Paid, not delivered yet");
    expect((await team.act("client-payments", "given", { id: stuck.id, parent: client.id })).body.message).toBe("Marked as given by hand.");
    expect((await team.store.listPlanPayments({ id: stuck.id, limit: 1 }))[0]!.undeliveredSince).toBeNull();
  });

  it("stops a renewal, or closes one stopped at the gateway", async () => {
    await saveAccounts(team.store);
    vi.stubGlobal("fetch", fakeStripeBilling().fetcher);
    const one: YallappSubscription = { id: randomUUID(), clientId: client.id, appId: app.id, provider: "stripe", providerRef: "sub_1", customerRef: "cus_1", firstPaymentId: randomUUID(), purpose: "plan", plan: "growth", appAddonId: null, months: 12, amountCents: 12_000, currency: "USD", status: "active", cancelAtPeriodEnd: false, currentPeriodEnd: inDays(20), failedAt: null, failedRef: null, payUrl: null, createdAt: now, updatedAt: now };
    await team.store.createYallappSubscription(one);
    expect((await team.list("client-renewals", { parent: client.id })).items[0]).toMatchObject({ title: "Growth", status: { label: "Renewing" } });
    const stopped = await team.act("client-renewals", "stop", { id: one.id, parent: client.id });
    expect([200, 409]).toContain(stopped.status);
    expect(stopped.body.message).toMatch(/sub_1/);
    const asked = { ...one, id: randomUUID(), providerRef: "sub_2", firstPaymentId: randomUUID(), stopAskedAt: now };
    await team.store.createYallappSubscription(asked);
    expect(actions(await team.item("client-renewals", asked.id, { parent: client.id }))).toEqual(["stop", "stopped"]);
    expect((await team.act("client-renewals", "stopped", { id: asked.id, parent: client.id })).body.message).toMatch(/Stripe|sub_2/);
  });

  it("gives an add-on and ends it", async () => {
    await team.store.setPlatformSetting("addons", { addons: [addon] } as never, "test", now);
    const defs = (await team.form("client-addons", { parent: client.id })).fields;
    expect(defs.length).toBeGreaterThan(0);
    await team.store.createAppAddon(newAppAddon({ client, appId: app.id, addon, billing: "12", paymentId: null, grantedBy: "boss@yallapp.test", now }));
    const [o] = (await team.list("client-addons", { parent: client.id })).items;
    expect(o).toMatchObject({ title: "Ten more pages", status: { label: "On" } });
    expect((await team.act("client-addons", "end", { id: o.id, parent: client.id })).body).toMatchObject({ message: "Add-on ended.", item: { status: { label: "Ended by the team" } } });
  });

  it("is read by every role and changed by who may", async () => {
    await seed("viewer");
    expect((await team.menu()).items.find((i) => i.id === "clients")).toMatchObject({ read_only: true, can_add: false });
    const page = await team.item("clients", client.id);
    expect(actions(page)).toEqual([]);
    expect(page.can_edit).toBe(false);
    expect(actions(await team.item("client-apps", app.id))).toEqual(["check"]);
    expect((await team.act("clients", "suspend", { id: client.id })).status).toBe(403);
    await seed("support");
    expect(actions(await team.item("clients", client.id))).toEqual(expect.arrayContaining(["password", "note", "new-app"]));
    expect(actions(await team.item("clients", client.id))).not.toContain("suspend");
    expect((await team.item("client-apps", app.id)).children.map((x: { collection: string }) => x.collection)).not.toContain("client-app-move");
  });

  it("opens in three languages", async () => {
    await paid();
    await account("Zed New", "zed@new.test");
    const made = await build("failed", { failure: { code: "icon", stage: "android", log: null } as unknown as Build["failure"] });
    await team.store.createHostedUser({ appId: app.id, phone: "+905321234567", name: "Sara", email: null, city: null, now });
    await team.save("client-app-notifications", { title: "Open late", body: "Until ten" }, { parent: app.id });
    await team.store.recordAppError({ clientId: client.id, appId: app.id, source: "payment", code: "declined", message: "Declined" }, now);
    await team.act("clients", "gift", { id: client.id, values: { appId: app.id } });
    await team.act("client-apps", "add-pack", { id: app.id, values: { offer: "plus25", until: inDays(30).toISOString().slice(0, 10) } });
    await team.store.saveTeamMember({ clientId: client.id, userId: (await account("Mo Staff", "mo@staff.test")).userId, role: "staff", areas: ["orders"], appIds: null, addedBy: "x", createdAt: now, updatedAt: now });
    const trips = await appFor(client, "Ada Trips", { appType: "travel" as App["appType"], section: "studio", connector: { kind: "travel" } as App["connector"] });
    await team.store.createYallappSubscription({ id: randomUUID(), clientId: client.id, appId: app.id, provider: "stripe", providerRef: "sub_9", customerRef: null, firstPaymentId: randomUUID(), purpose: "plan", plan: "growth", appAddonId: null, months: 1, amountCents: 900, currency: "USD", status: "active", cancelAtPeriodEnd: false, currentPeriodEnd: inDays(9), failedAt: null, failedRef: null, payUrl: null, createdAt: now, updatedAt: now });
    const names = [/^(Growth|Pro|Business|Starter|Free|Enterprise)/, /^Studio /, /^Yallapp Studio/, /^(Ada|Zed|Mo) /, /^App: /, /android|iPhone|Prime/i, /@/, /GB/, "WhatsApp", "WordPress"];
    const clientLists = ["client-payments", "client-renewals", "client-addons", "client-timeline", "client-changes", "client-errors", "client-team", "client-calls"];
    const appLists = ["client-app-builds", "client-app-users", "client-app-notifications", "client-app-analytics", "client-app-move", "client-app-copy", "client-plan-move"];
    await walk(team, ["clients", "client-apps", ...clientLists, ...appLists], {
      names,
      parent: { "client-apps": client.id, ...Object.fromEntries(clientLists.map((k) => [k, client.id])), ...Object.fromEntries(appLists.map((k) => [k, app.id])) },
      items: { clients: [client.id], "client-apps": [app.id, trips.id], "client-app-builds": [made.id], "client-timeline": ["page"], "client-app-analytics": ["page"], "client-app-move": ["page"], "client-app-copy": ["page"], "client-plan-move": ["page"], "client-calls": [] },
    });
  });
});
