import type { ShowroomBody, ShowroomCondition, ShowroomFuel, ShowroomListing, ShowroomSettings, ShowroomTransmission, ShowroomVehicle } from "../data/types";
import { SHOWROOM_BODIES, SHOWROOM_CONDITIONS, SHOWROOM_FUELS, SHOWROOM_LISTINGS, SHOWROOM_TRANSMISSIONS } from "../data/types";
import { monthlyEstimate } from "./pricing";

/**
 * 260 The showroom's cars in the app: only those shown (`active`) and not
 * sold for long (a sold car stays listed, marked sold, for 14 days), searched
 * and filtered as the design's Search screen has it, and their JSON.
 */

export const SHOWROOM_SORTS = ["newest", "price_asc", "price_desc", "year_desc", "mileage_asc"] as const;
export type ShowroomSort = (typeof SHOWROOM_SORTS)[number];

/** How long a sold car stays in the app, marked sold. */
export const SOLD_SHOWN_DAYS = 14;

export function shownVehicles(all: readonly ShowroomVehicle[], now: Date): ShowroomVehicle[] {
  const soldSince = now.getTime() - SOLD_SHOWN_DAYS * 86_400_000;
  return all.filter((v) => v.active && !(v.status === "sold" && v.updatedAt.getTime() < soldSince));
}

export const vehicleTitle = (v: Pick<ShowroomVehicle, "make" | "model">): string => `${v.make} ${v.model}`.trim();

/** The price the lists sort and filter by: a car for sale's price, a car for rent's daily price. */
const priceOf = (v: ShowroomVehicle): number | null => (v.listing === "sale" ? v.priceCents : v.dailyCents);

export interface ShowroomSearch {
  listing: ShowroomListing | null;
  condition: ShowroomCondition | null;
  makes: string[];
  model: string | null;
  bodies: ShowroomBody[];
  fuels: ShowroomFuel[];
  transmission: ShowroomTransmission | null;
  yearMin: number | null;
  yearMax: number | null;
  priceMin: number | null;
  priceMax: number | null;
  mileageMax: number | null;
  colour: string | null;
  q: string;
  featured: boolean;
  sort: ShowroomSort;
}

const list = (query: URLSearchParams, name: string) =>
  query
    .getAll(name)
    .flatMap((v) => v.split(","))
    .map((v) => v.trim())
    .filter(Boolean);

/** The search from the query string (`listing`, `condition`, `make`, `model`, `body`, `fuel`, `transmission`, `year_min`, …); an error for a value it doesn't know. */
export function parseShowroomSearch(query: URLSearchParams): ShowroomSearch | { error: string } {
  const one = <T extends string>(name: string, allowed: readonly T[]): T | null | { error: string } => {
    const value = query.get(name);
    if (value === null || value === "") return null;
    return allowed.includes(value as T) ? (value as T) : { error: `Unknown ${name}: ${value}.` };
  };
  const num = (name: string, max: number): number | null | { error: string } => {
    const value = query.get(name);
    if (value === null || value === "") return null;
    if (!/^\d{1,15}$/.test(value) || Number(value) > max) return { error: `${name} must be a whole number.` };
    return Number(value);
  };
  const listing = one("listing", SHOWROOM_LISTINGS);
  const condition = one("condition", SHOWROOM_CONDITIONS);
  const transmission = one("transmission", SHOWROOM_TRANSMISSIONS);
  const sort = one("sort", SHOWROOM_SORTS);
  const bodies = list(query, "body");
  const fuels = list(query, "fuel");
  const numbers = { yearMin: num("year_min", 3000), yearMax: num("year_max", 3000), priceMin: num("price_min", Number.MAX_SAFE_INTEGER), priceMax: num("price_max", Number.MAX_SAFE_INTEGER), mileageMax: num("mileage_max", 10_000_000) };
  for (const value of [listing, condition, transmission, sort, ...Object.values(numbers)]) if (value && typeof value === "object") return value;
  const badBody = bodies.find((b) => !(SHOWROOM_BODIES as readonly string[]).includes(b));
  if (badBody) return { error: `Unknown body: ${badBody}.` };
  const badFuel = fuels.find((f) => !(SHOWROOM_FUELS as readonly string[]).includes(f));
  if (badFuel) return { error: `Unknown fuel: ${badFuel}.` };
  return {
    listing: listing as ShowroomListing | null,
    condition: condition as ShowroomCondition | null,
    makes: list(query, "make").map((m) => m.toLowerCase()),
    model: query.get("model")?.trim().toLowerCase() || null,
    bodies: bodies as ShowroomBody[],
    fuels: fuels as ShowroomFuel[],
    transmission: transmission as ShowroomTransmission | null,
    yearMin: numbers.yearMin as number | null,
    yearMax: numbers.yearMax as number | null,
    priceMin: numbers.priceMin as number | null,
    priceMax: numbers.priceMax as number | null,
    mileageMax: numbers.mileageMax as number | null,
    colour: query.get("colour")?.trim().toLowerCase() || null,
    q: (query.get("q") ?? "").trim().toLowerCase().slice(0, 100),
    featured: query.get("featured") === "true" || query.get("featured") === "1",
    sort: (sort as ShowroomSort | null) ?? "newest",
  };
}

export function searchVehicles(all: readonly ShowroomVehicle[], s: ShowroomSearch): ShowroomVehicle[] {
  const words = s.q.split(/\s+/).filter(Boolean);
  const found = all.filter((v) => {
    if (s.listing && v.listing !== s.listing) return false;
    if (s.condition && (v.listing !== "sale" || v.condition !== s.condition)) return false;
    if (s.makes.length && !s.makes.includes(v.make.toLowerCase())) return false;
    if (s.model && v.model.toLowerCase() !== s.model) return false;
    if (s.bodies.length && !s.bodies.includes(v.body)) return false;
    if (s.fuels.length && !s.fuels.includes(v.fuel)) return false;
    if (s.transmission && v.transmission !== s.transmission) return false;
    if (s.yearMin !== null && v.year < s.yearMin) return false;
    if (s.yearMax !== null && v.year > s.yearMax) return false;
    const price = priceOf(v);
    if (s.priceMin !== null && (price === null || price < s.priceMin)) return false;
    if (s.priceMax !== null && (price === null || price > s.priceMax)) return false;
    if (s.mileageMax !== null && v.mileageKm > s.mileageMax) return false;
    if (s.colour && (v.colour ?? "").toLowerCase() !== s.colour) return false;
    if (s.featured && !v.featured) return false;
    if (words.length) {
      const text = [v.make, v.model, v.trim, String(v.year), v.reference, v.colour].filter(Boolean).join(" ").toLowerCase();
      if (!words.every((w) => text.includes(w))) return false;
    }
    return true;
  });
  const by: Record<ShowroomSort, (a: ShowroomVehicle, b: ShowroomVehicle) => number> = {
    newest: (a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id,
    price_asc: (a, b) => (priceOf(a) ?? Infinity) - (priceOf(b) ?? Infinity) || a.id - b.id,
    price_desc: (a, b) => (priceOf(b) ?? -1) - (priceOf(a) ?? -1) || a.id - b.id,
    year_desc: (a, b) => b.year - a.year || a.id - b.id,
    mileage_asc: (a, b) => a.mileageKm - b.mileageKm || a.id - b.id,
  };
  // Cars still available come before reserved and sold ones, whatever the order.
  const rank = (v: ShowroomVehicle) => (v.status === "available" ? 0 : v.status === "reserved" ? 1 : 2);
  return found.sort((a, b) => rank(a) - rank(b) || by[s.sort](a, b));
}

const counted = <T extends string>(values: T[]): { id: T; count: number }[] => {
  const counts = new Map<T, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
};

const range = (values: number[]) => (values.length ? { min: Math.min(...values), max: Math.max(...values) } : null);

/** The filters' choices with their counts, from the cars shown (one kind of listing when asked). */
export function showroomFilters(all: readonly ShowroomVehicle[], listing: ShowroomListing | null) {
  const cars = listing ? all.filter((v) => v.listing === listing) : [...all];
  const makes = new Map<string, { name: string; count: number; models: Map<string, number> }>();
  for (const v of cars) {
    const key = v.make.toLowerCase();
    const make = makes.get(key) ?? { name: v.make, count: 0, models: new Map() };
    make.count++;
    make.models.set(v.model, (make.models.get(v.model) ?? 0) + 1);
    makes.set(key, make);
  }
  const sale = cars.filter((v) => v.listing === "sale");
  const rent = cars.filter((v) => v.listing === "rent");
  return {
    counts: { new: all.filter((v) => v.listing === "sale" && v.condition === "new").length, used: all.filter((v) => v.listing === "sale" && v.condition === "used").length, rent: all.filter((v) => v.listing === "rent").length },
    makes: [...makes.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .map((m) => ({ name: m.name, count: m.count, models: [...m.models].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)) })),
    bodies: counted(cars.map((v) => v.body)),
    fuels: counted(cars.map((v) => v.fuel)),
    transmissions: counted(cars.map((v) => v.transmission)),
    colours: counted(cars.map((v) => v.colour).filter((c): c is string => Boolean(c))),
    years: range(cars.map((v) => v.year)),
    price: range(sale.map((v) => v.priceCents).filter((p): p is number => p !== null)),
    daily: range(rent.map((v) => v.dailyCents).filter((p): p is number => p !== null)),
    mileage_max: cars.length ? Math.max(...cars.map((v) => v.mileageKm)) : null,
    sorts: [...SHOWROOM_SORTS],
  };
}

/** Cars like this one: the same listing, then the same make or body, nearest in price. */
export function similarVehicles(vehicle: ShowroomVehicle, all: readonly ShowroomVehicle[], max = 6): ShowroomVehicle[] {
  const price = priceOf(vehicle) ?? 0;
  return all
    .filter((v) => v.id !== vehicle.id && v.listing === vehicle.listing && v.status !== "sold" && (v.make === vehicle.make || v.body === vehicle.body))
    .sort((a, b) => Math.abs((priceOf(a) ?? 0) - price) - Math.abs((priceOf(b) ?? 0) - price) || a.id - b.id)
    .slice(0, max);
}

export interface ShowroomJsonContext {
  assetUrl: (assetId: string) => string;
  currency: string;
  saved: ReadonlySet<number>;
}

export function vehicleSummaryJson(v: ShowroomVehicle, ctx: ShowroomJsonContext) {
  return {
    id: v.id,
    listing: v.listing,
    condition: v.condition,
    title: vehicleTitle(v),
    make: v.make,
    model: v.model,
    year: v.year,
    trim: v.trim,
    body: v.body,
    fuel: v.fuel,
    transmission: v.transmission,
    mileage_km: v.mileageKm,
    colour: v.colour,
    reference: v.reference,
    currency: ctx.currency,
    price_cents: v.listing === "sale" ? v.priceCents : null,
    negotiable: v.listing === "sale" && v.negotiable,
    daily_cents: v.listing === "rent" ? v.dailyCents : null,
    weekly_cents: v.listing === "rent" ? v.weeklyCents : null,
    photo: v.photos[0] ? ctx.assetUrl(v.photos[0]) : null,
    status: v.status,
    featured: v.featured,
    saved: ctx.saved.has(v.id),
  };
}

/** A car's page: everything but the chassis number, what can be done with it, and cars like it. */
export function vehicleDetailJson(v: ShowroomVehicle, similar: readonly ShowroomVehicle[], settings: ShowroomSettings, ctx: ShowroomJsonContext, can: { rent: boolean }) {
  const f = settings.finance;
  const finance =
    v.listing === "sale" && f.on && v.priceCents && v.status !== "sold"
      ? {
          rate_percent: f.ratePercent,
          down_percent: f.downPercent,
          down_cents: Math.round((v.priceCents * f.downPercent) / 100),
          months: f.months.map((months) => ({ months, monthly_cents: monthlyEstimate(v.priceCents!, f.downPercent, f.ratePercent, months) })),
        }
      : null;
  return {
    ...vehicleSummaryJson(v, ctx),
    photos: v.photos.map(ctx.assetUrl),
    description: v.description,
    features: v.features,
    engine: v.engine,
    horsepower: v.horsepower,
    seats: v.seats,
    doors: v.doors,
    drive: v.drive,
    inspection: v.condition === "used" && v.inspection ? { score: v.inspection.score, date: v.inspection.date, notes: v.inspection.notes, parts: v.inspection.parts } : null,
    warranty_months: v.warrantyMonths,
    finance,
    can: {
      inquire: settings.inquiries,
      test_drive: v.listing === "sale" && settings.testDrives.on && v.status !== "sold",
      rent: v.listing === "rent" && can.rent && v.status === "available",
    },
    similar: similar.map((s) => vehicleSummaryJson(s, ctx)),
  };
}

/** A car as a booking keeps it. */
export const bookedVehicle = (v: ShowroomVehicle) => ({ make: v.make, model: v.model, year: v.year, photo: v.photos[0] ?? null });

export const bookedVehicleJson = (id: number | null, b: { make: string; model: string; year: number; photo: string | null }, assetUrl: (id: string) => string) => ({
  id,
  title: `${b.make} ${b.model}`.trim(),
  make: b.make,
  model: b.model,
  year: b.year,
  photo: b.photo ? assetUrl(b.photo) : null,
});
