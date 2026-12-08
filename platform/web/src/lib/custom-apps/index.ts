import type { DataStore } from "@/lib/data/store";
import type { App, CustomApp, CustomAppAssignment } from "@/lib/data/types";
import { effectiveKit, type CustomAppKit } from "./kit";
import { KIT_DEFAULTS } from "./kits.generated";

export { KNOWN_CUSTOM_APPS, isKnownCustomApp, type KnownCustomApp } from "./known";

/**
 * 255 The custom app an app is built from: the one assigned to the app
 * itself, else the one assigned to every app of its client; only an active
 * one. Null: Yallapp's own app, as for every other app.
 */
export function resolveCustomApp(app: Pick<App, "id" | "clientId">, assignments: readonly CustomAppAssignment[], customApps: readonly CustomApp[]): CustomApp | null {
  const active = new Map(customApps.filter((c) => c.status === "active").map((c) => [c.id, c]));
  const mine = assignments.filter((a) => a.clientId === app.clientId && active.has(a.customAppId));
  const direct = mine.find((a) => a.appId === app.id);
  const account = mine.find((a) => a.appId === null);
  const chosen = direct ?? account;
  return chosen ? (active.get(chosen.customAppId) ?? null) : null;
}

/** The app's custom app now (its next build is made from it), or null. */
export async function customAppOf(store: DataStore, app: Pick<App, "id" | "clientId">): Promise<CustomApp | null> {
  const assignments = await store.listCustomAppAssignments({ clientId: app.clientId });
  if (assignments.length === 0) return null;
  return resolveCustomApp(app, assignments, await store.listCustomApps());
}

/** The website's address without "https://" and "www.", for lists. */
export function siteHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** 255 A custom app's store kit: the repository's, with the team's changes. */
export function customAppKit(customApp: Pick<CustomApp, "slug" | "kit">): CustomAppKit {
  return effectiveKit(KIT_DEFAULTS[customApp.slug], customApp.kit);
}
