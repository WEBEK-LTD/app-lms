import type { DataStore } from "./data/store";
import type { App, SwitchesSetting } from "./data/types";
import { platformDefinitions } from "./hosted/connectors/registry";
import { isIncludedFeature, PLAN_FEATURE_IDS, PLAN_FEATURES, PLANS, STUDIO_ONLY_FEATURES, withLinesNow, type Plan, type PlanFeature, type PlanInfo } from "./plans";
import { platformSetting } from "./settings/platform";
import { APP_TYPES, ENGINES, isAppType } from "./app/kinds";
import { STUDIO_ONLY_KINDS } from "./studio/section";

/**
 * Switches (roadmap 11.5): app types, websites (the Website step's choices
 * and every platform connector) and features the team turns off, for
 * everyone or per plan. A switched-off app type or website disappears from
 * the dashboard and its server actions refuse it; apps already using it keep
 * working and see a notice.
 */

export type SwitchKind = "app_type" | "website" | "feature";

export interface SwitchItem {
  /** `kind:id`, as stored in the setting. */
  key: string;
  kind: SwitchKind;
  id: string;
  label: string;
}

/** One per engine (lib/app/kinds.ts): a kind with a vertical follows its engine's switch. */
export const APP_TYPE_SWITCHES: { id: string; label: string }[] = APP_TYPES.map((id) => ({ id, label: ENGINES[id].name }));

/** The Website step's choices besides the platform connectors. */
const WEBSITE_SWITCHES: { id: string; label: string }[] = [
  { id: "wordpress", label: "WordPress site" },
  { id: "custom_api", label: "Their own API" },
  { id: "setup_requested", label: "WordPress set up by our team" },
  { id: "shopify", label: "Shopify" },
  // Content managed in the dashboard, one per engine.
  ...APP_TYPES.map((id) => ({ id: ENGINES[id].ownContent.kind, label: ENGINES[id].ownContent.switchLabel })),
];

export type FeatureSwitch = PlanFeature | "plan_card_payments";

export const FEATURE_SWITCHES: { id: FeatureSwitch; label: string }[] = [
  // 13.1 Every plan feature can be switched off for everyone; per plan, the plan editor sets them.
  // 138 Not the ones every plan includes ("We publish for you").
  ...PLAN_FEATURES.filter((f) => !isIncludedFeature(f.id)).map((f) => ({ id: f.id, label: f.label })),
  { id: "plan_card_payments", label: "Paying plans by card" },
];

/** Features that are also license features, set per plan in the plan editor itself. */
export const LICENSE_FEATURE_SWITCHES: FeatureSwitch[] = PLAN_FEATURE_IDS.filter((f) => !isIncludedFeature(f));

export const switchKey = (kind: SwitchKind, id: string) => `${kind}:${id}`;

/**
 * 235 Switches that are off until the team turns them on: the Community app
 * type (Yallapp Community in a client's own app), behind its switch while it
 * is new. Every other switch is on until turned off. 260.8 The car showroom
 * is on, as the other app types: it launched with its page
 * (/solutions/car-showroom).
 */
export const DEFAULT_OFF_SWITCHES: ReadonlySet<string> = new Set([switchKey("app_type", "community")]);

const item = (kind: SwitchKind, id: string, label: string): SwitchItem => ({ key: switchKey(kind, id), kind, id, label });

/** Every switch, grouped as the Switches page shows them. */
export function switchGroups(): { kind: SwitchKind; title: string; items: SwitchItem[] }[] {
  return [
    { kind: "app_type", title: "App types", items: APP_TYPE_SWITCHES.map((t) => item("app_type", t.id, t.label)) },
    {
      kind: "website",
      title: "Websites and platforms",
      items: [
        ...WEBSITE_SWITCHES.map((w) => item("website", w.id, w.label)),
        ...platformDefinitions().map((p) => item("website", p.id, p.name)),
      ],
    },
    { kind: "feature", title: "Features", items: FEATURE_SWITCHES.map((f) => item("feature", f.id, f.label)) },
  ];
}

export function allSwitchKeys(): string[] {
  return switchGroups().flatMap((g) => g.items.map((i) => i.key));
}

/** Switches only Yallapp Studio's projects use: its own project types, their content kept in Yallapp, and its features. */
export function isStudioSwitch(key: string): boolean {
  return (
    APP_TYPES.some((type) => STUDIO_ONLY_KINDS.has(type) && (key === switchKey("app_type", type) || key === switchKey("website", ENGINES[type].ownContent.kind))) ||
    STUDIO_ONLY_FEATURES.some((feature) => key === switchKey("feature", feature))
  );
}

/** On for everyone, and for this plan (no plan: only the global switch counts). */
export function isOn(setting: SwitchesSetting | null | undefined, key: string, plan?: Plan | null): boolean {
  if (DEFAULT_OFF_SWITCHES.has(key) && !setting?.on?.includes(key)) return false;
  if (!setting) return true;
  if (setting.off.includes(key)) return false;
  return !(plan && setting.offByPlan[plan]?.includes(key));
}

export function appTypeOn(setting: SwitchesSetting | null | undefined, appType: string, plan?: Plan | null): boolean {
  return isOn(setting, switchKey("app_type", appType), plan);
}

export function websiteOn(setting: SwitchesSetting | null | undefined, website: string, plan?: Plan | null): boolean {
  return isOn(setting, switchKey("website", website), plan);
}

export function featureOn(setting: SwitchesSetting | null | undefined, feature: FeatureSwitch, plan?: Plan | null): boolean {
  return isOn(setting, switchKey("feature", feature), plan);
}

/** The Website step's "no website" choice for an app type: its content managed in the dashboard. */
export function noWebsiteFor(appType: string): string {
  return isAppType(appType) ? ENGINES[appType].ownContent.kind : "catalog";
}

/** The website switch an app uses now: its connector, or its backend. */
export function websiteOf(app: Pick<App, "backend" | "connector">): string {
  const connector = app.connector;
  if (connector) return connector.kind === "platform" ? connector.platform : connector.kind;
  return app.backend;
}

/** A plan's license features without the ones switched off (138 a switch saved before can't take away what every plan includes). */
export function licenseFeatures<T extends PlanFeature>(features: readonly T[], setting: SwitchesSetting | null | undefined, plan: Plan): T[] {
  return features.filter((f) => isIncludedFeature(f) || featureOn(setting, f, plan));
}

/** The plans as the license API reports them: license features without the switched-off ones, and 293.8 their lines without what those say. */
export function plansWithSwitches(plans: Record<Plan, PlanInfo>, setting: SwitchesSetting | null | undefined): Record<Plan, PlanInfo> {
  const result = { ...plans };
  for (const plan of PLANS) {
    const features = licenseFeatures(plans[plan].features, setting, plan);
    result[plan] = features.length === plans[plan].features.length ? { ...plans[plan], features } : withLinesNow({ ...plans[plan], features });
  }
  return result;
}

/** The setting as saved, keeping only known keys and plans. */
export function cleanSwitches(off: string[], offByPlan: Partial<Record<Plan, string[]>>, on: string[] = []): SwitchesSetting {
  const known = new Set(allSwitchKeys());
  const keep = (keys: string[]) => [...new Set(keys)].filter((k) => known.has(k)).sort();
  const plans: Partial<Record<Plan, string[]>> = {};
  for (const plan of PLANS) {
    const keys = keep(offByPlan[plan] ?? []);
    if (keys.length) plans[plan] = keys;
  }
  // A switch that's off until turned on is never kept in `off`: its state is `on`.
  const turnedOn = keep(on).filter((k) => DEFAULT_OFF_SWITCHES.has(k));
  return { off: keep(off).filter((k) => !DEFAULT_OFF_SWITCHES.has(k)), offByPlan: plans, ...(turnedOn.length ? { on: turnedOn } : {}) };
}

export async function getSwitches(store: DataStore, options: { fresh?: boolean } = {}): Promise<SwitchesSetting | null> {
  return (await platformSetting(store, "switches", options))?.value ?? null;
}
