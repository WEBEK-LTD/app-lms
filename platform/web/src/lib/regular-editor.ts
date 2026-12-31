import "server-only";
import type { DataStore } from "./data/store";
import type { App, Client } from "./data/types";
import { planFamily, type Plan, type PlanFamily } from "./plans";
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

/**
 * Whether this account may make a regular app and see the regular plans.
 * `apps`: those the caller has. A team member limited to some apps has those
 * alone, so before the answer is no the account's own are read.
 */
export async function mayUseRegularEditor(store: DataStore, client: Pick<Client, "id" | "agencyId">, apps: readonly Pick<App, "section">[]): Promise<boolean> {
  if (keepsRegularEditor(client, apps) || (await regularEditorOpen(store))) return true;
  const [all, licenses, agency] = await Promise.all([
    // One deleted a few days ago too: until it's purged it can come back.
    store.listAppsByClientIncludingDeleted(client.id),
    // A plan given or paid before its app was made.
    store.listLicensesByClient(client.id),
    // An agency's own account.
    store.getAgencyByClient(client.id),
  ]);
  return (agency !== null && agency.status !== "ended") || keepsRegularEditor(client, all, licenses.map((l) => l.plan));
}

/** The plans an account's app is on: Studio's for a Studio project, the regular ones for a regular app. Before the first app the regular ones, as always, or Studio's for an account that makes Studio projects only. */
export async function planFamilyFor(
  store: DataStore,
  context: { client: Pick<Client, "id" | "agencyId">; app: Pick<App, "section"> | null; apps: readonly Pick<App, "section">[] },
): Promise<PlanFamily> {
  if (context.app) return context.app.section === "studio" ? "studio" : "regular";
  return (await mayUseRegularEditor(store, context.client, context.apps)) ? "regular" : "studio";
}

/** What the payment form says when a regular plan is asked for by an account that may not have one: in English, as the server's other answers (i18n/dashboard/license.ts has it in each language). */
export const REGULAR_PLAN_CLOSED = "This plan isn't available for your account. Choose one of Yallapp Studio's plans.";

/** Refused before anything is charged or recorded. */
export class RegularPlanClosedError extends Error {
  constructor() {
    super(REGULAR_PLAN_CLOSED);
    this.name = "RegularPlanClosedError";
  }
}

/** Throws when this plan is a regular one and the account may not have it: every payment a client starts asks (our team's own records don't). */
export async function requirePlanOpen(store: DataStore, client: Pick<Client, "id" | "agencyId">, apps: readonly Pick<App, "section">[], plan: Plan): Promise<void> {
  if (planFamily(plan) === "regular" && !(await mayUseRegularEditor(store, client, apps))) throw new RegularPlanClosedError();
}
