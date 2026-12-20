import { beforeEach, describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { APP_TABLES } from "@/lib/apps/app-tables";
import { copyApp } from "@/lib/apps/copy";
import { encryptPaymentKeys } from "@/lib/catalog/settings";
import { encrypt } from "@/lib/crypto/encryption";
import {
  cancelLive,
  endLive,
  goLive,
  LIVE_LIMITS,
  LIVE_TEXTS,
  liveEmbedUrl,
  liveEndsAt,
  liveFormValues,
  liveNotStarted,
  liveOpensAt,
  livesInOrder,
  liveStatus,
  mayGoLive,
  ownLiveProducts,
  parseLiveForm,
  parseLiveLink,
  pinLiveProduct,
  withStoreLives,
} from "@/lib/catalog/lives";
import { LIVE_CANCELLED_TEXT, LIVE_REMINDER_TEXT, runLiveReminders, runLiveRemindersOf } from "@/lib/catalog/live-reminders";
import { MemoryStore } from "@/lib/data/memory";
import { DEFAULT_CATALOG_SETTINGS, type App, type StoreLive } from "@/lib/data/types";
import { CatalogConnector } from "@/lib/hosted/connectors/catalog";
import { connectorFor } from "@/lib/hosted/connectors";
import { SERVICE_ACCOUNT_CONTEXT } from "@/lib/hosted/notify";
import { LogSender } from "@/lib/hosted/otp-sender";
import type { sendPush } from "@/lib/hosted/push";
import { handleHosted, type HostedContext, type HostedResult } from "@/lib/hosted/service";
import { SERVER_MESSAGES_AR } from "@/lib/i18n/builtin/ar";
import { SERVER_MESSAGES_TR } from "@/lib/i18n/builtin/tr";
import { expectContract } from "./contract";
import { NOW, setupClient } from "./helpers";
import { NOW as SUITE_NOW, liveOf, livesApp, livesCustomer, storeLivesStoreSuite } from "./store-lives-store-suite";

const KEY = Buffer.alloc(32, 7);
const DEVICE = { id: "install-28917", platform: "android", name: "Pixel 8", app_version: "1.0.0" };
const HOUR = 3_600_000;
const BASE = "https://yallapp.test";

/** A live, by default on now (the owner went live at its start). */
const live = (patch: Partial<StoreLive> = {}): StoreLive => ({ ...liveOf("app"), id: 7, startsAt: NOW, startedAt: NOW, ...patch });
const hours = (n: number) => new Date(NOW.getTime() + n * HOUR);

describe("289.17 a live's link", () => {
  it("takes YouTube's links and keeps the video's id", () => {
    const youtube = { platform: "youtube", videoId: "dQw4w9WgXcQ", videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" };
    for (const link of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
      "https://m.youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
      "https://www.youtube.com/live/dQw4w9WgXcQ?si=abc",
      "https://youtu.be/dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?t=10",
      "  https://WWW.YouTube.com/watch?v=dQw4w9WgXcQ  ",
    ]) {
      expect(parseLiveLink(link), link).toEqual(youtube);
    }
  });

  it("takes Facebook's video and live links", () => {
    expect(parseLiveLink("https://www.facebook.com/maarad.boutique/videos/1234567890123/")).toEqual({ platform: "facebook", videoId: "1234567890123", videoUrl: "https://www.facebook.com/maarad.boutique/videos/1234567890123/" });
    expect(parseLiveLink("https://facebook.com/maarad.boutique/videos/winter-abayas/1234567890123?ref=share")).toEqual({ platform: "facebook", videoId: "1234567890123", videoUrl: "https://www.facebook.com/maarad.boutique/videos/1234567890123/" });
    expect(parseLiveLink("https://m.facebook.com/watch/?v=1234567890123")).toEqual({ platform: "facebook", videoId: "1234567890123", videoUrl: "https://www.facebook.com/watch/?v=1234567890123" });
    expect(parseLiveLink("https://www.facebook.com/watch/live/?v=1234567890123")).toMatchObject({ platform: "facebook", videoId: "1234567890123" });
    expect(parseLiveLink("https://fb.watch/aBc_12-xY/")).toEqual({ platform: "facebook", videoId: "aBc_12-xY", videoUrl: "https://fb.watch/aBc_12-xY/" });
  });

  it("refuses any other host, http, a login or port in the link, and a missing or odd id", () => {
    for (const link of [
      "",
      "dQw4w9WgXcQ",
      "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "javascript:alert(1)",
      "https://www.youtube.com.evil.test/watch?v=dQw4w9WgXcQ",
      "https://evil.test/youtube.com/watch?v=dQw4w9WgXcQ",
      "https://notyoutube.com/watch?v=dQw4w9WgXcQ",
      "https://user:pass@www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com:8443/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/watch?v=short",
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ%22",
      "https://www.youtube.com/watch",
      "https://www.youtube.com/channel/UC123",
      "https://youtu.be/",
      "https://vimeo.com/123456789",
      "https://www.facebook.com/maarad.boutique",
      "https://www.facebook.com/maarad.boutique/videos/abc/",
      "https://www.facebook.com/watch/?v=12ab",
      "https://www.facebook.com.evil.test/maarad/videos/1234567890123/",
      "https://fb.watch/",
      "https://fb.watch/a/",
      `https://www.youtube.com/watch?v=dQw4w9WgXcQ&x=${"a".repeat(LIVE_LIMITS.linkChars)}`,
    ]) {
      expect(parseLiveLink(link), link).toBeNull();
    }
  });

  it("makes the player's address from the link alone", () => {
    expect(liveEmbedUrl(parseLiveLink("https://youtu.be/dQw4w9WgXcQ")!)).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1");
    expect(liveEmbedUrl(parseLiveLink("https://www.facebook.com/maarad.boutique/videos/1234567890123/")!)).toBe(
      "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fmaarad.boutique%2Fvideos%2F1234567890123%2F",
    );
    expect(liveEmbedUrl(parseLiveLink("https://fb.watch/aBc_12-xY")!)).toBe("https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Ffb.watch%2FaBc_12-xY%2F");
  });
});

describe("289.17 a live's status", () => {
  it("is scheduled until the owner goes live, even once its start has passed; live from then; ended 12 hours after going live", () => {
    const planned = live({ startsAt: hours(1), startedAt: null });
    expect(liveStatus(planned, NOW)).toBe("scheduled");
    // Its start passed and the owner hasn't gone live: still waiting (the app says it starts soon).
    expect(liveStatus(planned, hours(1))).toBe("scheduled");
    expect(liveStatus(planned, new Date(hours(13).getTime() - 1))).toBe("scheduled");
    expect(liveNotStarted(planned, new Date(hours(13).getTime() - 1))).toBe(false);
    // Never put live: cancelled by itself 12 hours after its planned start (not started in time), for good.
    expect(liveStatus(planned, hours(13))).toBe("cancelled");
    expect(liveStatus(planned, hours(100))).toBe("cancelled");
    expect(liveNotStarted(planned, hours(13))).toBe(true);
    expect(liveEndsAt(planned)).toEqual(hours(13));
    // Gone live late, a minute before that: it is on, and ends 12 hours after going live (not cancelled).
    const late = live({ startsAt: hours(1), startedAt: new Date(hours(13).getTime() - 60_000) });
    expect(liveStatus(late, hours(13))).toBe("live");
    expect(liveStatus(late, hours(24.9))).toBe("live");
    expect(liveStatus(late, new Date(hours(25).getTime() - 60_000))).toBe("ended");
    expect(liveNotStarted(late, hours(30))).toBe(false);
    const on = live({ startsAt: hours(1), startedAt: hours(1.5) });
    expect(liveStatus(on, hours(1.5))).toBe("live");
    // 12 hours after its planned start it is still on: it ends 12 hours after going live.
    expect(liveStatus(on, hours(13))).toBe("live");
    expect(liveStatus(on, new Date(hours(13.5).getTime() - 1))).toBe("live");
    expect(liveStatus(on, hours(13.5))).toBe("ended");
    expect(liveNotStarted(on, hours(13.5))).toBe(false);
    expect(liveEndsAt(on)).toEqual(hours(13.5));
  });

  it("is ended once the owner pressed End", () => {
    const ended = live({ endedAt: hours(2) });
    expect(liveStatus(ended, hours(1))).toBe("live");
    expect(liveStatus(ended, hours(2))).toBe("ended");
    expect(liveEndsAt(ended)).toEqual(hours(2));
  });

  it("is cancelled once the owner cancelled it, for good", () => {
    const cancelled = live({ startsAt: hours(5), startedAt: null, cancelledAt: NOW });
    expect(liveStatus(cancelled, NOW)).toBe("cancelled");
    expect(liveStatus(cancelled, hours(30))).toBe("cancelled");
    expect(liveEndsAt(cancelled)).toEqual(NOW);
    // By the owner, not "not started in time".
    expect(liveNotStarted(cancelled, hours(30))).toBe(false);
  });

  it("lists live now first (the latest to go live first), then the upcoming (soonest first), then the last ended or cancelled (latest first)", () => {
    const lives = [
      live({ id: 1, startsAt: hours(-30), startedAt: hours(-30) }),
      live({ id: 2, startsAt: hours(-2), startedAt: hours(-2) }),
      live({ id: 3, startsAt: hours(5), startedAt: null }),
      live({ id: 4, startsAt: hours(1), startedAt: null }),
      live({ id: 5, startsAt: hours(-1), startedAt: hours(-1) }),
      live({ id: 6, startsAt: hours(-3), startedAt: hours(-3), endedAt: hours(-0.5) }),
      live({ id: 7, startsAt: hours(3), startedAt: null, cancelledAt: hours(-0.25) }),
      // Its start passed half an hour ago; the owner hasn't gone live yet.
      live({ id: 8, startsAt: hours(-0.5), startedAt: null }),
      // Never put live, 12 hours after its start: cancelled then.
      live({ id: 9, startsAt: hours(-12.75), startedAt: null }),
      ...Array.from({ length: 6 }, (_, i) => live({ id: 10 + i, startsAt: hours(-100 - i), startedAt: hours(-100 - i) })),
    ];
    expect(livesInOrder(lives, NOW).map((l) => l.id)).toEqual([5, 2, 8, 4, 3, 7, 6, 9, 1, 10]);
    expect(livesInOrder(lives, NOW, { upcoming: 1, ended: 1 }).map((l) => l.id)).toEqual([5, 2, 8, 7]);
  });
});

describe("289.17 going live, pinning a product, ending and cancelling", () => {
  it("goes live from 30 minutes before its start, once", () => {
    const planned = live({ startsAt: hours(1), startedAt: null });
    expect(liveOpensAt(planned)).toEqual(hours(0.5));
    const early = new Date(hours(0.5).getTime() - 1);
    expect(mayGoLive(planned, early)).toBe(false);
    expect(goLive(planned, early)).toEqual({ ok: false, reason: "too_early" });
    expect(mayGoLive(planned, hours(0.5))).toBe(true);
    expect(goLive(planned, hours(0.5))).toEqual({ ok: true, patch: { startedAt: hours(0.5), updatedAt: hours(0.5) } });
    // Late is fine, until it was cancelled for not starting in time.
    expect(goLive(planned, hours(5))).toMatchObject({ ok: true });
    expect(goLive(planned, new Date(hours(13).getTime() - 1))).toMatchObject({ ok: true });
    expect(goLive(planned, hours(13))).toEqual({ ok: false, reason: "cancelled" });
    expect(goLive(live(), NOW)).toEqual({ ok: false, reason: "started" });
    expect(mayGoLive(live(), NOW)).toBe(false);
    expect(goLive(live({ startedAt: null, cancelledAt: NOW }), NOW)).toEqual({ ok: false, reason: "cancelled" });
  });

  it("pins one of the live's products while it is live, and unpins", () => {
    const on = live({ productIds: [3, 1, 2] });
    expect(pinLiveProduct(on, 1, NOW)).toEqual({ ok: true, patch: { pinnedProductId: 1, updatedAt: NOW } });
    expect(pinLiveProduct(on, null, NOW)).toEqual({ ok: true, patch: { pinnedProductId: null, updatedAt: NOW } });
    expect(pinLiveProduct(on, 9, NOW)).toEqual({ ok: false, reason: "not_in_live" });
    // Not before going live, even once its start has passed; not after it ended.
    expect(pinLiveProduct(live({ startsAt: hours(-1), startedAt: null }), 1, NOW)).toEqual({ ok: false, reason: "not_live" });
    expect(pinLiveProduct(live({ endedAt: NOW }), 1, NOW)).toEqual({ ok: false, reason: "not_live" });
  });

  it("ends the live on now, its pin gone, once; not a planned one", () => {
    const on = live({ pinnedProductId: 2 });
    expect(endLive(on, NOW)).toEqual({ ok: true, patch: { endedAt: NOW, pinnedProductId: null, updatedAt: NOW } });
    expect(endLive(live({ startsAt: hours(1), startedAt: null }), NOW)).toEqual({ ok: false, reason: "not_live" });
    expect(endLive(live({ endedAt: NOW }), NOW)).toEqual({ ok: false, reason: "not_live" });
    expect(endLive(live({ startedAt: hours(-12) }), NOW)).toEqual({ ok: false, reason: "not_live" });
  });

  it("cancels a planned live, once; not one that went live", () => {
    const planned = live({ startsAt: hours(1), startedAt: null });
    expect(cancelLive(planned, NOW)).toEqual({ ok: true, patch: { cancelledAt: NOW, pinnedProductId: null, updatedAt: NOW } });
    // Its start passed without going live: still cancellable.
    expect(cancelLive(live({ startsAt: hours(-1), startedAt: null }), NOW)).toMatchObject({ ok: true });
    expect(cancelLive(live(), NOW)).toEqual({ ok: false, reason: "not_scheduled" });
    expect(cancelLive(live({ startedAt: null, cancelledAt: NOW }), NOW)).toEqual({ ok: false, reason: "not_scheduled" });
  });
});

describe("289.17 the owner's form", () => {
  const form = (patch: Record<string, string> = {}) => ({ title: "  Winter   abayas ", link: "https://youtu.be/dQw4w9WgXcQ", date: "2026-10-12", time: "20:30", productIds: "3, 1,1,2", cover: "", ...patch });

  it("reads the live, its start in the app's time zone", () => {
    const parsed = parseLiveForm(form(), NOW, "Europe/Istanbul", { baseUrl: BASE });
    expect(parsed).toEqual({
      ok: true,
      value: { title: "Winter abayas", platform: "youtube", videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", videoId: "dQw4w9WgXcQ", startsAt: new Date("2026-10-12T17:30:00.000Z"), productIds: [3, 1, 2], coverMediaId: null },
    });
    const cover = "0b6b1c1e-8a7f-4c4e-9d0e-2f8e6c1d3a55";
    const withCover = parseLiveForm(form({ cover: `${BASE}/m/${cover}` }), NOW, "Europe/Istanbul", { baseUrl: BASE });
    expect(withCover.ok && withCover.value.coverMediaId).toBe(cover);
    const saved: StoreLive = { ...live(), ...(withCover.ok ? withCover.value : {}), id: 3 };
    expect(liveFormValues(saved, "Europe/Istanbul", BASE)).toEqual({ title: "Winter abayas", link: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", date: "2026-10-12", time: "20:30", productIds: "3,1,2", cover: `${BASE}/m/${cover}` });
  });

  it("says what is missing or wrong", () => {
    expect(parseLiveForm({}, NOW, "UTC", { baseUrl: BASE })).toEqual({ ok: false, errors: { title: LIVE_TEXTS.title, link: LIVE_TEXTS.link, when: LIVE_TEXTS.when } });
    const bad = parseLiveForm(form({ title: "x".repeat(121), link: "https://vimeo.com/1", time: "25:00", cover: "https://elsewhere.test/m/0b6b1c1e-8a7f-4c4e-9d0e-2f8e6c1d3a55" }), NOW, "UTC", { baseUrl: BASE });
    expect(bad).toEqual({ ok: false, errors: { title: LIVE_TEXTS.titleLong, link: LIVE_TEXTS.linkBad, when: LIVE_TEXTS.when, cover: LIVE_TEXTS.cover } });
  });

  it("starts a new live from an hour ago on and within a year; an edited one keeps its start", () => {
    const past = form({ date: "2026-10-12", time: "08:30" });
    // NOW is 2026-10-12T10:00Z.
    expect(parseLiveForm(past, NOW, "UTC", { baseUrl: BASE })).toEqual({ ok: false, errors: { when: LIVE_TEXTS.past } });
    expect(parseLiveForm(form({ date: "2026-10-12", time: "09:00" }), NOW, "UTC", { baseUrl: BASE }).ok).toBe(true);
    expect(parseLiveForm(past, NOW, "UTC", { baseUrl: BASE, editing: true }).ok).toBe(true);
    expect(parseLiveForm(form({ date: "2027-12-12" }), NOW, "UTC", { baseUrl: BASE })).toEqual({ ok: false, errors: { when: LIVE_TEXTS.far } });
  });

  it("takes up to 30 products, the shop's own only, each once, never a gift add-on", () => {
    const ids = Array.from({ length: 31 }, (_, i) => i + 1);
    expect(parseLiveForm(form({ productIds: ids.join(",") }), NOW, "UTC", { baseUrl: BASE })).toEqual({ ok: false, errors: { productIds: LIVE_TEXTS.products } });
    expect(parseLiveForm(form({ productIds: ids.slice(0, 30).join(",") }), NOW, "UTC", { baseUrl: BASE }).ok).toBe(true);
    expect(parseLiveForm(form({ productIds: "" }), NOW, "UTC", { baseUrl: BASE })).toMatchObject({ ok: true, value: { productIds: [] } });
    const shop = [{ id: 1 }, { id: 2 }, { id: 3, addon: true }, { id: 4 }];
    expect(ownLiveProducts([4, 9, 1, 3, 4, 2], shop)).toEqual([4, 1, 2]);
  });
});

describe("289.17 the data stores", () => {
  storeLivesStoreSuite(() => new MemoryStore());
});

describe("289.17 lives on the hosted API", () => {
  let store: MemoryStore;
  let app: App;
  let sender: LogSender;
  let now: Date;
  let products: number[];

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
      firebaseServiceAccountEncrypted: encrypt(
        JSON.stringify({ type: "service_account", project_id: "maarad", client_email: "push@maarad.iam.gserviceaccount.test", private_key: "-----BEGIN PRIVATE KEY-----\nTEST\n-----END PRIVATE KEY-----\n" }),
        KEY,
        `${SERVICE_ACCOUNT_CONTEXT}:${base.id}`,
      ),
    };
    await store.createApp(app);
    sender = new LogSender();
    now = NOW;
    products = [];
    for (const [name, price, active] of [
      ["Silk Abaya", 120000, true],
      ["Wool Scarf", 40000, true],
      ["Old Kaftan", 90000, false],
    ] as const) {
      products.push(
        (await store.createCatalogProduct({ appId: app.id, name, description: "", priceCents: price, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active, sku: null }, NOW)).id,
      );
    }
  });

  const context = (): HostedContext => ({
    store,
    app,
    active: true,
    now,
    ip: "203.0.113.217",
    secret: "test-hosted-secret",
    sender,
    push: false,
    assetUrl: (id) => `${BASE}/api/v1/assets/${id}`,
    platformUrl: BASE,
    connector: withStoreLives(new CatalogConnector({ store, app, assetUrl: (id) => id, platformUrl: BASE }), { store, app, platformUrl: BASE }),
  });

  async function call(method: string, route: string, options: { body?: unknown; token?: string | null; params?: string[]; lang?: string } = {}): Promise<HostedResult> {
    let i = 0;
    const path = route.replace(/\{[^}]+\}/g, () => options.params![i++]!);
    const result = await handleHosted(context(), {
      method,
      path: path.split("/").filter(Boolean),
      query: new URLSearchParams(),
      body: options.body,
      token: options.token ?? null,
      headers: options.lang ? new Headers({ "accept-language": options.lang }) : undefined,
    });
    expectContract(method, route, result);
    return result;
  }

  async function signUp(phone = "5321234917") {
    now = new Date(now.getTime() + 61_000);
    const requested = await call("POST", "/auth/otp/request", { body: { country_code: "+90", phone } });
    const requestId = (requested.body as { request_id: string }).request_id;
    const verified = await call("POST", "/auth/otp/verify", { body: { request_id: requestId, code: sender.sent.get(`+90${phone}`)!, device: { ...DEVICE, id: `install-${phone}` } } });
    const signupToken = (verified.body as { signup_token: string }).signup_token;
    const registered = await call("POST", "/auth/register", { body: { signup_token: signupToken, name: "Leyla Demir", device: { ...DEVICE, id: `install-${phone}` } } });
    return registered.body as { access_token: string; refresh_token: string; user: { id: number } };
  }

  async function renew(session: { refresh_token: string }) {
    const renewed = await call("POST", "/auth/refresh", { body: { refresh_token: session.refresh_token } });
    expect(renewed.status).toBe(200);
    return renewed.body as { access_token: string; refresh_token: string };
  }

  const at = (hours: number) => new Date(NOW.getTime() + hours * HOUR);

  it("lists the shop's lives: live now, then upcoming, then the last ended or cancelled", async () => {
    expect((await call("GET", "/store/lives")).body).toEqual({ lives: [] });
    const ended = await store.createStoreLive(liveOf(app.id, { title: "Autumn", startsAt: at(-30), startedAt: at(-30), productIds: [products[0]!] }));
    const upcoming = await store.createStoreLive(liveOf(app.id, { title: "Eid gifts", startsAt: at(26), productIds: [], coverMediaId: "0b6b1c1e-8a7f-4c4e-9d0e-2f8e6c1d3a55" }));
    const cancelled = await store.createStoreLive(liveOf(app.id, { title: "Spring", startsAt: at(10), cancelledAt: at(-1) }));
    const waiting = await store.createStoreLive(liveOf(app.id, { title: "Late", startsAt: at(-0.25) }));
    const on = await store.createStoreLive(liveOf(app.id, { title: "Winter abayas", startsAt: at(-0.5), startedAt: at(-0.4), productIds: products }));
    const body = (await call("GET", "/store/lives")).body as { lives: Record<string, unknown>[] };
    expect(body.lives.map((l) => l.id)).toEqual([on.id, waiting.id, upcoming.id, cancelled.id, ended.id]);
    expect(body.lives[0]).toEqual({
      id: on.id,
      title: "Winter abayas",
      status: "live",
      starts_at: at(-0.5).toISOString(),
      started_at: at(-0.4).toISOString(),
      ends_at: at(11.6).toISOString(),
      platform: "youtube",
      platform_name: "YouTube",
      cover_url: null,
      product_count: 3,
      reminded: false,
    });
    // Its start passed, the owner hasn't gone live: still scheduled.
    expect(body.lives[1]).toMatchObject({ status: "scheduled", started_at: null, starts_at: at(-0.25).toISOString() });
    expect(body.lives[2]).toMatchObject({ status: "scheduled", started_at: null, cover_url: `${BASE}/m/0b6b1c1e-8a7f-4c4e-9d0e-2f8e6c1d3a55`, product_count: 0 });
    expect(body.lives[3]).toMatchObject({ status: "cancelled", started_at: null, ends_at: at(-1).toISOString() });
    expect(body.lives[4]).toMatchObject({ status: "ended", started_at: at(-30).toISOString(), ends_at: at(-18).toISOString() });
  });

  it("shows one live with its player, products in the owner's order and the pinned product while live", async () => {
    const on = await store.createStoreLive(liveOf(app.id, { startsAt: at(-0.5), startedAt: at(-0.5), productIds: [products[1]!, products[2]!, products[0]!], pinnedProductId: products[0]! }));
    const body = (await call("GET", "/store/lives/{live_id}", { params: [String(on.id)] })).body as Record<string, unknown> & { products: { id: number; name: string }[]; pinned_product: { id: number } | null };
    expect(body).toMatchObject({ id: on.id, status: "live", started_at: at(-0.5).toISOString(), embed_url: "https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1", watch_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", signed_in: false, reminded: false });
    // The inactive one is left out; the order is the owner's.
    expect(body.products.map((p) => p.name)).toEqual(["Wool Scarf", "Silk Abaya"]);
    expect(body.pinned_product).toMatchObject({ id: products[0], name: "Silk Abaya", price: { amount: "1200.00", currency: "TRY" } });
    // Ended: no pin; the products stay.
    const ended = endLive(on, NOW);
    await store.updateStoreLive(app.id, on.id, ended.ok ? ended.patch : {});
    const after = (await call("GET", "/store/lives/{live_id}", { params: [String(on.id)] })).body as { status: string; pinned_product: unknown; products: unknown[] };
    expect(after).toMatchObject({ status: "ended", pinned_product: null });
    expect(after.products).toHaveLength(2);
    const facebook = await store.createStoreLive(liveOf(app.id, { platform: "facebook", videoUrl: "https://fb.watch/aBc_12-xY/", videoId: "aBc_12-xY", productIds: [] }));
    expect((await call("GET", "/store/lives/{live_id}", { params: [String(facebook.id)] })).body).toMatchObject({
      status: "scheduled",
      started_at: null,
      platform_name: "Facebook",
      embed_url: "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Ffb.watch%2FaBc_12-xY%2F",
      products: [],
      pinned_product: null,
    });
    // Cancelled: its products stay, nothing pinned.
    const cancelled = await store.createStoreLive(liveOf(app.id, { productIds: [products[0]!], pinnedProductId: products[0]!, cancelledAt: NOW }));
    expect((await call("GET", "/store/lives/{live_id}", { params: [String(cancelled.id)] })).body).toMatchObject({ status: "cancelled", pinned_product: null, products: [{ id: products[0] }] });
  });

  it("answers 404 for a live that isn't the shop's, in the customer's language", async () => {
    const other = await livesApp(store);
    const theirs = await store.createStoreLive(liveOf(other.id));
    for (const id of [String(theirs.id), "999999", "abc"]) {
      const answer = await call("GET", "/store/lives/{live_id}", { params: [id] });
      expect(answer).toEqual({ status: 404, body: { code: "not_found", message: "Live not found." } });
    }
    expect(((await call("GET", "/store/lives/{live_id}", { params: ["999999"], lang: "ar" })).body as { message: string }).message).toBe(SERVER_MESSAGES_AR["Live not found."]);
  });

  /** The push sender of the tests: what was sent. */
  function pushes() {
    const sent: { targets: unknown[]; title: string; body: string; data: Record<string, string> | undefined }[] = [];
    const send = (async (_account, targets, message) => {
      sent.push({ targets, title: message.title, body: message.body, data: message.data });
      return { sent: targets.length, invalidTokens: [] };
    }) as typeof sendPush;
    return { sent, send };
  }

  async function withPhone(userId: number, token: string, language: string) {
    const device = (await store.listAppHostedDevices(app.id)).find((d) => d.userId === userId)!;
    await store.updateHostedDevice(app.id, device.id, { pushToken: token, language });
  }

  const ZERO = { lives: 0, told: 0, phones: 0, cancelled: 0 };

  it("reminds a signed-in customer once when the owner goes live (not at the planned time), and takes it back", async () => {
    const soon = await store.createStoreLive(liveOf(app.id, { title: "Winter abayas", startsAt: at(1) }));
    expect((await call("POST", "/me/lives/{live_id}/reminder", { params: [String(soon.id)], body: {} })).status).toBe(401);
    let session: { access_token: string; refresh_token: string; user?: { id: number } } = await signUp();
    const userId = session.user!.id;
    const token = session.access_token;
    expect((await call("POST", "/me/lives/{live_id}/reminder", { token, params: [String(soon.id)], body: {} })).body).toEqual({ live_id: soon.id, reminded: true });
    expect((await call("POST", "/me/lives/{live_id}/reminder", { token, params: [String(soon.id)], body: {} })).body).toEqual({ live_id: soon.id, reminded: true });
    expect((await call("GET", "/store/lives", { token })).body).toMatchObject({ lives: [{ id: soon.id, reminded: true }] });
    expect((await call("GET", "/store/lives/{live_id}", { token, params: [String(soon.id)] })).body).toMatchObject({ reminded: true, signed_in: true });
    expect(await store.countStoreLiveReminders(app.id, [soon.id])).toEqual({ [soon.id]: 1 });
    expect((await call("DELETE", "/me/lives/{live_id}/reminder", { token, params: [String(soon.id)] })).body).toEqual({ live_id: soon.id, reminded: false });
    expect((await call("DELETE", "/me/lives/{live_id}/reminder", { token, params: [String(soon.id)] })).body).toEqual({ live_id: soon.id, reminded: false });
    expect(await store.countStoreLiveReminders(app.id, [soon.id])).toEqual({});
    await call("POST", "/me/lives/{live_id}/reminder", { token, params: [String(soon.id)], body: {} });

    // The phone allows offers and news, in Arabic.
    await withPhone(userId, "fcm-28917", "ar");
    const { sent, send } = pushes();
    // Before it starts, and at its planned start without the owner: nothing. "Remind me" still works then.
    expect(await runLiveReminders({ store, key: KEY, now, send })).toEqual(ZERO);
    now = at(1.1);
    expect(await runLiveReminders({ store, key: KEY, now, send })).toEqual(ZERO);
    session = await renew(session);
    expect((await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(soon.id)], body: {} })).body).toEqual({ live_id: soon.id, reminded: true });
    // The owner goes live: Go live tells them at once.
    now = at(1.2);
    const went = goLive((await store.getStoreLive(app.id, soon.id))!, now);
    await store.updateStoreLive(app.id, soon.id, went.ok ? went.patch : {});
    expect(await runLiveRemindersOf({ store, key: KEY, now, send }, app.id, soon.id)).toEqual({ lives: 1, told: 1, phones: 1, cancelled: 0 });
    // Once only: neither the job nor Go live again.
    expect(await runLiveReminders({ store, key: KEY, now: at(1.3), send })).toEqual(ZERO);
    expect(await runLiveRemindersOf({ store, key: KEY, now: at(1.3), send }, app.id, soon.id)).toEqual(ZERO);
    const text = LIVE_REMINDER_TEXT.ar({ shop: "Maarad", title: "Winter abayas" });
    expect(sent).toEqual([{ targets: ["fcm-28917"], title: text.title, body: text.body, data: { type: "live_started", live_id: String(soon.id) } }]);
    const inbox = await store.listHostedNotifications({ appId: app.id, userId, since: NOW, page: 1, perPage: 10 });
    expect(inbox.items.map((n) => [n.title, n.data])).toEqual([[text.title, { type: "live_started", live_id: String(soon.id) }]]);

    // Once it is on, "Remind me" is refused in the customer's language; after it ended too.
    session = await renew(session);
    const started = await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(soon.id)], body: {}, lang: "tr" });
    expect(started).toEqual({ status: 409, body: { code: "live_started", message: SERVER_MESSAGES_TR["This live has already started."] } });
    await store.updateStoreLive(app.id, soon.id, { endedAt: now });
    expect((await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(soon.id)], body: {} })).body).toEqual({ code: "live_ended", message: "This live has ended." });
  });

  it("the frequent job reminds the customers Go live didn't reach yet", async () => {
    const a = await signUp("5321234921");
    const b = await signUp("5321234922");
    const soon = await store.createStoreLive(liveOf(app.id, { startsAt: at(0.2) }));
    for (const s of [a, b]) await call("POST", "/me/lives/{live_id}/reminder", { token: s.access_token, params: [String(soon.id)], body: {} });
    await withPhone(a.user.id, "fcm-a", "en");
    const { sent, send } = pushes();
    now = at(0.1);
    const went = goLive(soon, now);
    expect(went.ok).toBe(true);
    await store.updateStoreLive(app.id, soon.id, went.ok ? went.patch : {});
    expect(await runLiveReminders({ store, key: KEY, now: at(0.15), send })).toEqual({ lives: 1, told: 2, phones: 1, cancelled: 0 });
    expect(await runLiveReminders({ store, key: KEY, now: at(0.2), send })).toEqual(ZERO);
    expect(sent.map((p) => p.targets)).toEqual([["fcm-a"]]);
  });

  it("tells the customers who asked that a live was cancelled, in their inbox only, once; never reminds them", async () => {
    const session = await signUp("5321234919");
    const userId = session.user.id;
    const spring = await store.createStoreLive(liveOf(app.id, { title: "Spring", startsAt: at(2) }));
    await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(spring.id)], body: {} });
    await withPhone(userId, "fcm-28919", "tr");
    const { sent, send } = pushes();
    now = at(0.5);
    const cancelled = cancelLive(spring, now);
    await store.updateStoreLive(app.id, spring.id, cancelled.ok ? cancelled.patch : {});
    // Cancel tells them at once; the job and a second run find nothing left.
    expect(await runLiveRemindersOf({ store, key: KEY, now, send }, app.id, spring.id)).toEqual({ lives: 1, told: 0, phones: 0, cancelled: 1 });
    expect(await runLiveReminders({ store, key: KEY, now: at(0.6), send })).toEqual(ZERO);
    expect(await runLiveReminders({ store, key: KEY, now: at(2.5), send })).toEqual(ZERO);
    expect(sent).toEqual([]);
    const text = LIVE_CANCELLED_TEXT.tr({ shop: "Maarad", title: "Spring" });
    const inbox = await store.listHostedNotifications({ appId: app.id, userId, since: NOW, page: 1, perPage: 10 });
    expect(inbox.items.map((n) => [n.title, n.body, n.data])).toEqual([[text.title, text.body, { type: "live_cancelled", live_id: String(spring.id) }]]);
    // "Remind me" on it is refused, in the customer's language; it can't go live.
    const renewed = await renew(session);
    const refused = await call("POST", "/me/lives/{live_id}/reminder", { token: renewed.access_token, params: [String(spring.id)], body: {}, lang: "ar" });
    expect(refused).toEqual({ status: 409, body: { code: "live_cancelled", message: SERVER_MESSAGES_AR["This live was cancelled."] } });
    expect(goLive((await store.getStoreLive(app.id, spring.id))!, at(1.8))).toEqual({ ok: false, reason: "cancelled" });

    // Without the at-once run, the frequent job tells them.
    const other = await store.createStoreLive(liveOf(app.id, { title: "Summer", startsAt: at(5) }));
    await call("POST", "/me/lives/{live_id}/reminder", { token: renewed.access_token, params: [String(other.id)], body: {} });
    await store.updateStoreLive(app.id, other.id, { cancelledAt: at(0.7) });
    expect(await runLiveReminders({ store, key: KEY, now: at(0.8), send })).toEqual({ lives: 1, told: 0, phones: 0, cancelled: 1 });
    expect(sent).toEqual([]);
  });

  it("cancels a live never put live 12 hours after its start: the job tells those who asked in their inbox, once; older ones tell no one", async () => {
    let session: { access_token: string; refresh_token: string; user?: { id: number } } = await signUp("5321234918");
    const userId = session.user!.id;
    const never = await store.createStoreLive(liveOf(app.id, { title: "Spring", startsAt: at(1) }));
    await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(never.id)], body: {} });
    await withPhone(userId, "fcm-28918", "en");
    const { sent, send } = pushes();
    expect(await runLiveReminders({ store, key: KEY, now: at(2), send })).toEqual(ZERO);
    // A moment before its 12 hours: still planned, nothing told.
    expect(await runLiveReminders({ store, key: KEY, now: new Date(at(13).getTime() - 1), send })).toEqual(ZERO);
    expect(liveStatus((await store.getStoreLive(app.id, never.id))!, new Date(at(13).getTime() - 1))).toBe("scheduled");
    // Cancelled 24 hours before the run below, a moment less: told; exactly 24 hours (and more, as before this code): never.
    const edge = await store.createStoreLive(liveOf(app.id, { title: "Edge", startsAt: new Date(at(-23).getTime() + 1) }));
    const old = await store.createStoreLive(liveOf(app.id, { title: "Old", startsAt: at(-23) }));
    for (const l of [edge, old]) await store.addStoreLiveReminder({ appId: app.id, liveId: l.id, userId, createdAt: at(-40) });
    // 12 hours after its start, never put live: cancelled; the job tells them in their inbox (no push).
    now = at(13);
    expect(liveStatus((await store.getStoreLive(app.id, never.id))!, now)).toBe("cancelled");
    expect(await runLiveReminders({ store, key: KEY, now, send })).toEqual({ lives: 2, told: 0, phones: 0, cancelled: 2 });
    // Once only: neither the job again nor the live's own run.
    expect(await runLiveReminders({ store, key: KEY, now: at(13.1), send })).toEqual(ZERO);
    expect(await runLiveRemindersOf({ store, key: KEY, now: at(13.1), send }, app.id, never.id)).toEqual(ZERO);
    expect(await runLiveReminders({ store, key: KEY, now: at(30), send })).toEqual(ZERO);
    expect(sent).toEqual([]);
    const inbox = await store.listHostedNotifications({ appId: app.id, userId, since: at(-50), page: 1, perPage: 10 });
    const words = (title: string) => LIVE_CANCELLED_TEXT.en({ shop: "Maarad", title });
    expect(inbox.items.map((n) => [n.title, n.body, n.data]).sort()).toEqual(
      [
        [words("Edge").title, words("Edge").body, { type: "live_cancelled", live_id: String(edge.id) }],
        [words("Spring").title, words("Spring").body, { type: "live_cancelled", live_id: String(never.id) }],
      ].sort(),
    );
    // The old one's reminder is never sent.
    expect(await store.listStoreLiveReminders(app.id, old.id, { waiting: true, limit: 10 })).toHaveLength(1);
    // The app's API: cancelled, and "Remind me" refused.
    expect((await call("GET", "/store/lives/{live_id}", { params: [String(never.id)] })).body).toMatchObject({ status: "cancelled", started_at: null, ends_at: at(13).toISOString() });
    session = await renew(session);
    expect((await call("POST", "/me/lives/{live_id}/reminder", { token: session.access_token, params: [String(never.id)], body: {} })).body).toEqual({
      code: "live_cancelled",
      message: "This live was cancelled.",
    });
  });

  it("tells no one in an app that may not notify", async () => {
    const { access_token: token } = await signUp("5321234918");
    const { sent, send } = pushes();
    const demo = await store.createStoreLive(liveOf(app.id, { startsAt: at(3) }));
    const lapsing = await store.createStoreLive(liveOf(app.id, { startsAt: at(4) }));
    for (const l of [demo, lapsing]) await call("POST", "/me/lives/{live_id}/reminder", { token, params: [String(l.id)], body: {} });
    app = { ...app, demo: true };
    await store.updateApp(app.id, { demo: true }, now);
    await store.updateStoreLive(app.id, demo.id, { startedAt: at(3) });
    expect(await runLiveReminders({ store, key: KEY, now: at(3.5), send })).toEqual(ZERO);
    expect(await runLiveReminders({ store, key: KEY, now: at(16.5), send })).toEqual(ZERO);
    expect(sent).toEqual([]);
  });

  it("comes with Yallapp's own shop only", async () => {
    const on = await store.createStoreLive(liveOf(app.id, { startsAt: at(-1), startedAt: at(-1) }));
    const request = { method: "GET", path: ["store", "lives"], query: new URLSearchParams(), body: null, user: null, now };
    const deps = { store, assetUrl: (id: string) => id, platformUrl: BASE };
    expect((await connectorFor(app, KEY, deps)!.handle(request))?.body).toMatchObject({ lives: [{ id: on.id, status: "live" }] });
    const shopify: App = { ...app, connector: { kind: "shopify", shopDomain: "x.myshopify.com", storefrontTokenEncrypted: encrypt("token", KEY, `app:connector:${app.id}`), adminTokenEncrypted: null } };
    const offline = (async () => new Response("{}", { status: 500 })) as typeof fetch;
    const answer = await connectorFor(shopify, KEY, deps, offline)!.handle(request).catch(() => null);
    expect(answer?.body ?? null).not.toMatchObject({ lives: expect.anything() });
  });
});

describe("289.17 the reminder's words", () => {
  it("names the shop and the live in the three languages, when it is on and when it was cancelled", () => {
    for (const words of [LIVE_REMINDER_TEXT, LIVE_CANCELLED_TEXT]) {
      for (const lang of ["en", "ar", "tr"] as const) {
        const text = words[lang]({ shop: "Maarad", title: "Winter abayas" });
        expect(text.title).toContain("Winter abayas");
        expect(text.body).toContain("Maarad");
      }
      expect(words.tr({ shop: "Maarad", title: "x" }).body).not.toMatch(/[\u0600-\u06FF]/);
    }
  });
});

describe("289.17 copying an app", () => {
  it("copies the shop's lives on the copy's products and leaves its customers' reminders", async () => {
    const store = new MemoryStore();
    const app = await livesApp(store);
    const product = await store.createCatalogProduct({ appId: app.id, name: "Silk Abaya", description: "", priceCents: 120000, salePriceCents: null, categoryIds: [], imageAssetIds: [], stock: null, digital: false, featured: false, active: true, sku: null }, SUITE_NOW);
    const l = await store.createStoreLive(liveOf(app.id, { productIds: [product.id], pinnedProductId: product.id }));
    const sara = await livesCustomer(store, app.id, 9);
    await store.addStoreLiveReminder({ appId: app.id, liveId: l.id, userId: sara.id, createdAt: SUITE_NOW });
    const { app: copy, copied } = await copyApp({ store, now: SUITE_NOW, copyBlob: null, media: null }, app, { clientId: app.clientId, name: "Maarad 2" });
    expect(copied.store_lives).toBe(1);
    const [copied1] = await store.listStoreLives(copy.id);
    const copyProducts = await store.listCatalogProducts(copy.id);
    expect(copied1).toMatchObject({ title: l.title, videoUrl: l.videoUrl, productIds: [copyProducts[0]!.id], pinnedProductId: copyProducts[0]!.id, coverMediaId: null });
    expect(await store.countStoreLiveReminders(copy.id, [copied1!.id])).toEqual({});
    expect(APP_TABLES.store_lives).toBe("content");
    expect(APP_TABLES.store_live_reminders).toBe("customers");
  });
});
