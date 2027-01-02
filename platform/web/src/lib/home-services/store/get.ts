import type { HomeServicesStore } from ".";
import { dataMode } from "../../env";
import { MemoryHomeServicesStore } from "./memory";

const kept = globalThis as unknown as { __yallappHomeServicesStore?: Promise<HomeServicesStore> };

/** 331 The home services store for this process, on the site's own database pool. */
export function getHomeServicesStore(): Promise<HomeServicesStore> {
  kept.__yallappHomeServicesStore ??= create().catch((error: unknown) => {
    kept.__yallappHomeServicesStore = undefined;
    throw error;
  });
  return kept.__yallappHomeServicesStore;
}

async function create(): Promise<HomeServicesStore> {
  if (dataMode() === "memory") return new MemoryHomeServicesStore();
  const [{ databasePool }, { retryingPool }, { MysqlHomeServicesStore }] = await Promise.all([import("../../data"), import("../../data/mysql"), import("./mysql")]);
  return new MysqlHomeServicesStore(retryingPool(await databasePool()));
}
