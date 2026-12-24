import { parsePrice } from "../catalog/money";
import type { YallappPrice } from "./prices";

/**
 * 291.1 How the team types Yallapp's prices in the admin (Plans, the storage
 * packs, Add-ons): dollars first, required for a new or changed price;
 * pounds optional, the price for paying in pounds (Kashier, Fawaterk),
 * empty for the dollars at the team's rate (Admin › Settings, pounds for
 * one dollar), worked out when the price is saved. What is saved keeps
 * its shape (`egpCents`, `usdCents`), so no saved price changes by itself:
 * one saved before 291 with pounds only keeps them, its dollars worked out
 * at the rate (prices.ts `usdCentsOf`) and marked in the admin, until the
 * team saves a dollar price for it.
 */

/** A price's two amounts as saved: either may be missing on a period or an add-on's way to pay. */
export interface SavedPrice {
  egpCents: number | null;
  usdCents: number | null;
}

/** Dollars at the team's rate in whole pounds; null without a rate. */
export function poundsAtRate(usdCents: number, egpPerUsd: number | null | undefined): number | null {
  if (!egpPerUsd || !Number.isFinite(egpPerUsd) || egpPerUsd <= 0) return null;
  return Math.max(100, Math.round((usdCents * egpPerUsd) / 100) * 100);
}

/** Whether a saved price still has only pounds (saved before 291.1): the admin marks it until the team saves its dollars. */
export function poundsOnly(price: SavedPrice | null | undefined): boolean {
  return Boolean(price?.egpCents) && !price?.usdCents;
}

export interface PriceTyped {
  /** What the team typed in the dollars field. */
  usd: string;
  /** What the team typed in the pounds field. */
  egp: string;
}

export interface ReadPrice {
  /** Null when both fields are empty. */
  price: YallappPrice | null;
  errors: { usd?: string; egp?: string };
}

/**
 * A price from the two fields, checked. Dollars are required, except for a
 * price saved with pounds only and left as it was (`saved`). Empty pounds
 * are the dollars at `egpPerUsd`; without a rate, the pounds are asked for.
 * `like`: an example amount in each currency for the messages.
 */
export function readDollarsFirst(typed: PriceTyped, options: { saved?: SavedPrice | null; egpPerUsd: number | null | undefined; like?: { usd: string; egp: string } }): ReadPrice {
  const like = options.like ?? { usd: "29", egp: "1500" };
  const usdText = typed.usd.trim();
  const egpText = typed.egp.trim();
  if (!usdText && !egpText) return { price: null, errors: {} };
  const errors: ReadPrice["errors"] = {};
  const usd = usdText ? parsePrice(usdText) : null;
  const egp = egpText ? parsePrice(egpText) : null;
  if (usdText && !usd) errors.usd = `Enter a price in US dollars, like ${like.usd}.`;
  if (egpText && !egp) errors.egp = `Enter a price in Egyptian pounds, like ${like.egp}, or leave it empty for the dollars at the rate.`;
  if (errors.usd || errors.egp) return { price: null, errors };
  if (!usd) {
    // Pounds only: kept as saved before 291.1, never for a new or changed price.
    const saved = options.saved;
    if (egp && saved && !saved.usdCents && saved.egpCents === egp) return { price: { egpCents: egp, usdCents: null }, errors };
    return { price: null, errors: { usd: `Enter the price in US dollars, like ${like.usd}.` } };
  }
  const pounds = egp ?? poundsAtRate(usd, options.egpPerUsd);
  if (!pounds) return { price: null, errors: { egp: `Enter the price in Egyptian pounds too, like ${like.egp}: there's no exchange rate to work it out (Admin › Settings › Payments).` } };
  return { price: { egpCents: pounds, usdCents: usd }, errors };
}
