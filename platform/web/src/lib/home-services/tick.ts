import type { DataStore } from "../data/store";
import type { App } from "../data/types";
import type { sendPush } from "../hosted/push";
import { expire } from "./flow";
import { tellCustomer } from "./notify";
import type { HomeServicesStore } from "./store";
import { getHomeServicesStore } from "./store/get";

/** 331 Requests whose time for prices is over, ended by the frequent job whoever looks at them. Returns how many. */
export async function runHomeServicesTicks(deps: { store: DataStore; now: Date; send?: typeof sendPush; hs?: HomeServicesStore; limit?: number }): Promise<number> {
  const hs = deps.hs ?? (await getHomeServicesStore());
  const apps = new Map<string, App | null>();
  let ended = 0;
  for (const order of await hs.listExpired(deps.now, deps.limit ?? 200)) {
    try {
      const next = await expire({ store: hs, now: deps.now }, order);
      if (!next) continue;
      ended += 1;
      if (!apps.has(order.appId)) apps.set(order.appId, await deps.store.getAppById(order.appId));
      const app = apps.get(order.appId);
      if (app) await tellCustomer({ store: deps.store, app, now: deps.now, send: deps.send }, next, "expired", "", next.problem);
    } catch (error) {
      // One that can't end never stops the others.
      console.error("[home-services] tick", order.id, error instanceof Error ? error.message : String(error));
    }
  }
  return ended;
}
