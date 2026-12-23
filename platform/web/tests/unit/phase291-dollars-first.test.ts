import { describe, expect, it } from "vitest";
import { poundsAtRate, poundsOnly, readDollarsFirst } from "@/lib/billing/dollars-first";
import { displayCurrencyFor, shownPrice, usdCentsOf } from "@/lib/billing/prices";

/** Roadmap 291.1: the team sets Yallapp's prices in dollars first; pounds are the price for paying in pounds. */

describe("291.1 pounds at the team's rate", () => {
  it("are the dollars times the rate in whole pounds, never under one pound; none without a rate", () => {
    expect(poundsAtRate(2900, 50)).toBe(145000);
    expect(poundsAtRate(2999, 48.5)).toBe(145500);
    expect(poundsAtRate(1, 0.5)).toBe(100);
    expect(poundsAtRate(2900, null)).toBeNull();
    expect(poundsAtRate(2900, 0)).toBeNull();
    expect(poundsAtRate(2900, Number.NaN)).toBeNull();
  });

  it("marks a price saved with pounds only, not one with dollars or none", () => {
    expect(poundsOnly({ egpCents: 150000, usdCents: null })).toBe(true);
    expect(poundsOnly({ egpCents: 150000, usdCents: 3000 })).toBe(false);
    expect(poundsOnly({ egpCents: null, usdCents: null })).toBe(false);
    expect(poundsOnly(null)).toBe(false);
  });
});

describe("291.1 a price typed in the admin", () => {
  const rate = 50;

  it("is nothing when both fields are empty", () => {
    expect(readDollarsFirst({ usd: "", egp: " " }, { egpPerUsd: rate })).toEqual({ price: null, errors: {} });
  });

  it("takes dollars alone, its pounds the dollars at the rate", () => {
    expect(readDollarsFirst({ usd: "29", egp: "" }, { egpPerUsd: rate })).toEqual({ price: { usdCents: 2900, egpCents: 145000 }, errors: {} });
    expect(readDollarsFirst({ usd: "$1,299.50", egp: "" }, { egpPerUsd: rate }).price).toEqual({ usdCents: 129950, egpCents: 6497500 });
  });

  it("keeps the team's own pounds beside the dollars", () => {
    expect(readDollarsFirst({ usd: "29", egp: "1500" }, { egpPerUsd: rate }).price).toEqual({ usdCents: 2900, egpCents: 150000 });
    // Without a rate too.
    expect(readDollarsFirst({ usd: "29", egp: "1500" }, { egpPerUsd: null }).price).toEqual({ usdCents: 2900, egpCents: 150000 });
  });

  it("asks for the pounds when there's no rate to work them out", () => {
    const read = readDollarsFirst({ usd: "29", egp: "" }, { egpPerUsd: null });
    expect(read.price).toBeNull();
    expect(read.errors.egp).toMatch(/^Enter the price in Egyptian pounds too, like 1500: there's no exchange rate/);
  });

  it("asks for dollars for a new price in pounds, or a changed one", () => {
    expect(readDollarsFirst({ usd: "", egp: "1500" }, { egpPerUsd: rate })).toEqual({ price: null, errors: { usd: "Enter the price in US dollars, like 29." } });
    const changed = readDollarsFirst({ usd: "", egp: "1600" }, { saved: { egpCents: 150000, usdCents: null }, egpPerUsd: rate });
    expect(changed.errors.usd).toBe("Enter the price in US dollars, like 29.");
  });

  it("keeps a price saved with pounds only as it was, until the team gives it dollars", () => {
    const kept = readDollarsFirst({ usd: "", egp: "1500.00" }, { saved: { egpCents: 150000, usdCents: null }, egpPerUsd: rate });
    expect(kept).toEqual({ price: { egpCents: 150000, usdCents: null }, errors: {} });
    // Its dollars are the pounds at the rate meanwhile, rounded to whole dollars.
    expect(usdCentsOf(kept.price!, rate)).toBe(3000);
    // A price that had dollars can't lose them.
    expect(readDollarsFirst({ usd: "", egp: "1500" }, { saved: { egpCents: 150000, usdCents: 3000 }, egpPerUsd: rate }).errors.usd).toBeTruthy();
  });

  it("names what isn't a price, with the examples given", () => {
    const read = readDollarsFirst({ usd: "ten", egp: "-5" }, { egpPerUsd: rate, like: { usd: "5", egp: "250" } });
    expect(read.price).toBeNull();
    expect(read.errors).toEqual({ usd: "Enter a price in US dollars, like 5.", egp: "Enter a price in Egyptian pounds, like 250, or leave it empty for the dollars at the rate." });
    expect(readDollarsFirst({ usd: "0", egp: "" }, { egpPerUsd: rate }).errors.usd).toBe("Enter a price in US dollars, like 29.");
  });
});

describe("291.2 pages render dollars for everyone", () => {
  it("Egypt included: the visitor's own currency is chosen in the browser", () => {
    expect(displayCurrencyFor()).toBe("USD");
    const price = { egpCents: 150000, usdCents: 2900 };
    expect(shownPrice(price, displayCurrencyFor(), 50)).toEqual({ cents: 2900, currency: "USD" });
  });
});
