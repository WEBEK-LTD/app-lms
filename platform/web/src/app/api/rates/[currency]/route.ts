import { getStore } from "@/lib/data";
import { json } from "@/lib/http";
import { currencyCodeOf } from "@/lib/money/currencies";
import { currentRates } from "@/lib/money/rates";

/**
 * 291.2 GET /api/rates/<code>: the day's rate for one currency (units for
 * one US dollar, the team's override included), for the pages that show
 * Yallapp's prices in the visitor's currency (components/visitor-currency.tsx).
 * One currency per request, never the whole table (the source's terms).
 * Public and cached by browsers and the CDN for an hour; 404 for a code
 * that isn't a currency or has no rate.
 */
export const dynamic = "force-dynamic";

const CACHE = {
  "cache-control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
  "netlify-cdn-cache-control": "public, durable, s-maxage=3600, stale-while-revalidate=86400",
  "x-robots-tag": "noindex",
};

export async function GET(_request: Request, { params }: RouteContext<"/api/rates/[currency]">): Promise<Response> {
  const code = currencyCodeOf((await params).currency);
  if (!code) return json({ error: "Not a currency." }, 404, CACHE);
  try {
    const rates = await currentRates(await getStore());
    const perDollar = rates.perDollar[code];
    if (!perDollar) return json({ error: "No rate for this currency." }, 404, CACHE);
    return json({ currency: code, perDollar, date: rates.date }, 200, CACHE);
  } catch (error) {
    console.error("[rates] the rates couldn't be read", error);
    return json({ error: "The rates can't be read now." }, 503, { "cache-control": "no-store" });
  }
}
