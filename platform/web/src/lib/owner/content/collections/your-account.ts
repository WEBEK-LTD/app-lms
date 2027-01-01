import type { Collection } from "../types";
import { DELETING, PERSON } from "./your-person";
import { PLAN } from "./your-plan";
import { YALLA } from "./your-yalla";

/** 326 The account with Yallapp, in Yallapp Business. */
export const YOUR_ACCOUNT: readonly Collection[] = [...PERSON, ...PLAN, ...YALLA, ...DELETING];
