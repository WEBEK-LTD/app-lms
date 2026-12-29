import { DEFAULT_ZONE } from "../analytics/zone";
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
