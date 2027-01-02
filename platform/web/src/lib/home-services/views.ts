import { centsToDecimal, formatCents } from "../catalog/money";
import { mediaLink } from "../media/files";
import { aroundPro, liveOf, type Near } from "./near";
import { HS_BUSY, type HsComplaint, type HsMessage, type HsMoney, type HsOffer, type HsOrder, type HsPicture, type HsPro, type HsService, type HsSettings, type HsText } from "./types";

/** 331 Home services as the app reads them (tag Home services in docs/api/openapi.yaml). */
export interface HsView {
  settings: HsSettings;
  lang: string | null;
  assetUrl: (id: string) => string;
  /** Yallapp's own address: for files sent from the app, and the samples' pictures. */
  baseUrl: string;
  now: Date;
}

/** "H-2051". */
export const orderReference = (order: Pick<HsOrder, "id">) => `H-${2000 + order.id}`;

/** A text in the language asked for, else the company's own words. */
export function textIn(text: HsText, lang: string | null): string {
  const code = (lang ?? "").toLowerCase().split(/[-_]/)[0] ?? "";
  return text.in?.[code]?.trim() || text.text;
}

export const pictureUrl = (v: Pick<HsView, "assetUrl" | "baseUrl">, picture: HsPicture | null): string | null =>
  picture === null ? null : "asset" in picture ? v.assetUrl(picture.asset) : "media" in picture ? mediaLink(v.baseUrl, picture.media) : `${v.baseUrl.replace(/\/+$/, "")}${picture.path}`;
const pictures = (v: HsView, list: HsPicture[]) => list.flatMap((p) => pictureUrl(v, p) ?? []);

const money = (v: HsView, cents: number) => ({ amount: centsToDecimal(cents, v.settings.currency), formatted: formatCents(cents, v.settings.currency, v.lang) });
const km = (value: number) => Math.round(value * 100) / 100;

export const serviceJson = (s: HsService, v: HsView) => ({
  id: s.id,
  name: textIn(s.name, v.lang),
  job: textIn(s.job, v.lang),
  image_url: pictureUrl(v, s.image),
  problems: s.problems.map((p) => textIn(p, v.lang)),
});

/** Stars only once someone gave them. */
const ratingJson = (p: HsPro) => (p.starsCount > 0 ? { average: Math.round((p.starsSum / p.starsCount) * 10) / 10, count: p.starsCount } : null);

/** What anyone may see of a professional. */
export const proSummaryJson = (p: HsPro, v: HsView, near: Pick<Near, "km" | "minutes" | "byRoad"> | null = null) => ({
  id: p.id,
  name: p.name,
  photo_url: pictureUrl(v, p.photo),
  service_ids: p.services,
  rating: ratingJson(p),
  jobs: p.jobs,
  position: aroundPro(p),
  online: p.online,
  distance_km: near ? km(near.km) : null,
  minutes: near?.minutes ?? null,
  by_road: near?.byRoad ?? false,
});

export const proPageJson = (p: HsPro, reviews: HsOrder[], v: HsView, near: Pick<Near, "km" | "minutes" | "byRoad"> | null = null) => ({
  ...proSummaryJson(p, v, near),
  bio: p.bio,
  works: pictures(v, p.works),
  warranty_days: v.settings.warrantyDays,
  reviews: reviews.map((o) => ({ name: firstName(o.customerName), stars: o.stars, text: o.review, at: (o.doneAt ?? o.updatedAt).toISOString() })),
});

/** A review names its writer by their first name only. */
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

export interface OrderParts {
  service: HsService | null;
  pro: HsPro | null;
  /** With who made each, and how far they are. */
  offers: { offer: HsOffer; near: Near }[];
  complaint: HsComplaint | null;
  /** The newest message there is. */
  lastMessageId: number | null;
}

/** A customer's own request. */
export function orderJson(o: HsOrder, parts: OrderParts, v: HsView) {
  const busy = HS_BUSY.includes(o.status);
  const pro = parts.pro;
  const live = pro && busy ? liveOf(pro, v.now) : null;
  return {
    id: o.id,
    reference: orderReference(o),
    status: o.status,
    service: parts.service ? serviceJson(parts.service, v) : null,
    problem: o.problem,
    note: o.note,
    photos: pictures(v, o.photos),
    place: { address: o.address, details: o.details, lat: o.lat, lng: o.lng },
    at: o.at?.toISOString() ?? null,
    created_at: o.createdAt.toISOString(),
    expires_at: o.status === "open" ? o.expiresAt.toISOString() : null,
    steps: o.steps,
    offers: parts.offers.map(({ offer, near }) => ({ id: offer.id, price: money(v, offer.cents), minutes: offer.minutes, warranty_days: offer.warrantyDays, note: offer.note, pro: proSummaryJson(near.pro, v, near) })),
    pro: pro
      ? {
          ...proSummaryJson(pro, v),
          // The number only while the job is under way.
          phone: busy ? pro.phone : null,
          live: live ? { ...live, at: pro.liveAt!.toISOString() } : null,
        }
      : null,
    price: o.cents === null ? null : money(v, o.cents),
    payment: o.payment,
    paid: o.paidAt !== null,
    payable: o.status === "done" && o.payment === "card" && o.paidAt === null && (o.cents ?? 0) > 0,
    cancellable: ["open", "chosen", "on_the_way", "arrived"].includes(o.status),
    cancelled_by: o.cancelledBy,
    rating: o.stars === null ? null : { stars: o.stars, text: o.review },
    ratable: o.status === "done" && o.stars === null,
    warranty: o.warrantyUntil ? { days: o.warrantyDays, until: o.warrantyUntil.toISOString(), open: o.warrantyUntil > v.now } : null,
    warranty_of: o.warrantyOf,
    complaint: parts.complaint ? complaintJson(parts.complaint) : null,
    last_message_id: parts.lastMessageId,
  };
}

const complaintJson = (c: HsComplaint) => ({ id: c.id, text: c.text, status: c.status, reply: c.reply, created_at: c.createdAt.toISOString() });
export const messageJson = (m: HsMessage) => ({ id: m.id, from: m.from, text: m.text, at: m.at.toISOString() });

/** A request as a professional sees it: until it is theirs, roughly where it is and never whose it is. */
export function proOrderJson(o: HsOrder, parts: { service: HsService | null; mine: HsOffer | null; near: Pick<Near, "km" | "minutes" | "byRoad"> | null; lastMessageId: number | null }, pro: HsPro, v: HsView) {
  const theirs = o.proId === pro.id;
  return {
    id: o.id,
    reference: orderReference(o),
    status: o.status,
    service: parts.service ? serviceJson(parts.service, v) : null,
    problem: o.problem,
    note: o.note,
    photos: pictures(v, o.photos),
    at: o.at?.toISOString() ?? null,
    created_at: o.createdAt.toISOString(),
    expires_at: o.status === "open" ? o.expiresAt.toISOString() : null,
    distance_km: parts.near ? km(parts.near.km) : null,
    minutes: parts.near?.minutes ?? null,
    by_road: parts.near?.byRoad ?? false,
    asked_for_you: o.wantedProId === pro.id,
    customer: theirs ? { name: o.customerName, phone: HS_BUSY.includes(o.status) ? o.customerPhone : null } : null,
    place: theirs ? { address: o.address, details: o.details, lat: o.lat, lng: o.lng } : { address: null, details: null, ...around(o) },
    offer: parts.mine && parts.mine.status === "open" ? { price: money(v, parts.mine.cents), minutes: parts.mine.minutes, warranty_days: parts.mine.warrantyDays, note: parts.mine.note } : null,
    price: theirs && o.cents !== null ? money(v, o.cents) : null,
    yours: theirs && o.cents !== null ? money(v, o.cents - o.commissionCents) : null,
    payment: o.payment,
    paid: o.paidAt !== null,
    warranty_days: o.warrantyDays,
    warranty_of: o.warrantyOf,
    steps: theirs ? o.steps : [],
    rating: theirs && o.stars !== null ? { stars: o.stars, text: o.review } : null,
    last_message_id: parts.lastMessageId,
  };
}
/** Within about 200 metres. */
const around = (p: { lat: number; lng: number }) => ({ lat: Math.round(p.lat * 500) / 500, lng: Math.round(p.lng * 500) / 500 });

/** A professional's own page, with what only they and the company see. */
export const proMeJson = (p: HsPro, v: HsView) => ({
  ...proSummaryJson(p, v),
  status: p.status,
  reason: p.reason,
  phone: p.phone,
  bio: p.bio,
  works: p.works.map((w) => ({ ...("media" in w ? { id: w.media } : {}), url: pictureUrl(v, w) })),
  documents: p.documents.map((d) => d.name),
  base: { lat: p.lat, lng: p.lng, address: p.address },
  radius_km: p.radiusKm,
  commission_percent: p.commissionPercent ?? v.settings.commissionPercent,
});

export const moneyJson = (m: HsMoney, v: HsView) => ({ id: m.id, kind: m.kind, amount: money(v, m.cents), order_id: m.orderId, note: m.note, at: m.at.toISOString() });
export const amountJson = money;

/** `Config.home_services`. */
export const hsConfigJson = (settings: HsSettings, card: boolean, map: unknown) => ({
  currency: settings.currency,
  phone: settings.phone,
  payment: { cash: settings.payment.cash, card: settings.payment.card && card },
  offer_minutes: settings.offers.minutes,
  warranty_days: settings.warrantyDays,
  joining: { on: settings.joining.on, documents: settings.joining.documents },
  map,
});
