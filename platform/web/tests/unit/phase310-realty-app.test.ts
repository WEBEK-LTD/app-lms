import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App, HostedUser } from "@/lib/data/types";
import { RealtyConnector, type RealtyConnectorDeps } from "@/lib/hosted/connectors/realty";
import { sendContract, startingTerms, writeContract } from "@/lib/realty/contract-flow";
import { moveLead } from "@/lib/realty/leads";
import { DEFAULT_REALTY_SETTINGS, EMPTY_PROJECT } from "@/lib/realty/settings";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { EMPTY_UNIT, planUnits } from "@/lib/realty/units";
import { expectContract } from "./contract";

/** 310.4 The hosted API of a real estate company's app: what anyone sees, and what is a person's own. */

const NOW = new Date("2026-12-28T08:00:00Z");
/* eslint-disable @typescript-eslint/no-explicit-any -- the answers are read as the app reads them. */

describe("310 the real estate company's hosted API", () => {
  let store: MemoryStore, realty: MemoryRealtyStore, app: App, api: RealtyConnector, mona: HostedUser, ali: HostedUser, project: number;
  const news: Parameters<NonNullable<RealtyConnectorDeps["onNews"]>>[] = [];
  const settings = { ...DEFAULT_REALTY_SETTINGS, currency: "EGP" as const, name: "أبراج", timeZone: "Africa/Cairo", leads: { ...DEFAULT_REALTY_SETTINGS.leads, agents: ["agent"] }, viewings: { ...DEFAULT_REALTY_SETTINGS.viewings, atOnce: 1 } };
  const call = async (method: string, path: string, user: HostedUser | null = null, body: unknown = null, now = NOW): Promise<{ status: number; body: any }> => {
    const url = new URL(path, "http://x");
    const answer = (await api.handle({ method, path: url.pathname.slice(1).split("/"), query: url.searchParams, body, user, now, lang: "ar" })) as { status: number; body?: unknown };
    // As the app's contract says it (docs/api/openapi.yaml).
    const route = url.pathname.replace(/^\/realty\/(project|unit)s\/\d+$/, "/realty/$1s/{$1_id}").replace(/saved\/\d+$/, "saved/{unit_id}").replace(/(viewing|contract)s\/\d+/, "$1s/{$1_id}");
    expectContract(method, route, answer);
    return answer as never;
  };
  const get = async (path: string, user: HostedUser | null = null) => (await call("GET", path, user)).body;

  beforeEach(async () => {
    news.length = 0;
    store = new MemoryStore();
    realty = new MemoryRealtyStore();
    const owner = await store.createUser({ email: "o@realty.test", name: "Hoda", passwordHash: null, now: NOW });
    const client = await store.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
    app = { ...newApp(client.id, null, NOW, "realty"), backend: "hosted", connector: { kind: "realty" } };
    await store.createApp(app);
    mona = (await store.createHostedUser({ appId: app.id, phone: "+201000000001", name: "منى", email: null, city: null, now: NOW }))!;
    ali = (await store.createHostedUser({ appId: app.id, phone: "+201000000002", name: "علي", email: null, city: null, now: NOW }))!;
    api = new RealtyConnector({ store, app, assetUrl: (id) => `https://y.test/${id}`, realty: async () => realty, settings: async () => settings, people: async () => new Set(["agent"]), onNews: async (...n) => void news.push(n) });
    const p = await realty.createProject({ ...EMPTY_PROJECT, appId: app.id, name: "أبراج النيل", status: "published", position: 1, sample: false, city: "الجيزة", photos: ["cover"], features: ["جراج"], view: "picture", picture: "tower", bands: { top: 10, bottom: 80, left: 20, right: 70 }, plan: { downPercent: 10, years: 7, every: 3 } }, NOW);
    project = p.id;
    const model = await realty.createModel({ appId: app.id, projectId: p.id, name: "A", position: 0, area: 120, bedrooms: 3, bathrooms: 2, description: "نموذج", photos: ["living"], floorPlan: "plan", rooms: [{ name: "المعيشة", picture: "pano" }] });
    const plan = planUnits({ buildings: [{ name: "عمارة A", floors: 2 }], slots: [model, null], firstFloor: 1, perMetreCents: 50_000_00, floorPercent: 0, purpose: "sale" })!;
    await realty.replaceUnits(app.id, p.id, plan.buildings, plan.units, NOW);
    await realty.createProject({ ...EMPTY_PROJECT, appId: app.id, name: "سري", status: "draft", position: 2, sample: false }, NOW);
    const property = { ...EMPTY_UNIT, appId: app.id, projectId: null, buildingId: null, modelId: null, floor: null, purpose: "rent" as const, status: "available" as const, priceCents: 30_000_00, leadId: null, active: true, position: 0, sample: false };
    await realty.createUnit({ ...property, code: "V-1", title: "فيلا الشيخ زايد", type: "فيلا", city: "الشيخ زايد", area: 300, bedrooms: 5, note: "المالك مستعجل" }, NOW);
    await realty.createUnit({ ...property, code: "V-2", title: "مخفية", active: false }, NOW);
  });
  const units = async () => (await get(`/realty/projects/${project}`)).units as { id: number; code: string; status: string; price_cents: number | null }[];

  it("shows published projects and shown properties to anyone, and never the office's own words", async () => {
    const home = await get("/realty/home");
    expect(home.projects).toEqual([expect.objectContaining({ name: "أبراج النيل", cover: "https://y.test/cover", price_from_cents: 6_000_000_00, area: { min: 120, max: 120 }, bedrooms: { min: 3, max: 3 }, units_total: 4, units_available: 4, plan: { down_percent: 10, years: 7, every_months: 3 } })]);
    expect(home.properties.map((u: any) => u.title)).toEqual(["فيلا الشيخ زايد"]);
    expect(home.filters).toMatchObject({ purposes: ["sale", "rent"], types: ["فيلا"], cities: ["الجيزة", "الشيخ زايد"], price: { min_cents: 30_000_00, max_cents: 6_000_000_00 }, bedrooms: 5 });
    const detail = await get(`/realty/projects/${project}`);
    expect(detail).toMatchObject({ picture: { url: "https://y.test/tower", top: 10, bottom: 80 }, buildings: [{ name: "عمارة A", floors: 2 }], models: [{ name: "A", rooms: [{ name: "المعيشة", picture: "https://y.test/pano" }] }] });
    const unit = await get(`/realty/units/${detail.units[0].id}`);
    expect(unit).toMatchObject({ code: "201", area: 120, bedrooms: 3, floor: 2, photos: ["https://y.test/living"], floor_plan: "https://y.test/plan", features: ["جراج"], has_tour: true, project: { name: "أبراج النيل" }, plan: { years: 7 } });
    expect(JSON.stringify([home, detail, unit, await get(`/realty/units/${home.properties[0].id}`)])).not.toMatch(/مستعجل|سري|مخفية|lead/);
    expect((await call("GET", `/realty/projects/${project + 1}`)).status).toBe(404);
    expect((await call("GET", "/realty/units/999999")).status).toBe(404);
  });

  it("searches by words in any spelling, money, rooms and place", async () => {
    const found = async (q: string) => (await get(`/realty/search?${q}`)).items.map((u: any) => u.code);
    expect(await found("q=ابراج 201")).toEqual(["201"]);
    expect(await found("purpose=rent")).toEqual(["V-1"]);
    expect(await found("bedrooms=4")).toEqual(["V-1"]);
    expect(await found("city=الشيخ زايد&type=فيلا")).toEqual(["V-1"]);
    expect(await found("min_cents=100000000&sort=price_high")).toEqual(["201", "101"].sort((a, b) => Number(a) - Number(b)).reverse().sort());
    expect((await found("sort=new"))[0]).toBe("V-1");
    expect(await found("q=مش موجود")).toEqual([]);
    expect(await get("/realty/search?per_page=2&page=2")).toMatchObject({ page: 2, total: 5, total_pages: 3 });
    expect((await call("GET", "/realty/search?sort=x")).status).toBe(400);
  });

  it("says a home is taken without its price or whose it is, and doesn't offer it", async () => {
    const [first] = await units();
    await call("POST", "/me/realty/questions", mona, { unit_id: first!.id, message: "بكام؟" });
    const lead = (await realty.listLeads({ appId: app.id })).items[0]!;
    await moveLead({ store: realty, now: NOW, by: "agent" }, app.id, lead.id, "negotiation");
    expect((await units())[0]).toMatchObject({ id: first!.id, status: "reserved", price_cents: null });
    expect((await get("/realty/search?q=201")).total).toBe(0);
  });

  it("makes everyone who asks a client, once, and tells whoever follows them", async () => {
    const [first] = await units();
    expect((await call("POST", "/me/realty/questions", null, { message: "x" })).status).toBe(401);
    expect((await call("POST", "/me/realty/questions", mona, { message: " " })).status).toBe(400);
    expect((await call("POST", "/me/realty/questions", mona, { message: "x", unit_id: 999 })).status).toBe(404);
    expect((await call("POST", "/me/realty/questions", mona, { message: "فيه جراج؟", unit_id: first!.id })).status).toBe(201);
    await call("POST", "/me/realty/questions", mona, { message: "وإمتى التسليم؟", project_id: project });
    const { items, total } = await realty.listLeads({ appId: app.id });
    expect(total).toBe(1);
    expect(items[0]).toMatchObject({ name: "منى", phone: mona.phone, userId: mona.id, source: "app", agentId: "agent", unitId: first!.id, wish: { projectIds: [project] } });
    expect((await realty.listEvents(app.id, items[0]!.id)).map((e) => [e.kind, e.text])).toEqual([["asked", "أبراج النيل\nوإمتى التسليم؟"], ["created", "201 · أبراج النيل\nفيه جراج؟"]]);
    expect(news.map(([, n]) => n.kind)).toEqual(["lead", "asked"]);
  });

  it("books a visit in a free slot, for one person at a time, and cancels it", async () => {
    const [first] = await units();
    const { days } = await get("/realty/slots");
    expect(days[0]).toMatchObject({ date: "2026-12-28", slots: expect.arrayContaining([{ time: "12:00", at: "2026-12-28T10:00:00.000Z", free: true }]) });
    const ask = { unit_id: first!.id, date: "2026-12-29", time: "11:00", note: "مع العيلة" };
    const made = await call("POST", "/me/realty/viewings", mona, ask);
    expect(made).toMatchObject({ status: 201, body: { what: "201 · أبراج النيل", at: "2026-12-29T09:00:00.000Z", status: "requested", can_cancel: true } });
    expect(await call("POST", "/me/realty/viewings", ali, ask)).toMatchObject({ status: 409, body: { code: "slot_taken" } });
    // A visit that wasn't booked made nobody a client.
    expect((await realty.listLeads({ appId: app.id })).total).toBe(1);
    expect(await call("POST", "/me/realty/viewings", ali, { ...ask, time: "11:30" })).toMatchObject({ body: { code: "slot_unavailable" } });
    expect((await get("/me/realty", mona)).viewings).toHaveLength(1);
    expect((await get("/me/realty", ali)).viewings).toEqual([]);
    expect((await call("POST", `/me/realty/viewings/${made.body.id}/cancel`, ali)).status).toBe(404);
    expect(await call("POST", `/me/realty/viewings/${made.body.id}/cancel`, mona)).toMatchObject({ status: 200, body: { status: "cancelled", can_cancel: false } });
    expect((await call("POST", `/me/realty/viewings/${made.body.id}/cancel`, mona)).status).toBe(409);
    expect((await call("POST", "/me/realty/viewings", ali, ask)).status).toBe(201);
    expect(news.map(([, n]) => n.kind)).toEqual(["viewing", "viewing_cancelled", "viewing"]);
  });

  it("keeps what a person saves", async () => {
    const [first, second] = await units();
    expect((await call("PUT", `/me/realty/saved/${first!.id}`)).status).toBe(401);
    expect((await call("PUT", "/me/realty/saved/99999", mona)).status).toBe(404);
    await call("PUT", `/me/realty/saved/${first!.id}`, mona);
    await call("PUT", `/me/realty/saved/${second!.id}`, mona, null, new Date(NOW.getTime() + 1000));
    expect((await get("/me/realty/saved", mona)).items.map((u: any) => [u.id, u.saved])).toEqual([[second!.id, true], [first!.id, true]]);
    await call("DELETE", `/me/realty/saved/${second!.id}`, mona);
    expect((await get("/me/realty/saved", mona)).items).toHaveLength(1);
    expect((await get("/me/realty/saved", ali)).items).toEqual([]);
  });

  it("shows a contract only to the person with its client's phone, who signs it by their name", async () => {
    // The office wrote the client down by hand: no account yet.
    const { lead } = await realty.createLead({ appId: app.id, userId: null, name: "منى محمد", phone: mona.phone, email: null, source: "phone", stage: "contacted", agentId: "agent", assignedAt: NOW, unitId: null, nextAt: null, firstContactAt: NOW, lastContactAt: NOW, closedAt: null, wish: { purpose: null, budgetMinCents: null, budgetMaxCents: null, bedrooms: null, areaMin: null, city: null, projectIds: [], note: null }, lostReason: null, sample: false }, NOW);
    const deps = { store: realty, now: NOW, by: "agent" };
    const unit = (await realty.listUnits({ appId: app.id, projectId: project })).find((u) => u.priceCents)!;
    const p = (await realty.getProject(app.id, project))!;
    const contract = (await writeContract(deps, lead, unit, { project: p, area: 120 }, startingTerms(unit, p, settings, "2026-12-28")))!;
    expect((await get("/me/realty", mona)).contracts).toEqual([]);
    expect((await call("POST", `/me/realty/contracts/${contract.id}/sign`, mona, { agree: true, name: "منى محمد" })).status).toBe(404);
    await sendContract(deps, contract);
    const [mine] = (await get("/me/realty", mona)).contracts;
    expect(mine).toMatchObject({ number: "C-0001", status: "sent", price_cents: 6_000_000_00, project: "أبراج النيل", payments: expect.any(Array), left_cents: 6_000_000_00 });
    expect(mine.payments).toHaveLength(29);
    expect(JSON.stringify(mine)).not.toMatch(/commission/);
    expect((await get("/me/realty", ali)).contracts).toEqual([]);
    expect((await call("POST", `/me/realty/contracts/${contract.id}/sign`, ali, { agree: true, name: "علي حسن" })).status).toBe(404);
    expect((await call("POST", `/me/realty/contracts/${contract.id}/sign`, mona, { name: "منى محمد" })).status).toBe(400);
    expect(await call("POST", `/me/realty/contracts/${contract.id}/sign`, mona, { agree: true, name: "منى محمد" })).toMatchObject({ status: 200, body: { status: "signed", signed_name: "منى محمد" } });
    expect((await realty.getUnit(app.id, unit.id))!.status).toBe("sold");
    expect(news.at(-1)![1]).toEqual({ kind: "signed", number: "C-0001" });
  });
});
