"use client";

import { ColumnChart, TrendChart } from "@/components/analytics-charts";
import { SERIES_COLORS } from "@/lib/analytics/chart-colors";
import { compact } from "@/lib/analytics/format";
import { formatCents } from "@/lib/catalog/money";
import type { CatalogCurrency } from "@/lib/data/types";

/**
 * 300 The charts of money: a page of the server can't hand a chart the
 * function that writes an amount, so it hands these the cents and the
 * currency. The scale is in units ("12.5K"), the tooltip in full.
 */
const units = (cents: number[]) => cents.map((c) => c / 100);

export function MoneyTrend({ label, today, days, now, before, currency, nowName, beforeName }: { label: string; today: string; days: string[]; now: number[]; before: number[] | null; currency: string; nowName: string; beforeName: string }) {
  return (
    <TrendChart
      label={label}
      today={today}
      days={days}
      format={(n) => formatCents(Math.round(n * 100), currency as CatalogCurrency)}
      series={[{ name: nowName, color: SERIES_COLORS.current, values: units(now) }, ...(before ? [{ name: beforeName, color: SERIES_COLORS.previous, values: units(before) }] : [])]}
    />
  );
}

export function MoneyColumns({ label, keys, names, cents, currency, unit }: { label: string; keys: string[]; names: string[]; cents: number[]; currency: string; unit: string }) {
  const sign = formatCents(0, currency as CatalogCurrency).replace("0", "");
  return <ColumnChart label={label} days={keys} names={names} values={units(cents)} unit={unit} format={(n) => (n >= 10_000 ? `${sign}${compact(n)}` : formatCents(Math.round(n * 100), currency as CatalogCurrency))} />;
}
