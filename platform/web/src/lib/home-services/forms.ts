import { z } from "zod";
import { isTimeZone } from "../analytics/zone";
import { CATALOG_CURRENCIES, latinDigits, parsePrice } from "../catalog/money";
import type { CatalogCurrency } from "../data/types";
import { HS_LIMITS, type HsPicture, type HsText } from "./types";

/**
 * 331 What the company's pages send, checked. Each field answers with one of
 * a few words for what is wrong (`homeServices.e_…` in the dashboard's
 * language), so the browser and the server say the same.
 */

export const HS_ERRORS = ["required", "long", "number", "price", "phone", "place"] as const;
export type HsError = (typeof HS_ERRORS)[number];
export type HsErrors = Record<string, HsError>;

const text = (max: number) => z.string({ error: "required" }).trim().max(max, "long");
const optional = (max: number) => text(max).transform((v) => v || null);
const typed = (min: number, max: number, whole = true) =>
  z
    .union([z.string(), z.number()], { error: "number" })
    .transform((v) => latinDigits(String(v)).trim().replace(",", "."))
    .pipe(z.string().regex(whole ? /^\d+$/ : /^\d+(\.\d+)?$/, "number"))
    .transform(Number)
    .pipe(z.number().min(min, "number").max(max, "number"));
const maybe = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === "" || v === undefined ? null : v), schema.nullable());
const lat = z.number({ error: "place" }).min(-90, "place").max(90, "place");
const lng = z.number({ error: "place" }).min(-180, "place").max(180, "place");

/** Words in the company's own language, and in the app's others by their code. */
const words = (max: number, needed = true) =>
  z
    .object({ text: needed ? text(max).min(1, "required") : text(max), in: z.record(z.string().regex(/^[a-z]{2}$/), text(max)).default({}) })
    .transform((v): HsText => {
      const others = Object.fromEntries(Object.entries(v.in).filter(([, said]) => said));
      return Object.keys(others).length ? { text: v.text, in: others } : { text: v.text };
    });

/** A picture of the account's own (`asset`), one sent from the app, or the sample's that is there already. */
const picture = z.union([z.object({ asset: z.uuid() }), z.object({ media: z.uuid() }), z.object({ path: z.string().regex(/^\/home-services-photos\/[a-z0-9-]+\.webp$/) })], { error: "required" }) as unknown as z.ZodType<HsPicture>;

/** An international number: "+201000000000". */
export function readHsPhone(value: string): string | null {
  const digits = latinDigits(value).replace(/[\s().-]/g, "").replace(/^00/, "+");
  return /^\+[1-9]\d{6,14}$/.test(digits) ? digits : null;
}
const phone = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().nullable()).transform((v, ctx) => {
  if (v === null) return null;
  const read = readHsPhone(v);
  if (!read) ctx.addIssue({ code: "custom", message: "phone" });
  return read;
});

export const serviceSchema = z.object({
  name: words(60),
  job: words(60),
  image: picture.nullable(),
  problems: z
    .array(words(80, false))
    .max(12, "long")
    .transform((list) => list.filter((p) => p.text)),
  active: z.boolean(),
});

export const proSchema = z.object({
  name: text(120).min(2, "required"),
  phone,
  services: z.array(z.number().int().positive()).min(1, "required"),
  lat,
  lng,
  address: optional(300),
  radiusKm: typed(0.5, 200, false),
  commissionPercent: maybe(typed(0, 50, false)),
  bio: optional(600),
  photo: picture.nullable(),
  works: z.array(picture).max(HS_LIMITS.works, "long"),
});

export const settingsSchema = z.object({
  currency: z.enum(CATALOG_CURRENCIES as unknown as [CatalogCurrency, ...CatalogCurrency[]]),
  timeZone: z.string().refine(isTimeZone, "required"),
  phone,
  areas: z.array(z.object({ id: z.string().regex(/^[\w-]{1,40}$/), name: words(60), lat, lng, radiusKm: typed(0.5, 500, false) })).max(40, "long"),
  offers: z.object({ minutes: typed(5, 1440), most: typed(1, 10) }),
  commissionPercent: typed(0, 50, false),
  warrantyDays: typed(0, 365),
  payment: z.object({ cash: z.boolean(), card: z.boolean() }).refine((p) => p.cash || p.card, "required"),
  joining: z.object({
    on: z.boolean(),
    documents: z
      .array(text(80))
      .max(HS_LIMITS.documents, "long")
      .transform((list) => [...new Set(list.filter(Boolean))]),
  }),
});

const cents = (currency: CatalogCurrency) =>
  z.string().transform((v, ctx) => {
    const read = parsePrice(v, currency);
    if (read === null || read === 0) ctx.addIssue({ code: "custom", message: "price" });
    return read ?? 0;
  });
/** Money between the company and a professional: given to them, or taken from them. */
export const moneySchema = (currency: CatalogCurrency) => z.object({ way: z.enum(["gave", "took"]), amount: cents(currency), note: optional(200) });
/** A request given to a professional by the company, at a price it agreed. */
export const giveSchema = (currency: CatalogCurrency) => z.object({ proId: z.number().int().positive("required"), price: cents(currency) });

/** `name.text`: what is wrong with each field, the first thing of each. */
export function errorsOf(error: z.ZodError): HsErrors {
  const out: HsErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= (HS_ERRORS as readonly string[]).includes(issue.message) ? (issue.message as HsError) : "required";
  }
  return out;
}
