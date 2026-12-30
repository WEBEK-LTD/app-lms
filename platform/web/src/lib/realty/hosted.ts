import "server-only";
import type { App, Client } from "../data/types";
import type { DataStore } from "../data/store";
import type { RealtyConnectorDeps } from "../hosted/connectors/realty";
import { pushOwnerSafely } from "../owner/push-env";
import { memberAccess } from "../team/service";
import { teamCan } from "../team/permissions";
import { settingsOf } from "./access";
import { pushRealtyNews } from "./notify";
import { getRealtyStore } from "./store/server";

/** 310 What the customer's app needs of the office: its store, its settings, its team, and a push to whoever follows the client. */
export function realtyHosted(store: DataStore, client: Client | null): Pick<RealtyConnectorDeps, "realty" | "settings" | "people" | "onNews"> & { app?: App } {
  return {
    realty: getRealtyStore,
    settings: settingsOf,
    people: async (app) => new Set([...(client ? [client.userId] : []), ...(await store.listTeamMembers(app.clientId)).filter(({ member }) => teamCan(memberAccess(member), "messages", app.id)).map(({ user }) => user.id)]),
    onNews: async (lead, news) => {
      const app = await store.getAppById(lead.appId);
      if (!app || !client) return;
      const { timeZone } = await settingsOf(app);
      await pushOwnerSafely((d) => pushRealtyNews(d, app, client.userId, timeZone, [lead, news]));
    },
  };
}
