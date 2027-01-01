import { afterEach, describe, expect, it, vi } from "vitest";
import { buttonsOf, buildOf, factOf, readyShop } from "./owner-content-your-kit";
import { openedFile, phoneWith, uploadedFile, world, type Phone } from "./owner-content-kit";
import { studioWith } from "./owner-content-your-studio-kit";
import { newId } from "@/lib/crypto/tokens";
import type { User } from "@/lib/data/types";
import { authenticateRequest } from "@/lib/owner/auth";
import { CONTENT_ROUTES } from "@/lib/owner/content/routes";
import type { OwnerContext, OwnerResult } from "@/lib/owner/http";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { registerClient } from "@/lib/auth/accounts";
import { GET as requestedFile } from "@/app/api/links/build-file/route";
import { days, KEY, NOW } from "./helpers";

vi.hoisted(() => {
  process.env.ENCRYPTION_KEY = "07".repeat(32);
  process.env.SIGNING_SECRET = "test-signing-secret-0123456789abcdef0123456789";
  process.env.APP_URL = "https://yallapp.test";
});
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false, set: () => undefined, delete: () => undefined }) }));

/** 327 What the review of Yallapp Business without a web view found: 1.0.10 keeps what it had, limits, counts, and a form left open. */

afterEach(() => vi.useRealTimers());
const ids = (body: unknown) => buttonsOf(body).map((b) => b.id);
const contentAt = (phone: Phone) => `apps/${phone.app.id}/content`;

/** The same request as our team makes it on the client's app. */
async function asTeam(phone: Phone, method: string, path: string, body?: unknown, as?: Partial<OwnerContext>): Promise<OwnerResult> {
  const { user: staff } = await registerClient(world.store, { name: "Mona Team", email: `mona-${newId()}@yallapp.test`, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const deps = { store: world.store, now: NOW, ip: "198.51.100.7", signingSecret: process.env.SIGNING_SECRET!, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined };
  const parts = path.split("/");
  const owner = await authenticateRequest(deps as never, { method, path: parts, query: new URLSearchParams("v=2"), body, token: phone.token, acceptLanguage: "en" } as never);
  for (const [m, pattern, handler] of CONTENT_ROUTES) {
    const names = pattern.split("/");
    if (m !== method || names.length !== parts.length || !names.every((n, i) => n.startsWith(":") || n === parts[i])) continue;
    return handler({ ...owner, ...(as ?? { staff: staff as User }) }, { app_id: phone.app.id, ...Object.fromEntries(names.flatMap((n, i) => (n.startsWith(":") ? [[n.slice(1), parts[i]!]] : []))) });
  }
  throw new Error(`no route: ${method} ${path}`);
}

describe("327 the phone of 1.0.10", () => {
  it("still has the import of products, and its check brings nothing in", async () => {
    const phone = await phoneWith({ appType: "store", connector: { kind: "catalog" } }, "en", "1.0.10");
    const menu = (await phone.call("GET", contentAt(phone))).body.items.map((i: { id: string }) => i.id);
    expect(menu).toContain("products-import");
    expect(menu).not.toContain("your-plan");
    const form = (await phone.call("GET", `${contentAt(phone)}/products-import/form`)).body;
    expect(form.fields.map((f: { name: string }) => f.name)).toEqual(["intent", "link", "table"]);
    expect(form.values.intent).toBe("check");
    const table = "name,price\nLily,75\nBad,";
    const checked = await phone.save("products-import", { table });
    expect(checked.status).toBe(200);
    expect(checked.body.message).toMatch(/^Rows that can be imported: 1 of 2\.[\s\S]*Lily · 75[\s\S]*Row 3 Bad:/);
    expect(await world.store.listCatalogProducts(phone.app.id)).toEqual([]);
    expect((await phone.save("products-import", { table, intent: "import" })).body.message).toMatch(/^Imported: 1 added/);
    // Signed in when it was 1.0.10 and updated since: it says `v`, in what it sends too.
    const now = (await phone.call("GET", `${contentAt(phone)}/products-import/form`, { query: { v: "2" } })).body;
    expect(now.fields.map((f: { name: string }) => f.name)).toEqual(["file", "link", "table"]);
    const file = await uploadedFile(phone, "more.csv", "name,price\nRose,20");
    expect((await phone.call("PUT", `${contentAt(phone)}/products-import`, { body: { v: 2, values: { file } } })).body.message).toMatch(/^Imported: 1 added/);
  });

  it("still has a school's imports, with how the rows look", async () => {
    const phone = await phoneWith({ appType: "lms", connector: { kind: "school" } }, "en", "1.0.10");
    const menu = (await phone.call("GET", contentAt(phone))).body.items.map((i: { id: string }) => i.id);
    expect(menu).toEqual(expect.arrayContaining(["people-import", "library-import", "syllabus-import"]));
    const { fields } = (await phone.call("GET", `${contentAt(phone)}/people-import/form`)).body;
    expect(fields).toHaveLength(1);
    expect(fields[0]).toMatchObject({ name: "rows", required: true, hint: expect.stringContaining("role") });
  });

  it("opens a driver's papers at the dashboard, and a newer one in the app", async () => {
    const phone = await phoneWith({ appType: "rides", connector: { kind: "rides" } }, "en", "1.0.10");
    const made = await phone.save("drivers", { name: "Karim", phone: "+201001112222", documentLabel: "Driving licence" }, { pictures: { document: { added: [await phone.picture()] } } });
    const at = `${contentAt(phone)}/drivers/items/${made.body.id}`;
    expect(factOf((await phone.call("GET", at)).body, /Driving licence/)).toMatchObject({ kind: "link", value: expect.stringMatching(/^https:\/\/yallapp\.test\/dashboard\/drivers\/documents\/[0-9a-f-]{36}$/) });
    const fact = factOf((await phone.call("GET", at, { query: { v: "2" } })).body, /Driving licence/);
    expect(fact.kind).not.toBe("link");
    expect((await openedFile(phone, `drivers/items/${made.body.id}/files/${fact.file}`, { v: "2" })).status).toBe(200);
  });
});

describe("327 a draft that changed while its form was open", () => {
  it("is refused in Studio, and the same form opened again is saved", async () => {
    const s = await studioWith({ appType: "store" });
    const tabs = `${s.at}/studio-tabs`;
    const one = (await s.get("studio-tabs")).items[0].id;
    const page = await s.get(`studio-tabs/items/${one}`);
    const change = buttonsOf(page).find((b) => b.id === "change") as never as { mark: string; values: Record<string, string>; pictures: Record<string, { id: string }[]> };
    expect(change.mark).toBeTruthy();
    const send = (mark: string | undefined, label: Record<string, string>) => s.call("POST", `${tabs}/items/${one}/actions/change`, { body: { ...(mark ? { mark } : {}), values: { ...change.values, ...label }, pictures: {} } });
    const name = Object.keys(change.values).find((k) => /label/.test(k))!;
    await new Promise((done) => setTimeout(done, 5));
    // Somebody else saves the draft meanwhile.
    expect((await send(change.mark, { [name]: "First" })).status).toBe(200);
    const late = await send(change.mark, { [name]: "Second" });
    expect(late.status).toBeGreaterThanOrEqual(400);
    expect(JSON.stringify((await s.draft()).tabs)).toContain("First");
    expect(JSON.stringify((await s.draft()).tabs)).not.toContain("Second");
    const again = buttonsOf(await s.get(`studio-tabs/items/${one}`)).find((b) => b.id === "change") as never as { mark: string };
    expect(again.mark).not.toBe(change.mark);
    expect((await send(again.mark, { [name]: "Second" })).status).toBe(200);
    // A phone that sends none works as before.
    expect((await send(undefined, { [name]: "Third" })).status).toBe(200);
  });

  it("is refused in Pages & look too", async () => {
    const phone = await phoneWith({ appType: "store", connector: { kind: "catalog" } });
    const at = `${contentAt(phone)}/design-tabs`;
    const one = (await phone.call("GET", at)).body.items[0].id;
    const form = (await phone.call("GET", `${at}/form`, { query: { item: one } })).body;
    expect(form.mark).toBeTruthy();
    const send = (mark: string | undefined, label: string) => phone.call("PUT", `${at}/items/${one}`, { body: { ...(mark ? { mark } : {}), values: { ...form.values, label }, rows: form.rows, pictures: {} } });
    await new Promise((done) => setTimeout(done, 5));
    expect((await send(form.mark, "First")).status).toBe(200);
    const late = await send(form.mark, "Second");
    expect(late.status).toBe(409);
    expect(late.body.message).toMatch(/changed in another tab or by someone else/);
    expect((await phone.call("GET", at)).body.items[0].title).toBe("First");
    expect((await send(undefined, "Third")).status).toBe(200);
  });
});

describe("327 our team on a client's app", () => {
  it("isn't offered what only the client may ask for", async () => {
    clearPlatformSettingsCache();
    const { phone, hand } = await readyShop();
    const store = world.store;
    const { client: boss } = await registerClient(store, { name: "Nile Studio", email: "boss@nile.test", whatsapp: "+201001234567", siteUrl: "", password: null }, NOW);
    const agency = (await store.createAgency({ clientId: boss.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    await store.updateAgency(agency.id, { sales: { currency: "USD", prices: { pro: { "12": 25_000 } }, bank: "IBAN EG12 0001", gateway: null } } as never, NOW);
    await store.updateClient(phone.client.id, { agencyId: agency.id } as never, NOW);
    await store.createAgencySale({ id: "sale-1", agencyId: agency.id, clientId: phone.client.id, appId: phone.app.id, kind: "plan", plan: "pro", item: null, period: "12", renews: null, amountCents: 25_000, currency: "USD", method: "bank", status: "pending", tokenHash: null, providerRef: null, paymentId: null, confirmedBy: null, planPaymentId: null, createdAt: NOW, paidAt: null, startedAt: null });
    expect(ids(await hand.page("your-plan"))).toContain("transfer-back");
    const seen = (await asTeam(phone, "GET", "content/your-plan/items/page")).body;
    expect(JSON.stringify(seen)).toContain("IBAN EG12 0001");
    expect(ids(seen)).not.toContain("transfer-back");
    await expect(asTeam(phone, "POST", "content/your-plan/items/page/actions/transfer-back", { values: {} })).rejects.toMatchObject({ status: 404 });
    expect((await store.getAgencySale("sale-1"))!.status).toBe("pending");
  });

  it("isn't offered to bring a renewal back", async () => {
    clearPlatformSettingsCache();
    const { phone, hand } = await readyShop();
    const later = new Date(Date.now() + 90 * 86_400_000);
    const row = { id: newId(), clientId: phone.client.id, appId: phone.app.id, provider: "stripe" as const, providerRef: "sub_1", customerRef: "cus_1", firstPaymentId: newId(), purpose: "plan" as const, plan: "pro" as const, appAddonId: null, months: 1, amountCents: 4000, currency: "USD" as const, status: "active" as const, cancelAtPeriodEnd: true, currentPeriodEnd: later, failedAt: null, failedRef: null, payUrl: null, stopAskedAt: null, sandbox: true, createdAt: NOW, updatedAt: NOW };
    await world.store.createYallappSubscription(row as never);
    expect(ids(await hand.page("your-plan"))).toContain("resume");
    expect(ids((await asTeam(phone, "GET", "content/your-plan/items/page")).body)).not.toContain("resume");
    expect(ids((await asTeam(phone, "GET", `content/plan-renewals/items/${row.id}`)).body)).not.toContain("resume");
  });
});

describe("327 files that are counted", () => {
  it("an approved upload key: its link counts each opening, ends with the approval, and can't be changed", async () => {
    const { phone, hand } = await readyShop();
    const build = await buildOf(phone);
    await hand.press("app-builds", "ask-file", { values: { file: "app:keystore", note: "For our archive" } });
    const [request] = await world.store.listAppFileRequests(phone.app.id, 5);
    const until = new Date(Date.now() + 86_400_000);
    await world.store.answerFileRequest(request!.id, { status: "approved", answer: null, answeredAt: new Date(NOW.getTime() - 3_600_000), answeredBy: "team@yallapp.test", openUntil: until } as never);
    const link = factOf(await hand.list("app-builds"), /upload key/i).value as string;
    expect(link).toMatch(/^https:\/\/yallapp\.test\/api\/links\/build-file\?/);
    expect(link).not.toContain("builds.example.com");
    const fromOld = (await phone.call("GET", `apps/${phone.app.id}/builds`)).body.items[0].files.find((f: { kind: string }) => f.kind === "keystore");
    expect(fromOld.url).toContain("/api/links/build-file?");
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const count = async () => (await world.store.listAppFileRequests(phone.app.id, 5))[0]!.downloads;
    expect(await count()).toBe(0);
    for (const url of [link, fromOld.url]) {
      const r = await requestedFile(new Request(url));
      expect(r.status).toBe(303);
      expect(r.headers.get("location")).toBe("https://builds.example.com/1/keystore.zip");
    }
    expect(await count()).toBe(2);
    for (const other of [link.replace("kind=keystore", "kind=ipa"), link.replace(build.id, newId()), link.replace(/sig=[^&]+/, "sig=x")]) expect((await requestedFile(new Request(other))).status).toBe(410);
    vi.setSystemTime(new Date(NOW.getTime() + 16 * 60_000));
    expect((await requestedFile(new Request(link))).status).toBe(410);
    expect(await count()).toBe(2);
  });

  it("a plugin taken from the phone is in the account's log, under who took it", async () => {
    clearPlatformSettingsCache();
    const { phone } = await readyShop();
    const store = world.store;
    await store.saveYallaEntitlement({ id: newId(), clientId: phone.client.id, product: "yalla_lms", activeUntil: days(90), boughtAs: "single", source: "payment" as never, renew: true, lastPaymentId: null, grantedBy: null, remindedFor: null, createdAt: NOW, updatedAt: NOW });
    await store.createRelease({ id: newId(), product: "yalla_lms", version: "2.1.0", changelog: "", requiresWp: "6.0", requiresPhp: "8.1", testedWp: "6.8", blobKey: "releases/lms.zip", size: 4, sha256: "x", published: true, createdAt: NOW });
    world.blobs.set("releases/lms.zip", { data: Buffer.from("PK00"), contentType: "application/zip" });
    expect((await openedFile(phone, "your-yalla/items/yalla_lms/files/zip")).status).toBe(200);
    expect(await store.listYallaDownloads({ clientId: phone.client.id, limit: 5 })).toMatchObject([{ product: "yalla_lms", version: "2.1.0", userId: phone.user.id }]);
    expect((await asTeam(phone, "GET", "content/your-yalla/items/yalla_lms/files/zip")).status).toBe(200);
    const log = await store.listYallaDownloads({ clientId: phone.client.id, limit: 5 });
    expect(log).toHaveLength(2);
    expect(log.filter((d) => d.userId !== phone.user.id)).toHaveLength(1);
  });
});

describe("327 a restaurant's staff", () => {
  it("is read by who has the catalog, as the dashboard's page is, and not with the orders alone", async () => {
    const phone = await phoneWith({ appType: "food", connector: { kind: "restaurants" } });
    const place = await world.store.createRestaurant({ appId: phone.app.id, name: "Grill", description: null, logoAssetId: null, coverAssetId: null, cuisines: [], address: { address: "Maadi", details: null, lat: 1, lng: 1 }, phone: null, hours: [], prepMinutes: 15, minOrderCents: 0, maxKm: 5, commissionBp: 0, active: true, position: 0 }, { sections: [], nextId: 1 }, NOW);
    const who = (areas: string[]) => ({ access: { role: "staff" as const, areas: areas as never, appIds: null } });
    const list = (areas: string[]) => asTeam(phone, "GET", "content/restaurant-staff", undefined, who(areas));
    await expect(list(["orders"])).rejects.toMatchObject({ status: 403 });
    expect((await list(["catalog"])).status).toBe(200);
    const children = async (areas: string[]) => ((await asTeam(phone, "GET", `content/restaurants/items/${place.id}`, undefined, who(areas))).body as { children: { collection: string }[] }).children.map((x) => x.collection);
    expect(await children(["catalog"])).toContain("restaurant-staff");
    // Changed by who has the orders, as the website's own action asks.
    expect(((await list(["catalog"])).body as { add_label: string | null }).add_label).toBeNull();
    expect(((await list(["catalog", "orders"])).body as { add_label: string | null }).add_label).toBeTruthy();
  });
});
