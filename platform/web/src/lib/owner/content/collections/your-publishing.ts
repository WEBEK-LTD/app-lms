import type { Collection } from "../types";
import { BUILDS } from "./your-builds";
import { HEALTH } from "./your-health";
import { LISTING } from "./your-listing";
import { STORE_KEYS } from "./your-store-keys";
import { STORES } from "./your-stores";
import { VERSIONS } from "./your-versions";

/** 326 Builds, the stores and the app's health, in Yallapp Business. */
export const YOUR_PUBLISHING: readonly Collection[] = [...HEALTH.filter((x) => x.id === "app-needs"), ...BUILDS, ...VERSIONS, ...STORES, ...LISTING, ...STORE_KEYS, ...HEALTH.filter((x) => x.id !== "app-needs")];
