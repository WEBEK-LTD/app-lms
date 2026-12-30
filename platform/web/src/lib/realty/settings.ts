import { DEFAULT_ZONE } from "../analytics/zone";
import type { App } from "../data/types";
import type { RealtyProjectData, RealtySettings } from "./types";

export const DEFAULT_REALTY_SETTINGS: RealtySettings = {
  currency: "USD",
  name: null,
  address: null,
  city: null,
  phone: null,
  whatsapp: null,
  email: null,
  timeZone: DEFAULT_ZONE,
  areaUnit: "m2",
  leads: { assign: "turns", agents: [], lateMinutes: 30 },
  viewings: { on: true, opens: "10:00", closes: "18:00", closedDays: [5], minutes: 60, atOnce: 3, daysAhead: 21 },
  contracts: { terms: null, commissionPercent: 2.5 },
};

export const EMPTY_PROJECT: RealtyProjectData = {
  city: null,
  address: null,
  lat: null,
  lng: null,
  handover: null,
  description: null,
  features: [],
  photos: [],
  video: null,
  plan: null,
  view: "photos",
  picture: null,
  bands: null,
  price: null,
};

/** Before the office saves its own: the currency and time zone of the owner's country, as the project started with. */
export function startingSettings(app: Pick<App, "catalogSettings">, timeZone: string): RealtySettings {
  return { ...DEFAULT_REALTY_SETTINGS, currency: app.catalogSettings?.currency ?? DEFAULT_REALTY_SETTINGS.currency, timeZone };
}
