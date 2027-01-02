import { parsePrice } from "../../catalog/money";
import { paymentsSetUp } from "../../catalog/settings";
import type { DataStore } from "../../data/store";
import type { App, HostedUser, MediaFile } from "../../data/types";
import { mapConfigJson } from "../../delivery/service";
import { askFor, askWarranty, cancel, choose, mayOffer, moveOn, offerFor, passOn, PRO_STEPS, type HsDeps } from "../../home-services/flow";
import { nearest, nearestPerService, reaches, working, type Near } from "../../home-services/near";
import { priceText, tellCustomer, tellPro } from "../../home-services/notify";
import { isReviewUser } from "../../delivery/review";
import { reviewJob, reviewPro, reviewRequest, reviewUserId } from "../../home-services/review";
import { localDayStart } from "../../home-services/report";
import { hsPayLink } from "../../home-services/payment";
import type { HomeServicesStore } from "../../home-services/store";
import { HS_BUSY, HS_LIMITS, HS_LIVE, type HsOrder, type HsOrderStatus, type HsPicture, type HsPro, type HsService, type HsSettings } from "../../home-services/types";
import { amountJson, hsConfigJson, messageJson, moneyJson, orderJson, proMeJson, proOrderJson, proPageJson, proSummaryJson, serviceJson, textIn, type HsView } from "../../home-services/views";
import { platformAppMap } from "../../maps/app-map";
import { completeUpload, kindOf, MEDIA_KINDS, startUpload, uploadUrl } from "../../media/files";
import type { MediaStorage } from "../../media/storage";
import { hitRateLimit, type RateLimitRule } from "../../rate-limit";
import type { Point } from "../../rides/fares";
import { platformSetting } from "../../settings/platform";
import { roadsTo, type MapDeps } from "../../taxi/maps";
import { error, intParam } from "./common";
import { handleMapRequest, platformMapEndpoints } from "./maps";
import type { Connector, ConnectorRequest, ConnectorResult } from "./types";

export interface HomeServicesConnectorDeps {
  store: DataStore;
  app: App;
  /** 331 Home services are in the app's plan (default true). */
  on?: boolean;
  assetUrl: (assetId: string) => string;
  platformUrl: string;
  /** Card payments are in the plan (default true). */
  cardPayments?: boolean;
  services: () => Promise<HomeServicesStore>;
  settings: (app: App) => Promise<HsSettings>;
  uploads?: { storage: MediaStorage; chunkBytes: number; limitBytes: () => Promise<number | null> };
  maps?: MapDeps;
  /** Something the company should hear of: a request, a complaint, someone who wants to join. */
  onNews?: (news: HsCompanyNews) => Promise<void>;
}
export type HsCompanyNews = { kind: "request" | "complaint" | "warranty"; order: HsOrder; text: string } | { kind: "application"; pro: HsPro };

/** What a person may send in an hour, as the other hosted write routes. */
export const HS_LIMIT = { name: "hosted-hs:user", limit: 60, windowSeconds: 60 * 60 } satisfies RateLimitRule;
const CHAT_LIMIT = { name: "hosted-hs:chat", limit: 200, windowSeconds: 60 * 60 } satisfies RateLimitRule;
/** The professionals a new request rings, the nearest first. */
const RINGS = 25;
const PHOTO_BYTES = 10 * 1024 ** 2;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const FAR_DAYS = 30;

const signIn = () => error(401, "invalid_token", "Your session has ended. Please sign in again.");
const notFound = (what: string) => error(404, "not_found", `${what} not found.`);
const bad = (message: string) => error(400, "invalid_request", message);
const moved = () => error(409, "invalid_status", "This request changed meanwhile. Pull to refresh.");
const notPro = () => error(403, "not_a_professional", "This account isn't one of our professionals.");
const bodyOf = (request: ConnectorRequest) => (request.body && typeof request.body === "object" && !Array.isArray(request.body) ? (request.body as Record<string, unknown>) : {});
const textOf = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const idOf = (value: unknown) => (typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : typeof value === "string" && /^[1-9]\d{0,14}$/.test(value) ? Number(value) : null);
const numberIn = (value: unknown, min: number, max: number) => (typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : null);
const pointOf = (value: { lat?: unknown; lng?: unknown }): Point | null => {
  const [lat, lng] = [numberIn(value.lat, -90, 90), numberIn(value.lng, -180, 180)];
  return lat === null || lng === null || (lat === 0 && lng === 0) ? null : { lat, lng };
};
const queryPoint = (q: URLSearchParams) => (q.get("lat") && q.get("lng") ? pointOf({ lat: Number(q.get("lat")), lng: Number(q.get("lng")) }) : null);

/**
 * 331 Home services: every service with the professional nearest to the
 * customer's address, requests with a fault and photos, prices from the
 * professionals near it, the one chosen followed to the door, paid, rated
 * and called back under their warranty; and the professional's side: joining,
 * where they work and how far they go, requests near them, prices, jobs and
 * what they earned. Everything one does is checked against who the signed-in
 * person is.
 */
export class HomeServicesConnector implements Connector {
  constructor(private readonly deps: HomeServicesConnectorDeps) {}

  private get appId() {
    return this.deps.app.id;
  }
  private get canTakeCards() {
    return paymentsSetUp(this.deps.app) && this.deps.cardPayments !== false;
  }

  async config() {
    const [settings, maps] = await Promise.all([this.deps.settings(this.deps.app), platformSetting(this.deps.store, "maps")]);
    return { home_services: hsConfigJson(settings, this.canTakeCards, mapConfigJson(maps?.value ?? null)), features: { orders: settings.payment.card && this.canTakeCards } };
  }

  async handle(request: ConnectorRequest): Promise<ConnectorResult | null> {
    const p = request.path;
    if (p[0] === "maps") return this.deps.on === false ? null : handleMapRequest(platformMapEndpoints({ store: this.deps.store, app: this.deps.app, maps: this.deps.maps }), request);
    const mine = p[0] === "me" && p[1] === "home-services";
    if (p[0] !== "home-services" && !mine) return null;
    if (this.deps.on === false) return error(403, "feature_disabled", "This isn't available in this app.");
    const at = p.findIndex((part, i) => i >= 2 && /^[1-9]\d{0,14}$/.test(part));
    const id = at < 0 ? 0 : Number(p[at]);
    const route = `${request.method} /${p.map((part, i) => (i === at ? ":id" : part)).join("/")}`;
    switch (route) {
      case "GET /home-services/home":
        return this.home(request);
      case "GET /home-services/pros":
        return this.pros(request);
      case "GET /home-services/pros/:id":
        return this.proPage(request, id);
    }
    if (!mine) return notFound("Page");
    if (!request.user) return signIn();
    const me = { ...request, user: request.user };
    switch (route) {
      case "GET /me/home-services/orders":
        return this.orders(me);
      case "POST /me/home-services/orders":
        return this.ask(me);
      case "GET /me/home-services/orders/:id":
        return this.order(me, id);
      case "POST /me/home-services/orders/:id/choose":
        return this.choose(me, id);
      case "POST /me/home-services/orders/:id/cancel":
        return this.cancel(me, id);
      case "POST /me/home-services/orders/:id/pay":
        return this.pay(me, id);
      case "POST /me/home-services/orders/:id/rating":
        return this.rate(me, id);
      case "POST /me/home-services/orders/:id/complaint":
        return this.complain(me, id);
      case "POST /me/home-services/orders/:id/warranty":
        return this.warranty(me, id);
      case "GET /me/home-services/orders/:id/messages":
        return this.messages(me, id);
      case "POST /me/home-services/orders/:id/messages":
        return this.write(me, id);
      case "POST /me/home-services/uploads":
        return this.upload(me);
      case "GET /me/home-services/pro":
        return this.proMe(me);
      case "POST /me/home-services/pro":
        return this.join(me);
      case "PATCH /me/home-services/pro":
        return this.proEdit(me);
      case "PUT /me/home-services/pro/position":
        return this.position(me);
      case "GET /me/home-services/pro/orders":
        return this.proOrders(me);
      case "GET /me/home-services/pro/orders/:id":
        return this.proOrder(me, id);
      case "PUT /me/home-services/pro/orders/:id/offer":
        return this.offer(me, id);
      case "DELETE /me/home-services/pro/orders/:id/offer":
        return this.withdraw(me, id);
      case "POST /me/home-services/pro/orders/:id/pass":
        return this.pass(me, id);
      case "POST /me/home-services/pro/orders/:id/status":
        return this.step(me, id);
      case "GET /me/home-services/pro/earnings":
        return this.earnings(me);
    }
    if (p[2] === "uploads" && p.length === 5 && request.method === "POST" && (p[4] === "resume" || p[4] === "complete")) return this.uploadStep(me, p[3]!, p[4]);
    return notFound("Page");
  }

  private async load(request: ConnectorRequest): Promise<{ hs: HomeServicesStore; settings: HsSettings; services: HsService[]; view: HsView; flow: HsDeps }> {
    const hs = await this.deps.services();
    const [settings, services] = await Promise.all([this.deps.settings(this.deps.app), hs.listServices(this.appId)]);
    return { hs, settings, services, view: { settings, lang: request.lang ?? null, assetUrl: this.deps.assetUrl, baseUrl: this.deps.platformUrl, now: request.now }, flow: { store: hs, now: request.now } };
  }
  private tell(now: Date) {
    return { store: this.deps.store, app: this.deps.app, now };
  }
  private roads = async (to: Point, from: Point[]) => roadsTo(platformAppMap((await platformSetting(this.deps.store, "maps"))?.value ?? null, "en"), to, from, this.deps.maps);
  private news(news: HsCompanyNews) {
    return this.deps.onNews?.(news).catch((e: unknown) => console.error("[home-services] news", e));
  }
  private async limited(user: HostedUser, now: Date, rule: RateLimitRule = HS_LIMIT): Promise<ConnectorResult | null> {
    return (await hitRateLimit(this.deps.store, rule, `${this.appId}:${user.id}`, now)).allowed ? null : error(429, "too_many_requests", "You've sent a lot in a short time. Please try again in an hour.");
  }

  /** Who takes requests now; 331.6 never the stores' review professional. */
  private async working(hs: HomeServicesStore): Promise<HsPro[]> {
    const [pros, reviewer] = await Promise.all([hs.listPros(this.appId, "active"), reviewUserId(this.deps.store, this.deps.app)]);
    return pros.filter((p) => p.online && (reviewer === null || p.userId !== reviewer));
  }

  // What everyone sees

  /** The services, each with its nearest professional, and the nearest of all. Without a place: the best rated, no distance. */
  private async home(request: ConnectorRequest): Promise<ConnectorResult> {
    const { hs, services, view, settings } = await this.load(request);
    const at = queryPoint(request.query);
    const shown = services.filter((s) => s.active);
    const ready = (await this.working(hs)).filter((p) => p.services.length > 0);
    const near = at ? await nearest(ready, at, this.roads) : byStars(ready).map(unplaced);
    const first = nearestPerService(near, shown.map((s) => s.id));
    return {
      status: 200,
      body: {
        served: at === null || settings.areas.length === 0 || settings.areas.some((a) => inArea(a, at)),
        areas: settings.areas.map((a) => ({ id: a.id, name: textIn(a.name, view.lang), lat: a.lat, lng: a.lng, radius_km: a.radiusKm })),
        services: shown.map((s) => ({ ...serviceJson(s, view), nearest: first.has(s.id) ? proSummaryJson(first.get(s.id)!.pro, view, at ? first.get(s.id)! : null) : null })),
        nearest: near.slice(0, 12).map((n) => proSummaryJson(n.pro, view, at ? n : null)),
      },
    };
  }

  private async pros(request: ConnectorRequest): Promise<ConnectorResult> {
    const { hs, view } = await this.load(request);
    const at = queryPoint(request.query);
    const service = idOf(request.query.get("service_id") ?? undefined);
    const ready = (await this.working(hs)).filter((p) => (service === null ? p.services.length > 0 : p.services.includes(service)));
    const near = at ? await nearest(ready, at, this.roads, 200) : byStars(ready).map(unplaced);
    const [page, perPage] = [intParam(request.query, "page", 1, 100), intParam(request.query, "per_page", 30, 50)];
    return {
      status: 200,
      body: { items: near.slice((page - 1) * perPage, page * perPage).map((n) => proSummaryJson(n.pro, view, at ? n : null)), page, per_page: perPage, total: near.length, total_pages: Math.max(1, Math.ceil(near.length / perPage)) },
    };
  }

  private async proPage(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    const { hs, view } = await this.load(request);
    const pro = await hs.getPro(this.appId, id);
    if (!pro || pro.status !== "active") return notFound("Professional");
    const rated = await hs.listOrders({ appId: this.appId, proId: id, rated: true, limit: 20 });
    const at = queryPoint(request.query);
    const near = at ? ((await nearest([{ ...pro, radiusKm: 1e5 }], at, this.roads))[0] ?? null) : null;
    return { status: 200, body: proPageJson(pro, rated.items, view, near) };
  }

  // The customer

  private async own(request: Mine, id: number): Promise<HsOrder | null> {
    const order = await (await this.deps.services()).getOrder(this.appId, id);
    return order && order.userId === request.user.id ? order : null;
  }

  private async show(request: Mine, orders: HsOrder[], full: boolean) {
    const { hs, services, view } = await this.load(request);
    const open = orders.filter((o) => o.status === "open");
    const offers = (await hs.listOffers(this.appId, open.map((o) => o.id))).filter((f) => f.status === "open");
    const ids = new Set([...orders.flatMap((o) => o.proId ?? []), ...offers.map((f) => f.proId)]);
    const pros = new Map((await Promise.all([...ids].map((id) => hs.getPro(this.appId, id)))).flatMap((p) => (p ? [[p.id, p] as const] : [])));
    return Promise.all(
      orders.map(async (o) => {
        const theirs = offers.filter((f) => f.orderId === o.id && pros.has(f.proId));
        const near = full && theirs.length > 0 ? await nearest(theirs.map((f) => ({ ...pros.get(f.proId)!, radiusKm: 1e5 })), o, this.roads) : [];
        const [complaint, written] = full ? await Promise.all([hs.listComplaints({ appId: this.appId, orderId: o.id }), o.proId === null ? [] : hs.listMessages(this.appId, o.id)]) : [[], []];
        return orderJson(
          o,
          {
            service: services.find((s) => s.id === o.serviceId) ?? null,
            pro: o.proId === null ? null : (pros.get(o.proId) ?? null),
            // The nearest first, as the customer was told.
            offers: full ? near.map((n) => ({ near: n, offer: theirs.find((f) => f.proId === n.pro.id)! })) : theirs.map((offer) => ({ offer, near: unplaced(pros.get(offer.proId)!) })),
            complaint: complaint[0] ?? null,
            lastMessageId: written.at(-1)?.id ?? null,
          },
          view,
        );
      }),
    );
  }
  private async one(request: Mine, order: HsOrder, status = 200): Promise<ConnectorResult> {
    return { status, body: (await this.show(request, [order], true))[0]! };
  }

  private async orders(request: Mine): Promise<ConnectorResult> {
    const hs = await this.deps.services();
    const [page, perPage] = [intParam(request.query, "page", 1, 1000), intParam(request.query, "per_page", 20, 50)];
    const live = request.query.get("live") === "1";
    const { items, total } = await hs.listOrders({ appId: this.appId, userId: request.user.id, statuses: live ? HS_LIVE : undefined, limit: perPage, offset: (page - 1) * perPage });
    return { status: 200, body: { items: await this.show(request, items, false), page, per_page: perPage, total, total_pages: Math.max(1, Math.ceil(total / perPage)) } };
  }

  private async order(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    return order ? this.one(request, order) : notFound("Request");
  }

  private async ask(request: Mine): Promise<ConnectorResult> {
    const { user, now } = request;
    const { hs, settings, services, flow } = await this.load(request);
    const body = bodyOf(request);
    const service = services.find((s) => s.active && s.id === idOf(body.service_id));
    if (!service) return bad("Choose a service.");
    const problem = textOf(body.problem, 200);
    if (!problem) return bad("Say what the problem is.");
    const place = (body.place && typeof body.place === "object" ? body.place : {}) as Record<string, unknown>;
    const at = pointOf(place);
    const address = textOf(place.address, 300);
    if (!at || address.length < 2) return bad("Choose your address on the map.");
    if (settings.areas.length > 0 && !settings.areas.some((a) => inArea(a, at))) return error(409, "out_of_area", "We don't work in this area yet.");
    const when = body.at == null ? null : new Date(String(body.at));
    if (when && !(when.getTime() > now.getTime() - 60_000 && when.getTime() < now.getTime() + FAR_DAYS * 86_400_000)) return bad("Choose a time in the next 30 days.");
    const payment = body.payment === "card" ? "card" : "cash";
    if (payment === "cash" && !settings.payment.cash) return bad("Cash isn't taken. Pay by card.");
    if (payment === "card" && !(settings.payment.card && this.canTakeCards)) return error(503, "payments_unavailable", "Card payments aren't available right now. Please try again later.");
    const photos = await this.photos(body.photo_ids, HS_LIMITS.photos);
    if (!photos) return bad("A photo isn't here. Send it again.");
    const wanted = body.pro_id == null ? null : await hs.getPro(this.appId, idOf(body.pro_id) ?? 0);
    if (body.pro_id != null && (!wanted || !working(wanted) || !wanted.services.includes(service.id))) return error(409, "not_available", "They aren't taking requests right now.");
    const wait = await this.limited(user, now);
    if (wait) return wait;
    const made = await askFor(
      flow,
      {
        appId: this.appId,
        userId: user.id,
        customerName: user.name || textOf(body.name, 120) || "—",
        customerPhone: user.phone ?? (textOf(body.phone, 20) || null),
        service,
        problem,
        note: textOf(body.note, 1000) || null,
        photos,
        address,
        details: textOf(place.details, 200) || null,
        ...at,
        at: when,
        wantedProId: wanted?.id ?? null,
        payment,
        lang: request.lang ?? null,
      },
      settings,
    );
    if (made === "many") return error(409, "too_many", "You have several requests waiting. Cancel one first.");
    if (isReviewUser(this.deps.app, user)) return this.one(request, await reviewRequest({ data: this.deps.store, hs, app: this.deps.app, now }, user, made, settings), 201);
    await this.ring(hs, made, service, now);
    await this.news({ kind: "request", order: made, text: `${textIn(service.name, null)}: ${problem}` });
    return this.one(request, made, 201);
  }

  /** The nearest who can take it, and whoever was asked for. */
  private async ring(hs: HomeServicesStore, order: HsOrder, service: HsService, now: Date) {
    const ready = (await this.working(hs)).filter((p) => (p.userId !== null || p.phone !== null) && p.services.includes(service.id));
    const asked = ready.find((p) => p.id === order.wantedProId);
    const near = (await nearest(ready, order, undefined, RINGS)).map((n) => n.pro).filter((p) => p.id !== asked?.id);
    // The street only: whose door it is, once the job is theirs.
    const where = order.address.split(/[,،\n]/)[0]!.trim();
    await Promise.all([...(asked ? [tellPro(this.tell(now), asked, "asked", order, where)] : []), ...near.map((p) => tellPro(this.tell(now), p, "request", order, where))]);
  }

  private async choose(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    const { hs, settings, flow } = await this.load(request);
    const offer = (await hs.listOffers(this.appId, [id])).find((f) => f.id === idOf(bodyOf(request).offer_id));
    const pro = offer ? await hs.getPro(this.appId, offer.proId) : null;
    if (!offer || !pro || pro.status !== "active") return error(409, "offer_gone", "This price isn't there any more. Choose another.");
    const given = await choose(flow, order, offer, pro, settings);
    if (!given) return moved();
    await tellPro(this.tell(request.now), pro, "chosen", given, given.customerName, priceText(offer.cents, settings, request.lang ?? null));
    return this.one(request, given);
  }

  private async cancel(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    const { hs, flow } = await this.load(request);
    const next = await cancel(flow, order, "customer");
    if (!next) return error(409, "not_cancellable", "This request can't be cancelled any more.");
    const pro = next.proId === null ? null : await hs.getPro(this.appId, next.proId);
    if (pro) await tellPro(this.tell(request.now), pro, "cancelled", next);
    return this.one(request, next);
  }

  private async pay(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    if (order.status !== "done" || order.payment !== "card" || order.paidAt || !order.cents) return error(409, "not_payable", "This request has nothing to pay.");
    if (!this.canTakeCards) return error(503, "payments_unavailable", "Card payments aren't available right now. Please try again later.");
    const { settings, services } = await this.load(request);
    const service = services.find((s) => s.id === order.serviceId);
    const link = await hsPayLink(this.deps.store, this.deps.app, order, service ? textIn(service.name, order.lang) : order.problem, settings.currency, this.deps.platformUrl, request.now);
    return { status: 200, body: { url: link.url } };
  }

  private async rate(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    const body = bodyOf(request);
    const stars = numberIn(body.stars, 1, 5);
    if (stars === null || !Number.isInteger(stars)) return bad("Choose from 1 to 5.");
    const hs = await this.deps.services();
    if (!(await hs.rateOrder(this.appId, id, stars, textOf(body.text, 500) || null, request.now))) return error(409, "not_ratable", "This request can't be rated.");
    return this.one(request, (await hs.getOrder(this.appId, id))!);
  }

  private async complain(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    const body = bodyOf(request);
    const text = textOf(body.text, 2000);
    if (!text) return bad("Write what happened.");
    const photos = await this.photos(body.photo_ids, HS_LIMITS.photos);
    if (!photos) return bad("A photo isn't here. Send it again.");
    const hs = await this.deps.services();
    if ((await hs.listComplaints({ appId: this.appId, orderId: id })).some((c) => c.status === "open")) return error(409, "already_sent", "Your complaint is with us. We'll answer you soon.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    await hs.createComplaint({ appId: this.appId, orderId: id, userId: request.user.id, text, photos, status: "open", reply: null }, request.now);
    await this.news({ kind: "complaint", order, text });
    return this.one(request, order, 201);
  }

  private async warranty(request: Mine, id: number): Promise<ConnectorResult> {
    const order = await this.own(request, id);
    if (!order) return notFound("Request");
    const body = bodyOf(request);
    const photos = await this.photos(body.photo_ids, HS_LIMITS.photos);
    if (!photos) return bad("A photo isn't here. Send it again.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const { hs, flow } = await this.load(request);
    const made = await askWarranty(flow, order, textOf(body.text, 1000) || null, photos);
    if (!made) return error(409, "no_warranty", "The warranty is over, or they are already coming back.");
    const pro = await hs.getPro(this.appId, made.proId!);
    if (pro) await tellPro(this.tell(request.now), pro, "warranty", made, made.customerName);
    await this.news({ kind: "warranty", order: made, text: made.problem });
    return this.one(request, made, 201);
  }

  // What the two write to each other

  /** The order and the side this person is on, once it is a professional's. */
  private async side(request: Mine, id: number): Promise<{ order: HsOrder; pro: HsPro; from: "customer" | "pro" } | null> {
    const hs = await this.deps.services();
    const order = await hs.getOrder(this.appId, id);
    const pro = order?.proId ? await hs.getPro(this.appId, order.proId) : null;
    if (!order || !pro) return null;
    return order.userId === request.user.id ? { order, pro, from: "customer" } : pro.userId === request.user.id ? { order, pro, from: "pro" } : null;
  }

  private async messages(request: Mine, id: number): Promise<ConnectorResult> {
    const side = await this.side(request, id);
    if (!side) return notFound("Conversation");
    const after = idOf(request.query.get("after") ?? undefined) ?? 0;
    return { status: 200, body: { you: side.from, open: HS_BUSY.includes(side.order.status), items: (await (await this.deps.services()).listMessages(this.appId, id, after)).map(messageJson) } };
  }

  private async write(request: Mine, id: number): Promise<ConnectorResult> {
    const side = await this.side(request, id);
    if (!side) return notFound("Conversation");
    if (!HS_BUSY.includes(side.order.status)) return error(409, "closed", "This job is over.");
    const text = textOf(bodyOf(request).text, 1000);
    if (!text) return bad("Write a message.");
    const hs = await this.deps.services();
    if ((await hs.listMessages(this.appId, id)).length >= HS_LIMITS.messages) return error(409, "too_many", "This conversation is full. Please call.");
    const wait = await this.limited(request.user, request.now, CHAT_LIMIT);
    if (wait) return wait;
    const made = await hs.addMessage({ appId: this.appId, orderId: id, from: side.from, text, at: request.now });
    if (side.from === "customer") await tellPro(this.tell(request.now), side.pro, "message", side.order, side.order.customerName, text);
    else await tellCustomer(this.tell(request.now), side.order, "message", side.pro.name, text);
    return { status: 201, body: messageJson(made) };
  }

  // Photos

  /** Finished photos of this app, as they were sent; null when one isn't. */
  private async photos(value: unknown, most: number, source: MediaFile["source"] = "library"): Promise<HsPicture[] | null> {
    if (value == null) return [];
    if (!Array.isArray(value) || value.length > most) return null;
    const out: HsPicture[] = [];
    for (const id of value) {
      const file = typeof id === "string" && /^[0-9a-f-]{36}$/.test(id) ? await this.deps.store.getMediaFile(this.appId, id) : null;
      if (!file || file.status !== "ready" || file.kind !== "image" || file.source !== source) return null;
      out.push({ media: file.id });
    }
    return out;
  }

  private async upload(request: Mine): Promise<ConnectorResult> {
    const uploads = this.deps.uploads;
    if (!uploads) return error(503, "media_unavailable", "Photos can't be sent right now.");
    const body = bodyOf(request);
    const [name, type] = [textOf(body.name, 120), textOf(body.type, 60)];
    const size = numberIn(body.size, 1, Number.MAX_SAFE_INTEGER);
    if (!name || size === null || !PHOTO_TYPES.includes(type) || kindOf(type, MEDIA_KINDS)?.kind !== "image") return bad("Send a photo (JPEG, PNG or WebP).");
    if (size > PHOTO_BYTES) return error(413, "too_big", "A photo can be up to 10 MB.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const started = await startUpload(
      { store: this.deps.store, storage: uploads.storage, now: request.now, limitBytes: await uploads.limitBytes(), chunkBytes: uploads.chunkBytes },
      // Someone's papers open only from the company's dashboard.
      { appId: this.appId, name: `${request.user.name || "App"} · ${name}`.slice(0, 200), size, contentType: type, source: body.document === true ? "private" : "library" },
    );
    if (!started.ok) return started.code === "storage_full" ? error(413, "storage_full", "There's no room for photos right now.") : started.code === "too_big" ? error(413, "too_big", started.message) : bad(started.message);
    return { status: 201, body: { id: started.file.id, kind: started.file.kind, upload_url: started.uploadUrl, chunk_bytes: started.chunkBytes, size: started.file.sizeBytes } };
  }

  private async uploadStep(request: Mine, id: string, step: "resume" | "complete"): Promise<ConnectorResult> {
    const uploads = this.deps.uploads;
    if (!uploads) return error(503, "media_unavailable", "Photos can't be sent right now.");
    const file = /^[0-9a-f-]{36}$/.test(id) ? await this.deps.store.getMediaFile(this.appId, id) : null;
    if (!file || file.kind !== "image" || file.source === "chat") return notFound("Upload");
    if (step === "resume") {
      if (file.status !== "uploading") return notFound("Upload");
      return { status: 200, body: { id: file.id, kind: file.kind, upload_url: uploadUrl(uploads.storage, file), chunk_bytes: uploads.chunkBytes, size: file.sizeBytes } };
    }
    const url = file.source === "private" ? null : `${this.deps.platformUrl.replace(/\/+$/, "")}/m/${file.id}`;
    if (file.status === "ready") return { status: 200, body: { id: file.id, url } };
    const done = await completeUpload({ store: this.deps.store, storage: uploads.storage, now: request.now }, this.appId, file.id);
    if (!done.ok) return { status: 409, body: { code: "incomplete", message: done.message, ...(done.offset !== undefined ? { offset: done.offset } : {}) } };
    return { status: 200, body: { id: file.id, url } };
  }

  // The professional

  private async me(request: Mine): Promise<HsPro | null> {
    const hs = await this.deps.services();
    const pro = await hs.proOfUser(this.appId, request.user.id, request.user.phone);
    if (pro || !isReviewUser(this.deps.app, request.user)) return pro;
    return reviewPro({ data: this.deps.store, hs, app: this.deps.app, now: request.now }, request.user);
  }

  private async proMe(request: Mine): Promise<ConnectorResult> {
    const { settings, view } = await this.load(request);
    const pro = await this.me(request);
    return { status: 200, body: { pro: pro ? proMeJson(pro, view) : null, can_join: pro === null && settings.joining.on } };
  }

  /** What someone says of themselves, as they join or later; a text when something isn't right. */
  private async proFields(request: Mine, services: HsService[], joining: boolean): Promise<Partial<HsPro> | string> {
    const body = bodyOf(request);
    const out: Partial<HsPro> = {};
    if (joining || body.service_ids !== undefined) {
      const ids = Array.isArray(body.service_ids) ? [...new Set(body.service_ids.map(idOf))] : [];
      if (ids.length === 0 || ids.some((i) => !services.some((s) => s.id === i && s.active))) return "Choose what you do.";
      out.services = ids as number[];
    }
    if (joining || body.base !== undefined) {
      const base = (body.base && typeof body.base === "object" ? body.base : {}) as Record<string, unknown>;
      const at = pointOf(base);
      if (!at) return "Choose where you work from on the map.";
      Object.assign(out, at, { address: textOf(base.address, 300) || null });
    }
    if (body.radius_km !== undefined) {
      const radius = numberIn(body.radius_km, 0.5, 200);
      if (radius === null) return "Choose how far you go.";
      out.radiusKm = radius;
    }
    if (body.bio !== undefined) out.bio = textOf(body.bio, 600) || null;
    if (body.photo_id !== undefined) {
      const photo = await this.photos([body.photo_id], 1);
      if (!photo) return "A photo isn't here. Send it again.";
      out.photo = photo[0]!;
    }
    if (body.work_ids !== undefined) {
      const works = await this.photos(body.work_ids, HS_LIMITS.works);
      if (!works) return "A photo isn't here. Send it again.";
      out.works = works;
    }
    return out;
  }

  private async join(request: Mine): Promise<ConnectorResult> {
    const { hs, settings, services, view } = await this.load(request);
    const had = await this.me(request);
    if (had && had.status !== "refused") return { status: 200, body: { pro: proMeJson(had, view), can_join: false } };
    if (!settings.joining.on) return error(403, "feature_disabled", "We aren't taking new professionals right now.");
    const body = bodyOf(request);
    const name = textOf(body.name, 120) || request.user.name;
    if (name.length < 2) return bad("Write your name.");
    const fields = await this.proFields(request, services, true);
    if (typeof fields === "string") return bad(fields);
    const papers = Array.isArray(body.documents) ? (body.documents as { name?: unknown; id?: unknown }[]) : [];
    const files = await this.photos(papers.map((d) => d?.id), HS_LIMITS.documents, "private");
    if (!files) return bad("A document isn't here. Send it again.");
    const documents = files.map((file, i) => ({ name: textOf(papers[i]!.name, 80) || "—", file }));
    const missing = settings.joining.documents.find((d) => !documents.some((x) => x.name === d));
    if (missing) return bad(`Add a photo of: ${missing}`);
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const { id: _id, createdAt: _at, ...blank } = EMPTY_PRO;
    void _id;
    void _at;
    const row = { ...blank, ...fields, appId: this.appId, userId: request.user.id, name, phone: request.user.phone, status: "waiting" as const, documents, reason: null };
    const pro = had ? ((await hs.updatePro(this.appId, had.id, { ...fields, name, status: "waiting", documents, reason: null })) ? await hs.getPro(this.appId, had.id) : null) : await hs.createPro(row, request.now);
    if (!pro) return error(409, "phone_taken", "This number is already with us. Please contact us.");
    await this.news({ kind: "application", pro });
    return { status: 201, body: { pro: proMeJson(pro, view), can_join: false } };
  }

  private async proEdit(request: Mine): Promise<ConnectorResult> {
    const pro = await this.me(request);
    if (!pro) return notPro();
    const { hs, services, view } = await this.load(request);
    const fields = await this.proFields(request, services, false);
    if (typeof fields === "string") return bad(fields);
    const body = bodyOf(request);
    if (typeof body.online === "boolean") {
      if (pro.status !== "active") return error(409, "not_active", "Your account isn't active yet.");
      fields.online = body.online;
    }
    await hs.updatePro(this.appId, pro.id, fields);
    return { status: 200, body: { pro: proMeJson((await hs.getPro(this.appId, pro.id))!, view), can_join: false } };
  }

  /** Where they are, while a customer waits for them. */
  private async position(request: Mine): Promise<ConnectorResult> {
    const pro = await this.me(request);
    if (!pro || pro.status !== "active") return notPro();
    const at = pointOf(bodyOf(request));
    if (!at) return bad("Send lat and lng.");
    const hs = await this.deps.services();
    const going = await hs.listOrders({ appId: this.appId, proId: pro.id, statuses: ["on_the_way"], limit: 1 });
    if (going.total === 0) return { status: 200, body: { kept: false } };
    await hs.updatePro(this.appId, pro.id, { liveLat: at.lat, liveLng: at.lng, liveAt: request.now });
    return { status: 200, body: { kept: true } };
  }

  private async proOrders(request: Mine): Promise<ConnectorResult> {
    const pro = await this.me(request);
    if (!pro || pro.status !== "active") return notPro();
    const { hs, services, view } = await this.load(request);
    // 331.6 The stores' reviewers have a job waiting, and theirs reach nobody else.
    const reviewer = await reviewUserId(this.deps.store, this.deps.app);
    if (reviewer !== null && pro.userId === reviewer) await reviewJob({ data: this.deps.store, hs, app: this.deps.app, now: request.now }, pro);
    const [open, busy, past] = await Promise.all([
      pro.online ? hs.listOrders({ appId: this.appId, statuses: ["open"], limit: 500 }) : { items: [], total: 0 },
      hs.listOrders({ appId: this.appId, proId: pro.id, statuses: HS_BUSY, limit: 50 }),
      hs.listOrders({ appId: this.appId, proId: pro.id, statuses: ["done", "cancelled"], limit: 30 }),
    ]);
    const here = open.items.filter((o) => (reviewer === null || (o.userId !== reviewer && pro.userId !== reviewer)) && mayOffer(pro, o, (x) => reaches(pro, x), request.now));
    const all = [...here, ...busy.items];
    // From where they work to each request: the same roads, the other way round.
    const roads = all.length > 0 ? await this.roads({ lat: pro.lat, lng: pro.lng }, all.slice(0, 20).map((o) => ({ lat: o.lat, lng: o.lng }))) : null;
    const offers = (await hs.listOffers(this.appId, here.map((o) => o.id))).filter((f) => f.proId === pro.id);
    const rows = await Promise.all(
      all.map(async (o, i) => {
        const near = roads?.[i] ? { km: roads[i].distanceKm, minutes: roads[i].minutes, byRoad: true } : ((await nearest([{ ...pro, radiusKm: 1e5 }], o))[0] ?? null);
        return { order: o, km: near?.km ?? 0, json: proOrderJson(o, { service: services.find((s) => s.id === o.serviceId) ?? null, mine: offers.find((f) => f.orderId === o.id) ?? null, near, lastMessageId: null }, pro, view) };
      }),
    );
    const near = rows.filter((r) => r.order.status === "open").sort((a, b) => Number(b.order.wantedProId === pro.id) - Number(a.order.wantedProId === pro.id) || a.km - b.km);
    return {
      status: 200,
      body: {
        near: near.map((r) => r.json),
        jobs: rows.filter((r) => r.order.status !== "open").map((r) => r.json),
        past: past.items.map((o) => proOrderJson(o, { service: services.find((s) => s.id === o.serviceId) ?? null, mine: null, near: null, lastMessageId: null }, pro, view)),
      },
    };
  }

  /** A request they may see: theirs, or open and near them. */
  private async seen(request: Mine, id: number): Promise<{ pro: HsPro; order: HsOrder } | ConnectorResult> {
    const pro = await this.me(request);
    if (!pro || pro.status !== "active") return notPro();
    const order = await (await this.deps.services()).getOrder(this.appId, id);
    if (!order || (order.proId !== pro.id && !mayOffer(pro, order, (x) => reaches(pro, x), request.now))) return order && order.proId !== null ? error(409, "taken", "This job went to someone else.") : notFound("Request");
    return { pro, order };
  }
  private async proOne(request: Mine, pro: HsPro, order: HsOrder): Promise<ConnectorResult> {
    const { hs, services, view } = await this.load(request);
    const [mine, near, written] = await Promise.all([hs.listOffers(this.appId, [order.id]), nearest([{ ...pro, radiusKm: 1e5 }], order, this.roads), order.proId === pro.id ? hs.listMessages(this.appId, order.id) : []]);
    return { status: 200, body: proOrderJson(order, { service: services.find((s) => s.id === order.serviceId) ?? null, mine: mine.find((f) => f.proId === pro.id) ?? null, near: near[0] ?? null, lastMessageId: written.at(-1)?.id ?? null }, pro, view) };
  }

  private async proOrder(request: Mine, id: number): Promise<ConnectorResult> {
    const seen = await this.seen(request, id);
    return "pro" in seen ? this.proOne(request, seen.pro, seen.order) : seen;
  }

  private async offer(request: Mine, id: number): Promise<ConnectorResult> {
    const seen = await this.seen(request, id);
    if (!("pro" in seen)) return seen;
    const { pro, order } = seen;
    const { settings, flow } = await this.load(request);
    const body = bodyOf(request);
    const cents = typeof body.price === "string" || typeof body.price === "number" ? parsePrice(String(body.price), settings.currency) : null;
    if (cents === null || cents < 1) return bad("Write your price.");
    const minutes = numberIn(body.minutes, 1, 60 * 24 * FAR_DAYS);
    if (minutes === null) return bad("Say when you can be there.");
    const days = body.warranty_days === undefined ? settings.warrantyDays : numberIn(body.warranty_days, 0, 365);
    if (days === null) return bad("The warranty is from 0 to 365 days.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const made = await offerFor(flow, order, pro, { cents, minutes: Math.round(minutes), warrantyDays: Math.round(days), note: textOf(body.note, 500) || null }, settings);
    if (!made) return error(409, "no_room", "This request has all its prices, or it ended.");
    await tellCustomer(this.tell(request.now), order, "offer", pro.name, priceText(cents, settings, order.lang));
    return this.proOne(request, pro, order);
  }

  private async withdraw(request: Mine, id: number): Promise<ConnectorResult> {
    const pro = await this.me(request);
    if (!pro || pro.status !== "active") return notPro();
    return (await (await this.deps.services()).withdrawOffer(this.appId, id, pro.id, request.now)) ? { status: 204 } : moved();
  }

  private async pass(request: Mine, id: number): Promise<ConnectorResult> {
    const seen = await this.seen(request, id);
    if (!("pro" in seen)) return seen;
    if (seen.order.status !== "open") return moved();
    await passOn({ store: await this.deps.services(), now: request.now }, seen.order, seen.pro);
    return { status: 204 };
  }

  private async step(request: Mine, id: number): Promise<ConnectorResult> {
    const seen = await this.seen(request, id);
    if (!("pro" in seen)) return seen;
    const { pro, order } = seen;
    if (order.proId !== pro.id) return moved();
    const to = bodyOf(request).status as HsOrderStatus;
    const { flow, services } = await this.load(request);
    if (to === "cancelled") {
      const left = await cancel(flow, order, "pro");
      if (!left) return moved();
      const service = services.find((s) => s.id === order.serviceId);
      await tellCustomer(this.tell(request.now), left, "left", pro.name, service ? textIn(service.name, order.lang) : order.problem);
      return this.proOne(request, pro, left);
    }
    if (!(to in PRO_STEPS)) return bad("Unknown step.");
    const next = await moveOn(flow, order, to);
    if (!next) return moved();
    if (to === "on_the_way" || to === "arrived" || to === "done") await tellCustomer(this.tell(request.now), next, to, pro.name);
    return this.proOne(request, pro, next);
  }

  private async earnings(request: Mine): Promise<ConnectorResult> {
    const pro = await this.me(request);
    if (!pro || pro.status !== "active") return notPro();
    const { hs, view, settings } = await this.load(request);
    const since = (days: number) => new Date(request.now.getTime() - days * 86_400_000);
    const done = (await hs.listOrders({ appId: this.appId, proId: pro.id, statuses: ["done"], limit: 500 })).items;
    const of = (from: Date | null) => {
      const some = done.filter((o) => o.doneAt !== null && (from === null || o.doneAt >= from));
      return { jobs: some.length, earned: amountJson(view, some.reduce((n, o) => n + (o.cents ?? 0) - o.commissionCents, 0)) };
    };
    const today = localDayStart(request.now, settings.timeZone);
    const [balances, rows] = await Promise.all([hs.balances(this.appId), hs.listMoney({ appId: this.appId, proId: pro.id, limit: 100 })]);
    return { status: 200, body: { today: of(today), week: of(since(7)), month: of(since(30)), balance: amountJson(view, balances.get(pro.id) ?? 0), owes: (balances.get(pro.id) ?? 0) < 0, rows: rows.map((m) => moneyJson(m, view)) } };
  }
}

type Mine = ConnectorRequest & { user: HostedUser };

const byStars = (pros: HsPro[]) => [...pros].sort((a, b) => b.starsSum / Math.max(1, b.starsCount) - a.starsSum / Math.max(1, a.starsCount) || b.starsCount - a.starsCount || a.id - b.id);
const unplaced = (pro: HsPro): Near => ({ pro, km: 0, minutes: 0, byRoad: false });
const inArea = (a: { lat: number; lng: number; radiusKm: number }, at: Point) => reaches(a, at);

const EMPTY_PRO: HsPro = {
  id: 0,
  appId: "",
  userId: null,
  name: "",
  phone: null,
  status: "waiting",
  online: false,
  services: [],
  lat: 0,
  lng: 0,
  radiusKm: 10,
  liveLat: null,
  liveLng: null,
  liveAt: null,
  starsSum: 0,
  starsCount: 0,
  jobs: 0,
  sample: false,
  createdAt: new Date(0),
  bio: null,
  photo: null,
  works: [],
  documents: [],
  address: null,
  commissionPercent: null,
  reason: null,
};
