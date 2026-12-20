"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { checkDealTarget, parseGroupDealForm } from "@/lib/catalog/group-deal-forms";
import { GROUP_LIMITS } from "@/lib/catalog/group-deals";
import { closeDealGroups } from "@/lib/catalog/groups";
import { catalogSettings } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import type { App, StoreGroupDeal } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { formValues, type FormState } from "@/lib/forms";

/**
 * 289.16 Store › Group deals: the owner of a shop whose products are kept
 * in Yallapp (never a restaurant's menu) adds group deals, changes them and
 * turns them off and on (lib/catalog/group-deals.ts). Turning one off, or
 * putting it on another product, ends its open group: its members are told
 * and nothing was charged (lib/catalog/groups.ts `closeDealGroups`).
 */

async function requireGroupsApp(): Promise<ClientContext & { app: App }> {
  const context = await clientFor("catalog");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app || context.app.connector?.kind !== "catalog") redirect("/dashboard");
  if (context.app.vertical === "restaurant") redirect("/dashboard/catalog");
  return context as ClientContext & { app: App };
}

function refresh() {
  revalidatePath("/dashboard/catalog", "layout");
  revalidatePath("/studio/project/catalog", "layout");
}

/** Its open group ends now (the owner turned it off or put it on another product); its members are told. */
async function closeGroups(app: App, deal: Pick<StoreGroupDeal, "id">, now: Date) {
  // A failed group's settling only tells its members, so the boutiques don't matter here.
  await closeDealGroups({ store: await getStore(), app, now, platformUrl: appUrl(), boutiques: false }, deal);
}

/** The form's fields read and checked against the shop's products: one deal per product. */
async function readDeal(app: App, formData: FormData, now: Date, editing: number | null) {
  const values = formValues(formData);
  const parsed = parseGroupDealForm(values, now, catalogSettings(app).currency, { editing: editing !== null });
  if (!parsed.ok) return { ok: false as const, state: { errors: parsed.errors, values } };
  const store = await getStore();
  const checked = checkDealTarget(await store.getCatalogProduct(app.id, parsed.value.productId), parsed.value);
  if (!checked.ok) return { ok: false as const, state: { errors: { [checked.field]: checked.message }, values } };
  const deals = await store.listStoreGroupDeals(app.id);
  if (deals.some((d) => d.productId === parsed.value.productId && d.id !== editing)) return { ok: false as const, state: { errors: { product: "This product has a group deal already. Change that one." }, values } };
  return { ok: true as const, value: parsed.value, values, deals };
}

export async function addGroupDealAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireGroupsApp();
  const { app } = context;
  const now = new Date();
  const read = await readDeal(app, formData, now, null);
  if (!read.ok) return read.state;
  if (read.deals.length >= GROUP_LIMITS.deals) return { message: `You can have up to ${GROUP_LIMITS.deals} group deals.`, values: read.values };
  await (await getStore()).createStoreGroupDeal({ appId: app.id, ...read.value, active: true, createdAt: now, updatedAt: now });
  await recordStaffChange(context, "Added a group deal");
  refresh();
  return { ok: true, message: "Group deal added." };
}

/** Changes a deal's terms: its open group keeps the terms it started with, unless the deal is put on another product. */
export async function updateGroupDealAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireGroupsApp();
  const { app } = context;
  const id = Number(formData.get("id"));
  const now = new Date();
  const store = await getStore();
  const before = Number.isSafeInteger(id) ? await store.getStoreGroupDeal(app.id, id) : null;
  if (!before) return { message: "This group deal doesn't exist anymore.", values: formValues(formData) };
  const read = await readDeal(app, formData, now, id);
  if (!read.ok) return read.state;
  if (!(await store.updateStoreGroupDeal(app.id, id, { ...read.value, updatedAt: now }))) return { message: "This group deal doesn't exist anymore.", values: read.values };
  if (before.productId !== read.value.productId || before.variantId !== read.value.variantId) await closeGroups(app, before, now);
  await recordStaffChange(context, "Changed a group deal");
  refresh();
  return { ok: true, message: "Group deal saved.", values: read.values };
}

/** Turns a deal off (its open group ends; its members are told) or on again. */
export async function setGroupDealActiveAction(formData: FormData): Promise<void> {
  const context = await requireGroupsApp();
  const { app } = context;
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "on";
  const now = new Date();
  const store = await getStore();
  const deal = Number.isSafeInteger(id) ? await store.getStoreGroupDeal(app.id, id) : null;
  if (!deal || deal.active === active) return refresh();
  await store.updateStoreGroupDeal(app.id, id, { active, updatedAt: now });
  if (!active) await closeGroups(app, deal, now);
  await recordStaffChange(context, active ? "Turned a group deal on" : "Turned a group deal off");
  refresh();
}
