import { isDate, localToUtc, minutesOf, utcToLocal } from "../bookings/time";
import type { DataStore } from "../data/store";
import type { App, StoreLive, StoreLivePlatform } from "../data/types";
import type { Connector, ConnectorRequest, ConnectorResult } from "../hosted/connectors/types";
import { mediaLink, parseMediaLink } from "../media/files";
import { LIVE_LIMITS, liveEmbedUrl, parseLiveLink, type LiveVideo } from "./live-links";

/**
 * 289.17 A shop's live shopping (Store › Live). The owner goes live on
 * YouTube or Facebook; Yallapp hosts no video and pays no streaming
 * service. A live is its title, the video's link (checked here: those hosts
 * only, https, its id kept), its start, up to 30 of the shop's products and
 * an optional cover from the Media library. It is scheduled until the owner
 * presses Go live (from 30 minutes before its planned start), live from
 * then, and ended once the owner presses End or 12 hours after it went live.
 * Before it goes live the owner may cancel it; one never put live is
 * cancelled by itself 12 hours after its planned start (not started in
 * time). While it is live the owner
 * pins one of its products ("Now showing"); the app reads the live again
 * about every 10 seconds while its screen is open, so it follows without
 * sockets.
 *
 * The hosted API: `GET /store/lives` (live now first, then the upcoming, then
 * the last few ended), `GET /store/lives/{id}` (its embed, products and
 * pinned product), and a signed-in customer's "Remind me"
 * (`POST`/`DELETE /me/lives/{id}/reminder`), sent once when the owner
 * presses Go live, or told in the inbox when it is cancelled
 * (lib/catalog/live-reminders.ts).
 */

export { LIVE_LIMITS, liveEmbedUrl, parseLiveLink, type LiveVideo };

export type LiveStatus = "scheduled" | "live" | "ended" | "cancelled";

const HOUR = 3_600_000;
const MINUTE = 60_000;
/** The ended and cancelled lives `GET /store/lives` lists, the latest first. */
export const LIVES_ENDED_SHOWN = 5;

type LiveTimes = Pick<StoreLive, "startsAt" | "startedAt" | "endedAt" | "cancelledAt">;

/** When a live ends: when the owner pressed End or cancelled it, else 12 hours after it went live (or after its planned start, while it hasn't: then it is cancelled). */
export function liveEndsAt(live: LiveTimes): Date {
  const latest = (live.startedAt ?? live.startsAt).getTime() + LIVE_LIMITS.hours * HOUR;
  const stopped = live.endedAt ?? live.cancelledAt;
  return new Date(stopped ? Math.min(stopped.getTime(), latest) : latest);
}

/**
 * Cancelled once the owner cancelled it; scheduled until the owner presses
 * Go live; live from then; ended once the owner pressed End or 12 hours
 * after it went live. One never put live is cancelled 12 hours after its
 * planned start (not started in time).
 */
export function liveStatus(live: LiveTimes, now: Date): LiveStatus {
  if (live.cancelledAt) return "cancelled";
  if (live.endedAt && live.endedAt.getTime() <= now.getTime()) return "ended";
  const from = live.startedAt ?? live.startsAt;
  if (now.getTime() >= from.getTime() + LIVE_LIMITS.hours * HOUR) return live.startedAt ? "ended" : "cancelled";
  return live.startedAt ? "live" : "scheduled";
}

/** Cancelled because the owner never went live within 12 hours of its planned start (not by the owner). */
export function liveNotStarted(live: LiveTimes, now: Date): boolean {
  return live.cancelledAt === null && live.startedAt === null && liveStatus(live, now) === "cancelled";
}

/** From when the owner may press Go live: 30 minutes before its planned start. */
export function liveOpensAt(live: Pick<StoreLive, "startsAt">): Date {
  return new Date(live.startsAt.getTime() - LIVE_LIMITS.early * MINUTE);
}

/** Whether the owner may press Go live now: a scheduled live, from 30 minutes before its planned start. */
export function mayGoLive(live: LiveTimes, now: Date): boolean {
  return liveStatus(live, now) === "scheduled" && now.getTime() >= liveOpensAt(live).getTime();
}

/** The shop's own products among these IDs, each once, in their order (never a gift add-on). */
export function ownLiveProducts(ids: readonly number[], products: readonly { id: number; addon?: boolean }[]): number[] {
  const own = new Set(products.filter((p) => !p.addon).map((p) => p.id));
  return [...new Set(ids.filter((id) => Number.isSafeInteger(id) && own.has(id)))];
}

export type LivePatch = Partial<Pick<StoreLive, "pinnedProductId" | "startedAt" | "endedAt" | "cancelledAt" | "updatedAt">>;

/** Go live: the app shows it as live and the customers who asked are reminded. From 30 minutes before its planned start; once only. */
export function goLive(live: StoreLive, now: Date): { ok: true; patch: LivePatch } | { ok: false; reason: "too_early" | "started" | "ended" | "cancelled" } {
  const status = liveStatus(live, now);
  if (status === "live") return { ok: false, reason: "started" };
  if (status !== "scheduled") return { ok: false, reason: status };
  if (now.getTime() < liveOpensAt(live).getTime()) return { ok: false, reason: "too_early" };
  return { ok: true, patch: { startedAt: now, updatedAt: now } };
}

/** Pins one of the live's products ("Now showing"), or unpins with null; only while it is live. */
export function pinLiveProduct(live: StoreLive, productId: number | null, now: Date): { ok: true; patch: LivePatch } | { ok: false; reason: "not_live" | "not_in_live" } {
  if (liveStatus(live, now) !== "live") return { ok: false, reason: "not_live" };
  if (productId !== null && !live.productIds.includes(productId)) return { ok: false, reason: "not_in_live" };
  return { ok: true, patch: { pinnedProductId: productId, updatedAt: now } };
}

/** Ends the live that is on now; its pin goes. Once only. */
export function endLive(live: StoreLive, now: Date): { ok: true; patch: LivePatch } | { ok: false; reason: "not_live" } {
  if (liveStatus(live, now) !== "live") return { ok: false, reason: "not_live" };
  return { ok: true, patch: { endedAt: now, pinnedProductId: null, updatedAt: now } };
}

/** Cancels a live before it goes live: it never will, and the customers who asked are told in their inbox. Once only. */
export function cancelLive(live: StoreLive, now: Date): { ok: true; patch: LivePatch } | { ok: false; reason: "not_scheduled" } {
  if (liveStatus(live, now) !== "scheduled") return { ok: false, reason: "not_scheduled" };
  return { ok: true, patch: { cancelledAt: now, pinnedProductId: null, updatedAt: now } };
}

// The dashboard's form (Store › Live).

type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

/** A live's fields as the owner sets them. */
export type LiveFields = Pick<StoreLive, "title" | "platform" | "videoUrl" | "videoId" | "startsAt" | "productIds" | "coverMediaId">;

/** The form's messages, in English (the dashboard's `lives.known` has them in Arabic and Turkish). */
export const LIVE_TEXTS = {
  title: "Give the live a title.",
  titleLong: "Use up to 120 characters.",
  link: "Paste the link of your live or video on YouTube or Facebook.",
  linkBad: "Use a YouTube link (youtube.com/watch, youtube.com/live or youtu.be) or a Facebook video link (facebook.com/…/videos/… or fb.watch), starting with https://.",
  when: "Choose the day and time it starts.",
  past: "Choose a start time from now on.",
  far: "Choose a start within a year.",
  products: "Choose up to 30 products.",
  cover: "Choose a picture from your Media library, or none.",
  added: "Live added.",
  saved: "Live saved.",
  gone: "This live doesn't exist anymore.",
  tooMany: "You can have up to 20 upcoming lives.",
  notLive: "This live isn't on now.",
  notInLive: "Choose one of the live's products.",
  tooEarly: "You can go live from 30 minutes before its start.",
  started: "This live has already started.",
  notScheduled: "Only a live that hasn't started can be cancelled.",
  asked: "Customers asked to be reminded of this live. Cancel it instead, so they're told.",
  closed: "This live has ended or was cancelled.",
} as const;

/**
 * The form's fields: `title`, `link`, `date` (YYYY-MM-DD) and `time` (HH:MM)
 * in the app's time zone, `productIds` (IDs with commas, from the product
 * picker) and `cover` (a Media library link on `baseUrl`, or empty). A new
 * live starts from an hour ago on (the owner may add it once they're on);
 * an edited one keeps any start. Which products are the shop's own, and the
 * cover's file, the action checks.
 */
export function parseLiveForm(v: Record<string, string | undefined>, now: Date, zone: string, options: { editing?: boolean; baseUrl: string }): Parsed<LiveFields> {
  const errors: Record<string, string> = {};
  const title = (v.title ?? "").trim().replace(/\s+/g, " ");
  if (!title) errors.title = LIVE_TEXTS.title;
  else if ([...title].length > LIVE_LIMITS.titleChars) errors.title = LIVE_TEXTS.titleLong;
  const linkText = (v.link ?? "").trim();
  const video = linkText ? parseLiveLink(linkText) : null;
  if (!linkText) errors.link = LIVE_TEXTS.link;
  else if (!video) errors.link = LIVE_TEXTS.linkBad;
  const date = (v.date ?? "").trim();
  const time = (v.time ?? "").trim();
  let startsAt: Date | null = null;
  if (!isDate(date) || minutesOf(time) === null) errors.when = LIVE_TEXTS.when;
  else {
    startsAt = localToUtc(date, time, zone);
    if (!options.editing && startsAt.getTime() < now.getTime() - HOUR) errors.when = LIVE_TEXTS.past;
    else if (startsAt.getTime() > now.getTime() + 366 * 24 * HOUR) errors.when = LIVE_TEXTS.far;
  }
  const productIds = [
    ...new Set(
      (v.productIds ?? "")
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isSafeInteger(n) && n > 0),
    ),
  ];
  if (productIds.length > LIVE_LIMITS.products) errors.productIds = LIVE_TEXTS.products;
  const coverText = (v.cover ?? "").trim();
  const coverMediaId = coverText ? parseMediaLink(coverText, options.baseUrl) : null;
  if (coverText && !coverMediaId) errors.cover = LIVE_TEXTS.cover;
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { title, platform: video!.platform, videoUrl: video!.videoUrl, videoId: video!.videoId, startsAt: startsAt!, productIds, coverMediaId } };
}

/** A saved live as the form shows it, its start in the app's time zone. */
export function liveFormValues(live: StoreLive, zone: string, baseUrl: string): Record<string, string> {
  const local = utcToLocal(live.startsAt, zone);
  return {
    title: live.title,
    link: live.videoUrl,
    date: local.date,
    time: local.time,
    productIds: live.productIds.join(","),
    cover: live.coverMediaId ? mediaLink(baseUrl, live.coverMediaId) : "",
  };
}

/** The lives as `GET /store/lives` orders them: live now (the latest to go live first), then the upcoming (the soonest first), then the last few ended or cancelled (the latest end first). */
export function livesInOrder(lives: readonly StoreLive[], now: Date, options: { upcoming?: number; ended?: number } = {}): StoreLive[] {
  const of = (...statuses: LiveStatus[]) => lives.filter((l) => statuses.includes(liveStatus(l, now)));
  const live = of("live").sort((a, b) => b.startedAt!.getTime() - a.startedAt!.getTime() || b.id - a.id);
  const upcoming = of("scheduled")
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime() || a.id - b.id)
    .slice(0, options.upcoming ?? LIVE_LIMITS.upcoming);
  const ended = of("ended", "cancelled")
    .sort((a, b) => liveEndsAt(b).getTime() - liveEndsAt(a).getTime() || b.id - a.id)
    .slice(0, options.ended ?? LIVES_ENDED_SHOWN);
  return [...live, ...upcoming, ...ended];
}

// The hosted API (docs/api/openapi.yaml `GET /store/lives`, `GET /store/lives/{live_id}`, `POST`/`DELETE /me/lives/{live_id}/reminder`).

const PLATFORM_NAMES: Record<StoreLivePlatform, string> = { youtube: "YouTube", facebook: "Facebook" };

/** `LiveSummary`: a live in the shop's list. */
export function liveSummaryJson(live: StoreLive, now: Date, options: { platformUrl: string; reminded: boolean }) {
  return {
    id: live.id,
    title: live.title,
    status: liveStatus(live, now),
    starts_at: live.startsAt.toISOString(),
    started_at: live.startedAt ? live.startedAt.toISOString() : null,
    ends_at: liveEndsAt(live).toISOString(),
    platform: live.platform,
    platform_name: PLATFORM_NAMES[live.platform],
    cover_url: live.coverMediaId ? mediaLink(options.platformUrl, live.coverMediaId) : null,
    product_count: live.productIds.length,
    reminded: options.reminded,
  };
}

export interface LivesRouteDeps {
  store: DataStore;
  app: Pick<App, "id">;
  /** Yallapp's address: the Media library's links (the covers). */
  platformUrl: string;
}

const notFound = (): ConnectorResult => ({ status: 404, body: { code: "not_found", message: "Live not found." } });

const liveIdOf = (text: string | undefined): number | null => (text && /^\d{1,15}$/.test(text) && Number(text) > 0 ? Number(text) : null);

/**
 * `GET /store/lives`, `GET /store/lives/{id}` and the customer's reminder;
 * null for any other route. `inner` is the shop's connector: a live's
 * products are its own `GET /store/products?ids=…` (their prices, sales,
 * offers and the customer's currency as everywhere in the shop).
 */
export async function handleLivesRoute(deps: LivesRouteDeps, inner: Connector, request: ConnectorRequest): Promise<ConnectorResult | null> {
  const p = request.path;
  const { store, app } = deps;
  if (request.method === "GET" && p.length === 2 && p[0] === "store" && p[1] === "lives") {
    const lives = livesInOrder(await store.listStoreLives(app.id), request.now);
    const reminded = new Set(request.user && lives.length ? await store.listStoreLiveRemindedIds(app.id, request.user.id, lives.map((l) => l.id)) : []);
    return { status: 200, body: { lives: lives.map((l) => liveSummaryJson(l, request.now, { platformUrl: deps.platformUrl, reminded: reminded.has(l.id) })) } };
  }
  if (request.method === "GET" && p.length === 3 && p[0] === "store" && p[1] === "lives") {
    const id = liveIdOf(p[2]);
    const live = id === null ? null : await store.getStoreLive(app.id, id);
    if (!live) return notFound();
    const status = liveStatus(live, request.now);
    const products = live.productIds.length ? await liveProducts(inner, request, live.productIds) : [];
    const pinned = status === "live" && live.pinnedProductId !== null ? (products.find((x) => x.id === live.pinnedProductId) ?? null) : null;
    const reminded = request.user ? (await store.listStoreLiveRemindedIds(app.id, request.user.id, [live.id])).length > 0 : false;
    return {
      status: 200,
      body: {
        ...liveSummaryJson(live, request.now, { platformUrl: deps.platformUrl, reminded }),
        embed_url: liveEmbedUrl(live),
        watch_url: live.videoUrl,
        signed_in: request.user !== null,
        products,
        pinned_product: pinned,
      },
    };
  }
  if ((request.method === "POST" || request.method === "DELETE") && p.length === 4 && p[0] === "me" && p[1] === "lives" && p[3] === "reminder") {
    // The hosted API answers 401 itself for a `/me` route without a customer.
    if (!request.user) return { status: 401, body: { code: "unauthorized", message: "Sign in to be reminded." } };
    const id = liveIdOf(p[2]);
    const live = id === null ? null : await store.getStoreLive(app.id, id);
    if (!live) return notFound();
    if (request.method === "DELETE") {
      await store.removeStoreLiveReminder(app.id, live.id, request.user.id);
      return { status: 200, body: { live_id: live.id, reminded: false } };
    }
    const status = liveStatus(live, request.now);
    if (status === "live") return { status: 409, body: { code: "live_started", message: "This live has already started." } };
    if (status === "ended") return { status: 409, body: { code: "live_ended", message: "This live has ended." } };
    if (status === "cancelled") return { status: 409, body: { code: "live_cancelled", message: "This live was cancelled." } };
    await store.addStoreLiveReminder({ appId: app.id, liveId: live.id, userId: request.user.id, createdAt: request.now });
    return { status: 200, body: { live_id: live.id, reminded: true } };
  }
  return null;
}

/** A live's products as the shop lists them (`ProductSummary`), in the owner's order; one no longer sold is left out. */
async function liveProducts(inner: Connector, request: ConnectorRequest, ids: readonly number[]): Promise<({ id: number } & Record<string, unknown>)[]> {
  const answer = await inner.handle({ ...request, method: "GET", path: ["store", "products"], query: new URLSearchParams({ ids: ids.slice(0, LIVE_LIMITS.products).join(","), per_page: String(LIVE_LIMITS.products) }), body: null });
  const items = answer?.status === 200 ? (answer.body as { items?: unknown }).items : null;
  return Array.isArray(items) ? items.filter((x): x is { id: number } & Record<string, unknown> => Boolean(x) && typeof x === "object" && typeof (x as { id?: unknown }).id === "number") : [];
}

/** A shop's connector with its lives' routes (a shop whose products are kept in Yallapp). */
export function withStoreLives(inner: Connector, deps: LivesRouteDeps): Connector {
  return {
    config: () => inner.config(),
    ...(inner.taggedProducts ? { taggedProducts: (tag: string) => inner.taggedProducts!(tag) } : {}),
    async handle(request) {
      return (await handleLivesRoute(deps, inner, request)) ?? inner.handle(request);
    },
  };
}
