import "server-only";
import { choiceLabels } from "@/components/studio-marketing";
import { formatNumber, type Lang } from "@/i18n";
import { comparisonRowsFor } from "@/lib/plan-rows";
import { hasFeature, STUDIO_PLAN_CHOICES, type ComparisonRow, type ComparisonValue, type Plan, type PlanInfo, type PlanLimitDef } from "@/lib/plans";
import { studioOnlyMessages } from "@/lib/studio-only";

/**
 * 323 Yallapp Studio's plans side by side, for the pricing page while the
 * regular plans aren't offered: the rows of the comparison table
 * (lib/plan-rows.ts), with the Studio editor and how many pages a project
 * has in place of the page editor's, then the kinds of projects and the
 * choices each plan includes. A row none of the plans has is left out.
 */
export function studioRowsFor(lang: Lang, all: Record<Plan, PlanInfo>, plans: PlanInfo[], limitDefs: PlanLimitDef[]): ComparisonRow[] {
  const { pricing: p, studio: s } = studioOnlyMessages(lang);
  const each = (value: (plan: PlanInfo) => ComparisonValue): ComparisonRow["values"] => Object.fromEntries(plans.map((plan) => [plan.id, value(plan)]));
  const base = comparisonRowsFor(lang, all, plans, limitDefs);
  const inApp: ComparisonRow[] = base.some((row) => row.label === p.rowInAppPurchases) ? [] : [{ label: p.rowInAppPurchases, values: each((plan) => hasFeature(plan, "store_billing")) }];
  const pages = (plan: PlanInfo) => plan.limits.studioPages ?? null;
  const rows = base.flatMap((row): ComparisonRow[] => {
    if (row.label === p.rowPages) {
      return [
        { label: p.fullEditor, values: each((plan) => hasFeature(plan, "page_editor")) },
        { label: s.choicePages, values: each((plan) => (pages(plan) === null ? p.unlimited : formatNumber(lang, pages(plan)!))) },
      ];
    }
    // The English table has no line of its own for in-app purchases.
    return row.label === p.rowLoyalty ? [row, ...inApp] : [row];
  });
  const choices = choiceLabels(lang);
  const own = STUDIO_PLAN_CHOICES.filter((id) => id !== "ios" && choices[id]).map((id): ComparisonRow => ({ label: choices[id]!.label, values: each((plan) => hasFeature(plan, id)) }));
  return [...rows, ...own].filter((row) => plans.some((plan) => (row.values[plan.id] ?? false) !== false));
}
