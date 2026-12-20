import type { DashT } from "@/i18n/dashboard";
import type { Restaurant } from "../data/types";
import { slugify } from "../download-page/slug";
import { csv } from "../events/forms";
import type { PanelWords } from "../market/panel-words";
import type { BoutiqueStatement } from "./boutiques";
import { centsToDecimal } from "./money";
import { orderNumber } from "./settings";

/**
 * 289.12 A boutique's monthly statement as a CSV file: for the store's team
 * (Store › Boutiques) and for the boutique itself (its partner panel). The
 * numbers are the statement the page shows (`loadBoutiqueStatement`), only
 * written as rows, never summed again. The words are the viewer's: the
 * owner's or the boutique's, in their language. UTF-8 with its mark (Excel
 * reads Arabic right), CRLF, quoted where needed, and a text a spreadsheet
 * would run as a formula starts with an apostrophe (lib/events/forms.ts `csv`).
 */

export interface BoutiqueStatementCsvWords {
  store: string;
  boutique: string;
  month: string;
  currency: string;
  orders: string;
  sales: string;
  commission: string;
  net: string;
  order: string;
  paid: string;
}

/** The owner's words, as Store › Boutiques shows the statement. */
export function ownerStatementWords(t: DashT): BoutiqueStatementCsvWords {
  return {
    store: t("boutiques.csvStore"),
    boutique: t("boutiques.csvBoutique"),
    month: t("boutiques.month"),
    currency: t("boutiques.csvCurrency"),
    orders: t("boutiques.orders"),
    sales: t("boutiques.sales"),
    commission: t("boutiques.yourCommission"),
    net: t("boutiques.net"),
    order: t("boutiques.csvOrder"),
    paid: t("boutiques.csvPaid"),
  };
}

/** The boutique's own words, as its partner panel shows the statement. */
export function partnerStatementWords(w: PanelWords): BoutiqueStatementCsvWords {
  return {
    store: w.bt_csvStore,
    boutique: w.bt_csvBoutique,
    month: w.month,
    currency: w.bt_csvCurrency,
    orders: w.bt_orders,
    sales: w.bt_partTotal,
    commission: w.bt_commission,
    net: w.bt_net,
    order: w.bt_order,
    paid: w.bt_date,
  };
}

/**
 * The file: who and which month, the totals (orders, sales, commission and
 * what the owner owes the boutique), a blank line, then one row per order
 * (its number, the day it was paid in UTC as the statement's month is,
 * and its three amounts in the currency's decimals).
 */
export function boutiqueStatementCsv(statement: BoutiqueStatement, about: { store: string; boutique: string; month: string; currency: string }, words: BoutiqueStatementCsvWords): string {
  const money = (cents: number) => centsToDecimal(cents, about.currency);
  const rows: (string | number | null)[][] = [
    [words.store, about.store],
    [words.boutique, about.boutique],
    [words.month, about.month],
    [words.currency, about.currency],
    [words.orders, statement.orders],
    [words.sales, money(statement.salesCents)],
    [words.commission, money(statement.commissionCents)],
    [words.net, money(statement.netCents)],
    [],
    [words.order, words.paid, words.sales, words.commission, words.net],
    ...statement.rows.map((r) => [orderNumber({ id: r.orderId }), r.paidAt.toISOString().slice(0, 10), money(r.salesCents), money(r.commissionCents), money(r.netCents)]),
  ];
  return `\uFEFF${csv(rows)}`;
}

/** "lina-atelier-statement-2026-11.csv": the name in Latin letters (an Arabic one written in them), else the boutique's number. */
export function boutiqueStatementFilename(boutique: Pick<Restaurant, "id" | "name">, month: string): string {
  return `${slugify(boutique.name) || `boutique-${boutique.id}`}-statement-${month}.csv`;
}

/** The download's headers: the file, never kept by a cache on the way. */
export function boutiqueStatementHeaders(filename: string): HeadersInit {
  return { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${filename}"`, "cache-control": "private, no-store" };
}
