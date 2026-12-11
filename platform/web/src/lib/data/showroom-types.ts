// 260 The car showroom (a Studio project type): one showroom's cars for sale and for rent. Re-exported from ./types.

import type { CatalogCurrency } from "./types";

/** For sale (new or used) or for rent. */
export const SHOWROOM_LISTINGS = ["sale", "rent"] as const;
export type ShowroomListing = (typeof SHOWROOM_LISTINGS)[number];
export const SHOWROOM_CONDITIONS = ["new", "used"] as const;
export type ShowroomCondition = (typeof SHOWROOM_CONDITIONS)[number];
export const SHOWROOM_BODIES = ["sedan", "suv", "hatchback", "coupe", "convertible", "pickup", "van", "wagon", "minivan", "sports", "classic"] as const;
export type ShowroomBody = (typeof SHOWROOM_BODIES)[number];
export const SHOWROOM_FUELS = ["petrol", "diesel", "hybrid", "plugin_hybrid", "electric", "lpg"] as const;
export type ShowroomFuel = (typeof SHOWROOM_FUELS)[number];
export const SHOWROOM_TRANSMISSIONS = ["automatic", "manual"] as const;
export type ShowroomTransmission = (typeof SHOWROOM_TRANSMISSIONS)[number];
export const SHOWROOM_DRIVES = ["fwd", "rwd", "awd"] as const;
export type ShowroomDrive = (typeof SHOWROOM_DRIVES)[number];
/** A car's place in the showroom: a car for sale is available, reserved or sold; a car for rent is available or rented (off the road). */
export const SHOWROOM_VEHICLE_STATUSES = ["available", "reserved", "sold", "rented"] as const;
export type ShowroomVehicleStatus = (typeof SHOWROOM_VEHICLE_STATUSES)[number];

/** How a rental is paid in the app: all of it, or a deposit now and the rest at pick-up. */
export const SHOWROOM_PAYMENT_MODES = ["full", "deposit"] as const;
export type ShowroomPaymentMode = (typeof SHOWROOM_PAYMENT_MODES)[number];
/** The rental deposit: a percent of the rental's total or a fixed amount. */
export const SHOWROOM_DEPOSIT_KINDS = ["percent", "fixed"] as const;
export type ShowroomDepositKind = (typeof SHOWROOM_DEPOSIT_KINDS)[number];
/** The refundable security deposit: paid in the app with the booking, taken at the showroom on pick-up, or none. */
export const SHOWROOM_SECURITY_MODES = ["online", "showroom", "none"] as const;
export type ShowroomSecurityMode = (typeof SHOWROOM_SECURITY_MODES)[number];

/** The showroom's settings (showroom_settings). Every amount is the showroom's own; Yallapp sets none. */
export interface ShowroomSettings {
  currency: CatalogCurrency;
  /** The one showroom: where it is and how to reach it. */
  name: string | null;
  address: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  /** IANA: the pick-up days and the test-drive times are the showroom's in it. */
  timeZone: string;
  /** Open hours ("09:00" to "21:00") and the weekdays it is closed (0 Sunday … 6 Saturday): pick-ups, returns and test drives fall in them. */
  opens: string;
  closes: string;
  closedDays: number[];
  /** Messages about a car from the app (inquiries and quote requests). */
  inquiries: boolean;
  testDrives: {
    on: boolean;
    /** How long one takes, in minutes (30). */
    minutes: number;
    /** How many days ahead a slot may be asked (14). */
    daysAhead: number;
    /** Shown on the booking screen ("Bring a valid driving licence"). */
    note: string | null;
  };
  sellYourCar: { on: boolean; note: string | null };
  rentals: {
    on: boolean;
    paymentMode: ShowroomPaymentMode;
    depositKind: ShowroomDepositKind;
    /** 1–99, with `depositKind` percent. */
    depositPercent: number;
    /** With `depositKind` fixed, in minor units; never more than the rental's total. */
    depositCents: number;
    securityMode: ShowroomSecurityMode;
    /** The refundable security deposit, in minor units (0 with mode none). */
    securityCents: number;
    /** Days after the return within which the security deposit is given back (shown to the customer). */
    securityReturnDays: number;
    minDays: number;
    maxDays: number;
    /** How many days ahead a rental may start. */
    daysAhead: number;
    /** Full insurance offered per day (0: none offered). */
    insurancePerDayCents: number;
    /** Bringing the car to the customer (null: pick-up at the showroom only). */
    deliveryCents: number | null;
    /** The customer may cancel in the app until this many hours before the pick-up (0: until the pick-up). */
    cancelHours: number;
    /** The rental's terms, shown before paying. */
    terms: string | null;
  };
  /** The monthly instalment estimate on a car for sale (not a finance offer). */
  finance: { on: boolean; ratePercent: number; downPercent: number; months: number[] };
  /** Templates = demos: the sample cars were added once (lib/samples). */
  samplesAdded?: boolean;
}

export interface ShowroomInspection {
  /** 0–100. */
  score: number;
  /** YYYY-MM-DD. */
  date: string | null;
  notes: string | null;
  /** The parts checked, each 0–100 ("Body and paint": 100). */
  parts: { name: string; score: number }[];
}

export interface ShowroomVehicle {
  id: number;
  appId: string;
  listing: ShowroomListing;
  condition: ShowroomCondition;
  make: string;
  model: string;
  year: number;
  trim: string | null;
  body: ShowroomBody;
  fuel: ShowroomFuel;
  transmission: ShowroomTransmission;
  drive: ShowroomDrive | null;
  mileageKm: number;
  colour: string | null;
  engine: string | null;
  horsepower: number | null;
  seats: number | null;
  doors: number | null;
  /** The showroom's own stock number, shown ("D-2291"). */
  reference: string | null;
  /** The chassis number: the dashboard's only, never in the app. */
  vin: string | null;
  /** A car for sale's price, in minor units. */
  priceCents: number | null;
  negotiable: boolean;
  /** A car for rent's price per day, and for a whole week when cheaper (null: seven days). */
  dailyCents: number | null;
  weeklyCents: number | null;
  description: string | null;
  /** Asset IDs, the first is the cover. */
  photos: string[];
  features: string[];
  /** A used car's inspection at the showroom. */
  inspection: ShowroomInspection | null;
  warrantyMonths: number | null;
  status: ShowroomVehicleStatus;
  featured: boolean;
  /** Shown in the app. */
  active: boolean;
  position: number;
  /** A sample entry. */
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type ShowroomVehicleInput = Omit<ShowroomVehicle, "id" | "createdAt" | "updatedAt">;

/** Waiting for the app's payment (held for HOLD_MINUTES), confirmed, with the customer, back, or cancelled. */
export const SHOWROOM_RENTAL_STATUSES = ["awaiting_payment", "confirmed", "picked_up", "returned", "cancelled"] as const;
export type ShowroomRentalStatus = (typeof SHOWROOM_RENTAL_STATUSES)[number];
/** The rental's money: nothing paid, the deposit paid in the app, all paid, a refund owed or refunded. */
export const SHOWROOM_PAYMENT_STATUSES = ["unpaid", "deposit_paid", "paid", "refund_due", "refunded"] as const;
export type ShowroomPaymentStatus = (typeof SHOWROOM_PAYMENT_STATUSES)[number];
/** The security deposit: none asked, owed, held by the showroom, owed back, or given back. */
export const SHOWROOM_SECURITY_STATUSES = ["none", "due", "held", "return_due", "returned"] as const;
export type ShowroomSecurityStatus = (typeof SHOWROOM_SECURITY_STATUSES)[number];

/** A rental's price as it was booked; every amount in minor units. */
export interface ShowroomRentalPrice {
  days: number;
  dailyCents: number;
  /** Whole weeks at the weekly price, and the days left at the daily price. */
  weeks: number;
  rentCents: number;
  insuranceCents: number;
  deliveryCents: number;
  /** The rental's total: rent + insurance + delivery. */
  totalCents: number;
  paymentMode: ShowroomPaymentMode;
  /** Of the total: paid in the app, and at pick-up. */
  payNowCents: number;
  atPickupCents: number;
  securityMode: ShowroomSecurityMode;
  securityCents: number;
  /** What the app asks now: payNow + the security deposit when it is paid online. */
  dueNowCents: number;
}

export interface ShowroomRental {
  id: number;
  appId: string;
  vehicleId: number;
  userId: number | null;
  /** "R-4K7Q2D". */
  reference: string;
  status: ShowroomRentalStatus;
  /** YYYY-MM-DD; the car is the customer's from the pick-up day up to (not including) the return day. */
  pickupDate: string;
  returnDate: string;
  /** "10:00", in the showroom's hours. */
  pickupTime: string;
  /** Brought to the customer (with the address), or picked up at the showroom. */
  delivery: { address: string } | null;
  insurance: boolean;
  contact: { name: string; phone: string | null; email: string | null };
  note: string | null;
  /** The car as booked (it may be edited or deleted later). */
  vehicle: { make: string; model: string; year: number; photo: string | null };
  currency: CatalogCurrency;
  price: ShowroomRentalPrice;
  /** What the customer paid in the app and at the showroom, and what is owed back. */
  paidCents: number;
  refundCents: number;
  paymentStatus: ShowroomPaymentStatus;
  securityStatus: ShowroomSecurityStatus;
  /** The open pay link's order. */
  orderId: number | null;
  holdUntil: Date | null;
  cancellation: { at: string; by: "customer" | "showroom" | "unpaid"; reason: string | null } | null;
  /** What happened, oldest first ("Paid 348.00 SAR online"). */
  changes: { at: string; what: string }[];
  /** The customer's language when booking. */
  lang: string | null;
  sample: boolean;
  createdAt: Date;
  updatedAt: Date;
}
export type ShowroomRentalInput = Omit<ShowroomRental, "id">;
export type ShowroomRentalPatch = Partial<Omit<ShowroomRental, "id" | "appId" | "createdAt" | "updatedAt">>;

export const SHOWROOM_TEST_DRIVE_STATUSES = ["requested", "confirmed", "completed", "cancelled"] as const;
export type ShowroomTestDriveStatus = (typeof SHOWROOM_TEST_DRIVE_STATUSES)[number];

export interface ShowroomTestDrive {
  id: number;
  appId: string;
  vehicleId: number;
  userId: number | null;
  status: ShowroomTestDriveStatus;
  startsAt: Date;
  minutes: number;
  contact: { name: string; phone: string | null; email: string | null };
  note: string | null;
  vehicle: { make: string; model: string; year: number; photo: string | null };
  /** The showroom's word to the customer (a changed time, a reason to cancel). */
  reply: string | null;
  lang: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export type ShowroomTestDriveInput = Omit<ShowroomTestDrive, "id">;

export const SHOWROOM_SELL_STATUSES = ["new", "contacted", "offer_made", "bought", "declined"] as const;
export type ShowroomSellStatus = (typeof SHOWROOM_SELL_STATUSES)[number];

/** "Sell your car": a customer's car offered to the showroom. */
export interface ShowroomSellRequest {
  id: number;
  appId: string;
  userId: number | null;
  status: ShowroomSellStatus;
  make: string;
  model: string;
  year: number;
  trim: string | null;
  mileageKm: number;
  fuel: ShowroomFuel | null;
  transmission: ShowroomTransmission | null;
  colour: string | null;
  /** What the customer asks; null: an offer is asked. */
  askingCents: number | null;
  currency: CatalogCurrency;
  notes: string | null;
  /** Media library file IDs sent from the app (`/showroom/uploads`). */
  photos: string[];
  contact: { name: string; phone: string | null; email: string | null };
  /** The showroom's offer and word to the customer. */
  offerCents: number | null;
  reply: string | null;
  lang: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export type ShowroomSellRequestInput = Omit<ShowroomSellRequest, "id">;

export const SHOWROOM_INQUIRY_KINDS = ["question", "quote", "call_back"] as const;
export type ShowroomInquiryKind = (typeof SHOWROOM_INQUIRY_KINDS)[number];
export const SHOWROOM_INQUIRY_STATUSES = ["new", "answered", "closed"] as const;
export type ShowroomInquiryStatus = (typeof SHOWROOM_INQUIRY_STATUSES)[number];

/** A question, a quote request or a call-back asked about a car (or the showroom). */
export interface ShowroomInquiry {
  id: number;
  appId: string;
  vehicleId: number | null;
  userId: number | null;
  kind: ShowroomInquiryKind;
  status: ShowroomInquiryStatus;
  message: string;
  contact: { name: string; phone: string | null; email: string | null };
  vehicle: { make: string; model: string; year: number; photo: string | null } | null;
  reply: string | null;
  repliedAt: string | null;
  lang: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export type ShowroomInquiryInput = Omit<ShowroomInquiry, "id">;

/** The dashboard's and the app's lists: newest first, a page at a time. */
export interface ShowroomQuery<S extends string> {
  appId: string;
  userId?: number;
  vehicleId?: number;
  statuses?: S[];
  /** The rental's reference or the contact's name or phone. */
  search?: string;
  page: number;
  perPage: number;
}
