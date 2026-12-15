import { hasSiteOrders } from "../app/areas";
import type { DataStore } from "../data/store";
import type { App, License } from "../data/types";
import { siteOrderStatusSupported } from "./status";

/** 272 Which of these apps list their website's WooCommerce orders (lib/app/areas.ts `hasSiteOrders`): one read per WordPress app's license. */
export async function siteShopApps(store: Pick<DataStore, "getActivation">, apps: Pick<App, "id" | "backend">[], licenses: Pick<License, "id" | "appId">[]): Promise<string[]> {
  return (await siteShops(store, apps, licenses)).shops;
}

/**
 * 272 The apps that list their website's orders (`shops`), and 272.8 those
 * whose plugin also changes an order's status for Yallapp Business
 * (`statusShops`, lib/site-orders/status.ts): one read per WordPress app's license.
 */
export async function siteShops(
  store: Pick<DataStore, "getActivation">,
  apps: Pick<App, "id" | "backend">[],
  licenses: Pick<License, "id" | "appId">[],
): Promise<{ shops: string[]; statusShops: string[] }> {
  const wordpress = apps.filter((a) => a.backend === "wordpress");
  const found = await Promise.all(
    wordpress.map(async (app) => {
      const license = licenses.find((l) => l.appId === app.id);
      const activation = license ? await store.getActivation(license.id) : null;
      return hasSiteOrders(app, activation) ? { id: app.id, status: siteOrderStatusSupported(activation?.pluginVersion) } : null;
    }),
  );
  const shops = found.filter((s): s is { id: string; status: boolean } => s !== null);
  return { shops: shops.map((s) => s.id), statusShops: shops.filter((s) => s.status).map((s) => s.id) };
}
