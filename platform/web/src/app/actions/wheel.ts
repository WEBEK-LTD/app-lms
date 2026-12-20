"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordStaffChange } from "@/lib/admin/audit";
import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import { catalogSettings } from "@/lib/catalog/settings";
import { parseWheelForm } from "@/lib/catalog/wheel";
import { getStore } from "@/lib/data";
import type { App } from "@/lib/data/types";
import { formValues, type FormState } from "@/lib/forms";

/**
 * 289.15 Store › Spin wheel: the owner of a shop whose products are kept in
 * Yallapp (connector `catalog`) sets up its spin wheel (lib/catalog/wheel.ts).
 */

async function requireStoreApp(): Promise<ClientContext & { app: App }> {
  const context = await clientFor("catalog");
  if (!context) redirect("/sign-in");
  if (!mayUseDashboard(context)) redirect("/pending");
  if (!context.app || context.app.connector?.kind !== "catalog") redirect("/dashboard");
  return context as ClientContext & { app: App };
}

export async function saveWheelAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireStoreApp();
  const { app } = context;
  const values = formValues(formData);
  const now = new Date();
  // The checkbox isn't sent when unchecked.
  const parsed = parseWheelForm({ ...values, enabled: formData.get("enabled") === "on" ? "on" : "" }, now, catalogSettings(app).currency);
  if (!parsed.ok) return { errors: parsed.errors, values };
  await (await getStore()).saveStoreWheel({ ...parsed.value, appId: app.id, updatedAt: now });
  await recordStaffChange(context, parsed.value.enabled ? "Saved the spin wheel (on)" : "Saved the spin wheel (off)");
  revalidatePath("/dashboard/catalog", "layout");
  return { ok: true, message: "The wheel is saved.", values };
}
