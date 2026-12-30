import { beforeEach, describe, expect, it, vi } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { ownContentSetup } from "@/lib/app/own-content";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, User } from "@/lib/data/types";
import type { OwnerDeps } from "@/lib/owner/http";
import { handleOwner } from "@/lib/owner/service";
import { addLead } from "@/lib/realty/leads";
import { signContract, writeContract } from "@/lib/realty/contract-flow";
import { readReport } from "@/lib/realty/report";
import { DEFAULT_REALTY_SETTINGS, EMPTY_PROJECT } from "@/lib/realty/settings";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import type { RealtyLead, RealtyUnit } from "@/lib/realty/types";
import { EMPTY_UNIT } from "@/lib/realty/units";
import { expectOwnerContract } from "./owner-contract";
import { days, KEY, NOW } from "./helpers";

/** 310.5 The agent's phone: their day and clients, a call and what was said, checked against docs/api/owner.yaml; nobody reads or changes another's client. */

const told = vi.hoisted(() => [] as unknown[][]);
vi.mock("@/lib/realty/notify", () => ({ tellClient: vi.fn(async (_s: unknown, _a: unknown, to: { userId: number | null }, news: string) => void told.push([to.userId, news])) }));

const PASSWORD = "a-long-owner-password";
const MINUTE = 60_000;
type Body = Record<string, never> & Record<string, unknown>;

describe("310.5 the agent's phone", () => {
  let store: MemoryStore, realty: RealtyStore, client: Client, app: App, shop: App, karim: User, salma: User, now: Date, sara: RealtyLead, omar: RealtyLead, unit: RealtyUnit;

  const deps = () => ({ store, realty, now, ip: "203.0.113.4", signingSecret: "test-signing-secret-0123456789abcdef0123456789", encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined }) as unknown as OwnerDeps;
  async function call(method: string, route: string, o: { token: string; params?: Record<string, string | number>; body?: unknown; query?: Record<string, string> }) {
    const params: Record<string, string | number> = { app_id: app.id, ...o.params };
    const result = await handleOwner(deps(), { method, path: route.replace(/\{(\w+)\}/g, (_, n: string) => String(params[n])).split("/").filter(Boolean), query: new URLSearchParams(o.query ?? {}), body: o.body, token: o.token, acceptLanguage: "en" });
    expectOwnerContract(method, route, result);
    return result as { status: number; body: Body };
  }
  async function signIn(email: string) {
    const r = await handleOwner(deps(), { method: "POST", path: ["auth", "sign-in"], query: new URLSearchParams(), body: { email, password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: "1" } }, token: null, acceptLanguage: "en" });
    expect(r.status).toBe(200);
    return (r.body as { access_token: string }).access_token;
  }
  const P = "/apps/{app_id}/realty";
  const names = (list: unknown) => (list as { name: string }[]).map((c) => c.name);

  beforeEach(async () => {
    told.length = 0;
    now = NOW;
    store = new MemoryStore();
    realty = new MemoryRealtyStore();
    const passwordHash = await hashPassword(PASSWORD);
    const made = await registerClient(store, { name: "Hoda", email: "hoda@realty.test", whatsapp: "+201012345678", siteUrl: "", password: null }, NOW);
    client = (await store.getClientById(made.client.id))!;
    await store.updateUser(made.user.id, { passwordHash }, NOW);
    await activateClient(store, { clientId: client.id, plan: "studio_1", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    const base = newApp(client.id, null, NOW, "realty");
    app = { ...base, section: "studio", backend: "hosted", websiteDoneAt: NOW, ...ownContentSetup("realty", base) };
    await store.createApp(app);
    await activateClient(store, { clientId: client.id, appId: app.id, plan: "studio_1", activeUntil: days(30), paymentNote: "" }, KEY, NOW);
    shop = { ...newApp(client.id, null, NOW, "store"), backend: "hosted", websiteDoneAt: NOW, connector: { kind: "catalog" } } as App;
    await store.createApp(shop);
    const member = async (name: string) => {
      const user = await store.createUser({ email: `${name.toLowerCase()}@realty.test`, name, passwordHash, now: NOW });
      await store.saveTeamMember({ clientId: client.id, userId: user.id, role: "staff", areas: ["dashboard", "messages"], appIds: null, addedBy: made.user.id, createdAt: NOW, updatedAt: NOW } as never);
      return user;
    };
    [karim, salma] = [await member("Karim"), await member("Salma")];
    const settings = { ...DEFAULT_REALTY_SETTINGS, currency: "EGP" as const, timeZone: "Africa/Cairo", leads: { assign: "manual" as const, agents: [karim.id, salma.id], lateMinutes: 30 } };
    await realty.saveSettings(app.id, settings, NOW);
    unit = (await realty.createUnit({ ...EMPTY_UNIT, appId: app.id, projectId: null, buildingId: null, modelId: null, code: "V-1", title: "Palm villa", bedrooms: 4, floor: null, purpose: "sale", status: "available", priceCents: 5_000_000_00, leadId: null, active: true, position: 0, sample: false }, NOW))!;
    const add = async (name: string, phone: string, agentId: string, wish = {}) => (await addLead({ store: realty, now: NOW, by: null }, { appId: app.id, name, phone, source: "app", userId: 7, agentId, wish }, settings, new Set())).lead;
    sara = await add("Sara", "+201000000001", karim.id, { bedrooms: 3, budgetMaxCents: 5_200_000_00 });
    omar = await add("Omar", "+201000000002", salma.id);
  });

  it("gives each agent their own day, and the owner everyone's", async () => {
    let [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    let day = (await call("GET", `${P}/day`, { token: agent })).body;
    expect(day).toMatchObject({ everyone: false, counts: { late: 0, visits: 0, due: 0, open: 1 }, late: [], due: [] });
    now = new Date(NOW.getTime() + 31 * MINUTE);
    [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    day = (await call("GET", `${P}/day`, { token: agent })).body;
    expect(names(day.late)).toEqual(["Sara"]);
    expect(day.late).toMatchObject([{ late: true, line: "3 bedrooms", money: expect.stringContaining("5.2 million"), agent: null }]);
    day = (await call("GET", `${P}/day`, { token: owner })).body;
    expect(day.everyone).toBe(true);
    expect(names(day.late).sort()).toEqual(["Omar", "Sara"]);
    // The overview counts the same, for whoever asks.
    const today = (await call("GET", "/apps/{app_id}/today", { token: agent })).body as unknown as { counts: Record<string, number>; needs_you: unknown[] };
    expect(today.counts.realty_clients).toBe(1);
    // No sales it doesn't have: yesterday at the office.
    expect((today as unknown as { morning_brief?: { text: string } }).morning_brief?.text ?? "").not.toMatch(/order|₺/);
    const all = (await call("GET", "/apps/{app_id}/today", { token: owner })).body as unknown as { morning_brief: { text: string } };
    expect(all.morning_brief.text).toBe("Yesterday: new clients 0 · visits made 0 · contracts signed 0");
    expect(today.needs_you).toMatchObject([{ kind: "realty_late", count: 1, title: "1 client nobody has called" }]);
  });

  it("says the feature only for an office, to whoever has its clients", async () => {
    const token = await signIn("karim@realty.test");
    const me = (await handleOwner(deps(), { method: "GET", path: ["me"], query: new URLSearchParams(), body: undefined, token, acceptLanguage: "en" })).body;
    const list = (me as { apps: unknown[] }).apps as { id: string; features: { realty: boolean } }[];
    expect(list.map((a) => [a.id === app.id, a.features.realty])).toEqual(expect.arrayContaining([[true, true], [false, false]]));
    expect(await call("GET", `${P}/day`, { token, params: { app_id: shop.id } })).toMatchObject({ status: 404, body: { code: "not_available" } });
    await store.saveTeamMember({ clientId: client.id, userId: karim.id, role: "staff", areas: ["dashboard", "orders"], appIds: null, addedBy: karim.id, createdAt: NOW, updatedAt: NOW } as never);
    expect((await call("GET", `${P}/day`, { token })).status).toBe(403);
  });

  it("keeps what was said after a call, with when to talk next", async () => {
    const token = await signIn("karim@realty.test");
    const at = { token, params: { lead_id: sara.id } };
    expect((await call("POST", `${P}/clients/{lead_id}/contact`, { ...at, body: { kind: "note" } })).status).toBe(400);
    expect((await call("POST", `${P}/clients/{lead_id}/contact`, { ...at, body: { kind: "call", next_at: "soon" } })).status).toBe(400);
    const next = new Date(NOW.getTime() + 60 * MINUTE).toISOString();
    const { body } = await call("POST", `${P}/clients/{lead_id}/contact`, { ...at, body: { kind: "call", result: "interested", text: "Wants a garden", next_at: next } });
    expect(body).toMatchObject({ stage: "contacted", next_at: next, late: false });
    expect(body.history).toMatchObject([{ kind: "call", line: "Call: Interested", text: "Wants a garden", by: "Karim", next: expect.stringMatching(/^Next: / ) }, { kind: "created" }]);
    expect(names((await call("GET", `${P}/day`, { token })).body.due)).toEqual(["Sara"]);
  });

  it("reserves the unit as the client moves on, and says when another has it", async () => {
    const [token, other] = [await signIn("karim@realty.test"), await signIn("salma@realty.test")];
    const at = { token, params: { lead_id: sara.id } };
    expect((await call("GET", `${P}/clients/{lead_id}`, at)).body).toMatchObject({ unit: null, suits: [{ id: unit.id, over_budget: false }], agents: [], wish: ["3 bedrooms", expect.stringContaining("5,200,000")] });
    await call("POST", `${P}/clients/{lead_id}/unit`, { ...at, body: { unit_id: unit.id } });
    const { body } = await call("POST", `${P}/clients/{lead_id}/stage`, { ...at, body: { stage: "negotiation" } });
    expect(body).toMatchObject({ stage: "negotiation", unit: { status: "reserved", says: "Reserved for them." } });
    expect(await call("POST", `${P}/clients/{lead_id}/unit`, { token: other, params: { lead_id: omar.id }, body: { unit_id: unit.id } })).toMatchObject({ status: 409, body: { message: "Another client has this unit. Choose another one for them." } });
    await call("POST", `${P}/clients/{lead_id}/stage`, { ...at, body: { stage: "lost", reason: "Bought elsewhere" } });
    expect((await realty.getUnit(app.id, unit.id))!.status).toBe("available");
    const lost = (await call("GET", `${P}/clients`, { token, query: { stage: "lost" } })).body;
    expect(names(lost.items)).toEqual(["Sara"]);
    expect(lost.counts).toMatchObject({ lost: 1, new: 0 });
  });

  it("writes a visit and answers one, and the client is told", async () => {
    const token = await signIn("karim@realty.test");
    const at = { token, params: { lead_id: sara.id } };
    const soon = new Date(NOW.getTime() + 60 * MINUTE);
    expect((await call("POST", `${P}/clients/{lead_id}/visits`, { ...at, body: { at: "" } })).status).toBe(400);
    expect((await call("POST", `${P}/clients/{lead_id}/visits`, { ...at, body: { at: new Date(NOW.getTime() - 120 * MINUTE).toISOString() } })).status).toBe(409);
    const { body } = await call("POST", `${P}/clients/{lead_id}/visits`, { ...at, body: { at: soon.toISOString(), unit_id: unit.id } });
    expect(body).toMatchObject({ stage: "viewing", visits: [{ what: "Palm villa", status: "confirmed", answers: ["cancelled"] }] });
    const visit = (body.visits as unknown as { id: number }[])[0]!;
    expect((await call("GET", `${P}/day`, { token })).body).toMatchObject({ visits: [{ client: "Sara" }], due: [] });
    const answer = { token, params: { visit_id: visit.id } };
    expect(await call("POST", `${P}/visits/{visit_id}/status`, { ...answer, body: { status: "done" } })).toMatchObject({ status: 409 });
    now = new Date(soon.getTime() + MINUTE);
    // Its time passed: the first screen asks whether they came, once.
    const asks = (await call("GET", "/apps/{app_id}/today", { token: await signIn("karim@realty.test") })).body as unknown as { needs_you: { kind: string }[] };
    expect(asks.needs_you.map((x) => x.kind)).toEqual(["realty_visits"]);
    expect((await call("POST", `${P}/visits/{visit_id}/status`, { ...answer, token: await signIn("karim@realty.test"), body: { status: "done" } })).body).toMatchObject({ status: "done", answers: [] });
    expect(told).toEqual([[7, "viewing_confirmed"]]);
  });

  it("never opens or changes another agent's client", async () => {
    const token = await signIn("karim@realty.test");
    const at = { token, params: { lead_id: omar.id } };
    expect((await call("GET", `${P}/clients/{lead_id}`, at)).status).toBe(404);
    for (const [path, body] of [["contact", { kind: "note", text: "x" }], ["stage", { stage: "won" }], ["unit", { unit_id: unit.id }], ["agent", { agent_id: karim.id }], ["visits", { at: days(1).toISOString() }]] as const)
      expect((await call("POST", `${P}/clients/{lead_id}/${path}`, { ...at, body })).status, path).toBe(404);
    expect((await realty.getLead(app.id, omar.id))!).toMatchObject({ stage: "new", agentId: salma.id, unitId: null });
    expect(names((await call("GET", `${P}/clients`, { token, query: { q: "Omar", stage: "all" } })).body.items)).toEqual([]);
    // Only whoever sees everyone gives a client to someone.
    expect((await call("POST", `${P}/clients/{lead_id}/agent`, { token, params: { lead_id: sara.id }, body: { agent_id: salma.id } })).status).toBe(403);
    const owner = await signIn("hoda@realty.test");
    const given = (await call("POST", `${P}/clients/{lead_id}/agent`, { token: owner, params: { lead_id: sara.id }, body: { agent_id: salma.id } })).body;
    expect(given).toMatchObject({ agent: "Salma", agents: expect.arrayContaining([{ id: salma.id, name: "Salma", current: true }]) });
  });

  it("adds whoever called, once", async () => {
    const token = await signIn("karim@realty.test");
    const add = (body: object) => call("POST", `${P}/clients`, { token, body });
    expect((await add({ name: "Nour" })).body).toMatchObject({ code: "invalid_request", errors: { phone: "Needed." } });
    expect((await add({ name: "", phone: "01000000003" })).body).toMatchObject({ errors: { name: "Needed." } });
    expect((await add({ name: "Nour", phone: "12" })).body).toMatchObject({ errors: { phone: "This phone number isn't right." } });
    expect(await add({ name: "Nour", phone: "01000000003", note: "Wants a shop" })).toMatchObject({ status: 201, body: { name: "Nour", phone: "+201000000003", source_label: "A call", history: [{ text: "Wants a shop" }] } });
    expect(await add({ name: "Sara A.", phone: "01000000001" })).toMatchObject({ status: 200, body: { id: sara.id } });
    expect(await add({ name: "Omar", phone: "01000000002" })).toMatchObject({ status: 409 });
  });

  it("shows projects, units, contracts, payments and the report as the dashboard counts them", async () => {
    const [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    const project = (name: string, status: "published" | "draft") => realty.createProject({ ...EMPTY_PROJECT, appId: app.id, name, status, city: "Cairo", position: 0, sample: false }, NOW);
    const [nasma, draft] = [await project("Nasma", "published"), await project("Later", "draft")];
    const base = { ...EMPTY_UNIT, appId: app.id, buildingId: null, modelId: null, floor: 7, purpose: "sale" as const, status: "available" as const, priceCents: 3_000_000_00, leadId: null, active: true, position: 0, sample: false };
    const a1 = (await realty.createUnit({ ...base, projectId: nasma.id, code: "A-1", area: 120 }, NOW))!;
    await realty.createUnit({ ...base, projectId: nasma.id, code: "A-2", active: false }, NOW);
    await realty.createUnit({ ...base, projectId: draft.id, code: "B-1" }, NOW);

    // The agent sees what the app shows; the owner, all of it.
    expect((await call("GET", `${P}/projects`, { token: agent })).body).toMatchObject({ items: [{ name: "Nasma", units: { available: 1, reserved: 0 } }], properties: { available: 1 } });
    expect(names((await call("GET", `${P}/projects`, { token: owner })).body.items).sort()).toEqual(["Later", "Nasma"]);
    expect((await call("GET", `${P}/units`, { token: agent, query: { project: String(draft.id) } })).status).toBe(404);
    expect((await call("GET", `${P}/units`, { token: agent, query: { project: "none" } })).body).toMatchObject({ total: 1, items: [{ title: "Palm villa", status_label: "Available" }] });

    // A signed contract: 3,000,000 with 300,000 down (late by now), the rest over 5 years.
    const deps = { store: realty, now: NOW, by: karim.id };
    await call("POST", `${P}/clients/{lead_id}/unit`, { token: agent, params: { lead_id: sara.id }, body: { unit_id: a1.id } });
    const lead = (await realty.getLead(app.id, sara.id))!;
    const today = NOW.toISOString().slice(0, 10);
    const contract = (await writeContract(deps, lead, (await realty.getUnit(app.id, a1.id))!, { project: nasma, area: 120 }, { priceCents: 3_000_000_00, downCents: 300_000_00, years: 5, every: 3, startsOn: today, commissionPercent: 2.5, terms: "Terms" }))!;
    expect(await signContract(deps, contract, { by: "paper", name: null })).toBe("ok");
    const [down] = await realty.listInstalments({ appId: app.id, contractId: contract.id });

    expect((await call("GET", `${P}/units`, { token: agent, query: { status: "sold" } })).body).toMatchObject({ counts: { sold: 1 }, items: [{ code: "A-1", client: { id: sara.id, name: "Sara" } }] });
    // Another agent sees it is sold, never to whom.
    expect((await call("GET", `${P}/units`, { token: await signIn("salma@realty.test"), query: { status: "sold" } })).body).toMatchObject({ items: [{ code: "A-1", client: null }] });

    const list = (await call("GET", `${P}/contracts`, { token: agent })).body;
    expect(list).toMatchObject({ counts: { signed: 1 }, late: null, payments: [{ client: "Sara", late: false, amount: expect.stringContaining("300,000") }], items: [{ client: "Sara", unit: "A-1 · Nasma", price: expect.stringContaining("3,000,000") }] });
    let one = (await call("GET", `${P}/contracts/{contract_id}`, { token: agent, params: { contract_id: contract.id } })).body;
    expect(one).toMatchObject({ paid_percent: 0, left: expect.stringContaining("3,000,000"), commission: { amount: expect.stringContaining("75,000"), paid: false }, lead_id: sara.id });
    expect(one.payments).toHaveLength(21);
    await realty.payInstalment(app.id, down!.id, NOW);
    one = (await call("GET", `${P}/contracts/{contract_id}`, { token: agent, params: { contract_id: contract.id } })).body;
    expect(one).toMatchObject({ paid_percent: 10, paid: expect.stringContaining("300,000"), left: expect.stringContaining("2,700,000") });

    expect((await call("GET", `${P}/contracts/{contract_id}`, { token: await signIn("salma@realty.test"), params: { contract_id: contract.id } })).status).toBe(404);
    expect((await call("GET", `${P}/contracts`, { token: await signIn("salma@realty.test") })).body).toMatchObject({ total: 0, payments: [] });
    expect((await call("GET", `${P}/report`, { token: agent })).status).toBe(403);
    const { report, owed } = await readReport(realty, app.id, "month", NOW, "Africa/Cairo");
    const read = (await call("GET", `${P}/report`, { token: owner })).body;
    expect(read).toMatchObject({ clients: report.clients, visits: report.visits, contracts: 1, sold: expect.stringContaining("3 million"), commissions: [{ agent: "Karim", amount: expect.stringContaining("75,000") }] });
    expect(owed).toHaveLength(1);
  });

  it("adds and changes projects, models, units and properties, for whoever keeps them", async () => {
    const [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    for (const [m, path, params] of [["POST", "projects", {}], ["POST", "units", {}], ["PATCH", "units/{unit_id}", { unit_id: unit.id }], ["DELETE", "units/{unit_id}", { unit_id: unit.id }]] as const) expect((await call(m, `${P}/${path}`, { token: agent, params, body: {} })).status, path).toBe(403);

    expect((await call("POST", `${P}/projects`, { token: owner, body: { name: "" } })).body).toMatchObject({ errors: { name: "Needed." } });
    const made = await call("POST", `${P}/projects`, { token: owner, body: { name: "Nasma", city: "Cairo", features: ["Pool", "Garden"], plan: { down_percent: "10", years: "5", every: 3 }, price: { per_metre: "20,000", floor_percent: "1" } } });
    expect(made).toMatchObject({ status: 201, body: { status: "draft", units: 0, price: { per_metre: "20,000", floor_percent: "1" }, plan: { years: "5" } } });
    expect((await call("POST", `${P}/projects`, { token: owner, body: { name: "X", plan: { down_percent: "200", years: "5", every: 3 }, price: { per_metre: "x", floor_percent: "0" } } })).body.errors).toEqual({ "plan.down_percent": expect.any(String), "price.per_metre": expect.any(String) });
    const at = { token: owner, params: { project_id: made.body.id as unknown as number } };
    // Someone else's picture is refused.
    expect((await call("PATCH", `${P}/projects/{project_id}`, { ...at, body: { photos: ["3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f"] } })).status).toBe(409);
    // Only what is sent changes.
    expect((await call("PATCH", `${P}/projects/{project_id}`, { ...at, body: { city: "Giza" } })).body).toMatchObject({ name: "Nasma", city: "Giza", features: ["Pool", "Garden"] });

    const models = (await call("PUT", `${P}/projects/{project_id}/models`, { ...at, body: { models: [{ name: "A", area: "150", bedrooms: "3" }, { name: "B", area: "٩٠" }] } })).body.models as unknown as { id: number; area: string }[];
    expect(models.map((m) => m.area)).toEqual(["150", "90"]);
    const layout = { buildings: [{ name: "Tower", floors: 3 }], slots: [0, 1], first_floor: 1 };
    expect((await call("POST", `${P}/projects/{project_id}/units`, { ...at, body: layout })).body).toMatchObject({ units: 6, taken: 0, slots: [0, 1], buildings: [{ name: "Tower", floors: 3 }] });
    const homes = await realty.listUnits({ appId: app.id, projectId: at.params.project_id });
    expect(homes.find((u) => u.code === "301")?.priceCents).toBe(150 * 20_000_00 * 1.02);
    // A model left out goes; the other keeps its ID.
    expect((await call("PUT", `${P}/projects/{project_id}/models`, { ...at, body: { models: [models[0]] } })).body.models).toMatchObject([{ id: models[0]!.id }]);

    expect((await call("POST", `${P}/projects/{project_id}/status`, { ...at, body: { status: "published" } })).body.status).toBe("published");
    await realty.moveUnit(app.id, homes[0]!.id, { statuses: ["available"] }, { status: "reserved", leadId: sara.id }, NOW);
    expect(await call("POST", `${P}/projects/{project_id}/units`, { ...at, body: layout })).toMatchObject({ status: 409 });
    expect(await call("DELETE", `${P}/projects/{project_id}`, at)).toMatchObject({ status: 409, body: { message: "A unit is reserved for a client. Free it first." } });

    // A property by itself.
    const home = await call("POST", `${P}/units`, { token: owner, body: { code: "R-1", title: "Garden villa", price: "4,500,000", area: "300", active: true } });
    expect(home).toMatchObject({ status: 201, body: { project_id: null, price: "4,500,000", status: "available" } });
    const h = { token: owner, params: { unit_id: home.body.id as unknown as number } };
    expect((await call("PATCH", `${P}/units/{unit_id}`, { ...h, body: { price: "4,200,000", held: true } })).body).toMatchObject({ title: "Garden villa", price: "4,200,000", held: true, status: "held" });
    expect((await call("PATCH", `${P}/units/{unit_id}`, { ...h, body: { code: "V-1" } })).body).toMatchObject({ errors: { code: "This number is already used." } });
    expect((await call("DELETE", `${P}/units/{unit_id}`, h)).status).toBe(204);
    expect((await call("DELETE", `${P}/units/{unit_id}`, { token: owner, params: { unit_id: homes[0]!.id } })).status).toBe(409);
  });

  it("changes a client, and only the office deletes one", async () => {
    const [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    const at = { token: agent, params: { lead_id: sara.id } };
    expect((await call("GET", `${P}/clients/{lead_id}/form`, at)).body).toMatchObject({ name: "Sara", can_delete: false, wish: { bedrooms: "3", budget_max: "5,200,000" } });
    expect((await call("PATCH", `${P}/clients/{lead_id}`, { ...at, body: { name: "Sara Adel", wish: { city: "Zayed" } } })).body).toMatchObject({ name: "Sara Adel", phone: "+201000000001" });
    expect((await realty.getLead(app.id, sara.id))!.wish).toMatchObject({ bedrooms: 3, city: "Zayed", budgetMaxCents: 5_200_000_00 });
    expect((await call("PATCH", `${P}/clients/{lead_id}`, { ...at, body: { phone: "12" } })).body).toMatchObject({ errors: { phone: "This phone number isn't right." } });
    expect((await call("DELETE", `${P}/clients/{lead_id}`, at)).status).toBe(403);
    expect((await call("DELETE", `${P}/clients/{lead_id}`, { ...at, token: owner })).status).toBe(204);
    expect(await realty.getLead(app.id, sara.id)).toBeNull();
  });

  it("writes a contract, sends it, has it signed and marks the money, by who may", async () => {
    const [owner, agent] = [await signIn("hoda@realty.test"), await signIn("karim@realty.test")];
    const at = { token: agent, params: { lead_id: sara.id } };
    expect((await call("GET", `${P}/clients/{lead_id}/contract`, at)).status).toBe(409);
    expect((await call("POST", `${P}/clients/{lead_id}/unit`, { ...at, body: { unit_id: unit.id } })).body.can_write_contract).toBe(true);
    expect((await call("GET", `${P}/clients/{lead_id}/contract`, at)).body).toMatchObject({ price: "5,000,000", currency: "EGP" });
    expect((await call("POST", `${P}/clients/{lead_id}/contract`, { ...at, body: { price: "4,800,000", down: "5,000,000" } })).body).toMatchObject({ code: "invalid_request", errors: { down: expect.any(String) } });
    const made = await call("POST", `${P}/clients/{lead_id}/contract`, { ...at, body: { price: "4,800,000", down: "800,000", years: "4", every: 3 } });
    expect(made).toMatchObject({ status: 201, body: { status: "draft", can: ["edit", "sign", "cancel", "send"] } });
    expect((await call("GET", `${P}/clients/{lead_id}`, at)).body.can_write_contract).toBe(false);
    const c = { token: agent, params: { contract_id: made.body.id as unknown as number } };
    expect((await call("PATCH", `${P}/contracts/{contract_id}`, { ...c, body: { down: "600,000" } })).body.price).toContain("4,800,000");
    expect((await call("GET", `${P}/contracts/{contract_id}/form`, c)).body).toMatchObject({ down: "600,000", years: "4" });
    const step = (token: string, what: string) => call("POST", `${P}/contracts/{contract_id}/step`, { ...c, token, body: { do: what } });
    expect((await step(agent, "send")).body.status).toBe("sent");
    expect(told).toEqual([[7, "contract_sent"]]);
    const signed = (await step(agent, "sign")).body as unknown as { status: string; can: string[]; payments: { id: number }[] };
    expect(signed).toMatchObject({ status: "signed", can: [] });
    // Money, and taking back a signed one, are the office's.
    const pay = (token: string, paid: boolean) => call("POST", `${P}/contracts/{contract_id}/payments/{payment_id}`, { token, params: { ...c.params, payment_id: signed.payments[0]!.id }, body: { paid } });
    for (const what of ["cancel", "commission_paid"]) expect((await step(agent, what)).status, what).toBe(403);
    expect((await pay(agent, true)).status).toBe(403);
    expect((await pay(owner, true)).body).toMatchObject({ paid: expect.stringContaining("600,000"), can: ["cancel", "pay", "commission_paid"] });
    expect((await pay(owner, true)).status).toBe(200);
    expect((await pay(owner, false)).body.paid_percent).toBe(0);
    expect((await step(owner, "commission_paid")).body).toMatchObject({ commission: { paid: true } });
    expect((await step(owner, "cancel")).body).toMatchObject({ status: "cancelled", can: [] });
  });
});
