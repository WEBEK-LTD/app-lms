import "server-only";
import { appZone } from "../analytics/zone";
import { getStore } from "../data";
import type { App } from "../data/types";
import { startingHsSettings } from "./settings";
import { getHomeServicesStore } from "./store/server";

export const isHomeServices = (app: App | null): app is App => app?.connector?.kind === "home_services";

export async function settingsOf(app: Pick<App, "id" | "catalogSettings" | "timeZone" | "clientId">) {
  return (await (await getHomeServicesStore()).getSettings(app.id)) ?? startingHsSettings(app, await appZone(await getStore(), app));
}
