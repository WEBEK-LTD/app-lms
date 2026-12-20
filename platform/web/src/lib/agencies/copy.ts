import { MAX_APPS_PER_CLIENT } from "../app/label";
import { copyApp, type CopyDeps, type CopyResult } from "../apps/copy";
import type { DataStore } from "../data/store";
import type { Agency, App } from "../data/types";

/**
 * 92.7 An agency copies an app between the accounts it runs: from one of
 * its clients to another, into its own account to keep as a template, or
 * from its own account (a template) to a client. The copy is the team's
 * (lib/apps/copy.ts): the design, pages, content, media and settings, never
 * secrets, people, orders, builds, the store listing or the plan; the new
 * app starts without a plan, which the client buys as any other.
 */

export type AgencyCopyRefusal = "paused" | "no_app" | "not_theirs" | "name" | "too_many";

/** Whether an account is one the agency runs: its own, or a client under it. */
export async function agencyRunsAccount(store: DataStore, agency: Pick<Agency, "id" | "clientId">, clientId: string): Promise<boolean> {
  if (clientId === agency.clientId) return true;
  return (await store.getClientById(clientId))?.agencyId === agency.id;
}

/** An app the agency may copy: one in an account it runs. */
export async function agencyApp(store: DataStore, agency: Pick<Agency, "id" | "clientId">, appId: string): Promise<App | null> {
  const app = appId ? await store.getAppById(appId) : null;
  return app && (await agencyRunsAccount(store, agency, app.clientId)) ? app : null;
}

/** The apps in the agency's own account: its templates. */
export function agencyTemplates(store: DataStore, agency: Pick<Agency, "clientId">): Promise<App[]> {
  return store.listAppsByClient(agency.clientId);
}

/** A copy's name as typed: spaces collapsed, 1 to 60 characters; null when it isn't one. */
export function copyName(value: string): string | null {
  const name = value.trim().replace(/\s+/g, " ");
  return name && name.length <= 60 ? name : null;
}

export async function copyAgencyApp(
  deps: CopyDeps & { agency: Agency },
  input: { appId: string; toClientId: string; name: string },
): Promise<{ ok: true; result: CopyResult; from: App } | { ok: false; refusal: AgencyCopyRefusal }> {
  const { store, agency } = deps;
  if (agency.status !== "active") return { ok: false, refusal: "paused" };
  const from = await agencyApp(store, agency, input.appId);
  if (!from) return { ok: false, refusal: "no_app" };
  if (!(await agencyRunsAccount(store, agency, input.toClientId))) return { ok: false, refusal: "not_theirs" };
  const name = copyName(input.name);
  if (!name) return { ok: false, refusal: "name" };
  if ((await store.listAppsByClient(input.toClientId)).length >= MAX_APPS_PER_CLIENT) return { ok: false, refusal: "too_many" };
  const result = await copyApp(deps, from, { clientId: input.toClientId, name });
  return { ok: true, result, from };
}
