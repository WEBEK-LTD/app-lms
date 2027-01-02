import "server-only";
import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import { getBlobStore } from "../blobs";
import { newId } from "../crypto/tokens";
import { imageType } from "../images";
import { cancel, choose, offerFor } from "./flow";
import { errorsOf, giveSchema, moneySchema, proSchema, serviceSchema, settingsSchema, type HsErrors } from "./forms";
import { tellCustomer, tellPro, priceText, type TellDeps } from "./notify";
import type { HomeServicesStore } from "./store";
import { HS_LIMITS, type HsPicture, type HsPro, type HsProStatus, type HsSettings } from "./types";

/**
 * 331 What the company does on its pages: its services, its professionals
 * (checked, paused, their share and where they work from), a request given
 * or cancelled, complaints, wallets and settings. Each answers with one of
 * the words of `homeServices.why_…` when it can't.
 */

export type HsDone<T = object> = ({ ok: true } & T) | { ok: false; reason: string; errors?: HsErrors };
export interface HsOffice {
  hs: HomeServicesStore;
  data: DataStore;
  app: App;
  settings: HsSettings;
  now: Date;
  log: (what: string) => Promise<void>;
  send?: TellDeps["send"];
}

const no = (reason: string, errors?: HsErrors) => ({ ok: false as const, reason, ...(errors ? { errors } : {}) });
const tell = (o: HsOffice): TellDeps => ({ store: o.data, app: o.app, now: o.now, ...(o.send ? { send: o.send } : {}) });

/** The most one picture may weigh: the browser makes a larger one smaller first. */
export const HS_PICTURE_MAX = 4 * 1024 * 1024;

export async function saveHsPicture(data: DataStore, clientId: string, content: Buffer, now: Date): Promise<HsDone<{ id: string }>> {
  if (content.length === 0) return no("photo");
  if (content.length > HS_PICTURE_MAX) return no("photoBig");
  const type = imageType(content);
  if (!type) return no("photo");
  const id = newId();
  const blobKey = `assets/${clientId}/${id}.${type.extension}`;
  await getBlobStore().put(blobKey, content, type.contentType);
  await data.createAsset({ id, clientId, kind: "product_image", blobKey, contentType: type.contentType, size: content.length, createdAt: now });
  return { ok: true, id };
}

/** Every picture named is this account's own, or a file sent to this app. */
async function ownPictures({ data, app }: HsOffice, pictures: (HsPicture | null)[]): Promise<boolean> {
  const found = await Promise.all(
    pictures.map(async (p) => {
      if (p === null || "path" in p) return true;
      if ("asset" in p) return (await data.getAsset(p.asset))?.clientId === app.clientId;
      const file = await data.getMediaFile(app.id, p.media);
      return file !== null && file.source !== "private";
    }),
  );
  return found.every(Boolean);
}

// Services

export async function saveHsService(o: HsOffice, id: number | null, input: unknown): Promise<HsDone<{ id: number }>> {
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (!(await ownPictures(o, [parsed.data.image]))) return no("photo");
  const all = await o.hs.listServices(o.app.id);
  if (id === null) {
    if (all.length >= HS_LIMITS.services) return no("many");
    const made = await o.hs.createService({ appId: o.app.id, ...parsed.data, position: Math.max(-1, ...all.map((s) => s.position)) + 1, sample: false });
    await o.log(`Added the service ${parsed.data.name.text}`);
    return { ok: true, id: made.id };
  }
  if (!(await o.hs.updateService(o.app.id, id, { ...parsed.data, sample: false }))) return no("gone");
  await o.log(`Changed the service ${parsed.data.name.text}`);
  return { ok: true, id };
}

/** One place up or down in the company's order. */
export async function moveHsService(o: HsOffice, id: number, by: -1 | 1): Promise<HsDone> {
  const all = await o.hs.listServices(o.app.id);
  const at = all.findIndex((s) => s.id === id);
  const to = at + by;
  if (at < 0) return no("gone");
  if (to < 0 || to >= all.length) return { ok: true };
  const next = [...all];
  next.splice(to, 0, next.splice(at, 1)[0]!);
  await Promise.all(next.map((s, position) => (s.position === position ? null : o.hs.updateService(o.app.id, s.id, { position }))));
  return { ok: true };
}

export async function deleteHsService(o: HsOffice, id: number): Promise<HsDone> {
  if ((await o.hs.listPros(o.app.id)).some((p) => p.services.includes(id))) return no("serviceUsed");
  if (!(await o.hs.deleteService(o.app.id, id))) return no("serviceAsked");
  await o.log(`Deleted the service ${id}`);
  return { ok: true };
}

// Professionals

export async function saveHsPro(o: HsOffice, id: number | null, input: unknown): Promise<HsDone<{ id: number }>> {
  const parsed = proSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const { data } = parsed;
  const services = new Set((await o.hs.listServices(o.app.id)).map((s) => s.id));
  if (data.services.some((s) => !services.has(s))) return no("check", { services: "required" });
  if (!(await ownPictures(o, [data.photo, ...data.works]))) return no("photo");
  if (id !== null) {
    if (!(await o.hs.getPro(o.app.id, id))) return no("gone");
    if (!(await o.hs.updatePro(o.app.id, id, { ...data, sample: false }))) return no("phoneTaken", { phone: "phone" });
    await o.log(`Changed the professional ${data.name}`);
    return { ok: true, id };
  }
  if ((await o.hs.listPros(o.app.id)).length >= HS_LIMITS.pros) return no("many");
  // Added by the company itself: checked already, and on.
  const made = await o.hs.createPro({ appId: o.app.id, userId: null, status: "active", online: true, documents: [], reason: null, sample: false, ...data }, o.now);
  if (!made) return no("phoneTaken", { phone: "phone" });
  await o.log(`Added the professional ${data.name}`);
  return { ok: true, id: made.id };
}

/** Welcomed, paused or refused (with why); they are told. */
export async function setHsProStatus(o: HsOffice, id: number, status: Exclude<HsProStatus, "waiting">, reason: string | null = null): Promise<HsDone> {
  const pro = await o.hs.getPro(o.app.id, id);
  if (!pro) return no("gone");
  const why = reason?.trim().slice(0, 300) || null;
  if (status === "refused" && !why) return no("check", { reason: "required" });
  const first = pro.status === "waiting" || pro.status === "refused";
  await o.hs.updatePro(o.app.id, id, { status, reason: status === "refused" ? why : null, ...(status === "active" && first ? { online: true } : status === "active" ? {} : { online: false }) });
  if (status === "active" && first) await tellPro(tell(o), pro, "approved", null);
  if (status === "refused") await tellPro(tell(o), pro, "refused", null, "", why);
  await o.log(`Set the professional ${pro.name} to ${status}`);
  return { ok: true };
}

export async function deleteHsPro(o: HsOffice, id: number): Promise<HsDone> {
  const pro = await o.hs.getPro(o.app.id, id);
  if (!pro) return no("gone");
  if (!(await o.hs.deletePro(o.app.id, id))) return no("proJobs");
  await o.log(`Deleted the professional ${pro.name}`);
  return { ok: true };
}

/** Where they work from, moved on the map. */
export async function moveHsPro(o: HsOffice, id: number, at: { lat: number; lng: number }): Promise<HsDone> {
  const place = proSchema.pick({ lat: true, lng: true }).safeParse(at);
  if (!place.success) return no("check", errorsOf(place.error));
  return (await o.hs.updatePro(o.app.id, id, { ...place.data, address: null })) ? { ok: true } : no("gone");
}

// Requests

/** The company gives a waiting request to a professional at a price it agreed with both. */
export async function giveHsOrder(o: HsOffice, id: number, input: unknown): Promise<HsDone> {
  const parsed = giveSchema(o.settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const [order, pro] = await Promise.all([o.hs.getOrder(o.app.id, id), o.hs.getPro(o.app.id, parsed.data.proId)]);
  if (!order || !pro || pro.status !== "active") return no("gone");
  const flow = { store: o.hs, now: o.now };
  const had = (await o.hs.listOffers(o.app.id, [id])).find((f) => f.proId === pro.id && f.status === "open");
  // The company's own price isn't held to the most there may be, nor to the time.
  const made = await offerFor(flow, { ...order, expiresAt: new Date(o.now.getTime() + 60_000) }, pro, { cents: parsed.data.price, minutes: had?.minutes ?? 60, warrantyDays: had?.warrantyDays ?? o.settings.warrantyDays, note: had?.note ?? null }, { ...o.settings, offers: { ...o.settings.offers, most: 99 } });
  const given = made ? await choose(flow, order, made, pro, o.settings) : null;
  if (!given) return no("moved");
  await Promise.all([tellPro(tell(o), pro, "chosen", given, given.customerName, priceText(parsed.data.price, o.settings, given.lang)), tellCustomer(tell(o), given, "given", pro.name, priceText(parsed.data.price, o.settings, given.lang))]);
  await o.log(`Gave the request ${id} to ${pro.name}`);
  return { ok: true };
}

export async function cancelHsOrder(o: HsOffice, id: number): Promise<HsDone> {
  const order = await o.hs.getOrder(o.app.id, id);
  if (!order) return no("gone");
  const next = await cancel({ store: o.hs, now: o.now }, order, "company");
  if (!next) return no("moved");
  const pro = next.proId === null ? null : await o.hs.getPro(o.app.id, next.proId);
  await Promise.all([tellCustomer(tell(o), next, "company_cancelled"), ...(pro ? [tellPro(tell(o), pro, "cancelled", next)] : [])]);
  await o.log(`Cancelled the request ${id}`);
  return { ok: true };
}

// Complaints

/** The company's answer, which the customer gets at once; `close` ends it. */
export async function answerHsComplaint(o: HsOffice, id: number, reply: string, close: boolean): Promise<HsDone> {
  const said = reply.trim().slice(0, 2000);
  const before = (await o.hs.listComplaints({ appId: o.app.id })).find((c) => c.id === id);
  if (!before) return no("gone");
  if (!said && !close) return no("check", { reply: "required" });
  const next = await o.hs.updateComplaint(o.app.id, id, { status: close ? "closed" : "answered", ...(said ? { reply: said } : {}) }, o.now);
  if (!next) return no("gone");
  const order = said && said !== before.reply ? await o.hs.getOrder(o.app.id, next.orderId) : null;
  if (order) await tellCustomer(tell(o), order, "reply", "", said);
  return { ok: true };
}

// Money

/** Money that changed hands outside the app: what the company gave a professional, or took from them. */
export async function recordHsMoney(o: HsOffice, proId: number, input: unknown): Promise<HsDone> {
  const parsed = moneySchema(o.settings.currency).safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  const pro = await o.hs.getPro(o.app.id, proId);
  if (!pro) return no("gone");
  const { way, amount, note } = parsed.data;
  await o.hs.addMoney({ appId: o.app.id, proId, orderId: null, kind: "payout", cents: way === "gave" ? -amount : amount, note, at: o.now });
  await o.log(`${way === "gave" ? "Paid" : "Took"} ${(amount / 100).toFixed(2)} ${o.settings.currency} ${way === "gave" ? "to" : "from"} ${pro.name}`);
  return { ok: true };
}

// Settings

export async function saveHsSettings(o: HsOffice, input: unknown, cards: boolean): Promise<HsDone> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return no("check", errorsOf(parsed.error));
  if (parsed.data.payment.card && !cards) return no("noCards");
  // The prices of jobs and the wallets are in it.
  if (parsed.data.currency !== o.settings.currency && ((await o.hs.listOrders({ appId: o.app.id, limit: 1 })).total > 0 || (await o.hs.listMoney({ appId: o.app.id, limit: 1 })).length > 0)) return no("currencyUsed");
  await o.hs.saveSettings(o.app.id, parsed.data, o.now);
  await o.log("Changed the home services settings");
  return { ok: true };
}

/** Who can be given a request: of its service, working for the company. */
export const mayBeGiven = (pros: readonly HsPro[], serviceId: number) => pros.filter((p) => p.status === "active" && p.services.includes(serviceId));
