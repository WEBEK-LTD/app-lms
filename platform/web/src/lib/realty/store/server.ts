import "server-only";
import type { RealtyStore } from ".";
import { dataMode } from "../../env";
import { MemoryRealtyStore } from "./memory";

const kept = globalThis as unknown as { __yallappRealtyStore?: Promise<RealtyStore> };

/** 310 The real estate company's store for this process, on the site's own database pool. */
export function getRealtyStore(): Promise<RealtyStore> {
  kept.__yallappRealtyStore ??= create().catch((error: unknown) => {
    kept.__yallappRealtyStore = undefined;
    throw error;
  });
  return kept.__yallappRealtyStore;
}

async function create(): Promise<RealtyStore> {
  if (dataMode() === "memory") return new MemoryRealtyStore();
  const [{ databasePool }, { retryingPool }, { MysqlRealtyStore }] = await Promise.all([import("../../data"), import("../../data/mysql"), import("./mysql")]);
  return new MysqlRealtyStore(retryingPool(await databasePool()));
}
