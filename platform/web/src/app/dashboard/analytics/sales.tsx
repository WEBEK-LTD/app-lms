import { Delta } from "@/components/analytics-report";
import type { SalesReport } from "@/lib/analytics/sales";
import { salesTiles } from "@/lib/analytics/sales-tiles";
import type { DashboardText } from "@/lib/dashboard-lang";

/** 86.1 The sales tiles: one per figure the app has, each beside the period before. */

export function SalesTiles({ sales, days, text }: { sales: SalesReport; days: number; text: DashboardText }) {
  const { t, lang } = text;
  const tiles = salesTiles(sales, text);
  return (
    <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr))]" aria-label={t("analytics.sales")}>
      {tiles.map((tile) => (
        <li key={tile.key} className="flex min-w-0 flex-col gap-1 rounded-2xl border border-line bg-white px-4 py-3.5" data-sales={tile.key}>
          <span className="text-sm font-semibold text-ink-4">{tile.label}</span>
          <span className="text-[24px] leading-tight font-bold break-words text-midnight" data-value>
            {tile.value}
          </span>
          <span className="text-xs text-muted">{tile.hint}</span>
          {tile.compare ? <Delta now={tile.compare.now} before={tile.compare.before} days={days} lang={lang} /> : null}
        </li>
      ))}
    </ul>
  );
}
