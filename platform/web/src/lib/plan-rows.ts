import { analyticsEventsKeepText, analyticsKeepText, storageText } from "@/components/plan-cards";
import { formatNumber, messagesFor, type Lang } from "@/i18n";
import { comparisonRows, extraLimitRows, hasFeature, pagesLimitOf, planStores, type ComparisonRow, type ComparisonValue, type Plan, type PlanInfo, type PlanLimitDef } from "./plans";
import { APP_STORES, STORE_FACTS } from "./stores";

/**
 * 55 The pricing page's comparison table's rows in a language; 254 also each
 * plan's features and limits in its automatic contract (lib/contracts/services.ts).
 * The comparison table's rows in a language (lib/plans.ts `comparisonRows` is the English); 133 for the plans shown, with the team's own limits. */
export function comparisonRowsFor(lang: Lang, plans: Record<Plan, PlanInfo>, shown: PlanInfo[], limitDefs: PlanLimitDef[]): ComparisonRow[] {
  if (lang === "en") return comparisonRows(plans, shown, limitDefs);
  const m = messagesFor(lang).pricing;
  const each = (fn: (p: PlanInfo) => ComparisonValue): Partial<Record<Plan, ComparisonValue>> => Object.fromEntries(shown.map((p) => [p.id, fn(p)]));
  const has = (f: Parameters<typeof hasFeature>[1]) => each((p) => hasFeature(p, f));
  const limit = (value: number | null, unlimited: string) => (value === null ? unlimited : formatNumber(lang, value));
  const support = { email: m.supportEmail, whatsapp: m.supportWhatsapp, priority: m.supportPriority, dedicated: m.supportDedicated };
  const words = messagesFor(lang).plans;
  return [
    { label: m.rowAndroid, values: each(() => true) },
    { label: m.rowIos, values: has("ios") },
    ...APP_STORES.map((id): ComparisonRow => ({ label: STORE_FACTS[id].name, store: id, values: each((p) => planStores(p).stores.includes(id)) })),
    { label: m.rowSources, values: each((p) => limit(p.limits.sources, m.all)) },
    { label: m.rowUsers, values: each((p) => limit(p.limits.appUsers, m.unlimited)) },
    { label: m.rowLanguages, values: each((p) => limit(p.limits.languages, m.all)) },
    { label: m.rowStorage, values: each((p) => (p.limits.storageGb === null ? m.unlimited : storageText(lang, p.limits.storageGb))) },
    // 72 How long analytics are kept.
    { label: m.rowAnalyticsDaily, values: each((p) => analyticsKeepText(lang, p.limits.analyticsMonths)) },
    { label: m.rowAnalyticsEvents, values: each(() => analyticsEventsKeepText(lang)) },
    { label: m.rowPush, values: has("push") },
    { label: m.rowPages, values: each((p) => (hasFeature(p, "page_editor") ? m.fullEditor : hasFeature(p, "page_editor_basic") ? m.basicEditor : m.templates)) },
    { label: m.rowCards, values: has("card_payments") },
    { label: m.rowOffline, values: has("offline_downloads") },
    { label: m.rowRebuilds, values: has("auto_rebuild") },
    { label: m.rowChat, values: has("chat") },
    { label: m.rowLoyalty, values: has("loyalty") },
    // 100.6 Courses and memberships bought in the app through the stores.
    { label: m.rowInAppPurchases, values: has("store_billing") },
    // 138 Every plan: we publish on Google Play and the App Store; the other Android stores update by themselves once connected.
    { label: m.rowPublishing, values: each(() => words.weePublish) },
    { label: m.rowMoreStoresAuto, values: each(() => true) },
    { label: m.rowTeam, values: each((p) => limit(p.limits.teamMembers, m.unlimited)) },
    { label: m.rowManager, values: each((p) => p.limits.accountManager) },
    { label: m.rowCustom, values: each((p) => p.limits.customFeatures) },
    { label: m.rowSupport, values: each((p) => support[p.limits.support]) },
    // 133 Pages, when the team limited them; the team's own limits.
    ...(shown.some((p) => typeof p.limits.pages === "number") ? [{ label: m.rowPagesCount, values: each((p) => limit(pagesLimitOf(p), m.unlimited)) }] : []),
    ...extraLimitRows(shown, limitDefs, lang, (v) => limit(v, m.unlimited)),
  ];
}

