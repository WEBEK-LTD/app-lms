import { trialOver } from "../billing/trial";
import type { DataStore } from "../data/store";
import type { App, License } from "../data/types";

/** 320 `TrialEnded` (docs/api/openapi.yaml, platform.yaml): the app stopped with its free trial, and its owner chooses a plan at `plan_url`. */
export interface TrialEnded {
  ended_at: string;
  plan_url: string;
}

/**
 * 320 What a paused app adds to its answer when its plan was a free trial
 * that is over and never paid for: the hosted API's 503 and the license
 * status a WordPress site keeps. Null for every other plan that ended, so
 * people who use a published app never read of Yallapp, plans or payment.
 * An agency's client never has a trial; one that had its own before joining
 * the agency is the agency's now, and isn't sent to our plans.
 */
export async function trialEnded(store: DataStore, app: Pick<App, "id" | "clientId">, license: Pick<License, "expiresAt"> | null, now: Date, baseUrl: string): Promise<TrialEnded | null> {
  if (!license || !(await trialOver(store, app, license, now))) return null;
  const client = await store.getClientById(app.clientId);
  if (client?.agencyId && (await store.getAgency(client.agencyId))?.status === "active") return null;
  // The address that remembers the app through signing in: the phone's browser may not be signed in.
  return { ended_at: license.expiresAt.toISOString(), plan_url: `${baseUrl.replace(/\/+$/, "")}/dashboard/open/${app.id}?to=license` };
}
