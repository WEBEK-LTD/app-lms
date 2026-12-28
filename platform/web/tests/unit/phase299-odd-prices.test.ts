import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { oddPrices, type PricedPeriod } from "@/lib/billing/odd-prices";
import { suggestedPrice } from "@/lib/billing/suggested-prices";

/** 299.12 Admin › Plans says when a plan's prices can't be right: a year's price saved as a month's. */

const PERIODS = {
  "1": { name: "1 month", months: 1 },
  "6": { name: "6 months", months: 6 },
  "12": { name: "1 year", months: 12 },
  "24": { name: "2 years", months: 24 },
  "36": { name: "3 years", months: 36 },
  lifetime: { name: "Lifetime", months: 0 },
} as const;
type Key = keyof typeof PERIODS;
const KEYS = Object.keys(PERIODS) as Key[];

const money = (cents: number) => `$${cents / 100}`;
const plan = (prices: Partial<Record<Key, number>>): PricedPeriod[] => (Object.entries(prices) as [Key, number][]).map(([key, dollars]) => ({ ...PERIODS[key], cents: dollars * 100 }));

describe("299.12 prices that can't be right", () => {
  it("says so when a yearly price was left as a monthly one", () => {
    expect(oddPrices(plan({ "1": 499, "6": 281, "12": 4790, "24": 848, "36": 1123, lifetime: 1996 }), money)).toBe("6 months ($281) costs less than 1 month ($499).");
    expect(oddPrices(plan({ "12": 4790, "24": 848 }), money)).toBe("2 years ($848) costs less than 1 year ($4790).");
  });

  it("says so when a longer period costs more a month, or lifetime less than a period", () => {
    expect(oddPrices(plan({ "1": 10, "12": 150 }), money)).toBe("1 year ($150) costs more a month than 1 month ($10).");
    expect(oddPrices(plan({ "36": 1123, lifetime: 900 }), money)).toBe("Lifetime ($900) costs less than 3 years ($1123).");
  });

  it("has nothing to say about right prices, whatever order they come in, nor about a single one", () => {
    expect(oddPrices(plan({ lifetime: 1996, "12": 499, "1": 52, "36": 1123, "6": 281, "24": 848 }), money)).toBeNull();
    // A month's price times the months is no discount, and not wrong.
    expect(oddPrices(plan({ "1": 10, "6": 60, "12": 120 }), money)).toBeNull();
    expect(oddPrices(plan({ "12": 499 }), money)).toBeNull();
    expect(oddPrices([], money)).toBeNull();
  });

  it("never doubts the prices we suggest ourselves", () => {
    const wrong: string[] = [];
    const check = (own: { month: number | null; year: number | null }, key: Key, dollars: number) => {
      const prices = plan(Object.fromEntries(KEYS.map((k) => [k, (k === key ? dollars * 100 : suggestedPrice(own, k, "USD")!) / 100])));
      const said = oddPrices(prices, money);
      if (said) wrong.push(`${key} at ${dollars}: ${said}`);
    };
    for (let dollars = 5; dollars <= 600; dollars++) check({ month: dollars * 100, year: null }, "1", dollars);
    for (let dollars = 40; dollars <= 6000; dollars++) check({ month: null, year: dollars * 100 }, "12", dollars);
    expect(wrong).toEqual([]);
  });

  it("is on the plan's form, under its price", () => {
    const form = readFileSync("src/app/admin/plans/forms.tsx", "utf8");
    expect(form).toContain("oddPrices(priced, money)");
    expect(form.indexOf("data-odd-prices")).toBeGreaterThan(form.indexOf("Billed\n"));
    expect(form.indexOf("data-odd-prices")).toBeLessThan(form.indexOf("data-plan-periods"));
  });
});
