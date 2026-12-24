import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/rates/[currency]/route";
import { CurrencyNote, planAmounts, Price, withPrice } from "@/components/plan-cards";
import { blackFridayCopyFor, newYearCopyFor } from "@/content/occasions";
import { messagesFor } from "@/i18n";
import { LANGS } from "@/i18n/config";
import { dashboardMessages } from "@/i18n/dashboard";
import { aboutCents, currencyChoices, firstCurrency, formatVisitorAmount, visitorAmount, type VisitorRate } from "@/lib/billing/visitor-currency";
import { getStore } from "@/lib/data";
import { ISO_CURRENCIES } from "@/lib/money/currencies";
import { browserRegion, currencyForRegion } from "@/lib/money/regions";
import { plansWith } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { PRICED_PAGES } from "@/lib/geo-vary";

/** Roadmap 291.2: dollars for everyone, Egypt included; the visitor chooses any currency in the browser. */

const sp = (text: string) => text.replace(/\u00a0/g, " ");
const eur = (perDollar = 0.92): VisitorRate => ({ currency: "EUR", perDollar, date: "2026-12-21" });

describe("291.2 the visitor's first currency", () => {
  it("is the browser region's", () => {
    expect(browserRegion(["de-DE", "en"])).toBe("DE");
    expect(browserRegion(["ar_EG"])).toBe("EG");
    expect(browserRegion(["en", "es-419"])).toBeNull();
    expect(browserRegion(null)).toBeNull();
    expect(currencyForRegion("DE")).toBe("EUR");
    expect(currencyForRegion("bg")).toBe("EUR");
    expect(currencyForRegion("EG")).toBe("EGP");
    expect(currencyForRegion("TR")).toBe("TRY");
    expect(currencyForRegion("SA")).toBe("SAR");
    expect(currencyForRegion("EC")).toBe("USD");
    expect(currencyForRegion(null)).toBe("USD");
  });

  it("is the one remembered when it's a currency, else the region's, else dollars", () => {
    expect(firstCurrency("gbp", ["de-DE"])).toBe("GBP");
    expect(firstCurrency("XAU", ["de-DE"])).toBe("EUR");
    expect(firstCurrency(null, ["ar-EG"])).toBe("EGP");
    expect(firstCurrency(null, ["en"])).toBe("USD");
    expect(firstCurrency(undefined, [])).toBe("USD");
  });

  it("can be any currency, dollars first, then the usual ones, then the rest A-Z", () => {
    const list = currencyChoices(ISO_CURRENCIES);
    expect(list[0]).toBe("USD");
    expect(list.slice(1, 4)).toEqual(["EGP", "SAR", "AED"]);
    expect(new Set(list).size).toBe(list.length);
    expect([...list].sort()).toEqual([...ISO_CURRENCIES].sort());
  });
});

describe("291.2 a price in the visitor's currency", () => {
  it("is the dollars as they are", () => {
    expect(visitorAmount({ usd: 2900 }, "USD", null)).toEqual({ cents: 2900, currency: "USD", about: false });
  });

  it("is about the dollars at the day's rate in another currency, whole from 20 up", () => {
    expect(aboutCents(2900, 0.92, "EUR")).toBe(2700);
    expect(aboutCents(499, 0.92, "EUR")).toBe(459);
    expect(aboutCents(2900, 151.3, "JPY")).toBe(438800);
    expect(aboutCents(1, 0.0001, "EUR")).toBe(1);
    expect(aboutCents(1, 0.0001, "JPY")).toBe(100);
    expect(visitorAmount({ usd: 2900 }, "EUR", eur())).toEqual({ cents: 2700, currency: "EUR", about: true });
  });

  it("291.10 is the dollars at the day's rate in pounds too, never the team's own pound price", () => {
    expect(visitorAmount({ usd: 2900 }, "EGP", { currency: "EGP", perDollar: 50.5, date: null })).toEqual({ cents: 146500, currency: "EGP", about: true });
    // Until the day's rate is known: dollars, as for any currency.
    expect(visitorAmount({ usd: 2900 }, "EGP", null)).toEqual({ cents: 2900, currency: "USD", about: false });
  });

  it("stays in dollars while the rate isn't known, or is another currency's", () => {
    expect(visitorAmount({ usd: 2900 }, "EUR", null)).toEqual({ cents: 2900, currency: "USD", about: false });
    expect(visitorAmount({ usd: 2900 }, "GBP", eur())).toEqual({ cents: 2900, currency: "USD", about: false });
    expect(visitorAmount({ usd: 2900 }, "EUR", eur(0))).toEqual({ cents: 2900, currency: "USD", about: false });
  });

  it("is written the same in every language, another dollar with its country", () => {
    expect(formatVisitorAmount({ cents: 2900, currency: "USD" })).toBe("$29");
    expect(formatVisitorAmount({ cents: 2700, currency: "EUR" })).toBe("€27");
    expect(formatVisitorAmount({ cents: 459, currency: "EUR" })).toBe("€4.59");
    expect(formatVisitorAmount({ cents: 4000, currency: "CAD" })).toBe("CA$40");
    expect(sp(formatVisitorAmount({ cents: 150000, currency: "EGP" }))).toBe("EGP 1,500");
  });
});

describe("291.2 the pages render dollars, one copy for everyone", () => {
  const plans = plansWith({ pro: { version: 2, priceCents: 150000, usdCents: 2900, onRequest: false, billingMonths: 1, price: "On request" } as never });
  const view = { display: "USD" as const, egpPerUsd: 50 };

  it("renders a dollar price that the browser converts", () => {
    const html = sp(renderToStaticMarkup(createElement(Price, { money: { cents: 2900, currency: "USD" }, lang: "en" })));
    expect(html).toContain('data-visitor-price="USD"');
    expect(html).toContain("$29");
    expect(html).not.toContain("about");
    // Any other currency (an admin's pounds view) shows as it is.
    expect(sp(renderToStaticMarkup(createElement(Price, { money: { cents: 150000, currency: "EGP" } })))).toBe("EGP 1,500");
  });

  it("works out a plan's price and per month with the team's pounds beside them", () => {
    const amounts = planAmounts(plans.pro, view, "1")!;
    expect(amounts.price).toEqual({ cents: 2900, currency: "USD" });
    expect(amounts.egp).toBe(150000);
    expect(amounts.perMonth).toBeNull();
  });

  it("puts a price node into a sentence", () => {
    const html = renderToStaticMarkup(createElement("p", null, withPrice("{price} a month", createElement("b", null, "$2"))));
    expect(html).toBe("<p><b>$2</b> a month</p>");
    expect(withPrice("No price here", "x")).toBe("No price here");
  });

  it("has the currency select under the plans, on dollars until the browser reads the visitor's, with the line in each language", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const m = messagesFor(lang).plans;
      const html = renderToStaticMarkup(createElement(CurrencyNote, { lang }));
      expect(html).toContain("data-currency-picker");
      expect(html).toMatch(/<option value="USD" selected="">USD<\/option>/);
      expect(html).toContain(m.currencyLabel);
      expect(html).toContain(m.currencyLineUsd.replace(/'/g, "&#x27;"));
      expect(m.currencyLineUsd).toContain("Stripe");
      expect(m.currencyAbout.length).toBeGreaterThan(0);
    }
  });

  it("keeps the priced pages one cache key per Egypt-or-not, which no longer changes what's shown", () => {
    expect(PRICED_PAGES).toContain("/pricing");
    expect(PRICED_PAGES).toContain("/ar/lifetime-app-builder");
  });
});

describe("291.13 no page says Egypt pays in pounds any more", () => {
  const pounds = /Egyptian pounds|الجنيه المصري|Mısır lirası/;

  it("not on the offers' pages, whose answer on the currency is dollars", () => {
    const usd = { en: "US dollars", ar: "بالدولار الأمريكي", tr: "ABD doları" } as const;
    for (const lang of LANGS) {
      const friday = blackFridayCopyFor(lang);
      const newYear = newYearCopyFor(lang);
      // `noteRate` is shown only when the page is in pounds, never since 291.2.
      expect(JSON.stringify([friday, { ...newYear, savings: { ...newYear.savings, noteRate: "" } }]), lang).not.toMatch(pounds);
      expect(friday.faq.items.filter((i) => i.a.startsWith(usd[lang])), lang).toHaveLength(1);
      expect(friday.plans.text, lang).toContain(usd[lang]);
    }
  });

  it("nor on Your account and the plan's page, where only paying in pounds is named so", () => {
    for (const lang of LANGS) {
      const { account, license } = dashboardMessages(lang);
      expect(JSON.stringify(account), lang).not.toMatch(pounds);
      const { gatewayPounds, ...rest } = license;
      expect(gatewayPounds, lang).toMatch(pounds);
      expect(JSON.stringify(rest), lang).not.toMatch(pounds);
    }
  });
});

describe("291.2 GET /api/rates/<code>", () => {
  beforeEach(async () => {
    const store = await getStore();
    await store.setPlatformSetting(
      "exchangeRates",
      { rates: { USD: 1, EUR: 0.92, EGP: 50.5, JPY: 151.3 }, date: "2026-12-21", fetchedAt: "2026-12-21T00:00:00.000Z", source: "ExchangeRate-API", failedAt: null, failure: null },
      "test",
      new Date("2026-12-21T00:00:00Z"),
    );
    clearPlatformSettingsCache();
  });

  const get = (code: string) => GET(new Request(`http://localhost/api/rates/${code}`), { params: Promise.resolve({ currency: code }) });

  it("gives one currency's rate, never the table, cached for an hour", async () => {
    const response = await get("eur");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ currency: "EUR", perDollar: 0.92, date: "2026-12-21" });
    expect(response.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400");
    expect(response.headers.get("netlify-cdn-cache-control")).toContain("s-maxage=3600");
  });

  it("answers 404 for what isn't a currency or has no rate", async () => {
    expect((await get("XYZ")).status).toBe(404);
    expect((await get("GBP")).status).toBe(404);
  });
});
