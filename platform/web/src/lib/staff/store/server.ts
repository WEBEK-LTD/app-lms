import "server-only";
import type { StaffStore } from ".";
import { dataMode } from "../../env";
import { MemoryStaffStore } from "./memory";

const kept = globalThis as unknown as { __yallappStaffStore?: Promise<StaffStore> };

/** 301 The team's store for this process, on the site's own database pool. */
export function getStaffStore(): Promise<StaffStore> {
  kept.__yallappStaffStore ??= create().catch((error: unknown) => {
    kept.__yallappStaffStore = undefined;
    throw error;
  });
  return kept.__yallappStaffStore;
}

async function create(): Promise<StaffStore> {
  if (dataMode() === "memory") return new MemoryStaffStore();
  const [{ databasePool }, { retryingPool }, { MysqlStaffStore }] = await Promise.all([import("../../data"), import("../../data/mysql"), import("./mysql")]);
  return new MysqlStaffStore(retryingPool(await databasePool()));
}
