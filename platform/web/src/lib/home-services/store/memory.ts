import type { HomeServicesStore, HsOrderQuery } from ".";
import type { HsComplaint, HsMessage, HsMoney, HsOffer, HsOfferInput, HsOrder, HsOrderInput, HsOrderPatch, HsOrderStatus, HsPro, HsProInput, HsProPatch, HsProStatus, HsService, HsServiceInput, HsSettings } from "../types";

const clone = <T>(value: T): T => structuredClone(value);

/** 331 The home services store in memory: tests and local runs. */
export class MemoryHomeServicesStore implements HomeServicesStore {
  private settings = new Map<string, HsSettings>();
  private services = new Map<number, HsService>();
  private pros = new Map<number, HsPro>();
  private orders = new Map<number, HsOrder>();
  private offers = new Map<number, HsOffer>();
  private messages: HsMessage[] = [];
  private complaints = new Map<number, HsComplaint>();
  private money: HsMoney[] = [];
  private next = 1;

  private own<T extends { appId: string }>(rows: Map<number, T>, appId: string, id: number): T | null {
    const row = rows.get(id);
    return row && row.appId === appId ? row : null;
  }
  private of<T extends { appId: string }>(rows: Map<number, T>, appId: string): T[] {
    return [...rows.values()].filter((r) => r.appId === appId);
  }

  async getSettings(appId: string) {
    return clone(this.settings.get(appId) ?? null);
  }
  async saveSettings(appId: string, settings: HsSettings) {
    this.settings.set(appId, clone(settings));
  }

  async listServices(appId: string) {
    return clone(this.of(this.services, appId).sort((a, b) => a.position - b.position || a.id - b.id));
  }
  async createService(input: HsServiceInput) {
    const row: HsService = { ...clone(input), id: this.next++ };
    this.services.set(row.id, row);
    return clone(row);
  }
  async updateService(appId: string, id: number, patch: Partial<Omit<HsServiceInput, "appId">>) {
    const row = this.own(this.services, appId, id);
    if (row) Object.assign(row, clone(patch));
    return row !== null;
  }
  async deleteService(appId: string, id: number) {
    if (!this.own(this.services, appId, id) || this.of(this.orders, appId).some((o) => o.serviceId === id)) return false;
    for (const pro of this.of(this.pros, appId)) pro.services = pro.services.filter((s) => s !== id);
    return this.services.delete(id);
  }

  private phoneTaken(appId: string, phone: string | null | undefined, except: number | null = null) {
    return !!phone && this.of(this.pros, appId).some((p) => p.phone === phone && p.id !== except);
  }
  async listPros(appId: string, status?: HsProStatus) {
    return clone(
      this.of(this.pros, appId)
        .filter((p) => !status || p.status === status)
        .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id),
    );
  }
  async getPro(appId: string, id: number) {
    return clone(this.own(this.pros, appId, id));
  }
  async proOfUser(appId: string, userId: number, phone: string | null) {
    const all = this.of(this.pros, appId);
    const mine = all.find((p) => p.userId === userId);
    if (mine) return clone(mine);
    const byPhone = phone ? all.find((p) => p.userId === null && p.phone === phone) : undefined;
    if (!byPhone) return null;
    byPhone.userId = userId;
    return clone(byPhone);
  }
  async createPro(input: HsProInput, now: Date) {
    if (this.phoneTaken(input.appId, input.phone)) return null;
    const row: HsPro = { liveLat: null, liveLng: null, liveAt: null, starsSum: 0, starsCount: 0, jobs: 0, ...clone(input), id: this.next++, createdAt: now };
    this.pros.set(row.id, row);
    return clone(row);
  }
  async updatePro(appId: string, id: number, patch: HsProPatch) {
    const row = this.own(this.pros, appId, id);
    if (!row || this.phoneTaken(appId, patch.phone, id)) return false;
    Object.assign(row, clone(patch));
    return true;
  }
  async deletePro(appId: string, id: number) {
    if (!this.own(this.pros, appId, id) || this.of(this.orders, appId).some((o) => o.proId === id)) return false;
    for (const offer of this.of(this.offers, appId)) if (offer.proId === id) this.offers.delete(offer.id);
    this.money = this.money.filter((m) => m.proId !== id);
    return this.pros.delete(id);
  }

  async createOrder(input: HsOrderInput, now: Date) {
    const row: HsOrder = { ...clone(input), id: this.next++, createdAt: now, updatedAt: now };
    this.orders.set(row.id, row);
    return clone(row);
  }
  async getOrder(appId: string, id: number) {
    return clone(this.own(this.orders, appId, id));
  }
  async listOrders(q: HsOrderQuery) {
    const all = this.of(this.orders, q.appId)
      .filter(
        (o) =>
          (q.userId === undefined || o.userId === q.userId) &&
          (q.proId === undefined || o.proId === q.proId) &&
          (q.serviceId === undefined || o.serviceId === q.serviceId) &&
          (!q.statuses || q.statuses.includes(o.status)) &&
          (!q.from || o.createdAt >= q.from) &&
          (!q.to || o.createdAt < q.to) &&
          (!q.rated || o.stars !== null),
      )
      .sort((a, b) => b.id - a.id);
    const offset = q.offset ?? 0;
    return { items: clone(all.slice(offset, offset + (q.limit ?? 50))), total: all.length };
  }
  async moveOrder(appId: string, id: number, from: readonly HsOrderStatus[], patch: HsOrderPatch, now: Date) {
    const row = this.own(this.orders, appId, id);
    if (!row || !from.includes(row.status)) return null;
    Object.assign(row, clone(patch), { updatedAt: now });
    return clone(row);
  }
  async listExpired(now: Date, limit: number) {
    return clone([...this.orders.values()].filter((o) => o.status === "open" && o.expiresAt <= now).slice(0, limit));
  }

  async saveOffer(input: HsOfferInput, most: number, now: Date) {
    const order = this.own(this.orders, input.appId, input.orderId);
    if (!order || order.status !== "open") return null;
    const all = this.of(this.offers, input.appId).filter((o) => o.orderId === input.orderId);
    const mine = all.find((o) => o.proId === input.proId);
    if (mine?.status !== "open" && all.filter((o) => o.status === "open").length >= most) return null;
    if (mine) {
      Object.assign(mine, clone(input), { status: "open", updatedAt: now });
      return clone(mine);
    }
    const row: HsOffer = { ...clone(input), id: this.next++, status: "open", createdAt: now, updatedAt: now };
    this.offers.set(row.id, row);
    return clone(row);
  }
  async listOffers(appId: string, orderIds: number[]) {
    return clone(this.of(this.offers, appId).filter((o) => orderIds.includes(o.orderId)));
  }
  async withdrawOffer(appId: string, orderId: number, proId: number, now: Date) {
    const mine = this.of(this.offers, appId).find((o) => o.orderId === orderId && o.proId === proId && o.status === "open");
    if (mine) Object.assign(mine, { status: "withdrawn", updatedAt: now });
    return mine !== undefined;
  }
  async chooseOffer(...[appId, orderId, offerId, patch, now]: Parameters<HomeServicesStore["chooseOffer"]>) {
    const order = this.own(this.orders, appId, orderId);
    const offer = this.own(this.offers, appId, offerId);
    if (!order || order.status !== "open" || !offer || offer.orderId !== orderId || offer.status !== "open") return null;
    for (const o of this.of(this.offers, appId)) if (o.orderId === orderId && o.status === "open") Object.assign(o, { status: o.id === offerId ? "chosen" : "lost", updatedAt: now });
    Object.assign(order, clone(patch(clone(order), clone(offer))), { updatedAt: now });
    return clone(order);
  }

  async rateOrder(appId: string, id: number, stars: number, review: string | null, now: Date) {
    const order = this.own(this.orders, appId, id);
    if (!order || order.status !== "done" || order.stars !== null) return false;
    Object.assign(order, { stars, review, updatedAt: now });
    const pro = order.proId === null ? null : this.own(this.pros, appId, order.proId);
    if (pro) {
      pro.starsSum += stars;
      pro.starsCount += 1;
    }
    return true;
  }
  async finishOrder(appId: string, id: number, patch: HsOrderPatch, cents: number, now: Date) {
    const order = this.own(this.orders, appId, id);
    if (!order || order.status !== "working" || order.proId === null) return null;
    Object.assign(order, clone(patch), { updatedAt: now });
    const pro = this.own(this.pros, appId, order.proId);
    if (pro) pro.jobs += 1;
    if (cents !== 0) this.money.push({ id: this.next++, appId, proId: order.proId, orderId: id, kind: "job", cents, note: null, at: now });
    return clone(order);
  }

  async addMessage(input: Omit<HsMessage, "id">) {
    const row = { ...clone(input), id: this.next++ };
    this.messages.push(row);
    return clone(row);
  }
  async listMessages(appId: string, orderId: number, after = 0) {
    return clone(this.messages.filter((m) => m.appId === appId && m.orderId === orderId && m.id > after));
  }

  async createComplaint(input: Omit<HsComplaint, "id" | "createdAt" | "updatedAt">, now: Date) {
    const row: HsComplaint = { ...clone(input), id: this.next++, createdAt: now, updatedAt: now };
    this.complaints.set(row.id, row);
    return clone(row);
  }
  async listComplaints(q: Parameters<HomeServicesStore["listComplaints"]>[0]) {
    return clone(
      this.of(this.complaints, q.appId)
        .filter((c) => (!q.status || c.status === q.status) && (q.orderId === undefined || c.orderId === q.orderId))
        .sort((a, b) => b.id - a.id),
    );
  }
  async updateComplaint(appId: string, id: number, patch: Partial<Pick<HsComplaint, "status" | "reply">>, now: Date) {
    const row = this.own(this.complaints, appId, id);
    if (row) Object.assign(row, patch, { updatedAt: now });
    return clone(row);
  }

  async addMoney(input: Omit<HsMoney, "id">) {
    const row = { ...clone(input), id: this.next++ };
    this.money.push(row);
    return clone(row);
  }
  async listMoney(q: Parameters<HomeServicesStore["listMoney"]>[0]) {
    return clone(
      this.money
        .filter((m) => m.appId === q.appId && (q.proId === undefined || m.proId === q.proId) && (!q.from || m.at >= q.from) && (!q.to || m.at < q.to))
        .sort((a, b) => b.id - a.id)
        .slice(0, q.limit ?? 200),
    );
  }
  async balances(appId: string) {
    const out = new Map<number, number>();
    for (const m of this.money) if (m.appId === appId) out.set(m.proId, (out.get(m.proId) ?? 0) + m.cents);
    return out;
  }
}
