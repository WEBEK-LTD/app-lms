import type { RealtyStore } from ".";
import { REALTY_OPEN_STAGES, REALTY_STAGES } from "../types";
import type { RealtyBuilding, RealtyEvent, RealtyEventInput, RealtyLead, RealtyLeadInput, RealtyLeadPatch, RealtyLeadQuery, RealtyModel, RealtyModelInput, RealtyProject, RealtyProjectInput, RealtySettings, RealtyStage, RealtyUnit, RealtyUnitInput, RealtyUnitPatch, RealtyUnitQuery } from "../types";

const clone = <T>(value: T): T => structuredClone(value);
const has = (text: string | null, q: string) => (text ?? "").toLowerCase().includes(q);
const isOpen = (stage: RealtyStage) => (REALTY_OPEN_STAGES as readonly RealtyStage[]).includes(stage);

/** 310 The real estate company's store in memory: tests and local runs. */
export class MemoryRealtyStore implements RealtyStore {
  private settings = new Map<string, RealtySettings>();
  private projects = new Map<number, RealtyProject>();
  private buildings = new Map<number, RealtyBuilding>();
  private models = new Map<number, RealtyModel>();
  private units = new Map<number, RealtyUnit>();
  private leads = new Map<number, RealtyLead>();
  private events = new Map<number, RealtyEvent>();
  private next = 1;

  private own<T extends { appId: string }>(rows: Map<number, T>, appId: string, id: number): T | null {
    const row = rows.get(id);
    return row && row.appId === appId ? row : null;
  }

  async getSettings(appId: string) {
    return clone(this.settings.get(appId) ?? null);
  }
  async saveSettings(appId: string, settings: RealtySettings) {
    this.settings.set(appId, clone(settings));
  }

  async listProjects(appId: string) {
    return clone([...this.projects.values()].filter((p) => p.appId === appId).sort((a, b) => a.position - b.position || a.id - b.id));
  }
  async getProject(appId: string, id: number) {
    return clone(this.own(this.projects, appId, id));
  }
  async createProject(input: RealtyProjectInput, now: Date) {
    const project: RealtyProject = { ...clone(input), id: this.next++, createdAt: now, updatedAt: now };
    this.projects.set(project.id, project);
    return clone(project);
  }
  async updateProject(appId: string, id: number, patch: Partial<Omit<RealtyProjectInput, "appId">>, now: Date) {
    const project = this.own(this.projects, appId, id);
    if (project) Object.assign(project, clone(patch), { updatedAt: now });
  }
  async deleteProject(appId: string, id: number) {
    if (!this.own(this.projects, appId, id)) return;
    this.projects.delete(id);
    for (const rows of [this.buildings, this.models]) for (const row of [...rows.values()]) if (row.projectId === id) rows.delete(row.id);
    for (const unit of [...this.units.values()]) if (unit.projectId === id) this.dropUnit(unit.id);
  }

  async listBuildings(appId: string, projectId: number) {
    return clone([...this.buildings.values()].filter((b) => b.appId === appId && b.projectId === projectId).sort((a, b) => a.position - b.position || a.id - b.id));
  }
  async listModels(appId: string, projectId: number) {
    return clone([...this.models.values()].filter((m) => m.appId === appId && m.projectId === projectId).sort((a, b) => a.position - b.position || a.id - b.id));
  }
  async createModel(input: RealtyModelInput) {
    const model: RealtyModel = { ...clone(input), id: this.next++ };
    this.models.set(model.id, model);
    return clone(model);
  }
  async updateModel(appId: string, id: number, patch: Partial<Omit<RealtyModelInput, "appId" | "projectId">>) {
    const model = this.own(this.models, appId, id);
    if (model) Object.assign(model, clone(patch));
  }
  async deleteModel(appId: string, id: number) {
    if (!this.own(this.models, appId, id)) return;
    this.models.delete(id);
    for (const unit of this.units.values()) if (unit.modelId === id) unit.modelId = null;
  }

  async replaceUnits(...[appId, projectId, buildings, units, now]: Parameters<RealtyStore["replaceUnits"]>): ReturnType<RealtyStore["replaceUnits"]> {
    const old = [...this.units.values()].filter((u) => u.appId === appId && u.projectId === projectId);
    if (old.some((u) => u.status === "reserved" || u.status === "sold")) return { ok: false, reason: "taken" };
    for (const unit of old) this.dropUnit(unit.id);
    for (const b of [...this.buildings.values()]) if (b.appId === appId && b.projectId === projectId) this.buildings.delete(b.id);
    const ids = buildings.map((b) => {
      const id = this.next++;
      this.buildings.set(id, { ...clone(b), id, appId, projectId });
      return id;
    });
    for (const { building, ...unit } of units) {
      const id = this.next++;
      this.units.set(id, { ...clone(unit), id, appId, projectId, buildingId: building === null ? null : ids[building]!, createdAt: now, updatedAt: now });
    }
    return { ok: true, count: units.length };
  }
  async mergeUnits(...[appId, projectId, buildings, units, now]: Parameters<RealtyStore["mergeUnits"]>) {
    const ids = buildings.map((b) => {
      const id = this.next++;
      this.buildings.set(id, { ...clone(b), id, appId, projectId });
      return id;
    });
    const mine = new Map([...this.units.values()].filter((u) => u.appId === appId && u.projectId === projectId).map((u) => [u.code.toLowerCase(), u]));
    let updated = 0;
    for (const { building, ...unit } of units) {
      const row = { ...clone(unit), buildingId: building === null ? unit.buildingId : ids[building]! };
      const old = mine.get(unit.code.toLowerCase());
      if (old) {
        Object.assign(old, row, { status: old.leadId === null ? row.status : old.status, leadId: old.leadId, updatedAt: now });
        updated += 1;
      } else {
        const id = this.next++;
        this.units.set(id, { ...row, leadId: null, id, appId, projectId, createdAt: now, updatedAt: now });
      }
    }
    return { created: units.length - updated, updated };
  }
  async listUnits(query: RealtyUnitQuery) {
    const q = query.search?.trim().toLowerCase();
    const place = (u: RealtyUnit) => (u.buildingId === null ? 0 : (this.buildings.get(u.buildingId)?.position ?? 0));
    return clone(
      [...this.units.values()]
        .filter(
          (u) =>
            u.appId === query.appId &&
            (query.projectId === undefined || u.projectId === query.projectId) &&
            (query.buildingId === undefined || u.buildingId === query.buildingId) &&
            (query.status === undefined || u.status === query.status) &&
            (query.purpose === undefined || u.purpose === query.purpose) &&
            (query.active === undefined || u.active === query.active) &&
            (!q || has(u.code, q) || has(u.title, q) || has(u.city, q)),
        )
        .sort((a, b) => place(a) - place(b) || (b.floor ?? -999) - (a.floor ?? -999) || a.position - b.position || a.id - b.id),
    );
  }
  async getUnit(appId: string, id: number) {
    return clone(this.own(this.units, appId, id));
  }
  private taken(appId: string, projectId: number | null, code: string, except?: number) {
    return [...this.units.values()].some((u) => u.appId === appId && u.projectId === projectId && u.id !== except && u.code.toLowerCase() === code.toLowerCase());
  }
  async createUnit(input: RealtyUnitInput, now: Date) {
    if (this.taken(input.appId, input.projectId, input.code)) return null;
    const unit: RealtyUnit = { ...clone(input), id: this.next++, createdAt: now, updatedAt: now };
    this.units.set(unit.id, unit);
    return clone(unit);
  }
  async updateUnit(appId: string, id: number, patch: RealtyUnitPatch, now: Date) {
    const unit = this.own(this.units, appId, id);
    if (!unit || (patch.code !== undefined && this.taken(appId, unit.projectId, patch.code, id))) return false;
    Object.assign(unit, clone(patch), { updatedAt: now });
    return true;
  }
  async moveUnit(...[appId, id, from, to, now]: Parameters<RealtyStore["moveUnit"]>) {
    const unit = this.own(this.units, appId, id);
    if (!unit || !from.statuses.includes(unit.status) || (from.leadId !== undefined && unit.leadId !== from.leadId)) return false;
    Object.assign(unit, to, { updatedAt: now });
    return true;
  }
  private dropUnit(id: number) {
    this.units.delete(id);
    for (const lead of this.leads.values()) if (lead.unitId === id) lead.unitId = null;
  }
  async deleteUnit(appId: string, id: number) {
    const unit = this.own(this.units, appId, id);
    if (!unit || unit.status === "reserved" || unit.status === "sold") return false;
    this.dropUnit(id);
    return true;
  }
  async countUnits(appId: string) {
    const counts = new Map<string, { projectId: number | null; status: RealtyUnit["status"]; count: number }>();
    for (const u of this.units.values()) {
      if (u.appId !== appId) continue;
      const key = `${u.projectId}:${u.status}`;
      const row = counts.get(key) ?? { projectId: u.projectId, status: u.status, count: 0 };
      row.count += 1;
      counts.set(key, row);
    }
    return [...counts.values()];
  }

  async createLead(input: RealtyLeadInput, now: Date) {
    const same = input.phone ? [...this.leads.values()].find((l) => l.appId === input.appId && l.phone === input.phone && isOpen(l.stage)) : undefined;
    if (same) return { lead: clone(same), existed: true };
    const lead: RealtyLead = { ...clone(input), id: this.next++, createdAt: now, updatedAt: now };
    this.leads.set(lead.id, lead);
    return { lead: clone(lead), existed: false };
  }
  async getLead(appId: string, id: number) {
    return clone(this.own(this.leads, appId, id));
  }
  async listLeads(query: RealtyLeadQuery) {
    const q = query.search?.trim().toLowerCase();
    const digits = q?.replace(/\D/g, "");
    const all = [...this.leads.values()]
      .filter(
        (l) =>
          l.appId === query.appId &&
          (!query.stages || query.stages.includes(l.stage)) &&
          (query.agentId === undefined || l.agentId === query.agentId) &&
          (query.source === undefined || l.source === query.source) &&
          (query.userId === undefined || l.userId === query.userId) &&
          (!query.dueBy || (l.nextAt !== null && l.nextAt <= query.dueBy)) &&
          (!q || has(l.name, q) || (!!digits && has(l.phone, digits))),
      )
      .sort((a, b) => (query.dueBy ? a.nextAt!.getTime() - b.nextAt!.getTime() : b.updatedAt.getTime() - a.updatedAt.getTime()) || b.id - a.id);
    const perPage = query.perPage ?? 50;
    const from = ((query.page ?? 1) - 1) * perPage;
    return { items: clone(all.slice(from, from + perPage)), total: all.length };
  }
  async updateLead(appId: string, id: number, patch: RealtyLeadPatch, now: Date) {
    const lead = this.own(this.leads, appId, id);
    if (!lead) return null;
    Object.assign(lead, clone(patch), { updatedAt: now });
    return clone(lead);
  }
  async deleteLead(appId: string, id: number) {
    if (!this.own(this.leads, appId, id)) return;
    this.leads.delete(id);
    for (const e of [...this.events.values()]) if (e.leadId === id) this.events.delete(e.id);
  }
  async countLeads(appId: string, agentId?: string | null) {
    const counts = Object.fromEntries(REALTY_STAGES.map((s) => [s, 0])) as Record<RealtyStage, number>;
    for (const l of this.leads.values()) if (l.appId === appId && (agentId === undefined || l.agentId === agentId)) counts[l.stage] += 1;
    return counts;
  }
  async countLate(appId: string, before: Date, agentId?: string | null) {
    return [...this.leads.values()].filter((l) => l.appId === appId && l.stage === "new" && l.firstContactAt === null && l.createdAt < before && (agentId === undefined || l.agentId === agentId)).length;
  }
  async agentLoads(appId: string, agentIds: string[]) {
    return agentIds.map((agentId) => {
      const theirs = [...this.leads.values()].filter((l) => l.appId === appId && l.agentId === agentId);
      const last = theirs.reduce<Date | null>((d, l) => (l.assignedAt && (!d || l.assignedAt > d) ? l.assignedAt : d), null);
      return { agentId, open: theirs.filter((l) => isOpen(l.stage)).length, lastAssignedAt: clone(last) };
    });
  }

  async addEvent(event: RealtyEventInput) {
    const row: RealtyEvent = { ...clone(event), id: this.next++ };
    this.events.set(row.id, row);
    return clone(row);
  }
  async listEvents(appId: string, leadId: number) {
    return clone([...this.events.values()].filter((e) => e.appId === appId && e.leadId === leadId).sort((a, b) => b.id - a.id));
  }
}
