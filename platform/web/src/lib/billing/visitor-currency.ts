import { centsStep, isCurrencyCode, PREFERRED_CURRENCIES, roundToCurrency } from "../money/currencies";
import { browserRegion, currencyForRegion } from "../money/regions";

/**
 * 291.2 The currency a visitor sees Yallapp's prices in. Pages render the
 * dollar price (one cached copy for everyone, Egypt included); in the
 * browser the visitor chooses any currency (first guessed from the
 * browser's region, then remembered) and each price is shown as "about €27":
 * the dollars at the day's rate (lib/money/rates.ts, read from
 * /api/rates/<code>). The charge stays in dollars, and Stripe shows the
 * amount in the visitor's currency at checkout. Pounds are the one
 * exception: the team's own price for paying in pounds (Kashier, Fawaterk)
 * is shown as it is, where a page has it. No server code: client
 * components (components/visitor-currency.tsx) read it.
 */

/** Where the browser keeps the visitor's choice. */
export const VISITOR_CURRENCY_KEY = "yallapp_currency";

/** The currency the pages are rendered in, and the one everything is charged in. */
export const BASE_CURRENCY = "USD";

/** The first choice: the remembered one when it's a currency, else the browser region's, else dollars. */
export function firstCurrency(saved: string | null | undefined, languages: readonly string[] | null | undefined): string {
  const code = saved?.trim().toUpperCase();
  if (code && isCurrencyCode(code)) return code;
  return currencyForRegion(browserRegion(languages));
}

/** The currencies to choose from: dollars first, then the ones most visitors use, then every other, A–Z. */
export function currencyChoices(all: readonly string[]): string[] {
  const first = [BASE_CURRENCY, ...PREFERRED_CURRENCIES.filter((c) => c !== BASE_CURRENCY)];
  return [...first, ...all.filter((c) => !first.includes(c)).sort()];
}

/** The day's rate for one currency, as /api/rates/<code> gives it: units for one dollar. */
export interface VisitorRate {
  currency: string;
  perDollar: number;
  date: string | null;
}

/** A price as the visitor sees it: `about` when it's worked out at the day's rate. */
export interface VisitorAmount {
  cents: number;
  currency: string;
  about: boolean;
}

/**
 * Dollars in another currency at `perDollar`, rounded to read easily: whole
 * units from 20 up ("about €27"), else to what the currency holds ("about
 * €4.60"); never under its smallest amount.
 */
export function aboutCents(usdCents: number, perDollar: number, currency: string): number {
  const exact = usdCents * perDollar;
  const step = exact >= 2000 ? 100 : 1;
  const cents = roundToCurrency(Math.round(exact / step) * step, currency);
  return Math.max(cents, centsStep(currency));
}

/**
 * The amount to show for a dollar price (`egp`: the team's pounds for it,
 * when the page has them). Dollars as they are; pounds as the team set
 * them; any other currency, or pounds without the team's, at the day's
 * rate; dollars again while that rate isn't known.
 */
export function visitorAmount(price: { usd: number; egp?: number | null }, currency: string, rate: VisitorRate | null): VisitorAmount {
  if (currency === BASE_CURRENCY) return { cents: price.usd, currency: BASE_CURRENCY, about: false };
  if (currency === "EGP" && price.egp) return { cents: price.egp, currency: "EGP", about: false };
  if (!rate || rate.currency !== currency || !(rate.perDollar > 0)) return { cents: price.usd, currency: BASE_CURRENCY, about: false };
  return { cents: aboutCents(price.usd, rate.perDollar, currency), currency, about: true };
}

const formatters = new Map<string, Intl.NumberFormat | null>();

/**
 * "$29", "€27", "CA$40", "EGP 1,500", "¥4,300": the site writes prices the
 * same in every language; another dollar keeps its country ("CA$") so it's
 * never read as ours. Cents only when there are some.
 */
export function formatVisitorAmount(amount: Pick<VisitorAmount, "cents" | "currency">): string {
  const whole = amount.cents % 100 === 0;
  const key = `${amount.currency}:${whole}`;
  if (!formatters.has(key)) {
    try {
      formatters.set(
        key,
        new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: amount.currency,
          currencyDisplay: amount.currency === BASE_CURRENCY ? "narrowSymbol" : "symbol",
          ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
        }),
      );
    } catch {
      formatters.set(key, null);
    }
  }
  const formatter = formatters.get(key);
  return formatter ? formatter.format(amount.cents / 100) : `${whole ? amount.cents / 100 : (amount.cents / 100).toFixed(2)} ${amount.currency}`;
}
