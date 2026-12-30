import { beforeEach, describe, expect, it, vi } from "vitest";
import * as actions from "@/app/actions/realty";
import { newApp } from "@/lib/app/setup";
import { ownContentSetup } from "@/lib/app/own-content";
import { copyApp } from "@/lib/apps/copy";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, User } from "@/lib/data/types";
import { DEFAULT_REALTY_SETTINGS } from "@/lib/realty/settings";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { appTypeOn } from "@/lib/switches";
import { NOW } from "./helpers";

/** 310.3 The office's desk: its actions, who may do them, and what a team member sees. */

const state = {} as { store: MemoryStore; realty: RealtyStore; app: App; client: Client; owner: User; member: User | null };

vi.mock("server-only", () => ({}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/realty/store/server", () => ({ getRealtyStore: async () => state.realty }));
vi.mock("@/lib/admin/audit", async (importOriginal) => ({ ...(await importOriginal<object>()), recordStaffChange: vi.fn(async () => undefined) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect ${url}`);
  },
}));
vi.mock("@/lib/auth/session", async () => {
  const { teamCan, OWNER_ACCESS } = await vi.importActual<typeof import("@/lib/team/permissions")>("@/lib/team/permissions");
  const { memberAccess } = await vi.importActual<typeof import("@/lib/team/service")>("@/lib/team/service");
  const can = (c: { access: Parameters<typeof teamCan>[0]; app: App }, p: Parameters<typeof teamCan>[1]) => teamCan(c.access, p, c.app.id);
  return {
    contextCan: can,
    mayUseDashboard: () => true,
    clientFor: async (permission: Parameters<typeof teamCan>[1]) => {
      const row = state.member ? await state.store.getTeamMember(state.client.id, state.member.id) : null;
      const context = { user: state.owner, member: state.member, staff: null, client: state.client, app: state.app, access: row ? memberAccess(row) : OWNER_ACCESS };
      if (!can(context, permission)) throw new Error("redirect denied");
      return context;
    },
  };
});

const PROJECT = { name: "أبراج النيل", city: "الجيزة", address: "", lat: "", lng: "", handover: "2028-06", description: "", features: ["حمام سباحة", "", "حمام سباحة"], photos: [] as string[], video: "", view: "photos", picture: null as string | null, bands: null, plan: { downPercent: "١٠", years: "7", every: 3 }, price: { perMetreCents: "45,000", floorPercent: "1.5" } };
const LEAD = { name: "منى", phone: "01012345678", email: "", source: "phone" };
const WISH = { purpose: "", budgetMin: "", budgetMax: "", bedrooms: "", areaMin: "", city: "", projectIds: [], note: "" };
const ok = async <T,>(reply: Promise<actions.RealtyReply<T & object>>) => {
  const r = await reply;
  if (!r.ok) throw new Error(`${r.reason} ${JSON.stringify(r.errors)}`);
  return r;
};

describe("310 the office's desk", () => {
  let karim: User, salma: User;
  beforeEach(async () => {
    state.store = new MemoryStore();
    state.realty = new MemoryRealtyStore();
    state.member = null;
    const user = (name: string) => state.store.createUser({ email: `${name}@realty.test`, name, passwordHash: null, now: NOW });
    state.owner = await user("Hoda");
    state.client = await state.store.createClient({ userId: state.owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
    const base = newApp(state.client.id, null, NOW, "realty");
    state.app = { ...base, section: "studio", backend: "hosted", ...ownContentSetup("realty", base) };
    await state.store.createApp(state.app);
    [karim, salma] = [await user("Karim"), await user("Salma")];
    for (const m of [karim, salma]) await state.store.saveTeamMember({ clientId: state.client.id, userId: m.id, role: "staff", areas: ["messages"], appIds: null, addedBy: state.owner.id, createdAt: NOW, updatedAt: NOW } as never);
    await state.realty.saveSettings(state.app.id, { ...DEFAULT_REALTY_SETTINGS, currency: "EGP", leads: { assign: "turns", agents: [karim.id, salma.id], lateMinutes: 30 } }, NOW);
  });

  const made = async () => {
    const { id } = await ok(actions.saveRealtyProjectAction(null, PROJECT));
    const { models } = await ok(actions.saveRealtyModelsAction(id, [{ id: null, name: "A", area: "120", bedrooms: "3", bathrooms: "", description: "", photos: [], floorPlan: null, rooms: [] }]));
    await ok(actions.buildRealtyUnitsAction(id, { buildings: [{ name: "عمارة A", floors: 3 }], slots: [0, null], firstFloor: 1, purpose: "sale" }));
    return { id, models };
  };

  it("makes a project from the wizard's steps, and says what is wrong field by field", async () => {
    const { id } = await made();
    expect(await state.realty.getProject(state.app.id, id)).toMatchObject({ status: "draft", features: ["حمام سباحة"], plan: { downPercent: 10, years: 7, every: 3 }, price: { perMetreCents: 45_000_00, floorPercent: 1.5 } });
    const units = await state.realty.listUnits({ appId: state.app.id, projectId: id });
    expect(units.map((u) => [u.code, u.priceCents])).toEqual([["301", 5_562_000_00], ["302", null], ["201", 5_481_000_00], ["202", null], ["101", 5_400_000_00], ["102", null]]);
    expect(await actions.saveRealtyProjectAction(id, { ...PROJECT, name: " ", plan: { downPercent: "120", years: "", every: 3 }, price: { perMetreCents: "كتير", floorPercent: "1" } })).toEqual({ ok: false, reason: "check", errors: { name: "required", "plan.downPercent": "number", "plan.years": "number", "price.perMetreCents": "price" } });
    expect(await actions.saveRealtyModelsAction(id, [{ id: null, name: "A", area: "", bedrooms: "x", bathrooms: "", description: "", photos: [], floorPlan: null, rooms: [] }])).toEqual({ ok: false, reason: "check", errors: { "0.area": "number", "0.bedrooms": "number" } });
  });

  it("never takes another account's picture", async () => {
    const mine = crypto.randomUUID(), theirs = crypto.randomUUID();
    const other = await state.store.createClient({ userId: karim.id, whatsapp: "+201012345679", siteUrl: "", now: NOW });
    for (const [id, clientId] of [[mine, state.client.id], [theirs, other.id]] as const) await state.store.createAsset({ id, clientId, kind: "product_image", blobKey: id, contentType: "image/png", size: 1, createdAt: NOW });
    expect((await actions.saveRealtyProjectAction(null, { ...PROJECT, photos: [mine] })).ok).toBe(true);
    expect(await actions.saveRealtyProjectAction(null, { ...PROJECT, photos: [mine, theirs] })).toMatchObject({ ok: false, reason: "photo" });
    expect(await actions.saveRealtyProjectAction(null, { ...PROJECT, picture: theirs })).toMatchObject({ ok: false, reason: "photo" });
  });

  it("keeps a client's unit theirs: no rebuilding, no deleting, no holding", async () => {
    const { id } = await made();
    const [unit] = await state.realty.listUnits({ appId: state.app.id, projectId: id });
    const lead = await ok(actions.addRealtyLeadAction(LEAD, ""));
    await ok(actions.chooseRealtyUnitAction(lead.id, unit!.id));
    await ok(actions.moveRealtyLeadAction(lead.id, "negotiation"));
    expect(await actions.buildRealtyUnitsAction(id, { buildings: [{ name: "A", floors: 1 }], slots: [null], firstFloor: 1, purpose: "sale" })).toMatchObject({ reason: "unitsTaken" });
    expect(await actions.deleteRealtyUnitAction(unit!.id)).toMatchObject({ reason: "unitTaken" });
    expect(await actions.deleteRealtyProjectAction(id)).toMatchObject({ reason: "unitsReserved" });
    const second = await ok(actions.addRealtyLeadAction({ ...LEAD, phone: "01112345678" }, ""));
    await ok(actions.moveRealtyLeadAction(second.id, "negotiation"));
    expect(await actions.chooseRealtyUnitAction(second.id, unit!.id)).toMatchObject({ reason: "unitGone" });
  });

  it("gives clients in turns, and shows a team member only their own", async () => {
    const first = await ok(actions.addRealtyLeadAction(LEAD, "3 غرف"));
    const second = await ok(actions.addRealtyLeadAction({ ...LEAD, phone: "01112345678" }, ""));
    expect((await state.realty.getLead(state.app.id, first.id))!.agentId).toBe(karim.id);
    expect((await state.realty.getLead(state.app.id, second.id))!.agentId).toBe(salma.id);
    state.member = karim;
    await ok(actions.logRealtyContactAction(first.id, { kind: "call", result: "interested", text: "", nextAt: "2026-10-13T09:00:00Z" }));
    expect(await state.realty.getLead(state.app.id, first.id)).toMatchObject({ stage: "contacted", nextAt: new Date("2026-10-13T09:00:00Z") });
    // Another's client isn't there for them, whatever they try.
    for (const reply of [actions.moveRealtyLeadAction(second.id, "won"), actions.logRealtyContactAction(second.id, { kind: "note", result: null, text: "x", nextAt: undefined }), actions.saveRealtyLeadAction(second.id, LEAD, WISH), actions.chooseRealtyUnitAction(second.id, null), actions.deleteRealtyLeadAction(first.id), actions.assignRealtyLeadAction(first.id, salma.id)]) expect(await reply).toMatchObject({ ok: false, reason: "gone" });
    // Someone they bring is theirs; someone else's client asking again isn't opened to them.
    const brought = await ok(actions.addRealtyLeadAction({ ...LEAD, phone: "01212345678" }, ""));
    expect((await state.realty.getLead(state.app.id, brought.id))!.agentId).toBe(karim.id);
    expect(await actions.addRealtyLeadAction({ ...LEAD, phone: "01112345678" }, "تاني")).toEqual({ ok: false, reason: "anotherAgent" });
    await expect(actions.saveRealtyProjectAction(null, PROJECT)).rejects.toThrow("redirect denied");
    await expect(actions.saveRealtySettingsAction({})).rejects.toThrow("redirect denied");
  });

  it("brings clients from a file, once each, however many there are", async () => {
    const lines = ["الاسم,الموبايل", ...Array.from({ length: 230 }, (_, i) => `عميل ${i},010${String(10_000_000 + i)}`), "مكرر,01010000000", "غلط,12"];
    const file = () => {
      const form = new FormData();
      form.set("file", new File([lines.join("\n")], "c.csv"));
      return form;
    };
    expect(await actions.importRealtyLeadsAction(false, 0, file())).toMatchObject({ ok: true, created: 231, errors: [{ line: 233, problem: "phone" }], next: null });
    expect((await state.realty.listLeads({ appId: state.app.id })).total).toBe(0);
    let from: number | null = 0;
    let created = 0;
    for (let turn = 0; from !== null && turn < 9; turn += 1) {
      const r: Awaited<ReturnType<typeof ok<{ created: number; next: number | null }>>> = await ok(actions.importRealtyLeadsAction(true, from, file()));
      created += r.created;
      from = r.next;
    }
    expect(created).toBe(230);
    expect((await state.realty.listLeads({ appId: state.app.id })).total).toBe(230);
  });

  it("saves the office's settings, with someone for new clients to go to", async () => {
    const input = { ...DEFAULT_REALTY_SETTINGS, currency: "EGP", name: "", address: "", city: "", phone: "01012345678", whatsapp: "", email: "", leads: { assign: "turns", agents: ["stranger"], lateMinutes: "20" }, contracts: { terms: "", commissionPercent: "2.5" } };
    expect(await actions.saveRealtySettingsAction(input)).toEqual({ ok: false, reason: "check", errors: { "leads.agents": "required" } });
    await ok(actions.saveRealtySettingsAction({ ...input, leads: { ...input.leads, agents: [karim.id, "stranger"] } }));
    expect(await state.realty.getSettings(state.app.id)).toMatchObject({ phone: "+201012345678", leads: { agents: [karim.id], lateMinutes: 20 } });
  });

  it("copies the projects to a new app with every unit free, and never the clients", async () => {
    const { id } = await made();
    const [unit] = await state.realty.listUnits({ appId: state.app.id, projectId: id });
    const lead = await ok(actions.addRealtyLeadAction(LEAD, ""));
    await ok(actions.chooseRealtyUnitAction(lead.id, unit!.id));
    await ok(actions.moveRealtyLeadAction(lead.id, "won"));
    const { app, copied } = await copyApp({ store: state.store, now: NOW, copyBlob: null, media: null, realty: state.realty }, state.app, { clientId: state.client.id, name: "Copy" });
    expect(copied).toMatchObject({ realty_settings: 1, realty_projects: 1, realty_buildings: 1, realty_models: 1, realty_units: 6 });
    const [project] = await state.realty.listProjects(app.id);
    const units = await state.realty.listUnits({ appId: app.id });
    const [model] = await state.realty.listModels(app.id, project!.id);
    const [building] = await state.realty.listBuildings(app.id, project!.id);
    expect(units.every((u) => u.status === "available" && u.leadId === null && u.projectId === project!.id && u.buildingId === building!.id)).toBe(true);
    expect(units[0]).toMatchObject({ code: "301", modelId: model!.id });
    expect((await state.realty.listLeads({ appId: app.id })).total).toBe(0);
    expect((await state.realty.getSettings(app.id))!.leads.agents).toEqual([]);
  });

  it("is on, as the other types, until the team turns it off (310.8)", () => {
    expect(appTypeOn(null, "realty")).toBe(true);
  });
});
