import { describe, expect, it } from "vitest";
import { DEFAULT_HS_SETTINGS } from "@/lib/home-services/settings";
import type { HomeServicesStore } from "@/lib/home-services/store";
import type { HsOrderInput, HsProInput } from "@/lib/home-services/types";

/** 331 What every home services store does, in memory and on the database. */
export function homeServicesStoreSuite(name: string, setup: () => Promise<{ store: HomeServicesStore; app: string; other: string; user: () => Promise<number> }>) {
  const now = new Date("2027-01-02T09:00:00.000Z");
  const later = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
  const pro = (appId: string, services: number[], extra: Partial<HsProInput> = {}): HsProInput => ({
    appId,
    userId: null,
    name: "حسن عبد الله",
    phone: null,
    status: "active",
    online: true,
    services,
    lat: 27.2579,
    lng: 33.8116,
    radiusKm: 10,
    sample: false,
    bio: null,
    photo: null,
    works: [],
    documents: [],
    address: null,
    commissionPercent: null,
    reason: null,
    ...extra,
  });
  const order = (appId: string, userId: number | null, serviceId: number, extra: Partial<HsOrderInput> = {}): HsOrderInput => ({
    appId,
    userId,
    serviceId,
    status: "open",
    proId: null,
    at: null,
    lat: 27.25,
    lng: 33.81,
    expiresAt: later(30),
    cents: null,
    payment: "cash",
    paidAt: null,
    doneAt: null,
    warrantyUntil: null,
    warrantyOf: null,
    stars: null,
    sample: false,
    problem: "تسريب ماء",
    note: null,
    photos: [],
    address: "شارع النصر",
    details: null,
    customerName: "منى",
    customerPhone: "+201000000000",
    wantedProId: null,
    passed: [],
    steps: [],
    warrantyDays: 0,
    commissionCents: 0,
    review: null,
    cancelledBy: null,
    lang: "ar",
    ...extra,
  });
  const service = (appId: string, position = 0) => ({ appId, active: true, position, sample: false, name: { text: "سباكة" }, job: { text: "سبّاك" }, image: null, problems: [{ text: "تسريب ماء" }] });

  describe(name, () => {
    it("keeps each app's settings and services, in the company's order", async () => {
      const { store, app, other } = await setup();
      expect(await store.getSettings(app)).toBeNull();
      await store.saveSettings(app, { ...DEFAULT_HS_SETTINGS, commissionPercent: 12 }, now);
      await store.saveSettings(app, { ...DEFAULT_HS_SETTINGS, commissionPercent: 15 }, now);
      expect((await store.getSettings(app))?.commissionPercent).toBe(15);
      const b = await store.createService(service(app, 2));
      const a = await store.createService(service(app, 1));
      await store.createService(service(other));
      expect((await store.listServices(app)).map((s) => s.id)).toEqual([a.id, b.id]);
      expect(await store.updateService(app, b.id, { position: 0, active: false })).toBe(true);
      expect(await store.updateService(other, b.id, { active: true })).toBe(false);
      const list = await store.listServices(app);
      expect(list.map((s) => [s.id, s.active, s.name.text])).toEqual([[b.id, false, "سباكة"], [a.id, true, "سباكة"]]);
      await store.createOrder(order(app, null, a.id), now);
      expect(await store.deleteService(app, a.id)).toBe(false);
      expect(await store.deleteService(app, b.id)).toBe(true);
    });

    it("knows a professional by the number they signed in with, one a number", async () => {
      const { store, app, other, user } = await setup();
      const s = await store.createService(service(app));
      const me = await user();
      const made = (await store.createPro(pro(app, [s.id], { phone: "+201012345678" }), now))!;
      expect(made).toMatchObject({ services: [s.id], starsCount: 0, liveAt: null });
      expect(await store.createPro(pro(app, [s.id], { phone: "+201012345678" }), now)).toBeNull();
      expect(await store.proOfUser(app, me, "+201099999999")).toBeNull();
      expect((await store.proOfUser(app, me, "+201012345678"))?.id).toBe(made.id);
      // Theirs from then on, whatever number they have.
      expect((await store.proOfUser(app, me, null))?.id).toBe(made.id);
      expect(await store.proOfUser(app, await user(), "+201012345678")).toBeNull();
      const two = (await store.createPro(pro(app, [], { name: "ا", phone: "+201012345679", status: "waiting" }), now))!;
      expect(await store.updatePro(app, two.id, { phone: "+201012345678" })).toBe(false);
      expect(await store.updatePro(app, two.id, { services: [s.id], status: "active", bio: "خبرة" })).toBe(true);
      expect(await store.getPro(app, two.id)).toMatchObject({ services: [s.id], status: "active", bio: "خبرة", phone: "+201012345679" });
      expect(await store.getPro(other, two.id)).toBeNull();
      expect((await store.listPros(app, "active")).map((p) => p.id)).toEqual([two.id, made.id]);
      expect(await store.deletePro(app, two.id)).toBe(true);
    });

    it("takes prices up to the most, and gives the job to one", async () => {
      const { store, app, user } = await setup();
      const s = await store.createService(service(app));
      const ids = [];
      for (let i = 0; i < 4; i++) ids.push((await store.createPro(pro(app, [s.id]), now))!.id);
      const me = await user();
      const o = await store.createOrder(order(app, me, s.id), now);
      const offer = (proId: number, cents: number) => store.saveOffer({ appId: app, orderId: o.id, proId, cents, minutes: 20, warrantyDays: 30, note: null }, 3, now);
      const [a, b] = [await offer(ids[0]!, 250_00), await offer(ids[1]!, 220_00)];
      await offer(ids[2]!, 300_00);
      expect(await offer(ids[3]!, 200_00)).toBeNull();
      // A new price of the same professional takes no more room.
      expect((await offer(ids[0]!, 240_00))?.id).toBe(a!.id);
      expect(await store.withdrawOffer(app, o.id, ids[2]!, now)).toBe(true);
      expect(await offer(ids[3]!, 200_00)).not.toBeNull();
      const chosen = await Promise.all([a!.id, b!.id].map((id) => store.chooseOffer(app, o.id, id, (_, f) => ({ status: "chosen", proId: f.proId, cents: f.cents }), now)));
      expect(chosen.filter(Boolean)).toHaveLength(1);
      const now2 = (await store.getOrder(app, o.id))!;
      expect([240_00, 220_00]).toContain(now2.cents);
      const statuses = (await store.listOffers(app, [o.id])).map((f) => f.status).sort();
      expect(statuses).toEqual(["chosen", "lost", "lost", "withdrawn"]);
      expect(await offer(ids[3]!, 100_00)).toBeNull();
      expect(await store.deletePro(app, now2.proId!)).toBe(false);
    });

    it("moves an order only from where it is, and counts what is done once", async () => {
      const { store, app, user } = await setup();
      const s = await store.createService(service(app));
      const p = (await store.createPro(pro(app, [s.id]), now))!;
      const me = await user();
      const o = await store.createOrder(order(app, me, s.id, { status: "working", proId: p.id, cents: 250_00 }), now);
      expect(await store.moveOrder(app, o.id, ["open"], { status: "cancelled" }, now)).toBeNull();
      expect(await store.rateOrder(app, o.id, 5, null, now)).toBe(false);
      const done = await Promise.all([0, 1].map(() => store.finishOrder(app, o.id, { status: "done", doneAt: now, commissionCents: 25_00 }, -25_00, now)));
      expect(done.filter(Boolean)).toHaveLength(1);
      expect(await store.rateOrder(app, o.id, 4, "ممتاز", now)).toBe(true);
      expect(await store.rateOrder(app, o.id, 1, null, now)).toBe(false);
      expect(await store.getPro(app, p.id)).toMatchObject({ jobs: 1, starsSum: 4, starsCount: 1 });
      expect(await store.getOrder(app, o.id)).toMatchObject({ stars: 4, review: "ممتاز", commissionCents: 25_00, problem: "تسريب ماء" });
      await store.addMoney({ appId: app, proId: p.id, orderId: null, kind: "payout", cents: 10_00, note: "نقدًا", at: later(1) });
      expect((await store.balances(app)).get(p.id)).toBe(-15_00);
      expect((await store.listMoney({ appId: app, proId: p.id })).map((m) => m.kind)).toEqual(["payout", "job"]);
    });

    it("lists by person, professional and status, and finds what ran out of time", async () => {
      const { store, app, other, user } = await setup();
      const s = await store.createService(service(app));
      const [me, you] = [await user(), await user()];
      const a = await store.createOrder(order(app, me, s.id, { expiresAt: later(-1) }), now);
      const b = await store.createOrder(order(app, me, s.id, { status: "done" }), now);
      await store.createOrder(order(app, you, s.id), now);
      expect((await store.listOrders({ appId: app, userId: me })).items.map((o) => o.id)).toEqual([b.id, a.id]);
      expect((await store.listOrders({ appId: app, statuses: ["open"] })).total).toBe(2);
      expect((await store.listOrders({ appId: other })).total).toBe(0);
      expect((await store.listExpired(now, 1000)).filter((o) => o.appId === app).map((o) => o.id)).toEqual([a.id]);
    });

    it("keeps what was written, and complaints", async () => {
      const { store, app, user } = await setup();
      const s = await store.createService(service(app));
      const me = await user();
      const o = await store.createOrder(order(app, me, s.id), now);
      const first = await store.addMessage({ appId: app, orderId: o.id, from: "customer", text: "أين أنت؟", at: now });
      await store.addMessage({ appId: app, orderId: o.id, from: "pro", text: "في الطريق", at: now });
      expect((await store.listMessages(app, o.id)).map((m) => m.text)).toEqual(["أين أنت؟", "في الطريق"]);
      expect(await store.listMessages(app, o.id, first.id)).toHaveLength(1);
      const c = await store.createComplaint({ appId: app, orderId: o.id, userId: me, text: "لم يصل", photos: [], status: "open", reply: null }, now);
      expect(await store.updateComplaint(app, c.id, { status: "answered", reply: "نعتذر" }, now)).toMatchObject({ status: "answered", reply: "نعتذر" });
      expect(await store.listComplaints({ appId: app, status: "open" })).toEqual([]);
      expect(await store.listComplaints({ appId: app, orderId: o.id })).toHaveLength(1);
    });
  });
}
