import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveShowroomSettingsAction, saveShowroomVehicleAction, showroomInquiryAction, showroomRentalAction, showroomSellAction, showroomTestDriveAction } from "@/app/actions/showroom";
import { newApp } from "@/lib/app/setup";
import { deliverPaidOrder } from "@/lib/catalog/payment";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import type { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, DEFAULT_HOSTED_SETTINGS, type App, type ShowroomRental, type ShowroomSettings, type ShowroomVehicleInput } from "@/lib/data/types";
import { ShowroomConnector } from "@/lib/hosted/connectors/showroom";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { parseShowroomSettingsForm, parseVehicleForm, showroomSettingsFormValues, vehicleFormValues } from "@/lib/showroom/forms";
import { daysOverlap } from "@/lib/showroom/holds";
import { busyRanges, canCancelRental, depositFor, freeCheck, owedAtPickup, rentalPrice, rentFor } from "@/lib/showroom/pricing";
import { cancelPatch, rentalStepPatch, rentalSteps } from "@/lib/showroom/rentals";
import { DEFAULT_SHOWROOM_SETTINGS, showroomConfig } from "@/lib/showroom/settings";
import { expectContract } from "./contract";
import { KEY, NOW, setupClient } from "./helpers";

/**
 * 260 The car showroom (Studio), stage A: the rental's price and how it is
 * paid (all of it or a deposit, and the security deposit), a car never
 * rented twice on the same day, the hosted API the app calls (cars, rentals
 * paid on the showroom's payment page, test drives, cars offered,
 * inquiries, saved cars) against the contract, and the dashboard's actions.
 */

const state: { store: MemoryStore | null; app: App | null } = { store: null, app: null };

class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirect ${url}`);
  }
}

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...real,
    clientFor: vi.fn(async () => {
      const app = state.app ? await state.store!.getAppById(state.app.id) : null;
      const client = app ? await state.store!.getClientById(app.clientId) : null;
      return { user: { id: "u", email: "owner@showroom.test", name: "Owner" }, client, app, apps: app ? [app] : [], license: null, state: "active", role: "owner", staff: null };
    }),
    mayUseDashboard: () => true,
  };
});
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/admin/audit", () => ({ recordStaffChange: vi.fn(async () => undefined) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirected(url);
  },
}));

async function redirectOf(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Redirected) return error.url;
    throw error;
  }
  throw new Error("no redirect");
}

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
};

const ASSETS = (id: string) => `https://yallapp.test/api/v1/assets/${id}`;
const DEVICE = { id: "install-1", platform: "android", name: "Pixel 8", app_version: "1.0.0" };

/** Deposit of 15%, a 500.00 security deposit paid in the app, insurance 50.00 a day, delivery 100.00, closed on Fridays. */
const SETTINGS: ShowroomSettings = {
  ...DEFAULT_SHOWROOM_SETTINGS,
  currency: "USD",
  name: "Diwan Motors",
  timeZone: "UTC",
  closedDays: [5],
  rentals: { ...DEFAULT_SHOWROOM_SETTINGS.rentals, paymentMode: "deposit", depositKind: "percent", depositPercent: 15, securityMode: "online", securityCents: 500_00, insurancePerDayCents: 50_00, deliveryCents: 100_00 },
};

const car = (appId: string, patch: Partial<ShowroomVehicleInput> = {}): ShowroomVehicleInput => ({
  appId,
  listing: "sale",
  condition: "used",
  make: "Toyota",
  model: "Land Cruiser",
  year: 2022,
  trim: "GXR",
  body: "suv",
  fuel: "petrol",
  transmission: "automatic",
  drive: "awd",
  mileageKm: 42_000,
  colour: "White",
  engine: "3.5L V6",
  horsepower: 409,
  seats: 7,
  doors: 5,
  reference: "D-2291",
  vin: "JTMHV01J804123456",
  priceCents: 150_000_00,
  negotiable: true,
  dailyCents: null,
  weeklyCents: null,
  description: "One owner.",
  photos: ["lc-1", "lc-2"],
  features: ["Sunroof", "Leather seats"],
  inspection: { score: 92, date: "2026-10-01", notes: null, parts: [{ name: "Engine", score: 95 }] },
  warrantyMonths: 12,
  status: "available",
  featured: true,
  active: true,
  position: 1,
  sample: false,
  ...patch,
});

describe("260 a rental's price and how it is paid", () => {
  it("takes whole weeks at the weekly rate when it is cheaper", () => {
    expect(rentFor({ dailyCents: 300_00, weeklyCents: 1800_00 }, 9)).toEqual({ weeks: 1, rentCents: 2400_00 });
    expect(rentFor({ dailyCents: 300_00, weeklyCents: 1800_00 }, 6)).toEqual({ weeks: 0, rentCents: 1800_00 });
    // A weekly rate that isn't cheaper is ignored.
    expect(rentFor({ dailyCents: 100_00, weeklyCents: 800_00 }, 7)).toEqual({ weeks: 0, rentCents: 700_00 });
  });

  it("rounds a percent deposit half up, keeps a fixed one under the total, and never asks less than one unit", () => {
    const percent = { depositKind: "percent" as const, depositPercent: 15, depositCents: 0 };
    expect(depositFor(percent, 1150_00)).toBe(172_50);
    expect(depositFor(percent, 1001)).toBe(150); // 150.15
    expect(depositFor(percent, 10)).toBe(2); // 1.5, half up
    expect(depositFor(percent, 3)).toBe(1); // 0.45, at least one unit
    expect(depositFor(percent, 0)).toBe(0);
    const fixed = { depositKind: "fixed" as const, depositPercent: 15, depositCents: 200_00 };
    expect(depositFor(fixed, 900_00)).toBe(200_00);
    expect(depositFor(fixed, 150_00)).toBe(150_00);
  });

  it("prices insurance, delivery, the deposit, what is left at pick-up and the security deposit", () => {
    const v = { dailyCents: 300_00, weeklyCents: null };
    const online = rentalPrice(SETTINGS, v, { days: 3, insurance: true, delivery: true });
    expect(online).toMatchObject({ rentCents: 900_00, insuranceCents: 150_00, deliveryCents: 100_00, totalCents: 1150_00, paymentMode: "deposit", payNowCents: 172_50, atPickupCents: 977_50, securityMode: "online", securityCents: 500_00, dueNowCents: 672_50 });
    // Paid at the showroom: not asked now, owed at pick-up.
    const atShowroom = rentalPrice({ rentals: { ...SETTINGS.rentals, securityMode: "showroom" } }, v, { days: 3, insurance: false, delivery: false });
    expect(atShowroom).toMatchObject({ totalCents: 900_00, payNowCents: 135_00, dueNowCents: 135_00, securityMode: "showroom", securityCents: 500_00 });
    expect(owedAtPickup({ price: atShowroom, paidCents: 135_00 })).toBe(765_00 + 500_00);
    // Full payment, no security deposit (a mode with no amount asks none).
    const full = rentalPrice({ rentals: { ...SETTINGS.rentals, paymentMode: "full", securityMode: "online", securityCents: 0 } }, v, { days: 2, insurance: false, delivery: false });
    expect(full).toMatchObject({ totalCents: 600_00, payNowCents: 600_00, atPickupCents: 0, securityMode: "none", securityCents: 0, dueNowCents: 600_00 });
    // A fixed deposit.
    const fixed = rentalPrice({ rentals: { ...SETTINGS.rentals, depositKind: "fixed", depositCents: 250_00, securityMode: "none" } }, v, { days: 2, insurance: false, delivery: false });
    expect(fixed).toMatchObject({ payNowCents: 250_00, atPickupCents: 350_00, dueNowCents: 250_00 });
  });

  it("keeps a car's days apart: the return day is free for the next pick-up", () => {
    expect(daysOverlap("2026-10-17", "2026-10-20", "2026-10-20", "2026-10-22")).toBe(false);
    expect(daysOverlap("2026-10-17", "2026-10-20", "2026-10-19", "2026-10-22")).toBe(true);
    const taken = [{ pickupDate: "2026-10-17", returnDate: "2026-10-20" }];
    expect(freeCheck({ pickupDate: "2026-10-19", returnDate: "2026-10-21" })(taken)).toBe("not_available");
    expect(freeCheck({ pickupDate: "2026-10-20", returnDate: "2026-10-21" })(taken)).toBeNull();
    expect(busyRanges([...taken, { pickupDate: "2026-10-20", returnDate: "2026-10-22" }, { pickupDate: "2026-11-01", returnDate: "2026-11-03" }], "2026-10-12", "2026-11-02")).toEqual([
      { from: "2026-10-17", to: "2026-10-22" },
      { from: "2026-11-01", to: "2026-11-02" },
    ]);
  });

  it("offers rentals in Config only when the showroom can take the app's payment", () => {
    expect(showroomConfig(SETTINGS, true).rentals).toMatchObject({ payment_mode: "deposit", deposit: { kind: "percent", percent: 15, cents: null }, security: { mode: "online", cents: 500_00, return_days: 7 } });
    expect(showroomConfig(SETTINGS, false).rentals).toBeNull();
  });
});

describe("260 the dashboard's forms", () => {
  it("reads a car for rent and refuses a weekly rate that isn't cheaper", () => {
    const values = { ...vehicleFormValues(null, "USD"), listing: "rent", condition: "new", make: "Kia", model: "Sportage", year: "2026", body: "suv", fuel: "hybrid", transmission: "automatic", status: "available", daily: "250", weekly: "1500", active: "on" };
    const ok = parseVehicleForm(values, "USD", NOW);
    expect(ok).toMatchObject({ ok: true, value: { listing: "rent", dailyCents: 250_00, weeklyCents: 1500_00, priceCents: null, active: true } });
    expect(parseVehicleForm({ ...values, weekly: "1750" }, "USD", NOW)).toMatchObject({ ok: false, errors: { weekly: expect.any(String) } });
    expect(parseVehicleForm({ ...values, status: "sold" }, "USD", NOW)).toMatchObject({ ok: false, errors: { status: expect.any(String) } });
    expect(parseVehicleForm({ ...values, listing: "sale", price: "" }, "USD", NOW)).toMatchObject({ ok: false, errors: { price: expect.any(String) } });
  });

  it("reads how rentals are paid: a fixed deposit and the security deposit at the showroom", () => {
    const values = { ...showroomSettingsFormValues(SETTINGS), paymentMode: "deposit", depositKind: "fixed", depositAmount: "200", securityMode: "showroom", securityAmount: "750" };
    const parsed = parseShowroomSettingsForm(values, SETTINGS);
    expect(parsed).toMatchObject({ ok: true, value: { rentals: { paymentMode: "deposit", depositKind: "fixed", depositCents: 200_00, securityMode: "showroom", securityCents: 750_00 } } });
    expect(parseShowroomSettingsForm({ ...values, depositKind: "percent", depositPercent: "120" }, SETTINGS)).toMatchObject({ ok: false });
  });
});

describe("260 car showroom apps on the hosted API", () => {
  let store: MemoryStore;
  let app: App;
  let sender: LogSender;
  let now: Date;
  let showroom: boolean;
  let saleId: number;
  let rentId: number;

  beforeEach(async () => {
    ({ store } = await setupClient());
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    const base = newApp(client.id, null, NOW, "car_showroom");
    app = {
      ...base,
      backend: "hosted",
      appName: "Diwan",
      websiteDoneAt: NOW,
      connector: { kind: "showroom" },
      hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...base.hostedSettings, defaultCountryCode: "+20" },
      catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, payment: encryptPaymentKeys(base.id, "sandbox-api", "sandbox-secret", true, KEY) },
    };
    await store.createApp(app);
    await store.saveShowroomSettings(app.id, SETTINGS, NOW);
    saleId = (await store.createShowroomVehicle(car(app.id), NOW)).id;
    rentId = (await store.createShowroomVehicle(car(app.id, { listing: "rent", condition: "new", make: "Hyundai", model: "Tucson", year: 2026, body: "suv", priceCents: null, negotiable: false, dailyCents: 300_00, weeklyCents: 1800_00, inspection: null, vin: null, position: 2 }), NOW)).id;
    sender = new LogSender();
    now = NOW;
    showroom = true;
    state.store = store;
    state.app = app;
  });

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now,
    ip: "203.0.113.9",
    secret: "test-hosted-secret",
    sender,
    push: false,
    assetUrl: ASSETS,
    platformUrl: "https://yallapp.test",
    connector: new ShowroomConnector({ store, app, assetUrl: ASSETS, platformUrl: "https://yallapp.test", showroom, signingSecret: "test-signing" }),
  });

  async function call(method: string, route: string, options: { query?: Record<string, string>; params?: string[]; token?: string; body?: unknown } = {}): Promise<HostedResult> {
    let concrete = route;
    for (const param of options.params ?? []) concrete = concrete.replace(/\{[^}]+\}/, param);
    const result = await handleHosted(context(), { method, path: concrete.split("/").filter(Boolean), query: new URLSearchParams(options.query ?? {}), body: options.body, token: options.token ?? null });
    expectContract(method, route, result);
    return result;
  }

  async function signUp(phone: string, name: string) {
    now = new Date(now.getTime() + 61_000);
    const requested = await call("POST", "/auth/otp/request", { body: { country_code: "+20", phone } });
    const requestId = (requested.body as { request_id: string }).request_id;
    const verified = await call("POST", "/auth/otp/verify", { body: { request_id: requestId, code: sender.sent.get(`+20${phone}`)!, device: { ...DEVICE, id: `install-${phone}` } } });
    const signupToken = (verified.body as { signup_token: string }).signup_token;
    const registered = await call("POST", "/auth/register", { body: { signup_token: signupToken, name, device: { ...DEVICE, id: `install-${phone}` } } });
    return (registered.body as { access_token: string }).access_token;
  }

  /** Signs in again, once time moved past the session. */
  async function signIn(phone: string) {
    const requested = await call("POST", "/auth/otp/request", { body: { country_code: "+20", phone } });
    const requestId = (requested.body as { request_id: string }).request_id;
    const verified = await call("POST", "/auth/otp/verify", { body: { request_id: requestId, code: sender.sent.get(`+20${phone}`)!, device: { ...DEVICE, id: `install-${phone}` } } });
    return (verified.body as { access_token: string }).access_token;
  }

  const ask = (patch: Record<string, unknown> = {}) => ({ vehicle_id: rentId, pickup_date: "2026-10-17", return_date: "2026-10-20", pickup_time: "10:00", insurance: true, phone: "+201000000000", ...patch });

  it("sends Config.showroom, the cars, the filters and a car's page without its chassis number", async () => {
    const config = (await call("GET", "/config", { query: { platform: "android", app_version: "1.0.0" } })).body as { showroom: Record<string, unknown> };
    expect(config.showroom).toMatchObject({ currency: "USD", showroom: { name: "Diwan Motors", closed_days: [5] }, rentals: { payment_mode: "deposit" } });
    expect((await call("GET", "/showroom/vehicles")).body).toMatchObject({ total: 2 });
    expect((await call("GET", "/showroom/vehicles", { query: { listing: "rent" } })).body).toMatchObject({ total: 1 });
    expect((await call("GET", "/showroom/vehicles", { query: { listing: "boat" } })).status).toBe(400);
    expect((await call("GET", "/showroom/filters")).status).toBe(200);
    const page = await call("GET", "/showroom/vehicles/{vehicle_id}", { params: [String(saleId)] });
    expect(page.status).toBe(200);
    expect(JSON.stringify(page.body)).not.toContain("JTMHV01J804123456");
    expect((await call("GET", "/showroom/vehicles/{vehicle_id}", { params: ["999"] })).status).toBe(404);
  });

  it("quotes a rental: the deposit now with the security deposit, the rest at pick-up; refuses closed days and offers it only with payments", async () => {
    const quote = await call("POST", "/showroom/rentals/quote", { body: ask() });
    expect(quote.body).toMatchObject({ available: true, days: 3, rent_cents: 900_00, insurance_cents: 150_00, total_cents: 1050_00, pay_now_cents: 157_50, at_pickup_cents: 892_50, due_now_cents: 657_50, security: { mode: "online", cents: 500_00 } });
    // The 16th is a Friday.
    expect((await call("POST", "/showroom/rentals/quote", { body: ask({ pickup_date: "2026-10-16" }) })).body).toMatchObject({ code: "closed" });
    expect((await call("POST", "/showroom/rentals/quote", { body: ask({ return_date: "2026-10-15" }) })).status).toBe(400);
    expect((await call("POST", "/showroom/rentals/quote", { body: ask({ vehicle_id: saleId }) })).status).toBe(404);
    app = { ...app, catalogSettings: { ...DEFAULT_CATALOG_SETTINGS } };
    expect((await call("POST", "/showroom/rentals/quote", { body: ask() })).body).toMatchObject({ code: "payments_unavailable" });
  });

  it("rents a car once a day, takes the deposit on the payment page, confirms it once paid, and cancels it with everything owed back", async () => {
    expect((await call("POST", "/me/showroom/rentals", { body: ask() })).status).toBe(401);
    const layla = await signUp("1000000260", "Layla Hassan");
    const omar = await signUp("1000000261", "Omar Saleh");
    expect((await call("POST", "/me/showroom/rentals", { token: layla, body: ask({ pickup_date: "x" }) })).status).toBe(400);
    const made = await call("POST", "/me/showroom/rentals", { token: layla, body: ask() });
    expect(made.status).toBe(201);
    expect(made.body).toMatchObject({ status: "awaiting_payment", payment_status: "unpaid", security_status: "due", due_now_cents: 657_50, can_pay: true, can_cancel: true });
    const id = (made.body as { id: number }).id;
    // Never twice on the same day; the return day is free.
    expect((await call("POST", "/me/showroom/rentals", { token: omar, body: ask({ pickup_date: "2026-10-19", return_date: "2026-10-21" }) })).body).toMatchObject({ code: "not_available" });
    expect((await call("POST", "/me/showroom/rentals", { token: omar, body: ask({ pickup_date: "2026-10-20", return_date: "2026-10-22" }) })).status).toBe(201);
    expect((await call("GET", "/showroom/vehicles/{vehicle_id}/availability", { params: [String(rentId)] })).body).toMatchObject({ busy: [{ from: "2026-10-17", to: "2026-10-22" }], closed_days: [5], bookable: true });

    const link = await call("POST", "/me/showroom/rentals/{rental_id}/pay", { token: layla, params: [String(id)] });
    expect((link.body as { url: string; amount_cents: number }).amount_cents).toBe(657_50);
    expect((link.body as { url: string }).url).toMatch(/^https:\/\/yallapp\.test\/pay\//);
    const rental = (await store.getShowroomRental(app.id, id))!;
    const order = (await store.getCatalogOrder(app.id, rental.orderId!))!;
    expect(order).toMatchObject({ totalCents: 657_50, lines: [{ productId: id }] });
    await deliverPaidOrder(store, app, { ...order, status: "processing" }, now);
    const paid = await call("GET", "/me/showroom/rentals/{rental_id}", { token: layla, params: [String(id)] });
    expect(paid.body).toMatchObject({ status: "confirmed", payment_status: "deposit_paid", security_status: "held", paid_cents: 657_50, due_now_cents: 0, owed_at_pickup_cents: 892_50 });
    expect((await call("POST", "/me/showroom/rentals/{rental_id}/pay", { token: layla, params: [String(id)] })).body).toMatchObject({ code: "not_payable" });
    const inbox = (await call("GET", "/me/notifications", { token: layla })).body as { items: { type: string; rental_id?: number | null }[] };
    expect(inbox.items[0]).toMatchObject({ type: "showroom_update", rental_id: id });

    const cancelled = await call("POST", "/me/showroom/rentals/{rental_id}/cancel", { token: layla, params: [String(id)], body: { reason: "Plans changed" } });
    expect(cancelled.body).toMatchObject({ status: "cancelled", refund_cents: 657_50, payment_status: "refund_due", security_status: "return_due", cancellation: { by: "customer", reason: "Plans changed" } });
    expect((await call("GET", "/me/showroom/rentals", { token: layla })).body).toMatchObject({ total: 1 });
    expect((await call("GET", "/me/showroom/rentals/{rental_id}", { token: omar, params: [String(id)] })).status).toBe(404);
  });

  it("lets an unpaid rental go after its 30 minutes, and the car is free again", async () => {
    let layla = await signUp("1000000262", "Layla Hassan");
    const made = await call("POST", "/me/showroom/rentals", { token: layla, body: ask() });
    const id = (made.body as { id: number }).id;
    now = new Date(now.getTime() + 31 * 60_000);
    layla = await signIn("1000000262");
    expect((await call("GET", "/me/showroom/rentals/{rental_id}", { token: layla, params: [String(id)] })).body).toMatchObject({ status: "cancelled", cancellation: { by: "unpaid" }, can_pay: false });
    expect((await call("POST", "/me/showroom/rentals", { token: layla, body: ask() })).status).toBe(201);
  });

  it("answers 403 while the car showroom isn't in the plan", async () => {
    showroom = false;
    expect((await call("GET", "/showroom/vehicles")).body).toMatchObject({ code: "feature_disabled" });
  });

  it("books a test drive in a free slot, never two at once, and cancels it", async () => {
    const layla = await signUp("1000000263", "Layla Hassan");
    const omar = await signUp("1000000264", "Omar Saleh");
    const slots = (await call("GET", "/showroom/vehicles/{vehicle_id}/test-drive-slots", { params: [String(saleId)], query: { date: "2026-10-13" } })).body as { slots: { time: string; free: boolean }[] };
    expect(slots.slots).toHaveLength(24);
    expect(slots.slots[0]).toMatchObject({ time: "09:00", free: true });
    // Today: an hour's notice.
    const today = (await call("GET", "/showroom/vehicles/{vehicle_id}/test-drive-slots", { params: [String(saleId)], query: { date: "2026-10-12" } })).body as { slots: { time: string }[] };
    expect(today.slots[0]!.time).toBe("11:30");
    expect(((await call("GET", "/showroom/vehicles/{vehicle_id}/test-drive-slots", { params: [String(saleId)], query: { date: "2026-10-16" } })).body as { slots: unknown[] }).slots).toEqual([]);
    expect((await call("GET", "/showroom/vehicles/{vehicle_id}/test-drive-slots", { params: [String(rentId)], query: { date: "2026-10-13" } })).status).toBe(404);

    const booked = await call("POST", "/me/showroom/test-drives", { token: layla, body: { vehicle_id: saleId, date: "2026-10-13", time: "10:00" } });
    expect(booked.status).toBe(201);
    expect(booked.body).toMatchObject({ status: "requested", can_cancel: true });
    expect((await call("POST", "/me/showroom/test-drives", { token: omar, body: { vehicle_id: saleId, date: "2026-10-13", time: "10:00" } })).body).toMatchObject({ code: "slot_taken" });
    expect((await call("POST", "/me/showroom/test-drives", { token: omar, body: { vehicle_id: saleId, date: "2026-10-13", time: "10:15" } })).body).toMatchObject({ code: "slot_unavailable" });
    const after = (await call("GET", "/showroom/vehicles/{vehicle_id}/test-drive-slots", { params: [String(saleId)], query: { date: "2026-10-13" } })).body as { slots: { time: string; free: boolean }[] };
    expect(after.slots.find((s) => s.time === "10:00")!.free).toBe(false);
    const id = (booked.body as { id: number }).id;
    expect((await call("POST", "/me/showroom/test-drives/{test_drive_id}/cancel", { token: layla, params: [String(id)] })).body).toMatchObject({ status: "cancelled" });
    expect((await call("GET", "/me/showroom/test-drives", { token: layla })).body).toMatchObject({ total: 1 });
  });

  it("takes a car offered, inquiries and saved cars", async () => {
    const layla = await signUp("1000000265", "Layla Hassan");
    expect((await call("POST", "/me/showroom/sell-requests", { token: layla, body: { make: "Honda", model: "Civic", year: 1800, mileage_km: 1 } })).status).toBe(400);
    expect((await call("POST", "/me/showroom/sell-requests", { token: layla, body: { make: "Honda", model: "Civic", year: 2019, mileage_km: 88_000, photo_ids: ["0b7c9a52-7d0e-4f3e-9c2a-2f1b5c3d4e5f"], phone: "+201000000000" } })).status).toBe(400);
    const offered = await call("POST", "/me/showroom/sell-requests", { token: layla, body: { make: "Honda", model: "Civic", year: 2019, mileage_km: 88_000, asking_cents: 9000_00, phone: "+201000000000" } });
    expect(offered.status).toBe(201);
    expect(offered.body).toMatchObject({ status: "new" });
    const sellId = (offered.body as { id: number }).id;
    expect((await call("GET", "/me/showroom/sell-requests/{sell_request_id}", { token: layla, params: [String(sellId)] })).status).toBe(200);

    expect((await call("POST", "/me/showroom/inquiries", { token: layla, body: { kind: "question", phone: "+201000000000" } })).status).toBe(400);
    const asked = await call("POST", "/me/showroom/inquiries", { token: layla, body: { kind: "question", message: "Is it still available?", vehicle_id: saleId, phone: "+201000000000" } });
    expect(asked.status).toBe(201);
    expect(asked.body).toMatchObject({ status: "new", kind: "question" });
    await store.saveShowroomSettings(app.id, { ...SETTINGS, inquiries: false }, NOW);
    expect((await call("POST", "/me/showroom/inquiries", { token: layla, body: { kind: "call_back", phone: "+201000000000" } })).body).toMatchObject({ code: "feature_disabled" });

    expect((await call("PUT", "/me/showroom/saved/{vehicle_id}", { token: layla, params: [String(saleId)] })).status).toBe(204);
    expect(((await call("GET", "/me/showroom/saved", { token: layla })).body as { items: { id: number }[] }).items.map((v) => v.id)).toEqual([saleId]);
    expect((await call("DELETE", "/me/showroom/saved/{vehicle_id}", { token: layla, params: [String(saleId)] })).status).toBe(204);
    expect((await call("GET", "/me/showroom/saved")).status).toBe(401);
  });
});

describe("260 the showroom's steps on a rental", () => {
  const rental = (patch: Partial<ShowroomRental> = {}): ShowroomRental => {
    const price = rentalPrice(SETTINGS, { dailyCents: 300_00, weeklyCents: null }, { days: 3, insurance: false, delivery: false });
    return {
      id: 1,
      appId: "a",
      vehicleId: 2,
      userId: 3,
      reference: "R-4K7Q2D",
      status: "awaiting_payment",
      pickupDate: "2026-10-17",
      returnDate: "2026-10-20",
      pickupTime: "10:00",
      delivery: null,
      insurance: false,
      contact: { name: "Layla", phone: "+201000000000", email: null },
      note: null,
      vehicle: { make: "Hyundai", model: "Tucson", year: 2026, photo: null },
      currency: "USD",
      price,
      paidCents: 0,
      refundCents: 0,
      paymentStatus: "unpaid",
      securityStatus: "due",
      orderId: null,
      holdUntil: new Date(NOW.getTime() + 30 * 60_000),
      cancellation: null,
      changes: [],
      lang: null,
      sample: false,
      createdAt: NOW,
      updatedAt: NOW,
      ...patch,
    };
  };

  it("marks it paid, hands the car over with the rest paid, takes it back and gives the security deposit back", () => {
    const r = rental();
    expect(rentalSteps(r)).toEqual(["mark_paid", "cancel"]);
    const paid = rentalStepPatch(r, "mark_paid", NOW)!;
    expect(paid).toMatchObject({ statuses: ["awaiting_payment"], check: true, patch: { status: "confirmed", paidCents: 135_00 + 500_00, paymentStatus: "deposit_paid", securityStatus: "held" } });
    const confirmed = { ...r, ...paid.patch } as ShowroomRental;
    expect(rentalStepPatch(confirmed, "returned", NOW)).toBeNull();
    const out = { ...confirmed, ...rentalStepPatch(confirmed, "picked_up", NOW)!.patch } as ShowroomRental;
    expect(out).toMatchObject({ status: "picked_up", paidCents: 900_00 + 500_00, paymentStatus: "paid" });
    const back = { ...out, ...rentalStepPatch(out, "returned", NOW)!.patch } as ShowroomRental;
    expect(back.securityStatus).toBe("return_due");
    expect(rentalSteps(back)).toEqual(["security_returned"]);
    expect(rentalStepPatch(back, "security_returned", NOW)!.patch.securityStatus).toBe("returned");
  });

  it("owes back all that was paid when cancelled, and lets the customer cancel only up to the hours before pick-up", () => {
    const confirmed = rental({ status: "confirmed", paidCents: 635_00, paymentStatus: "deposit_paid", securityStatus: "held" });
    expect(cancelPatch(confirmed, "showroom", "Car in repair", NOW)).toMatchObject({ status: "cancelled", refundCents: 635_00, paymentStatus: "refund_due", securityStatus: "return_due", cancellation: { by: "showroom", reason: "Car in repair" } });
    expect(cancelPatch(rental(), "customer", null, NOW)).toMatchObject({ refundCents: 0, paymentStatus: "unpaid", securityStatus: "none" });
    expect(canCancelRental(confirmed, SETTINGS, new Date("2026-10-16T10:00:00Z"))).toBe(true);
    expect(canCancelRental(confirmed, SETTINGS, new Date("2026-10-16T10:00:01Z"))).toBe(false);
    expect(canCancelRental(rental({ status: "picked_up" }), SETTINGS, NOW)).toBe(false);
  });
});

describe("260 the dashboard's showroom actions", () => {
  let store: MemoryStore;
  let app: App;

  beforeEach(async () => {
    ({ store } = await setupClient());
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    app = { ...newApp(client.id, null, NOW, "car_showroom"), backend: "hosted", appName: "Diwan", connector: { kind: "showroom" } };
    await store.createApp(app);
    await store.saveShowroomSettings(app.id, SETTINGS, NOW);
    state.store = store;
    state.app = app;
  });

  it("adds a car and opens it, and saves how rentals are paid", async () => {
    const values = { ...vehicleFormValues(null, "USD"), listing: "sale", condition: "new", make: "Kia", model: "Sportage", year: "2026", body: "suv", fuel: "hybrid", transmission: "automatic", status: "available", price: "32000", active: "on" };
    const url = await redirectOf(() => saveShowroomVehicleAction({}, form(values)));
    const cars = await store.listShowroomVehicles(app.id);
    expect(cars).toHaveLength(1);
    expect(url).toBe(`/dashboard/showroom/vehicles/${cars[0]!.id}`);
    expect(cars[0]).toMatchObject({ make: "Kia", priceCents: 32_000_00, position: 1 });
    expect(await saveShowroomVehicleAction({}, form({ ...values, make: "" }))).toMatchObject({ errors: { make: expect.any(String) } });

    const settings = { ...showroomSettingsFormValues(SETTINGS), paymentMode: "deposit", depositKind: "fixed", depositAmount: "200", securityMode: "none", securityAmount: "" };
    expect(await saveShowroomSettingsAction({}, form(settings))).toMatchObject({ ok: true });
    expect((await store.getShowroomSettings(app.id))!.rentals).toMatchObject({ paymentMode: "deposit", depositKind: "fixed", depositCents: 200_00, securityMode: "none" });
  });

  it("refuses another app type's project", async () => {
    state.app = { ...app, connector: { kind: "catalog" } };
    await store.updateApp(app.id, { connector: { kind: "catalog" } }, NOW);
    expect(await redirectOf(() => saveShowroomSettingsAction({}, form({})))).toBe("/dashboard");
  });

  it("marks a rental paid another way and refuses it when its days were taken meanwhile", async () => {
    const vehicle = await store.createShowroomVehicle(car(app.id, { listing: "rent", dailyCents: 300_00, priceCents: null }), NOW);
    const price = rentalPrice(SETTINGS, vehicle, { days: 3, insurance: false, delivery: false });
    const base = {
      appId: app.id,
      vehicleId: vehicle.id,
      userId: null,
      status: "awaiting_payment" as const,
      pickupDate: "2026-10-17",
      returnDate: "2026-10-20",
      pickupTime: "10:00",
      delivery: null,
      insurance: false,
      contact: { name: "Layla", phone: "+201000000000", email: null },
      note: null,
      vehicle: { make: "Toyota", model: "Land Cruiser", year: 2022, photo: null },
      currency: "USD" as const,
      price,
      paidCents: 0,
      refundCents: 0,
      paymentStatus: "unpaid" as const,
      securityStatus: "due" as const,
      orderId: null,
      holdUntil: new Date(Date.now() + 30 * 60_000),
      cancellation: null,
      changes: [],
      lang: null,
      sample: false,
      createdAt: NOW,
      updatedAt: NOW,
    };
    const first = await store.createShowroomRental({ ...base, reference: "R-AAAAAA" }, () => null, NOW);
    expect(first.ok).toBe(true);
    const id = first.ok ? first.rental.id : 0;
    await showroomRentalAction(form({ id: String(id), step: "mark_paid" }));
    expect(await store.getShowroomRental(app.id, id)).toMatchObject({ status: "confirmed", paidCents: 635_00, securityStatus: "held" });
    // A second unpaid rental of the same days (its hold ended) can't be confirmed: the car is taken.
    const second = await store.createShowroomRental({ ...base, reference: "R-BBBBBB", holdUntil: new Date(NOW.getTime() - 60_000) }, () => null, NOW);
    const secondId = second.ok ? second.rental.id : 0;
    expect(await redirectOf(() => showroomRentalAction(form({ id: String(secondId), step: "mark_paid" })))).toBe(`/dashboard/showroom/rentals/${secondId}?refused=taken`);
    await showroomRentalAction(form({ id: String(id), step: "picked_up" }));
    expect(await store.getShowroomRental(app.id, id)).toMatchObject({ status: "picked_up", paymentStatus: "paid", paidCents: 1400_00 });
  });

  it("confirms a test drive, makes an offer on a car offered and answers an inquiry", async () => {
    const vehicle = await store.createShowroomVehicle(car(app.id), NOW);
    const drive = await store.createShowroomTestDrive(
      { appId: app.id, vehicleId: vehicle.id, userId: null, status: "requested", startsAt: new Date("2026-10-13T10:00:00Z"), minutes: 30, contact: { name: "Layla", phone: "+201000000000", email: null }, note: null, vehicle: { make: "Toyota", model: "Land Cruiser", year: 2022, photo: null }, reply: null, lang: null, createdAt: NOW, updatedAt: NOW },
      () => null,
    );
    const driveId = drive.ok ? drive.testDrive.id : 0;
    await showroomTestDriveAction(form({ id: String(driveId), op: "confirm", reply: "See you at 10." }));
    expect(await store.getShowroomTestDrive(app.id, driveId)).toMatchObject({ status: "confirmed", reply: "See you at 10." });
    // Completing a request not confirmed is no step.
    await showroomTestDriveAction(form({ id: String(driveId), op: "confirm" }));
    expect((await store.getShowroomTestDrive(app.id, driveId))!.status).toBe("confirmed");

    const sell = await store.createShowroomSellRequest({ appId: app.id, userId: null, status: "new", make: "Honda", model: "Civic", year: 2019, trim: null, mileageKm: 88_000, fuel: null, transmission: null, colour: null, askingCents: null, notes: null, currency: "USD", photos: [], contact: { name: "Omar", phone: "+201000000001", email: null }, offerCents: null, reply: null, lang: null, createdAt: NOW, updatedAt: NOW });
    expect(await showroomSellAction({}, form({ id: String(sell.id), status: "offer_made" }))).toMatchObject({ errors: { offer: expect.any(String) } });
    expect(await showroomSellAction({}, form({ id: String(sell.id), status: "contacted", offer: "8500" }))).toMatchObject({ ok: true });
    expect(await store.getShowroomSellRequest(app.id, sell.id)).toMatchObject({ status: "offer_made", offerCents: 8500_00 });

    const inquiry = await store.createShowroomInquiry({ appId: app.id, vehicleId: vehicle.id, userId: null, kind: "question", status: "new", message: "Is it still available?", contact: { name: "Layla", phone: "+201000000000", email: null }, vehicle: { make: "Toyota", model: "Land Cruiser", year: 2022, photo: null }, reply: null, repliedAt: null, lang: null, createdAt: NOW, updatedAt: NOW });
    expect(await showroomInquiryAction({}, form({ id: String(inquiry.id), reply: "" }))).toMatchObject({ errors: { reply: expect.any(String) } });
    expect(await showroomInquiryAction({}, form({ id: String(inquiry.id), reply: "Yes, come and see it." }))).toMatchObject({ ok: true });
    expect(await store.getShowroomInquiry(app.id, inquiry.id)).toMatchObject({ status: "answered", reply: "Yes, come and see it." });
    await showroomInquiryAction({}, form({ id: String(inquiry.id), op: "close" }));
    expect((await store.getShowroomInquiry(app.id, inquiry.id))!.status).toBe("closed");
  });
});
