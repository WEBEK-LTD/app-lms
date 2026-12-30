import { beforeEach, describe, expect, it } from "vitest";
import { addLead, chooseUnit, logContact, moveLead, removeLead } from "@/lib/realty/leads";
import { paymentsOf } from "@/lib/realty/contracts";
import { cancelContract, sendContract, signContract, writeContract } from "@/lib/realty/contract-flow";
import { bookViewing, setViewing } from "@/lib/realty/viewings";
import { DEFAULT_REALTY_SETTINGS, EMPTY_PROJECT } from "@/lib/realty/settings";
import type { RealtyStore } from "@/lib/realty/store";
import type { RealtyProject, RealtyUnitInput } from "@/lib/realty/types";
import { EMPTY_UNIT, planUnits } from "@/lib/realty/units";

/** 310 What the real estate company's store promises, the same in memory and on MySQL. `ids`: two apps and two team members. */
export function realtyStoreSuite(name: string, setup: () => Promise<{ store: RealtyStore; app: string; other: string; agents: [string, string]; user: () => Promise<number> }>) {
  describe(name, () => {
    const now = new Date("2026-12-29T09:00:00.123Z");
    const later = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
    let store: RealtyStore, app: string, other: string, agents: [string, string], project: RealtyProject, user: () => Promise<number>;
    const property = (over: Partial<RealtyUnitInput> = {}): RealtyUnitInput => ({ ...EMPTY_UNIT, appId: app, projectId: null, buildingId: null, modelId: null, code: "V-1", floor: null, purpose: "sale", status: "available", priceCents: 9_000_000_00, leadId: null, active: true, position: 0, sample: false, title: "فيلا ١٠٠٪_النخيل", city: "القاهرة", ...over });
    const deps = (at = now) => ({ store, now: at, by: agents[0] });
    const lead = (phone: string | null, over = {}) => addLead(deps(), { appId: app, name: "سارة", phone, source: "phone", ...over }, { ...DEFAULT_REALTY_SETTINGS, leads: { assign: "turns", agents, lateMinutes: 30 } }, new Set(agents));

    beforeEach(async () => {
      ({ store, app, other, agents, user } = await setup());
      project = await store.createProject({ ...EMPTY_PROJECT, appId: app, name: "أبراج النيل", status: "draft", position: 0, sample: false }, now);
    });
    const fill = async () => {
      const model = await store.createModel({ appId: app, projectId: project.id, name: "A", position: 0, area: 120, bedrooms: 3, bathrooms: 2, description: null, photos: [], floorPlan: null, rooms: [] });
      const plan = planUnits({ buildings: [{ name: "عمارة A", floors: 3 }, { name: "عمارة B", floors: 2 }], slots: [model, null], firstFloor: 1, perMetreCents: 50_000_00, floorPercent: 1, purpose: "sale" })!;
      expect(await store.replaceUnits(app, project.id, plan.buildings, plan.units, now)).toEqual({ ok: true, count: 10 });
      return { model, plan };
    };

    it("keeps settings, projects and models, each app its own", async () => {
      expect(await store.getSettings(app)).toBeNull();
      await store.saveSettings(app, DEFAULT_REALTY_SETTINGS, now);
      await store.saveSettings(app, { ...DEFAULT_REALTY_SETTINGS, currency: "EGP" }, now);
      expect((await store.getSettings(app))?.currency).toBe("EGP");
      await store.updateProject(app, project.id, { city: "الجيزة", status: "published" }, later(1));
      await store.updateProject(other, project.id, { city: "x" }, later(1));
      expect(await store.getProject(app, project.id)).toMatchObject({ name: "أبراج النيل", city: "الجيزة", status: "published", features: [], updatedAt: later(1) });
      expect(await store.getProject(other, project.id)).toBeNull();
      const { model } = await fill();
      await store.updateModel(app, model.id, { area: 130 });
      expect((await store.listModels(app, project.id))[0]).toMatchObject({ name: "A", area: 130, bedrooms: 3 });
      await store.deleteModel(app, model.id);
      expect((await store.listUnits({ appId: app, projectId: project.id })).every((u) => u.modelId === null)).toBe(true);
      await store.deleteProject(app, project.id);
      expect(await store.listUnits({ appId: app })).toEqual([]);
    });

    it("builds a project's units, by building and from the top storey, and never over a client's", async () => {
      await fill();
      const units = await store.listUnits({ appId: app, projectId: project.id });
      expect(units.map((u) => u.code)).toEqual(["A-301", "A-302", "A-201", "A-202", "A-101", "A-102", "B-201", "B-202", "B-101", "B-102"]);
      expect(units[0]!.priceCents).toBe(120 * 50_000_00 * 1.02);
      const { lead: l } = await lead("+201000000001", { unitId: units[0]!.id });
      expect((await moveLead(deps(), app, l.id, "negotiation")).ok).toBe(true);
      expect(await store.replaceUnits(app, project.id, [], [], now)).toEqual({ ok: false, reason: "taken" });
      expect(await store.listUnits({ appId: app, projectId: project.id })).toHaveLength(10);
      expect(await store.listBuildings(app, project.id)).toHaveLength(2);
      expect(await store.countUnits(app)).toEqual(expect.arrayContaining([{ projectId: project.id, status: "reserved", count: 1 }, { projectId: project.id, status: "available", count: 9 }]));
      expect(await store.deleteUnit(app, units[0]!.id)).toBe(false);
      expect(await store.deleteUnit(other, units[1]!.id)).toBe(false);
      expect(await store.deleteUnit(app, units[1]!.id)).toBe(true);
    });

    it("merges a file's units without touching a client's status", async () => {
      await fill();
      const units = await store.listUnits({ appId: app, projectId: project.id });
      const mine = units[0]!;
      const { lead: l } = await lead("+201000000001", { unitId: mine.id });
      await moveLead(deps(), app, l.id, "negotiation");
      const input = (u: (typeof units)[number], over: Partial<RealtyUnitInput>) => ({ ...EMPTY_UNIT, buildingId: u.buildingId, modelId: u.modelId, code: u.code, floor: u.floor, purpose: u.purpose, status: u.status, priceCents: u.priceCents, leadId: null, active: true, position: u.position, sample: false, building: null, ...over });
      expect(await store.mergeUnits(app, project.id, [{ name: "C", floors: 1, position: 2 }], [input(mine, { priceCents: 1_00, status: "available" }), input(units[1]!, { status: "sold", note: "قديم" }), { ...input(units[1]!, { code: "C-101", floor: 1 }), building: 0 }], later(5))).toEqual({ created: 1, updated: 2 });
      expect(await store.getUnit(app, mine.id)).toMatchObject({ status: "reserved", leadId: l.id, priceCents: 1_00, area: null });
      expect(await store.getUnit(app, units[1]!.id)).toMatchObject({ status: "sold", note: "قديم" });
      expect((await store.listUnits({ appId: app, projectId: project.id, search: "c-1" }))[0]).toMatchObject({ code: "C-101", status: "available" });
      expect(await store.listUnits({ appId: app, projectId: project.id })).toHaveLength(11);
    });

    it("keeps a number once in its project, and among the properties outside projects", async () => {
      const first = (await store.createUnit(property(), now))!;
      expect(await store.createUnit(property({ code: "v-1" }), now)).toBeNull();
      const second = (await store.createUnit(property({ code: "V-2", title: "شقة" }), now))!;
      expect(await store.updateUnit(app, second.id, { code: "V-1" }, now)).toBe(false);
      expect(await store.updateUnit(app, second.id, { code: "V-2", city: "الإسكندرية" }, now)).toBe(true);
      expect(await store.createUnit(property({ projectId: project.id }), now)).not.toBeNull();
      expect(await store.createUnit(property({ projectId: project.id }), now)).toBeNull();
      expect((await store.listUnits({ appId: app, projectId: null })).map((u) => u.id)).toEqual([first.id, second.id]);
      expect((await store.listUnits({ appId: app, search: "٪_النخيل" })).length).toBe(2);
      expect((await store.listUnits({ appId: app, search: "الإسكندرية" })).map((u) => u.id)).toEqual([second.id]);
      expect(await store.getUnit(other, first.id)).toBeNull();
    });

    it("gives a unit to one of two clients at once, and frees it with them", async () => {
      const unit = (await store.createUnit(property(), now))!;
      const [a, b] = [(await lead("+201000000001", { unitId: unit.id })).lead, (await lead("+201000000002", { unitId: unit.id })).lead];
      const both = await Promise.all([moveLead(deps(), app, a.id, "negotiation"), moveLead(deps(), app, b.id, "negotiation")]);
      expect(both.filter((r) => r.ok)).toHaveLength(1);
      const [winner, loser] = both[0]!.ok ? [a, b] : [b, a];
      expect((await store.getLead(app, loser.id))!.stage).toBe("new");
      expect((await moveLead(deps(), app, winner.id, "won")).ok).toBe(true);
      expect(await store.getUnit(app, unit.id)).toMatchObject({ status: "sold", leadId: winner.id });
      expect((await store.getLead(app, winner.id))!.closedAt).toEqual(now);
      expect((await moveLead(deps(), app, winner.id, "lost", { lostReason: " سافر " })).ok).toBe(true);
      expect(await store.getUnit(app, unit.id)).toMatchObject({ status: "available", leadId: null });
      expect((await store.getLead(app, winner.id))!.lostReason).toBe("سافر");
      expect((await moveLead(deps(), app, loser.id, "negotiation")).ok).toBe(true);
      const next = (await store.createUnit(property({ code: "V-2" }), now))!;
      expect((await chooseUnit(deps(), app, loser.id, next.id)).ok).toBe(true);
      expect((await store.getUnit(app, unit.id))!.status).toBe("available");
      expect((await store.getUnit(app, next.id))!.status).toBe("reserved");
      expect((await store.listEvents(app, loser.id)).map((e) => e.kind)).toEqual(["unit", "stage", "created"]);
      await removeLead(deps(), app, loser.id);
      expect((await store.getUnit(app, next.id))!.status).toBe("available");
      expect(await store.listEvents(app, loser.id)).toEqual([]);
    });

    it("answers the open client with the same phone, one at a time, and takes turns", async () => {
      const many = await Promise.all([lead("+201000000001"), lead("+201000000001"), lead("+201000000001")]);
      expect(many.filter((r) => !r.existed)).toHaveLength(1);
      expect(new Set(many.map((r) => r.lead.id)).size).toBe(1);
      const first = many.find((r) => !r.existed)!.lead;
      expect(first.agentId).toBe(agents[0]);
      expect((await lead("+201000000002")).lead.agentId).toBe(agents[1]);
      expect(await store.agentLoads(app, agents)).toEqual([{ agentId: agents[0], open: 1, lastAssignedAt: now }, { agentId: agents[1], open: 1, lastAssignedAt: now }]);
      await moveLead(deps(), app, first.id, "lost");
      expect((await lead("+201000000001")).existed).toBe(false);
      expect((await lead(null)).existed).toBe(false);
      expect((await lead(null)).existed).toBe(false);
    });

    it("finds clients, counts them, and knows who is late and who is due", async () => {
      const a = (await lead("+201000000001", { name: "100%_منى" })).lead;
      const b = (await lead("+201000000002", { name: "Omar", source: "app" })).lead;
      const ids = async (over = {}) => (await store.listLeads({ appId: app, ...over })).items.map((l) => l.id);
      expect(await ids({ search: "%_من" })).toEqual([a.id]);
      expect(await ids({ search: "00 0002" })).toEqual([b.id]);
      expect(await ids({ source: "app" })).toEqual([b.id]);
      expect(await ids({ stages: [] })).toEqual([]);
      expect(await store.countLate(app, later(31))).toBe(2);
      expect((await logContact(deps(later(10)), app, a.id, { kind: "call", result: "no_answer", nextAt: later(60) })).ok).toBe(true);
      expect(await store.countLate(app, later(31))).toBe(1);
      expect(await store.getLead(app, a.id)).toMatchObject({ stage: "new", firstContactAt: later(10), nextAt: later(60) });
      await logContact(deps(later(20)), app, b.id, { kind: "whatsapp", text: "بعت الصور", nextAt: later(30) });
      expect(await store.getLead(app, b.id)).toMatchObject({ stage: "contacted" });
      expect(await ids({ dueBy: later(60) })).toEqual([b.id, a.id]);
      expect(await ids({ dueBy: later(59) })).toEqual([b.id]);
      expect(await store.countLeads(app)).toEqual({ new: 1, contacted: 1, viewing: 0, negotiation: 0, won: 0, lost: 0 });
      expect((await store.countLeads(app, a.agentId)).new).toBe(1);
      expect(await store.listLeads({ appId: app, page: 2, perPage: 1 })).toMatchObject({ total: 2, items: [{ id: a.id }] });
      expect((await store.listLeads({ appId: other })).total).toBe(0);
      expect(await store.updateLead(other, a.id, { name: "x" }, now)).toBeNull();
    });

    it("takes as many visits in a slot as the office can, and as many from a person as they may ask", async () => {
      const unit = (await store.createUnit(property(), now))!;
      const settings = { ...DEFAULT_REALTY_SETTINGS, viewings: { ...DEFAULT_REALTY_SETTINGS.viewings, atOnce: 2 } };
      const app_ = { ...deps(), by: null };
      const [u1, u2, u3] = [await user(), await user(), await user()];
      const people = [await lead("+201000000001", { userId: u1 }), await lead("+201000000002", { userId: u2 }), await lead("+201000000003", { userId: u3 })].map((r) => r.lead);
      const at = later(600);
      const all = await Promise.all(people.map((l) => bookViewing(app_, l, { unitId: unit.id, projectId: null, what: "فيلا", at }, settings)));
      expect(all.filter((v) => v === "full")).toHaveLength(1);
      // Half an hour on meets it too; an hour on doesn't.
      const free = people[all.findIndex((v) => typeof v !== "string")]!;
      expect(await bookViewing(app_, free, { unitId: null, projectId: project.id, what: "أبراج", at: later(630) }, settings)).toBe("full");
      for (let i = 1; i <= 4; i += 1) expect(typeof (await bookViewing(app_, free, { unitId: null, projectId: project.id, what: "أبراج", at: later(600 + i * 60) }, settings))).toBe("object");
      expect(await bookViewing(app_, free, { unitId: null, projectId: null, what: "x", at: later(2000) }, settings)).toBe("many");
      const mine = await store.listViewings({ appId: app, userId: free.userId! });
      expect(mine.map((v) => v.at)).toEqual([0, 1, 2, 3, 4].map((i) => later(600 + i * 60)));
      expect((await store.listViewings({ appId: app, agentId: free.agentId!, from: later(601), to: later(661) })).map((v) => v.id)).toContain(mine[1]!.id);
      expect(await store.listViewings({ appId: other })).toEqual([]);
      const first = mine[0]!;
      expect((await setViewing(deps(), app, first.id, "confirmed"))!.status).toBe("confirmed");
      expect(await setViewing(deps(), app, first.id, "confirmed")).toBeNull();
      expect((await store.getLead(app, free.id))!.stage).toBe("viewing");
      expect(await setViewing(deps(), other, first.id, "cancelled")).toBeNull();
      expect((await setViewing(deps(), app, first.id, "done"))!.status).toBe("done");
      expect((await store.listEvents(app, free.id))[0]).toMatchObject({ kind: "viewing", data: { viewing: { status: "done" } } });
      await removeLead(deps(), app, free.id);
      expect(await store.listViewings({ appId: app, userId: free.userId! })).toEqual([]);
    });

    it("keeps what a person saved, and gives them their own clients' rows by their phone", async () => {
      const [a, b] = [(await store.createUnit(property(), now))!, (await store.createUnit(property({ code: "V-2" }), now))!];
      const me = await user();
      await store.setSaved(app, me, a.id, true, now);
      await store.setSaved(app, me, a.id, true, later(5));
      await store.setSaved(app, me, b.id, true, later(1));
      expect(await store.listSaved(app, me)).toEqual([b.id, a.id]);
      await store.setSaved(app, me, b.id, false, now);
      await store.deleteUnit(app, a.id);
      expect(await store.listSaved(app, me)).toEqual([]);
      const mine = (await lead("+201000000001")).lead;
      const theirs = (await lead("+201000000002", { userId: await user() })).lead;
      await store.claimLeads(other, me, "+201000000001");
      expect((await store.getLead(app, mine.id))!.userId).toBeNull();
      await store.claimLeads(app, me, "+201000000001");
      await store.claimLeads(app, me, "+201000000002");
      expect((await store.getLead(app, mine.id))!.userId).toBe(me);
      expect((await store.getLead(app, theirs.id))!.userId).toBe(theirs.userId);
      expect(await store.leadCounts(app, now, later(1))).toEqual(expect.arrayContaining([{ source: "phone", stage: "new", agentId: agents[0], count: 1 }, { source: "phone", stage: "new", agentId: agents[1], count: 1 }]));
      expect(await store.leadCounts(app, later(1), later(2))).toEqual([]);
    });

    it("writes one contract for a unit, sells it when it is signed, and keeps its payments", async () => {
      const unit = (await store.createUnit(property({ priceCents: 1_000_000_00 }), now))!;
      const l = (await lead("+201000000001", { unitId: unit.id })).lead;
      const terms = { priceCents: 1_000_000_00, downCents: 100_000_00, years: 1, every: 3 as const, startsOn: "2027-01-31", commissionPercent: 2.5, terms: "الشروط" };
      const both = await Promise.all([writeContract(deps(), l, unit, { project: null, area: 200 }, terms), writeContract(deps(), l, unit, { project: null, area: 200 }, terms)]);
      expect(both.filter(Boolean)).toHaveLength(1);
      const contract = both.find(Boolean)!;
      expect(contract).toMatchObject({ number: "C-0001", status: "draft", clientName: "سارة", commissionCents: 25_000_00, unit: "فيلا ١٠٠٪_النخيل" });
      expect(await store.getUnit(app, unit.id)).toMatchObject({ status: "reserved", leadId: l.id });
      expect((await store.listInstalments({ appId: app, contractId: contract.id })).map((p) => [p.seq, p.dueOn, p.amountCents])).toEqual([[0, "2027-01-31", 100_000_00], [1, "2027-04-30", 225_000_00], [2, "2027-07-31", 225_000_00], [3, "2027-10-31", 225_000_00], [4, "2028-01-31", 225_000_00]]);
      expect(await signContract(deps(), contract, { by: "app", name: "سارة" })).toBe("gone");
      expect(await store.listInstalments({ appId: app, open: true })).toEqual([]);
      expect(await sendContract(deps(), contract)).toBe(true);
      expect(await store.deleteContract(app, contract.id)).toBe(false);
      expect(await signContract(deps(later(9)), contract, { by: "app", name: "سارة محمد" })).toBe("ok");
      expect(await store.getContract(app, contract.id)).toMatchObject({ status: "signed", signedAt: later(9), signed: { by: "app", name: "سارة محمد" }, terms: "الشروط" });
      expect((await store.getUnit(app, unit.id))!.status).toBe("sold");
      expect(await store.instalmentsDueOn("2027-04-30")).toEqual([{ appId: app, contractId: contract.id, amountCents: 225_000_00, unit: "فيلا ١٠٠٪_النخيل", project: null, userId: null }]);
      const [down] = await store.listInstalments({ appId: app, open: true, dueBy: "2027-02-01" });
      expect(await store.payInstalment(app, down!.id, later(10))).toBe(true);
      expect(await store.payInstalment(app, down!.id, later(11))).toBe(false);
      expect(await store.payInstalment(other, down!.id, null)).toBe(false);
      expect(await store.moveContract(app, contract.id, ["signed"], {}, now, paymentsOf(terms))).toBe(false);
      expect((await store.listInstalments({ appId: app, open: true })).map((p) => p.seq)).toEqual([1, 2, 3, 4]);
      expect(await store.listContracts({ appId: app, signedFrom: later(9), signedTo: later(10) })).toHaveLength(1);
      expect(await store.listContracts({ appId: app, signedFrom: later(10) })).toEqual([]);
      // It stays when its client is deleted.
      await removeLead(deps(), app, l.id);
      expect(await store.getContract(app, contract.id)).toMatchObject({ leadId: null, clientName: "سارة" });
      expect(await cancelContract(deps(), contract)).toBe(true);
      const again = (await lead("+201000000005")).lead;
      const second = (await store.createUnit(property({ code: "V-9", priceCents: 5_00 }), now))!;
      expect((await writeContract(deps(), again, second, { project: null, area: null }, { ...terms, priceCents: 5_00, downCents: 0, years: 0 }))!.number).toBe("C-0002");
      expect(await store.listContracts({ appId: other })).toEqual([]);
    });
  });
}
