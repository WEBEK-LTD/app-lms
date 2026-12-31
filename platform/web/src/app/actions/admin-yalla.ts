"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { encryptionKey } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { FEATURES_BEFORE_LOYALTY, isPlan, plansWith, planSettingOf, type Plan, type PlanFeature, type PlanSetting } from "@/lib/plans";
import { refreshPlanSitesSoon } from "@/lib/license/refresh-soon";
import { clearPlatformSettingsCache, platformSetting } from "@/lib/settings/platform";
import { ensureYallaCode } from "@/lib/yalla/codes";
import { giveYallaYear } from "@/lib/yalla/payment";
import { DEFAULT_YALLA_PRICES, MAX_YALLA_DISCOUNT, MAX_YALLA_SITES, yallaBillingOf, yallaBundleOf, yallaPricesOf, yallaSitesOf } from "@/lib/yalla/prices";
import { featuresWithYallaRules, planIncludedProducts, yallaRuleOf, yallaRuleWord } from "@/lib/yalla/rules";
import { COMES_WITH, isYallaBilling, isYallaItem, isYallaProduct, YALLA_ITEM_NAMES, YALLA_ITEMS, YALLA_PRODUCTS, type YallaBilling, type YallaItem, type YallaItemPrice, type YallaProduct, type YallaProductsSetting, type YallaRule } from "@/lib/yalla/types";

/**
 * 238 Admin › Yalla LMS & theme: the prices, and the team's actions on an
 * account's code (release its site, give a year, suspend). 251 Each item's
 * period, the bundle and the sites per code, the rule table (replacing
 * each plan's discount on Admin › Plans), revoking a code and issuing one
 * by hand. Each change is in the audit log with who made it; every input
 * is checked here, whatever the form sent.
 */

const PAGE = "/admin/yalla";

/** Dollars like "300" or "299.99" to cents; null when it isn't a price from $1 to $100,000. */
function readUsd(text: string): number | null {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(text)) return null;
  const cents = Math.round(Number(text) * 100);
  return cents >= 100 && cents <= 100_000_00 ? cents : null;
}

/** Pounds like "15000"; "" for none (the dollars at the team's rate); undefined when it isn't a price. */
function readEgp(text: string): number | null | undefined {
  if (text === "") return null;
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(text)) return undefined;
  const cents = Math.round(Number(text) * 100);
  return cents >= 100 ? cents : undefined;
}

async function saveSetting(value: YallaProductsSetting, adminEmail: string): Promise<void> {
  const store = await getStore();
  await store.setPlatformSetting("yallaProducts", value, adminEmail, new Date());
  clearPlatformSettingsCache();
}

export async function saveYallaPricesAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const prices = {} as Record<YallaItem, YallaItemPrice>;
  const billing = {} as Record<YallaItem, YallaBilling>;
  for (const item of YALLA_ITEMS) {
    const usd = (values[`${item}_usd`] = String(formData.get(`${item}_usd`) ?? "").trim());
    const egp = (values[`${item}_egp`] = String(formData.get(`${item}_egp`) ?? "").trim());
    // 251 Each item's period: a year (238's), a month, or once. A form without it (an older page) keeps a year.
    const period = (values[`${item}_billing`] = String(formData.get(`${item}_billing`) ?? "year").trim());
    const usdCents = readUsd(usd);
    const egpCents = readEgp(egp);
    // 321 One that comes with others: left empty, it has no price and isn't sold on its own.
    const unsold = item !== "bundle" && COMES_WITH[item] !== undefined && usd === "" && egp === "";
    if (usdCents === null && !unsold) errors[`${item}_usd`] = "Enter a price in dollars, from 1 to 100000.";
    if (egpCents === undefined) errors[`${item}_egp`] = "Enter a price in pounds, or leave it empty for the dollars at the rate.";
    if (!isYallaBilling(period)) errors[`${item}_billing`] = "Choose a year, a month or once.";
    else billing[item] = period;
    if (unsold) prices[item] = { usdCents: 0, egpCents: null };
    else if (usdCents !== null && egpCents !== undefined) prices[item] = { usdCents, egpCents };
  }
  if (Object.keys(errors).length) return { errors, values, message: "Check the prices marked below. Nothing was saved." };
  const store = await getStore();
  const before = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const after: YallaProductsSetting = { ...(before ?? {}), prices, billing };
  await saveSetting(after, admin.email);
  await recordAudit({
    actor: admin,
    action: "yalla.prices",
    target: { type: "setting", id: "yallaProducts" },
    summary: `Yalla LMS & theme prices: ${YALLA_ITEMS.map((i) => `${YALLA_ITEM_NAMES[i]} $${prices[i].usdCents / 100} a ${billing[i] === "once" ? "lifetime" : billing[i]}`).join(", ")}`,
    before: { prices: before?.prices ?? DEFAULT_YALLA_PRICES, billing: Object.fromEntries(YALLA_ITEMS.map((i) => [i, yallaBillingOf(before, i)])) },
    after: { prices, billing },
  });
  revalidatePath(PAGE);
  revalidatePath("/dashboard/yalla");
  return { ok: true, message: "Prices saved. New purchases pay them now." };
}

/**
 * 251 What the bundle gives (two products or more) and how many sites each
 * product may be on per code (1 to MAX_YALLA_SITES; 1 is 238's one
 * website). Codes already on more sites than a new limit keep them; only
 * new sites are refused.
 */
export async function saveYallaCatalogAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const ticked = formData.getAll("bundle").map(String);
  values.bundle = ticked.join(",");
  const bundle = YALLA_PRODUCTS.filter((p) => ticked.includes(p));
  if (bundle.length < 2 || ticked.some((p) => !isYallaProduct(p))) errors.bundle = "Tick two products or more.";
  const sites = {} as Record<YallaProduct, number>;
  for (const p of YALLA_PRODUCTS) {
    const raw = (values[`${p}_sites`] = String(formData.get(`${p}_sites`) ?? "").trim());
    if (!/^\d{1,3}$/.test(raw) || Number(raw) < 1 || Number(raw) > MAX_YALLA_SITES) errors[`${p}_sites`] = `Enter a whole number from 1 to ${MAX_YALLA_SITES}.`;
    else sites[p] = Number(raw);
  }
  if (Object.keys(errors).length) return { errors, values, message: "Check the fields marked below. Nothing was saved." };
  const store = await getStore();
  const before = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  await saveSetting({ prices: yallaPricesOf(before), ...(before ?? {}), bundle, sites }, admin.email);
  await recordAudit({
    actor: admin,
    action: "yalla.catalog",
    target: { type: "setting", id: "yallaProducts" },
    summary: `Yalla bundle: ${bundle.map((p) => YALLA_ITEM_NAMES[p]).join(" + ")}; sites per code: ${YALLA_PRODUCTS.map((p) => `${YALLA_ITEM_NAMES[p]} ${sites[p]}`).join(", ")}`,
    before: { bundle: yallaBundleOf(before), sites: Object.fromEntries(YALLA_PRODUCTS.map((p) => [p, yallaSitesOf(before, p)])) },
    after: { bundle, sites },
  });
  revalidatePath(PAGE);
  revalidatePath("/dashboard/yalla");
  return { ok: true, message: "Saved. New activations and purchases follow it now.", values };
}

/**
 * 251 The rule table: what each plan gives its holders on each item
 * (included, a 0–40% discount, or nothing). Every plan in the form is saved
 * whole; the plans' features follow what's included (the licence answer
 * lists them), and their sites are asked to check their licence soon.
 */
export async function saveYallaRulesAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const planIds = [...new Set(formData.getAll("plan").map(String))];
  if (!planIds.length || planIds.length > 40 || planIds.some((p) => !isPlan(p))) return { message: "Unknown plan. Reload the page." };
  const rules: Partial<Record<string, Partial<Record<YallaItem, YallaRule>>>> = {};
  for (const plan of planIds) {
    rules[plan] = {};
    for (const item of YALLA_ITEMS) {
      const key = `${plan}__${item}`;
      const kind = (values[key] = String(formData.get(key) ?? "").trim());
      const pct = (values[`${key}__pct`] = String(formData.get(`${key}__pct`) ?? "").trim());
      if (kind === "included" || kind === "none") rules[plan]![item] = { kind };
      else if (kind === "discount") {
        if (!/^\d{1,2}$/.test(pct) || Number(pct) < 1 || Number(pct) > MAX_YALLA_DISCOUNT) errors[`${key}__pct`] = `Enter a whole percent from 1 to ${MAX_YALLA_DISCOUNT}.`;
        else rules[plan]![item] = { kind: "discount", percent: Number(pct) };
      } else errors[key] = "Choose included, a discount or none.";
    }
  }
  if (Object.keys(errors).length) return { errors, values, message: "Check the rules marked below. Nothing was saved." };
  const store = await getStore();
  const before = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const savedPlans = (await platformSetting(store, "plans", { fresh: true }))?.value ?? {};
  const all = plansWith(savedPlans);
  const beforeRules = Object.fromEntries(planIds.map((plan) => [plan, Object.fromEntries(YALLA_ITEMS.map((item) => [item, yallaRuleWord(yallaRuleOf(before, all, plan, item))]))]));
  const after: YallaProductsSetting = { prices: yallaPricesOf(before), ...(before ?? {}), rules: { ...(before?.rules ?? {}), ...rules } };
  await saveSetting(after, admin.email);
  // The plans' features follow what's included, so the licence answers and the pricing pages say the same.
  const changed: Plan[] = [];
  const nextPlans: Partial<Record<Plan, PlanSetting>> = { ...savedPlans };
  for (const plan of planIds as Plan[]) {
    const info = all[plan];
    const features = featuresWithYallaRules(info.features, planIncludedProducts(after, all, plan)) as PlanFeature[];
    const same = features.length === info.features.length && features.every((f) => info.features.includes(f));
    if (same) continue;
    // The edit now knows the Yalla products (so a default never comes back over the rule); the features it didn't know keep their defaults.
    const base = savedPlans[plan] ?? planSettingOf(info);
    nextPlans[plan] = { ...base, features, knownFeatures: [...new Set([...(Array.isArray(base.knownFeatures) ? base.knownFeatures : FEATURES_BEFORE_LOYALTY), ...YALLA_PRODUCTS])] };
    changed.push(plan);
  }
  if (changed.length) {
    await store.setPlatformSetting("plans", nextPlans, admin.email, new Date());
    clearPlatformSettingsCache();
    for (const plan of changed) refreshPlanSitesSoon(plan);
  }
  await recordAudit({
    actor: admin,
    action: "yalla.rules",
    target: { type: "setting", id: "yallaProducts" },
    summary: `Yalla LMS & theme rules for ${planIds.map((p) => all[p as Plan].name).join(", ")}${changed.length ? `; features changed on ${changed.map((p) => all[p].name).join(", ")}` : ""}`,
    before: beforeRules,
    after: Object.fromEntries(planIds.map((plan) => [plan, Object.fromEntries(YALLA_ITEMS.map((item) => [item, yallaRuleWord(rules[plan]![item]!)]))])),
  });
  revalidatePath(PAGE);
  revalidatePath("/admin/plans");
  revalidatePath("/dashboard/yalla");
  return { ok: true, message: `Rules saved for ${planIds.length} plans. Clients on them see them now.`, values };
}

/** Frees one of an account's code's sites (251 the row's; else its first), without counting against the owner's releases (support). */
export async function adminReleaseYallaSiteAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const store = await getStore();
  const id = String(formData.get("code") ?? "");
  const code = /^[0-9a-f-]{36}$/i.test(id) ? await store.getYallaCode(id) : null;
  const site = String(formData.get("site") ?? "").slice(0, 512) || code?.siteUrl || "";
  if (code && site) {
    const now = new Date();
    if (await store.releaseYallaCodeSite(code.id, site, { releases: null, now })) {
      await recordAudit({ actor: admin, action: "yalla.release", target: { type: "yalla_code", id: code.id }, clientId: code.clientId, summary: `Released ${site} from the code ending ${code.codeLast4}`, before: { siteUrl: site }, after: { siteUrl: null } });
    }
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?done=released`);
}

/** 251 Takes a code back for good: it answers as an unknown code; the account keeps what it bought (the team can issue a new code). */
export async function adminRevokeYallaCodeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const store = await getStore();
  const id = String(formData.get("code") ?? "");
  const code = /^[0-9a-f-]{36}$/i.test(id) ? await store.getYallaCode(id) : null;
  if (code && code.status !== "revoked" && String(formData.get("confirm") ?? "") === "revoke") {
    await store.updateYallaCode(code.id, { status: "revoked", updatedAt: new Date() });
    await recordAudit({ actor: admin, action: "yalla.revoke", target: { type: "yalla_code", id: code.id }, clientId: code.clientId, summary: `Revoked the code ending ${code.codeLast4}`, before: { status: code.status }, after: { status: "revoked" } });
    revalidatePath(PAGE);
    redirect(`${PAGE}?done=revoked`);
  }
  redirect(`${PAGE}?done=invalid`);
}

/**
 * 251 Issues an account its own code by hand (by client ID or email), and
 * optionally gives it a period of an item at once. An account with an app
 * gets one too: it works alongside the app's code. Logged with who did it.
 */
export async function adminIssueYallaCodeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const who = String(formData.get("client") ?? "").trim().slice(0, 254);
  const item = String(formData.get("item") ?? "");
  const store = await getStore();
  let client = /^[0-9a-f-]{36}$/i.test(who) ? await store.getClientById(who) : null;
  if (!client && /^[^\s@]+@[^\s@]+$/.test(who)) {
    const user = await store.getUserByEmail(who.toLowerCase());
    client = user ? await store.getClientByUserId(user.id) : null;
  }
  if (!client || (item !== "" && !isYallaItem(item))) redirect(`${PAGE}?done=invalid`);
  const now = new Date();
  const had = await store.getYallaCodeOfClient(client.id);
  if (had?.status === "revoked") redirect(`${PAGE}?done=revoked_code`);
  const code = await ensureYallaCode(store, client.id, encryptionKey(), now);
  const setting = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const applied = isYallaItem(item) ? await giveYallaYear(store, { clientId: client.id, item, now, encryptionKey: encryptionKey(), grantedBy: admin.email, billing: yallaBillingOf(setting, item), products: yallaBundleOf(setting) }) : null;
  await recordAudit({
    actor: admin,
    action: "yalla.issue",
    target: { type: "yalla_code", id: code.id },
    clientId: client.id,
    summary: `${had ? "Kept" : "Issued"} the code ending ${code.codeLast4}${applied ? ` and gave ${YALLA_ITEM_NAMES[item as YallaItem]}` : ""}`,
    before: had ? { code: had.codeLast4 } : null,
    after: { code: code.codeLast4, ...(applied ? { entitlements: applied.entitlements.map((e) => ({ product: e.product, until: e.activeUntil.toISOString() })) } : {}) },
  });
  revalidatePath(PAGE);
  redirect(`${PAGE}?done=${had ? "kept" : "issued"}&q=${encodeURIComponent(code.codeLast4)}`);
}

/** Suspends (or restores) an account's code: a suspended code answers as owning nothing. */
export async function adminSuspendYallaCodeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const store = await getStore();
  const id = String(formData.get("code") ?? "");
  const code = id ? await store.getYallaCode(id) : null;
  const suspend = String(formData.get("suspend") ?? "") === "1";
  // 251 A revoked code stays revoked.
  if (code && code.status !== "revoked" && (code.status === "suspended") !== suspend) {
    const status = suspend ? "suspended" : "active";
    await store.updateYallaCode(code.id, { status, updatedAt: new Date() });
    await recordAudit({ actor: admin, action: suspend ? "yalla.suspend" : "yalla.unsuspend", target: { type: "yalla_code", id: code.id }, clientId: code.clientId, summary: `${suspend ? "Suspended" : "Restored"} the code ending ${code.codeLast4}`, before: { status: code.status }, after: { status } });
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?done=${suspend ? "suspended" : "restored"}`);
}

/** Gives an account a year of an item, with no charge (a goodwill year, a correction): logged with who gave it. */
export async function adminGrantYallaYearAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const clientId = String(formData.get("client") ?? "");
  const item = String(formData.get("item") ?? "");
  const store = await getStore();
  const client = clientId ? await store.getClientById(clientId) : null;
  if (!client || !isYallaItem(item)) redirect(`${PAGE}?done=invalid`);
  const before = await store.listYallaEntitlements({ clientId: client.id });
  // 251 The item's period (a year, a month, or for good) and the bundle as it is now.
  const setting = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const applied = await giveYallaYear(store, { clientId: client.id, item, now: new Date(), encryptionKey: encryptionKey(), grantedBy: admin.email, billing: yallaBillingOf(setting, item), products: yallaBundleOf(setting) });
  await recordAudit({
    actor: admin,
    action: "yalla.grant",
    target: { type: "yalla_code", id: applied.code?.id ?? null },
    clientId: client.id,
    summary: `Gave a year of ${YALLA_ITEM_NAMES[item]}`,
    before: before.map((e) => ({ product: e.product, until: e.activeUntil.toISOString() })),
    after: applied.entitlements.map((e) => ({ product: e.product, until: e.activeUntil.toISOString() })),
  });
  revalidatePath(PAGE);
  redirect(`${PAGE}?done=granted`);
}
