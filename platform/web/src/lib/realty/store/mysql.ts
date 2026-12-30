import { and, asc, count, desc, eq, gt, gte, inArray, isNotNull, isNull, like, lt, lte, max, or, sql, type SQL } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import type mysql from "mysql2/promise";
import type { RealtyStore } from ".";
import { contractNumber } from "../contracts";
import { isDuplicate } from "../../community/store/db";
import * as schema from "../../db/realty-schema";
import { apps } from "../../db/schema";
import { REALTY_OPEN_STAGES, REALTY_OPEN_VIEWINGS, REALTY_STAGES } from "../types";
import type { RealtyContract, RealtyContractInput, RealtyInstalmentInput, RealtyEventInput, RealtyLead, RealtyLeadInput, RealtyLeadPatch, RealtyLeadQuery, RealtyModel, RealtyModelInput, RealtyProject, RealtyProjectInput, RealtySettings, RealtyStage, RealtyUnit, RealtyUnitInput, RealtyUnitPatch, RealtyUnitQuery } from "../types";

const { realtySettings: settingsT, realtyProjects: projects, realtyBuildings: buildingsT, realtyModels: models, realtyUnits: units, realtyLeads: leads, realtyLeadEvents: events, realtyViewings: viewings, realtySaved: savedT, realtyContracts: contracts, realtyInstalments: instalments } = schema;

type Db = MySql2Database<typeof schema>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const contains = (text: string) => `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
/** Of a row being saved, the fields kept in columns; the rest is its `data`. */
const split = <T extends object, K extends keyof T>(row: T, columns: readonly K[]): { columns: Pick<T, K>; data: Omit<T, K> } => {
  const data = { ...row };
  const kept = {} as Pick<T, K>;
  for (const key of columns) {
    if (key in row) kept[key] = row[key];
    delete data[key];
  }
  return { columns: kept, data };
};

const PROJECT_COLUMNS = ["appId", "name", "status", "position", "sample"] as const;
const MODEL_COLUMNS = ["appId", "projectId", "name", "position"] as const;
const UNIT_COLUMNS = ["appId", "projectId", "buildingId", "modelId", "code", "floor", "purpose", "status", "priceCents", "leadId", "active", "position", "sample"] as const;
const LEAD_COLUMNS = ["appId", "userId", "name", "phone", "source", "stage", "agentId", "assignedAt", "unitId", "nextAt", "firstContactAt", "lastContactAt", "closedAt", "sample"] as const;
const CONTRACT_COLUMNS = ["appId", "number", "leadId", "unitId", "agentId", "status", "priceCents", "downCents", "startsOn", "commissionCents", "commissionPaidAt", "sentAt", "signedAt"] as const;
const flat = <R extends { data: object }>({ data, ...row }: R) => ({ ...data, ...row }) as unknown;
const changed = (r: { affectedRows: number }) => r.affectedRows === 1;

/** 310 The real estate company's store on MySQL or MariaDB, on the site's one pool (lib/data `retryingPool`). */
export class MysqlRealtyStore implements RealtyStore {
  private db: Db;
  constructor(pool: mysql.Pool) {
    this.db = drizzle({ client: pool, schema, mode: "default" });
  }

  /** One at a time for an app: what must look before it writes. */
  private locked<T>(appId: string, work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.select({ id: apps.id }).from(apps).where(eq(apps.id, appId)).for("update");
      return work(tx);
    });
  }

  async getSettings(appId: string) {
    const [row] = await this.db.select().from(settingsT).where(eq(settingsT.appId, appId)).limit(1);
    return row?.settings ?? null;
  }
  async saveSettings(appId: string, settings: RealtySettings, now: Date) {
    await this.db.insert(settingsT).values({ appId, settings, updatedAt: now }).onDuplicateKeyUpdate({ set: { settings, updatedAt: now } });
  }

  async listProjects(appId: string) {
    return (await this.db.select().from(projects).where(eq(projects.appId, appId)).orderBy(asc(projects.position), asc(projects.id))).map((r) => flat(r) as RealtyProject);
  }
  async getProject(appId: string, id: number) {
    const [row] = await this.db.select().from(projects).where(and(eq(projects.appId, appId), eq(projects.id, id))).limit(1);
    return row ? (flat(row) as RealtyProject) : null;
  }
  async createProject(input: RealtyProjectInput, now: Date) {
    const { columns, data } = split(input, PROJECT_COLUMNS);
    const [r] = await this.db.insert(projects).values({ ...columns, data, createdAt: now, updatedAt: now });
    return { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now };
  }
  async updateProject(appId: string, id: number, patch: Partial<Omit<RealtyProjectInput, "appId">>, now: Date) {
    await this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(projects).where(and(eq(projects.appId, appId), eq(projects.id, id))).limit(1).for("update");
      if (!row) return;
      const { columns, data } = split(patch as Partial<RealtyProjectInput>, PROJECT_COLUMNS);
      await tx.update(projects).set({ ...columns, appId, data: { ...row.data, ...data }, updatedAt: now }).where(eq(projects.id, id));
    });
  }
  async deleteProject(appId: string, id: number) {
    await this.db.delete(projects).where(and(eq(projects.appId, appId), eq(projects.id, id)));
  }

  async listBuildings(appId: string, projectId: number) {
    return this.db.select().from(buildingsT).where(and(eq(buildingsT.appId, appId), eq(buildingsT.projectId, projectId))).orderBy(asc(buildingsT.position), asc(buildingsT.id));
  }
  async listModels(appId: string, projectId?: number) {
    return (await this.db.select().from(models).where(and(eq(models.appId, appId), projectId === undefined ? undefined : eq(models.projectId, projectId))).orderBy(asc(models.position), asc(models.id))).map((r) => flat(r) as RealtyModel);
  }
  async createModel(input: RealtyModelInput) {
    const { columns, data } = split(input, MODEL_COLUMNS);
    const [r] = await this.db.insert(models).values({ ...columns, data });
    return { ...input, id: Number(r.insertId) };
  }
  async updateModel(appId: string, id: number, patch: Partial<Omit<RealtyModelInput, "appId" | "projectId">>) {
    await this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(models).where(and(eq(models.appId, appId), eq(models.id, id))).limit(1).for("update");
      if (!row) return;
      const { columns, data } = split(patch as Partial<RealtyModelInput>, MODEL_COLUMNS);
      await tx.update(models).set({ name: columns.name ?? row.name, position: columns.position ?? row.position, data: { ...row.data, ...data } }).where(eq(models.id, id));
    });
  }
  async deleteModel(appId: string, id: number) {
    await this.db.delete(models).where(and(eq(models.appId, appId), eq(models.id, id)));
  }

  async replaceUnits(...[appId, projectId, buildings, rows, now]: Parameters<RealtyStore["replaceUnits"]>): ReturnType<RealtyStore["replaceUnits"]> {
    return this.locked(appId, async (tx) => {
      const mine = and(eq(units.appId, appId), eq(units.projectId, projectId));
      // The rows are locked, so a unit can't be reserved between this look and their going.
      const old = await tx.select({ status: units.status }).from(units).where(mine).for("update");
      if (old.some((u) => u.status === "reserved" || u.status === "sold")) return { ok: false as const, reason: "taken" as const };
      await tx.delete(units).where(mine);
      await tx.delete(buildingsT).where(and(eq(buildingsT.appId, appId), eq(buildingsT.projectId, projectId)));
      const ids: number[] = [];
      for (const b of buildings) ids.push(Number((await tx.insert(buildingsT).values({ ...b, appId, projectId }))[0].insertId));
      const values = rows.map(({ building, ...unit }) => {
        const { columns, data } = split({ ...unit, appId, projectId, buildingId: building === null ? null : ids[building]! } as RealtyUnitInput, UNIT_COLUMNS);
        return { ...columns, data, createdAt: now, updatedAt: now };
      });
      for (let i = 0; i < values.length; i += 500) await tx.insert(units).values(values.slice(i, i + 500));
      return { ok: true as const, count: rows.length };
    });
  }
  async mergeUnits(...[appId, projectId, buildings, rows, now]: Parameters<RealtyStore["mergeUnits"]>) {
    return this.locked(appId, async (tx) => {
      const mine = await tx.select({ code: units.code }).from(units).where(and(eq(units.appId, appId), eq(units.projectId, projectId)));
      const had = new Set(mine.map((u) => u.code.toLowerCase()));
      const ids: number[] = [];
      for (const b of buildings) ids.push(Number((await tx.insert(buildingsT).values({ ...b, appId, projectId }))[0].insertId));
      const values = rows.map(({ building, ...unit }) => {
        const { columns, data } = split({ ...unit, leadId: null, appId, projectId, buildingId: building === null ? unit.buildingId : ids[building]! } as RealtyUnitInput, UNIT_COLUMNS);
        return { ...columns, data, createdAt: now, updatedAt: now };
      });
      const given = (column: { name: string }) => sql.raw(`values(\`${column.name}\`)`);
      for (let i = 0; i < values.length; i += 500) {
        await tx
          .insert(units)
          .values(values.slice(i, i + 500))
          .onDuplicateKeyUpdate({
            set: {
              // The client's unit is theirs whatever the file says: decided by the row as it is now.
              status: sql`if(${units.leadId} is null, ${given(units.status)}, ${units.status})`,
              buildingId: given(units.buildingId),
              modelId: given(units.modelId),
              floor: given(units.floor),
              purpose: given(units.purpose),
              priceCents: given(units.priceCents),
              active: given(units.active),
              position: given(units.position),
              data: given(units.data),
              updatedAt: now,
            },
          });
      }
      const updated = rows.filter((r) => had.has(r.code.toLowerCase())).length;
      return { created: rows.length - updated, updated };
    });
  }
  async listUnits(query: RealtyUnitQuery) {
    const q = query.search?.trim();
    const rows = await this.db
      .select({ unit: units })
      .from(units)
      .leftJoin(buildingsT, eq(buildingsT.id, units.buildingId))
      .where(
        and(
          eq(units.appId, query.appId),
          query.projectId === undefined ? undefined : query.projectId === null ? isNull(units.projectId) : eq(units.projectId, query.projectId),
          query.buildingId === undefined ? undefined : eq(units.buildingId, query.buildingId),
          query.status === undefined ? undefined : eq(units.status, query.status),
          query.purpose === undefined ? undefined : eq(units.purpose, query.purpose),
          query.active === undefined ? undefined : eq(units.active, query.active),
          q ? or(like(units.code, contains(q)), like(sql`json_unquote(json_extract(${units.data}, '$.title'))`, contains(q)), like(sql`json_unquote(json_extract(${units.data}, '$.city'))`, contains(q))) : undefined,
        ),
      )
      .orderBy(asc(sql`coalesce(${buildingsT.position}, 0)`), desc(sql`coalesce(${units.floor}, -999)`), asc(units.position), asc(units.id));
    return rows.map((r) => flat(r.unit) as RealtyUnit);
  }
  async getUnit(appId: string, id: number) {
    const [row] = await this.db.select().from(units).where(and(eq(units.appId, appId), eq(units.id, id))).limit(1);
    return row ? (flat(row) as RealtyUnit) : null;
  }
  /** The unique key can't see two properties outside projects (their project is null), so they are looked for. */
  private async taken(tx: Tx, appId: string, projectId: number | null, code: string, except = 0) {
    if (projectId !== null) return false;
    const [row] = await tx.select({ id: units.id }).from(units).where(and(eq(units.appId, appId), isNull(units.projectId), eq(units.code, code), sql`${units.id} <> ${except}`)).limit(1);
    return !!row;
  }
  async createUnit(input: RealtyUnitInput, now: Date) {
    const { columns, data } = split(input, UNIT_COLUMNS);
    try {
      return await this.locked(input.appId, async (tx) => {
        if (await this.taken(tx, input.appId, input.projectId, input.code)) return null;
        const [r] = await tx.insert(units).values({ ...columns, data, createdAt: now, updatedAt: now });
        return { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now };
      });
    } catch (error) {
      if (isDuplicate(error)) return null;
      throw error;
    }
  }
  async updateUnit(appId: string, id: number, patch: RealtyUnitPatch, now: Date) {
    try {
      return await this.locked(appId, async (tx) => {
        const [row] = await tx.select().from(units).where(and(eq(units.appId, appId), eq(units.id, id))).limit(1).for("update");
        if (!row || (patch.code !== undefined && (await this.taken(tx, appId, row.projectId, patch.code, id)))) return false;
        const { columns, data } = split(patch as Partial<RealtyUnitInput>, UNIT_COLUMNS);
        await tx.update(units).set({ ...columns, status: row.status, leadId: row.leadId, data: { ...row.data, ...data }, updatedAt: now }).where(eq(units.id, id));
        return true;
      });
    } catch (error) {
      if (isDuplicate(error)) return false;
      throw error;
    }
  }
  async moveUnit(...[appId, id, from, to, now]: Parameters<RealtyStore["moveUnit"]>) {
    const [r] = await this.db
      .update(units)
      .set({ ...to, updatedAt: now })
      .where(and(eq(units.appId, appId), eq(units.id, id), inArray(units.status, [...from.statuses]), from.leadId === undefined ? undefined : from.leadId === null ? isNull(units.leadId) : eq(units.leadId, from.leadId)));
    return changed(r);
  }
  async deleteUnit(appId: string, id: number) {
    const [r] = await this.db.delete(units).where(and(eq(units.appId, appId), eq(units.id, id), inArray(units.status, ["available", "held"])));
    return changed(r);
  }
  async countUnits(appId: string) {
    return this.db.select({ projectId: units.projectId, status: units.status, count: count() }).from(units).where(eq(units.appId, appId)).groupBy(units.projectId, units.status);
  }

  async createLead(input: RealtyLeadInput, now: Date) {
    return this.locked(input.appId, async (tx) => {
      if (input.phone) {
        const [same] = await tx.select().from(leads).where(and(eq(leads.appId, input.appId), eq(leads.phone, input.phone), inArray(leads.stage, [...REALTY_OPEN_STAGES]))).orderBy(asc(leads.id)).limit(1);
        if (same) return { lead: flat(same) as RealtyLead, existed: true };
      }
      const { columns, data } = split(input, LEAD_COLUMNS);
      const [r] = await tx.insert(leads).values({ ...columns, data, createdAt: now, updatedAt: now });
      return { lead: { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now }, existed: false };
    });
  }
  async getLead(appId: string, id: number) {
    const [row] = await this.db.select().from(leads).where(and(eq(leads.appId, appId), eq(leads.id, id))).limit(1);
    return row ? (flat(row) as RealtyLead) : null;
  }
  async listLeads(query: RealtyLeadQuery) {
    const q = query.search?.trim();
    const digits = q?.replace(/\D/g, "");
    const where: SQL | undefined = and(
      eq(leads.appId, query.appId),
      query.stages ? (query.stages.length ? inArray(leads.stage, [...query.stages]) : sql`false`) : undefined,
      query.agentId === undefined ? undefined : query.agentId === null ? isNull(leads.agentId) : eq(leads.agentId, query.agentId),
      query.source === undefined ? undefined : eq(leads.source, query.source),
      query.userId === undefined ? undefined : eq(leads.userId, query.userId),
      query.dueBy ? and(isNotNull(leads.nextAt), lte(leads.nextAt, query.dueBy)) : undefined,
      q ? or(like(leads.name, contains(q)), digits ? like(leads.phone, contains(digits)) : undefined) : undefined,
    );
    const perPage = query.perPage ?? 50;
    const [rows, [total]] = await Promise.all([
      this.db
        .select()
        .from(leads)
        .where(where)
        .orderBy(query.dueBy ? asc(leads.nextAt) : desc(leads.updatedAt), desc(leads.id))
        .limit(perPage)
        .offset(((query.page ?? 1) - 1) * perPage),
      this.db.select({ n: count() }).from(leads).where(where),
    ]);
    return { items: rows.map((r) => flat(r) as RealtyLead), total: total?.n ?? 0 };
  }
  async updateLead(appId: string, id: number, patch: RealtyLeadPatch, now: Date) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(leads).where(and(eq(leads.appId, appId), eq(leads.id, id))).limit(1).for("update");
      if (!row) return null;
      const { columns, data } = split(patch as Partial<RealtyLeadInput>, LEAD_COLUMNS);
      const next = { ...row, ...columns, appId, data: { ...row.data, ...data }, updatedAt: now };
      await tx.update(leads).set({ ...columns, appId, data: next.data, updatedAt: now }).where(eq(leads.id, id));
      return flat(next) as RealtyLead;
    });
  }
  async deleteLead(appId: string, id: number) {
    await this.db.delete(leads).where(and(eq(leads.appId, appId), eq(leads.id, id)));
  }
  private byAgent(agentId: string | null | undefined) {
    return agentId === undefined ? undefined : agentId === null ? isNull(leads.agentId) : eq(leads.agentId, agentId);
  }
  async countLeads(appId: string, agentId?: string | null) {
    const rows = await this.db.select({ stage: leads.stage, n: count() }).from(leads).where(and(eq(leads.appId, appId), this.byAgent(agentId))).groupBy(leads.stage);
    return Object.fromEntries(REALTY_STAGES.map((s) => [s, rows.find((r) => r.stage === s)?.n ?? 0])) as Record<RealtyStage, number>;
  }
  async countLate(appId: string, before: Date, agentId?: string | null) {
    const [row] = await this.db.select({ n: count() }).from(leads).where(and(eq(leads.appId, appId), eq(leads.stage, "new"), isNull(leads.firstContactAt), lt(leads.createdAt, before), this.byAgent(agentId)));
    return row?.n ?? 0;
  }
  async agentLoads(appId: string, agentIds: string[]) {
    if (agentIds.length === 0) return [];
    const rows = await this.db
      .select({ agentId: leads.agentId, open: sql<number>`cast(sum(${inArray(leads.stage, [...REALTY_OPEN_STAGES])}) as signed)`.mapWith(Number), lastAssignedAt: max(leads.assignedAt) })
      .from(leads)
      .where(and(eq(leads.appId, appId), inArray(leads.agentId, agentIds)))
      .groupBy(leads.agentId);
    return agentIds.map((agentId) => {
      const row = rows.find((r) => r.agentId === agentId);
      return { agentId, open: row?.open ?? 0, lastAssignedAt: row?.lastAssignedAt ?? null };
    });
  }

  async addEvent(event: RealtyEventInput) {
    const [r] = await this.db.insert(events).values(event);
    return { ...event, id: Number(r.insertId) };
  }
  async listEvents(appId: string, leadId: number) {
    return this.db.select().from(events).where(and(eq(events.appId, appId), eq(events.leadId, leadId))).orderBy(desc(events.id));
  }

  async claimLeads(appId: string, userId: number, phone: string) {
    await this.db.update(leads).set({ userId }).where(and(eq(leads.appId, appId), eq(leads.phone, phone), isNull(leads.userId)));
  }
  async leadCounts(appId: string, from: Date, to: Date) {
    return this.db.select({ source: leads.source, stage: leads.stage, agentId: leads.agentId, count: count() }).from(leads).where(and(eq(leads.appId, appId), gte(leads.createdAt, from), lt(leads.createdAt, to))).groupBy(leads.source, leads.stage, leads.agentId);
  }

  async createViewing(...[input, limits, now]: Parameters<RealtyStore["createViewing"]>) {
    return this.locked(input.appId, async (tx) => {
      const open = and(eq(viewings.appId, input.appId), inArray(viewings.status, [...REALTY_OPEN_VIEWINGS]), gt(viewings.at, now));
      if (input.userId !== null) {
        const [mine] = await tx.select({ n: count() }).from(viewings).where(and(open, eq(viewings.userId, input.userId)));
        if ((mine?.n ?? 0) >= limits.perPerson) return "many" as const;
      }
      const span = limits.minutes * 60_000;
      const [then] = await tx.select({ n: count() }).from(viewings).where(and(open, gt(viewings.at, new Date(input.at.getTime() - span)), lt(viewings.at, new Date(input.at.getTime() + span))));
      if ((then?.n ?? 0) >= limits.atOnce) return "full" as const;
      const [r] = await tx.insert(viewings).values({ ...input, createdAt: now, updatedAt: now });
      return { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now };
    });
  }
  async getViewing(appId: string, id: number) {
    const [row] = await this.db.select().from(viewings).where(and(eq(viewings.appId, appId), eq(viewings.id, id))).limit(1);
    return row ?? null;
  }
  async listViewings(query: Parameters<RealtyStore["listViewings"]>[0]) {
    const rows = await this.db
      .select({ v: viewings })
      .from(viewings)
      .innerJoin(leads, eq(leads.id, viewings.leadId))
      .where(
        and(
          eq(viewings.appId, query.appId),
          query.leadId === undefined ? undefined : eq(viewings.leadId, query.leadId),
          query.userId === undefined ? undefined : eq(viewings.userId, query.userId),
          query.agentId === undefined ? undefined : eq(leads.agentId, query.agentId),
          query.statuses ? inArray(viewings.status, [...query.statuses]) : undefined,
          query.from ? gte(viewings.at, query.from) : undefined,
          query.to ? lt(viewings.at, query.to) : undefined,
        ),
      )
      .orderBy(asc(viewings.at), asc(viewings.id))
      .limit(query.limit ?? 500);
    return rows.map((r) => r.v);
  }
  async moveViewing(...[appId, id, from, patch, now]: Parameters<RealtyStore["moveViewing"]>) {
    const [r] = await this.db.update(viewings).set({ ...patch, updatedAt: now }).where(and(eq(viewings.appId, appId), eq(viewings.id, id), inArray(viewings.status, [...from])));
    return changed(r);
  }

  async listSaved(appId: string, userId: number) {
    return (await this.db.select({ unitId: savedT.unitId }).from(savedT).where(and(eq(savedT.appId, appId), eq(savedT.userId, userId))).orderBy(desc(savedT.createdAt), desc(savedT.unitId))).map((r) => r.unitId);
  }
  async setSaved(appId: string, userId: number, unitId: number, saved: boolean, now: Date) {
    if (saved) await this.db.insert(savedT).ignore().values({ appId, userId, unitId, createdAt: now });
    else await this.db.delete(savedT).where(and(eq(savedT.appId, appId), eq(savedT.userId, userId), eq(savedT.unitId, unitId)));
  }

  private async putPayments(tx: Tx, appId: string, contractId: number, payments: RealtyInstalmentInput[]) {
    await tx.delete(instalments).where(eq(instalments.contractId, contractId));
    if (payments.length) await tx.insert(instalments).values(payments.map((p) => ({ ...p, appId, contractId, paidAt: null })));
  }
  async createContract(...[input, payments, now]: Parameters<RealtyStore["createContract"]>) {
    return this.locked(input.appId, async (tx) => {
      if (input.unitId !== null) {
        const [other] = await tx.select({ id: contracts.id }).from(contracts).where(and(eq(contracts.appId, input.appId), eq(contracts.unitId, input.unitId), sql`${contracts.status} <> 'cancelled'`)).limit(1);
        if (other) return null;
      }
      const [last] = await tx.select({ n: sql<number>`max(cast(substring(${contracts.number}, 3) as unsigned))`.mapWith(Number) }).from(contracts).where(eq(contracts.appId, input.appId));
      const number = contractNumber((last?.n || 0) + 1);
      const { columns, data } = split({ ...input, number }, CONTRACT_COLUMNS);
      const [r] = await tx.insert(contracts).values({ ...columns, data, createdAt: now, updatedAt: now });
      const id = Number(r.insertId);
      await this.putPayments(tx, input.appId, id, payments);
      return { ...input, id, number, createdAt: now, updatedAt: now };
    });
  }
  async getContract(appId: string, id: number) {
    const [row] = await this.db.select().from(contracts).where(and(eq(contracts.appId, appId), eq(contracts.id, id))).limit(1);
    return row ? (flat(row) as RealtyContract) : null;
  }
  async listContracts(query: Parameters<RealtyStore["listContracts"]>[0]) {
    const rows = await this.db
      .select()
      .from(contracts)
      .where(
        and(
          eq(contracts.appId, query.appId),
          query.status === undefined ? undefined : eq(contracts.status, query.status),
          query.leadId === undefined ? undefined : eq(contracts.leadId, query.leadId),
          query.agentId === undefined ? undefined : eq(contracts.agentId, query.agentId),
          query.signedFrom ? gte(contracts.signedAt, query.signedFrom) : undefined,
          query.signedTo ? lt(contracts.signedAt, query.signedTo) : undefined,
        ),
      )
      .orderBy(desc(contracts.id));
    return rows.map((r) => flat(r) as RealtyContract);
  }
  async moveContract(...[appId, id, from, patch, now, payments]: Parameters<RealtyStore["moveContract"]>) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(contracts).where(and(eq(contracts.appId, appId), eq(contracts.id, id))).limit(1).for("update");
      if (!row || !from.includes(row.status)) return false;
      if (payments) {
        const [paid] = await tx.select({ id: instalments.id }).from(instalments).where(and(eq(instalments.contractId, id), isNotNull(instalments.paidAt))).limit(1);
        if (paid) return false;
      }
      const { columns, data } = split(patch as Partial<RealtyContractInput>, CONTRACT_COLUMNS.filter((c) => c !== "number") as Exclude<(typeof CONTRACT_COLUMNS)[number], "number">[]);
      await tx.update(contracts).set({ ...columns, appId, data: { ...row.data, ...data }, updatedAt: now }).where(eq(contracts.id, id));
      if (payments) await this.putPayments(tx, appId, id, payments);
      return true;
    });
  }
  async deleteContract(appId: string, id: number) {
    const [r] = await this.db.delete(contracts).where(and(eq(contracts.appId, appId), eq(contracts.id, id), eq(contracts.status, "draft")));
    return changed(r);
  }
  async listInstalments(query: Parameters<RealtyStore["listInstalments"]>[0]) {
    const rows = await this.db
      .select({ p: instalments })
      .from(instalments)
      .innerJoin(contracts, eq(contracts.id, instalments.contractId))
      .where(and(eq(instalments.appId, query.appId), query.contractId === undefined ? undefined : eq(instalments.contractId, query.contractId), query.open ? and(isNull(instalments.paidAt), eq(contracts.status, "signed")) : undefined, query.dueBy ? lte(instalments.dueOn, query.dueBy) : undefined))
      .orderBy(asc(instalments.dueOn), asc(instalments.seq), asc(instalments.id))
      .limit(query.limit ?? 1000);
    return rows.map((r) => r.p);
  }
  async instalmentsDueOn(day: string) {
    const rows = await this.db
      .select({ appId: instalments.appId, contractId: contracts.id, amountCents: instalments.amountCents, data: contracts.data, userId: leads.userId })
      .from(instalments)
      .innerJoin(contracts, eq(contracts.id, instalments.contractId))
      .leftJoin(leads, eq(leads.id, contracts.leadId))
      .where(and(eq(instalments.dueOn, day), isNull(instalments.paidAt), eq(contracts.status, "signed")));
    return rows.map(({ data, ...r }) => ({ ...r, unit: data.unit, project: data.project }));
  }
  async payInstalment(appId: string, id: number, paidAt: Date | null) {
    const [r] = await this.db.update(instalments).set({ paidAt }).where(and(eq(instalments.appId, appId), eq(instalments.id, id), paidAt ? isNull(instalments.paidAt) : isNotNull(instalments.paidAt)));
    return changed(r);
  }
}
