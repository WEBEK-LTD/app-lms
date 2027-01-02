import { describe, expect, it } from "vitest";
import { ENGINES } from "@/lib/app/kinds";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { ar, en, tr } from "@/i18n/dashboard/home-services";
import { HS_ERRORS, readHsPhone } from "@/lib/home-services/forms";
import { answerHsComplaint, cancelHsOrder, deleteHsPro, deleteHsService, giveHsOrder, mayBeGiven, moveHsPro, moveHsService, recordHsMoney, saveHsPro, saveHsService, saveHsSettings, setHsProStatus, type HsOffice } from "@/lib/home-services/office";
import { hsReportOf, localDayStart, readHsReport, walletsOf } from "@/lib/home-services/report";
import { makeHomeServicesSamples } from "@/lib/home-services/samples";
import { DEFAULT_HS_SETTINGS } from "@/lib/home-services/settings";
import { MemoryHomeServicesStore } from "@/lib/home-services/store/memory";
import { HS_COMPLAINT_STATUSES, HS_OFFER_STATUSES, HS_ORDER_STATUSES, HS_PRO_STATUSES, type HsOrder, type HsOrderInput } from "@/lib/home-services/types";
import { pathPermission } from "@/lib/team/permissions";

/** 331 The company's desk: its services, professionals, requests, complaints, money, settings and reports. */
const NOW = new Date("2027-03-10T09:00:00Z");

async function desk() {
  const data = new MemoryStore();
  const hs = new MemoryHomeServicesStore();
  const owner = await data.createUser({ email: "o@hs.test", name: "Hoda", passwordHash: null, now: NOW });
  const client = await data.createClient({ userId: owner.id, whatsapp: "+201012345678", siteUrl: "", now: NOW });
  const app: App = { ...newApp(client.id, null, NOW, "home_services"), section: "studio", backend: "hosted", connector: { kind: "home_services" } };
  await data.createApp(app);
  const settings = { ...DEFAULT_HS_SETTINGS, currency: "EGP" as const, timeZone: "Africa/Cairo" };
  await hs.saveSettings(app.id, settings);
  await makeHomeServicesSamples({ hs, app, now: NOW, lang: "en", sample: false });
  const log: string[] = [];
  const o: HsOffice = { hs, data, app, settings, now: NOW, log: async (what) => void log.push(what) };
  const mona = (await data.createHostedUser({ appId: app.id, phone: "+447700900101", name: "Mona", email: null, city: null, now: NOW }))!;
  const services = await hs.listServices(app.id);
  const pros = (await hs.listPros(app.id)).sort((a, b) => a.id - b.id);
  const order = (patch: Partial<HsOrderInput> = {}, at = NOW): Promise<HsOrder> =>
    hs.createOrder({ appId: app.id, userId: mona.id, serviceId: services[0]!.id, status: "open", proId: null, at: null, lat: pros[0]!.lat, lng: pros[0]!.lng, expiresAt: new Date(at.getTime() + 1_800_000), cents: null, payment: "cash", paidAt: null, doneAt: null, warrantyUntil: null, warrantyOf: null, stars: null, sample: false, problem: "A leak", note: null, photos: [], address: "Al Nasr Street", details: null, customerName: "Mona", customerPhone: mona.phone, wantedProId: null, passed: [], steps: [], warrantyDays: 0, commissionCents: 0, review: null, cancelledBy: null, lang: "en", ...patch }, at);
  const told = async (user = mona) => (await data.listHostedNotifications({ appId: app.id, userId: user.id, since: new Date(NOW.getTime() - 1000), page: 1, perPage: 50 })).items;
  return { o, hs, data, app, settings, log, mona, services, pros, order, told };
}

const person = (patch: object = {}) => ({ name: "Tarek Hamdy", phone: "+44 7700 900300", services: [1], lat: 30.05, lng: 31.33, address: "", radiusKm: "10", commissionPercent: "", bio: "", photo: null, works: [], ...patch });

describe("331 the company's desk", () => {
  it("keeps its services in its own order, and never loses one that is used", async () => {
    const { o, hs, app, services, pros } = await desk();
    const input = { name: { text: "Air conditioning", in: {} }, job: { text: "AC technician", in: {} }, image: null, problems: [{ text: "No cold air", in: {} }, { text: " ", in: {} }], active: true };
    const made = await saveHsService(o, null, input);
    expect(made.ok).toBe(true);
    const id = made.ok ? made.id : 0;
    expect((await hs.listServices(app.id)).at(-1)).toMatchObject({ id, problems: [{ text: "No cold air" }] });
    await moveHsService(o, id, -1);
    expect((await hs.listServices(app.id)).at(-2)!.id).toBe(id);
    await moveHsService(o, services[0]!.id, -1);
    expect((await hs.listServices(app.id))[0]!.id).toBe(services[0]!.id);
    expect(await deleteHsService(o, pros[0]!.services[0]!)).toEqual({ ok: false, reason: "serviceUsed" });
    expect(await deleteHsService(o, id)).toEqual({ ok: true });
    expect(await saveHsService(o, null, { ...input, name: { text: "", in: {} } })).toMatchObject({ ok: false, reason: "check" });
    expect(await saveHsService(o, 9_999, input)).toMatchObject({ ok: false, reason: "gone" });
    // A picture of another account's is refused.
    expect(await saveHsService(o, null, { ...input, image: { asset: crypto.randomUUID() } })).toEqual({ ok: false, reason: "photo" });
  });

  it("adds professionals by their number, one each, and welcomes or refuses who applied", async () => {
    const { o, hs, app, services } = await desk();
    const does = [services[0]!.id];
    expect(await saveHsPro(o, null, person({ services: does, phone: "123", radiusKm: "0" }))).toEqual({ ok: false, reason: "check", errors: { phone: "phone", radiusKm: "number" } });
    expect(await saveHsPro(o, null, person({ services: [999] }))).toMatchObject({ errors: { services: "required" } });
    const made = await saveHsPro(o, null, person({ services: does, commissionPercent: "7.5" }));
    const id = made.ok ? made.id : 0;
    expect(await hs.getPro(app.id, id)).toMatchObject({ status: "active", online: true, phone: "+447700900300", commissionPercent: 7.5, address: null });
    expect(await saveHsPro(o, null, person({ services: does }))).toEqual({ ok: false, reason: "phoneTaken", errors: { phone: "phone" } });
    await hs.updatePro(app.id, id, { status: "waiting", online: false });
    expect(await setHsProStatus(o, id, "refused", " ")).toMatchObject({ ok: false, reason: "check" });
    await setHsProStatus(o, id, "refused", "The card can't be read.");
    expect(await hs.getPro(app.id, id)).toMatchObject({ status: "refused", reason: "The card can't be read.", online: false });
    await setHsProStatus(o, id, "active");
    expect(await hs.getPro(app.id, id)).toMatchObject({ status: "active", reason: null, online: true });
    await setHsProStatus(o, id, "paused");
    expect(mayBeGiven(await hs.listPros(app.id), does[0]!).some((p) => p.id === id)).toBe(false);
    expect(await moveHsPro(o, id, { lat: 30.1, lng: 31.4 })).toEqual({ ok: true });
    expect(await moveHsPro(o, id, { lat: 300, lng: 31.4 })).toMatchObject({ ok: false });
    expect(await deleteHsPro(o, id)).toEqual({ ok: true });
  });

  it("gives a waiting request at a price it agreed, once, and both are told; or cancels it", async () => {
    const { o, hs, app, data, pros, services, order, told } = await desk();
    const worker = (await data.createHostedUser({ appId: app.id, phone: "+447700900102", name: "Hassan", email: null, city: null, now: NOW }))!;
    await hs.updatePro(app.id, pros[0]!.id, { userId: worker.id, phone: worker.phone });
    const late = await order({ expiresAt: new Date(NOW.getTime() - 60_000) });
    expect(await giveHsOrder(o, late.id, { proId: pros[0]!.id, price: "0" })).toMatchObject({ errors: { price: "price" } });
    expect(await giveHsOrder(o, late.id, { proId: pros[0]!.id, price: "350" })).toEqual({ ok: true });
    expect(await hs.getOrder(app.id, late.id)).toMatchObject({ status: "chosen", proId: pros[0]!.id, cents: 350_00 });
    expect(await told()).toHaveLength(1);
    expect(await told(worker)).toHaveLength(1);
    expect(await giveHsOrder(o, late.id, { proId: pros[0]!.id, price: "350" })).toEqual({ ok: false, reason: "moved" });
    expect(await cancelHsOrder(o, late.id)).toEqual({ ok: true });
    expect(await hs.getOrder(app.id, late.id)).toMatchObject({ status: "cancelled", cancelledBy: "company" });
    expect(await told()).toHaveLength(2);
    expect(await told(worker)).toHaveLength(2);
    expect(await cancelHsOrder(o, late.id)).toEqual({ ok: false, reason: "moved" });
    expect(await deleteHsService(o, services[0]!.id)).toMatchObject({ ok: false });
    expect(await deleteHsPro(o, pros[0]!.id)).toEqual({ ok: false, reason: "proJobs" });
  });

  it("answers a complaint, and the customer gets it", async () => {
    const { o, hs, app, mona, order, told } = await desk();
    const job = await order({ status: "done", doneAt: NOW });
    const c = await hs.createComplaint({ appId: app.id, orderId: job.id, userId: mona.id, text: "It leaks again.", photos: [], status: "open", reply: null }, NOW);
    expect(await answerHsComplaint(o, c.id, " ", false)).toMatchObject({ ok: false, reason: "check" });
    await answerHsComplaint(o, c.id, "We're coming back tomorrow, free.", false);
    expect(await hs.listComplaints({ appId: app.id })).toMatchObject([{ status: "answered", reply: "We're coming back tomorrow, free." }]);
    await answerHsComplaint(o, c.id, "", true);
    expect(await hs.listComplaints({ appId: app.id })).toMatchObject([{ status: "closed", reply: "We're coming back tomorrow, free." }]);
    expect(await told()).toHaveLength(1);
  });

  it("records money that changed hands, and the wallets say who owes whom", async () => {
    const { o, hs, app, pros } = await desk();
    await hs.addMoney({ appId: app.id, proId: pros[0]!.id, orderId: null, kind: "job", cents: -30_00, note: null, at: NOW });
    await hs.addMoney({ appId: app.id, proId: pros[1]!.id, orderId: null, kind: "job", cents: 90_00, note: null, at: NOW });
    expect(walletsOf(await hs.balances(app.id))).toEqual({ owed: 90_00, owing: 30_00 });
    await recordHsMoney(o, pros[0]!.id, { way: "took", amount: "30", note: "" });
    await recordHsMoney(o, pros[1]!.id, { way: "gave", amount: "40.50", note: "Bank" });
    const now = await hs.balances(app.id);
    expect(now.get(pros[0]!.id) ?? 0).toBe(0);
    expect(now.get(pros[1]!.id)).toBe(49_50);
    expect(await recordHsMoney(o, pros[1]!.id, { way: "gave", amount: "none", note: "" })).toMatchObject({ errors: { amount: "price" } });
  });

  it("saves its settings, without cards until they are set up, nor another currency once there are jobs", async () => {
    const { o, hs, app, settings, order } = await desk();
    const input = { ...settings, commissionPercent: "12", warrantyDays: "20", offers: { minutes: "45", most: "4" }, phone: "+447700900100" };
    expect(await saveHsSettings(o, { ...input, payment: { cash: true, card: true } }, false)).toEqual({ ok: false, reason: "noCards" });
    expect(await saveHsSettings(o, { ...input, payment: { cash: false, card: false } }, true)).toMatchObject({ ok: false, reason: "check" });
    expect(await saveHsSettings(o, input, false)).toEqual({ ok: true });
    expect(await hs.getSettings(app.id)).toMatchObject({ commissionPercent: 12, warrantyDays: 20, offers: { minutes: 45, most: 4 }, phone: "+447700900100" });
    await order();
    expect(await saveHsSettings(o, { ...input, currency: "USD" }, false)).toEqual({ ok: false, reason: "currencyUsed" });
  });

  it("reports the time's requests, sales, share, rating and each professional and service, in the company's days", async () => {
    const { hs, app, pros, services, order } = await desk();
    const early = new Date("2027-02-26T10:00:00Z");
    const done = (at: string, cents: number, stars: number | null) => ({ status: "done" as const, proId: pros[0]!.id, cents, commissionCents: cents / 10, doneAt: new Date(at), stars });
    // Asked for last month, done in this one; and at 00:30 in Cairo on the 2nd, still the 1st in UTC.
    await order(done("2027-03-01T09:00:00Z", 200_00, 5), early);
    await order(done("2027-03-01T22:30:00Z", 100_00, 4), new Date("2027-03-01T20:00:00Z"));
    await order({ status: "cancelled", proId: pros[1]!.id }, new Date("2027-03-03T10:00:00Z"));
    await order({ status: "expired", serviceId: services[1]!.id }, new Date("2027-03-03T10:00:00Z"));
    await order(done("2027-02-27T10:00:00Z", 999_00, 1), early);
    const r = await readHsReport(hs, app.id, "month", NOW, "Africa/Cairo");
    expect(r).toMatchObject({ requests: 3, done: 2, cancelled: 1, expired: 1, salesCents: 300_00, shareCents: 30_00, starsSum: 9, starsCount: 2, rate: 50 });
    expect(r.days).toHaveLength(10);
    expect(r.days.slice(0, 2)).toEqual([{ day: "2027-03-01", salesCents: 200_00, done: 1 }, { day: "2027-03-02", salesCents: 100_00, done: 1 }]);
    expect(r.pros.map((p) => [p.id, p.done, p.cancelled, p.salesCents])).toEqual([[pros[0]!.id, 2, 0, 300_00], [pros[1]!.id, 0, 1, 0]]);
    expect(r.services.map((s) => s.id)).toEqual([services[0]!.id, services[1]!.id]);
    expect(hsReportOf([], NOW, NOW, NOW, "UTC").rate).toBeNull();
    expect(localDayStart(new Date("2027-03-09T23:30:00Z"), "Africa/Cairo").toISOString()).toBe("2027-03-09T22:00:00.000Z");
  });

  it("has a word for every state and refusal, in each language, and a page for each part with who may open it", () => {
    const words = [en, ar, tr] as unknown as Record<string, string>[];
    const keys = [...HS_ORDER_STATUSES.map((s) => `status_${s}`), ...HS_OFFER_STATUSES.map((s) => `offer_${s}`), ...HS_COMPLAINT_STATUSES.map((s) => `complaint_${s}`), ...HS_PRO_STATUSES.map((s) => `pro_${s}`), ...HS_ERRORS.map((e) => `e_${e}`), ...["check", "photo", "photoBig", "many", "gone", "serviceUsed", "serviceAsked", "phoneTaken", "proJobs", "moved", "noCards", "currencyUsed", "offline"].map((r) => `why_${r}`)];
    for (const w of words) expect(keys.filter((k) => !w[k])).toEqual([]);
    const may = Object.fromEntries(ENGINES.home_services.ownContent.nav!.items.map((i) => [i.href.split("/").at(-1), pathPermission(i.href)]));
    expect(may).toEqual({ requests: "orders", professionals: "catalog", map: "catalog", services: "catalog", money: "settings", complaints: "messages", reports: "settings", settings: "settings" });
    expect(readHsPhone("0020 100-000 0000")).toBe("+201000000000");
    expect(readHsPhone("٠٠٢٠١٠٠٠٠٠٠٠٠٠")).toBe("+201000000000");
    expect(readHsPhone("01000000000")).toBeNull();
  });
});
