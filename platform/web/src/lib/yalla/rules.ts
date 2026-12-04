import { hasFeature, type PlanInfo } from "../plans";
import { clampYallaDiscount, planYallaDiscount, yallaBundleOf } from "./prices";
import { isYallaProduct, YALLA_ITEM_NAMES, YALLA_ITEMS, YALLA_PRODUCTS, type YallaItem, type YallaProduct, type YallaProductsSetting, type YallaRule } from "./types";

/**
 * 251 What each plan gives its holders on each item: included (free), a
 * discount (0–40%) or nothing, set per plan and item in Admin › Yalla LMS &
 * theme. Until the team saves a plan's row, it follows 238 exactly: a
 * product the plan's features include is included (the bundle: when all
 * of its products are), and every other item takes the plan's discount.
 */

type Setting = Pick<YallaProductsSetting, "rules" | "discounts" | "bundle"> | null | undefined;
type Plans = Partial<Record<string, Pick<PlanInfo, "features">>>;

/** A saved rule, checked: anything else is null (not saved). The discount is clamped to 0–40 on read too. */
export function cleanYallaRule(value: unknown): YallaRule | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (v.kind === "included") return { kind: "included" };
  if (v.kind === "none") return { kind: "none" };
  if (v.kind === "discount") {
    const percent = clampYallaDiscount(v.percent);
    return percent > 0 ? { kind: "discount", percent } : { kind: "none" };
  }
  return null;
}

/** 238's rule for a plan and an item (what a plan without a saved row gets). */
export function legacyYallaRule(setting: Setting, plans: Plans, plan: string, item: YallaItem): YallaRule {
  const info = plans[plan] ?? null;
  const products = item === "bundle" ? yallaBundleOf(setting) : [item];
  if (info && products.every((p) => hasFeature(info as PlanInfo, p))) return { kind: "included" };
  const percent = planYallaDiscount(setting, plan);
  return percent > 0 ? { kind: "discount", percent } : { kind: "none" };
}

/** The rule a plan gives on an item: the team's, else 238's. */
export function yallaRuleOf(setting: Setting, plans: Plans, plan: string, item: YallaItem): YallaRule {
  return cleanYallaRule(setting?.rules?.[plan]?.[item]) ?? legacyYallaRule(setting, plans, plan, item);
}

/** Every item's rule for a plan. */
export function yallaRulesOfPlan(setting: Setting, plans: Plans, plan: string): Record<YallaItem, YallaRule> {
  return Object.fromEntries(YALLA_ITEMS.map((item) => [item, yallaRuleOf(setting, plans, plan, item)])) as Record<YallaItem, YallaRule>;
}

/** The discount a rule gives (0 when included or none: an included item isn't sold to the holder). */
export function ruleDiscount(rule: YallaRule): number {
  return rule.kind === "discount" ? clampYallaDiscount(rule.percent) : 0;
}

/**
 * The discount a plan's holders get on an item: the saved rule's, else
 * 238's (the plan's discount on every item, an included one too, so the
 * offer answers exactly as before until the team saves the plan's row).
 */
export function yallaItemDiscount(setting: Setting, plan: string, item: YallaItem): number {
  const saved = cleanYallaRule(setting?.rules?.[plan]?.[item]);
  return saved ? ruleDiscount(saved) : planYallaDiscount(setting, plan);
}

/** The products a plan includes: a product whose rule is "included", and every product of an included bundle. */
export function planIncludedProducts(setting: Setting, plans: Plans, plan: string): YallaProduct[] {
  const bundle = yallaBundleOf(setting);
  const bundleIncluded = yallaRuleOf(setting, plans, plan, "bundle").kind === "included";
  return YALLA_PRODUCTS.filter((p) => yallaRuleOf(setting, plans, plan, p).kind === "included" || (bundleIncluded && bundle.includes(p)));
}

/** The features a plan should carry for its included products (the licence answer's `features` follow the rule table). */
export function featuresWithYallaRules<T extends string>(features: readonly T[], included: readonly YallaProduct[]): (T | YallaProduct)[] {
  const kept = features.filter((f) => !isYallaProduct(f));
  return [...kept, ...YALLA_PRODUCTS.filter((p) => included.includes(p))];
}

/**
 * 251 A plan's features as its form saved them, with its Yalla products as
 * they were: the plans' forms no longer tick them (the rule table does).
 */
export function keepYallaFeatures<T extends string>(ticked: readonly T[], current: readonly string[]): (T | YallaProduct)[] {
  return featuresWithYallaRules(ticked, YALLA_PRODUCTS.filter((p) => current.includes(p)));
}

/** 251 A rule in the admin's words: "included", "20% off", "list price". */
export function yallaRuleWord(rule: YallaRule): string {
  return rule.kind === "included" ? "included" : rule.kind === "discount" ? `${rule.percent}% off` : "list price";
}

/** 251 Each item's rule for a plan, in the admin's words (Admin › Plans shows them). */
export function yallaRuleWords(setting: Setting, plans: Plans, plan: string): { name: string; rule: string }[] {
  return YALLA_ITEMS.map((item) => ({ name: item === "bundle" ? "the bundle" : YALLA_ITEM_NAMES[item], rule: yallaRuleWord(yallaRuleOf(setting, plans, plan, item)) }));
}
