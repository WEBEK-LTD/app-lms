import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as deals from "@/app/actions/realty-deals";
import { newApp } from "@/lib/app/setup";
import { ownContentSetup } from "@/lib/app/own-content";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, User } from "@/lib/data/types";
import { DEFAULT_REALTY_SETTINGS } from "@/lib/realty/settings";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { periodOf, reportOf } from "@/lib/realty/report";
import { remindRealtyPayments } from "@/lib/realty/reminders";
import { addLead } from "@/lib/realty/leads";
import { EMPTY_UNIT } from "@/lib/realty/units";
import type { RealtyLead, RealtyUnit } from "@/lib/realty/types";

/** 310.6 The office's visits, contracts, payments, commissions and reports: who may do what, and who is told. */

const NOW = new Date("2027-01-10T09:00:00Z");
const told = vi.hoisted(() => [] as unknown[][]);

const state = {} as { store: MemoryStore; realty: RealtyStore; app: App; client: Client; owner: User; member: User | null };

vi.mock("server-only", () => ({}));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/realty/store/server", () => ({ getRealtyStore: async () => state.realty }));
vi.mock("@/lib/admin/audit", async (importOriginal) => ({ ...(await importOriginal<object>()), recordStaffChange: vi.fn(async () => undefined) }));
vi.mock("@/lib/realty/notify", () => ({ tellClient: vi.fn(async (_store: unknown, _app: unknown, to: { userId: number | null }, news: string, about: { what: unknown }) => void told.push([to.userId, news, typeof about.what === "function" ? about.what("ar") : about.what])) }));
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

const TERMS = { price: "3,000,000", down: "300,000", years: "5", every: 3, startsOn: "2027-01-15", commissionPercent: "2.5", terms: "البنود" };

describe("310.6 the office's deals", () => {
  let karim: User, salma: User, lead: RealtyLead, unit: RealtyUnit;
  const as = (member: User | null) => void (state.member = member);
  const app = () => state.app.id;
  const write = async (input: object = TERMS) => {
    const made = await deals.writeRealtyContractAction(lead.id, unit.id, input);
    if (!made.ok) throw new Error(made.reason);
    return made.id;
  };

  beforeEach(async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    told.length = 0;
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
    const settings = { ...DEFAULT_REALTY_SETTINGS, currency: "EGP" as const, timeZone: "Africa/Cairo", leads: { assign: "turns" as const, agents: [karim.id], lateMinutes: 30 } };
    await state.realty.saveSettings(app(), settings, NOW);
    unit = (await state.realty.createUnit({ ...EMPTY_UNIT, appId: app(), projectId: null, buildingId: null, modelId: null, code: "V-1", title: "فيلا النخيل", floor: null, purpose: "sale", status: "available", priceCents: 3_200_000_00, leadId: null, active: true, position: 0, sample: false }, NOW))!;
    lead = (await addLead({ store: state.realty, now: NOW, by: null }, { appId: app(), name: "سارة", phone: "+201000000001", source: "app", userId: 7, unitId: unit.id }, settings, new Set([karim.id]))).lead;
  });
  afterEach(() => void vi.useRealTimers());

  it("writes a visit that is agreed already, and tells whoever is coming", async () => {
    const soon = new Date(NOW.getTime() + 86_400_000).toISOString();
    expect(await deals.addRealtyVisitAction(lead.id, { at: "", unitId: null, projectId: null, note: "" })).toMatchObject({ errors: { at: "date" } });
    expect(await deals.addRealtyVisitAction(lead.id, { at: "2027-01-01T10:00:00Z", unitId: null, projectId: null, note: "" })).toMatchObject({ reason: "visitPast" });
    expect(await deals.addRealtyVisitAction(lead.id, { at: soon, unitId: unit.id, projectId: null, note: "مع العيلة" })).toEqual({ ok: true });
    const [visit] = await state.realty.listViewings({ appId: app() });
    expect(visit).toMatchObject({ status: "confirmed", what: "فيلا النخيل", note: "مع العيلة", userId: 7 });
    expect(told).toEqual([[7, "viewing_confirmed", "فيلا النخيل"]]);
    expect((await state.realty.getLead(app(), lead.id))!.stage).toBe("viewing");
    // It can't have been done before it happens; cancelled, they hear of it.
    expect(await deals.setRealtyVisitAction(visit!.id, "done")).toMatchObject({ reason: "visitAhead" });
    as(salma);
    expect(await deals.setRealtyVisitAction(visit!.id, "cancelled")).toMatchObject({ reason: "gone" });
    as(karim);
    expect(await deals.setRealtyVisitAction(visit!.id, "cancelled")).toEqual({ ok: true });
    expect(told.at(-1)).toEqual([7, "viewing_cancelled", "فيلا النخيل"]);
  });

  it("says after its time whether they came, and nobody is told", async () => {
    await deals.addRealtyVisitAction(lead.id, { at: new Date(NOW.getTime() + 3_600_000).toISOString(), unitId: null, projectId: null, note: "" });
    const [visit] = await state.realty.listViewings({ appId: app() });
    told.length = 0;
    vi.setSystemTime(new Date(NOW.getTime() + 2 * 3_600_000));
    expect(await deals.setRealtyVisitAction(visit!.id, "done")).toEqual({ ok: true });
    expect(await deals.setRealtyVisitAction(visit!.id, "missed")).toMatchObject({ reason: "gone" });
    expect(told).toEqual([]);
  });

  it("checks a contract field by field, and works its payments out to the price", async () => {
    expect(await deals.writeRealtyContractAction(lead.id, unit.id, { ...TERMS, price: "x", startsOn: "2027-02-31", commissionPercent: "200" })).toMatchObject({ errors: { price: "price", startsOn: "date", commissionPercent: "number" } });
    expect(await deals.writeRealtyContractAction(lead.id, unit.id, { ...TERMS, down: "4,000,000" })).toMatchObject({ errors: { down: "number" } });
    const id = await write();
    const payments = await state.realty.listInstalments({ appId: app(), contractId: id });
    expect(payments).toHaveLength(21);
    expect(payments.reduce((n, p) => n + p.amountCents, 0)).toBe(3_000_000_00);
    expect(payments[0]).toMatchObject({ seq: 0, amountCents: 300_000_00, dueOn: "2027-01-15" });
    // The unit has its contract: not a second, for them or anyone.
    expect(await deals.writeRealtyContractAction(lead.id, unit.id, TERMS)).toMatchObject({ reason: "contractUnit" });
    expect((await state.realty.getUnit(app(), unit.id))!.status).toBe("reserved");
  });

  it("is all paid on its first day when it is over no years", async () => {
    const id = await write({ ...TERMS, years: "0", down: "" });
    expect((await state.realty.listInstalments({ appId: app(), contractId: id })).map((p) => p.amountCents)).toEqual([3_000_000_00]);
  });

  it("sends it to the client's app, changes it back to a draft, and signs it on paper", async () => {
    as(karim);
    const id = await write();
    expect(await deals.sendRealtyContractAction(id)).toEqual({ ok: true });
    expect(told).toEqual([[7, "contract_sent", "فيلا النخيل"]]);
    expect(await deals.rewriteRealtyContractAction(id, { ...TERMS, years: "4" })).toEqual({ ok: true });
    expect(await state.realty.getContract(app(), id)).toMatchObject({ status: "draft", sentAt: null, years: 4 });
    expect(await state.realty.listInstalments({ appId: app(), contractId: id })).toHaveLength(17);
    as(salma);
    expect(await deals.signRealtyContractAction(id, "سارة")).toMatchObject({ reason: "gone" });
    as(karim);
    expect(await deals.signRealtyContractAction(id, " ")).toEqual({ ok: true });
    expect(await state.realty.getContract(app(), id)).toMatchObject({ status: "signed", signed: { by: "paper", name: "سارة" } });
    expect((await state.realty.getUnit(app(), unit.id))!.status).toBe("sold");
    expect((await state.realty.getLead(app(), lead.id))!.stage).toBe("won");
    expect(await deals.rewriteRealtyContractAction(id, TERMS)).toMatchObject({ reason: "gone" });
  });

  it("can't send one to a client who never signed in to the app", async () => {
    const other = (await addLead({ store: state.realty, now: NOW, by: null }, { appId: app(), name: "عمر", phone: "+201000000002", source: "phone" }, DEFAULT_REALTY_SETTINGS, new Set())).lead;
    const made = await deals.writeRealtyContractAction(other.id, unit.id, TERMS);
    expect(made).toMatchObject({ ok: true });
    expect(await deals.sendRealtyContractAction((made as { id: number }).id)).toMatchObject({ reason: "contractNoApp" });
    expect(told).toEqual([]);
  });

  it("leaves money received, commissions and a signed contract's end to the office", async () => {
    const id = await write();
    const [first] = await state.realty.listInstalments({ appId: app(), contractId: id });
    expect(await deals.payRealtyInstalmentAction(id, first!.id, true)).toMatchObject({ reason: "gone" });
    await deals.signRealtyContractAction(id, "سارة");
    as(karim);
    for (const reply of [await deals.payRealtyInstalmentAction(id, first!.id, true), await deals.payRealtyCommissionAction(id, true), await deals.cancelRealtyContractAction(id)]) expect(reply).toMatchObject({ reason: "gone" });
    as(null);
    expect(await deals.payRealtyInstalmentAction(id, first!.id, true)).toEqual({ ok: true });
    expect(await deals.payRealtyInstalmentAction(id, first!.id, true)).toMatchObject({ reason: "gone" });
    expect(await deals.payRealtyInstalmentAction(id, 999, true)).toMatchObject({ reason: "gone" });
    expect(await deals.payRealtyCommissionAction(id, true)).toEqual({ ok: true });
    expect((await state.realty.getContract(app(), id))!.commissionPaidAt).toEqual(NOW);
    expect(await deals.cancelRealtyContractAction(id)).toEqual({ ok: true });
  });

  it("tells a client three days before an instalment, once it is signed and until it is paid", async () => {
    const id = await write();
    const run = (day: string) => remindRealtyPayments({ store: state.store, realty: state.realty, now: new Date(`${day}T06:10:00Z`) });
    expect(await run("2027-01-12")).toBe(0);
    await deals.signRealtyContractAction(id, "سارة");
    told.length = 0;
    expect(await run("2027-01-11")).toBe(0);
    expect(await run("2027-01-12")).toBe(1);
    expect(told).toEqual([[7, "payment_due", expect.stringMatching(/^300,000\s.*ج\.م\.‏? · فيلا النخيل$|300,000.* · فيلا النخيل$/)]]);
    const [first] = await state.realty.listInstalments({ appId: app(), contractId: id });
    await deals.payRealtyInstalmentAction(id, first!.id, true);
    expect(await run("2027-01-12")).toBe(0);
  });
});

describe("310.6 the office's reports", () => {
  it("counts a time on the office's own clock", () => {
    // 1 January, 01:00 in Cairo: still December in UTC.
    const now = new Date("2026-12-31T23:00:00Z");
    expect(periodOf("month", now, "Africa/Cairo")).toEqual({ from: new Date("2026-12-31T22:00:00Z"), to: new Date("2027-01-31T22:00:00Z") });
    expect(periodOf("last", now, "Africa/Cairo")).toEqual({ from: new Date("2026-11-30T22:00:00Z"), to: new Date("2026-12-31T22:00:00Z") });
    expect(periodOf("quarter", now, "UTC").from).toEqual(new Date("2026-10-01T00:00:00Z"));
    expect(periodOf("year", new Date("2027-08-05T00:00:00Z"), "UTC")).toEqual({ from: new Date("2027-01-01T00:00:00Z"), to: new Date("2027-09-01T00:00:00Z") });
  });

  it("adds up the same for the office, its sources and its team", () => {
    const report = reportOf(
      [
        { source: "app", stage: "won", agentId: "k", count: 2 },
        { source: "app", stage: "new", agentId: null, count: 3 },
        { source: "ad", stage: "lost", agentId: "s", count: 4 },
      ],
      [{ agentId: "k", priceCents: 100, commissionCents: 2 }, { agentId: "s", priceCents: 500, commissionCents: 10 }],
      [{ viewing: { status: "done" }, agentId: "k" }, { viewing: { status: "missed" }, agentId: "k" }],
    );
    expect(report).toMatchObject({ clients: 9, won: 2, visits: 1, contracts: 2, soldCents: 600, commissionCents: 12 });
    expect(report.sources).toEqual([{ source: "app", clients: 5, won: 2 }, { source: "ad", clients: 4, won: 0 }]);
    expect(report.agents.map((a) => a.agentId)).toEqual(["s", "k", null]);
    for (const key of ["clients", "won", "visits", "contracts", "soldCents", "commissionCents"] as const) expect(report.agents.reduce((n, a) => n + a[key], 0)).toBe(report[key]);
  });
});
