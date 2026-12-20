import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { APP_TABLES } from "@/lib/apps/app-tables";
import { copyApp } from "@/lib/apps/copy";
import { couponDiscount, normalizeCouponCode } from "@/lib/catalog/coupons";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { encrypt } from "@/lib/crypto/encryption";
import {
  defaultWheel,
  newWheelCode,
  parseWheelForm,
  pickSlice,
  prizeCoupon,
  sliceChances,
  spinAllowed,
  spinWheel,
  wheelClosed,
  wheelCodeEnds,
  wheelFormValues,
  wheelPlayable,
  WHEEL_SPIN_LIMIT,
  withStoreWheel,
  type RandomInt,
} from "@/lib/catalog/wheel";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type StoreWheel, type StoreWheelSlice } from "@/lib/data/types";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { connectorFor } from "@/lib/hosted/connectors";
import { LogSender } from "@/lib/hosted/otp-sender";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { SERVER_MESSAGES_AR } from "@/lib/i18n/builtin/ar";
import { SERVER_MESSAGES_TR } from "@/lib/i18n/builtin/tr";
import { expectContract } from "./contract";
import { NOW, setupClient } from "./helpers";
import { NOW as SUITE_NOW, storeWheelStoreSuite, wheelApp, wheelCustomer, wheelOf } from "./store-wheel-store-suite";

const KEY = Buffer.alloc(32, 7);
const DEVICE = { id: "install-28915", platform: "android", name: "Pixel 8", app_version: "1.0.0" };
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const slice = (weight: number, kind: StoreWheelSlice["kind"] = "percent", value = 10): StoreWheelSlice => ({ label: `${weight}`, kind, value, minOrderCents: null, weight });
/** Always the same number (tests pick the slice they want). */
const fixed = (n: number): RandomInt => (max) => {
  if (n >= max) throw new Error(`${n} is out of 0..${max - 1}`);
  return n;
};

describe("289.15 the weighted pick", () => {
  const slices = [slice(30), slice(40, "none", 0), slice(25), slice(5)];

  it("stops at each slice as often as its weight, by the injected random number", () => {
    const counts = [0, 0, 0, 0];
    for (let n = 0; n < 100; n++) counts[pickSlice(slices, fixed(n))]! += 1;
    expect(counts).toEqual([30, 40, 25, 5]);
    // The edges of each slice's share.
    expect([0, 29, 30, 69, 70, 94, 95, 99].map((n) => pickSlice(slices, fixed(n)))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it("asks the random source for a number below the total weight, and refuses one outside it", () => {
    const asked: number[] = [];
    pickSlice(slices, (max) => (asked.push(max), 0));
    expect(asked).toEqual([100]);
    expect(() => pickSlice(slices, () => 100)).toThrow();
    expect(() => pickSlice(slices, () => -1)).toThrow();
    expect(() => pickSlice(slices, () => 1.5)).toThrow();
    expect(() => pickSlice([slice(0), slice(0)], fixed(0))).toThrow();
    // A slice without a whole, positive weight is never picked.
    expect(pickSlice([slice(0), slice(-3), slice(1)], fixed(0))).toBe(2);
  });

  it("uses crypto randomness by default, every slice in reach", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) seen.add(pickSlice([slice(1), slice(1), slice(1), slice(1)]));
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
  });

  it("shows the owner each slice's chance", () => {
    expect(sliceChances(slices)).toEqual([30, 40, 25, 5]);
    expect(sliceChances([slice(1), slice(2)])).toEqual([33.3, 66.7]);
  });
});

describe("289.15 how often a customer may spin", () => {
  it("lets a customer who never spun spin", () => {
    for (const f of ["once", "day", "week"] as const) expect(spinAllowed(f, null, NOW)).toEqual({ allowed: true, nextAt: null });
  });

  it("once: never again", () => {
    expect(spinAllowed("once", new Date(NOW.getTime() - 365 * DAY), NOW)).toEqual({ allowed: false, nextAt: null });
  });

  it("once a day and once a week: 24 hours and 7 days after the last spin", () => {
    const last = new Date(NOW.getTime() - 23 * HOUR);
    expect(spinAllowed("day", last, NOW)).toEqual({ allowed: false, nextAt: new Date(last.getTime() + DAY) });
    expect(spinAllowed("day", new Date(NOW.getTime() - DAY), NOW)).toEqual({ allowed: true, nextAt: null });
    expect(spinAllowed("week", new Date(NOW.getTime() - 6 * DAY), NOW)).toEqual({ allowed: false, nextAt: new Date(NOW.getTime() + DAY) });
    expect(spinAllowed("week", new Date(NOW.getTime() - 7 * DAY), NOW)).toEqual({ allowed: true, nextAt: null });
  });
});

describe("289.15 a prize is one of the shop's coupons", () => {
  it("makes a share or an amount off, with its minimum order, one use, until the end date", () => {
    expect(prizeCoupon("app", { kind: "percent", value: 15, minOrderCents: null }, "WIN-ABC", NOW, 7)).toEqual({
      appId: "app",
      code: "WIN-ABC",
      kind: "percent",
      value: 15,
      minOrderCents: null,
      endsAt: new Date(NOW.getTime() + 7 * DAY),
      maxUses: 1,
      active: true,
      createdAt: NOW,
      startsAt: null,
      public: false,
    });
    expect(prizeCoupon("app", { kind: "amount", value: 5000, minOrderCents: 30000 }, "WIN-ABC", NOW, 90)).toMatchObject({ kind: "amount", value: 5000, minOrderCents: 30000, endsAt: new Date(NOW.getTime() + 90 * DAY) });
    expect(wheelCodeEnds(NOW, 1)).toEqual(new Date(NOW.getTime() + DAY));
  });

  it("makes nothing for no prize", () => {
    expect(prizeCoupon("app", { kind: "none", value: 0, minOrderCents: null }, "WIN-ABC", NOW, 7)).toBeNull();
  });

  it("gives codes a coupon takes: WIN- and ten letters and digits that don't read alike", () => {
    const code = newWheelCode();
    expect(code).toMatch(/^WIN-[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{10}$/);
    expect(normalizeCouponCode(code)).toBe(code);
    expect(newWheelCode(fixed(0))).toBe("WIN-AAAAAAAAAA");
    expect(new Set(Array.from({ length: 200 }, () => newWheelCode())).size).toBe(200);
  });
});

describe("289.15 an open, disabled or expired wheel", () => {
  const wheel = (patch: Partial<StoreWheel> = {}) => wheelOf("app", { startsOn: null, endsOn: null, ...patch });

  it("is open when on, with its slices, within its days", () => {
    expect(wheelClosed(wheel(), NOW)).toBeNull();
    expect(wheelClosed(wheel({ startsOn: "2026-10-12", endsOn: "2026-10-12" }), NOW)).toBeNull();
  });

  it("is off when there is none, it's turned off, or its slices aren't a wheel", () => {
    expect(wheelClosed(null, NOW)).toBe("off");
    expect(wheelClosed(wheel({ enabled: false }), NOW)).toBe("off");
    expect(wheelClosed(wheel({ slices: wheel().slices.slice(0, 3) }), NOW)).toBe("off");
    expect(wheelClosed(wheel({ slices: [...wheel().slices, ...wheel().slices, slice(1)] }), NOW)).toBe("off");
    expect(wheelClosed(wheel({ slices: wheel().slices.map((s) => ({ ...s, kind: "none" as const })) }), NOW)).toBe("off");
    expect(wheelPlayable(defaultWheel("app", NOW).slices)).toBe(true);
    // The wheel a shop starts from is off.
    expect(wheelClosed(defaultWheel("app", NOW), NOW)).toBe("off");
  });

  it("is closed before its first day and after its last (UTC days, as a coupon's)", () => {
    expect(wheelClosed(wheel({ startsOn: "2026-10-13" }), NOW)).toBe("not_started");
    expect(wheelClosed(wheel({ endsOn: "2026-10-11" }), NOW)).toBe("ended");
    expect(wheelClosed(wheel({ endsOn: "2026-10-12" }), new Date("2026-10-12T23:59:59.999Z"))).toBeNull();
    expect(wheelClosed(wheel({ endsOn: "2026-10-12" }), new Date("2026-10-13T00:00:00.000Z"))).toBe("ended");
  });
});

describe("289.15 the owner's form", () => {
  const values = (patch: Record<string, string> = {}) => ({ ...wheelFormValues(wheelOf("app", { startsOn: null, endsOn: null }), "TRY"), ...patch });

  it("reads back what it shows", () => {
    const parsed = parseWheelForm(values(), NOW, "TRY");
    const wheel = wheelOf("app", { startsOn: null, endsOn: null });
    expect(parsed).toEqual({
      ok: true,
      value: { enabled: wheel.enabled, slices: wheel.slices, frequency: wheel.frequency, codeDays: wheel.codeDays, startsOn: null, endsOn: null },
    });
    expect(values()).toMatchObject({ enabled: "on", sliceCount: "4", slice2Kind: "amount", slice2Value: "50.00", slice2MinOrder: "300.00", slice1Value: "", slice1Weight: "40" });
  });

  it("says what is wrong with each field", () => {
    const parsed = parseWheelForm(
      values({ frequency: "hour", codeDays: "91", slice0Label: "", slice1Label: "A label much longer than this", slice0Value: "101", slice2Value: "0", slice2MinOrder: "x", slice3Weight: "0", startsOn: "2026-02-30", endsOn: "2026-10-01" }),
      NOW,
      "TRY",
    );
    expect(parsed).toEqual({
      ok: false,
      errors: {
        frequency: "Choose how often a customer may spin.",
        codeDays: "Enter a number of days from 1 to 90.",
        slice0Label: "Write what the slice shows.",
        slice1Label: "Use up to 24 characters.",
        slice0Value: "Enter a percentage from 1 to 100.",
        slice2Value: "Enter an amount, like 50.",
        slice2MinOrder: "Enter an amount, like 300, or leave it empty.",
        slice3Weight: "Enter a whole number from 1 to 1000.",
        startsOn: "Choose a day, or leave it empty.",
        endsOn: "Choose a last day from today on, or leave it empty.",
      },
    });
    expect(parseWheelForm(values({ sliceCount: "3" }), NOW, "TRY")).toEqual({ ok: false, errors: { slices: "The wheel has 4 to 8 slices." } });
    expect(parseWheelForm(values({ sliceCount: "9" }), NOW, "TRY")).toEqual({ ok: false, errors: { slices: "The wheel has 4 to 8 slices." } });
    const nothing = Object.fromEntries([0, 1, 2, 3].map((n) => [`slice${n}Kind`, "none"]));
    expect(parseWheelForm(values(nothing), NOW, "TRY")).toEqual({ ok: false, errors: { slices: "Give at least one slice a prize." } });
    expect(parseWheelForm(values({ startsOn: "2026-10-20", endsOn: "2026-10-19" }), NOW, "TRY")).toMatchObject({ ok: false, errors: { endsOn: "The last day can't be before the first." } });
    // Turned off, a past last day is kept as it is.
    expect(parseWheelForm(values({ enabled: "", endsOn: "2026-10-01" }), NOW, "TRY")).toMatchObject({ ok: true, value: { enabled: false, endsOn: "2026-10-01" } });
  });

  it("has every form message in Arabic and Turkish (the dashboard's words)", async () => {
    const { en, ar, tr } = await import("@/i18n/dashboard/wheel");
    for (const key of Object.keys(en.known) as (keyof typeof en.known)[]) {
      expect(ar.known[key]).toBeTruthy();
      expect(tr.known[key]).toBeTruthy();
    }
    const errors = parseWheelForm(values({ frequency: "", codeDays: "0", slice0Label: "", slice1Label: "x".repeat(25), slice0Value: "0", slice2Value: "x", slice2MinOrder: "x", slice3Weight: "x", startsOn: "x", endsOn: "2026-01-01" }), NOW, "TRY");
    const known = new Set(Object.values(en.known) as string[]);
    for (const message of Object.values(errors.ok ? {} : errors.errors)) expect(known.has(message)).toBe(true);
    for (const message of ["The wheel has 4 to 8 slices.", "Give at least one slice a prize.", "The last day can't be before the first."]) expect(known.has(message)).toBe(true);
  });
});

describe("289.15 a spin", () => {
  storeWheelStoreSuite(() => new MemoryStore());

  let store: MemoryStore;
  let app: App;
  let codes: number;
  const code = () => `WIN-TEST${String(++codes).padStart(6, "0")}`;
  beforeEach(async () => {
    store = new MemoryStore();
    app = await wheelApp(store);
    codes = 0;
    await store.saveStoreWheel(wheelOf(app.id));
  });

  it("makes the won slice's coupon: one use, until the end date, applying in the cart", async () => {
    const sara = await wheelCustomer(store, app.id, 1);
    const outcome = await spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara);
    expect(outcome).toMatchObject({ ok: true, nextAt: new Date(SUITE_NOW.getTime() + DAY) });
    if (!outcome.ok) throw new Error("no spin");
    expect(outcome.spin).toMatchObject({ sliceIndex: 0, turn: 1, code: "WIN-TEST000001", expiresAt: new Date(SUITE_NOW.getTime() + 7 * DAY), prize: { label: "10% off", kind: "percent", value: 10, minOrderCents: null } });
    const coupon = (await store.getCatalogCouponByCode(app.id, "WIN-TEST000001"))!;
    expect(coupon).toMatchObject({ id: outcome.spin.couponId, kind: "percent", value: 10, maxUses: 1, usedCount: 0, active: true, public: false, endsAt: outcome.spin.expiresAt });
    expect(couponDiscount(coupon, 50000, "TRY", SUITE_NOW)).toEqual({ ok: true, discountCents: 5000 });
    expect(couponDiscount(coupon, 50000, "TRY", new Date(SUITE_NOW.getTime() + 8 * DAY))).toMatchObject({ ok: false });
  });

  it("an amount with a minimum order", async () => {
    const sara = await wheelCustomer(store, app.id, 2);
    const outcome = await spinWheel({ store, app, now: SUITE_NOW, random: fixed(70), code }, sara);
    expect(outcome).toMatchObject({ ok: true, spin: { sliceIndex: 2, prize: { kind: "amount", value: 5000, minOrderCents: 30000 } } });
    const coupon = (await store.getCatalogCouponByCode(app.id, "WIN-TEST000001"))!;
    expect(couponDiscount(coupon, 20000, "TRY", SUITE_NOW)).toMatchObject({ ok: false });
    expect(couponDiscount(coupon, 30000, "TRY", SUITE_NOW)).toEqual({ ok: true, discountCents: 5000 });
  });

  it("no prize: the spin is recorded, without a coupon", async () => {
    const sara = await wheelCustomer(store, app.id, 3);
    const outcome = await spinWheel({ store, app, now: SUITE_NOW, random: fixed(30), code }, sara);
    expect(outcome).toMatchObject({ ok: true, spin: { sliceIndex: 1, couponId: null, code: null, expiresAt: null, prize: { kind: "none" } } });
    expect(await store.listCatalogCoupons(app.id)).toEqual([]);
    expect(await store.countStoreWheelSpins(app.id)).toEqual({ spins: 1, wins: 0 });
  });

  it("keeps to how often a customer may spin, each customer on their own", async () => {
    const sara = await wheelCustomer(store, app.id, 4);
    const omar = await wheelCustomer(store, app.id, 5);
    const at = (ms: number) => ({ store, app, now: new Date(SUITE_NOW.getTime() + ms), random: fixed(30), code });
    expect((await spinWheel(at(0), sara)).ok).toBe(true);
    expect(await spinWheel(at(HOUR), sara)).toEqual({ ok: false, reason: "spun", nextAt: new Date(SUITE_NOW.getTime() + DAY) });
    expect((await spinWheel(at(HOUR), omar)).ok).toBe(true);
    expect(await spinWheel(at(DAY), sara)).toMatchObject({ ok: true, spin: { turn: 2 } });
    await store.saveStoreWheel(wheelOf(app.id, { frequency: "once" }));
    expect(await spinWheel(at(3 * DAY), sara)).toEqual({ ok: false, reason: "spun", nextAt: null });
    await store.saveStoreWheel(wheelOf(app.id, { frequency: "week" }));
    expect(await spinWheel(at(3 * DAY), sara)).toEqual({ ok: false, reason: "spun", nextAt: new Date(SUITE_NOW.getTime() + 8 * DAY) });
  });

  it("doesn't spin a wheel that's off or outside its days", async () => {
    const sara = await wheelCustomer(store, app.id, 6);
    await store.saveStoreWheel(wheelOf(app.id, { enabled: false }));
    expect(await spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara)).toEqual({ ok: false, reason: "closed" });
    await store.saveStoreWheel(wheelOf(app.id, { endsOn: "2026-12-13" }));
    expect(await spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara)).toEqual({ ok: false, reason: "closed" });
    expect(await store.listCatalogCoupons(app.id)).toEqual([]);
  });

  it("two spins at the same moment: one counts, and only its coupon is kept", async () => {
    const sara = await wheelCustomer(store, app.id, 7);
    const outcomes = await Promise.all([spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara), spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara)]);
    expect(outcomes.filter((o) => o.ok)).toHaveLength(1);
    expect(outcomes.filter((o) => !o.ok)).toEqual([{ ok: false, reason: "spun", nextAt: new Date(SUITE_NOW.getTime() + DAY) }]);
    const won = outcomes.find((o) => o.ok);
    expect((await store.listCatalogCoupons(app.id)).map((c) => c.code)).toEqual([won?.ok ? won.spin.code : null]);
  });

  it("takes another code when the shop already has the one drawn", async () => {
    const sara = await wheelCustomer(store, app.id, 8);
    await store.createCatalogCoupon({ appId: app.id, code: "WIN-TEST000001", kind: "percent", value: 50, minOrderCents: null, endsAt: null, maxUses: null, active: true, createdAt: NOW });
    expect(await spinWheel({ store, app, now: SUITE_NOW, random: fixed(0), code }, sara)).toMatchObject({ ok: true, spin: { code: "WIN-TEST000002" } });
  });
});

describe("289.15 the wheel on the hosted API", () => {
  let store: MemoryStore;
  let app: App;
  let sender: LogSender;
  let now: Date;
  let draws: number[];

  beforeEach(async () => {
    ({ store } = await setupClient());
    const client = (await store.listClients({ filter: "all", now: NOW }))[0]!.client;
    const base = newApp(client.id, null, NOW, "store");
    app = {
      ...base,
      backend: "hosted",
      appName: "Maarad",
      websiteDoneAt: NOW,
      connector: { kind: "catalog" },
      catalogSettings: { ...DEFAULT_CATALOG_SETTINGS, shippingCents: 0, payment: encryptPaymentKeys(base.id, "sandbox-api", "sandbox-secret", true, KEY) },
    };
    await store.createApp(app);
    sender = new LogSender();
    now = NOW;
    // The slice each spin stops at: the first ten-percent one, unless a test says.
    draws = [];
    await store.saveStoreWheel(wheelOf(app.id, { startsOn: null, endsOn: null }));
  });

  const random: RandomInt = (max) => (max === 100 ? (draws.shift() ?? 0) : 0);
  let n = 0;
  const code = () => `WIN-API${String(++n).padStart(7, "0")}`;

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now,
    ip: "203.0.113.215",
    secret: "test-hosted-secret",
    sender,
    push: false,
    assetUrl: (id) => `https://yallapp.test/api/v1/assets/${id}`,
    platformUrl: "https://yallapp.test",
    connector: withStoreWheel(new CatalogConnector({ store, app, assetUrl: (id) => id, platformUrl: "https://yallapp.test" }), { store, app, random, code }),
  });

  async function call(method: string, route: string, options: { body?: unknown; token?: string | null; query?: Record<string, string>; lang?: string } = {}): Promise<HostedResult> {
    const result = await handleHosted(context(), {
      method,
      path: route.split("/").filter(Boolean),
      query: new URLSearchParams(options.query ?? {}),
      body: options.body,
      token: options.token ?? null,
      headers: options.lang ? new Headers({ "accept-language": options.lang }) : undefined,
    });
    expectContract(method, route, result);
    return result;
  }

  async function signUp(phone = "5321234289") {
    now = new Date(now.getTime() + 61_000);
    const requested = await call("POST", "/auth/otp/request", { body: { country_code: "+90", phone } });
    const requestId = (requested.body as { request_id: string }).request_id;
    const verified = await call("POST", "/auth/otp/verify", { body: { request_id: requestId, code: sender.sent.get(`+90${phone}`)!, device: DEVICE } });
    const signupToken = (verified.body as { signup_token: string }).signup_token;
    const registered = await call("POST", "/auth/register", { body: { signup_token: signupToken, name: "Leyla Demir", device: DEVICE } });
    return registered.body as { access_token: string; refresh_token: string; user: { id: number } };
  }

  /** A new access token after the clock moved on (they last 15 minutes). */
  async function renew(session: { refresh_token: string }) {
    const renewed = await call("POST", "/auth/refresh", { body: { refresh_token: session.refresh_token } });
    expect(renewed.status).toBe(200);
    return renewed.body as { access_token: string; refresh_token: string };
  }

  it("shows the wheel without its chances, and a guest can't spin", async () => {
    const wheel = (await call("GET", "/store/wheel")).body as Record<string, unknown> & { slices: Record<string, unknown>[] };
    expect(wheel).toMatchObject({ open: true, frequency: "day", code_days: 7, starts_at: null, ends_at: null, signed_in: false, can_spin: false, next_spin_at: null, last_spin: null });
    expect(wheel.slices).toHaveLength(4);
    expect(wheel.slices[0]).toEqual({ label: "10% off", prize: { kind: "percent", currency: "TRY", percent_off: 10, amount_off: null, amount_off_formatted: null, min_order: null, min_order_formatted: null } });
    expect(wheel.slices[1]!.prize).toMatchObject({ kind: "none", percent_off: null, amount_off: null });
    expect(wheel.slices[2]!.prize).toMatchObject({ kind: "amount", amount_off: "50.00", amount_off_formatted: "₺50", min_order: "300.00", min_order_formatted: "₺300" });
    expect(JSON.stringify(wheel)).not.toMatch(/weight|chance/);
    const guest = await call("POST", "/me/wheel/spin", { body: {} });
    expect(guest.status).toBe(401);
  });

  it("spins for a signed-in customer: the slice, the prize and a code the cart takes", async () => {
    const { access_token: token } = await signUp();
    expect((await call("GET", "/store/wheel", { token })).body).toMatchObject({ signed_in: true, can_spin: true, next_spin_at: null, last_spin: null });
    const spun = await call("POST", "/me/wheel/spin", { token, body: {} });
    expect(spun.status).toBe(200);
    const body = spun.body as { slice_index: number; won: boolean; code: string; expires_at: string; next_spin_at: string; prize: { kind: string; percent_off: number } };
    expect(body).toMatchObject({ slice_index: 0, label: "10% off", won: true, code: "WIN-API0000001", prize: { kind: "percent", percent_off: 10 } });
    expect(body.expires_at).toBe(new Date(now.getTime() + 7 * DAY).toISOString());
    expect(body.next_spin_at).toBe(new Date(now.getTime() + DAY).toISOString());
    // The wheel says so, and the cart takes the code as any coupon.
    expect((await call("GET", "/store/wheel", { token })).body).toMatchObject({ can_spin: false, next_spin_at: body.next_spin_at, last_spin: { slice_index: 0, code: body.code, won: true } });
    const product = await store.createCatalogProduct(
      { appId: app.id, name: "Silk Scarf", description: "", priceCents: 40000, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active: true, sku: null },
      NOW,
    );
    const cart = await call("POST", "/store/cart", { token, query: { platform: "android" }, body: { lines: [{ product_id: product.id, quantity: 1 }], coupon: body.code.toLowerCase() } });
    expect(cart.body).toMatchObject({ coupon: { code: body.code, status: "applied" }, discount: "₺40" });
  });

  it("refuses a spin before the customer's turn, in their language, and spins again when it comes", async () => {
    let session: { access_token: string; refresh_token: string } = await signUp("5321234290");
    expect((await call("POST", "/me/wheel/spin", { token: session.access_token, body: {} })).status).toBe(200);
    const again = await call("POST", "/me/wheel/spin", { token: session.access_token, body: {} });
    expect(again.status).toBe(409);
    expect(again.body).toEqual({ code: "already_spun", message: "You've already spun the wheel. You can spin again later.", details: { next_spin_at: new Date(now.getTime() + DAY).toISOString() } });
    expect(((await call("POST", "/me/wheel/spin", { token: session.access_token, body: {}, lang: "ar" })).body as { message: string }).message).toBe(SERVER_MESSAGES_AR["You've already spun the wheel. You can spin again later."]);
    now = new Date(now.getTime() + DAY);
    session = await renew(session);
    draws = [30];
    expect((await call("POST", "/me/wheel/spin", { token: session.access_token, body: {} })).body).toMatchObject({ slice_index: 1, label: "No prize", won: false, code: null, expires_at: null, prize: { kind: "none" } });
    // Once ever: never again.
    await store.saveStoreWheel(wheelOf(app.id, { frequency: "once", startsOn: null, endsOn: null }));
    now = new Date(now.getTime() + 20 * DAY);
    session = await renew(session);
    const never = await call("POST", "/me/wheel/spin", { token: session.access_token, body: {}, lang: "tr" });
    expect(never.body).toEqual({ code: "already_spun", message: SERVER_MESSAGES_TR["You've already had your spin."], details: { next_spin_at: null } });
    expect((await call("GET", "/store/wheel", { token: session.access_token })).body).toMatchObject({ can_spin: false, next_spin_at: null, last_spin: { won: false } });
  });

  it("is closed while off or outside its days", async () => {
    const { access_token: token } = await signUp("5321234291");
    await store.saveStoreWheel(wheelOf(app.id, { enabled: false }));
    expect((await call("GET", "/store/wheel", { token })).body).toMatchObject({ open: false, slices: [], frequency: null, code_days: null, can_spin: false });
    const closed = await call("POST", "/me/wheel/spin", { token, body: {} });
    expect(closed.status).toBe(409);
    expect(closed.body).toMatchObject({ code: "wheel_closed", message: "The wheel isn't open right now." });
    await store.saveStoreWheel(wheelOf(app.id, { startsOn: "2026-10-01", endsOn: "2026-10-11" }));
    expect(((await call("POST", "/me/wheel/spin", { token, body: {} })).body as { code: string }).code).toBe("wheel_closed");
    await store.saveStoreWheel(wheelOf(app.id, { startsOn: "2026-10-12", endsOn: "2026-10-31" }));
    expect((await call("GET", "/store/wheel")).body).toMatchObject({ open: true, starts_at: "2026-10-12T00:00:00.000Z", ends_at: "2026-10-31T23:59:59.999Z" });
  });

  it("limits how fast a customer can try", async () => {
    const { access_token: token } = await signUp("5321234292");
    const statuses: number[] = [];
    for (let i = 0; i < WHEEL_SPIN_LIMIT.limit + 1; i++) statuses.push((await call("POST", "/me/wheel/spin", { token, body: {} })).status);
    expect(statuses).toEqual([200, ...Array(WHEEL_SPIN_LIMIT.limit - 1).fill(409), 429]);
    expect((await call("POST", "/me/wheel/spin", { token, body: {} })).body).toMatchObject({ code: "rate_limited", retry_after_seconds: expect.any(Number) });
  });

  it("comes with Yallapp's own shop only", async () => {
    const request = { method: "GET", path: ["store", "wheel"], query: new URLSearchParams(), body: null, user: null, now };
    const deps = { store, assetUrl: (id: string) => id, platformUrl: "https://yallapp.test" };
    expect((await connectorFor(app, KEY, deps)!.handle(request))?.body).toMatchObject({ open: true });
    // A Shopify shop's coupons are Shopify's: no wheel.
    const shopify: App = { ...app, connector: { kind: "shopify", shopDomain: "x.myshopify.com", storefrontTokenEncrypted: encrypt("token", KEY, `app:connector:${app.id}`), adminTokenEncrypted: null } };
    const offline = (async () => new Response("{}", { status: 500 })) as typeof fetch;
    const answer = await connectorFor(shopify, KEY, deps, offline)!.handle(request).catch(() => null);
    expect(answer?.body ?? null).not.toMatchObject({ open: true });
  });
});

describe("289.15 copying an app", () => {
  it("copies the wheel's setup with the shop and leaves its customers' spins and won codes", async () => {
    const store = new MemoryStore();
    const app = await wheelApp(store);
    await store.saveStoreWheel(wheelOf(app.id));
    await store.createCatalogCoupon({ appId: app.id, code: "SPRING10", kind: "percent", value: 10, minOrderCents: null, endsAt: null, maxUses: null, active: true, createdAt: SUITE_NOW });
    const sara = await wheelCustomer(store, app.id, 9);
    await spinWheel({ store, app, now: SUITE_NOW, random: fixed(0) }, sara);
    expect(await store.listCatalogCoupons(app.id)).toHaveLength(2);
    const { app: copy, copied } = await copyApp({ store, now: SUITE_NOW, copyBlob: null, media: null }, app, { clientId: app.clientId, name: "Maarad 2" });
    expect(copied.store_wheels).toBe(1);
    expect(await store.getStoreWheel(copy.id)).toEqual(wheelOf(copy.id));
    expect((await store.listCatalogCoupons(copy.id)).map((c) => c.code)).toEqual(["SPRING10"]);
    expect(await store.listStoreWheelSpins(copy.id, { limit: 10 })).toEqual([]);
    expect(APP_TABLES.store_wheels).toBe("content");
    expect(APP_TABLES.store_wheel_spins).toBe("customers");
  });
});
