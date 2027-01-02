import "server-only";
import type { App, Client } from "../data/types";
import type { DataStore } from "../data/store";
import type { HomeServicesConnectorDeps } from "../hosted/connectors/home-services";
import { pushOwnerSafely } from "../owner/push-env";
import { settingsOf } from "./access";
import { pushHomeServicesNews } from "./owner-push";
import { getHomeServicesStore } from "./store/server";

/** 331 What the customer's app needs of the company: its store, its settings, and a push to the company's phones. */
export function homeServicesHosted(store: DataStore, client: Client | null): Pick<HomeServicesConnectorDeps, "services" | "settings" | "onNews"> & { app?: App } {
  return {
    services: getHomeServicesStore,
    settings: settingsOf,
    onNews: async (news) => {
      const app = await store.getAppById("order" in news ? news.order.appId : news.pro.appId);
      if (app && client) await pushOwnerSafely((d) => pushHomeServicesNews(d, app, news));
    },
  };
}
