import { DEFAULT_ZONE, isTimeZone } from "../analytics/zone";
import { CATALOG_CURRENCIES } from "../catalog/money";
import type { App, ShowroomSettings } from "../data/types";
import { SHOWROOM_DEPOSIT_KINDS, SHOWROOM_PAYMENT_MODES, SHOWROOM_SECURITY_MODES } from "../data/types";
import { hasFeature, type PlanInfo } from "../plans";

/**
 * 260 The car showroom (a Studio project of the type `car_showroom`): one
 * showroom that sells new and used cars and rents cars. Buying is by
 * contact (an inquiry, a quote request, a test drive); only rentals are paid
 * in the app, on the showroom's own payment page. The showroom sets every
 * amount; Yallapp sets none.
 */

export const DEFAULT_SHOWROOM_SETTINGS: ShowroomSettings = {
  currency: "USD",
  name: null,
  address: null,
  city: null,
  lat: null,
  lng: null,
  phone: null,
  whatsapp: null,
  email: null,
  timeZone: DEFAULT_ZONE,
  opens: "09:00",
  closes: "21:00",
  closedDays: [],
  inquiries: true,
  testDrives: { on: true, minutes: 30, daysAhead: 14, note: null },
  sellYourCar: { on: true, note: null },
  rentals: {
    on: true,
    paymentMode: "full",
    depositKind: "percent",
    depositPercent: 20,
    depositCents: 0,
    securityMode: "none",
    securityCents: 0,
    securityReturnDays: 7,
    minDays: 1,
    maxDays: 30,
    daysAhead: 180,
    insurancePerDayCents: 0,
    deliveryCents: null,
    cancelHours: 24,
    terms: null,
  },
  finance: { on: false, ratePercent: 0, downPercent: 20, months: [24, 36, 48, 60] },
};

/** How many of each a showroom may have. */
export const SHOWROOM_LIMITS = { vehicles: 2000, photos: 30, features: 40, inspectionParts: 12, sellPhotos: 12, openPerPerson: 20 } as const;

/** How long a rental waiting for the app's payment holds its car. */
export const HOLD_MINUTES = 30;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isClock = (value: unknown): value is string => typeof value === "string" && TIME.test(value);
const whole = (value: unknown, min: number, max: number, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback);
const oneOf = <T extends string>(list: readonly T[], value: unknown, fallback: T): T => (list.includes(value as T) ? (value as T) : fallback);

/** The saved settings with every field there and in range. The time zone: the showroom's, else the app's, else Europe/Istanbul. */
export function showroomSettingsOf(saved: Partial<ShowroomSettings> | null | undefined, app?: Pick<App, "timeZone"> | null): ShowroomSettings {
  const d = DEFAULT_SHOWROOM_SETTINGS;
  const s = { ...d, ...(saved ?? {}) };
  const r = { ...d.rentals, ...(saved?.rentals ?? {}) };
  const t = { ...d.testDrives, ...(saved?.testDrives ?? {}) };
  const f = { ...d.finance, ...(saved?.finance ?? {}) };
  const opens = isClock(s.opens) ? s.opens : d.opens;
  const closes = isClock(s.closes) && s.closes > opens ? s.closes : d.closes > opens ? d.closes : "23:59";
  const minDays = whole(r.minDays, 1, 365, 1);
  return {
    ...s,
    currency: CATALOG_CURRENCIES.includes(s.currency) ? s.currency : "USD",
    timeZone: isTimeZone(saved?.timeZone) ? saved!.timeZone : isTimeZone(app?.timeZone) ? app!.timeZone! : DEFAULT_ZONE,
    opens,
    closes,
    closedDays: [...new Set((Array.isArray(s.closedDays) ? s.closedDays : []).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))].sort(),
    inquiries: s.inquiries !== false,
    testDrives: { on: t.on !== false, minutes: whole(t.minutes, 15, 180, 30), daysAhead: whole(t.daysAhead, 1, 60, 14), note: t.note ?? null },
    sellYourCar: { on: s.sellYourCar?.on !== false, note: s.sellYourCar?.note ?? null },
    rentals: {
      ...r,
      on: r.on !== false,
      paymentMode: oneOf(SHOWROOM_PAYMENT_MODES, r.paymentMode, "full"),
      depositKind: oneOf(SHOWROOM_DEPOSIT_KINDS, r.depositKind, "percent"),
      depositPercent: whole(r.depositPercent, 1, 99, 20),
      depositCents: whole(r.depositCents, 0, Number.MAX_SAFE_INTEGER, 0),
      securityMode: oneOf(SHOWROOM_SECURITY_MODES, r.securityMode, "none"),
      securityCents: whole(r.securityCents, 0, Number.MAX_SAFE_INTEGER, 0),
      securityReturnDays: whole(r.securityReturnDays, 0, 60, 7),
      minDays,
      maxDays: whole(r.maxDays, minDays, 365, Math.max(minDays, 30)),
      daysAhead: whole(r.daysAhead, 1, 730, 180),
      insurancePerDayCents: whole(r.insurancePerDayCents, 0, Number.MAX_SAFE_INTEGER, 0),
      deliveryCents: r.deliveryCents === null || r.deliveryCents === undefined ? null : whole(r.deliveryCents, 0, Number.MAX_SAFE_INTEGER, 0),
      cancelHours: whole(r.cancelHours, 0, 720, 24),
      terms: r.terms ?? null,
    },
    finance: {
      on: f.on === true,
      ratePercent: typeof f.ratePercent === "number" && Number.isFinite(f.ratePercent) ? Math.min(50, Math.max(0, Math.round(f.ratePercent * 100) / 100)) : 0,
      downPercent: whole(f.downPercent, 0, 90, 20),
      months: [...new Set((Array.isArray(f.months) ? f.months : d.finance.months).filter((m) => Number.isInteger(m) && m >= 6 && m <= 120))].sort((a, b) => a - b).slice(0, 6),
    },
  };
}

/** Whether the app is a car showroom project. */
export const isShowroomApp = (app: Pick<App, "connector"> | null | undefined): app is App => app?.connector?.kind === "showroom";

/** Whether the app is a showroom whose plan has the car showroom (Yallapp's own demo apps always do). */
export function showroomOn(app: Pick<App, "connector" | "demo">, plan: PlanInfo | null | undefined): boolean {
  return isShowroomApp(app) && (plan === undefined || (plan !== null && hasFeature(plan, "car_showroom")) || app.demo === true);
}

/**
 * Whether the security deposit is asked at all: an amount and a mode other
 * than none. A mode left on "online" or "showroom" with no amount asks none.
 */
export const securityAsked = (r: ShowroomSettings["rentals"]): boolean => r.securityMode !== "none" && r.securityCents > 0;

/** `Config.showroom`: what the app shows and offers. `payInApp`: the showroom can take cards now. */
export function showroomConfig(settings: ShowroomSettings, payInApp: boolean) {
  const r = settings.rentals;
  return {
    currency: settings.currency,
    showroom: {
      name: settings.name,
      address: settings.address,
      city: settings.city,
      lat: settings.lat,
      lng: settings.lng,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
      email: settings.email,
      opens: settings.opens,
      closes: settings.closes,
      closed_days: settings.closedDays,
      time_zone: settings.timeZone,
    },
    inquiries: settings.inquiries,
    test_drives: settings.testDrives.on ? { minutes: settings.testDrives.minutes, days_ahead: settings.testDrives.daysAhead, note: settings.testDrives.note } : null,
    sell_your_car: settings.sellYourCar.on ? { note: settings.sellYourCar.note, max_photos: SHOWROOM_LIMITS.sellPhotos } : null,
    // Rentals are offered only when the showroom can take the app's payment.
    rentals:
      r.on && payInApp
        ? {
            payment_mode: r.paymentMode,
            deposit: r.paymentMode === "deposit" ? (r.depositKind === "percent" ? { kind: "percent", percent: r.depositPercent, cents: null } : { kind: "fixed", percent: null, cents: r.depositCents }) : null,
            security: securityAsked(r) ? { mode: r.securityMode, cents: r.securityCents, return_days: r.securityReturnDays } : null,
            min_days: r.minDays,
            max_days: r.maxDays,
            days_ahead: r.daysAhead,
            insurance_per_day_cents: r.insurancePerDayCents > 0 ? r.insurancePerDayCents : null,
            delivery_cents: r.deliveryCents,
            cancel_hours: r.cancelHours,
            terms: r.terms,
          }
        : null,
    finance: settings.finance.on ? { rate_percent: settings.finance.ratePercent, down_percent: settings.finance.downPercent, months: settings.finance.months } : null,
  };
}
