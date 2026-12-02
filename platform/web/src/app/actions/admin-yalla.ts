"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { encryptionKey } from "@/lib/env";
import type { FormState } from "@/lib/forms";
import { isPlan } from "@/lib/plans";
import { clearPlatformSettingsCache, platformSetting } from "@/lib/settings/platform";
import { giveYallaYear } from "@/lib/yalla/payment";
import { clampYallaDiscount, DEFAULT_YALLA_PRICES, MAX_YALLA_DISCOUNT, yallaPricesOf } from "@/lib/yalla/prices";
import { isYallaItem, YALLA_ITEM_NAMES, YALLA_ITEMS, type YallaItem, type YallaItemPrice, type YallaProductsSetting } from "@/lib/yalla/types";

/**
 * 238 Admin › Yalla LMS & theme: the three yearly prices, each plan's
 * discount (Admin › Plans), and the team's actions on an account's code
 * (release its site, give a year, suspend). Each change is in the audit
 * log with who made it.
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
  for (const item of YALLA_ITEMS) {
    const usd = (values[`${item}_usd`] = String(formData.get(`${item}_usd`) ?? "").trim());
    const egp = (values[`${item}_egp`] = String(formData.get(`${item}_egp`) ?? "").trim());
    const usdCents = readUsd(usd);
    const egpCents = readEgp(egp);
    if (usdCents === null) errors[`${item}_usd`] = "Enter a price in dollars, from 1 to 100000.";
    if (egpCents === undefined) errors[`${item}_egp`] = "Enter a price in pounds, or leave it empty for the dollars at the rate.";
    if (usdCents !== null && egpCents !== undefined) prices[item] = { usdCents, egpCents };
  }
  if (Object.keys(errors).length) return { errors, values, message: "Check the prices marked below. Nothing was saved." };
  const store = await getStore();
  const before = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const after: YallaProductsSetting = { ...(before ?? {}), prices };
  await saveSetting(after, admin.email);
  await recordAudit({ actor: admin, action: "yalla.prices", target: { type: "setting", id: "yallaProducts" }, summary: `Yalla LMS & theme prices: ${YALLA_ITEMS.map((i) => `${YALLA_ITEM_NAMES[i]} $${prices[i].usdCents / 100}`).join(", ")}`, before: before?.prices ?? DEFAULT_YALLA_PRICES, after: prices });
  revalidatePath(PAGE);
  revalidatePath("/dashboard/yalla");
  return { ok: true, message: "Prices saved. New purchases pay them now." };
}

/** A plan's discount on every Yalla item for its holders: a whole percent, clamped to 0–40 here whatever the form sent. */
export async function saveYallaDiscountAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const plan = String(formData.get("plan") ?? "");
  const raw = String(formData.get("percent") ?? "").trim();
  if (!isPlan(plan)) return { message: "Unknown plan." };
  if (raw !== "" && !/^\d{1,3}$/.test(raw)) return { errors: { percent: `Enter a whole percent from 0 to ${MAX_YALLA_DISCOUNT}.` }, values: { percent: raw } };
  const percent = clampYallaDiscount(raw === "" ? 0 : Number(raw));
  const store = await getStore();
  const before = (await platformSetting(store, "yallaProducts", { fresh: true }))?.value ?? null;
  const discounts = { ...(before?.discounts ?? {}), [plan]: percent };
  if (percent === 0) delete discounts[plan];
  await saveSetting({ prices: yallaPricesOf(before), ...(before ?? {}), discounts }, admin.email);
  await recordAudit({ actor: admin, action: "yalla.discount", target: { type: "plan", id: plan }, summary: `${plan}: ${percent}% off Yalla LMS & theme`, before: { percent: clampYallaDiscount(before?.discounts?.[plan]) }, after: { percent } });
  revalidatePath("/admin/plans");
  revalidatePath(PAGE);
  return { ok: true, message: percent === Number(raw || 0) ? `Saved: ${percent}% off Yalla LMS & theme for this plan.` : `Saved as ${percent}%: the most a plan gives is ${MAX_YALLA_DISCOUNT}%.`, values: { percent: String(percent) } };
}

/** Frees an account's code from its site, without counting against the owner's releases (support). */
export async function adminReleaseYallaSiteAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const store = await getStore();
  const code = (await store.listYallaCodes({ limit: 5000 })).find((c) => c.id === String(formData.get("code") ?? ""));
  if (code?.siteUrl) {
    const now = new Date();
    if (await store.updateYallaCode(code.id, { siteUrl: null, siteBoundAt: null, updatedAt: now }, code.siteUrl)) {
      await recordAudit({ actor: admin, action: "yalla.release", target: { type: "yalla_code", id: code.id }, clientId: code.clientId, summary: `Released ${code.siteUrl} from the code ending ${code.codeLast4}`, before: { siteUrl: code.siteUrl }, after: { siteUrl: null } });
    }
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?done=released`);
}

/** Suspends (or restores) an account's code: a suspended code answers as owning nothing. */
export async function adminSuspendYallaCodeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("clients.edit");
  const store = await getStore();
  const code = (await store.listYallaCodes({ limit: 5000 })).find((c) => c.id === String(formData.get("code") ?? ""));
  const suspend = String(formData.get("suspend") ?? "") === "1";
  if (code && (code.status === "suspended") !== suspend) {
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
  const applied = await giveYallaYear(store, { clientId: client.id, item, now: new Date(), encryptionKey: encryptionKey(), grantedBy: admin.email });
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
