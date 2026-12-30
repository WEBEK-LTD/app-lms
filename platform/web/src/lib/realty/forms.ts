import { z } from "zod";
import { isTimeZone } from "../analytics/zone";
import { CATALOG_CURRENCIES, latinDigits, parsePrice } from "../catalog/money";
import type { CatalogCurrency } from "../data/types";
import { REALTY_ASSIGN, REALTY_LIMITS, REALTY_PLAN_MONTHS, REALTY_PURPOSES, REALTY_SOURCES, REALTY_VIEWS } from "./types";

/**
 * 310 What the dashboard's pages send, checked. Each field answers with one
 * of a few words for what is wrong (`realty.e_…` in the dashboard's
 * language), so the browser and the server say the same.
 */

export const REALTY_ERRORS = ["required", "long", "number", "price", "phone", "email", "taken", "date"] as const;
export type RealtyError = (typeof REALTY_ERRORS)[number];
export type RealtyErrors = Record<string, RealtyError>;

const text = (max: number) => z.string({ error: "required" }).trim().max(max, "long");
const optional = (max: number) => text(max).transform((v) => v || null);
const needed = (max: number) => text(max).min(1, "required");
const typed = (min: number, max: number, whole = true) =>
  z
    .union([z.string(), z.number()])
    .transform((v) => latinDigits(String(v)).trim().replace(",", "."))
    .pipe(z.string().regex(whole ? /^\d+$/ : /^\d+(\.\d+)?$/, "number"))
    .transform(Number)
    .pipe(z.number().min(min, "number").max(max, "number"));
const maybe = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === "" || v === undefined ? null : v), schema.nullable());
const asset = z.uuid("required");
const rooms = z.array(z.object({ name: needed(60), picture: asset })).max(REALTY_LIMITS.rooms, "long");
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "required");
const lines = (max: number) => z.array(text(80)).max(max, "long").transform((list) => [...new Set(list.filter(Boolean))]);
const coordinate = (max: number) => maybe(z.union([z.string(), z.number()]).transform((v) => Number(latinDigits(String(v)).trim())).pipe(z.number({ error: "number" }).min(-max, "number").max(max, "number")));
const link = maybe(z.string().trim().max(500, "long").regex(/^https:\/\/\S+$/, "required"));
const price = (currency: CatalogCurrency) =>
  z.string().transform((v, ctx) => {
    const cents = parsePrice(v, currency);
    if (cents === null || cents === 0) ctx.addIssue({ code: "custom", message: "price" });
    return cents ?? 0;
  });

export const projectSchema = (currency: CatalogCurrency) =>
  z.object({
    name: needed(120),
    city: optional(80),
    address: optional(200),
    lat: coordinate(90),
    lng: coordinate(180),
    handover: maybe(z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/, "date")),
    description: optional(4000),
    features: lines(REALTY_LIMITS.features),
    photos: z.array(asset).max(REALTY_LIMITS.photos, "long"),
    video: link,
    view: z.enum(REALTY_VIEWS),
    picture: maybe(asset),
    bands: z
      .object({ top: z.number().min(0).max(100), bottom: z.number().min(0).max(100), left: z.number().min(0).max(100), right: z.number().min(0).max(100) })
      .refine((b) => b.bottom - b.top >= 2 && b.right - b.left >= 2, "number")
      .nullable(),
    plan: z.object({ downPercent: typed(0, 100), years: typed(1, 30), every: z.union(REALTY_PLAN_MONTHS.map((n) => z.literal(n))) }).nullable(),
    price: z.object({ perMetreCents: price(currency), floorPercent: typed(0, 50, false) }).nullable(),
  });
export type ProjectForm = z.infer<ReturnType<typeof projectSchema>>;

export const modelSchema = z.object({
  id: z.number().int().positive().nullable(),
  name: needed(60),
  area: typed(1, 100_000, false),
  bedrooms: maybe(typed(0, 50)),
  bathrooms: maybe(typed(0, 50)),
  description: optional(1000),
  photos: z.array(asset).max(REALTY_LIMITS.photos, "long"),
  floorPlan: maybe(asset),
  rooms,
});

export const layoutSchema = z.object({
  buildings: z.array(z.object({ name: needed(60), floors: typed(1, REALTY_LIMITS.floors) })).min(1, "required").max(REALTY_LIMITS.buildings, "long"),
  /** Each home on a storey: its model's place in the models sent, or null. */
  slots: z.array(z.number().int().min(0).nullable()).min(1, "required").max(REALTY_LIMITS.perFloor, "long"),
  firstFloor: z.union([z.literal(0), z.literal(1)]),
  purpose: z.enum(REALTY_PURPOSES),
});

export const unitSchema = (currency: CatalogCurrency) =>
  z.object({
    code: needed(40),
    title: optional(120),
    type: optional(40),
    purpose: z.enum(REALTY_PURPOSES),
    price: maybe(price(currency)),
    area: maybe(typed(1, 1_000_000, false)),
    bedrooms: maybe(typed(0, 50)),
    bathrooms: maybe(typed(0, 50)),
    floor: maybe(typed(0, REALTY_LIMITS.floors)),
    city: optional(80),
    address: optional(200),
    lat: coordinate(90),
    lng: coordinate(180),
    description: optional(4000),
    features: lines(REALTY_LIMITS.features),
    photos: z.array(asset).max(REALTY_LIMITS.photos, "long"),
    rooms,
    video: link,
    note: optional(1000),
    active: z.boolean(),
    held: z.boolean(),
  });

export const wishSchema = (currency: CatalogCurrency) =>
  z.object({
    purpose: maybe(z.enum(REALTY_PURPOSES)),
    budgetMin: maybe(price(currency)),
    budgetMax: maybe(price(currency)),
    bedrooms: maybe(typed(0, 50)),
    areaMin: maybe(typed(1, 1_000_000)),
    city: optional(80),
    projectIds: z.array(z.number().int().positive()).max(REALTY_LIMITS.projects),
    note: optional(1000),
  });

export const leadSchema = z.object({
  name: needed(120),
  phone: optional(40),
  email: maybe(z.email("email").max(190, "long")),
  source: z.enum(REALTY_SOURCES),
});

const day = z.string().regex(/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "date").refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v), "date");

export const contractSchema = (currency: CatalogCurrency) =>
  z
    .object({
      price: price(currency),
      down: maybe(price(currency)).transform((v) => v ?? 0),
      years: typed(0, 30),
      every: z.union(REALTY_PLAN_MONTHS.map((n) => z.literal(n))),
      startsOn: day,
      commissionPercent: typed(0, 100, false),
      terms: optional(20_000),
    })
    .superRefine((v, ctx) => {
      if (v.down > v.price) ctx.addIssue({ code: "custom", path: ["down"], message: "number" });
      // What is left has to be paid over some time.
      if (v.years === 0 && v.down < v.price && v.down > 0) ctx.addIssue({ code: "custom", path: ["years"], message: "required" });
    });

export const settingsSchema = z.object({
  currency: z.string().refine((c): c is CatalogCurrency => (CATALOG_CURRENCIES as readonly string[]).includes(c), "required"),
  name: optional(120),
  address: optional(200),
  city: optional(80),
  phone: optional(40),
  whatsapp: optional(40),
  email: maybe(z.email("email").max(190, "long")),
  timeZone: z.string().refine(isTimeZone, "required"),
  areaUnit: z.enum(["m2", "ft2"]),
  leads: z.object({ assign: z.enum(REALTY_ASSIGN), agents: z.array(z.string().max(36)).max(200), lateMinutes: typed(15, 10_080) }),
  viewings: z
    .object({ on: z.boolean(), opens: clock, closes: clock, closedDays: z.array(z.number().int().min(0).max(6)).max(7), minutes: typed(15, 240), atOnce: typed(1, 50), daysAhead: typed(1, 60) })
    .refine((v) => v.closes > v.opens, { path: ["closes"], message: "number" }),
  contracts: z.object({ terms: optional(20_000), commissionPercent: typed(0, 50, false) }),
});

/** The first thing wrong with each field, by its path ("plan.years", "buildings.0.name"). */
export function errorsOf(error: z.ZodError): RealtyErrors {
  const out: RealtyErrors = {};
  for (const issue of error.issues) out[issue.path.join(".")] ??= (REALTY_ERRORS as readonly string[]).includes(issue.message) ? (issue.message as RealtyError) : "required";
  return out;
}
