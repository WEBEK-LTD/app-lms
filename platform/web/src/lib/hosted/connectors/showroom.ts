import { randomInt } from "node:crypto";
import type { NewRequest } from "../../owner/requests-push";
import { paymentsSetUp } from "../../catalog/settings";
import type { DataStore } from "../../data/store";
import type { App, HostedUser, MediaFile, ShowroomSettings, ShowroomVehicle } from "../../data/types";
import { signingSecret } from "../../env";
import { completeUpload, kindOf, mediaLink, MEDIA_KINDS, startUpload, uploadUrl } from "../../media/files";
import type { MediaStorage } from "../../media/storage";
import { hitRateLimit, type RateLimitRule } from "../../rate-limit";
import { bookedVehicle, parseShowroomSearch, searchVehicles, shownVehicles, showroomFilters, similarVehicles, vehicleDetailJson, vehicleSummaryJson, type ShowroomJsonContext } from "../../showroom/catalog";
import { addDays, busyRanges, canCancelRental, freeCheck, isDate, isRefusal, readRentalAsk, rentalPrice, type Refusal } from "../../showroom/pricing";
import { cancelPatch, dueNow, newRental, newRentalReference, priceJson, refreshRental, rentalJson, showroomPayLink } from "../../showroom/rentals";
import { inquiryJson, readContact, readInquiryAsk, readPhotoIds, readSellAsk, readTestDriveAsk, sellJson, slotCheck, testDriveJson, testDriveSlots } from "../../showroom/requests";
import { SHOWROOM_LIMITS, showroomConfig, showroomSettingsOf } from "../../showroom/settings";
import { error, intParam } from "./common";
import type { Connector, ConnectorRequest, ConnectorResult } from "./types";

export interface ShowroomConnectorDeps {
  store: DataStore;
  app: App;
  assetUrl: (assetId: string) => string;
  platformUrl: string;
  /** The car showroom is in the app's plan (default true). */
  showroom?: boolean;
  /** Card payments are in the plan (default true). */
  cardPayments?: boolean;
  /** Signs the pay links (each app's key is made from it); read from the environment when left out. */
  signingSecret?: string;
  /** Photos of cars offered to the showroom, into the app's Media library. */
  uploads?: { storage: MediaStorage; chunkBytes: number; limitBytes: () => Promise<number | null> };
  /** 315 Told of what a customer sent (a push to the business); failures don't fail the request. */
  onRequest?: (request: NewRequest) => Promise<void>;
}

/** Rentals, test drives, cars offered and inquiries a person may send, as the other hosted write routes. */
export const SHOWROOM_LIMIT = { name: "hosted-showroom:user", limit: 30, windowSeconds: 60 * 60 } satisfies RateLimitRule;
export const SHOWROOM_PHOTO_BYTES = 8 * 1024 * 1024;
export const SHOWROOM_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const signIn = () => error(401, "invalid_token", "Your session has ended. Please sign in again.");
const NOT_FOUND = { car: "Car not found.", rental: "Rental not found.", testDrive: "Test drive not found.", sell: "Request not found.", upload: "Upload not found." } as const;
const notFound = (what: keyof typeof NOT_FOUND) => error(404, "not_found", NOT_FOUND[what]);
const refusal = (r: Refusal) => error(r.status, r.code, r.message);
const idOf = (value: string | undefined) => (value && /^\d{1,15}$/.test(value) ? Number(value) : null);
const bodyOf = (request: ConnectorRequest) => (request.body && typeof request.body === "object" && !Array.isArray(request.body) ? (request.body as Record<string, unknown>) : {});

const paged = <T>(items: T[], total: number, page: number, perPage: number) => ({ items, page, per_page: perPage, total, total_pages: Math.max(1, Math.ceil(total / perPage)) });

/**
 * 260 Car showroom apps on the hosted API (docs/api/openapi.yaml, tag
 * Showroom): the showroom's cars for sale and for rent with search and
 * filters, a car's page, a rental car's taken days and a sale car's
 * test-drive slots; rentals quoted, booked in the car's lock and paid on
 * the showroom's own payment page (all of it or a deposit, and the security
 * deposit when it is paid in the app); test drives, cars offered to the
 * showroom with their photos, inquiries and saved cars.
 */
export class ShowroomConnector implements Connector {
  constructor(private readonly deps: ShowroomConnectorDeps) {}

  private get secret(): string {
    return this.deps.signingSecret ?? signingSecret();
  }

  /** Rentals are paid in the app: only when the showroom can take cards. */
  private get canTakeCards(): boolean {
    return paymentsSetUp(this.deps.app) && this.deps.cardPayments !== false;
  }

  private async settings(): Promise<ShowroomSettings> {
    return showroomSettingsOf(await this.deps.store.getShowroomSettings(this.deps.app.id), this.deps.app);
  }

  async config() {
    return { showroom: showroomConfig(await this.settings(), this.canTakeCards), features: { orders: false } };
  }

  async handle(request: ConnectorRequest): Promise<ConnectorResult | null> {
    const p = request.path;
    const mine = p[0] === "me" && p[1] === "showroom";
    if (p[0] !== "showroom" && !mine) return null;
    if (this.deps.showroom === false) return error(403, "feature_disabled", "The showroom isn't available in this app right now.");
    const settings = await this.settings();
    const route = `${request.method} /${p.join("/")}`;
    switch (route) {
      case "GET /showroom/filters":
        return this.filters(request);
      case "GET /showroom/vehicles":
        return this.search(request, settings);
      case "POST /showroom/rentals/quote":
        return this.quote(request, settings);
      case "POST /showroom/uploads":
        return this.upload(request, settings);
      case "GET /me/showroom/rentals":
        return this.rentals(request, settings);
      case "POST /me/showroom/rentals":
        return this.rent(request, settings);
      case "GET /me/showroom/test-drives":
        return this.testDrives(request, settings);
      case "POST /me/showroom/test-drives":
        return this.askTestDrive(request, settings);
      case "GET /me/showroom/sell-requests":
        return this.sellRequests(request);
      case "POST /me/showroom/sell-requests":
        return this.offerCar(request, settings);
      case "GET /me/showroom/inquiries":
        return this.inquiries(request);
      case "POST /me/showroom/inquiries":
        return this.inquire(request, settings);
      case "GET /me/showroom/saved":
        return this.saved(request, settings);
    }
    if (p[0] === "showroom" && p[1] === "vehicles" && p[2] && request.method === "GET") {
      const id = idOf(p[2]);
      if (id === null) return notFound("car");
      if (p.length === 3) return this.vehicle(request, settings, id);
      if (p.length === 4 && p[3] === "availability") return this.availability(request, settings, id);
      if (p.length === 4 && p[3] === "test-drive-slots") return this.slots(request, settings, id);
    }
    if (p[0] === "showroom" && p[1] === "uploads" && p.length === 4 && request.method === "POST" && (p[3] === "resume" || p[3] === "complete")) return this.uploadStep(request, p[2]!, p[3]);
    if (mine && p[2] === "rentals" && p.length >= 4) {
      const id = idOf(p[3]);
      if (id === null) return notFound("rental");
      if (p.length === 4 && request.method === "GET") return this.rental(request, settings, id);
      if (p.length === 5 && request.method === "POST" && p[4] === "pay") return this.pay(request, settings, id);
      if (p.length === 5 && request.method === "POST" && p[4] === "cancel") return this.cancelRental(request, settings, id);
    }
    if (mine && p[2] === "test-drives" && p.length === 5 && p[4] === "cancel" && request.method === "POST") {
      const id = idOf(p[3]);
      return id === null ? notFound("testDrive") : this.cancelTestDrive(request, settings, id);
    }
    if (mine && p[2] === "sell-requests" && p.length === 4 && request.method === "GET") {
      const id = idOf(p[3]);
      return id === null ? notFound("sell") : this.sellRequest(request, id);
    }
    if (mine && p[2] === "saved" && p.length === 4 && (request.method === "PUT" || request.method === "DELETE")) {
      const id = idOf(p[3]);
      return id === null ? notFound("car") : this.save(request, id, request.method === "PUT");
    }
    return null;
  }

  // Cars

  private async shown(now: Date): Promise<ShowroomVehicle[]> {
    return shownVehicles(await this.deps.store.listShowroomVehicles(this.deps.app.id), now);
  }

  private async ctx(request: ConnectorRequest, settings: ShowroomSettings): Promise<ShowroomJsonContext> {
    const saved = request.user ? await this.deps.store.listShowroomSaved(this.deps.app.id, request.user.id) : [];
    return { assetUrl: this.deps.assetUrl, currency: settings.currency, saved: new Set(saved) };
  }

  private async car(id: number, now: Date): Promise<ShowroomVehicle | null> {
    return (await this.shown(now)).find((v) => v.id === id) ?? null;
  }

  private async filters(request: ConnectorRequest): Promise<ConnectorResult> {
    const listing = request.query.get("listing");
    if (listing && listing !== "sale" && listing !== "rent") return error(400, "invalid_request", `Unknown listing: ${listing}.`);
    return { status: 200, body: showroomFilters(await this.shown(request.now), (listing as "sale" | "rent" | null) || null) };
  }

  private async search(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    const search = parseShowroomSearch(request.query);
    if ("error" in search) return error(400, "invalid_request", search.error);
    const page = intParam(request.query, "page", 1, 10_000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const [all, ctx] = await Promise.all([this.shown(request.now), this.ctx(request, settings)]);
    const found = searchVehicles(all, search);
    return { status: 200, body: paged(found.slice((page - 1) * perPage, page * perPage).map((v) => vehicleSummaryJson(v, ctx)), found.length, page, perPage) };
  }

  private async vehicle(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    const [all, ctx] = await Promise.all([this.shown(request.now), this.ctx(request, settings)]);
    const vehicle = all.find((v) => v.id === id);
    if (!vehicle) return notFound("car");
    return { status: 200, body: vehicleDetailJson(vehicle, similarVehicles(vehicle, all), settings, ctx, { rent: settings.rentals.on && this.canTakeCards }) };
  }

  /** A rental car's taken days, 90 days from `from` (today by default) unless `to` says less. */
  private async availability(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    const vehicle = await this.car(id, request.now);
    if (!vehicle || vehicle.listing !== "rent") return notFound("car");
    const today = new Date(request.now).toISOString().slice(0, 10);
    const from = request.query.get("from") || today;
    const to = request.query.get("to") || addDays(from, 90);
    if (!isDate(from) || !isDate(to) || to <= from || to > addDays(from, 366)) return error(400, "invalid_request", "Send from and to as days (YYYY-MM-DD), at most a year apart.");
    const holds = await this.deps.store.listShowroomRentalHolds(this.deps.app.id, id, from, to, request.now);
    return {
      status: 200,
      body: { vehicle_id: id, from, to, busy: busyRanges(holds, from, to), closed_days: settings.closedDays, bookable: vehicle.status === "available" && settings.rentals.on && this.canTakeCards },
    };
  }

  private async slots(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    const vehicle = await this.car(id, request.now);
    if (!vehicle || vehicle.listing !== "sale") return notFound("car");
    const date = request.query.get("date");
    if (!isDate(date)) return error(400, "invalid_request", "Send date as a day (YYYY-MM-DD).");
    if (!settings.testDrives.on || vehicle.status === "sold") return { status: 200, body: { date, minutes: settings.testDrives.minutes, slots: [] } };
    const others = await this.deps.store.listShowroomTestDrives({ appId: this.deps.app.id, vehicleId: id, statuses: ["requested", "confirmed"], from: new Date(`${addDays(date, -1)}T00:00:00Z`), to: new Date(`${addDays(date, 2)}T00:00:00Z`), page: 1, perPage: 500 });
    return { status: 200, body: { date, minutes: settings.testDrives.minutes, slots: testDriveSlots(settings, date, others.items, request.now) } };
  }

  // Rentals

  private rentalsOpen(settings: ShowroomSettings): ConnectorResult | null {
    if (!settings.rentals.on) return error(403, "feature_disabled", "The showroom isn't taking rentals in the app right now.");
    if (!this.canTakeCards) return error(503, "payments_unavailable", "Paying in the app isn't available right now. Please call the showroom.");
    return null;
  }

  /** The car and the rental asked, priced; a refusal when it can't be rented then. */
  private async priced(request: ConnectorRequest, settings: ShowroomSettings) {
    const body = bodyOf(request);
    const id = typeof body.vehicle_id === "number" && Number.isSafeInteger(body.vehicle_id) ? body.vehicle_id : null;
    if (id === null) return { status: 400, code: "invalid_request", message: "Choose the car." } satisfies Refusal;
    const vehicle = await this.car(id, request.now);
    if (!vehicle || vehicle.listing !== "rent" || !vehicle.dailyCents) return { status: 404, code: "not_found", message: NOT_FOUND.car } satisfies Refusal;
    if (vehicle.status !== "available") return { status: 409, code: "not_available", message: "This car isn't available for rent right now." } satisfies Refusal;
    const ask = readRentalAsk(body, settings, request.now);
    if (isRefusal(ask)) return ask;
    const price = rentalPrice(settings, vehicle, { days: ask.days, insurance: ask.insurance, delivery: ask.delivery !== null });
    return { vehicle, ask, price, body };
  }

  private async quote(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    const closed = this.rentalsOpen(settings);
    if (closed) return closed;
    const priced = await this.priced(request, settings);
    if (isRefusal(priced)) return refusal(priced);
    const { vehicle, ask, price } = priced;
    const holds = await this.deps.store.listShowroomRentalHolds(this.deps.app.id, vehicle.id, ask.pickupDate, ask.returnDate, request.now);
    return {
      status: 200,
      body: {
        vehicle_id: vehicle.id,
        pickup_date: ask.pickupDate,
        return_date: ask.returnDate,
        pickup_time: ask.pickupTime,
        insurance: ask.insurance,
        delivery_address: ask.delivery,
        currency: settings.currency,
        weekly_cents: vehicle.weeklyCents,
        ...priceJson(price, settings.rentals.securityReturnDays),
        available: freeCheck(ask)(holds) === null,
        terms: settings.rentals.terms,
      },
    };
  }

  private async limited(user: HostedUser, now: Date): Promise<ConnectorResult | null> {
    const result = await hitRateLimit(this.deps.store, SHOWROOM_LIMIT, `${this.deps.app.id}:${user.id}`, now);
    if (result.allowed) return null;
    return { status: 429, body: { code: "rate_limited", message: "You've sent many requests in a short time. Please try again later.", retry_after_seconds: result.retryAfter } };
  }

  private async rent(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const closed = this.rentalsOpen(settings);
    if (closed) return closed;
    const priced = await this.priced(request, settings);
    if (isRefusal(priced)) return refusal(priced);
    const contact = readContact(priced.body, request.user);
    if (isRefusal(contact)) return refusal(contact);
    const note = typeof priced.body.note === "string" ? priced.body.note.trim().slice(0, 500) || null : null;
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const input = newRental({ settings, vehicle: priced.vehicle, user: request.user, ask: priced.ask, price: priced.price, contact, note, reference: newRentalReference((n) => randomInt(n)), lang: request.lang ?? null, now: request.now });
    const made = await this.deps.store.createShowroomRental(input, freeCheck(input), request.now);
    if (!made.ok) return error(409, "not_available", "The car is taken on some of those days. Please choose other days.");
    return { status: 201, body: rentalJson(made.rental, settings, this.deps.assetUrl, request.now) };
  }

  private async ownRental(request: ConnectorRequest, id: number) {
    const rental = await this.deps.store.getShowroomRental(this.deps.app.id, id);
    if (!rental || rental.userId !== request.user?.id) return null;
    return refreshRental(this.deps.store, rental, request.now);
  }

  private async rentals(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const page = intParam(request.query, "page", 1, 1000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const { items, total } = await this.deps.store.listShowroomRentals({ appId: this.deps.app.id, userId: request.user.id, page, perPage });
    const fresh = [];
    for (const r of items) fresh.push(rentalJson(await refreshRental(this.deps.store, r, request.now), settings, this.deps.assetUrl, request.now));
    return { status: 200, body: paged(fresh, total, page, perPage) };
  }

  private async rental(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const rental = await this.ownRental(request, id);
    return rental ? { status: 200, body: rentalJson(rental, settings, this.deps.assetUrl, request.now) } : notFound("rental");
  }

  private async pay(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const rental = await this.ownRental(request, id);
    if (!rental) return notFound("rental");
    if (dueNow(rental) <= 0) return error(409, "not_payable", "This rental has nothing to pay in the app.");
    if (!this.canTakeCards) return error(503, "payments_unavailable", "Card payments aren't available right now. Please try again later.");
    void settings;
    const link = await showroomPayLink(this.deps.store, this.deps.app, rental, this.deps.platformUrl, request.now, this.secret);
    return { status: 200, body: { url: link.url, expires_at: link.expiresAt.toISOString(), amount_cents: link.order.totalCents, currency: link.order.currency } };
  }

  private async cancelRental(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const rental = await this.ownRental(request, id);
    if (!rental) return notFound("rental");
    if (!canCancelRental(rental, settings, request.now)) return error(409, "not_cancellable", "This rental can't be cancelled in the app anymore. Please call the showroom.");
    const reason = typeof bodyOf(request).reason === "string" ? String(bodyOf(request).reason).trim().slice(0, 300) || null : null;
    const r = await this.deps.store.updateShowroomRental(this.deps.app.id, id, cancelPatch(rental, "customer", reason, request.now), { statuses: ["awaiting_payment", "confirmed"] }, request.now);
    if (!r.ok) return error(409, "not_cancellable", "This rental changed meanwhile. Pull to refresh.");
    return { status: 200, body: rentalJson(r.rental, settings, this.deps.assetUrl, request.now) };
  }

  // Test drives

  private async testDrives(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const page = intParam(request.query, "page", 1, 1000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const { items, total } = await this.deps.store.listShowroomTestDrives({ appId: this.deps.app.id, userId: request.user.id, page, perPage });
    return { status: 200, body: paged(items.map((d) => testDriveJson(d, settings, this.deps.assetUrl, request.now)), total, page, perPage) };
  }

  private async askTestDrive(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    if (!settings.testDrives.on) return error(403, "feature_disabled", "The showroom isn't taking test drives in the app right now.");
    const body = bodyOf(request);
    const id = typeof body.vehicle_id === "number" && Number.isSafeInteger(body.vehicle_id) ? body.vehicle_id : null;
    const vehicle = id === null ? null : await this.car(id, request.now);
    if (!vehicle || vehicle.listing !== "sale") return notFound("car");
    if (vehicle.status === "sold") return error(409, "not_available", "This car has been sold.");
    const ask = readTestDriveAsk(body, settings, request.now);
    if (isRefusal(ask)) return refusal(ask);
    const contact = readContact(body, request.user);
    if (isRefusal(contact)) return refusal(contact);
    const open = await this.deps.store.listShowroomTestDrives({ appId: this.deps.app.id, userId: request.user.id, statuses: ["requested", "confirmed"], page: 1, perPage: 1 });
    if (open.total >= SHOWROOM_LIMITS.openPerPerson) return error(409, "too_many", "You have many test drives waiting. Please wait for the showroom's answer.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const minutes = settings.testDrives.minutes;
    const made = await this.deps.store.createShowroomTestDrive(
      {
        appId: this.deps.app.id,
        vehicleId: vehicle.id,
        userId: request.user.id,
        status: "requested",
        startsAt: ask.startsAt,
        minutes,
        contact,
        note: ask.note,
        vehicle: bookedVehicle(vehicle),
        reply: null,
        lang: request.lang ?? null,
        createdAt: request.now,
        updatedAt: request.now,
      },
      slotCheck({ startsAt: ask.startsAt, minutes }),
    );
    if (!made.ok) return error(409, "slot_taken", "Someone took that time a moment ago. Please choose another.");
    await this.deps.onRequest?.({ testDrive: made.testDrive }).catch(() => undefined);
    return { status: 201, body: testDriveJson(made.testDrive, settings, this.deps.assetUrl, request.now) };
  }

  private async cancelTestDrive(request: ConnectorRequest, settings: ShowroomSettings, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const drive = await this.deps.store.getShowroomTestDrive(this.deps.app.id, id);
    if (!drive || drive.userId !== request.user.id) return notFound("testDrive");
    if (!testDriveJson(drive, settings, this.deps.assetUrl, request.now).can_cancel) return error(409, "not_cancellable", "This test drive can't be cancelled anymore.");
    const next = await this.deps.store.updateShowroomTestDrive(this.deps.app.id, id, { status: "cancelled" }, request.now);
    return { status: 200, body: testDriveJson(next!, settings, this.deps.assetUrl, request.now) };
  }

  // Sell your car

  private photoUrl = (id: string) => mediaLink(this.deps.platformUrl, id);

  private async sellRequests(request: ConnectorRequest): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const page = intParam(request.query, "page", 1, 1000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const { items, total } = await this.deps.store.listShowroomSellRequests({ appId: this.deps.app.id, userId: request.user.id, page, perPage });
    return { status: 200, body: paged(items.map((r) => sellJson(r, this.photoUrl)), total, page, perPage) };
  }

  private async sellRequest(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const r = await this.deps.store.getShowroomSellRequest(this.deps.app.id, id);
    return r && r.userId === request.user.id ? { status: 200, body: sellJson(r, this.photoUrl) } : notFound("sell");
  }

  private async offerCar(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    if (!settings.sellYourCar.on) return error(403, "feature_disabled", "The showroom isn't buying cars through the app right now.");
    const body = bodyOf(request);
    const car = readSellAsk(body, settings.currency, request.now);
    if (isRefusal(car)) return refusal(car);
    const photos = readPhotoIds(body);
    if (isRefusal(photos)) return refusal(photos);
    // Only finished photos of this app's library, sent for a car.
    for (const id of photos) {
      const file = await this.deps.store.getMediaFile(this.deps.app.id, id);
      if (!file || file.kind !== "image" || file.status !== "ready") return error(400, "invalid_request", "A photo isn't sent yet. Finish sending it, then try again.");
    }
    const contact = readContact(body, request.user);
    if (isRefusal(contact)) return refusal(contact);
    const open = await this.deps.store.listShowroomSellRequests({ appId: this.deps.app.id, userId: request.user.id, statuses: ["new", "contacted", "offer_made"], page: 1, perPage: 1 });
    if (open.total >= SHOWROOM_LIMITS.openPerPerson) return error(409, "too_many", "You have many cars waiting for the showroom's answer.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const made = await this.deps.store.createShowroomSellRequest({
      appId: this.deps.app.id,
      userId: request.user.id,
      status: "new",
      ...car,
      currency: settings.currency,
      photos,
      contact,
      offerCents: null,
      reply: null,
      lang: request.lang ?? null,
      createdAt: request.now,
      updatedAt: request.now,
    });
    await this.deps.onRequest?.({ carOffered: made }).catch(() => undefined);
    return { status: 201, body: sellJson(made, this.photoUrl) };
  }

  private async upload(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    if (!settings.sellYourCar.on) return error(403, "feature_disabled", "The showroom isn't buying cars through the app right now.");
    const uploads = this.deps.uploads;
    if (!uploads) return error(503, "media_unavailable", "Photos can't be sent right now.");
    const body = bodyOf(request);
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const size = typeof body.size === "number" ? body.size : Number.NaN;
    const type = typeof body.type === "string" ? body.type : "";
    if (!name || !type) return error(400, "invalid_request", "Send the photo's name, size and type.");
    if (!(SHOWROOM_PHOTO_TYPES as readonly string[]).includes(type) || kindOf(type, MEDIA_KINDS)?.kind !== "image") return error(400, "invalid_request", "Send a photo (JPEG, PNG or WebP).");
    if (!Number.isSafeInteger(size) || size < 1) return error(400, "invalid_request", "This photo is empty.");
    if (size > SHOWROOM_PHOTO_BYTES) return error(413, "too_big", "A photo can be up to 8 MB.");
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const started = await startUpload(
      { store: this.deps.store, storage: uploads.storage, now: request.now, limitBytes: await uploads.limitBytes(), chunkBytes: uploads.chunkBytes },
      { appId: this.deps.app.id, name: `Sell your car · ${request.user.name || "customer"} · ${name}`.slice(0, 200), size, contentType: type },
    );
    if (!started.ok) {
      if (started.code === "storage_full") return error(413, "storage_full", "There's no room for photos in the showroom's storage right now.");
      if (started.code === "too_big") return error(413, "too_big", started.message);
      return error(400, "invalid_request", started.message);
    }
    return { status: 201, body: { id: started.file.id, kind: started.file.kind, upload_url: started.uploadUrl, chunk_bytes: started.chunkBytes, size: started.file.sizeBytes } };
  }

  private async uploadStep(request: ConnectorRequest, id: string, step: "resume" | "complete"): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const uploads = this.deps.uploads;
    if (!uploads) return error(503, "media_unavailable", "Photos can't be sent right now.");
    const file: MediaFile | null = /^[0-9a-f-]{36}$/.test(id) ? await this.deps.store.getMediaFile(this.deps.app.id, id) : null;
    const photo = file && file.kind === "image" && file.source !== "chat" ? file : null;
    if (step === "resume") {
      if (!photo || photo.status !== "uploading") return notFound("upload");
      return { status: 200, body: { id: photo.id, kind: photo.kind, upload_url: uploadUrl(uploads.storage, photo), chunk_bytes: uploads.chunkBytes, size: photo.sizeBytes } };
    }
    if (!photo) return notFound("upload");
    if (photo.status === "ready") return { status: 200, body: { id: photo.id, url: this.photoUrl(photo.id) } };
    const done = await completeUpload({ store: this.deps.store, storage: uploads.storage, now: request.now }, this.deps.app.id, photo.id);
    if (!done.ok) return { status: 409, body: { code: "incomplete", message: done.message, ...(done.offset !== undefined ? { offset: done.offset } : {}) } };
    return { status: 200, body: { id: photo.id, url: this.photoUrl(photo.id) } };
  }

  // Inquiries

  private async inquiries(request: ConnectorRequest): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const page = intParam(request.query, "page", 1, 1000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const { items, total } = await this.deps.store.listShowroomInquiries({ appId: this.deps.app.id, userId: request.user.id, page, perPage });
    return { status: 200, body: paged(items.map((i) => inquiryJson(i, this.deps.assetUrl)), total, page, perPage) };
  }

  private async inquire(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    if (!settings.inquiries) return error(403, "feature_disabled", "Messages to the showroom are turned off. Please call or write to the showroom instead.");
    const body = bodyOf(request);
    const ask = readInquiryAsk(body);
    if (isRefusal(ask)) return refusal(ask);
    const vehicle = ask.vehicleId === null ? null : await this.car(ask.vehicleId, request.now);
    if (ask.vehicleId !== null && !vehicle) return notFound("car");
    const contact = readContact(body, request.user);
    if (isRefusal(contact)) return refusal(contact);
    const wait = await this.limited(request.user, request.now);
    if (wait) return wait;
    const made = await this.deps.store.createShowroomInquiry({
      appId: this.deps.app.id,
      vehicleId: vehicle?.id ?? null,
      userId: request.user.id,
      kind: ask.kind,
      status: "new",
      message: ask.message,
      contact,
      vehicle: vehicle ? bookedVehicle(vehicle) : null,
      reply: null,
      repliedAt: null,
      lang: request.lang ?? null,
      createdAt: request.now,
      updatedAt: request.now,
    });
    await this.deps.onRequest?.({ showroomInquiry: made }).catch(() => undefined);
    return { status: 201, body: inquiryJson(made, this.deps.assetUrl) };
  }

  // Saved cars

  private async saved(request: ConnectorRequest, settings: ShowroomSettings): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const [ids, all, ctx] = await Promise.all([this.deps.store.listShowroomSaved(this.deps.app.id, request.user.id), this.shown(request.now), this.ctx(request, settings)]);
    const byId = new Map(all.map((v) => [v.id, v]));
    return { status: 200, body: { items: ids.map((id) => byId.get(id)).filter((v): v is ShowroomVehicle => v !== undefined).map((v) => vehicleSummaryJson(v, ctx)) } };
  }

  private async save(request: ConnectorRequest, id: number, saved: boolean): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    if (saved && !(await this.car(id, request.now))) return notFound("car");
    await this.deps.store.setShowroomSaved(this.deps.app.id, request.user.id, id, saved, request.now);
    return { status: 204 };
  }
}
