import type { CatalogCurrency } from "../data/types";

/**
 * 331 Home services (a Studio project type): the company's services, the
 * professionals who do them and where they are, what customers ask for, the
 * prices professionals offer for it, and the money between them.
 */

/** A text in the app's languages; the company's own words are `text`. */
export interface HsText {
  text: string;
  in?: Partial<Record<string, string>>;
}

/** A city or district the company works in: a circle on the map. */
export interface HsArea {
  id: string;
  name: HsText;
  lat: number;
  lng: number;
  radiusKm: number;
}

export interface HsSettings {
  currency: CatalogCurrency;
  timeZone: string;
  /** The company's number, for a customer who needs help. */
  phone: string | null;
  /** Where it works; none: everywhere a professional goes. */
  areas: HsArea[];
  offers: {
    /** How long a request waits for prices (5–1,440). */
    minutes: number;
    /** The most prices a request gets (1–10). */
    most: number;
  };
  /** The company's share of every job, in percent (0–50); a professional may have their own. */
  commissionPercent: number;
  /** What a professional's price starts with. */
  warrantyDays: number;
  payment: { cash: boolean; card: boolean };
  /** People may apply to work with the company from the app. */
  joining: { on: boolean; documents: string[] };
}

export interface HsServiceData {
  name: HsText;
  /** Who does it: "Plumber". */
  job: HsText;
  /** Of the app's own pictures (`assets`), or a sample's file under public/. */
  image: HsPicture | null;
  /** What people usually ask for; one of them is chosen in the app. */
  problems: HsText[];
}
export interface HsService extends HsServiceData {
  id: number;
  appId: string;
  active: boolean;
  position: number;
  sample: boolean;
}
export type HsServiceInput = Omit<HsService, "id">;

/** A picture: an asset uploaded in the dashboard, a file sent from the app (Media), or a sample of Yallapp's. */
export type HsPicture = { asset: string } | { media: string } | { path: string };

export const HS_PRO_STATUSES = ["waiting", "active", "paused", "refused"] as const;
/** Waiting: applied, for the company to check. Paused: by the company. */
export type HsProStatus = (typeof HS_PRO_STATUSES)[number];

export interface HsProData {
  bio: string | null;
  photo: HsPicture | null;
  /** Earlier work, shown on their page. */
  works: HsPicture[];
  /** Identity papers: only the company sees them. */
  documents: { name: string; file: HsPicture }[];
  address: string | null;
  /** Their own share to the company, in percent; null: the company's usual. */
  commissionPercent: number | null;
  /** Why the company refused them. */
  reason: string | null;
}
export interface HsPro extends HsProData {
  id: number;
  appId: string;
  /** Their account in the app (`hosted_users.id`): by the number they sign in with. */
  userId: number | null;
  name: string;
  /** E.164. */
  phone: string | null;
  status: HsProStatus;
  online: boolean;
  services: number[];
  /** Where they work from. */
  lat: number;
  lng: number;
  /** How far they go. */
  radiusKm: number;
  /** Where they are while on the way; forgotten after the job. */
  liveLat: number | null;
  liveLng: number | null;
  liveAt: Date | null;
  starsSum: number;
  starsCount: number;
  jobs: number;
  sample: boolean;
  createdAt: Date;
}
export type HsProInput = Omit<HsPro, "id" | "createdAt" | "liveLat" | "liveLng" | "liveAt" | "starsSum" | "starsCount" | "jobs"> & Partial<Pick<HsPro, "starsSum" | "starsCount" | "jobs">>;
export type HsProPatch = Partial<Omit<HsPro, "id" | "appId" | "createdAt" | "starsSum" | "starsCount" | "jobs">>;

export const HS_ORDER_STATUSES = ["open", "chosen", "on_the_way", "arrived", "working", "done", "cancelled", "expired"] as const;
export type HsOrderStatus = (typeof HS_ORDER_STATUSES)[number];
/** A professional has it and it isn't over. */
export const HS_BUSY: readonly HsOrderStatus[] = ["chosen", "on_the_way", "arrived", "working"];
export const HS_LIVE: readonly HsOrderStatus[] = ["open", ...HS_BUSY];

export type HsPayment = "cash" | "card";

export interface HsOrderData {
  problem: string;
  note: string | null;
  photos: HsPicture[];
  address: string;
  details: string | null;
  customerName: string;
  customerPhone: string | null;
  /** The professional they asked for by name. */
  wantedProId: number | null;
  /** Professionals who passed on it. */
  passed: number[];
  steps: { status: HsOrderStatus; at: string }[];
  warrantyDays: number;
  commissionCents: number;
  review: string | null;
  cancelledBy: "customer" | "pro" | "company" | null;
  lang: string | null;
}
export interface HsOrder extends HsOrderData {
  id: number;
  appId: string;
  userId: number | null;
  serviceId: number;
  status: HsOrderStatus;
  proId: number | null;
  /** When they want it; null: as soon as possible. */
  at: Date | null;
  lat: number;
  lng: number;
  /** No more prices from then. */
  expiresAt: Date;
  /** The price agreed. */
  cents: number | null;
  payment: HsPayment;
  paidAt: Date | null;
  doneAt: Date | null;
  warrantyUntil: Date | null;
  /** The job it repairs again, free, under its warranty. */
  warrantyOf: number | null;
  stars: number | null;
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type HsOrderInput = Omit<HsOrder, "id" | "createdAt" | "updatedAt">;
export type HsOrderPatch = Partial<Omit<HsOrder, "id" | "appId" | "createdAt" | "updatedAt">>;

export const HS_OFFER_STATUSES = ["open", "chosen", "lost", "withdrawn"] as const;
export type HsOfferStatus = (typeof HS_OFFER_STATUSES)[number];
export interface HsOffer {
  id: number;
  appId: string;
  orderId: number;
  proId: number;
  cents: number;
  /** In how many minutes they can be there. */
  minutes: number;
  warrantyDays: number;
  note: string | null;
  status: HsOfferStatus;
  createdAt: Date;
  updatedAt: Date;
}
export type HsOfferInput = Pick<HsOffer, "appId" | "orderId" | "proId" | "cents" | "minutes" | "warrantyDays" | "note">;

export interface HsMessage {
  id: number;
  appId: string;
  orderId: number;
  from: "customer" | "pro";
  text: string;
  at: Date;
}

export const HS_COMPLAINT_STATUSES = ["open", "answered", "closed"] as const;
export type HsComplaintStatus = (typeof HS_COMPLAINT_STATUSES)[number];
export interface HsComplaint {
  id: number;
  appId: string;
  orderId: number;
  userId: number | null;
  text: string;
  photos: HsPicture[];
  status: HsComplaintStatus;
  reply: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Job: a professional's part of a card job (+), or the company's share of a cash job they collected (−). Payout: what the company gave (−) or took (+). */
export type HsMoneyKind = "job" | "payout" | "adjust";
export interface HsMoney {
  id: number;
  appId: string;
  proId: number;
  orderId: number | null;
  kind: HsMoneyKind;
  cents: number;
  note: string | null;
  at: Date;
}

export const HS_LIMITS = {
  services: 60,
  pros: 5000,
  works: 12,
  documents: 6,
  photos: 5,
  /** Open requests a customer may have at once. */
  openPerCustomer: 3,
  messages: 300,
} as const;
