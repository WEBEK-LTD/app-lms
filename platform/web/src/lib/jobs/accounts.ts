import type { DataStore } from "../data/store";
import type { App, Client, License } from "../data/types";

/**
 * 274.6 The accounts and licenses of many apps in two reads, for the
 * frequent job's parts that go through every app: two reads an app, every
 * five minutes, grew with each new client.
 */
export async function accountsOfApps(
  store: Pick<DataStore, "listClientsByIds" | "listLicenses">,
  apps: readonly Pick<App, "id" | "clientId">[],
): Promise<(app: Pick<App, "id" | "clientId">) => { client: Client | null; license: License | null }> {
  const [clients, licenses] = apps.length ? await Promise.all([store.listClientsByIds([...new Set(apps.map((app) => app.clientId))]), store.listLicenses()]) : [[], []];
  const clientOf = new Map(clients.map((client) => [client.id, client]));
  const licenseOf = new Map<string, License>();
  for (const license of licenses) if (license.appId && !licenseOf.has(`${license.clientId}:${license.appId}`)) licenseOf.set(`${license.clientId}:${license.appId}`, license);
  return (app) => ({ client: clientOf.get(app.clientId) ?? null, license: licenseOf.get(`${app.clientId}:${app.id}`) ?? null });
}
