import { and, asc, count, desc, eq, gt, gte, inArray, isNotNull, isNull, lt, lte, sql, sum } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import type mysql from "mysql2/promise";
import type { HomeServicesStore, HsOrderQuery } from ".";
import { isDuplicate } from "../../community/store/db";
import * as schema from "../../db/home-services-schema";
import type { HsComplaint, HsMessage, HsMoney, HsOffer, HsOfferInput, HsOrder, HsOrderInput, HsOrderPatch, HsOrderStatus, HsPro, HsProInput, HsProPatch, HsProStatus, HsService, HsServiceInput, HsSettings } from "../types";

const { hsSettings: settingsT, hsServices: services, hsPros: pros, hsProServices: proServices, hsOrders: orders, hsOffers: offers, hsMessages: messages, hsComplaints: complaints, hsMoney: money } = schema;

type Db = MySql2Database<typeof schema>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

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
const SERVICE_COLUMNS = ["appId", "active", "position", "sample"] as const;
const PRO_COLUMNS = ["appId", "userId", "name", "phone", "status", "online", "lat", "lng", "radiusKm", "liveLat", "liveLng", "liveAt", "starsSum", "starsCount", "jobs", "sample"] as const;
const ORDER_COLUMNS = ["appId", "userId", "serviceId", "status", "proId", "at", "lat", "lng", "expiresAt", "cents", "payment", "paidAt", "doneAt", "warrantyUntil", "warrantyOf", "stars", "sample"] as const;
const flat = <R extends { data: object }>({ data, ...row }: R) => ({ ...data, ...row }) as unknown;

/** 331 The home services store on MySQL or MariaDB, on the site's one pool (lib/data `retryingPool`). */
export class MysqlHomeServicesStore implements HomeServicesStore {
  private db: Db;
  constructor(pool: mysql.Pool) {
    this.db = drizzle({ client: pool, schema, mode: "default" });
  }

  async getSettings(appId: string) {
    const [row] = await this.db.select().from(settingsT).where(eq(settingsT.appId, appId)).limit(1);
    return row?.settings ?? null;
  }
  async saveSettings(appId: string, settings: HsSettings, now: Date) {
    await this.db.insert(settingsT).values({ appId, settings, updatedAt: now }).onDuplicateKeyUpdate({ set: { settings, updatedAt: now } });
  }

  async listServices(appId: string) {
    return (await this.db.select().from(services).where(eq(services.appId, appId)).orderBy(asc(services.position), asc(services.id))).map((r) => flat(r) as HsService);
  }
  async createService(input: HsServiceInput) {
    const { columns, data } = split(input, SERVICE_COLUMNS);
    const [r] = await this.db.insert(services).values({ ...columns, data });
    return { ...input, id: Number(r.insertId) };
  }
  async updateService(appId: string, id: number, patch: Partial<Omit<HsServiceInput, "appId">>) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(services).where(and(eq(services.appId, appId), eq(services.id, id))).limit(1).for("update");
      if (!row) return false;
      const { columns, data } = split(patch as Partial<HsServiceInput>, SERVICE_COLUMNS);
      await tx.update(services).set({ ...columns, appId, data: { ...row.data, ...data } }).where(eq(services.id, id));
      return true;
    });
  }
  async deleteService(appId: string, id: number) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select({ id: services.id }).from(services).where(and(eq(services.appId, appId), eq(services.id, id))).limit(1).for("update");
      if (!row) return false;
      const [used] = await tx.select({ id: orders.id }).from(orders).where(and(eq(orders.appId, appId), eq(orders.serviceId, id))).limit(1);
      if (used) return false;
      await tx.delete(services).where(eq(services.id, id));
      return true;
    });
  }

  private async withServices(appId: string, rows: (typeof pros.$inferSelect)[], db: Db | Tx = this.db): Promise<HsPro[]> {
    if (rows.length === 0) return [];
    const links = await db
      .select({ proId: proServices.proId, serviceId: proServices.serviceId })
      .from(proServices)
      .where(and(eq(proServices.appId, appId), rows.length > 50 ? undefined : inArray(proServices.proId, rows.map((r) => r.id))))
      .orderBy(asc(proServices.serviceId));
    const of = new Map<number, number[]>();
    for (const l of links) of.set(l.proId, [...(of.get(l.proId) ?? []), l.serviceId]);
    return rows.map((r) => ({ ...(flat(r) as HsPro), services: of.get(r.id) ?? [] }));
  }
  async listPros(appId: string, status?: HsProStatus) {
    return this.withServices(appId, await this.db.select().from(pros).where(and(eq(pros.appId, appId), status ? eq(pros.status, status) : undefined)).orderBy(asc(pros.name), asc(pros.id)));
  }
  async getPro(appId: string, id: number) {
    const rows = await this.db.select().from(pros).where(and(eq(pros.appId, appId), eq(pros.id, id))).limit(1);
    return (await this.withServices(appId, rows))[0] ?? null;
  }
  async proOfUser(appId: string, userId: number, phone: string | null) {
    const mine = await this.db.select().from(pros).where(and(eq(pros.appId, appId), eq(pros.userId, userId))).limit(1);
    if (mine.length > 0) return (await this.withServices(appId, mine))[0]!;
    if (!phone) return null;
    await this.db.update(pros).set({ userId }).where(and(eq(pros.appId, appId), eq(pros.phone, phone), isNull(pros.userId)));
    const now = await this.db.select().from(pros).where(and(eq(pros.appId, appId), eq(pros.userId, userId))).limit(1);
    return (await this.withServices(appId, now))[0] ?? null;
  }
  private async setServices(tx: Tx, appId: string, proId: number, ids: number[]) {
    await tx.delete(proServices).where(and(eq(proServices.appId, appId), eq(proServices.proId, proId)));
    if (ids.length > 0) await tx.insert(proServices).values([...new Set(ids)].map((serviceId) => ({ appId, proId, serviceId })));
  }
  async createPro({ services: ids, ...input }: HsProInput, now: Date) {
    try {
      const id = await this.db.transaction(async (tx) => {
        const { columns, data } = split(input as Omit<HsPro, "services" | "id" | "createdAt">, PRO_COLUMNS);
        const [r] = await tx.insert(pros).values({ ...columns, data, createdAt: now });
        await this.setServices(tx, input.appId, Number(r.insertId), ids);
        return Number(r.insertId);
      });
      return this.getPro(input.appId, id);
    } catch (error) {
      if (isDuplicate(error)) return null;
      throw error;
    }
  }
  async updatePro(appId: string, id: number, { services: ids, ...patch }: HsProPatch) {
    try {
      return await this.db.transaction(async (tx) => {
        const [row] = await tx.select().from(pros).where(and(eq(pros.appId, appId), eq(pros.id, id))).limit(1).for("update");
        if (!row) return false;
        const { columns, data } = split(patch as Partial<Omit<HsPro, "services" | "id" | "createdAt">>, PRO_COLUMNS);
        await tx.update(pros).set({ ...columns, appId, data: { ...row.data, ...data } }).where(eq(pros.id, id));
        if (ids) await this.setServices(tx, appId, id, ids);
        return true;
      });
    } catch (error) {
      if (isDuplicate(error)) return false;
      throw error;
    }
  }
  async deletePro(appId: string, id: number) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select({ id: pros.id }).from(pros).where(and(eq(pros.appId, appId), eq(pros.id, id))).limit(1).for("update");
      if (!row) return false;
      const [used] = await tx.select({ id: orders.id }).from(orders).where(and(eq(orders.appId, appId), eq(orders.proId, id))).limit(1);
      if (used) return false;
      await tx.delete(pros).where(eq(pros.id, id));
      return true;
    });
  }

  async createOrder(input: HsOrderInput, now: Date) {
    const { columns, data } = split(input, ORDER_COLUMNS);
    const [r] = await this.db.insert(orders).values({ ...columns, data, createdAt: now, updatedAt: now });
    return { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now };
  }
  async getOrder(appId: string, id: number) {
    const [row] = await this.db.select().from(orders).where(and(eq(orders.appId, appId), eq(orders.id, id))).limit(1);
    return row ? (flat(row) as HsOrder) : null;
  }
  async listOrders(q: HsOrderQuery) {
    if (q.statuses?.length === 0) return { items: [], total: 0 };
    const where = and(
      eq(orders.appId, q.appId),
      q.userId === undefined ? undefined : eq(orders.userId, q.userId),
      q.proId === undefined ? undefined : eq(orders.proId, q.proId),
      q.serviceId === undefined ? undefined : eq(orders.serviceId, q.serviceId),
      q.statuses ? inArray(orders.status, [...q.statuses]) : undefined,
      q.from ? gte(orders.createdAt, q.from) : undefined,
      q.to ? lt(orders.createdAt, q.to) : undefined,
      q.rated ? isNotNull(orders.stars) : undefined,
    );
    const [rows, [n]] = await Promise.all([
      this.db
        .select()
        .from(orders)
        .where(where)
        .orderBy(desc(orders.id))
        .limit(q.limit ?? 50)
        .offset(q.offset ?? 0),
      this.db.select({ n: count() }).from(orders).where(where),
    ]);
    return { items: rows.map((r) => flat(r) as HsOrder), total: n?.n ?? 0 };
  }
  private async orderForUpdate(tx: Tx, appId: string, id: number) {
    const [row] = await tx.select().from(orders).where(and(eq(orders.appId, appId), eq(orders.id, id))).limit(1).for("update");
    return row ?? null;
  }
  private async writeOrder(tx: Tx, row: typeof orders.$inferSelect, patch: HsOrderPatch, now: Date): Promise<HsOrder> {
    const { columns, data } = split(patch as Partial<HsOrderInput>, ORDER_COLUMNS);
    const next = { ...row, ...columns, appId: row.appId, data: { ...row.data, ...data }, updatedAt: now };
    await tx.update(orders).set({ ...columns, appId: row.appId, data: next.data, updatedAt: now }).where(eq(orders.id, row.id));
    return flat(next) as HsOrder;
  }
  async moveOrder(appId: string, id: number, from: readonly HsOrderStatus[], patch: HsOrderPatch, now: Date) {
    return this.db.transaction(async (tx) => {
      const row = await this.orderForUpdate(tx, appId, id);
      return row && from.includes(row.status) ? this.writeOrder(tx, row, patch, now) : null;
    });
  }
  async listExpired(now: Date, limit: number) {
    return (await this.db.select().from(orders).where(and(eq(orders.status, "open"), lte(orders.expiresAt, now))).limit(limit)).map((r) => flat(r) as HsOrder);
  }

  async saveOffer(input: HsOfferInput, most: number, now: Date) {
    return this.db.transaction(async (tx) => {
      // The request is locked: its prices are counted, and it can't be given to another, between this look and the writing.
      const order = await this.orderForUpdate(tx, input.appId, input.orderId);
      if (!order || order.status !== "open") return null;
      const all = await tx.select().from(offers).where(and(eq(offers.appId, input.appId), eq(offers.orderId, input.orderId)));
      const mine = all.find((o) => o.proId === input.proId);
      if (mine?.status !== "open" && all.filter((o) => o.status === "open").length >= most) return null;
      if (mine) {
        await tx.update(offers).set({ ...input, status: "open", updatedAt: now }).where(eq(offers.id, mine.id));
        return { ...mine, ...input, status: "open" as const, updatedAt: now };
      }
      const [r] = await tx.insert(offers).values({ ...input, status: "open", createdAt: now, updatedAt: now });
      return { ...input, id: Number(r.insertId), status: "open" as const, createdAt: now, updatedAt: now };
    });
  }
  async listOffers(appId: string, orderIds: number[]): Promise<HsOffer[]> {
    return orderIds.length === 0 ? [] : this.db.select().from(offers).where(and(eq(offers.appId, appId), inArray(offers.orderId, orderIds))).orderBy(asc(offers.id));
  }
  async withdrawOffer(appId: string, orderId: number, proId: number, now: Date) {
    const [r] = await this.db.update(offers).set({ status: "withdrawn", updatedAt: now }).where(and(eq(offers.appId, appId), eq(offers.orderId, orderId), eq(offers.proId, proId), eq(offers.status, "open")));
    return r.affectedRows === 1;
  }
  async chooseOffer(...[appId, orderId, offerId, patch, now]: Parameters<HomeServicesStore["chooseOffer"]>) {
    return this.db.transaction(async (tx) => {
      const order = await this.orderForUpdate(tx, appId, orderId);
      if (!order || order.status !== "open") return null;
      const [offer] = await tx.select().from(offers).where(and(eq(offers.appId, appId), eq(offers.orderId, orderId), eq(offers.id, offerId), eq(offers.status, "open"))).limit(1).for("update");
      if (!offer) return null;
      await tx.update(offers).set({ status: sql`if(${offers.id} = ${offerId}, 'chosen', 'lost')`, updatedAt: now }).where(and(eq(offers.orderId, orderId), eq(offers.status, "open")));
      return this.writeOrder(tx, order, patch(flat(order) as HsOrder, offer), now);
    });
  }

  async rateOrder(appId: string, id: number, stars: number, review: string | null, now: Date) {
    return this.db.transaction(async (tx) => {
      const order = await this.orderForUpdate(tx, appId, id);
      if (!order || order.status !== "done" || order.stars !== null) return false;
      await this.writeOrder(tx, order, { stars, review }, now);
      if (order.proId !== null) await tx.update(pros).set({ starsSum: sql`${pros.starsSum} + ${stars}`, starsCount: sql`${pros.starsCount} + 1` }).where(and(eq(pros.appId, appId), eq(pros.id, order.proId)));
      return true;
    });
  }
  async finishOrder(appId: string, id: number, patch: HsOrderPatch, cents: number, now: Date) {
    return this.db.transaction(async (tx) => {
      const order = await this.orderForUpdate(tx, appId, id);
      if (!order || order.status !== "working" || order.proId === null) return null;
      const next = await this.writeOrder(tx, order, patch, now);
      await tx.update(pros).set({ jobs: sql`${pros.jobs} + 1` }).where(and(eq(pros.appId, appId), eq(pros.id, order.proId)));
      if (cents !== 0) await tx.insert(money).values({ appId, proId: order.proId, orderId: id, kind: "job", cents, note: null, at: now });
      return next;
    });
  }

  async addMessage(input: Omit<HsMessage, "id">) {
    const [r] = await this.db.insert(messages).values(input);
    return { ...input, id: Number(r.insertId) };
  }
  async listMessages(appId: string, orderId: number, after = 0): Promise<HsMessage[]> {
    return this.db.select().from(messages).where(and(eq(messages.appId, appId), eq(messages.orderId, orderId), gt(messages.id, after))).orderBy(asc(messages.id));
  }

  async createComplaint(input: Omit<HsComplaint, "id" | "createdAt" | "updatedAt">, now: Date) {
    const [r] = await this.db.insert(complaints).values({ ...input, createdAt: now, updatedAt: now });
    return { ...input, id: Number(r.insertId), createdAt: now, updatedAt: now };
  }
  async listComplaints(q: Parameters<HomeServicesStore["listComplaints"]>[0]): Promise<HsComplaint[]> {
    return this.db
      .select()
      .from(complaints)
      .where(and(eq(complaints.appId, q.appId), q.status ? eq(complaints.status, q.status) : undefined, q.orderId === undefined ? undefined : eq(complaints.orderId, q.orderId)))
      .orderBy(desc(complaints.id))
      .limit(500);
  }
  async updateComplaint(appId: string, id: number, patch: Partial<Pick<HsComplaint, "status" | "reply">>, now: Date) {
    const mine = and(eq(complaints.appId, appId), eq(complaints.id, id));
    await this.db.update(complaints).set({ ...patch, updatedAt: now }).where(mine);
    return (await this.db.select().from(complaints).where(mine).limit(1))[0] ?? null;
  }

  async addMoney(input: Omit<HsMoney, "id">) {
    const [r] = await this.db.insert(money).values(input);
    return { ...input, id: Number(r.insertId) };
  }
  async listMoney(q: Parameters<HomeServicesStore["listMoney"]>[0]): Promise<HsMoney[]> {
    return this.db
      .select()
      .from(money)
      .where(and(eq(money.appId, q.appId), q.proId === undefined ? undefined : eq(money.proId, q.proId), q.from ? gte(money.at, q.from) : undefined, q.to ? lt(money.at, q.to) : undefined))
      .orderBy(desc(money.id))
      .limit(q.limit ?? 200);
  }
  async balances(appId: string) {
    const rows = await this.db.select({ proId: money.proId, cents: sum(money.cents) }).from(money).where(eq(money.appId, appId)).groupBy(money.proId);
    return new Map(rows.map((r) => [r.proId, Number(r.cents ?? 0)]));
  }
}
