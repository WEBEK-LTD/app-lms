import type { Collection } from "../types";
import { COMMUNITY } from "./stay-community";
import { LISTINGS } from "./stay-listings";
import { stories } from "./stay-stories";
import { TRAVEL } from "./stay-travel";

/** 315 Travel, homes and communities. */
export const STAY: readonly Collection[] = [...TRAVEL, ...LISTINGS, ...COMMUNITY];

/** The stories every app type has: listed after its own things (./index.ts). */
export const STORIES: readonly Collection[] = [stories];
