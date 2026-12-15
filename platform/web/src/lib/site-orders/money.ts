import type { Lang } from "@/i18n/config";
import { BILLING_CURRENCIES, formatCents } from "../catalog/money";
import type { CatalogCurrency } from "../data/types";
import { formatMinor } from "../market/currency";

/** 272 A website order's amount (minor units) as the dashboard writes it: the catalog's currencies with their sign, any other with its code. */
export function siteMoneyText(minor: number, currency: string, lang: Lang): string {
  return (BILLING_CURRENCIES as readonly string[]).includes(currency) ? formatCents(minor, currency as CatalogCurrency, lang) : formatMinor(minor, currency, lang);
}
