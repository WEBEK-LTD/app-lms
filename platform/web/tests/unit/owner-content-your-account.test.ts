import { PASSWORD, world, type Phone } from "./owner-content-kit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { totpCode, totpStep } from "@/lib/auth/totp";
import { waitingSecret } from "@/lib/auth/two-step";
import { moveReviewUrl } from "@/lib/apps/move-notify";
import { newId } from "@/lib/crypto/tokens";
import type { App, PlanPayment, YallappSubscription } from "@/lib/data/types";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { ensureYallaCode, revealYallaCode } from "@/lib/yalla/codes";
import { days, KEY, NOW, paidRow } from "./helpers";
import { fakeStripeBilling, saveAccounts } from "./phase291-fakes";
import { buildOf, buttonsOf, factOf, lineOf, openAll, readyShop, saysOf, type Handed } from "./owner-content-your-kit";

vi.hoisted(() => {
  process.env.ENCRYPTION_KEY = "07".repeat(32);
  process.env.SIGNING_SECRET = "test-signing-secret-0123456789abcdef0123456789";
  process.env.APP_URL = "https://yallapp.test";
});
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false, set: () => undefined, delete: () => undefined }) }));

/** 326 The account, its plan and what goes with it in Yallapp Business, over the dashboard's own actions. */

let phone: Phone;
let hand: Handed;
const start = async (more: Partial<App> = {}) => {
  clearPlatformSettingsCache();
  ({ phone, hand } = await readyShop(more));
};
const ids = (page: unknown) => buttonsOf(page).map((b) => b.id);
/** The website's clock is the real one: what should still be open there ends well after it. */
const LATER = new Date(Date.now() + 90 * 86_400_000);
const MINE = /^(?:Read more|It ends in|Faster lessons|Leyla Kaya|leyla@|Nile|Atlas|Omar|omar@|https?:|WordPress$|Yalla |Stripe|PayPal|IBAN|\+10 pages|[A-Z0-9]{4}(?: |-)|[•*]|YLMS|YALL|USD|\$)/;

afterEach(() => vi.unstubAllGlobals());

describe("326 the person's account from the phone", () => {
  it("keeps the country and Yallapp's emails", async () => {
    await start();
    expect((await hand.onPage("account-details", "country", { country: "" })).status).toBe(400);
    expect((await hand.onPage("account-details", "country", { country: "EG" })).status).toBe(200);
    expect((await world.store.getClientById(phone.client.id))!.country).toBe("EG");
    const page = await hand.page("account-details");
    expect(saysOf(page)).toContain("Egypt");
    expect(ids(page)).toEqual(["country", "emails-off"]);
    expect((await hand.onPage("account-details", "emails-off")).status).toBe(200);
    expect(ids(await hand.page("account-details"))).toEqual(["country", "emails-on"]);
    expect((await hand.onPage("account-details", "emails-on")).status).toBe(200);
    expect(ids(await hand.page("account-details"))).toEqual(["country", "emails-off"]);
    await openAll(phone, ["account-details"], MINE);
  });

  it("turns two-step sign-in on with its codes, and off with the password", async () => {
    await start();
    const user = phone.user.id;
    const now = (ahead = 0) => totpCode(secret, totpStep(new Date()) + ahead);
    expect(ids(await hand.page("account-security"))).toEqual(["start", "everywhere"]);
    expect((await hand.onPage("account-security", "start")).status).toBe(200);
    expect((await hand.onPage("account-security", "leave")).status).toBe(200);
    await hand.onPage("account-security", "start");
    const secret = (await waitingSecret(world.store, user, KEY))!;
    const page = await hand.page("account-security");
    expect(saysOf(page).replace(/\s/g, "")).toContain(secret);
    expect(ids(page)).toEqual(["confirm", "leave", "everywhere"]);
    const picture = (await phone.call("GET", `${hand.at}/account-security/items/page/files/qr`)) as unknown as { file: { type: string; content: Buffer } };
    expect(picture.file.type).toBe("image/png");
    await openAll(phone, ["account-security"], MINE);
    expect((await hand.onPage("account-security", "confirm", { code: "12" })).body.errors.code).toBeTruthy();
    const on = await hand.onPage("account-security", "confirm", { code: now() });
    expect(on.status, JSON.stringify(on.body)).toBe(200);
    const codes = factOf({ sections: on.body.shows }, /recovery/i).value.split("\n");
    expect(codes.length).toBeGreaterThan(5);
    expect(ids(await hand.page("account-security"))).toEqual(["codes", "off", "everywhere"]);
    await openAll(phone, ["account-security"], MINE);
    // A code works once: the app's next one makes new recovery codes.
    expect((await hand.onPage("account-security", "codes", { code: codes[0] })).body.errors.code).toBeTruthy();
    const again = await hand.onPage("account-security", "codes", { code: now(1) });
    expect(again.status, JSON.stringify(again.body)).toBe(200);
    const fresh = factOf({ sections: again.body.shows }, /recovery/i).value.split("\n");
    expect(fresh).not.toContain(codes[1]);
    expect((await hand.onPage("account-security", "off", { currentPassword: "not-this-one", code: fresh[0] })).body.errors.currentPassword).toBeTruthy();
    const off = await hand.onPage("account-security", "off", { currentPassword: PASSWORD, code: fresh[1] });
    expect(off.status, JSON.stringify(off.body)).toBe(200);
    expect(ids(await hand.page("account-security"))).toEqual(["start", "everywhere"]);
  });

  it("signs out everywhere, this phone too", async () => {
    await start();
    expect((await hand.onPage("account-security", "everywhere")).status).toBe(200);
    expect((await phone.call("GET", "me")).status).toBe(401);
  });

  it("asks for the account to be deleted, and keeps it after all", async () => {
    await start();
    await openAll(phone, ["delete-account"], MINE);
    const wrong = await hand.onPage("delete-account", "ask", { confirmEmail: "someone@shop.test", password: PASSWORD, reason: "" });
    expect(wrong.status).toBe(400);
    const asked = await hand.onPage("delete-account", "ask", { confirmEmail: "leyla@shop.test", password: PASSWORD, reason: "Closing the shop" });
    expect(asked.status, JSON.stringify(asked.body)).toBe(200);
    expect(await world.store.getOpenAccountDeletionRequest(phone.client.id)).toMatchObject({ reason: "Closing the shop" });
    // Asking signs the phones out: the owner signs in again to keep the account.
    const back = await phone.call("POST", "auth/sign-in", { body: { email: "leyla@shop.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.1.0" } } });
    const token = back.body.access_token;
    expect(token).toBeTruthy();
    const at = `${hand.at}/delete-account/items/page`;
    expect(ids((await phone.call("GET", at, { token })).body)).toEqual(["cancel"]);
    const kept = await phone.call("POST", `${at}/actions/cancel`, { body: { values: {} }, token });
    expect(kept.status, JSON.stringify(kept.body)).toBe(200);
    expect(await world.store.getOpenAccountDeletionRequest(phone.client.id)).toBeNull();
  });

  it("deletes the app with its name and the password", async () => {
    await start();
    await openAll(phone, ["delete-app"], MINE);
    const wrong = await hand.onPage("delete-app", "delete", { name: "Other", password: PASSWORD });
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors.name).toBeTruthy();
    const gone = await hand.onPage("delete-app", "delete", { name: "Atlas Shop", password: PASSWORD });
    expect(gone.status, JSON.stringify(gone.body)).toBe(200);
    expect((await world.store.listAppsByClient(phone.client.id)).map((a) => a.id)).not.toContain(phone.app.id);
  });

  it("shows a move of the app, approves it with the email's link only, and declines one", async () => {
    await start();
    const { client: other } = await registerClient(world.store, { name: "Omar Nabil", email: "omar@nile.test", whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);
    const ask = async () => {
      const id = newId();
      const made = await world.store.createAppMoveRequest({
        id, kind: "app", appId: phone.app.id, fromClientId: phone.client.id, toClientId: other.id, toAppId: null, moveData: true, moveSubscription: true, codeHash: "x", attempts: 0, status: "waiting",
        requestedBy: newId(), requestedByEmail: "team@yallapp.test", requestedByName: "Nile Team", createdAt: new Date(), expiresAt: LATER, closedAt: null, closedBy: null, resultAppId: null, note: null,
      });
      expect(made).toBe(true);
      return id;
    };
    const first = await ask();
    expect((await hand.list("app-moves")).items).toMatchObject([{ id: first }]);
    const page = (await hand.item("app-moves", first)).body;
    expect(ids(page)).toEqual(["approve", "decline"]);
    expect(saysOf(page)).toContain("omar@nile.test");
    await openAll(phone, ["app-moves"], MINE);
    expect((await hand.press("app-moves", "approve", { item: first, values: { link: `https://yallapp.test/dashboard/app-moves/${first}?expires=1&sig=x` } })).status).toBe(409);
    expect((await world.store.getAppById(phone.app.id))!.clientId).toBe(phone.client.id);
    expect((await hand.press("app-moves", "decline", { item: first })).status).toBe(200);
    expect(await world.store.getAppMoveRequest(first)).toMatchObject({ status: "declined" });
    expect(ids((await hand.item("app-moves", first)).body)).toEqual([]);

    const second = await ask();
    // The link of another move opens nothing.
    expect((await hand.press("app-moves", "approve", { item: second, values: { link: moveReviewUrl(first) } })).status).toBe(409);
    const moved = await hand.press("app-moves", "approve", { item: second, values: { link: moveReviewUrl(second) } });
    expect(moved.status, JSON.stringify(moved.body)).toBe(200);
    expect((await world.store.listAppsByClient(other.id)).map((a) => a.appName)).toEqual(["Atlas Shop"]);
  });

  it("reads Yallapp's updates, and closes its notices and banners", async () => {
    await start();
    const store = world.store;
    const notice = await store.createOwnerNotice({ clientId: phone.client.id, appId: phone.app.id, kind: "plan_ends_7", dedupeKey: "n1", title: "Your plan ends soon", body: "It ends in 7 days.", linkUrl: "/dashboard/license", linkLabel: "See your plan", tone: "warn", createdAt: new Date(), emailedAt: null, dismissedAt: null, resolvedAt: null });
    const id = newId();
    await store.createAnnouncement({ id, title: "New fonts", body: "## Fonts\n**Twelve** [new ones](https://example.com/fonts)", audience: { kind: "all" }, severity: "info", kind: "update", showAsBanner: true, titleAr: "خطوط جديدة", bodyAr: "اثنا عشر خطًا", titleTr: null, bodyTr: null, linkUrl: "https://example.com/fonts", linkLabel: "Read more", startsAt: NOW, endsAt: null, emailedAt: null, emailedCount: 0, createdAt: NOW, updatedAt: NOW, createdBy: "team@yallapp.test" });
    const list = await hand.list("your-updates");
    expect(list.items.map((i: { id: string }) => i.id)).toEqual(expect.arrayContaining([`notice.${notice!.id}`, `announcement.${id}`]));
    const page = (await hand.item("your-updates", `announcement.${id}`)).body;
    expect(saysOf(page)).toContain("Twelve new ones (https://example.com/fonts)");
    expect(ids(page)).toEqual(["read", "close-banner"]);
    expect(lineOf((await hand.item("your-updates", `notice.${notice!.id}`)).body, "See your plan").to).toMatchObject({ collection: "your-plan" });
    await openAll(phone, ["your-updates"], MINE);
    expect((await hand.press("your-updates", "read", { item: `announcement.${id}` })).status).toBe(200);
    expect((await hand.press("your-updates", "close-banner", { item: `announcement.${id}` })).status).toBe(200);
    expect(await store.listDismissedAnnouncementIds(phone.client.id)).toEqual([id]);
    expect((await hand.press("your-updates", "close-notice", { item: `notice.${notice!.id}` })).status).toBe(200);
    expect(await store.listOwnerNotices({ clientId: phone.client.id, open: true, limit: 10 })).toEqual([]);
    expect((await hand.press("your-updates", "read-all")).status).toBe(200);
    expect(buttonsOf(await hand.list("your-updates"))).toEqual([]);
  });
});

describe("326 the plan from the phone", () => {
  const subscription = (over: Partial<YallappSubscription> = {}): YallappSubscription => ({
    id: newId(), clientId: phone.client.id, appId: phone.app.id, provider: "stripe", providerRef: "sub_1", customerRef: "cus_1", firstPaymentId: newId(), purpose: "plan", plan: "pro", appAddonId: null, months: 1, amountCents: 4000, currency: "USD",
    status: "active", cancelAtPeriodEnd: false, currentPeriodEnd: LATER, failedAt: null, failedRef: null, payUrl: null, stopAskedAt: null, sandbox: true, createdAt: NOW, updatedAt: NOW, ...over,
  });

  it("shows what the app has and uses, with nothing to buy", async () => {
    await start();
    const page = await hand.page("your-plan");
    expect(page.status.tone).toBe("good");
    expect(saysOf(page)).toContain("0 B of 100 GB");
    await openAll(phone, ["your-plan", "your-invoices"], MINE);
    expect(JSON.stringify(page)).not.toMatch(/upgrade|pricing|checkout|per month/i);
  });

  it("stops the renewal and brings it back, at the gateway too", async () => {
    await start();
    await saveAccounts(world.store);
    clearPlatformSettingsCache();
    const stripe = fakeStripeBilling();
    stripe.state.subscription.current_period_end = Math.floor(LATER.getTime() / 1000);
    vi.stubGlobal("fetch", stripe.fetcher);
    const row = subscription();
    await world.store.createYallappSubscription(row);
    expect(ids(await hand.page("your-plan"))).toContain("stop");
    await openAll(phone, ["your-plan", "plan-renewals"], MINE);
    const stopped = await hand.onPage("your-plan", "stop");
    expect(stopped.status, JSON.stringify(stopped.body)).toBe(200);
    expect(stripe.state.subscription.cancel_at_period_end).toBe(true);
    expect(ids(await hand.page("your-plan"))).toContain("resume");
    await openAll(phone, ["your-plan", "plan-renewals"], MINE);
    const back = await hand.press("plan-renewals", "resume", { item: row.id });
    expect(back.status, JSON.stringify(back.body)).toBe(200);
    expect(stripe.state.subscription.cancel_at_period_end).toBe(false);
    expect((await hand.press("plan-renewals", "stop", { item: row.id })).status).toBe(200);
    expect(stripe.state.subscription.cancel_at_period_end).toBe(true);
    expect((await hand.onPage("your-plan", "resume")).status).toBe(200);
  });

  it("keeps the plan instead of the lower one that was to come, and lets a website's license go", async () => {
    await start({ backend: "wordpress", siteUrl: "https://atlas.test", connector: null });
    const license = (await world.store.getLicenseForApp(phone.client.id, phone.app.id))!;
    await world.store.updateLicense(license.id, { nextPlan: "growth", nextPlanAt: license.expiresAt }, NOW);
    await world.store.claimActivation({ licenseId: license.id, siteUrl: "atlas.test", siteUrlRaw: "https://atlas.test", pluginVersion: "0.4.49", wpVersion: "6.8", lms: null, store: "woocommerce", bookings: null, activatedAt: NOW, lastCheckedAt: NOW });
    const page = await hand.page("your-plan");
    expect(ids(page)).toEqual(expect.arrayContaining(["keep", "release"]));
    expect(factOf(page, /license key/i)).toMatchObject({ kind: "code" });
    await openAll(phone, ["your-plan"], MINE);
    expect((await hand.onPage("your-plan", "keep")).status).toBe(200);
    expect((await world.store.getLicenseForApp(phone.client.id, phone.app.id))!.nextPlan).toBeNull();
    expect((await hand.onPage("your-plan", "release")).status).toBe(200);
    expect(await world.store.getActivation(license.id)).toBeNull();
  });

  it("shows an agency's client the bank transfer on its way, and takes it back", async () => {
    await start();
    const store = world.store;
    const { client: boss } = await registerClient(store, { name: "Nile Studio", email: "boss@nile.test", whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);
    const agency = (await store.createAgency({ clientId: boss.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    await store.updateAgency(agency.id, { sales: { currency: "USD", prices: { pro: { "12": 25_000 } }, bank: "IBAN EG12 0001", gateway: null } } as never, NOW);
    await store.updateClient(phone.client.id, { agencyId: agency.id } as never, NOW);
    await store.createAgencySale({ id: "sale-1", agencyId: agency.id, clientId: phone.client.id, appId: phone.app.id, kind: "plan", plan: "pro", item: null, period: "12", renews: null, amountCents: 25_000, currency: "USD", method: "bank", status: "pending", tokenHash: null, providerRef: null, paymentId: null, confirmedBy: null, planPaymentId: null, createdAt: NOW, paidAt: null, startedAt: null });
    const page = await hand.page("your-plan");
    expect(saysOf(page)).toContain("IBAN EG12 0001");
    expect(ids(page)).toContain("transfer-back");
    await openAll(phone, ["your-plan"], MINE);
    expect((await hand.onPage("your-plan", "transfer-back")).status).toBe(200);
    expect((await store.getAgencySale("sale-1"))!.status).not.toBe("pending");
    expect(ids(await hand.page("your-plan"))).not.toContain("transfer-back");
    await store.createAgencySale({ id: "sale-2", agencyId: agency.id, clientId: phone.client.id, appId: phone.app.id, kind: "plan", plan: "pro", item: null, period: "12", renews: null, amountCents: 25_000, currency: "USD", method: "bank", status: "paid", tokenHash: null, providerRef: null, paymentId: "TR-2", confirmedBy: "boss@nile.test", planPaymentId: null, createdAt: NOW, paidAt: NOW, startedAt: null });
    expect(saysOf(await hand.page("your-plan"))).toContain("as soon as Nile Studio completes it");
  });

  it("lists the invoices with their PDF, and the add-ons the app has", async () => {
    await start();
    expect((await hand.list("your-invoices")).items).toEqual([]);
    const payment: PlanPayment = await paidRow(world.store, phone.client.id, newId(), { appId: phone.app.id, plan: "pro", amountCents: 4000 });
    const list = await hand.list("your-invoices");
    expect(list.items).toMatchObject([{ id: payment.id }]);
    const pdf = await hand.given("your-invoices", "pdf", payment.id);
    expect(pdf.status).toBe(200);
    expect(pdf.file).toMatchObject({ type: "application/pdf" });
    expect(pdf.file!.content.subarray(0, 4).toString()).toBe("%PDF");
    const shown = async () => (await hand.ids()).includes("your-addons");
    expect(await shown()).toBe(false);
    await world.store.createAppAddon({ id: newId(), clientId: phone.client.id, appId: phone.app.id, addonId: "pages-10", kind: "quantity", name: "+10 pages", limit: "pages", amount: 10, feature: null, billing: "12", activeUntil: days(300), status: "active", paymentId: null, grantedBy: null, taskStatus: null, taskNote: null, remindedFor: null, createdAt: NOW, updatedAt: NOW });
    expect(await shown()).toBe(true);
    const addons = await hand.list("your-addons");
    expect(addons.items).toHaveLength(1);
    expect(buttonsOf(addons)).toEqual([]);
    await openAll(phone, ["your-invoices", "your-addons"], MINE);
  });
});

describe("326 the plugins and themes from the phone", () => {
  it("shows the code to the owner, lets a site go, renews or not, and gives the file", async () => {
    await start();
    const store = world.store;
    expect(await hand.ids()).not.toContain("your-yalla");
    await store.saveYallaEntitlement({ id: newId(), clientId: phone.client.id, product: "yalla_lms", activeUntil: LATER, boughtAs: "single", source: "payment" as never, renew: true, lastPaymentId: null, grantedBy: null, remindedFor: null, createdAt: NOW, updatedAt: NOW });
    const code = await ensureYallaCode(store, phone.client.id, KEY, NOW);
    const release = { id: newId(), product: "yalla_lms" as const, version: "2.1.0", changelog: "Faster lessons.", requiresWp: "6.0", requiresPhp: "8.1", testedWp: "6.8", blobKey: "releases/lms.zip", size: 4, sha256: "x", published: true, createdAt: NOW };
    await store.createRelease(release);
    world.blobs.set("releases/lms.zip", { data: Buffer.from("PK00"), contentType: "application/zip" });
    expect(await hand.ids()).toContain("your-yalla");
    const list = await hand.list("your-yalla");
    expect(list.items.map((i: { id: string }) => i.id)).toEqual(["yalla_lms", "yalla_seasons"]);
    const secret = revealYallaCode(code, KEY);
    expect(JSON.stringify((await hand.item("your-yalla", "yalla_lms")).body)).not.toContain(secret);
    const shown = await hand.press("your-yalla", "show", { item: "yalla_lms" });
    expect(JSON.stringify(shown.body)).toContain(secret);
    expect((await hand.given("your-yalla", "zip", "yalla_lms")).file).toMatchObject({ name: expect.stringContaining("2.1.0.zip"), type: "application/zip" });

    expect((await hand.press("your-yalla", "renew-off", { item: "yalla_lms" })).status).toBe(200);
    expect((await store.listYallaEntitlements({ clientId: phone.client.id }))[0]!.renew).toBe(false);
    expect((await hand.press("your-yalla", "renew-on", { item: "yalla_lms" })).status).toBe(200);
    expect((await store.listYallaEntitlements({ clientId: phone.client.id }))[0]!.renew).toBe(true);

    await store.bindYallaCodeSite({ codeId: code.id, product: "yalla_lms", siteUrl: "https://courses.atlas.test", now: NOW, maxSites: 1, maxProductSites: 1 });
    const own = (await hand.item("yalla-codes", "own")).body;
    expect(ids(own)).toEqual(["show", "release"]);
    expect(saysOf(own)).toContain("https://courses.atlas.test");
    await openAll(phone, ["your-yalla", "yalla-codes"], MINE);
    const gone = await hand.press("yalla-codes", "release", { item: "own", values: { site: "https://courses.atlas.test" } });
    expect(gone.status, JSON.stringify(gone.body)).toBe(200);
    expect(await store.listYallaCodeSites(code.id)).toEqual([]);
    const license = (await store.getLicenseForApp(phone.client.id, phone.app.id))!;
    expect(JSON.stringify((await hand.press("yalla-codes", "show", { item: license.id })).body)).toMatch(/Y[A-Z]{3}-/);
  });
});

describe("326 what each role of the team sees of them", () => {
  it("leaves each page to those whose role has it", async () => {
    await start();
    await buildOf(phone);
    const as = async (role: "manager" | "staff") => {
      const email = `${role}@shop.test`;
      const { id: userId } = await world.store.createUser({ email, name: "Mona", passwordHash: await hashPassword(PASSWORD), now: NOW });
      await world.store.saveTeamMember({ clientId: phone.client.id, userId, role, areas: [], appIds: null, addedBy: "leyla@shop.test", createdAt: NOW, updatedAt: NOW });
      const token = (await phone.call("POST", "auth/sign-in", { body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1.1.0" } } })).body.access_token as string;
      const list = (await phone.call("GET", hand.at, { query: { v: "2" }, token })).body.items.map((i: { id: string }) => i.id) as string[];
      return { token, list };
    };
    const ACCOUNT = ["your-plan", "your-invoices", "delete-app"];
    const SETTINGS = ["app-needs", "app-builds", "app-versions", "store-listing", "store-checklist", "store-accounts", "more-stores", "app-links", "download-page", "app-stability"];
    const SELF = ["account-details", "account-security", "your-updates"];
    const manager = await as("manager");
    expect(manager.list).toEqual(expect.arrayContaining([...SETTINGS, ...SELF]));
    for (const id of ACCOUNT) {
      expect(manager.list).not.toContain(id);
      expect([403, 404], id).toContain((await phone.call("GET", `${hand.at}/${id}${id === "your-invoices" ? "" : "/items/page"}`, { token: manager.token })).status);
    }
    const details = (await phone.call("GET", `${hand.at}/account-details/items/page`, { token: manager.token })).body;
    // The country is the owner's to choose.
    expect(ids(details)).not.toContain("country");
    expect([403, 404, 409]).toContain((await phone.call("POST", `${hand.at}/delete-app/items/page/actions/delete`, { body: { values: { name: "Atlas Shop", password: PASSWORD } }, token: manager.token })).status);
    const staff = await as("staff");
    for (const id of [...SETTINGS, ...ACCOUNT]) expect(staff.list, id).not.toContain(id);
    expect(staff.list).toEqual(expect.arrayContaining(SELF));
    expect([403, 404]).toContain((await phone.call("POST", `${hand.at}/app-builds/actions/start`, { body: { values: { versionName: "9.0.0" } }, token: staff.token })).status);
  });
});
