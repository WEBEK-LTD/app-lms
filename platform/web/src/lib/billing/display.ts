import "server-only";
import { headers } from "next/headers";
import type { Client } from "../data/types";
import type { DataStore } from "../data/store";
import { visitorCountry } from "../geo";
import type { PriceView } from "../plans";
import { yallappBilling } from "../settings/platform";
import { displayCurrencyFor } from "./prices";

/**
 * 52 How this request shows Yallapp's prices. 291.2 In dollars for every
 * country, Egypt included: the visitor's own currency is chosen and worked
 * out in the browser (components/visitor-currency.tsx), so a cached page
 * is the same for everyone. The country (a signed-in client's account
 * country first, then the request's) is still returned for the callers
 * that use it.
 */
export async function priceView(
  store: DataStore,
  client?: Pick<Client, "country"> | null,
  /** Payments read the rate from the database: never a stale copy. */
  options: { fresh?: boolean } = {},
): Promise<PriceView & { country: string | null }> {
  const billing = await yallappBilling(store, options);
  const country = client?.country || visitorCountry(await headers());
  return { display: displayCurrencyFor(), egpPerUsd: billing.egpPerUsd, country: country ?? null };
}

/** 52 The public pages' view: 294.8 the same for everyone, so nothing here reads the visitor's account or country (lib/geo-vary.ts). */
export async function visitorPriceView(store: DataStore): Promise<PriceView> {
  return { display: displayCurrencyFor(), egpPerUsd: (await yallappBilling(store)).egpPerUsd };
}
