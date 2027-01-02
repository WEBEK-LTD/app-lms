import { DEFAULT_ZONE } from "../analytics/zone";
import type { App } from "../data/types";
import type { HsSettings } from "./types";

export const DEFAULT_HS_SETTINGS: HsSettings = {
  currency: "USD",
  timeZone: DEFAULT_ZONE,
  phone: null,
  areas: [],
  offers: { minutes: 30, most: 5 },
  commissionPercent: 10,
  warrantyDays: 14,
  payment: { cash: true, card: false },
  joining: { on: true, documents: [] },
};

/** Before the company saves its own: the currency and time zone of the owner's country, as the project started with. */
export function startingHsSettings(app: Pick<App, "catalogSettings">, timeZone: string): HsSettings {
  return { ...DEFAULT_HS_SETTINGS, currency: app.catalogSettings?.currency ?? DEFAULT_HS_SETTINGS.currency, timeZone };
}
