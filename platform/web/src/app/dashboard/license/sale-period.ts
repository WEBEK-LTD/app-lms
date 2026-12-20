import { isAddonBilling } from "@/lib/addons/catalog";
import { isPeriodKey, periodLabel } from "@/lib/billing/periods";
import type { DashboardText } from "@/lib/dashboard-lang";
import type { AgencySaleKind } from "@/lib/data/types";

const BILLING_KEY = { once: "license.periodOnce", "1": "license.period1", "6": "license.period6", "12": "license.period12", "24": "license.period24", "36": "license.period36", lifetime: "license.periodLifetime" } as const;
const YALLA_KEY: Record<string, (typeof BILLING_KEY)[keyof typeof BILLING_KEY]> = { year: "license.period12", month: "license.period1", once: "license.periodLifetime" };

/** 92.6b What a sale's period reads as: a plan's or an add-on's period, a storage pack's months, a Yalla item's year, month or for good. */
export function salePeriodText(kind: AgencySaleKind, period: string, text: Pick<DashboardText, "t" | "k">): string {
  const { t, k } = text;
  if (kind === "plan") return isPeriodKey(period) ? k(periodLabel(period)) : period;
  if (kind === "addon") return isAddonBilling(period) ? t(BILLING_KEY[period]) : period;
  if (kind === "storage") return t("agency.monthsCount", { count: Number(period) || 1 });
  return YALLA_KEY[period] ? t(YALLA_KEY[period]) : period;
}
