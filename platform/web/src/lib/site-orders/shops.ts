import { hasSiteOrders } from "../app/areas";
import type { DataStore } from "../data/store";
import type { App, License } from "../data/types";

/** 272 Which of these apps list their website's WooCommerce orders (lib/app/areas.ts `hasSiteOrders`): one read per WordPress app's license. */
export async function siteShopApps(store: Pick<DataStore, "getActivation">, apps: Pick<App, "id" | "backend">[], licenses: Pick<License, "id" | "appId">[]): Promise<string[]> {
  const wordpress = apps.filter((a) => a.backend === "wordpress");
  const found = await Promise.all(
    wordpress.map(async (app) => {
      const license = licenses.find((l) => l.appId === app.id);
      return license && hasSiteOrders(app, await store.getActivation(license.id)) ? app.id : null;
    }),
  );
  return found.filter((id): id is string => id !== null);
}
