import "server-only";
import type { DataStore } from "./data/store";
import type { App, Client } from "./data/types";
import { planFamily, type Plan } from "./plans";
import { platformSetting } from "./settings/platform";

/**
 * 323 The regular editor, closed to new customers for now (the owner, 31
 * December: "هنشيل المحرر العادي ع الناس الجديدة مؤقتا واسعاره بردو الي هيظهر
 * الاستيديو بس باسعاره"). Closed, a visitor sees Yallapp Studio and its plans
 * only, and a new account makes Studio projects only. Whoever already has a
 * regular app keeps it, its editor, its plans and their prices, and may add
 * another; so do agencies and their clients. Admin › Plans opens it again.
 */

/** Closed until the team opens it. The tests of the regular editor run with it open (REGULAR_EDITOR=open), as its customers have it. */
export const REGULAR_EDITOR_DEFAULT_OPEN = process.env.REGULAR_EDITOR === "open";

/** Whether the regular editor and its plans are offered to everyone: what the public pages ask. */
export async function regularEditorOpen(store: DataStore, options: { fresh?: boolean } = {}): Promise<boolean> {
  const saved = (await platformSetting(store, "regularEditor", options))?.value;
  return typeof saved?.open === "boolean" ? saved.open : REGULAR_EDITOR_DEFAULT_OPEN;
}

/** Whether an account is a customer of the regular editor already: it has an app or a plan of it, or an agency runs it. */
export function keepsRegularEditor(client: Pick<Client, "agencyId">, apps: readonly Pick<App, "section">[], plans: readonly Plan[] = []): boolean {
  return Boolean(client.agencyId) || apps.some((a) => a.section !== "studio") || plans.some((p) => planFamily(p) === "regular");
}

/** Whether this account may make a regular app and see the regular plans. */
export async function mayUseRegularEditor(store: DataStore, client: Pick<Client, "id" | "agencyId">, apps: readonly Pick<App, "section">[]): Promise<boolean> {
  if (keepsRegularEditor(client, apps) || (await regularEditorOpen(store))) return true;
  // A plan given or paid before its app was made, or whose app was deleted since.
  return keepsRegularEditor(client, apps, (await store.listLicensesByClient(client.id)).map((l) => l.plan));
}
