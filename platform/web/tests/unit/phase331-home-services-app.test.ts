import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App, HostedUser } from "@/lib/data/types";
import { paid } from "@/lib/home-services/flow";
import { DEFAULT_HS_SETTINGS } from "@/lib/home-services/settings";
import { makeHomeServicesSamples, removeHomeServicesSamples } from "@/lib/home-services/samples";
import { MemoryHomeServicesStore } from "@/lib/home-services/store/memory";
import { runHomeServicesTicks } from "@/lib/home-services/tick";
import type { HsPro, HsSettings } from "@/lib/home-services/types";
import { HomeServicesConnector, type HsCompanyNews } from "@/lib/hosted/connectors/home-services";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { expectContract } from "./contract";

/** 331 The hosted API of a home services app: who is nearest, a request from the first tap to its warranty, and what each side may see. */

const NOW = new Date("2027-01-02T08:00:00Z");
const HOME = { lat: 27.2579, lng: 33.8116 };
/* eslint-disable @typescript-eslint/no-explicit-any -- the answers are read as the app reads them. */

describe("331 home services' hosted API", () => {
  let store: MemoryStore, hs: MemoryHomeServicesStore, app: App, settings: HsSettings, mona: HostedUser, ali: HostedUser, hassan: HostedUser, plumbing: number, electricity: number, near: HsPro, far: HsPro;
  let news: HsCompanyNews[] = [];
  const clock = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
  const api = (extra: Partial<ConstructorParameters<typeof HomeServicesConnector>[0]> = {}) =>
    new HomeServicesConnector({ store, app, assetUrl: (id) => `https://y.test/a/${id}`, platformUrl: "https://y.test", services: async () => hs, settings: async () => settings, onNews: async (n) => void news.push(n), ...extra });
  const call = async (method: string, path: string, user: HostedUser | null = null, body: unknown = null, now = NOW, connector = api()): Promise<{ status: number; body: any }> => {
    const url = new URL(path, "http://x");
    const answer = (await connector.handle({ method, path: url.pathname.slice(1).split("/"), query: url.searchParams, body, user, now, lang: "ar" })) as { status: number; body?: unknown };
    const route = url.pathname.replace(/\/pros\/\d+/, "/pros/{pro_id}").replace(/\/orders\/\d+/, "/orders/{order_id}");
    expectContract(method, route, answer);
    return answer as never;
  };
  const place = { address: "شارع النصر، عمارة 5", details: "الدور الثالث", ...HOME };
  const ask = async (extra: Record<string, unknown> = {}, user = mona, now = NOW) => call("POST", "/me/home-services/orders", user, { service_id: plumbing, problem: "تسريب ماء", place, ...extra }, now);
  const pushes = async (user: HostedUser) => (await store.listHostedNotifications({ appId: app.id, userId: user.id, since: new Date(0), page: 1, perPage: 50 })).items.map((n) => [n.data?.type, n.title]);

  beforeEach(async () => {
    clearPlatformSettingsCache();
    news = [];
    store = new MemoryStore();
    hs = new MemoryHomeServicesStore();
    settings = { ...DEFAULT_HS_SETTINGS, currency: "EGP", timeZone: "Africa/Cairo" };
    const owner = await store.createUser({ email: "o@hs.test", name: "Hoda", passwordHash: null, now: NOW });
    const client = await store.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
    app = { ...newApp(client.id, null, NOW, "home_services"), backend: "hosted", connector: { kind: "home_services" } };
    await store.createApp(app);
    const person = async (phone: string, name: string) => (await store.createHostedUser({ appId: app.id, phone, name, email: null, city: null, now: NOW }))!;
    [mona, ali, hassan] = [await person("+201000000001", "منى أحمد"), await person("+201000000002", "علي"), await person("+201000000003", "حسن عبد الله")];
    const service = (name: string, job: string, position: number) => hs.createService({ appId: app.id, active: true, position, sample: false, name: { text: name, in: { en: `en ${name}` } }, job: { text: job }, image: { path: "/home-services-photos/plumbing.webp" }, problems: [{ text: "تسريب ماء" }] });
    plumbing = (await service("سباكة", "سبّاك", 0)).id;
    electricity = (await service("كهرباء", "كهربائي", 1)).id;
    const pro = (name: string, lat: number, extra: Partial<HsPro> = {}) =>
      hs.createPro({ appId: app.id, userId: null, name, phone: null, status: "active", online: true, services: [plumbing], lat, lng: HOME.lng, radiusKm: 10, sample: false, bio: null, photo: null, works: [], documents: [{ name: "البطاقة", file: { media: "secret-file" } }], address: "بيت حسن", commissionPercent: null, reason: null, ...extra }, NOW);
    near = (await pro("حسن عبد الله", HOME.lat + 0.01, { phone: "+201000000003" }))!;
    far = (await pro("كريم فؤاد", HOME.lat + 0.03, { starsSum: 48, starsCount: 10 }))!;
    await pro("بعيد جدًا", HOME.lat + 0.5);
    await pro("متوقف", HOME.lat, { online: false });
    await pro("لم يُوثّق", HOME.lat, { status: "waiting" });
  });

  it("shows every service with who is nearest, and never where they live or their papers", async () => {
    const home = (await call("GET", `/home-services/home?lat=${HOME.lat}&lng=${HOME.lng}`)).body;
    expect(home.services.map((s: any) => [s.name, s.nearest?.name ?? null])).toEqual([["سباكة", "حسن عبد الله"], ["كهرباء", null]]);
    expect(home.nearest.map((p: any) => p.name)).toEqual(["حسن عبد الله", "كريم فؤاد"]);
    expect(home.nearest[0]).toMatchObject({ rating: null, by_road: false });
    expect(home.nearest[0].distance_km).toBeCloseTo(1.45, 1);
    expect(home.nearest[1].rating).toEqual({ average: 4.8, count: 10 });
    expect(home.services[0].image_url).toBe("https://y.test/home-services-photos/plumbing.webp");
    const page = (await call("GET", `/home-services/pros/${near.id}?lat=${HOME.lat}&lng=${HOME.lng}`)).body;
    expect(JSON.stringify([home, page])).not.toMatch(/بيت حسن|البطاقة|secret-file|\+2010/);
    expect(home.nearest[0].position.lat).not.toBe(near.lat);
    // Without an address: the best rated, no distances.
    const anywhere = (await call("GET", "/home-services/home")).body;
    expect(anywhere.nearest[0]).toMatchObject({ name: "كريم فؤاد", distance_km: null });
    expect((await call("GET", "/home-services/pros?service_id=" + electricity)).body.total).toBe(0);
  });

  it("asks the map's roads for the order when it has a routing server", async () => {
    await store.setPlatformSetting("maps", { tilesUrl: "https://t.test/{z}/{x}/{y}.png", attribution: null, searchUrl: null, routingUrl: "https://r.test" }, "admin@yallapp.test", NOW);
    clearPlatformSettingsCache();
    const seen: string[] = [];
    // By road the further one is nearer.
    const fetcher = (async (url: string) => {
      seen.push(String(url));
      return new Response(JSON.stringify({ code: "Ok", distances: [[5200], [3100]], durations: [[700], [420]] }), { status: 200 });
    }) as unknown as typeof fetch;
    const home = (await call("GET", `/home-services/home?lat=${HOME.lat}&lng=${HOME.lng}`, null, null, NOW, api({ maps: { safe: fetcher } }))).body;
    expect(seen[0]).toContain("/table/v1/driving/");
    expect(home.nearest.map((p: any) => [p.name, p.distance_km, p.minutes, p.by_road])).toEqual([["كريم فؤاد", 3.1, 7, true], ["حسن عبد الله", 5.2, 12, true]]);
  });

  it("goes from a request to its warranty", async () => {
    const made = await ask();
    expect(made.status).toBe(201);
    const id = made.body.id as number;
    expect(made.body).toMatchObject({ status: "open", offers: [], price: null, cancellable: true, problem: "تسريب ماء" });
    expect(news).toHaveLength(1);
    expect(await call("GET", "/me/home-services/pro", mona)).toMatchObject({ body: { pro: null, can_join: true } });

    // Hassan is known by the number he signed in with. Until it is his he sees what, never whose or where exactly.
    expect((await call("GET", "/me/home-services/pro", hassan)).body.pro).toMatchObject({ id: near.id, status: "active" });
    const job = (await call("GET", "/me/home-services/pro/orders", hassan)).body.near[0];
    expect(job).toMatchObject({ id, problem: "تسريب ماء", customer: null, place: { address: null }, offer: null });
    expect(JSON.stringify(job)).not.toMatch(/النصر|منى|\+2010/);
    expect((await call("PUT", `/me/home-services/pro/orders/${id}/offer`, hassan, { price: "0", minutes: 25 })).status).toBe(400);
    expect((await call("PUT", `/me/home-services/pro/orders/${id}/offer`, hassan, { price: "٢٥٠", minutes: 25, warranty_days: 30 })).body.offer).toMatchObject({ price: { amount: "250.00" } });
    expect(await pushes(mona)).toEqual([["home_service_update", "وصلك عرض جديد"]]);

    const priced = (await call("GET", `/me/home-services/orders/${id}`, mona)).body;
    expect(priced.offers).toEqual([expect.objectContaining({ minutes: 25, warranty_days: 30, pro: expect.objectContaining({ name: "حسن عبد الله" }) })]);
    // Nobody else's.
    expect((await call("GET", `/me/home-services/orders/${id}`, ali)).status).toBe(404);
    expect((await call("POST", `/me/home-services/orders/${id}/choose`, ali, { offer_id: priced.offers[0].id })).status).toBe(404);
    expect((await call("POST", `/me/home-services/orders/${id}/choose`, mona, { offer_id: 999 })).status).toBe(409);
    const given = (await call("POST", `/me/home-services/orders/${id}/choose`, mona, { offer_id: priced.offers[0].id })).body;
    expect(given).toMatchObject({ status: "chosen", price: { amount: "250.00" }, pro: { name: "حسن عبد الله", phone: "+201000000003", live: null } });
    expect((await call("POST", `/me/home-services/orders/${id}/choose`, mona, { offer_id: priced.offers[0].id })).status).toBe(409);

    const mine = (await call("GET", `/me/home-services/pro/orders/${id}`, hassan)).body;
    expect(mine).toMatchObject({ customer: { name: "منى أحمد", phone: "+201000000001" }, place: { address: "شارع النصر، عمارة 5" }, yours: { amount: "225.00" } });
    expect((await call("PUT", "/me/home-services/pro/position", hassan, HOME)).body).toEqual({ kept: false });
    await call("POST", `/me/home-services/pro/orders/${id}/status`, hassan, { status: "on_the_way" });
    expect((await call("PUT", "/me/home-services/pro/position", hassan, HOME)).body).toEqual({ kept: true });
    expect((await call("GET", `/me/home-services/orders/${id}`, mona)).body.pro.live).toMatchObject(HOME);
    // Heard too long ago: not shown.
    expect((await call("GET", `/me/home-services/orders/${id}`, mona, null, clock(5))).body.pro.live).toBeNull();

    await call("POST", `/me/home-services/orders/${id}/messages`, mona, { text: "الباب الأخضر" });
    await call("POST", `/me/home-services/orders/${id}/messages`, hassan, { text: "تمام" });
    expect((await call("GET", `/me/home-services/orders/${id}/messages`, hassan)).body).toMatchObject({ you: "pro", open: true, items: [{ from: "customer" }, { from: "pro", text: "تمام" }] });
    expect((await call("GET", `/me/home-services/orders/${id}/messages`, ali)).status).toBe(404);

    expect((await call("POST", `/me/home-services/pro/orders/${id}/status`, hassan, { status: "done" })).status).toBe(409);
    for (const status of ["arrived", "working", "done"]) expect((await call("POST", `/me/home-services/pro/orders/${id}/status`, hassan, { status })).body.status).toBe(status);
    expect((await call("POST", `/me/home-services/orders/${id}/cancel`, mona)).status).toBe(409);
    const done = (await call("GET", `/me/home-services/orders/${id}`, mona)).body;
    expect(done).toMatchObject({ status: "done", paid: true, payable: false, ratable: true, warranty: { days: 30, open: true }, pro: { phone: null, live: null } });
    expect((await call("POST", `/me/home-services/orders/${id}/messages`, mona, { text: "شكرًا" })).status).toBe(409);
    // He collected the cash, and owes the company its tenth.
    expect((await call("GET", "/me/home-services/pro/earnings", hassan)).body).toMatchObject({ today: { jobs: 1, earned: { amount: "225.00" } }, balance: { amount: "-25.00" }, owes: true });

    expect((await call("POST", `/me/home-services/orders/${id}/rating`, mona, { stars: 5, text: "ممتاز" })).body.rating).toEqual({ stars: 5, text: "ممتاز" });
    expect((await call("POST", `/me/home-services/orders/${id}/rating`, mona, { stars: 1 })).status).toBe(409);
    const page = (await call("GET", `/home-services/pros/${near.id}`)).body;
    expect(page).toMatchObject({ rating: { average: 5, count: 1 }, jobs: 1, reviews: [{ name: "منى", stars: 5, text: "ممتاز" }] });

    const again = await call("POST", `/me/home-services/orders/${id}/warranty`, mona, { text: "عاد التسريب" });
    expect(again).toMatchObject({ status: 201, body: { status: "chosen", warranty_of: id, price: { amount: "0.00" } } });
    expect((await call("POST", `/me/home-services/orders/${id}/warranty`, mona, {})).status).toBe(409);
    expect((await call("POST", `/me/home-services/orders/${id}/complaint`, mona, { text: "تأخر كثيرًا" })).body.complaint).toMatchObject({ status: "open" });
    expect((await call("POST", `/me/home-services/orders/${id}/complaint`, mona, { text: "مرة أخرى" })).status).toBe(409);
    expect(news.map((n) => n.kind)).toEqual(["request", "warranty", "complaint"]);
    expect((await call("GET", "/me/home-services/orders", mona)).body.items).toHaveLength(2);
  });

  it("gives a card job's money once it is paid, once", async () => {
    settings = { ...settings, payment: { cash: true, card: true }, commissionPercent: 20 };
    expect((await ask({ payment: "card" })).status).toBe(503);
    const order = await hs.createOrder({ ...(await hs.getOrder(app.id, (await ask()).body.id))!, status: "working", proId: near.id, payment: "card", cents: 300_00, commissionCents: 60_00 }, NOW);
    const done = (await call("POST", `/me/home-services/pro/orders/${order.id}/status`, hassan, { status: "done" })).body;
    expect(done.paid).toBe(false);
    expect((await hs.balances(app.id)).get(near.id) ?? 0).toBe(0);
    const deps = { store: hs, now: clock(1) };
    const before = (await hs.getOrder(app.id, order.id))!;
    expect((await paid(deps, before))?.paidAt).toEqual(clock(1));
    expect(await paid(deps, before)).toBeNull();
    expect((await hs.balances(app.id)).get(near.id)).toBe(240_00);
  });

  it("keeps requests to where the company works, to three at once, and to their time", async () => {
    settings = { ...settings, areas: [{ id: "a", name: { text: "الغردقة" }, ...HOME, radiusKm: 5 }] };
    expect((await ask({ place: { ...place, lat: 30, lng: 31 } })).body.code).toBe("out_of_area");
    expect((await ask({ place: { address: "x" } })).status).toBe(400);
    expect((await ask({ service_id: 999 })).status).toBe(400);
    const ids = [];
    for (let i = 0; i < 3; i++) ids.push((await ask()).body.id as number);
    expect((await ask()).body.code).toBe("too_many");
    expect((await call("POST", `/me/home-services/orders/${ids[0]}/cancel`, mona)).body).toMatchObject({ status: "cancelled", cancelled_by: "customer" });
    // Passed on by Hassan: it isn't among his any more.
    expect((await call("POST", `/me/home-services/pro/orders/${ids[1]}/pass`, hassan)).status).toBe(204);
    expect((await call("GET", "/me/home-services/pro/orders", hassan)).body.near.map((o: any) => o.id)).toEqual([ids[2]]);
    expect(await runHomeServicesTicks({ store, hs, now: clock(29) })).toBe(0);
    expect(await runHomeServicesTicks({ store, hs, now: clock(31) })).toBe(2);
    expect((await call("GET", `/me/home-services/orders/${ids[2]}`, mona)).body.status).toBe("expired");
    expect((await call("PUT", `/me/home-services/pro/orders/${ids[2]}/offer`, hassan, { price: 100, minutes: 5 }, clock(31))).status).toBe(404);
  });

  it("rings who was asked for by name, and lets a professional leave before they arrive", async () => {
    const order = (await ask({ pro_id: near.id })).body;
    expect(await pushes(hassan)).toEqual([["home_service_job", "A customer asked for you"]]);
    await call("GET", "/me/home-services/pro", hassan);
    await call("PUT", `/me/home-services/pro/orders/${order.id}/offer`, hassan, { price: 200, minutes: 10 });
    const offers = (await call("GET", `/me/home-services/orders/${order.id}`, mona)).body.offers;
    await call("POST", `/me/home-services/orders/${order.id}/choose`, mona, { offer_id: offers[0].id });
    expect((await call("POST", `/me/home-services/pro/orders/${order.id}/status`, hassan, { status: "cancelled" })).body.status).toBe("cancelled");
    expect((await pushes(mona))[0]![1]).toBe("اعتذر حسن عبد الله عن الحضور");
    expect((await ask({ pro_id: far.id, service_id: electricity })).body.code).toBe("not_available");
  });

  it("takes someone in once the company checked them", async () => {
    settings = { ...settings, joining: { on: true, documents: ["البطاقة"] } };
    const base = { ...HOME, address: "السقالة" };
    expect((await call("POST", "/me/home-services/pro", ali, { service_ids: [plumbing], base })).status).toBe(400);
    settings = { ...settings, joining: { on: true, documents: [] } };
    const joined = await call("POST", "/me/home-services/pro", ali, { service_ids: [plumbing], base, radius_km: 8, bio: "خبرة 10 سنوات" });
    expect(joined).toMatchObject({ status: 201, body: { can_join: false, pro: { status: "waiting", name: "علي", radius_km: 8 } } });
    expect(news.at(-1)).toMatchObject({ kind: "application" });
    expect((await call("GET", "/me/home-services/pro/orders", ali)).status).toBe(403);
    expect((await call("PATCH", "/me/home-services/pro", ali, { online: true })).status).toBe(409);
    await hs.updatePro(app.id, joined.body.pro.id, { status: "active" });
    expect((await call("PATCH", "/me/home-services/pro", ali, { online: true, base: { lat: HOME.lat + 0.001, lng: HOME.lng } })).body.pro).toMatchObject({ online: true });
    // The address moved: he is the nearest now.
    expect((await call("GET", `/home-services/home?lat=${HOME.lat}&lng=${HOME.lng}`)).body.nearest[0].name).toBe("علي");
    expect((await call("GET", "/me/home-services/pro/orders")).status).toBe(401);
  });

  it("starts with samples that go again", async () => {
    const fresh = new MemoryHomeServicesStore();
    expect(await makeHomeServicesSamples({ hs: fresh, app, now: NOW, lang: "ar", sample: true, town: HOME })).toBe(21);
    expect(await makeHomeServicesSamples({ hs: fresh, app, now: NOW, lang: "ar", sample: true })).toBe(0);
    hs = fresh;
    const home = (await call("GET", `/home-services/home?lat=${HOME.lat}&lng=${HOME.lng}`)).body;
    expect(home.services).toHaveLength(9);
    expect(home.services.every((s: any) => s.nearest !== null && s.problems.length === 4)).toBe(true);
    expect(home.nearest.filter((p: any) => p.rating === null).length).toBeGreaterThan(0);
    expect(await removeHomeServicesSamples(fresh, app.id)).toBe(21);
  });

  it("is off without the plan", async () => {
    expect((await call("GET", "/home-services/home", null, null, NOW, api({ on: false }))).status).toBe(403);
  });
});
